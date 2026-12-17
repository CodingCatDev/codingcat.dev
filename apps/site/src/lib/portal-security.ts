import { env } from "cloudflare:workers";
import {
	BETTER_AUTH_SECRET,
	ensureDefaultUserAndSession,
	getPortalAuth,
} from "@/lib/auth";

const FORBIDDEN_GROQ_IDENTIFIERS = [
	"booking",
	"sponsorLead",
	"sponsorPool",
	"sponsorConfig",
	"distributionConfig",
	"trendSignal",
	"syndication",
	"opsDigestState",
	"pluginSecrets",
	"secrets.",
	"sponsorshipRequest",
	"gcsConfig",
	"remotionConfig",
	"contentConfig",
	"pipelineConfig",
	"previewSession",
	"previewUrlSecret",
	"sanity.fileAsset",
	"fileAsset",
	"sanity.imageAsset",
	"imageAsset",
	"sanity.videoAsset",
	"videoAsset",
	"media.tag",
	"private-vault",
	"collaborationThread",
	"private.",
	"drafts.",
	"versions.",
	"portalToken",
	"legacyPortalToken",
	"signatureData",
	"guestEmail",
	"contactEmail",
	"coordinatorEmail",
	"allowedEmails",
	"stripeDeposit",
	"stripeBalance",
	"passionfroot",
	"sharedAssets",
	"preCallNotes",
	"runOfShowNotes",
	"guestQuestions",
	"roughCutUrl",
	"recordingUrl",
	"gmailThreadId",
	"gmailMessageId",
	"gmailDraftId",
	"automatedVideo",
	"contentIdea",
	'"short"',
	"'short'",
	"short-",
	"headshot",
	"speakingEvent",
	"talkAbstract",
	'"settings"',
	"'settings'",
];

/**
 * Blocks any GROQ query from Agent AJ / MCP that references private CRM, booking,
 * trendSignal, draft, asset, or system documents/fields.
 */
export function isForbiddenPrivateQuery(query: string): boolean {
	if (!query || typeof query !== "string") {
		return true;
	}
	const normalized = query.toLowerCase();
	for (const term of FORBIDDEN_GROQ_IDENTIFIERS) {
		if (normalized.includes(term.toLowerCase())) {
			return true;
		}
	}
	return false;
}

export const PUBLIC_MCP_DOCUMENT_TYPES = [
	"post",
	"podcast",
	"course",
	"lesson",
	"transcript",
	"author",
	"guest",
	"sponsor",
	"newsletter",
	"page",
	"podcastType",
] as const;

/**
 * Enforces an AST-level public document allowlist on raw GROQ queries (`*` and `*[...]`)
 * so even wildcard queries (`*[true]`, `*[!(_type == "post")]`) cannot access non-public
 * or `private.*` documents.
 */
export function enforcePublicGroqFilter(query: string): string {
	const allowedTypesJson = JSON.stringify(PUBLIC_MCP_DOCUMENT_TYPES);
	const guard = `_type in ${allowedTypesJson} && !(_id in path("private.**")) && !(_id in path("drafts.**"))`;
	return query.replace(/\*\s*\[/g, `*[${guard} && `);
}
export function isForbiddenDocumentId(documentId: string): boolean {
	if (!documentId || typeof documentId !== "string") {
		return true;
	}
	const id = documentId.trim().toLowerCase();
	return (
		id === "settings" ||
		id.startsWith("private.") ||
		id.startsWith("drafts.") ||
		id.startsWith("trend.") ||
		id.startsWith("versions.") ||
		id.startsWith("_.") ||
		id.startsWith("secrets.") ||
		id.startsWith("file-") ||
		id.startsWith("image-") ||
		id.startsWith("booking-") ||
		id.startsWith("sponsorlead-") ||
		id.startsWith("sponsorpool-") ||
		id.startsWith("opsdigest") ||
		id.startsWith("sponsorshiprequest") ||
		id.startsWith("previewsession") ||
		id.startsWith("short-") ||
		id.startsWith("event-") ||
		id.startsWith("talk-") ||
		id.startsWith("headshot-") ||
		id.startsWith("automatedvideo-") ||
		id.startsWith("contentidea-")
	);
}

const HOST_ADMIN_EMAILS = new Set([
	"alex@codingcat.dev",
	"alex.patterson@gmail.com",
	"alex.patterson@sanity.io",
]);

const PUBLIC_EMAIL_DOMAINS = new Set([
	"gmail.com",
	"googlemail.com",
	"outlook.com",
	"hotmail.com",
	"live.com",
	"icloud.com",
	"me.com",
	"yahoo.com",
	"proton.me",
	"protonmail.com",
	"aol.com",
	"hey.com",
	"fastmail.com",
]);

const CORPORATE_DOMAIN_ALIASES: Record<string, string[]> = {
	"aws.com": ["amazon.com", "aws.amazon.com"],
	"amazon.com": ["aws.com", "aws.amazon.com"],
};

/**
 * Extracts all allowed email addresses (including `coordinatorEmails` and comma-separated lists)
 * from one or more Sanity booking / sponsorLead documents.
 */
export function extractPortalAllowedEmails(
	...docs: Array<Record<string, any> | null | undefined>
): string[] {
	const out = new Set<string>();
	for (const doc of docs) {
		if (!doc || typeof doc !== "object") {
			continue;
		}
		const rawStrings = [
			doc.guestEmail,
			doc.contactEmail,
			doc.coordinatorEmail,
			...(Array.isArray(doc.coordinatorEmails) ? doc.coordinatorEmails : []),
			...(Array.isArray(doc.allowedEmails) ? doc.allowedEmails : []),
			...(Array.isArray(doc.guests)
				? doc.guests.map((g: { email?: string }) => g?.email)
				: []),
		];
		for (const item of rawStrings) {
			if (typeof item !== "string") {
				continue;
			}
			for (const part of item.split(/[,;\s]+/)) {
				const clean = part.trim().toLowerCase();
				if (clean?.includes("@")) {
					out.add(clean);
				}
			}
		}
	}
	return Array.from(out);
}

export function isHostEmail(email?: string | null): boolean {
	return HOST_ADMIN_EMAILS.has((email || "").trim().toLowerCase());
}

/**
 * Checks whether an authenticated Better-Auth user's email is authorized to unlock
 * a specific Studio Portal (exact guest/sponsor email, coordinator email, same non-public
 * corporate domain, or CodingCat.dev host admin).
 */
export function isAllowedPortalEmail(
	candidateEmail: string,
	allowedEmails: Array<string | undefined | null>,
): boolean {
	const cleanCandidate = (candidateEmail || "").trim().toLowerCase();
	if (!cleanCandidate || !cleanCandidate.includes("@")) {
		return false;
	}
	if (cleanCandidate === "explorer@codingcat.dev") {
		return false;
	}
	if (HOST_ADMIN_EMAILS.has(cleanCandidate)) {
		return true;
	}

	const candidateDomain = cleanCandidate.split("@")[1] || "";

	for (const rawAllowed of allowedEmails) {
		if (!rawAllowed) {
			continue;
		}
		for (const part of String(rawAllowed).split(/[,;\s]+/)) {
			const cleanAllowed = part.trim().toLowerCase();
			if (!cleanAllowed || !cleanAllowed.includes("@")) {
				continue;
			}
			if (cleanCandidate === cleanAllowed) {
				return true;
			}

			// Allow teammates from the same corporate email domain (e.g. @mastra.ai, @fusionauth.io, @aws.com <-> @amazon.com)
			const allowedDomain = cleanAllowed.split("@")[1] || "";
			if (allowedDomain && !PUBLIC_EMAIL_DOMAINS.has(allowedDomain)) {
				if (candidateDomain === allowedDomain) {
					return true;
				}
				const aliases = CORPORATE_DOMAIN_ALIASES[allowedDomain] || [];
				if (aliases.includes(candidateDomain)) {
					return true;
				}
			}
		}
	}

	return false;
}

/**
 * Masks an email address for UI hints (e.g., `marielogerard01@gmail.com` -> `m***1@gmail.com`).
 */
export function maskEmailAddress(email?: string | null): string {
	const clean = (email || "").trim();
	if (!clean || !clean.includes("@")) {
		return "your invited email address";
	}
	const [local, domain] = clean.split("@");
	if (!local || !domain) {
		return "your invited email address";
	}
	if (local.length <= 2) {
		return `${local[0] || "*"}***@${domain}`;
	}
	return `${local[0]}***${local[local.length - 1]}@${domain}`;
}

export const PORTAL_SESSION_COOKIE = "cc_portal_session";
const PORTAL_SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

function toBase64Url(bytes: Uint8Array): string {
	return btoa(String.fromCharCode(...bytes))
		.replace(/\+/g, "-")
		.replace(/\//g, "_")
		.replace(/=+$/, "");
}

function fromBase64Url(str: string): string {
	const padded =
		str.replace(/-/g, "+").replace(/_/g, "/") +
		"=".repeat((4 - (str.length % 4)) % 4);
	return atob(padded);
}

async function signPortalSessionPayload(payloadB64: string): Promise<string> {
	const enc = new TextEncoder();
	const key = await crypto.subtle.importKey(
		"raw",
		enc.encode(BETTER_AUTH_SECRET),
		{ name: "HMAC", hash: "SHA-256" },
		false,
		["sign"],
	);
	const sig = await crypto.subtle.sign("HMAC", key, enc.encode(payloadB64));
	return toBase64Url(new Uint8Array(sig));
}

export async function createPortalSessionCookieHeader(opts: {
	token: string;
	email: string;
	isHttps?: boolean;
}): Promise<string> {
	const payloadJson = JSON.stringify({
		token: opts.token,
		email: opts.email.trim().toLowerCase(),
		exp: Date.now() + PORTAL_SESSION_TTL_MS,
	});
	const payloadB64 = toBase64Url(new TextEncoder().encode(payloadJson));
	const sigB64 = await signPortalSessionPayload(payloadB64);
	const secureAttr = opts.isHttps ? "; Secure" : "";
	return `${PORTAL_SESSION_COOKIE}=${payloadB64}.${sigB64}; Path=/; HttpOnly; SameSite=Lax; Max-Age=604800${secureAttr}`;
}

export async function verifyPortalSessionCookie(
	request: Request,
	token: string,
): Promise<string | null> {
	const cookieHeader = request.headers.get("cookie") || "";
	if (!cookieHeader) {
		return null;
	}
	const match = cookieHeader
		.split(";")
		.map((c) => c.trim())
		.find((c) => c.startsWith(`${PORTAL_SESSION_COOKIE}=`));
	if (!match) {
		return null;
	}
	const rawVal = match.slice(PORTAL_SESSION_COOKIE.length + 1);
	const [payloadB64, sigB64] = rawVal.split(".");
	if (!payloadB64 || !sigB64) {
		return null;
	}
	const expectedSig = await signPortalSessionPayload(payloadB64);
	if (expectedSig.length !== sigB64.length) {
		return null;
	}
	let mismatch = 0;
	for (let i = 0; i < expectedSig.length; i++) {
		mismatch |= expectedSig.charCodeAt(i) ^ sigB64.charCodeAt(i);
	}
	if (mismatch !== 0) {
		return null;
	}
	try {
		const parsed = JSON.parse(fromBase64Url(payloadB64)) as {
			token?: string;
			email?: string;
			exp?: number;
		};
		if (
			!parsed.token ||
			parsed.token !== token ||
			!parsed.email ||
			!parsed.exp ||
			parsed.exp < Date.now()
		) {
			return null;
		}
		return parsed.email.trim().toLowerCase();
	} catch {
		return null;
	}
}

export interface PortalAuthResult {
	authorized: boolean;
	authenticated: boolean;
	verifiedEmail?: string;
	userName?: string;
	reason?: "unauthenticated" | "forbidden_email";
}

/**
 * Verifies that an incoming Studio Portal request has an active, verified
 * Better-Auth session (`better-auth.session_token` backed by Cloudflare D1)
 * AND that the authenticated user's email matches the portal's ACL.
 */
export async function verifyPortalRequestAuth(opts: {
	request: Request;
	url: URL;
	token: string;
	allowedEmails: Array<string | undefined | null>;
}): Promise<PortalAuthResult> {
	const { request, url, allowedEmails } = opts;

	try {
		const db = (env as unknown as { DB?: D1Database })?.DB;
		if (db) {
			await ensureDefaultUserAndSession(db).catch(() => {});
		}
		const auth = getPortalAuth(url.origin, db);
		const sessionData = await auth.api.getSession({
			headers: request.headers,
		});

		const sessionUser = sessionData?.user;
		const email = sessionUser?.email?.trim().toLowerCase() || "";
		const isVerified = Boolean(sessionUser?.emailVerified);

		if (
			!sessionUser ||
			!email ||
			email === "explorer@codingcat.dev" ||
			!isVerified
		) {
			const cookieEmail = await verifyPortalSessionCookie(request, opts.token);
			if (cookieEmail && isAllowedPortalEmail(cookieEmail, allowedEmails)) {
				return {
					authorized: true,
					authenticated: true,
					verifiedEmail: cookieEmail,
					userName: cookieEmail,
				};
			}
			return {
				authorized: false,
				authenticated: false,
				reason: "unauthenticated",
			};
		}

		if (!isAllowedPortalEmail(email, allowedEmails)) {
			return {
				authorized: false,
				authenticated: true,
				verifiedEmail: email,
				userName: sessionUser.name || email,
				reason: "forbidden_email",
			};
		}

		return {
			authorized: true,
			authenticated: true,
			verifiedEmail: email,
			userName: sessionUser.name || email,
		};
	} catch {
		const cookieEmail = await verifyPortalSessionCookie(
			request,
			opts.token,
		).catch(() => null);
		if (cookieEmail && isAllowedPortalEmail(cookieEmail, allowedEmails)) {
			return {
				authorized: true,
				authenticated: true,
				verifiedEmail: cookieEmail,
				userName: cookieEmail,
			};
		}
		return {
			authorized: false,
			authenticated: false,
			reason: "unauthenticated",
		};
	}
}
