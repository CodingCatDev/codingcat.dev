import { defineMiddleware } from "astro:middleware";
import { env } from "cloudflare:workers";
import { trackEdgeRequest } from "@/lib/analytics";
import { classifyFirebaseArchiveSlug } from "@/lib/firebase-archive-redirects";
import { htmlToMarkdown } from "@/lib/html-to-markdown";
import { resolveLegacyRedirect } from "@/lib/legacy-redirects";
import { createSanityContext, PREVIEW_COOKIE } from "@/lib/sanity/context";
import { resolveSiteUrl } from "@/lib/site";
import { getTopicBySlug } from "@/lib/topics";

const NON_SLUG_LISTING_SEGMENTS = new Set([
	"page",
	"rss.xml",
	"rss.json",
	"llms.txt",
	"index.md",
]);

function resolveSiteLegacyRedirect(pathname: string): string | null {
	const cleanPath =
		pathname.length > 1 ? pathname.replace(/\/+$/, "") || "/" : pathname;

	if (cleanPath.startsWith("/page/")) {
		const pageSlug = cleanPath.slice("/page/".length);
		if (pageSlug) {
			if (pageSlug === "privacy-policy") {
				return "/privacy";
			}
			if (pageSlug === "docs") {
				return "/developers";
			}
			return `/${pageSlug}`;
		}
	}
	if (/^\/podcast\/[^/]+\/rss\.xml$/.test(cleanPath)) {
		return "/podcasts/rss.xml";
	}
	if (
		cleanPath.startsWith("/cgi/go/") ||
		cleanPath === "/books" ||
		cleanPath === "/guest/columns.html" ||
		cleanPath === "/guest/Pictures" ||
		cleanPath === "/guest/bw-mariel-auto.jpg" ||
		cleanPath === "/guest/dot-plan.txt"
	) {
		return "/guest/randal-schwartz";
	}

	if (cleanPath.startsWith("/post/") && !cleanPath.endsWith(".md")) {
		const slug = cleanPath.slice("/post/".length);
		if (slug && !slug.includes("/")) {
			const fbDest = classifyFirebaseArchiveSlug(slug);
			if (fbDest) {
				return fbDest;
			}
		}
	}

	if (cleanPath.startsWith("/posts/") && !cleanPath.endsWith(".md")) {
		const rest = cleanPath.slice("/posts/".length);
		if (rest && !rest.includes("/")) {
			const fbDest = classifyFirebaseArchiveSlug(rest);
			return fbDest ?? `/post/${rest}`;
		}
	}

	if (cleanPath.startsWith("/course/intro-to-svelte/lesson/")) {
		const lessonSlug = cleanPath.slice(
			"/course/intro-to-svelte/lesson/".length,
		);
		if (lessonSlug && !lessonSlug.includes("/")) {
			return `/course/svelte/lesson/${lessonSlug}`;
		}
	}

	if (cleanPath.startsWith("/courses/") && !cleanPath.endsWith(".md")) {
		const rest = cleanPath.slice("/courses/".length);
		if (rest && rest !== "rss.xml" && !rest.includes("/")) {
			return `/course/${rest}`;
		}
	}

	const legacyCourseLessonMatch = cleanPath.match(
		/^\/course\/([^/]+)\/([^/]+)$/,
	);
	if (legacyCourseLessonMatch) {
		const [, cSlug, lSlug] = legacyCourseLessonMatch;
		if (lSlug === "lesson") {
			return `/course/${cSlug}`;
		}
		if (!lSlug.endsWith(".md")) {
			return `/course/${cSlug}/lesson/${lSlug}`;
		}
	}

	if (cleanPath.startsWith("/podcasts/") && !cleanPath.endsWith(".md")) {
		const rest = cleanPath.slice("/podcasts/".length);
		if (
			rest &&
			!rest.startsWith("page/") &&
			!NON_SLUG_LISTING_SEGMENTS.has(rest) &&
			!rest.includes("/")
		) {
			return `/podcast/${rest}`;
		}
	}

	if (cleanPath.startsWith("/blog/") && !cleanPath.endsWith(".md")) {
		const rest = cleanPath.slice("/blog/".length);
		if (
			rest &&
			!rest.startsWith("page/") &&
			!NON_SLUG_LISTING_SEGMENTS.has(rest) &&
			!rest.includes("/")
		) {
			const fbDest = classifyFirebaseArchiveSlug(rest);
			return fbDest ?? `/post/${rest}`;
		}
	}

	if (cleanPath.startsWith("/authors/") && !cleanPath.endsWith(".md")) {
		const rest = cleanPath.slice("/authors/".length);
		if (
			rest &&
			rest !== "page" &&
			!rest.startsWith("page/") &&
			!rest.includes("/")
		) {
			return `/author/${rest}`;
		}
	}

	if (cleanPath.startsWith("/guests/") && !cleanPath.endsWith(".md")) {
		const rest = cleanPath.slice("/guests/".length);
		if (
			rest &&
			rest !== "page" &&
			!rest.startsWith("page/") &&
			!rest.includes("/")
		) {
			return `/guest/${rest}`;
		}
	}

	if (cleanPath.startsWith("/sponsors/") && !cleanPath.endsWith(".md")) {
		const rest = cleanPath.slice("/sponsors/".length);
		if (
			rest &&
			rest !== "page" &&
			!rest.startsWith("page/") &&
			!rest.includes("/")
		) {
			return `/sponsor/${rest}`;
		}
	}

	if (cleanPath.startsWith("/tag/") || cleanPath.startsWith("/category/")) {
		const rawTag = cleanPath.startsWith("/tag/")
			? cleanPath.slice("/tag/".length)
			: cleanPath.slice("/category/".length);
		if (rawTag && !rawTag.includes("/")) {
			let decoded = rawTag;
			try {
				decoded = decodeURIComponent(rawTag);
			} catch {
				// Keep rawTag if malformed URI encoding
			}
			const topic = getTopicBySlug(decoded);
			return topic ? `/topic/${topic.slug}` : "/topics";
		}
	}

	return null;
}

/**
 * Bindings and vars come from `cloudflare:workers`, not `locals.runtime.env`:
 * @astrojs/cloudflare v14 reduced `Runtime` to `{ cfContext }` and marks
 * `locals.runtime` a deprecated getter. Reading secrets here (rather than from
 * `import.meta.env`) also keeps them as Cloudflare secrets instead of letting
 * Vite inline them into the deployed Worker bundle.
 *
 * Implements Cloudflare Agent Readiness & AEO standards:
 * - RFC 8288 Link headers for discovery (api-catalog, mcp-server-card, agent-skills, llms-txt)
 * - Markdown Content Negotiation: Accept: text/markdown returns token-efficient Markdown
 * - Dynamic /index.md and *.md path rewriting to serve markdown versions of all pages
 */
export const onRequest = defineMiddleware(async (context, next) => {
	const startTime = performance.now();

	// Canonical host redirect: www.codingcat.dev -> codingcat.dev (single-hop 301)
	if (context.url.hostname.toLowerCase() === "www.codingcat.dev") {
		const reqPath = context.url.pathname;
		const reqMethod = context.request.method.toUpperCase();
		const normalizedPath =
			reqPath.length > 1 &&
			reqPath.endsWith("/") &&
			!reqPath.startsWith("/api/") &&
			!reqPath.startsWith("/ingest/") &&
			!reqPath.startsWith("/oauth") &&
			!reqPath.startsWith("/.well-known/")
				? reqPath.replace(/\/+$/, "") || "/"
				: reqPath;
		const legacyDest =
			reqMethod === "GET" || reqMethod === "HEAD"
				? (resolveLegacyRedirect(normalizedPath) ??
					resolveSiteLegacyRedirect(normalizedPath))
				: null;
		const destPath = legacyDest ?? `${normalizedPath}${context.url.search}`;
		const target = new URL(destPath, "https://codingcat.dev");
		return new Response(null, {
			status: 301,
			headers: {
				Location: target.toString(),
				"Cache-Control": "public, max-age=3600, s-maxage=86400",
			},
		});
	}

	// `Astro.site` is baked in at build time, but SITE_URL is a per-environment
	// wrangler var and CI builds once for both. Without this, the dev Worker
	// would emit canonical and og:url values pointing at production.
	context.locals.siteUrl = resolveSiteUrl(
		(env as unknown as Record<string, string | undefined>).SITE_URL,
		context.site,
	);

	context.locals.sanity = createSanityContext({
		env: env as unknown as Record<string, string | undefined>,
		url: context.url,
		hasPreviewCookie: context.cookies.has(PREVIEW_COOKIE),
	});

	const origin = context.locals.siteUrl.origin;
	const pathname = context.url.pathname;
	const method = context.request.method.toUpperCase();
	const isNavMethod = method === "GET" || method === "HEAD";

	// Legacy & broken path 301 recovery for Google Search Console validation
	if (isNavMethod) {
		const legacyDest =
			resolveLegacyRedirect(pathname) ?? resolveSiteLegacyRedirect(pathname);
		if (legacyDest) {
			return context.redirect(legacyDest, 301);
		}
		if (
			pathname.length > 1 &&
			pathname.endsWith("/") &&
			!pathname.startsWith("/api/") &&
			!pathname.startsWith("/ingest/") &&
			!pathname.startsWith("/oauth") &&
			!pathname.startsWith("/.well-known/")
		) {
			const stripped = pathname.replace(/\/+$/, "") || "/";
			return context.redirect(`${stripped}${context.url.search}`, 301);
		}
	}

	const isDedicatedMarkdownEndpoint =
		pathname === "/auth.md" ||
		pathname === "/pricing.md" ||
		pathname.toLowerCase() === "/agents.md" ||
		pathname.endsWith("/SKILL.md");
	const isMarkdownUrl =
		!isDedicatedMarkdownEndpoint &&
		(pathname.endsWith(".md") || pathname.endsWith("/index.md"));
	const acceptMarkdown = context.request.headers
		.get("Accept")
		?.toLowerCase()
		.includes("text/markdown");
	const wantsMarkdown = isMarkdownUrl || Boolean(acceptMarkdown);

	let response: Response;
	if (pathname === "/agents.md") {
		response = await context.rewrite("/AGENTS.md");
	} else if (isMarkdownUrl) {
		const cleanPath =
			pathname.replace(/\/index\.md$/, "").replace(/\.md$/, "") || "/";
		response = await context.rewrite(cleanPath);
	} else {
		response = await next();
	}

	// API error hygiene: structured JSON error responses (RFC 9457 Problem Details) for all /api/ paths
	if (pathname.startsWith("/api/") && response.status === 404) {
		const problemDetails = {
			type: "https://codingcat.dev/errors/not-found",
			title: "Not Found",
			status: 404,
			detail: `The requested API endpoint ${pathname} was not found on this server.`,
			instance: pathname,
		};
		const headers = new Headers(response.headers);
		headers.set("content-type", "application/problem+json; charset=utf-8");
		response = new Response(JSON.stringify(problemDetails, null, 2), {
			status: 404,
			statusText: "Not Found",
			headers,
		});
	}

	const contentType = response.headers.get("content-type") || "";
	if (
		context.locals.sanity.preview.enabled ||
		origin !== "https://codingcat.dev"
	) {
		if (context.locals.sanity.preview.enabled) {
			// Not cosmetic: without this a response containing unpublished drafts can
			// be written to the edge cache and served to the public.
			response.headers.set("Cache-Control", "no-store, private");
		}
		response.headers.set("X-Robots-Tag", "noindex, nofollow");
	} else if (
		response.status === 200 &&
		contentType.includes("text/html") &&
		!response.headers.has("Cache-Control") &&
		!pathname.startsWith("/portal/") &&
		!pathname.startsWith("/guest-portal/") &&
		!pathname.startsWith("/oauth") &&
		!pathname.startsWith("/sign-in") &&
		!pathname.startsWith("/book") &&
		!pathname.startsWith("/api/")
	) {
		response.headers.set(
			"Cache-Control",
			"public, max-age=60, s-maxage=3600, stale-while-revalidate=86400",
		);
	}

	// Security & Trust Headers
	response.headers.set(
		"Strict-Transport-Security",
		"max-age=31536000; includeSubDomains; preload",
	);
	response.headers.set("X-Content-Type-Options", "nosniff");
	response.headers.set("Referrer-Policy", "strict-origin-when-cross-origin");
	response.headers.set(
		"Content-Security-Policy",
		"frame-ancestors 'self' https://*.sanity.studio https://*.sanity.io https://sanity.io http://localhost:3333",
	);

	// AIPREF / AI Preference & Cloudflare Markdown for Agents Headers
	response.headers.set("Content-Usage", "train-ai=y, search=y");
	response.headers.set(
		"Content-Signal",
		"ai-train=yes, search=yes, ai-input=yes",
	);

	// Always emit Link headers (RFC 8288) for AI agent discoverability
	response.headers.set(
		"Link",
		`<${origin}/.well-known/api-catalog>; rel="api-catalog", <${origin}/.well-known/mcp/server-card.json>; rel="mcp-server-card", <${origin}/.well-known/agent-skills/index.json>; rel="agent-skills", <${origin}/.well-known/ai-catalog.json>; rel="ai-catalog", <${origin}/.well-known/poppy.json>; rel="poppy", <${origin}/.well-known/oauth-protected-resource>; rel="oauth-protected-resource", <${origin}/.well-known/oauth-authorization-server>; rel="oauth-authorization-server", <${origin}/llms.txt>; rel="llms-txt", <${origin}/auth.md>; rel="auth-md", <${origin}/AGENTS.md>; rel="agent-guide", <${origin}/pricing.md>; rel="pricing"`,
	);
	const existingVary = response.headers.get("Vary") || "";
	if (!/\baccept\b/i.test(existingVary)) {
		response.headers.append("Vary", "Accept");
	}

	// Content negotiation: transform HTML to clean Markdown when requested
	if (
		wantsMarkdown &&
		contentType.includes("text/html") &&
		response.status === 200
	) {
		const html = await response.text();
		const canonicalPath =
			pathname.replace(/\/index\.md$/, "").replace(/\.md$/, "") || "/";
		const canonicalUrl = `${origin}${canonicalPath}`;
		const markdown = htmlToMarkdown(html, canonicalUrl);
		const estimatedTokens = Math.max(1, Math.ceil(markdown.length / 4));

		const headers = new Headers(response.headers);
		headers.set("content-type", "text/markdown; charset=utf-8");
		headers.set("x-markdown-tokens", String(estimatedTokens));
		headers.set("X-Robots-Tag", "noindex");
		headers.append("Link", `<${canonicalUrl}>; rel="canonical"`);
		headers.delete("content-length");

		trackEdgeRequest({
			env: env as unknown as Record<string, unknown>,
			request: context.request,
			pathname,
			statusCode: response.status,
			durationMs: performance.now() - startTime,
			wantsMarkdown: true,
		});

		return new Response(markdown, {
			status: response.status,
			statusText: response.statusText,
			headers,
		});
	}

	if (
		contentType.includes("text/markdown") &&
		!response.headers.has("x-markdown-tokens")
	) {
		const cloneText = await response.clone().text();
		response.headers.set(
			"x-markdown-tokens",
			String(Math.max(1, Math.ceil(cloneText.length / 4))),
		);
	}

	// Prevent Google Search Console from indexing raw machine-readable / API / OAuth / portal endpoints
	const isMachineOrAuthEndpoint =
		isDedicatedMarkdownEndpoint ||
		pathname.startsWith("/.well-known/") ||
		pathname.startsWith("/api/") ||
		pathname.startsWith("/oauth") ||
		pathname.startsWith("/agent/") ||
		pathname.startsWith("/portal/") ||
		pathname.startsWith("/guest-portal/") ||
		pathname === "/llms.txt" ||
		pathname === "/llms-full.txt" ||
		pathname.endsWith("/llms.txt") ||
		pathname === "/openapi.json" ||
		pathname === "/jwks";
	if (isMachineOrAuthEndpoint && !response.headers.has("X-Robots-Tag")) {
		response.headers.set("X-Robots-Tag", "noindex");
	}

	if (!pathname.startsWith("/ingest") && pathname !== "/api/event") {
		trackEdgeRequest({
			env: env as unknown as Record<string, unknown>,
			request: context.request,
			pathname,
			statusCode: response.status,
			durationMs: performance.now() - startTime,
			wantsMarkdown: isDedicatedMarkdownEndpoint,
		});
	}

	return response;
});
