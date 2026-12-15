import crypto from "node:crypto";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import {
	classifyFirebaseArchiveSlug,
	HUB_AI,
	HUB_DATA,
	HUB_HOSTING,
	HUB_PLATFORM,
} from "../apps/site/src/lib/firebase-archive-redirects.ts";

const PROJECT_ID = process.env.SANITY_STUDIO_PROJECT_ID || "hfh83o0w";
const DATASET = process.env.SANITY_STUDIO_DATASET || "production";
const API_VERSION = "2025-09-30";
const ALEX_AUTHOR_REF = "RIgC5r4TJ0hCGOzxHszD1w";

const isApply = process.argv.includes("--apply");
const isDryRun = !isApply || process.argv.includes("--dry-run");

function resolveSanityToken() {
	const direct =
		process.env.SANITY_API_WRITE_TOKEN ||
		process.env.SANITY_AUTH_TOKEN ||
		process.env.SANITY_TOKEN;
	if (direct) return direct.trim().replace(/^["']|["']$/g, "");

	const candidateFiles = [
		path.resolve(process.cwd(), ".env"),
		path.resolve(process.cwd(), "apps/site/.dev.vars"),
		path.resolve(os.homedir(), "codingcat-social-agent/.env"),
	];
	for (const file of candidateFiles) {
		try {
			if (!fs.existsSync(file)) continue;
			const raw = fs.readFileSync(file, "utf8");
			const match =
				raw.match(/^SANITY_API_WRITE_TOKEN=(.+)$/m) ||
				raw.match(/^SANITY_AUTH_TOKEN=(.+)$/m) ||
				raw.match(/^SANITY_TOKEN=(.+)$/m);
			if (match?.[1]) {
				return match[1].trim().replace(/^["']|["']$/g, "");
			}
		} catch {
			// Ignore unreadable file
		}
	}
	return null;
}

const TOKEN = resolveSanityToken();
if (!TOKEN) {
	console.error("ERROR: No Sanity token found in environment or .env files.");
	process.exit(1);
}

async function sanityQuery(query, params = {}) {
	const url = new URL(
		`https://${PROJECT_ID}.api.sanity.io/v${API_VERSION}/data/query/${DATASET}`,
	);
	url.searchParams.set("perspective", "raw");
	url.searchParams.set("query", query);
	for (const [k, v] of Object.entries(params)) {
		url.searchParams.set(`$${k}`, JSON.stringify(v));
	}
	const res = await fetch(url.toString(), {
		headers: { Authorization: `Bearer ${TOKEN}` },
	});
	if (!res.ok) {
		throw new Error(`Sanity query HTTP ${res.status}: ${await res.text()}`);
	}
	const json = await res.json();
	return json.result;
}

async function sanityMutate(mutations) {
	if (mutations.length === 0) return { results: [] };
	const url = `https://${PROJECT_ID}.api.sanity.io/v${API_VERSION}/data/mutate/${DATASET}`;
	const res = await fetch(url, {
		method: "POST",
		headers: {
			"Content-Type": "application/json",
			Authorization: `Bearer ${TOKEN}`,
		},
		body: JSON.stringify({ mutations }),
	});
	if (!res.ok) {
		throw new Error(`Sanity mutate HTTP ${res.status}: ${await res.text()}`);
	}
	return res.json();
}

function cleanDashes(text) {
	if (!text) return "";
	return String(text)
		.replace(/\s*[\u2014\u2013]\s*/g, ", ")
		.replace(/\s+--\s+/g, ", ")
		.replace(/\s{2,}/g, " ")
		.trim();
}

function makeKey(prefix, seed) {
	const hash = crypto
		.createHash("md5")
		.update(String(seed))
		.digest("hex")
		.slice(0, 10);
	return `${prefix}_${hash}`;
}

function shouldInsertSpaceBetweenSpans(pText, cText) {
	if (!pText || !cText) return false;
	if (/\s$/.test(pText) || /^\s/.test(cText)) return false;
	const lastChar = pText.slice(-1);
	const firstChar = cText.slice(0, 1);
	if (/^[.,;:!?)\]}’']/.test(firstChar)) return false;
	if (/^["”](\s|[.,;:!?)]|$)/.test(cText)) return false;
	if (/[(\[{]$/.test(lastChar) && pText.length === 1) return false;
	if (/(^|\s)[(\[{"“‘]$/.test(pText)) return false;
	if (pText === "-" || cText === "-") return false;
	return true;
}

function normalizeBlockSpacing(block) {
	if (
		!block ||
		block._type !== "block" ||
		!Array.isArray(block.children) ||
		block.children.length < 2
	) {
		return block;
	}
	const linkMarkKeys = new Set((block.markDefs || []).map((m) => m._key));
	const children = block.children.map((c) => ({
		...c,
		marks: Array.isArray(c.marks) ? [...c.marks] : [],
	}));
	const out = [];
	for (let i = 0; i < children.length; i++) {
		const curr = children[i];
		if (out.length > 0) {
			const prev = out[out.length - 1];
			if (shouldInsertSpaceBetweenSpans(prev.text, curr.text)) {
				const prevHasMark = prev.marks.some(
					(m) => m === "code" || linkMarkKeys.has(m),
				);
				const currHasMark = curr.marks.some(
					(m) => m === "code" || linkMarkKeys.has(m),
				);
				if (!prevHasMark) {
					prev.text = `${prev.text} `;
				} else if (!currHasMark) {
					curr.text = ` ${curr.text}`;
				} else {
					out.push({
						_type: "span",
						_key: `${prev._key || "sp"}_sep_${i}`,
						marks: [],
						text: " ",
					});
				}
			}
		}
		out.push(curr);
	}
	return { ...block, children: out };
}

function textBlock(seed, style, text, extra = {}) {
	return {
		_type: "block",
		_key: makeKey("blk", seed),
		style,
		markDefs: [],
		children: [
			{
				_type: "span",
				_key: makeKey("sp", seed),
				marks: [],
				text: cleanDashes(text),
			},
		],
		...extra,
	};
}

/**
 * Segments format: array of strings or { text, href?, strong?, code? }
 */
function richBlock(seed, style, segments, extra = {}) {
	const markDefs = [];
	const children = [];
	segments.forEach((seg, idx) => {
		if (typeof seg === "string") {
			children.push({
				_type: "span",
				_key: makeKey("sp", `${seed}_${idx}`),
				marks: [],
				text: cleanDashes(seg),
			});
			return;
		}
		const marks = [];
		if (seg.strong) marks.push("strong");
		if (seg.code) marks.push("code");
		if (seg.href) {
			const markKey = makeKey("lnk", `${seed}_${idx}_${seg.href}`);
			markDefs.push({
				_key: markKey,
				_type: "link",
				href: seg.href,
			});
			marks.push(markKey);
		}
		children.push({
			_type: "span",
			_key: makeKey("sp", `${seed}_${idx}`),
			marks,
			text: cleanDashes(seg.text),
		});
	});
	return normalizeBlockSpacing({
		_type: "block",
		_key: makeKey("blk", seed),
		style,
		markDefs,
		children,
		...extra,
	});
}

function tableBlock(seed, headers, rows) {
	return {
		_type: "table",
		_key: makeKey("tbl", seed),
		rows: [
			{
				_key: makeKey("row", `${seed}_head`),
				_type: "row",
				cells: headers.map((h) => cleanDashes(h)),
			},
			...rows.map((cells, idx) => ({
				_key: makeKey("row", `${seed}_r_${idx}`),
				_type: "row",
				cells: cells.map((c) => cleanDashes(c)),
			})),
		],
	};
}

function cleanPostTitle(rawTitle) {
	return cleanDashes(
		String(rawTitle || "").replace(
			/:\s*Web Architecture\s*&\s*Implementation Guide$/i,
			"",
		),
	);
}

function extractOfficialUrl(doc) {
	const marks = [];
	for (const block of doc.content || []) {
		for (const md of block?.markDefs || []) {
			if (
				typeof md?.href === "string" &&
				/firebase\.(blog|google\.com)/i.test(md.href)
			) {
				marks.push(md.href);
			}
		}
	}
	return marks[0] || "https://firebase.blog";
}

function extractFirstSummarySentence(doc) {
	for (const block of doc.content || []) {
		if (block?._type === "block" && block.style === "normal") {
			const text = (block.children || [])
				.map((c) => c?.text || "")
				.join("")
				.trim();
			if (
				text.length > 60 &&
				!/When you are building|Web developers can integrate|Protect your web endpoints/i.test(
					text,
				)
			) {
				return cleanDashes(text).slice(0, 220);
			}
		}
	}
	return cleanDashes(doc.excerpt || "");
}

const HUB_SPECS = {
	[HUB_AI]: {
		_id: "post-hub-firebase-ai-logic-genkit-mcp-2025-2026",
		slug: HUB_AI.replace(/^\/post\//, ""),
		title:
			"Firebase AI Logic, Genkit, and MCP: 2025 and 2026 Web Architecture Guide",
		excerpt:
			"How Firebase AI Logic, Genkit 1.0, Vertex AI, and the Firebase MCP Server evolved across 2025 and 2026 for production TypeScript and web applications.",
		tags: [
			{ _key: "tag_firebase", _type: "tag", label: "Firebase", value: "firebase" },
			{ _key: "tag_ai", _type: "tag", label: "AI", value: "ai" },
			{ _key: "tag_mcp", _type: "tag", label: "MCP", value: "mcp" },
			{ _key: "tag_genkit", _type: "tag", label: "Genkit", value: "genkit" },
			{ _key: "tag_google_cloud", _type: "tag", label: "Google Cloud", value: "google-cloud" },
			{ _key: "tag_typescript", _type: "tag", label: "TypeScript", value: "typescript" },
		],
		intro:
			"Between early 2025 and late 2026, Firebase completely reshaped how web engineers ship AI features. Instead of forcing every prototype through custom Express proxies, the platform converged around three complementary layers: client-side Firebase AI Logic (including hybrid on-device inference with Chrome Gemini Nano), server-side Genkit 1.0 workflows with Server Prompt Templates, and agentic developer tooling led by the Firebase MCP Server and Agent Skills.",
		architectureLead:
			"At CodingCat.dev, we recommend choosing your Firebase AI layer based on where prompt secrets, model latency, and tool permissions live. Client-side calls work best when paired with Firebase App Check and Server Prompt Templates so API keys and system instructions never leak to browser devtools, while multi-step retrieval and tool execution belong inside typed Genkit flows.",
		matrixHeaders: [
			"Firebase AI Layer",
			"Execution Target",
			"Security & Cost Control",
			"Best Production Use Case",
		],
		matrixRows: [
			[
				"Firebase AI Logic Web SDK",
				"Browser + Hybrid Gemini Nano",
				"Firebase App Check + Server Prompt Templates",
				"Streaming chat, multimodal UI, TTS, Maps grounding, and offline-capable fallback",
			],
			[
				"Genkit 1.0 (Node.js / Go / Python)",
				"Cloud Functions / Cloud Run / Workers",
				"Server-side IAM, telemetry traces, and prompt optimizer evals",
				"Structured PDF extraction, RAG pipelines, agent tool calls, and observability",
			],
			[
				"Firebase MCP Server & Agent Skills",
				"Local IDE, Codex, Antigravity, Gemini CLI",
				"Scoped CLI credentials + eval-driven skill benchmarks",
				"Schema scaffolding, Firestore debugging, and AI-assisted deployment workflows",
			],
		],
		checklist: [
			"Enforce Firebase App Check on every Firebase AI Logic client endpoint before shipping to production.",
			"Move system prompts and model configuration out of client bundles into Server Prompt Templates.",
			"Use hybrid inference when targeting desktop Chrome with Gemini Nano to reduce cloud token spend and round-trip latency.",
			"Instrument Genkit flows with production monitoring and run eval suites whenever updating model versions.",
		],
		relatedLink: {
			text: "Hybrid Web AI Architecture Guide",
			href: "/post/hybrid-web-ai-routing-gemini-nano-firebase-ai-logic-workers",
		},
	},
	[HUB_DATA]: {
		_id: "post-hub-firebase-data-connect-sql-firestore-2025-2026",
		slug: HUB_DATA.replace(/^\/post\//, ""),
		title:
			"Firebase Data Connect, SQL Connect, and Firestore Pipelines: 2025 and 2026 Guide",
		excerpt:
			"A complete engineering guide to Firebase Data Connect (SQL Connect), PostgreSQL generated SDKs, Firestore Pipelines, full-text search, and MongoDB compatibility across 2025 and 2026.",
		tags: [
			{ _key: "tag_firebase", _type: "tag", label: "Firebase", value: "firebase" },
			{ _key: "tag_database", _type: "tag", label: "Database", value: "database" },
			{ _key: "tag_google_cloud", _type: "tag", label: "Google Cloud", value: "google-cloud" },
			{ _key: "tag_typescript", _type: "tag", label: "TypeScript", value: "typescript" },
			{ _key: "tag_react", _type: "tag", label: "React", value: "react" },
			{ _key: "tag_nextjs", _type: "tag", label: "Next.js", value: "nextjs" },
		],
		intro:
			"For years, adopting Firebase meant picking NoSQL Firestore even when your domain model was relational. Across 2025 and 2026, Firebase resolved that divide from both ends: Data Connect (now SQL Connect) reached general availability on Cloud SQL for PostgreSQL with generated React and Angular SDKs, while Cloud Firestore gained Pipelines for enterprise search and JOIN-like queries plus MongoDB wire-protocol compatibility.",
		architectureLead:
			"Our rule of thumb on CodingCat.dev projects is straightforward: pick SQL Connect when strict relational constraints, joins, aggregate queries, and generated TypeScript bindings drive your app, and pick Firestore Pipelines when real-time client listeners, offline persistence, and flexible document trees matter most.",
		matrixHeaders: [
			"Firebase Database Option",
			"Storage & Query Engine",
			"Web SDK & SSR Fit",
			"Best Production Use Case",
		],
		matrixRows: [
			[
				"Firebase Data Connect / SQL Connect",
				"Cloud SQL for PostgreSQL + GraphQL & native SQL",
				"Generated type-safe React, Angular, and Admin SDKs",
				"Relational SaaS schemas, complex joins, transactions, and strict typing",
			],
			[
				"Cloud Firestore + Enterprise Pipelines",
				"Distributed document store + pipeline stages & full-text search",
				"Real-time client snapshots + zero-flicker React SSR serialization",
				"Live collaborative apps, mobile offline sync, and pipeline search queries",
			],
			[
				"Firestore with MongoDB Compatibility",
				"MongoDB API over serverless Firestore storage",
				"Drop-in MongoDB drivers and Node.js ORMs",
				"Migrating existing MongoDB backends to serverless Google Cloud billing",
			],
		],
		checklist: [
			"Start with local Data Connect and Firestore emulators in CI before applying production PostgreSQL schema migrations.",
			"Use generated Admin SDKs for trusted server mutations and client-scoped operations with `@auth` directives for browser calls.",
			"Serialize initial Firestore reads cleanly on the server during React SSR to eliminate hydration flicker.",
			"Evaluate Firestore Pipelines before standing up a separate third-party search cluster for basic filtering and text search.",
		],
		relatedLink: {
			text: "Firebase Firestore vs. Data Connect Deep Dive",
			href: "/post/firebase-firestore-vs-data-connect-unlocking-your-data-s-full-potential",
		},
	},
	[HUB_HOSTING]: {
		_id: "post-hub-firebase-app-hosting-studio-2025-2026",
		slug: HUB_HOSTING.replace(/^\/post\//, ""),
		title:
			"Firebase App Hosting, Firebase Studio, and Next.js Adapters: 2025 and 2026 Deployment Guide",
		excerpt:
			"Everything web developers need to know about Firebase App Hosting GA, Turborepo monorepos, Next.js adapters, Firebase Studio, and Cloud Next and Google I/O 2025 and 2026 launches.",
		tags: [
			{ _key: "tag_firebase", _type: "tag", label: "Firebase", value: "firebase" },
			{ _key: "tag_nextjs", _type: "tag", label: "Next.js", value: "nextjs" },
			{ _key: "tag_angular", _type: "tag", label: "Angular", value: "angular" },
			{ _key: "tag_google_cloud", _type: "tag", label: "Google Cloud", value: "google-cloud" },
			{ _key: "tag_devops", _type: "tag", label: "DevOps", value: "devops" },
			{ _key: "tag_serverless", _type: "tag", label: "Serverless", value: "serverless" },
		],
		intro:
			"Deploying SSR frameworks like Next.js and Angular on Firebase used to require brittle custom Cloud Function shims. Throughout 2025 and 2026, Firebase App Hosting reached general availability, added native Turborepo monorepo support, instant rollbacks, in-console environment variables, and official Next.js Deployment Adapters, alongside Firebase Studio (and Google AI Studio integration) for browser-based full-stack prototyping.",
		architectureLead:
			"At CodingCat.dev, we separate static edge delivery from dynamic compute workloads. Firebase App Hosting handles git-triggered SSR builds cleanly on Google Cloud Run and Cloud CDN, while Firebase Studio accelerates team onboarding with pre-wired emulators, MCP servers, and Gemini CLI integrations.",
		matrixHeaders: [
			"Hosting & Workspace Tool",
			"Compute & Build Model",
			"Framework & Monorepo Fit",
			"Best Production Use Case",
		],
		matrixRows: [
			[
				"Firebase App Hosting",
				"Git-connected Cloud Build + Cloud Run + Cloud CDN",
				"Next.js (official Adapters), Angular SSR, Astro, and Turborepo",
				"Production full-stack SSR apps needing rollbacks and route monitoring",
			],
			[
				"Classic Firebase Hosting + Functions",
				"Global static CDN + Cloud Functions v2",
				"SPAs, Astro static builds, and event-driven webhooks",
				"Static sites and lightweight API endpoints with minimal cold-start surface",
			],
			[
				"Firebase Studio & Google AI Studio Sync",
				"Cloud Nix workspaces + Gemini prototyping agent",
				"Full-stack web templates with live preview ports and MCP",
				"Rapid prototyping, live architecture demos, and AI-assisted code edits",
			],
		],
		checklist: [
			"Adopt official Next.js Deployment Adapters in Firebase App Hosting instead of legacy custom server wrappers.",
			"Configure in-console environment secrets and per-environment parameters separately for preview and production backends.",
			"Enable Turborepo remote caching or package scoping in monorepos to keep App Hosting build times fast.",
			"Test rollback workflows and route-based latency telemetry before cutting over high-traffic production domains.",
		],
		relatedLink: {
			text: "What the Heck is Firebase Now?",
			href: "/post/what-the-f-ck-is-firebase-now",
		},
	},
	[HUB_PLATFORM]: {
		_id: "post-hub-firebase-security-remote-config-2025-2026",
		slug: HUB_PLATFORM.replace(/^\/post\//, ""),
		title:
			"Firebase Security, Spend Caps, Remote Config, and Web Platform Updates: 2025 and 2026 Guide",
		excerpt:
			"Practical guidance on triple-layer Firebase web security, spend caps, Remote Config custom signals, web A/B testing, and App Testing Agent releases from 2025 and 2026.",
		tags: [
			{ _key: "tag_firebase", _type: "tag", label: "Firebase", value: "firebase" },
			{ _key: "tag_security", _type: "tag", label: "Security", value: "security" },
			{ _key: "tag_testing", _type: "tag", label: "Testing", value: "testing" },
			{ _key: "tag_google_cloud", _type: "tag", label: "Google Cloud", value: "google-cloud" },
			{ _key: "tag_webdev", _type: "tag", label: "WebDev", value: "webdev" },
		],
		intro:
			"The biggest risk for modern Firebase web applications is rarely missing features, it is unexpected cloud bills, misconfigured client rules, or stale Remote Config rollouts. Across 2025 and 2026, Firebase shipped critical operational guardrails: native Firebase spend caps, triple-layer security blueprints, Remote Config client-side custom signals, Web A/B Testing, and AI-assisted App Testing workflows.",
		architectureLead:
			"Before we launch any Firebase-backed SaaS or interactive demo at CodingCat.dev, we verify three non-negotiable guardrails: hard spend caps on AI and database usage, deny-by-default Security Rules paired with App Check, and feature flags backed by Remote Config custom signals so broken experiments roll back without a redeploy.",
		matrixHeaders: [
			"Platform Guardrail",
			"Protection Layer",
			"Operational Impact",
			"Recommended Baseline",
		],
		matrixRows: [
			[
				"Firebase Spend Caps & Quotas",
				"Billing & AI/API usage hard limits",
				"Prevents runaway token or read/write spikes from viral traffic or bots",
				"Set hard monthly caps and alert thresholds on every Blaze project",
			],
			[
				"Triple-Layer Web Security",
				"Auth + Security Rules + App Check",
				"Blocks unauthorized direct SDK abuse and replay attacks",
				"Enforce App Check + least-privilege Security Rules verified in emulators",
			],
			[
				"Remote Config & Web A/B Testing",
				"Client custom signals + optimized fetch intervals",
				"Zero-deploy feature flags and controlled web UI experiments",
				"Use real-time or throttled fetches with client-side fallback defaults",
			],
			[
				"App Testing Agent & Evals",
				"Automated E2E & AI quality verification",
				"Catches regressions across releases before users hit broken flows",
				"Gate major releases on automated emulator tests and eval checks",
			],
		],
		checklist: [
			"Configure Firebase spend caps immediately when enabling Blaze billing on AI-enabled web projects.",
			"Optimize Remote Config `minimumFetchIntervalMillis` and use custom signals for targeted progressive rollouts.",
			"Test every Auth and Security Rules change against the local Firebase Emulator Suite in CI.",
			"Pair Firebase Auth with server-verified session checks for sensitive checkout or admin mutations.",
		],
		relatedLink: {
			text: "Firebase App Check for Web Setup Guide",
			href: "/post/firebase-app-check-web",
		},
	},
};

function buildHubPostDoc(hubRoute, posts, coverImage) {
	const spec = HUB_SPECS[hubRoute];
	const sortedPosts = [...posts].sort((a, b) =>
		String(b.date || "").localeCompare(String(a.date || "")),
	);

	const changelogRows = sortedPosts.map((p) => {
		const dateStr = String(p.date || "").slice(0, 10) || "2025/2026";
		const title = cleanPostTitle(p.title);
		const officialUrl = extractOfficialUrl(p);
		const summary = extractFirstSummarySentence(p) || cleanDashes(p.excerpt || title);
		return [
			dateStr,
			`[${title}](${officialUrl})`,
			summary,
		];
	});

	const content = [
		textBlock(`${spec._id}_h_overview`, "h2", "Architecture Overview & Why This Matters"),
		textBlock(`${spec._id}_p_intro1`, "normal", spec.intro),
		textBlock(`${spec._id}_p_intro2`, "normal", spec.architectureLead),
		textBlock(`${spec._id}_h_matrix`, "h2", "Service & Architecture Comparison Table"),
		tableBlock(`${spec._id}_matrix`, spec.matrixHeaders, spec.matrixRows),
		textBlock(
			`${spec._id}_h_changelog`,
			"h2",
			`2025 and 2026 Release Changelog (${sortedPosts.length} Consolidated Updates)`,
		),
		textBlock(
			`${spec._id}_p_changelog_note`,
			"normal",
			`We consolidated ${sortedPosts.length} individual Firebase release announcements from 2025 and 2026 into this single canonical engineering reference so you can compare capabilities side by side and jump directly to each official announcement.`,
		),
		tableBlock(
			`${spec._id}_changelog`,
			["Release Date", "Announcement & Official Source", "Web Architecture Summary"],
			changelogRows,
		),
		textBlock(`${spec._id}_h_links`, "h2", "Official Release Notes & Annotated Links"),
		...sortedPosts.map((p, idx) => {
			const dateStr = String(p.date || "").slice(0, 10) || "2025/2026";
			const title = cleanPostTitle(p.title);
			const officialUrl = extractOfficialUrl(p);
			return richBlock(
				`${spec._id}_ref_${idx}`,
				"normal",
				[
					{ text: `${dateStr}: `, strong: true },
					{ text: title, href: officialUrl },
					` (${cleanDashes(p.excerpt || "Official Firebase release update")})`,
				],
				{ listItem: "bullet", level: 1 },
			);
		}),
		textBlock(`${spec._id}_h_checklist`, "h2", "CodingCat.dev Production Checklist"),
		...spec.checklist.map((item, idx) =>
			textBlock(`${spec._id}_chk_${idx}`, "normal", item, {
				listItem: "bullet",
				level: 1,
			}),
		),
		textBlock(`${spec._id}_h_conclusion`, "h2", "Conclusion & Next Steps"),
		richBlock(`${spec._id}_p_conclusion`, "normal", [
			"We keep this consolidated Firebase architecture hub updated as Google Cloud and Firebase ship new web capabilities. Continue exploring our ",
			{ text: spec.relatedLink.text, href: spec.relatedLink.href },
			", browse all ",
			{ text: "CodingCat.dev Firebase tutorials and episodes", href: "/topic/firebase" },
			", or follow ",
			{ text: "@CodingCatDev on YouTube", href: "https://www.youtube.com/@codingcatdev?sub_confirmation=1" },
			" for weekly hands-on walkthroughs.",
		]),
	];

	return {
		_id: spec._id,
		_type: "post",
		title: cleanDashes(spec.title),
		slug: { _type: "slug", current: spec.slug },
		date: "2026-12-14T12:00:00.000Z",
		excerpt: cleanDashes(spec.excerpt),
		coverImage,
		author: [
			{
				_key: "alex",
				_type: "reference",
				_ref: ALEX_AUTHOR_REF,
			},
		],
		tags: spec.tags,
		content,
	};
}

const DEAD_LINK_REWRITES = new Map([
	[
		"/post/deterministic-html5-video-rendering-hyperframes-gsap",
		"/course/deterministic-html-motion-hyperframes-gsap-devtools-mcp",
	],
	[
		"/post/local-rtx-5090-voice-cloning-f5-tts-chatterbox-whisper",
		"/course/local-gpu-audio-diffusion-chatterbox-faster-whisper-comfyui",
	],
	[
		"/post/visual-qa-reference-grammar-chrome-devtools-mcp-ffmpeg",
		"/course/chrome-devtools-mcp-visual-agent-loops",
	],
	[
		"/course/hybrid-web-ai-gemini-nano-webmcp-firebase",
		"/post/hybrid-web-ai-routing-gemini-nano-firebase-ai-logic-workers",
	],
]);

function rewriteSiteUrl(rawHref, oldSlugToHub) {
	if (typeof rawHref !== "string") return null;
	const trimmed = rawHref.trim();
	if (!trimmed) return null;

	// Normalize http://CodingCat.dev or www.codingcat.dev
	let prefix = "";
	let rest = trimmed;
	const domainMatch = trimmed.match(
		/^https?:\/\/(?:www\.)?codingcat\.dev(\/.*)?$/i,
	);
	if (domainMatch) {
		prefix = "https://codingcat.dev";
		rest = domainMatch[1] || "/";
	} else if (!trimmed.startsWith("/")) {
		return null;
	}

	const hashIdx = rest.indexOf("#");
	const queryIdx = rest.indexOf("?");
	let splitIdx = rest.length;
	if (hashIdx !== -1) splitIdx = Math.min(splitIdx, hashIdx);
	if (queryIdx !== -1) splitIdx = Math.min(splitIdx, queryIdx);
	const cleanPath = rest.slice(0, splitIdx).replace(/\/+$/, "") || "/";
	const suffix = rest.slice(splitIdx);

	if (DEAD_LINK_REWRITES.has(cleanPath)) {
		return `${prefix}${DEAD_LINK_REWRITES.get(cleanPath)}${suffix}`;
	}

	if (cleanPath.startsWith("/post/")) {
		const slug = cleanPath.slice("/post/".length);
		const hubPath = oldSlugToHub.get(slug) || classifyFirebaseArchiveSlug(slug);
		if (hubPath) {
			return `${prefix}${hubPath}${suffix}`;
		}
	}

	// Fix bare http://CodingCat.dev -> https://codingcat.dev
	if (/^http:\/\/(?:www\.)?codingcat\.dev/i.test(trimmed)) {
		return `${prefix}${cleanPath === "/" ? "" : cleanPath}${suffix}`;
	}

	return null;
}

function fixPodcastPickSite(site) {
	if (typeof site !== "string") return null;
	const trimmed = site.trim();
	if (!trimmed) return null;
	const mdMatch = trimmed.match(/^\[[^\]]+\]\((https?:\/\/[^)\s]+)\)$/i);
	if (mdMatch) return mdMatch[1];
	if (/^hhttps?:\/\//i.test(trimmed)) {
		return trimmed.replace(/^h(https?:\/\/)/i, "$1");
	}
	if (/^[a-z0-9.-]+\.[a-z]{2,}(\/|$)/i.test(trimmed)) {
		return `https://${trimmed}`;
	}
	return null;
}

async function runBatched(mutations, label) {
	const BATCH_SIZE = 40;
	for (let i = 0; i < mutations.length; i += BATCH_SIZE) {
		const slice = mutations.slice(i, i + BATCH_SIZE);
		await sanityMutate(slice);
		console.log(
			`  [${label}] committed ${Math.min(i + BATCH_SIZE, mutations.length)}/${mutations.length}`,
		);
	}
}

async function main() {
	console.log(
		`Mode: ${isDryRun ? "DRY-RUN (pass --apply to write to Sanity)" : "APPLY (live production mutations)"}`,
	);

	// 1. Fetch all Firebase archive posts (2025 & 2026)
	const allCandidateFb = await sanityQuery(
		`*[_type == "post" && (slug.current match "firebase-2025-*" || slug.current match "firebase-2026-*")] | order(date desc)`,
	);
	const fbDocs = allCandidateFb.filter((d) =>
		/^firebase-202[56]-/.test(d.slug?.current || ""),
	);
	const fbIds = new Set(fbDocs.map((d) => d._id));
	const oldIdToHubId = new Map();
	const oldSlugToHubPath = new Map();
	const groupedByHub = {
		[HUB_AI]: [],
		[HUB_DATA]: [],
		[HUB_HOSTING]: [],
		[HUB_PLATFORM]: [],
	};

	for (const doc of fbDocs) {
		const slug = doc.slug.current;
		const hubPath = classifyFirebaseArchiveSlug(slug);
		if (!hubPath || !HUB_SPECS[hubPath]) {
			throw new Error(`Could not classify Firebase archive slug: ${slug}`);
		}
		groupedByHub[hubPath].push(doc);
		oldSlugToHubPath.set(slug, hubPath);
		oldIdToHubId.set(doc._id, HUB_SPECS[hubPath]._id);
	}

	console.log(`Found ${fbDocs.length} Firebase 2025/2026 archive posts:`);
	for (const [hubPath, docs] of Object.entries(groupedByHub)) {
		console.log(`  -> ${hubPath}: ${docs.length} posts`);
	}

	// Build 4 Hub documents reusing Media Library-backed coverImage from top post in each group
	const hubDocs = Object.entries(groupedByHub).map(([hubPath, docs]) => {
		const coverDoc =
			docs.find((d) => d.coverImage?.asset?._ref && d.coverImage?.media?._ref) ||
			docs.find((d) => d.coverImage?.asset?._ref) ||
			fbDocs.find((d) => d.coverImage?.media?._ref);
		if (!coverDoc?.coverImage?.asset?._ref || !coverDoc?.coverImage?.media?._ref) {
			throw new Error(`Missing Media Library coverImage for ${hubPath}`);
		}
		return buildHubPostDoc(hubPath, docs, coverDoc.coverImage);
	});

	// Verify zero em-dashes in all 4 hub docs
	for (const hd of hubDocs) {
		const serialized = JSON.stringify(hd);
		if (/[\u2014\u2013]/.test(serialized) || /\s--\s/.test(serialized)) {
			throw new Error(`Em/en-dash detected in hub doc ${hd._id}`);
		}
	}

	// 2. Fetch all non-archive content documents & referencing docs to patch links/references/picks/ftc
	const allContentDocs = await sanityQuery(
		`*[_type in ["post","podcast","course","lesson","guest","author","sponsor","page","newsletter"]]`,
	);
	const allSyndications = await sanityQuery(
		`*[_type == "syndication" && target._ref in $ids]{ _id, _type, target }`,
		{ ids: [...fbIds] },
	);

	const docsToBackup = [...fbDocs];
	const patchOps = []; // { id, set, label }
	let rewrittenHrefCount = 0;
	let rewrittenInternalRefCount = 0;
	let rewrittenRelatedRefCount = 0;
	let rewrittenPickCount = 0;
	let fixedFtcCount = 0;

	for (const doc of allContentDocs) {
		if (fbIds.has(doc._id)) continue; // will be deleted

		let changed = false;
		const setPayload = {};

		// Fix truncated ftc-disclosure excerpt
		if (
			doc._type === "page" &&
			doc.slug?.current === "ftc-disclosure" &&
			typeof doc.excerpt === "string" &&
			doc.excerpt.trim() === "Details about"
		) {
			setPayload.excerpt =
				"CodingCat.dev FTC disclosure covering sponsorships, affiliate links, and editorial independence.";
			changed = true;
			fixedFtcCount++;
		}

		// Fix content[].markDefs (hrefs + internalLink refs)
		if (Array.isArray(doc.content)) {
			let contentChanged = false;
			const nextContent = doc.content.map((block) => {
				if (!block || !Array.isArray(block.markDefs) || block.markDefs.length === 0) {
					return block;
				}
				let blockChanged = false;
				const nextMarkDefs = block.markDefs.map((md) => {
					if (!md || typeof md !== "object") return md;
					if (md._type === "internalLink" && md.reference?._ref) {
						const newRef = oldIdToHubId.get(md.reference._ref);
						if (newRef) {
							blockChanged = true;
							rewrittenInternalRefCount++;
							return {
								...md,
								reference: { ...md.reference, _ref: newRef },
							};
						}
					}
					if (typeof md.href === "string") {
						const nextHref = rewriteSiteUrl(md.href, oldSlugToHubPath);
						if (nextHref && nextHref !== md.href) {
							blockChanged = true;
							rewrittenHrefCount++;
							return { ...md, href: nextHref };
						}
					}
					return md;
				});
				if (blockChanged) {
					contentChanged = true;
					return { ...block, markDefs: nextMarkDefs };
				}
				return block;
			});
			if (contentChanged) {
				setPayload.content = nextContent;
				changed = true;
			}
		}

		// Fix relatedContent refs pointing to deleted Firebase archive docs
		if (Array.isArray(doc.relatedContent) && doc.relatedContent.length > 0) {
			let relChanged = false;
			const seenRefs = new Set();
			const nextRelated = [];
			for (const ref of doc.relatedContent) {
				if (!ref?._ref) continue;
				const mapped = oldIdToHubId.get(ref._ref);
				const finalRef = mapped || ref._ref;
				if (mapped) {
					relChanged = true;
					rewrittenRelatedRefCount++;
				}
				if (!seenRefs.has(finalRef)) {
					seenRefs.add(finalRef);
					nextRelated.push(mapped ? { ...ref, _ref: finalRef } : ref);
				} else if (mapped) {
					relChanged = true;
				}
			}
			if (relChanged) {
				setPayload.relatedContent = nextRelated;
				changed = true;
			}
		}

		// Fix relatedVideo.reference if pointing to deleted Firebase archive doc
		if (doc.relatedVideo?.reference?._ref && oldIdToHubId.has(doc.relatedVideo.reference._ref)) {
			const newRef = oldIdToHubId.get(doc.relatedVideo.reference._ref);
			setPayload.relatedVideo = {
				...doc.relatedVideo,
				reference: { ...doc.relatedVideo.reference, _ref: newRef },
			};
			changed = true;
			rewrittenRelatedRefCount++;
		}

		// Fix malformed podcast.pick[].site URLs
		if (doc._type === "podcast" && Array.isArray(doc.pick)) {
			let pickChanged = false;
			const nextPick = doc.pick.map((item) => {
				if (!item?.site) return item;
				const fixed = fixPodcastPickSite(item.site);
				if (fixed && fixed !== item.site) {
					pickChanged = true;
					rewrittenPickCount++;
					return { ...item, site: fixed };
				}
				return item;
			});
			if (pickChanged) {
				setPayload.pick = nextPick;
				changed = true;
			}
		}

		if (changed) {
			docsToBackup.push(doc);
			patchOps.push({
				patch: {
					id: doc._id,
					set: setPayload,
				},
			});
		}
	}

	// Backup syndication records being removed as well
	const fullSyndicationsToBackup =
		allSyndications.length > 0
			? await sanityQuery(`*[_type == "syndication" && _id in $ids]`, {
					ids: allSyndications.map((s) => s._id),
				})
			: [];

	console.log("=== PLANNED MUTATION SUMMARY ===");
	console.log(`  Hub posts to create/replace: ${hubDocs.length}`);
	console.log(`  Documents to patch: ${patchOps.length}`);
	console.log(`    - markDefs hrefs rewritten: ${rewrittenHrefCount}`);
	console.log(`    - internalLink refs rewritten: ${rewrittenInternalRefCount}`);
	console.log(`    - relatedContent/relatedVideo refs rewritten: ${rewrittenRelatedRefCount}`);
	console.log(`    - podcast picks sanitized: ${rewrittenPickCount}`);
	console.log(`    - ftc-disclosure excerpt fixed: ${fixedFtcCount}`);
	console.log(`  Obsolete syndication docs to delete: ${allSyndications.length}`);
	console.log(`  Old firebase-2025/2026-* docs to delete: ${fbDocs.length}`);

	if (isDryRun) {
		console.log("Dry-run complete. Re-run with --apply to commit changes.");
		return;
	}

	// Write backup before mutating
	const backupPath = path.resolve(
		process.cwd(),
		"export/gsc-pre-consolidation-backup-2026-12-14.json",
	);
	fs.mkdirSync(path.dirname(backupPath), { recursive: true });
	fs.writeFileSync(
		backupPath,
		JSON.stringify(
			{
				createdAt: new Date().toISOString(),
				firebaseArchivePosts: fbDocs,
				patchedDocumentsBefore: docsToBackup.filter((d) => !fbIds.has(d._id)),
				deletedSyndications: fullSyndicationsToBackup,
			},
			null,
			2,
		),
	);
	console.log(`Backup written to ${backupPath}`);

	// Step A: Publish the 4 consolidated hub posts first so all new references resolve
	await runBatched(
		hubDocs.map((doc) => ({ createOrReplace: doc })),
		"create-hubs",
	);

	// Step B: Patch all referencing documents, picks, and broken links
	await runBatched(patchOps, "patch-docs");

	// Step C: Delete obsolete syndication records pointing to old archive posts
	await runBatched(
		allSyndications.map((s) => ({ delete: { id: s._id } })),
		"delete-syndications",
	);

	// Step D: Delete the 92 consolidated firebase-2025/2026-* posts
	await runBatched(
		fbDocs.map((d) => ({ delete: { id: d._id } })),
		"delete-old-fb-posts",
	);

	console.log("All Sanity mutations completed successfully.");
}

main().catch((err) => {
	console.error("FAILED:", err);
	process.exit(1);
});
