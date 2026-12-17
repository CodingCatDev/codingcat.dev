#!/usr/bin/env node
/**
 * Comprehensive Antigravity Brain & CodingCat.dev Asset Backup to Google Drive (`gdrive:`)
 *
 * Backs up:
 * 1. /home/alex/.gemini/antigravity-cli/brain/ (all artifacts, .user_uploaded, .tempmediaStorage,
 *    scratch scripts, and .system_generated/logs/media/* + transcripts) into:
 *    - Human-readable folders by Date + Title (`01_Brain_By_Date_and_Title/`)
 *    - Flat master media gallery (`00_All_Brain_Media_and_Diagrams/`)
 *    - Exact UUID folders (`01_Brain_By_UUID/`)
 *    - Master Markdown & JSON index (`00_BRAIN_ASSETS_INDEX.md` / `.json`)
 * 2. /home/alex/.gemini/antigravity-cli/scratch/ + /home/alex/.gemini/antigravity-ide/brain/
 *    + standalone /home/alex/research-dossier.md & /home/alex/video-script.md
 * 3. /home/alex/Videos/CodingCat-Courses/ -> `gdrive:CodingCat-Courses` (all 32 courses)
 * 4. /home/alex/codingcat.dev/tools/video-studio/out/ & assets/ (all 137 lesson videos, WAVs, storyboards, thumbnails)
 * 5. /home/alex/codingcat.dev/assets/, apps/site/public/, skills/, scripts/assets/, dist/
 * 6. /home/alex/codingcat-social-agent/assets/ & shorts-cache/, /home/alex/mayville-monitor/public/pdfs/,
 *    /home/alex/firebase-brand-assets/, /home/alex/sanity-logos/, /home/alex/Pictures/
 * 7. Full compressed archive of `/home/alex/.gemini/antigravity-cli/brain` + `conversation_summaries.db`
 *    and Sanity dataset exports (`/home/alex/codingcat.dev/export/*.tar.gz`).
 */

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const RCLONE = "/home/alex/codingcat-social-agent/bin/rclone";
const RCLONE_CONF = "/home/alex/.config/rclone/rclone.conf";
const BRAIN_DIR = "/home/alex/.gemini/antigravity-cli/brain";
const IDE_BRAIN_DIR = "/home/alex/.gemini/antigravity-ide/brain";
const SCRATCH_DIR = "/home/alex/.gemini/antigravity-cli/scratch";
const DB_PATH = "/home/alex/.gemini/antigravity-cli/conversation_summaries.db";
const STAGING_DIR = "/tmp/codingcat-antigravity-gdrive-staging";
const GDRIVE_DEST = "gdrive:CodingCat-Antigravity-Backup";

function slugify(str) {
	return (
		(str || "untitled")
			.toLowerCase()
			.replace(/[^a-z0-9]+/g, "-")
			.replace(/^-+|-+$/g, "")
			.slice(0, 60) || "untitled"
	);
}

function loadConversationSummaries() {
	try {
		const pyOut = execFileSync(
			"python3",
			[
				"-c",
				`
import sqlite3, json
conn = sqlite3.connect(${JSON.stringify(DB_PATH)})
cur = conn.cursor()
rows = cur.execute("SELECT conversation_id, title, preview, last_modified_time, workspace_uris, step_count FROM conversation_summaries").fetchall()
out = {}
for cid, title, preview, lmt, ws, sc in rows:
    out[cid] = {
        "title": title or preview or "Untitled Conversation",
        "preview": preview or "",
        "lastModified": lmt or "",
        "workspace": ws or "",
        "stepCount": sc or 0
    }
print(json.dumps(out))
`,
			],
			{ encoding: "utf8" },
		);
		return JSON.parse(pyOut);
	} catch (err) {
		console.warn("Could not read conversation_summaries.db:", err.message);
		return {};
	}
}

function walkFiles(dir, filterFn = () => true) {
	const results = [];
	if (!fs.existsSync(dir)) return results;
	const entries = fs.readdirSync(dir, { withFileTypes: true });
	for (const entry of entries) {
		const fullPath = path.join(dir, entry.name);
		if (!filterFn(fullPath, entry)) continue;
		if (entry.isDirectory()) {
			results.push(...walkFiles(fullPath, filterFn));
		} else if (entry.isFile()) {
			results.push(fullPath);
		}
	}
	return results;
}

function rcloneCopy(src, dest, extraArgs = []) {
	if (!fs.existsSync(src)) {
		console.log(`  [skip] ${src} does not exist`);
		return;
	}
	console.log(`  -> Syncing ${src} => ${dest} ...`);
	execFileSync(
		RCLONE,
		[
			"copy",
			src,
			dest,
			"--config",
			RCLONE_CONF,
			"--transfers",
			"16",
			"--checkers",
			"16",
			"--fast-list",
			...extraArgs,
		],
		{ stdio: "inherit" },
	);
}

function stageBrainAssets() {
	console.log("1. Staging Antigravity Brain artifacts, media, and conversation index...");
	fs.rmSync(STAGING_DIR, { recursive: true, force: true });
	const byUuidDir = path.join(STAGING_DIR, "01_Brain_By_UUID");
	const byTitleDir = path.join(STAGING_DIR, "01_Brain_By_Date_and_Title");
	const flatMediaDir = path.join(STAGING_DIR, "00_All_Brain_Media_and_Diagrams");
	fs.mkdirSync(byUuidDir, { recursive: true });
	fs.mkdirSync(byTitleDir, { recursive: true });
	fs.mkdirSync(flatMediaDir, { recursive: true });

	const summaries = loadConversationSummaries();
	const convDirs = fs
		.readdirSync(BRAIN_DIR, { withFileTypes: true })
		.filter((d) => d.isDirectory())
		.map((d) => d.name);

	const indexRows = [];
	let totalAssetFiles = 0;
	let totalMediaFiles = 0;

	const mediaExts = new Set([
		".png",
		".jpg",
		".jpeg",
		".webp",
		".gif",
		".svg",
		".mp4",
		".webm",
		".wav",
		".mp3",
		".glb",
		".blend",
		".pdf",
	]);

	for (const cid of convDirs) {
		const cRoot = path.join(BRAIN_DIR, cid);
		const meta = summaries[cid] || {
			title: "Conversation",
			lastModified: "",
			workspace: "",
			stepCount: 0,
		};

		// Collect all user/agent files outside .system_generated, plus .system_generated/logs/media/* and transcript.jsonl
		const files = walkFiles(cRoot, (fullPath, entry) => {
			if (entry.name === "node_modules" || entry.name === ".venv" || entry.name === ".git") {
				return false;
			}
			const rel = path.relative(cRoot, fullPath);
			if (rel.startsWith(".system_generated")) {
				if (
					rel === ".system_generated" ||
					rel === path.join(".system_generated", "logs") ||
					rel.startsWith(path.join(".system_generated", "logs", "media")) ||
					rel === path.join(".system_generated", "logs", "transcript.jsonl")
				) {
					return true;
				}
				return false;
			}
			return true;
		});

		// Filter out conversations that ONLY have transcript.jsonl and no other artifacts/media if we want,
		// wait: keeping transcript.jsonl in 01_Brain_By_UUID is great, and in 01_Brain_By_Date_and_Title we highlight conversations with artifacts/media + transcripts!
		const nonTranscriptFiles = files.filter(
			(f) => !f.endsWith("transcript.jsonl") && !f.endsWith(".metadata.json") && !f.endsWith(".resolved"),
		);

		const datePrefix = (meta.lastModified || "").slice(0, 10) || "2026-11-04";
		const folderLabel = `${datePrefix}_${slugify(meta.title)}_${cid.slice(0, 8)}`;

		for (const f of files) {
			const rel = path.relative(cRoot, f);
			// Copy to UUID folder
			const destUuid = path.join(byUuidDir, cid, rel);
			fs.mkdirSync(path.dirname(destUuid), { recursive: true });
			fs.copyFileSync(f, destUuid);

			// If conversation has artifacts/media, also copy to readable folder
			if (nonTranscriptFiles.length > 0) {
				const cleanRel = rel.replace(/^\.system_generated\/logs\/media\//, "step_media/");
				const destTitle = path.join(byTitleDir, folderLabel, cleanRel);
				fs.mkdirSync(path.dirname(destTitle), { recursive: true });
				fs.copyFileSync(f, destTitle);
			}

			const ext = path.extname(f).toLowerCase();
			if (mediaExts.has(ext)) {
				totalMediaFiles++;
				const flatName = `${datePrefix}_${cid.slice(0, 8)}_${path.basename(f)}`;
				fs.copyFileSync(f, path.join(flatMediaDir, flatName));
			}
			totalAssetFiles++;
		}

		if (nonTranscriptFiles.length > 0) {
			indexRows.push({
				conversationId: cid,
				date: datePrefix,
				title: meta.title.replace(/\|/g, "-").replace(/\r?\n/g, " "),
				folderLabel,
				assetCount: nonTranscriptFiles.length,
				sampleFiles: nonTranscriptFiles
					.map((f) => path.relative(cRoot, f))
					.slice(0, 6)
					.join(", "),
			});
		}
	}

	indexRows.sort((a, b) => b.date.localeCompare(a.date) || b.assetCount - a.assetCount);

	const mdLines = [
		"# CodingCat.dev & Antigravity Brain Assets Index",
		"",
		`- **Generated At**: ${new Date().toISOString()}`,
		`- **Total Conversations Scanned**: ${convDirs.length}`,
		`- **Conversations With Artifacts / Media**: ${indexRows.length}`,
		`- **Total Files Staged (Artifacts + Media + Transcripts)**: ${totalAssetFiles}`,
		`- **Total Visual / Media Assets (PNG/JPG/SVG/MP4/GLB/PDF)**: ${totalMediaFiles}`,
		"",
		"## Conversations With Artifacts & Visual Assets",
		"",
		"| Date | Conversation Title | UUID | Assets | Readable Folder | Key Files |",
		"| :--- | :--- | :--- | :--- | :--- | :--- |",
		...indexRows.map(
			(r) =>
				`| ${r.date} | **${r.title}** | \`${r.conversationId}\` | ${r.assetCount} | \`${r.folderLabel}\` | \`${r.sampleFiles}\` |`,
		),
		"",
	];

	fs.writeFileSync(path.join(STAGING_DIR, "00_BRAIN_ASSETS_INDEX.md"), mdLines.join("\n"), "utf8");
	fs.writeFileSync(
		path.join(STAGING_DIR, "00_BRAIN_ASSETS_INDEX.json"),
		JSON.stringify(indexRows, null, 2),
		"utf8",
	);
	console.log(
		`   Staged ${totalAssetFiles} files (${totalMediaFiles} media files) across ${indexRows.length} asset-bearing conversations.`,
	);
}

function main() {
	stageBrainAssets();

	console.log("\n2. Syncing Staged Brain Artifacts, Media & Index to Google Drive...");
	rcloneCopy(STAGING_DIR, `${GDRIVE_DEST}/01_Antigravity_Brain`);

	if (fs.existsSync(IDE_BRAIN_DIR)) {
		rcloneCopy(IDE_BRAIN_DIR, `${GDRIVE_DEST}/01_Antigravity_IDE_Brain`);
	}

	console.log("\n3. Syncing Antigravity Scratch Projects & Research Dossiers...");
	rcloneCopy(SCRATCH_DIR, `${GDRIVE_DEST}/02_Antigravity_Scratch`, [
		"--exclude",
		".venv/**",
		"--exclude",
		"node_modules/**",
		"--exclude",
		".pytest_cache/**",
		"--exclude",
		"__pycache__/**",
	]);
	for (const f of ["/home/alex/research-dossier.md", "/home/alex/video-script.md"]) {
		if (fs.existsSync(f)) {
			rcloneCopy(f, `${GDRIVE_DEST}/02_Antigravity_Scratch/root-docs`);
		}
	}

	console.log("\n4. Syncing All 32 Courses in /home/alex/Videos/CodingCat-Courses to gdrive:CodingCat-Courses...");
	rcloneCopy("/home/alex/Videos/CodingCat-Courses", "gdrive:CodingCat-Courses");

	console.log("\n5. Syncing Video Studio Outputs (137 Lesson MP4s, Voiceover WAVs, Storyboards, Thumbnails)...");
	rcloneCopy(
		"/home/alex/codingcat.dev/tools/video-studio/out",
		`${GDRIVE_DEST}/04_Video_Studio_Outputs/out`,
		["--exclude", "frames-fast/**"],
	);
	rcloneCopy(
		"/home/alex/codingcat.dev/tools/video-studio/assets",
		`${GDRIVE_DEST}/04_Video_Studio_Outputs/assets`,
	);

	console.log("\n6. Syncing CodingCat.dev Brand, Mascot (2D/3D GLB), Public & Skill Assets...");
	rcloneCopy("/home/alex/codingcat.dev/assets", `${GDRIVE_DEST}/03_CodingCat_Repo_Assets/assets`);
	rcloneCopy(
		"/home/alex/codingcat.dev/apps/site/public",
		`${GDRIVE_DEST}/03_CodingCat_Repo_Assets/site-public`,
	);
	rcloneCopy("/home/alex/codingcat.dev/skills", `${GDRIVE_DEST}/03_CodingCat_Repo_Assets/skills`);
	rcloneCopy(
		"/home/alex/codingcat.dev/scripts/assets",
		`${GDRIVE_DEST}/03_CodingCat_Repo_Assets/scripts-assets`,
	);
	rcloneCopy("/home/alex/codingcat.dev/dist", `${GDRIVE_DEST}/03_CodingCat_Repo_Assets/dist`);
	rcloneCopy(
		"/home/alex/codingcat.dev/dist/gemini-web-skills",
		`${GDRIVE_DEST}/00_Gemini_Web_Skills_Zips`,
	);
	rcloneCopy(
		"/home/alex/.gemini/config/skills",
		`${GDRIVE_DEST}/00_Gemini_Global_Skills_Config`,
		["--copy-links"],
	);
	rcloneCopy(
		"/home/alex/codingcat-social-agent/assets",
		`${GDRIVE_DEST}/03_CodingCat_Repo_Assets/social-agent-assets`,
	);
	rcloneCopy(
		"/home/alex/codingcat-social-agent/shorts-cache",
		`${GDRIVE_DEST}/03_CodingCat_Repo_Assets/shorts-cache`,
	);
	rcloneCopy(
		"/home/alex/firebase-brand-assets",
		`${GDRIVE_DEST}/03_CodingCat_Repo_Assets/firebase-brand-assets`,
	);
	rcloneCopy("/home/alex/sanity-logos", `${GDRIVE_DEST}/03_CodingCat_Repo_Assets/sanity-logos`);
	rcloneCopy("/home/alex/Pictures", `${GDRIVE_DEST}/03_CodingCat_Repo_Assets/Pictures`);
	rcloneCopy(
		"/home/alex/mayville-monitor/public/pdfs",
		`${GDRIVE_DEST}/03_CodingCat_Repo_Assets/mayville-monitor-pdfs`,
	);

	console.log("\n7. Syncing Sanity Dataset & Media Export Archives...");
	if (fs.existsSync("/home/alex/codingcat.dev/export/dev.tar.gz")) {
		rcloneCopy(
			"/home/alex/codingcat.dev/export/dev.tar.gz",
			`${GDRIVE_DEST}/05_Sanity_and_Brain_Archives`,
		);
		rcloneCopy(
			"/home/alex/codingcat.dev/export/dev.tar.gz",
			"gdrive:CodingCatDev Archive/CodingCat.dev Sanity Backups",
		);
	}
	if (fs.existsSync("/home/alex/codingcat.dev/export/production.tar.gz")) {
		rcloneCopy(
			"/home/alex/codingcat.dev/export/production.tar.gz",
			`${GDRIVE_DEST}/05_Sanity_and_Brain_Archives`,
		);
		rcloneCopy(
			"/home/alex/codingcat.dev/export/production.tar.gz",
			"gdrive:CodingCatDev Archive/CodingCat.dev Sanity Backups",
		);
	}

	if (!process.argv.includes("--skip-full-tar")) {
		console.log("\n8. Creating & Uploading Full Compressed Archive of Antigravity Brain + Conversation DB...");
		const archivePath = "/tmp/antigravity-brain-full-snapshot.tar.gz";
		execFileSync(
			"tar",
			[
				"-czf",
				archivePath,
				"--ignore-failed-read",
				"--warning=no-file-changed",
				"-C",
				"/home/alex/.gemini/antigravity-cli",
				"brain",
				"conversation_summaries.db",
				"history.jsonl",
				"annotations",
			],
			{ stdio: "inherit" },
		);
		rcloneCopy(archivePath, `${GDRIVE_DEST}/05_Sanity_and_Brain_Archives`);
		fs.rmSync(archivePath, { force: true });
	}
	fs.rmSync(STAGING_DIR, { recursive: true, force: true });

	console.log("\n✅ All Antigravity Brain & CodingCat.dev assets are backed up to Google Drive!");
}

main();
