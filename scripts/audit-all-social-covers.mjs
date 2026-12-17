#!/usr/bin/env node
/**
 * Read-only Full-Site Social Cover & OG Audit (`audit-all-social-covers.mjs`)
 *
 * Audits:
 *   1. All Astro routes in `apps/site/src/pages/` using `<BaseLayout`
 *   2. All published Sanity documents (`post`, `podcast`, `course`, `lesson`,
 *      `author`, `guest`, `sponsor`, `newsletter`, `page`) for missing covers,
 *      resolution `< 1280x720` or `< 1920x1080`, aspect ratio, and Media Library links.
 *
 * Outputs:
 *   - `docs/plans/2027-road-to-100k/reports/social-cover-audit.md`
 *   - `docs/plans/2027-road-to-100k/reports/social-cover-backfill-queue.json`
 */

import * as fs from "node:fs";
import * as os from "node:os";
import * as path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const REPO_ROOT = path.resolve(__dirname, "..");
const PAGES_DIR = path.join(REPO_ROOT, "apps/site/src/pages");
const REPORT_DIR = path.join(REPO_ROOT, "docs/plans/2027-road-to-100k/reports");

const PROJECT_ID = process.env.SANITY_PROJECT_ID || "hfh83o0w";
const DATASET = process.env.SANITY_DATASET || "production";
const API_VERSION = "2025-09-30";

function resolveSanityReadToken() {
	for (const key of [
		"SANITY_API_READ_TOKEN",
		"SANITY_TOKEN",
		"SANITY_API_WRITE_TOKEN",
		"SANITY_AUTH_TOKEN",
	]) {
		const direct = process.env[key]?.trim();
		if (direct) return direct.replace(/^["']|["']$/g, "");
	}

	const envFile = path.join(REPO_ROOT, ".env");
	if (fs.existsSync(envFile)) {
		const raw = fs.readFileSync(envFile, "utf8");
		const m =
			raw.match(/^SANITY_API_READ_TOKEN=(.+)$/m) ||
			raw.match(/^SANITY_TOKEN=(.+)$/m) ||
			raw.match(/^SANITY_API_WRITE_TOKEN=(.+)$/m) ||
			raw.match(/^SANITY_AUTH_TOKEN=(.+)$/m);
		if (m?.[1]) return m[1].trim().replace(/^["']|["']$/g, "");
	}

	const cliConfig = path.join(os.homedir(), ".config/sanity/config.json");
	if (fs.existsSync(cliConfig)) {
		try {
			const parsed = JSON.parse(fs.readFileSync(cliConfig, "utf8"));
			if (parsed?.authToken) return String(parsed.authToken).trim();
		} catch {
			// Ignore malformed config
		}
	}
	return "";
}

function walkAstroFiles(dir) {
	const out = [];
	for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
		const full = path.join(dir, entry.name);
		if (entry.isDirectory()) {
			out.push(...walkAstroFiles(full));
		} else if (entry.isFile() && entry.name.endsWith(".astro")) {
			out.push(full);
		}
	}
	return out.sort();
}

function auditAstroRoutes() {
	const files = walkAstroFiles(PAGES_DIR);
	const routes = [];
	for (const file of files) {
		const src = fs.readFileSync(file, "utf8");
		if (!src.includes("<BaseLayout")) continue;
		const rel = path.relative(PAGES_DIR, file);
		const hasLegacyOg =
			/ogFallback|fallbackOgImage|\/api\/og\//.test(src);
		let strategy = "site-fallback";
		if (src.includes("/images/og/")) {
			strategy = "explicit-static-a2";
		} else if (/\bimage=\{/.test(src)) {
			strategy = "sanity-document-cover";
		}
		routes.push({
			routeFile: rel,
			strategy,
			hasLegacyOg,
		});
	}
	return routes;
}

async function fetchPublishedCatalog(token) {
	const query = `*[_type in ["post", "podcast", "course", "lesson", "author", "guest", "sponsor", "newsletter", "page"] && !(_id in path("drafts.**"))] | order(coalesce(date, _createdAt) desc) {
		_id,
		_type,
		title,
		"slug": slug.current,
		"date": coalesce(date, _createdAt),
		"hasCover": defined(coverImage.asset),
		"hasOg": defined(ogImage.asset),
		"hasMediaRef": defined(coverImage.media._ref),
		"coverDims": coverImage.asset->metadata.dimensions,
		"ogDims": ogImage.asset->metadata.dimensions
	}`;
	const url = new URL(
		`https://${PROJECT_ID}.api.sanity.io/v${API_VERSION}/data/query/${DATASET}`,
	);
	url.searchParams.set("query", query);
	const headers = token ? { Authorization: `Bearer ${token}` } : {};
	const res = await fetch(url.toString(), { headers });
	if (!res.ok) {
		throw new Error(`Sanity query failed: ${res.status} ${res.statusText}`);
	}
	const data = await res.json();
	return data.result ?? [];
}

function isSquareProfileType(type) {
	return type === "author" || type === "guest" || type === "sponsor";
}

function classifyDoc(doc) {
	const dims = doc.ogDims?.width ? doc.ogDims : doc.coverDims;
	const w = dims?.width ?? 0;
	const h = dims?.height ?? 0;
	const ratio = w > 0 && h > 0 ? w / h : 0;

	if (!doc.hasCover && !doc.hasOg) {
		return { bucket: "missing", width: 0, height: 0, ratio: 0 };
	}
	if (!w || !h) {
		return { bucket: "missing-dims", width: w, height: h, ratio };
	}
	if (isSquareProfileType(doc._type)) {
		if (w < 400 || h < 400) {
			return { bucket: "below-min", width: w, height: h, ratio };
		}
		if (!doc.hasOg) {
			return { bucket: "needs-1200x630-og", width: w, height: h, ratio };
		}
		return { bucket: "ok", width: w, height: h, ratio };
	}
	if (w < 1280 || h < 720) {
		return { bucket: "below-min", width: w, height: h, ratio };
	}
	if (w < 1920 || h < 1080) {
		return { bucket: "below-1080p", width: w, height: h, ratio };
	}
	return { bucket: "ok", width: w, height: h, ratio };
}

async function main() {
	fs.mkdirSync(REPORT_DIR, { recursive: true });
	const routeAudit = auditAstroRoutes();
	const token = resolveSanityReadToken();
	let docs = [];
	let sanityError = null;
	try {
		docs = await fetchPublishedCatalog(token);
	} catch (err) {
		sanityError = err instanceof Error ? err.message : String(err);
	}

	const summaryByType = new Map();
	const backfillQueue = [];

	for (const doc of docs) {
		const cls = classifyDoc(doc);
		const cur = summaryByType.get(doc._type) ?? {
			type: doc._type,
			total: 0,
			ok: 0,
			missing: 0,
			belowMin: 0,
			below1080p: 0,
			needsOg: 0,
			missingMediaRef: 0,
			hasOg: 0,
		};
		cur.total++;
		if (doc.hasOg) cur.hasOg++;
		if (doc.hasCover && !doc.hasMediaRef) cur.missingMediaRef++;
		if (cls.bucket === "ok") cur.ok++;
		else if (cls.bucket === "missing" || cls.bucket === "missing-dims") cur.missing++;
		else if (cls.bucket === "below-min") cur.belowMin++;
		else if (cls.bucket === "below-1080p") cur.below1080p++;
		else if (cls.bucket === "needs-1200x630-og") cur.needsOg++;
		summaryByType.set(doc._type, cur);

		if (cls.bucket !== "ok") {
			const priority =
				doc._type === "post" || doc._type === "course" || doc._type === "podcast"
					? cls.bucket === "missing" || cls.bucket === "below-min"
						? "P0"
						: "P1"
					: "P2";
			backfillQueue.push({
				priority,
				_id: doc._id,
				_type: doc._type,
				slug: doc.slug || null,
				title: doc.title || "Untitled",
				date: doc.date || null,
				issue: cls.bucket,
				dimensions: cls.width && cls.height ? `${cls.width}x${cls.height}` : "none",
				hasMediaRef: Boolean(doc.hasMediaRef),
			});
		}
	}

	backfillQueue.sort((a, b) => {
		if (a.priority !== b.priority) return a.priority.localeCompare(b.priority);
		return String(b.date || "").localeCompare(String(a.date || ""));
	});

	const lines = [];
	lines.push("# CodingCat.dev Full-Site Social Cover & OG Audit Report");
	lines.push("");
	lines.push(`Generated: ${new Date().toISOString()} | Brand Standard: **Option A2 (1920x1080 w/ 1200x630 Safe Zone)**`);
	lines.push("");
	lines.push("## 1. Astro Route Coverage (`apps/site/src/pages/`)");
	lines.push("");
	lines.push("| Route File | Cover Strategy | Legacy `/api/og` or `ogFallback` |");
	lines.push("| :--- | :--- | :--- |");
	for (const r of routeAudit) {
		lines.push(
			`| \`${r.routeFile}\` | \`${r.strategy}\` | ${r.hasLegacyOg ? "FAIL (Legacy found)" : "Clean (0)"} |`,
		);
	}
	lines.push("");
	lines.push("## 2. Published Sanity Catalog Cover Matrix (`production`)");
	lines.push("");
	if (sanityError) {
		lines.push(`> Sanity query error: ${sanityError}`);
	} else {
		lines.push(
			"| Document Type | Total | `1080p+` Ready | Missing Cover | `< 1280x720` (Blocked on Edit) | `720p` (`< 1080p`) | Missing `media._ref` | Explicit `ogImage` |",
		);
		lines.push("| :--- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |");
		for (const row of Array.from(summaryByType.values()).sort((a, b) =>
			a.type.localeCompare(b.type),
		)) {
			lines.push(
				`| \`${row.type}\` | ${row.total} | ${row.ok} | ${row.missing} | ${row.belowMin} | ${row.below1080p + row.needsOg} | ${row.missingMediaRef} | ${row.hasOg} |`,
			);
		}
		lines.push("");
		lines.push("## 3. Top P0 / P1 Option A2 Backfill Targets (Newest First)");
		lines.push("");
		lines.push("| Priority | Type | Slug | Dimensions | Issue | Media Library Link |");
		lines.push("| :--- | :--- | :--- | :--- | :--- | :--- |");
		for (const item of backfillQueue.slice(0, 35)) {
			lines.push(
				`| **${item.priority}** | \`${item._type}\` | \`${item.slug || item._id}\` | \`${item.dimensions}\` | \`${item.issue}\` | ${item.hasMediaRef ? "Yes" : "Dataset only"} |`,
			);
		}
	}

	const reportPath = path.join(REPORT_DIR, "social-cover-audit.md");
	const queuePath = path.join(REPORT_DIR, "social-cover-backfill-queue.json");
	fs.writeFileSync(reportPath, `${lines.join("\n")}\n`, "utf8");
	fs.writeFileSync(
		queuePath,
		`${JSON.stringify({ generatedAt: new Date().toISOString(), totalFlagged: backfillQueue.length, items: backfillQueue }, null, 2)}\n`,
		"utf8",
	);

	console.log(`[audit-all-social-covers] Audited ${routeAudit.length} Astro routes and ${docs.length} Sanity docs.`);
	console.log(`[audit-all-social-covers] Flagged ${backfillQueue.length} items for Option A2 upgrade.`);
	console.log(`[audit-all-social-covers] Wrote ${reportPath}`);
	console.log(`[audit-all-social-covers] Wrote ${queuePath}`);
}

main().catch((err) => {
	console.error(err);
	process.exit(1);
});
