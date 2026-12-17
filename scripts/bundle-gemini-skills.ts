/**
 * Bundles CodingCat.dev skills (SKILL.md + all references/*.md + tokens/tokens.json)
 * into standalone Markdown bundle files (.bundle.md) AND uploadable Gemini App
 * Skill archives (.skill.zip) in dist/gemini-web-skills/.
 *
 * Usage:
 *   node --experimental-strip-types scripts/bundle-gemini-skills.ts
 */

import { execFileSync } from "node:child_process";
import { cpSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const REPO_ROOT = resolve(__dirname, "..");
const SKILLS_DIR = join(REPO_ROOT, "skills");
const TOKENS_DIR = join(REPO_ROOT, "tokens");
const OUT_DIR = join(REPO_ROOT, "dist", "gemini-web-skills");

const GEMINI_STYLE_PRESET = `Always render visuals and copy in the CodingCat.dev 2027 Torn-Paper & Crisp Acoustic Foam Studio aesthetic:
1. Tight Niche Focus: AI-First Web Engineering on Google (Gemini, Chrome Built-in AI / Gemini Nano, WebMCP, Firebase AI Logic, Stitch, Antigravity) + Cloudflare Edge (Workers, Agents, D1) + Astro/TS, backed by Sanity as the Content Operating System.
2. Crisp Generated Acoustic Foam Standard: Ground every studio portrait, thumbnail, video bumper, and end-screen against acoustic-foam-wall-ref.jpg (evenly studio-lit alternating vertical-ribbed Royal Purple and horizontal-ribbed Charcoal acoustic wedge tiles, zero grainy webcam wall photos).
3. Updated 2027 (-40 lbs) Alex Likeness (@alex.patterson): Match alex-2027-likeness-sheet.jpg and alex-2027-ref-01..08.jpg (mid-40s Caucasian man with leaner jawline/build, short light-brown hair, blue-gray eyes, trimmed salt-and-pepper beard, NO glasses, ZERO rings on any finger, sleek round black Pixel Watch on left wrist only, fitted matte-black crew-neck t-shirt with official AJHeadphones.png on chest). Never paste static cutout stickers with neon halos.
4. 16:9 Thumbnails & 1200x630 Social Covers: Option A2 Torn Warm Chalkboard Paper (#FAF9FC dot grid) left + crisp studio foam portrait right, max 3 focal elements (2 to 4 chunky Nunito Black words, ONE clean hero product/metric card, scene-integrated Alex). Keep key elements inside the center 1200x630 safe zone and leave bottom-right 320x120px clear for the YouTube timestamp. Zero macOS dots, zero hex codes as canvas text.
5. Official Brand Marks Only: Place AJHeadphones.png large on a pure-white circular medallion when over purple/foam (never pair paw emojis with codingcat.dev). For Sanity, use the official monochrome angular zig-zag symbol + serif Sanity wordmark (never the legacy red square S).
6. Dual-Theme In-Article Diagrams & Resolve B-Roll Only: Keep technical Diagrams strictly inside articles or DaVinci Resolve V4 overlays using Chalkboard Paper (#FAF9FC / #2A1155) or Obsidian Indigo (#0B1326 / #C084FC) across the 12 engineering archetypes. Never write "Excalidraw" in user-facing UI copy, and never generate #000000 graph-paper UML thumbnails.
7. Editorial Voice: Direct Senior Solutions Architect tone. Zero em-dashes, en-dashes, or prose double-hyphens anywhere. Always use Markdown tables for comparisons.
`;

function bundleSkill(skillName: string): string | null {
	const skillPath = join(SKILLS_DIR, skillName);
	const skillMdPath = join(skillPath, "SKILL.md");
	if (!statSync(skillMdPath, { throwIfNoEntry: false })?.isFile()) {
		return null;
	}
	const refsDir = join(skillPath, "references");

	const parts: string[] = [];
	parts.push(`<!-- Bundled Gemini Web Skill: ${skillName} -->`);
	parts.push(readFileSync(skillMdPath, "utf8").trim());

	if (statSync(refsDir, { throwIfNoEntry: false })?.isDirectory()) {
		const refFiles = readdirSync(refsDir)
			.filter((f) => f.endsWith(".md"))
			.sort();

		for (const refFile of refFiles) {
			const refContent = readFileSync(join(refsDir, refFile), "utf8").trim();
			parts.push(
				`\n---\n\n<!-- Reference: references/${refFile} -->\n\n${refContent}`,
			);
		}
	}

	if (skillName === "codingcat-design-system") {
		const tokensJsonPath = join(TOKENS_DIR, "tokens.json");
		const themeCssPath = join(TOKENS_DIR, "theme.css");
		if (statSync(tokensJsonPath, { throwIfNoEntry: false })?.isFile()) {
			parts.push(
				`\n---\n\n## Bundled W3C Design Tokens (tokens/tokens.json)\n\n\`\`\`json\n${readFileSync(tokensJsonPath, "utf8").trim()}\n\`\`\``,
			);
		}
		if (statSync(themeCssPath, { throwIfNoEntry: false })?.isFile()) {
			parts.push(
				`\n---\n\n## Bundled Tailwind CSS v4 Theme (tokens/theme.css)\n\n\`\`\`css\n${readFileSync(themeCssPath, "utf8").trim()}\n\`\`\``,
			);
		}
	}

	return `${parts.join("\n")}\n`;
}

function zipSkill(skillName: string): void {
	const skillPath = join(SKILLS_DIR, skillName);
	if (!statSync(join(skillPath, "SKILL.md"), { throwIfNoEntry: false })?.isFile()) {
		return;
	}
	const zipOutFile = join(OUT_DIR, `${skillName}.skill.zip`);
	rmSync(zipOutFile, { force: true });
	const entries = ["SKILL.md"];
	if (statSync(join(skillPath, "references"), { throwIfNoEntry: false })?.isDirectory()) {
		entries.push("references");
	}
	if (statSync(join(skillPath, "assets"), { throwIfNoEntry: false })?.isDirectory()) {
		entries.push("assets");
	}
	try {
		execFileSync("zip", ["-rq", zipOutFile, ...entries], {
			cwd: skillPath,
		});
		console.log(`[bundle-gemini-skills] Wrote ${zipOutFile}`);
	} catch (err) {
		console.warn(`[bundle-gemini-skills] Could not zip ${skillName}:`, err);
	}
}

function main(): void {
	mkdirSync(OUT_DIR, { recursive: true });
	// Clean stale .bundle.md and .skill.zip files from previous iterations
	for (const existing of readdirSync(OUT_DIR)) {
		if (existing.endsWith(".bundle.md") || existing.endsWith(".skill.zip") || existing.endsWith(".txt")) {
			rmSync(join(OUT_DIR, existing), { force: true });
		}
	}

	const skills = readdirSync(SKILLS_DIR)
		.filter((name) => statSync(join(SKILLS_DIR, name)).isDirectory())
		.sort();

	const masterParts: string[] = [
		"# CodingCat.dev Complete Agent Toolkit Bundle (Gemini App Master Skill)\n",
	];

	for (const skill of skills) {
		const bundled = bundleSkill(skill);
		if (!bundled) {
			continue;
		}
		const outFile = join(OUT_DIR, `${skill}.bundle.md`);
		writeFileSync(outFile, bundled, "utf8");
		zipSkill(skill);
		masterParts.push(bundled);
		console.log(`[bundle-gemini-skills] Wrote ${outFile}`);
	}

	const masterOutFile = join(OUT_DIR, "codingcatdev-complete-toolkit.bundle.md");
	writeFileSync(masterOutFile, masterParts.join("\n\n===\n\n"), "utf8");
	console.log(`[bundle-gemini-skills] Wrote master bundle ${masterOutFile}`);

	const styleOutFile = join(OUT_DIR, "codingcat-gemini-style.txt");
	writeFileSync(styleOutFile, GEMINI_STYLE_PRESET, "utf8");
	console.log(`[bundle-gemini-skills] Wrote Gemini Style preset ${styleOutFile}`);

	// Build a single all-in-one Master Skill Zip (codingcatdev-complete-toolkit.skill.zip)
	// for direct upload to Gemini App (gemini.google.com) with all 6 canonical skills,
	// references, W3C tokens, official AJ & Sanity marks, crisp studio foam, and -40 lbs likeness refs.
	const tmpMasterDir = "/tmp/codingcatdev-master-skill-staging";
	rmSync(tmpMasterDir, { recursive: true, force: true });
	mkdirSync(join(tmpMasterDir, "references"), { recursive: true });
	mkdirSync(join(tmpMasterDir, "assets"), { recursive: true });
	mkdirSync(join(tmpMasterDir, "tokens"), { recursive: true });

	const masterCoreSkills = [
		"codingcat-brand-studio",
		"codingcat-growth-marketing",
		"codingcat-editorial-crew",
		"codingcat-podcast-editor",
		"alex-voice-and-copy",
		"codingcat-design-system",
	];

	const masterSkillFrontmatter = `---
name: codingcatdev-complete-studio
description: Complete 2027 CodingCat.dev Studio Skill for Alex Patterson (@alex.patterson): Torn-Paper & crisp foam Brand Studio, -40 lbs 16-Pose Likeness Pack, Growth Marketing, Podcast Story Editor, Design System, and Voice.
---

`;
	const masterSkillSections = masterCoreSkills
		.map((s) => join(SKILLS_DIR, s, "SKILL.md"))
		.filter((p) => statSync(p, { throwIfNoEntry: false })?.isFile())
		.map((p) => readFileSync(p, "utf8").replace(/^---[\s\S]*?---\s*/, "").trim());

	writeFileSync(
		join(tmpMasterDir, "SKILL.md"),
		masterSkillFrontmatter + masterSkillSections.join("\n\n---\n\n"),
		"utf8",
	);

	for (const coreSkill of masterCoreSkills) {
		const rDir = join(SKILLS_DIR, coreSkill, "references");
		if (statSync(rDir, { throwIfNoEntry: false })?.isDirectory()) {
			for (const rf of readdirSync(rDir).filter((f) => f.endsWith(".md"))) {
				writeFileSync(join(tmpMasterDir, "references", rf), readFileSync(join(rDir, rf)));
			}
		}
	}

	const brandAssetsDir = join(SKILLS_DIR, "codingcat-brand-studio", "assets");
	if (statSync(brandAssetsDir, { throwIfNoEntry: false })?.isDirectory()) {
		cpSync(brandAssetsDir, join(tmpMasterDir, "assets"), { recursive: true });
	}

	const repoAj = join(REPO_ROOT, "assets", "AJHeadphones.png");
	if (statSync(repoAj, { throwIfNoEntry: false })?.isFile()) {
		cpSync(repoAj, join(tmpMasterDir, "assets", "AJHeadphones.png"));
	}

	for (const tf of ["tokens.json", "theme.css"]) {
		const tp = join(TOKENS_DIR, tf);
		if (statSync(tp, { throwIfNoEntry: false })?.isFile()) {
			writeFileSync(join(tmpMasterDir, "tokens", tf), readFileSync(tp));
		}
	}

	const masterZipOutFile = join(OUT_DIR, "codingcatdev-complete-toolkit.skill.zip");
	rmSync(masterZipOutFile, { force: true });
	execFileSync("zip", ["-rq", masterZipOutFile, "SKILL.md", "references", "assets", "tokens"], {
		cwd: tmpMasterDir,
	});
	rmSync(tmpMasterDir, { recursive: true, force: true });
	console.log(`[bundle-gemini-skills] Wrote Master Skill Zip ${masterZipOutFile}`);
}

main();
