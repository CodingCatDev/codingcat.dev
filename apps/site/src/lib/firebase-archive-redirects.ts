export const HUB_AI =
	"/post/firebase-ai-logic-genkit-mcp-2025-2026-architecture-guide";
export const HUB_DATA =
	"/post/firebase-data-connect-sql-firestore-2025-2026-guide";
export const HUB_HOSTING =
	"/post/firebase-app-hosting-studio-2025-2026-deployment-guide";
export const HUB_PLATFORM =
	"/post/firebase-security-remote-config-web-platform-2025-2026-guide";

export const FIREBASE_HUB_SLUGS = [
	"firebase-ai-logic-genkit-mcp-2025-2026-architecture-guide",
	"firebase-data-connect-sql-firestore-2025-2026-guide",
	"firebase-app-hosting-studio-2025-2026-deployment-guide",
	"firebase-security-remote-config-web-platform-2025-2026-guide",
] as const;

const DATA_RE = /(dataconnect|fdc|sql-connect|firestore)/;
const HOSTING_RE =
	/(apphosting|app-hosting|firebase-studio|studio-|nextjs-adapters|cloud-next-.*announcements|google-io-.*announcements|whats-new-at-google-io|cloud-functions|turborepo)/;
const PLATFORM_RE =
	/(spend-caps|remote-config|three-layer-security|shopping-cart|ab-testing|console-pro-tips|app-testing-agent|continuous-improvement)/;
const AI_RE =
	/(ai-logic|genkit|gemini|vertex|imagen|mcp|agent-skills|prompt|ai-agent|ai-endpoint|on-device-ai|ai-powered|ai-studio|codex|maps-grounding|friendly-meals|cooking-assistant|eval-driven)/;

/**
 * Classifies legacy 2025/2026 Firebase archive post slugs into one of the
 * four consolidated Firebase hub posts. Returns `null` for non-archive slugs.
 */
export function classifyFirebaseArchiveSlug(slug: string): string | null {
	const clean = slug.trim().replace(/^\/+|\/+$/g, "");
	if (!/^firebase-202[56]-/i.test(clean)) {
		return null;
	}
	const s = clean.toLowerCase();
	if (DATA_RE.test(s)) {
		return HUB_DATA;
	}
	if (HOSTING_RE.test(s)) {
		return HUB_HOSTING;
	}
	if (PLATFORM_RE.test(s)) {
		return HUB_PLATFORM;
	}
	if (AI_RE.test(s)) {
		return HUB_AI;
	}
	return HUB_PLATFORM;
}
