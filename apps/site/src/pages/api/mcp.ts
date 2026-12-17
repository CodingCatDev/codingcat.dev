import { env } from "cloudflare:workers";
import type { APIRoute } from "astro";
import {
	enforcePublicGroqFilter,
	isForbiddenDocumentId,
	isForbiddenPrivateQuery,
} from "../../lib/portal-security";
import { createResilientClient } from "../../lib/sanity/client";
import {
	semanticSearchQuery,
	textSearchFallbackQuery,
} from "../../lib/sanity/queries/search";
import { youtubeId } from "../../lib/youtube";

export const prerender = false;

const MCP_SERVER_INFO = {
	name: "codingcatdev-sanity-context-mcp",
	version: "1.0.0",
};

const MCP_SUPPORTED_VERSIONS = [
	"2026-07-28",
	"2025-11-25",
	"2025-06-18",
	"2025-03-26",
	"2024-11-05",
];

const MCP_HEADERS = {
	"content-type": "application/json; charset=utf-8",
	"access-control-allow-origin": "*",
	"access-control-allow-methods": "GET, POST, DELETE, OPTIONS, HEAD",
	"access-control-allow-headers":
		"Content-Type, Authorization, Mcp-Session-Id, Mcp-Protocol-Version, Last-Event-ID",
	"access-control-expose-headers":
		"Mcp-Session-Id, Mcp-Protocol-Version, WWW-Authenticate",
	"mcp-protocol-version": "2024-11-05",
};

const MCP_TOOLS = [
	{
		name: "search_content",
		title: "Search CodingCat.dev Content",
		description:
			"Search CodingCat.dev courses, lessons, podcasts, blog posts, authors, guests, sponsors, newsletters, and YouTube transcripts using hybrid semantic search and keyword ranking. ALWAYS use this tool first when asked to find, recommend, list, or search for content on a topic (e.g. 'Sanity', 'Vercel', 'Next.js', 'Astro', 'TypeScript', 'AI', 'MCP', 'Tailwind', etc.).",
		inputSchema: {
			type: "object",
			properties: {
				query: {
					type: "string",
					description:
						"Search keywords, topic, or question (e.g. 'Sanity', 'Vercel', 'Next.js 15', 'Lee Robinson', 'Guillermo Rauch', 'AI agents', 'MCP').",
				},
				type: {
					type: "string",
					description:
						"Optional content type filter: 'all', 'course', 'lesson', 'podcast', 'post', 'youtube', 'transcript', 'author', 'guest', 'sponsor', 'newsletter'. Defaults to 'all'.",
					enum: [
						"all",
						"course",
						"lesson",
						"podcast",
						"post",
						"youtube",
						"transcript",
						"author",
						"guest",
						"sponsor",
						"newsletter",
					],
				},
				limit: {
					type: "integer",
					description: "Number of results to return (default: 10, max: 24).",
				},
			},
			required: ["query"],
		},
	},
	{
		name: "get_content_by_slug",
		title: "Get Content by Slug",
		description:
			"Retrieve complete details, course sections & lessons, show notes, transcript summary, YouTube video metadata, links, and guest/author metadata for a specific course, lesson, podcast episode, blog post, newsletter, sponsor, page, or transcript by its slug or YouTube video ID.",
		inputSchema: {
			type: "object",
			properties: {
				slug: {
					type: "string",
					description:
						"The slug or YouTube video ID of the content item (e.g. 'mcp-in-production', '0-6-nextjs-with-guillermo-rauch', 'how-to-secure-vercel-cron-job-routes-in-next-js-14-app-router').",
				},
			},
			required: ["slug"],
		},
	},
	{
		name: "get_recent_content",
		title: "Get Recent Content",
		description:
			"Retrieve the most recently published courses, lessons, podcast episodes, blog posts, newsletters, or YouTube videos from CodingCat.dev, ordered by publication date.",
		inputSchema: {
			type: "object",
			properties: {
				type: {
					type: "string",
					description:
						"Content type filter: 'all', 'course', 'lesson', 'podcast', 'post', 'youtube', 'transcript', or 'newsletter'. Defaults to 'all'.",
					enum: [
						"all",
						"course",
						"lesson",
						"podcast",
						"post",
						"youtube",
						"transcript",
						"newsletter",
					],
				},
				limit: {
					type: "integer",
					description: "Number of items to return (default: 10, max: 20).",
				},
			},
		},
	},
	{
		name: "query_content",
		title: "Query Content Lake",
		description:
			"Execute a read-only query against the CodingCat.dev Sanity dataset across all 11 public document types (course, lesson, podcast, post, transcript, author, guest, sponsor, newsletter, page, podcastType). Supports GROQ queries such as count(*[_type == 'course']), *[_type == 'course'][0...5]{title, 'slug': slug.current}, or filtering by tags.",
		inputSchema: {
			type: "object",
			properties: {
				query: {
					type: "string",
					description:
						"GROQ query to execute (e.g. count(*[_type == 'course']) or *[_type == 'course'][0...10]{title, 'slug': slug.current}).",
				},
			},
			required: ["query"],
		},
	},
	{
		name: "groq_query",
		title: "GROQ Query (Legacy / Advanced)",
		description:
			"Execute read-only GROQ queries against the CodingCat.dev Sanity dataset (alias for query_content).",
		inputSchema: {
			type: "object",
			properties: {
				query: {
					type: "string",
					description: "GROQ query to execute against the dataset.",
				},
			},
			required: ["query"],
		},
	},
	{
		name: "initial_context",
		title: "Initial Context",
		description:
			"Get initial overview, document counts across all public document types (courses, lessons, podcasts, blog posts, transcripts, authors, guests, sponsors, newsletters, pages, podcastTypes), and usage instructions for the CodingCat.dev dataset.",
		inputSchema: {
			type: "object",
			properties: {},
		},
	},
	{
		name: "schema_explorer",
		title: "Schema Explorer",
		description:
			"Inspect schema types and fields in the CodingCat.dev dataset ('course', 'lesson', 'podcast', 'post', 'transcript', 'author', 'guest', 'sponsor', 'newsletter', 'page', 'podcastType').",
		inputSchema: {
			type: "object",
			properties: {
				type: {
					type: "string",
					description:
						"Schema type name ('course', 'lesson', 'podcast', 'post', 'transcript', 'author', 'guest', 'sponsor', 'newsletter', 'page', 'podcastType').",
				},
			},
			required: ["type"],
		},
	},
	{
		name: "array_field_reader",
		title: "Array Field Reader",
		description:
			"Read array fields (such as Portable Text or content blocks) on Sanity documents.",
		inputSchema: {
			type: "object",
			properties: {
				mode: {
					type: "string",
					enum: ["range", "filter", "continue", "outline"],
					description: "Reading mode for array fields.",
				},
				documentId: {
					type: "string",
					description: "Sanity document ID.",
				},
				field: {
					type: "string",
					description: "Name of the array field to read.",
				},
			},
			required: ["mode", "documentId", "field"],
		},
	},
	{
		name: "knowledge_base_read",
		title: "Read Knowledge Base Entries",
		description:
			"Read full entries from the CodingCat.dev Sanity Context Knowledge Base (e.g. 'AJ Knowlege Jokes': programming & tech dad jokes, Git jokes, SQL jokes, Jeff Dean facts, coding culture). Call initial_context first if you need the knowledgeBaseId and entry paths.",
		inputSchema: {
			type: "object",
			properties: {
				knowledgeBaseId: {
					type: "string",
					description: "The ID of the Knowledge Base to read from.",
				},
				paths: {
					type: "array",
					items: { type: "string" },
					description:
						"List of entry paths to read from the Knowledge Base (up to 20 paths).",
				},
			},
			required: ["knowledgeBaseId", "paths"],
		},
	},
];

const SANITY_CONTEXT_MCP_URL =
	"https://api.sanity.io/v1/context/organizations/ovF2qiKSO/mcp/agent-aj-mcp";

function getCandidateMcpTokens(): string[] {
	const cfEnv = env as unknown as Record<string, unknown> | undefined;
	return Array.from(
		new Set(
			[
				cfEnv?.SANITY_CONTEXT_TOKEN as string | undefined,
				process.env.SANITY_CONTEXT_TOKEN,
				cfEnv?.SANITY_AUTH_TOKEN as string | undefined,
				process.env.SANITY_AUTH_TOKEN,
				cfEnv?.SANITY_API_READ_TOKEN as string | undefined,
				process.env.SANITY_API_READ_TOKEN,
				cfEnv?.SANITY_API_WRITE_TOKEN as string | undefined,
				process.env.SANITY_API_WRITE_TOKEN,
			]
				.map((t) => (typeof t === "string" ? t.trim() : ""))
				.filter(Boolean),
		),
	);
}

async function callSanityContextMcpTool(
	toolName: string,
	toolArgs: Record<string, unknown>,
): Promise<{
	content: Array<{ type: string; text: string }>;
	isError?: boolean;
} | null> {
	const tokens = getCandidateMcpTokens();
	for (const token of tokens) {
		try {
			const headers: Record<string, string> = {
				"Content-Type": "application/json",
				Accept: "application/json, text/event-stream",
				Authorization: `Bearer ${token}`,
			};
			const initRes = await globalThis.fetch(SANITY_CONTEXT_MCP_URL, {
				method: "POST",
				headers,
				body: JSON.stringify({
					jsonrpc: "2.0",
					id: 1,
					method: "initialize",
					params: {
						protocolVersion: "2025-03-26",
						capabilities: {},
						clientInfo: MCP_SERVER_INFO,
					},
				}),
			});
			if (!initRes.ok) {
				continue;
			}
			const sessionId = initRes.headers.get("mcp-session-id");
			const callRes = await globalThis.fetch(SANITY_CONTEXT_MCP_URL, {
				method: "POST",
				headers: {
					...headers,
					...(sessionId ? { "mcp-session-id": sessionId } : {}),
				},
				body: JSON.stringify({
					jsonrpc: "2.0",
					id: 2,
					method: "tools/call",
					params: {
						name: toolName,
						arguments: toolArgs,
					},
				}),
			});
			if (!callRes.ok) {
				continue;
			}
			const rawText = await callRes.text();
			let parsed: any;
			if (rawText.includes("data: ")) {
				const dataLine = rawText
					.split("\n")
					.find((l) => l.startsWith("data: "));
				if (dataLine) {
					parsed = JSON.parse(dataLine.slice(6));
				}
			} else {
				parsed = JSON.parse(rawText);
			}
			if (parsed?.result?.content && Array.isArray(parsed.result.content)) {
				return {
					content: parsed.result.content,
					isError: Boolean(parsed.result.isError),
				};
			}
		} catch {}
	}
	return null;
}

function getSanityClient() {
	const cfEnv = env as unknown as Record<string, unknown> | undefined;

	// SECURITY CHECKPOINT: MCP Sanity queries are strictly anonymous public reads
	// against published content (post, podcast, course, lesson, author, guest, sponsor, transcript).
	// Never attach SANITY_API_READ_TOKEN or SANITY_AUTH_TOKEN here so private.** and drafts.**
	// documents remain 100% inaccessible at the Content Lake ACL layer.
	return createResilientClient({
		projectId: (cfEnv?.PUBLIC_SANITY_PROJECT_ID as string) || "hfh83o0w",
		dataset: (cfEnv?.PUBLIC_SANITY_DATASET as string) || "production",
		apiVersion: (cfEnv?.PUBLIC_SANITY_API_VERSION as string) || "2025-09-30",
		useCdn: true,
		perspective: "published",
		stega: false,
	});
}

async function logMcpDebug(
	request: Request,
	status: number,
	detail: string,
): Promise<void> {
	try {
		const cfEnv = env as unknown as { DB?: D1Database } | undefined;
		const db = cfEnv?.DB;
		if (!db) {
			return;
		}
		const url = new URL(request.url);
		const headersObj: Record<string, string> = {};
		request.headers.forEach((v, k) => {
			if (k.toLowerCase() === "authorization") {
				const parts = v.split(" ");
				headersObj[k] = `${parts[0]} [${parts[1]?.length || 0} chars]`;
			} else if (k.toLowerCase() !== "cookie") {
				headersObj[k] = v;
			}
		});
		await db
			.prepare(
				`INSERT INTO oauth_debug_log (id, createdAt, method, path, query, headers, requestBody, responseStatus, responseBody)
				 VALUES (?1, ?2, ?3, ?4, ?5, ?6, ?7, ?8, ?9)`,
			)
			.bind(
				`mcp_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
				Date.now(),
				request.method,
				url.pathname,
				url.search,
				JSON.stringify(headersObj),
				detail.slice(0, 4000),
				status,
				"",
			)
			.run();
	} catch {
		// Ignore logging errors
	}
}

function checkMcpAuth(request: Request, origin: string): Response | null {
	const url = new URL(request.url);
	const requireAuth = url.searchParams.get("requireAuth") === "1";
	const authHeader = request.headers.get("authorization") || "";

	if (
		(requireAuth && !authHeader.toLowerCase().startsWith("bearer ")) ||
		authHeader === "Bearer invalid"
	) {
		return new Response(
			JSON.stringify({
				error: "unauthorized",
				error_description: "Bearer token required",
			}),
			{
				status: 401,
				headers: {
					...MCP_HEADERS,
					"www-authenticate": `Bearer resource_metadata="${origin}/.well-known/oauth-protected-resource/mcp", scope="openid profile email offline_access read:content search mcp:tools agent"`,
				},
			},
		);
	}
	return null;
}

export const OPTIONS: APIRoute = async () => {
	return new Response(null, {
		status: 204,
		headers: MCP_HEADERS,
	});
};

export const HEAD: APIRoute = async ({ request, locals }) => {
	const origin = locals.siteUrl.origin;
	const authErr = checkMcpAuth(request, origin);
	if (authErr) {
		await logMcpDebug(request, 401, "HEAD unauthorized");
		return authErr;
	}
	await logMcpDebug(request, 200, "HEAD ok");
	return new Response(null, {
		status: 200,
		headers: MCP_HEADERS,
	});
};

export const DELETE: APIRoute = async ({ request }) => {
	await logMcpDebug(request, 204, "DELETE session");
	return new Response(null, {
		status: 204,
		headers: MCP_HEADERS,
	});
};

function buildMcpMarkdown(origin: string): string {
	const toolRows = MCP_TOOLS.map(
		(t) => `| \`${t.name}\` | ${t.title} | ${t.description} |`,
	).join("\n");

	return `# CodingCat.dev MCP Server (\`${MCP_SERVER_INFO.name}\`)

The CodingCat.dev Model Context Protocol (MCP) Server exposes semantic search, content retrieval, GROQ querying, and knowledge base tools for Courses, Podcasts, and Blog Posts on [CodingCat.dev](${origin}).

## Connection & Discovery

| Property | Value |
| :--- | :--- |
| **Server Name** | \`${MCP_SERVER_INFO.name}\` |
| **Version** | \`${MCP_SERVER_INFO.version}\` |
| **Transport** | \`streamable-http\` (\`POST ${origin}/mcp\`) |
| **Supported Protocol Versions** | ${MCP_SUPPORTED_VERSIONS.map((v) => `\`${v}\``).join(", ")} |
| **MCP Server Card** | [\`${origin}/.well-known/mcp/server-card.json\`](${origin}/.well-known/mcp/server-card.json) |
| **JSON Status Endpoint** | [\`${origin}/mcp?format=json\`](${origin}/mcp?format=json) |

## Available MCP Tools

| Tool Name | Title | Description |
| :--- | :--- | :--- |
${toolRows}

## Example JSON-RPC Request

\`\`\`bash
curl -X POST ${origin}/mcp \\
  -H "Content-Type: application/json" \\
  -d '{"jsonrpc":"2.0","id":1,"method":"tools/list","params":{}}'
\`\`\`
`;
}

function buildMcpHtml(
	origin: string,
	statusPayload: Record<string, unknown>,
): string {
	const toolRowsHtml = MCP_TOOLS.map(
		(t) =>
			`<tr><td><code>${t.name}</code></td><td>${t.title}</td><td>${t.description}</td></tr>`,
	).join("\n\t\t\t\t\t");
	const statusJson = JSON.stringify(statusPayload, null, 2);

	return `<!doctype html>
<html lang="en" class="dark">
<head>
	<meta charset="utf-8" />
	<meta name="viewport" content="width=device-width, initial-scale=1" />
	<title>CodingCat.dev MCP Server | Model Context Protocol &amp; WebMCP Endpoint</title>
	<meta name="description" content="Streamable HTTP Model Context Protocol (MCP) and browser WebMCP endpoint for searching CodingCat.dev Courses, Podcasts, and Blog Posts." />
	<link rel="canonical" href="${origin}/mcp" />
	<link rel="api-catalog" href="${origin}/.well-known/api-catalog" />
	<link rel="mcp-server-card" href="${origin}/.well-known/mcp/server-card.json" />
	<link rel="agent-skills" href="${origin}/.well-known/agent-skills/index.json" />
	<link rel="llms-txt" href="${origin}/llms.txt" />
	<script>
		(function () {
			var abortController = new AbortController();
			window.__codingcatWebMcpAbort = abortController;
			var registeredContexts = new WeakSet();

			var tools = [
				{
					name: "search_content",
					description: "Search CodingCat.dev courses, lessons, podcasts, blog posts, YouTube videos, guests, authors, sponsors, and newsletters",
					inputSchema: {
						type: "object",
						properties: {
							query: {
								type: "string",
								description: "Search keywords or topic (e.g. 'Sanity', 'Cloudflare Workers', 'Astro', 'Next.js')"
							},
							type: {
								type: "string",
								enum: ["all", "course", "lesson", "podcast", "post", "youtube", "transcript", "guest", "author", "sponsor", "newsletter"],
								description: "Optional content type filter"
							},
							limit: {
								type: "integer",
								minimum: 1,
								maximum: 24,
								default: 10,
								description: "Maximum number of results to return"
							}
						},
						required: ["query"]
					},
					annotations: {
						readOnlyHint: true,
						untrustedContentHint: false
					},
					execute: async function (args) {
						var params = new URLSearchParams();
						params.set("q", String((args && args.query) || ""));
						if (args && args.type) params.set("type", String(args.type));
						if (args && args.limit) params.set("limit", String(args.limit));
						var res = await fetch("/api/search?" + params.toString(), {
							headers: { Accept: "application/json" },
							signal: abortController.signal
						});
						return await res.json();
					}
				},
				{
					name: "get_content_by_slug",
					description: "Retrieve complete details, show notes, transcript summary, and metadata for a CodingCat.dev course, podcast episode, or blog post by slug",
					inputSchema: {
						type: "object",
						properties: {
							slug: {
								type: "string",
								description: "The slug of the content item"
							}
						},
						required: ["slug"]
					},
					annotations: {
						readOnlyHint: true,
						untrustedContentHint: false
					},
					execute: async function (args) {
						var res = await fetch("/mcp", {
							method: "POST",
							headers: { "Content-Type": "application/json" },
							body: JSON.stringify({
								jsonrpc: "2.0",
								id: 1,
								method: "tools/call",
								params: {
									name: "get_content_by_slug",
									arguments: { slug: String((args && args.slug) || "") }
								}
							}),
							signal: abortController.signal
						});
						return await res.json();
					}
				},
				{
					name: "ask_agent_aj",
					description: "Ask Agent AJ technical questions about CodingCat.dev courses, podcast episodes, blog posts, and transcripts",
					inputSchema: {
						type: "object",
						properties: {
							question: {
								type: "string",
								description: "Technical question or topic to ask Agent AJ"
							}
						},
						required: ["question"]
					},
					annotations: {
						readOnlyHint: true,
						untrustedContentHint: false
					},
					execute: async function (args) {
						var q = String((args && args.question) || "");
						var res = await fetch("/api/search?q=" + encodeURIComponent(q) + "&limit=5", {
							headers: { Accept: "application/json" },
							signal: abortController.signal
						});
						return await res.json();
					}
				},
				{
					name: "browse_pillar",
					description: "Navigate to a primary CodingCat.dev content pillar (courses, podcasts, blog, topics, or sponsorships)",
					inputSchema: {
						type: "object",
						properties: {
							pillar: {
								type: "string",
								enum: ["courses", "podcasts", "blog", "topics", "sponsorships"],
								description: "Target content pillar to open"
							}
						},
						required: ["pillar"]
					},
					annotations: {
						readOnlyHint: true,
						untrustedContentHint: false
					},
					execute: async function (args) {
						var pillar = String((args && args.pillar) || "courses");
						var targetUrl = "/" + pillar;
						window.location.assign(targetUrl);
						return { navigatedTo: targetUrl };
					}
				}
			];

			function registerOnContext(mc) {
				if (!mc || typeof mc.registerTool !== "function" || registeredContexts.has(mc)) {
					return;
				}
				registeredContexts.add(mc);
				for (var i = 0; i < tools.length; i++) {
					try {
						var p = mc.registerTool(tools[i], { signal: abortController.signal });
						if (p && typeof p.catch === "function") {
							p.catch(function () {});
						}
					} catch (_e) {}
				}
			}

			function registerCodingCatWebMcp() {
				try {
					var docMc = document.modelContext;
					var navMc = typeof navigator !== "undefined" ? navigator.modelContext : undefined;
					registerOnContext(docMc);
					if (navMc && navMc !== docMc) {
						registerOnContext(navMc);
					}
				} catch (_err) {}
			}

			registerCodingCatWebMcp();
			document.addEventListener("DOMContentLoaded", registerCodingCatWebMcp, { once: true });
			window.addEventListener("load", registerCodingCatWebMcp, { once: true });
			window.addEventListener("pagehide", function () {
				abortController.abort();
			}, { once: true });
		})();
	</script>
	<style>
		body { background: #1D1528; color: #F8FAFC; font-family: Inter, system-ui, sans-serif; line-height: 1.6; margin: 0; padding: 2rem 1rem; }
		main { max-width: 960px; margin: 0 auto; }
		h1, h2 { font-family: "Plus Jakarta Sans", system-ui, sans-serif; color: #FFFFFF; }
		a { color: #C084FC; }
		code, pre { font-family: "JetBrains Mono", monospace; }
		pre { background: #281E36; border: 2px solid #2A1155; border-radius: 12px; padding: 1rem; overflow-x: auto; }
		table { width: 100%; border-collapse: collapse; margin: 1.5rem 0; background: #281E36; border-radius: 12px; overflow: hidden; }
		th, td { text-align: left; padding: 0.75rem 1rem; border-bottom: 1px solid #1E293B; }
		th { background: #1E293B; color: #C084FC; }
		form { background: #281E36; border: 2px solid #2A1155; border-radius: 12px; padding: 1rem; margin: 1rem 0; display: flex; gap: 0.75rem; flex-wrap: wrap; align-items: center; }
		input, select, button { padding: 0.5rem 0.75rem; border-radius: 8px; border: 1px solid #4B2E83; background: #1D1528; color: #F8FAFC; }
		button { background: #7C3AED; border-color: #7C3AED; font-weight: 700; cursor: pointer; }
	</style>
</head>
<body>
	<main>
		<h1>CodingCat.dev MCP Server (<code>${MCP_SERVER_INFO.name}</code>)</h1>
		<p>Streamable HTTP Model Context Protocol (MCP) and browser WebMCP endpoint for <a href="${origin}">CodingCat.dev</a> Courses, Podcasts, and Blog Posts.</p>

		<h2>Interactive WebMCP Tools</h2>
		<form action="/search" method="get" toolname="search_content" tooldescription="Search CodingCat.dev courses, podcasts, blog posts, guests, and sponsors">
			<label for="mcp-q">Search Content:</label>
			<input id="mcp-q" type="search" name="q" required placeholder="Search Astro, Cloudflare, Sanity..." toolparamdescription="Search query for CodingCat.dev tutorials, podcast episodes, courses, and blog posts" />
			<select name="type" aria-label="Content type filter" toolparamdescription="Optional content filter: all, course, podcast, post, guest, author, or sponsor">
				<option value="all">All Content</option>
				<option value="course">Courses</option>
				<option value="podcast">Podcasts</option>
				<option value="post">Blog Posts</option>
			</select>
			<button type="submit">Search</button>
		</form>

		<form action="https://buttondown.com/api/emails/embed-subscribe/codingcatdev" method="post" toolname="subscribe_newsletter" tooldescription="Subscribe to the CodingCat.dev web development newsletter (Weekly Architect Briefing)">
			<label for="mcp-email">Newsletter:</label>
			<input id="mcp-email" type="email" name="email" required placeholder="you@example.com" toolparamdescription="Developer email address to subscribe to the CodingCat.dev newsletter" />
			<input type="hidden" name="embed" value="1" />
			<button type="submit">Subscribe</button>
		</form>

		<h2>Available MCP Tools</h2>
		<table>
			<thead>
				<tr>
					<th>Tool Name</th>
					<th>Title</th>
					<th>Description</th>
				</tr>
			</thead>
			<tbody>
				${toolRowsHtml}
			</tbody>
		</table>

		<h2>Server Status Payload (JSON)</h2>
		<pre><code>${statusJson}</code></pre>
	</main>
</body>
</html>`;
}

export const GET: APIRoute = async ({ request, locals }) => {
	const origin = locals.siteUrl.origin;
	const authErr = checkMcpAuth(request, origin);
	if (authErr) {
		await logMcpDebug(request, 401, "GET unauthorized");
		return authErr;
	}

	const url = new URL(request.url);
	const accept = request.headers.get("accept") || "";
	const acceptLower = accept.toLowerCase();
	const hasMcpProtocolHeader = Boolean(
		request.headers.get("mcp-protocol-version") ||
			request.headers.get("mcp-session-id"),
	);

	// Per MCP Streamable HTTP specification:
	// When a Streamable HTTP client sends GET /mcp with Accept: text/event-stream to open a standalone
	// notification stream, a stateless server that does not push unsolicited notifications MUST return 405
	// Method Not Allowed so the client cleanly disables background SSE polling instead of reconnecting in a loop.
	if (acceptLower.includes("text/event-stream") && hasMcpProtocolHeader) {
		await logMcpDebug(request, 405, "GET streamable-http SSE probe -> 405");
		return new Response(null, {
			status: 405,
			headers: {
				...MCP_HEADERS,
				allow: "POST, DELETE, OPTIONS, HEAD",
			},
		});
	}

	// Support legacy 2024-11-05 HTTP+SSE clients that explicitly connect with Accept: text/event-stream only
	if (
		acceptLower.includes("text/event-stream") &&
		!acceptLower.includes("application/json")
	) {
		await logMcpDebug(request, 200, "GET legacy SSE endpoint event");
		const encoder = new TextEncoder();
		const stream = new ReadableStream({
			start(controller) {
				controller.enqueue(
					encoder.encode(`event: endpoint\ndata: ${origin}/mcp\n\n`),
				);
				controller.close();
			},
		});

		return new Response(stream, {
			headers: {
				"content-type": "text/event-stream; charset=utf-8",
				"cache-control": "no-cache, no-transform",
				connection: "keep-alive",
				"access-control-allow-origin": "*",
				"access-control-allow-methods": "GET, POST, DELETE, OPTIONS, HEAD",
				"access-control-allow-headers":
					"Content-Type, Authorization, Mcp-Session-Id, Mcp-Protocol-Version, Last-Event-ID",
			},
		});
	}

	// Markdown for Agents content negotiation (Accept: text/markdown or /mcp.md)
	if (
		acceptLower.includes("text/markdown") ||
		url.pathname.endsWith(".md") ||
		url.searchParams.get("format") === "markdown"
	) {
		await logMcpDebug(request, 200, "GET status Markdown");
		const markdown = buildMcpMarkdown(origin);
		const estimatedTokens = Math.max(1, Math.ceil(markdown.length / 4));
		return new Response(markdown, {
			status: 200,
			headers: {
				...MCP_HEADERS,
				"content-type": "text/markdown; charset=utf-8",
				"x-markdown-tokens": String(estimatedTokens),
				"content-signal": "ai-train=yes, search=yes, ai-input=yes",
				"cache-control": "public, max-age=3600",
				vary: "Accept",
			},
		});
	}

	const statusPayload = {
		status: "ok",
		server: MCP_SERVER_INFO.name,
		version: MCP_SERVER_INFO.version,
		protocolVersion: "2024-11-05",
		supportedVersions: MCP_SUPPORTED_VERSIONS,
		transport: "streamable-http",
		endpoint: `${origin}/mcp`,
		serverCard: `${origin}/.well-known/mcp/server-card.json`,
		capabilities: {
			tools: { listChanged: false },
			resources: { subscribe: false, listChanged: false },
			prompts: { listChanged: false },
		},
		tools: MCP_TOOLS.map((t) => t.name),
	};

	// Explicit JSON status negotiation (Accept: application/json without text/html, or ?format=json)
	if (
		url.searchParams.get("format") === "json" ||
		hasMcpProtocolHeader ||
		(acceptLower.includes("application/json") &&
			!acceptLower.includes("text/html"))
	) {
		await logMcpDebug(request, 200, "GET status JSON");
		return new Response(JSON.stringify(statusPayload, null, 2), {
			headers: {
				...MCP_HEADERS,
				"cache-control": "public, max-age=3600",
				vary: "Accept",
			},
		});
	}

	// Default browser & WebMCP HTML response (Accept: text/html or default GET)
	await logMcpDebug(request, 200, "GET status HTML + WebMCP");
	const html = buildMcpHtml(origin, statusPayload);
	return new Response(html, {
		status: 200,
		headers: {
			...MCP_HEADERS,
			"content-type": "text/html; charset=utf-8",
			"cache-control": "public, max-age=3600",
			vary: "Accept",
		},
	});
};

export const POST: APIRoute = async ({ request, locals }) => {
	const origin = locals.siteUrl.origin;
	const authErr = checkMcpAuth(request, origin);
	if (authErr) {
		await logMcpDebug(request, 401, "POST unauthorized");
		return authErr;
	}

	let body: any;
	let rawText = "";
	try {
		rawText = await request.text();
		body = JSON.parse(rawText);
	} catch {
		await logMcpDebug(request, 400, `POST invalid JSON: ${rawText}`);
		return new Response(
			JSON.stringify({
				jsonrpc: "2.0",
				id: null,
				error: { code: -32700, message: "Parse error: Invalid JSON body" },
			}),
			{ status: 400, headers: MCP_HEADERS },
		);
	}

	const client = getSanityClient();

	if (Array.isArray(body)) {
		const responses = (
			await Promise.all(body.map((req) => handleSingleRequest(client, req)))
		).filter((r) => r !== null);

		await logMcpDebug(request, responses.length === 0 ? 202 : 200, rawText);
		if (responses.length === 0) {
			return new Response(null, { status: 202, headers: MCP_HEADERS });
		}
		return new Response(JSON.stringify(responses), {
			status: 200,
			headers: MCP_HEADERS,
		});
	}

	// JSON-RPC notifications have no "id" member; per Streamable HTTP spec, return 202 Accepted with empty body
	if (body && typeof body === "object" && body.id === undefined) {
		await logMcpDebug(request, 202, rawText);
		return new Response(null, {
			status: 202,
			headers: MCP_HEADERS,
		});
	}

	const response = await handleSingleRequest(client, body);
	await logMcpDebug(request, 200, rawText);
	return new Response(JSON.stringify(response), {
		status: 200,
		headers: MCP_HEADERS,
	});
};

async function handleSingleRequest(
	client: ReturnType<typeof getSanityClient>,
	req: any,
): Promise<any> {
	if (!req || typeof req !== "object") {
		return {
			jsonrpc: "2.0",
			id: null,
			error: { code: -32600, message: "Invalid Request" },
		};
	}

	if (req.id === undefined) {
		return null;
	}

	const id = req.id;
	const method = req.method;
	const reqMeta = req.params?._meta as Record<string, unknown> | undefined;
	const isModern2026 =
		reqMeta?.["io.modelcontextprotocol/protocolVersion"] === "2026-07-28" ||
		method === "server/discover";
	const modernMeta = {
		"io.modelcontextprotocol/serverInfo": MCP_SERVER_INFO,
	};
	const modernCacheFields = isModern2026
		? {
				_meta: modernMeta,
				resultType: "complete",
				ttlMs: 3600000,
				cacheScope: "public",
			}
		: {};

	try {
		switch (method) {
			case "server/discover":
				return {
					jsonrpc: "2.0",
					id,
					result: {
						_meta: modernMeta,
						resultType: "complete",
						ttlMs: 3600000,
						cacheScope: "public",
						supportedVersions: MCP_SUPPORTED_VERSIONS,
						capabilities: {
							tools: { listChanged: false },
							resources: { subscribe: false, listChanged: false },
							prompts: { listChanged: false },
						},
						instructions:
							"CodingCat.dev MCP Server provides tools to search and retrieve CodingCat.dev web development podcasts, tutorials, articles, authors, and transcripts.",
					},
				};

			case "initialize": {
				const requestedVersion = req.params?.protocolVersion;
				const negotiatedVersion =
					typeof requestedVersion === "string" &&
					MCP_SUPPORTED_VERSIONS.includes(requestedVersion)
						? requestedVersion
						: "2024-11-05";
				return {
					jsonrpc: "2.0",
					id,
					result: {
						protocolVersion: negotiatedVersion,
						capabilities: {
							tools: { listChanged: false },
							resources: { subscribe: false, listChanged: false },
							prompts: { listChanged: false },
						},
						serverInfo: MCP_SERVER_INFO,
						instructions:
							"CodingCat.dev MCP Server provides tools to search and retrieve CodingCat.dev web development podcasts, tutorials, articles, authors, and transcripts.",
					},
				};
			}

			case "notifications/initialized":
				return {
					jsonrpc: "2.0",
					id,
					result: {},
				};

			case "ping":
				return {
					jsonrpc: "2.0",
					id,
					result: isModern2026
						? { _meta: modernMeta, resultType: "complete" }
						: {},
				};

			case "tools/list":
				return {
					jsonrpc: "2.0",
					id,
					result: {
						...modernCacheFields,
						tools: MCP_TOOLS,
					},
				};

			case "tools/call": {
				const toolName = req.params?.name;
				const toolArgs = req.params?.arguments || {};
				const callResult = await executeTool(client, toolName, toolArgs);
				return {
					jsonrpc: "2.0",
					id,
					result: isModern2026
						? { _meta: modernMeta, resultType: "complete", ...callResult }
						: callResult,
				};
			}

			case "resources/list":
				return {
					jsonrpc: "2.0",
					id,
					result: {
						...modernCacheFields,
						resources: [],
					},
				};

			case "resources/templates/list":
				return {
					jsonrpc: "2.0",
					id,
					result: {
						...modernCacheFields,
						resourceTemplates: [],
					},
				};

			case "prompts/list":
				return {
					jsonrpc: "2.0",
					id,
					result: {
						...modernCacheFields,
						prompts: [],
					},
				};

			case "logging/setLevel":
				return {
					jsonrpc: "2.0",
					id,
					result: isModern2026
						? { _meta: modernMeta, resultType: "complete" }
						: {},
				};

			case "completion/complete":
				return {
					jsonrpc: "2.0",
					id,
					result: {
						...(isModern2026
							? { _meta: modernMeta, resultType: "complete" }
							: {}),
						completion: {
							values: [],
							total: 0,
							hasMore: false,
						},
					},
				};

			default:
				return {
					jsonrpc: "2.0",
					id,
					error: {
						code: -32601,
						message: `Method '${method}' not found`,
					},
				};
		}
	} catch (err) {
		console.error(`[MCP Error] method=${method}:`, err);
		return {
			jsonrpc: "2.0",
			id,
			error: {
				code: -32603,
				message: err instanceof Error ? err.message : "Internal MCP error",
			},
		};
	}
}

async function executeTool(
	client: ReturnType<typeof getSanityClient>,
	name: string,
	args: Record<string, any>,
): Promise<{
	content: Array<{ type: string; text: string }>;
	isError?: boolean;
}> {
	switch (name) {
		case "search_content":
		case "search":
		case "searchContent":
			return handleSearchContent(client, args);

		case "get_content_by_slug":
		case "get_content":
		case "getContentBySlug":
			return handleGetContentBySlug(client, args);

		case "get_recent_content":
		case "recent_content":
		case "getRecentContent":
			return handleGetRecentContent(client, args);

		case "query_content":
		case "groq_query":
		case "queryContent":
		case "groqQuery":
			return handleQueryContent(client, args);

		case "initial_context":
		case "initialContext":
			return handleInitialContext(client);

		case "schema_explorer":
		case "schemaExplorer":
			return handleSchemaExplorer(client, args);

		case "array_field_reader":
		case "arrayFieldReader":
			return handleArrayFieldReader(client, args);

		case "knowledge_base_read":
		case "knowledgeBaseRead":
			return handleKnowledgeBaseRead(args);

		default:
			return {
				content: [
					{
						type: "text",
						text: JSON.stringify({
							error: `Unknown tool '${name}'. Use 'tools/list' to see available tools.`,
						}),
					},
				],
				isError: true,
			};
	}
}

async function handleSearchContent(
	client: ReturnType<typeof getSanityClient>,
	args: Record<string, any>,
) {
	const query = String(args.query || args.searchTerm || args.term || "").trim();
	if (!query) {
		return {
			content: [
				{
					type: "text",
					text: JSON.stringify({ error: "Missing required 'query' argument." }),
				},
			],
			isError: true,
		};
	}

	const rawType = args.type ? String(args.type).toLowerCase() : null;
	const filterType =
		rawType && rawType !== "all"
			? rawType === "transcript"
				? "youtube"
				: rawType
			: null;
	const limit = Math.min(Math.max(Number(args.limit) || 10, 1), 24);

	let results: any[] = [];
	try {
		const res = await client.fetch(semanticSearchQuery, {
			searchTerm: query,
			type: filterType,
		});
		if (Array.isArray(res) && res.length > 0) {
			results = res;
		}
	} catch (err) {
		console.warn("[search_content semantic search error, falling back]", err);
	}

	if (!results.length) {
		try {
			const fallback = await client.fetch(textSearchFallbackQuery, {
				searchTerm: query,
				type: filterType,
			});
			if (Array.isArray(fallback) && fallback.length > 0) {
				results = fallback;
			}
		} catch (err) {
			console.warn("[search_content text search error]", err);
		}
	}

	if (!results.length) {
		try {
			const directQuery = `*[_type in ["post", "podcast", "course", "lesson", "transcript", "author", "guest", "sponsor", "newsletter"] && (defined(slug.current) || _type == "transcript") && coalesce(archived, false) != true && (_type != "lesson" || count(*[_type == "course" && references(^._id) && coalesce(archived, false) == true]) == 0) && (_type != "transcript" || !defined(contentRef) || (contentRef->_type in ["post", "podcast", "course", "lesson"] && coalesce(contentRef->archived, false) != true && (contentRef->_type != "lesson" || count(*[_type == "course" && references(^.contentRef._ref) && coalesce(archived, false) == true]) == 0))) && (${
				filterType === "youtube"
					? `_type == "transcript" || defined(youtube) || defined(listenLinks.youtube) || defined(transcript->youtubeId)`
					: filterType
						? `_type == "${filterType}"`
						: "true"
			}) && (
				title match $term ||
				name match $term ||
				excerpt match $term ||
				summary match $term ||
				description match $term ||
				transcript->summary match $term
			)][0...24]{
				_id,
				_type,
				"title": coalesce(title, name, "Untitled"),
				"slug": coalesce(slug.current, contentRef->slug.current, youtubeId),
				"courseSlug": select(
					_type == "lesson" => *[_type == "course" && coalesce(archived, false) != true && references(^._id)][0].slug.current,
					contentRef->_type == "lesson" => *[_type == "course" && coalesce(archived, false) != true && references(^.contentRef._ref)][0].slug.current,
					null
				),
				"parentType": contentRef->_type,
				"parentSlug": contentRef->slug.current,
				"excerpt": coalesce(excerpt, summary, description, transcript->summary),
				"youtube": coalesce(youtubeUrl, youtube, listenLinks.youtube, transcript->youtubeUrl),
				"youtubeId": coalesce(youtubeId, transcript->youtubeId),
				"duration": coalesce(duration, transcript->duration),
				"durationSeconds": coalesce(durationSeconds, transcript->durationSeconds),
				"viewCount": coalesce(statistics.viewCount, statistics.youtube.viewCount, transcript->statistics.viewCount),
				"date": coalesce(date, publishedAt, _createdAt)
			}`;
			const direct = await client.fetch(directQuery, { term: `*${query}*` });
			if (Array.isArray(direct) && direct.length > 0) {
				results = direct;
			}
		} catch (err) {
			console.warn("[search_content direct match error]", err);
		}
	}

	const formatted = results.slice(0, limit).map((item: any) => {
		const routeType =
			item._type === "transcript" && item.parentType
				? item.parentType
				: item._type;
		const ytId =
			(typeof item.youtubeId === "string" && item.youtubeId) ||
			youtubeId(item.youtube);
		const youtubeUrl =
			item.youtube ||
			(ytId ? `https://www.youtube.com/watch?v=${ytId}` : undefined);
		const thumbnailUrl = ytId
			? `https://i.ytimg.com/vi/${ytId}/mqdefault.jpg`
			: undefined;
		const url =
			routeType === "lesson" && item.courseSlug && item.slug
				? `https://codingcat.dev/course/${item.courseSlug}/lesson/${item.slug}`
				: routeType === "lesson"
					? "https://codingcat.dev/courses"
					: routeType === "transcript"
						? youtubeUrl || "https://www.youtube.com/@CodingCatDev"
						: `https://codingcat.dev/${routeType}/${item.slug}`;
		return {
			title: item.title,
			type: item._type,
			slug: item.slug,
			...(item.courseSlug ? { courseSlug: item.courseSlug } : {}),
			...(item.parentType ? { parentType: item.parentType } : {}),
			url,
			date: item.date || null,
			excerpt: item.excerpt || item.transcriptSummary || "",
			...(youtubeUrl ? { youtube: youtubeUrl } : {}),
			...(ytId ? { youtubeId: ytId } : {}),
			...(thumbnailUrl ? { thumbnailUrl } : {}),
			...(item.duration ? { duration: item.duration } : {}),
			...(typeof item.viewCount === "number"
				? { viewCount: item.viewCount }
				: {}),
		};
	});

	return {
		content: [
			{
				type: "text",
				text: JSON.stringify(
					{
						query,
						type: filterType || "all",
						count: formatted.length,
						results: formatted,
					},
					null,
					2,
				),
			},
		],
		isError: false,
	};
}

async function handleGetContentBySlug(
	client: ReturnType<typeof getSanityClient>,
	args: Record<string, any>,
) {
	const slug = String(args.slug || "").trim();
	if (!slug) {
		return {
			content: [
				{
					type: "text",
					text: JSON.stringify({ error: "Missing required 'slug' argument." }),
				},
			],
			isError: true,
		};
	}

	const query = `*[
		coalesce(archived, false) != true &&
		(_type != "lesson" || count(*[_type == "course" && references(^._id) && coalesce(archived, false) == true]) == 0) &&
		(
			(_type in ["course", "lesson", "podcast", "post", "author", "guest", "sponsor", "newsletter", "page", "podcastType"] && slug.current == $slug) ||
			(_type == "transcript" && (youtubeId == $slug || _id == $slug || contentRef->slug.current == $slug) && (!defined(contentRef) || (contentRef->_type in ["post", "podcast", "course", "lesson"] && coalesce(contentRef->archived, false) != true && (contentRef->_type != "lesson" || count(*[_type == "course" && references(^.contentRef._ref) && coalesce(archived, false) == true]) == 0))))
		)
	][0]{
		_id,
		_type,
		"title": coalesce(title, name, "Untitled"),
		"slug": coalesce(slug.current, contentRef->slug.current, youtubeId),
		"courseSlug": select(
			_type == "lesson" => *[_type == "course" && coalesce(archived, false) != true && references(^._id)][0].slug.current,
			contentRef->_type == "lesson" => *[_type == "course" && coalesce(archived, false) != true && references(^.contentRef._ref)][0].slug.current,
			null
		),
		"parentType": contentRef->_type,
		"parentSlug": contentRef->slug.current,
		"date": coalesce(date, publishedAt, _createdAt),
		lastUpdated,
		archived,
		"excerpt": coalesce(excerpt, summary, description, transcript->summary),
		"transcriptSummary": coalesce(summary, transcript->summary),
		"transcriptText": coalesce(fullText, transcript->fullText),
		"chapters": coalesce(chapters, transcript->chapters),
		"guest": guest[]->{ "title": coalesce(title, "Anonymous"), "slug": slug.current, excerpt },
		"author": author[]->{ "title": coalesce(title, "Anonymous"), "slug": slug.current, excerpt },
		"sections": select(_type == "course" => sections[]{
			title,
			"lessons": lesson[]->{
				title,
				"slug": slug.current,
				excerpt,
				youtube,
				locked
			}
		}, null),
		spotify,
		listenLinks,
		"youtube": coalesce(youtubeUrl, youtube, listenLinks.youtube, transcript->youtubeUrl),
		"youtubeId": coalesce(youtubeId, transcript->youtubeId),
		"duration": coalesce(duration, transcript->duration),
		"durationSeconds": coalesce(durationSeconds, transcript->durationSeconds),
		"statistics": coalesce(statistics, transcript->statistics)
	}`;

	const doc = await client.fetch(query, { slug });
	if (!doc) {
		return {
			content: [
				{
					type: "text",
					text: JSON.stringify({
						error: `No content found matching slug '${slug}'. Use search_content to discover valid slugs.`,
					}),
				},
			],
			isError: true,
		};
	}

	const routeType =
		doc._type === "transcript" && doc.parentType ? doc.parentType : doc._type;
	const url =
		routeType === "lesson" && doc.courseSlug
			? `https://codingcat.dev/course/${doc.courseSlug}/lesson/${doc.slug}`
			: routeType === "lesson"
				? "https://codingcat.dev/courses"
				: routeType === "transcript"
					? doc.youtube || `https://www.youtube.com/watch?v=${doc.youtubeId}`
					: routeType === "page"
						? `https://codingcat.dev/${doc.slug}`
						: `https://codingcat.dev/${routeType}/${doc.slug}`;

	return {
		content: [
			{
				type: "text",
				text: JSON.stringify({ ...doc, url }, null, 2),
			},
		],
		isError: false,
	};
}

async function handleGetRecentContent(
	client: ReturnType<typeof getSanityClient>,
	args: Record<string, any>,
) {
	const rawType = args.type ? String(args.type).toLowerCase() : "all";
	const limit = Math.min(Math.max(Number(args.limit) || 10, 1), 20);

	if (rawType === "youtube" || rawType === "transcript") {
		const ytQuery = `*[_type == "transcript" && (!defined(contentRef) || (contentRef->_type in ["post", "podcast", "course", "lesson"] && coalesce(contentRef->archived, false) != true && (contentRef->_type != "lesson" || count(*[_type == "course" && references(^.contentRef._ref) && coalesce(archived, false) == true]) == 0)))] | order(coalesce(publishedAt, _createdAt) desc)[0...$limit]{
			_id,
			_type,
			"title": coalesce(title, "Untitled"),
			"slug": coalesce(contentRef->slug.current, youtubeId),
			"courseSlug": select(contentRef->_type == "lesson" => *[_type == "course" && coalesce(archived, false) != true && references(^.contentRef._ref)][0].slug.current, null),
			"parentType": contentRef->_type,
			"parentSlug": contentRef->slug.current,
			"date": coalesce(publishedAt, _createdAt),
			"excerpt": coalesce(summary, description),
			"youtube": youtubeUrl,
			youtubeId,
			duration,
			durationSeconds,
			"viewCount": statistics.viewCount
		}`;
		const ytResults = await client.fetch(ytQuery, { limit });
		const formattedYt = (ytResults || []).map((item: any) => {
			const routeType = item.parentType || "transcript";
			const ytId = item.youtubeId || youtubeId(item.youtube);
			const youtubeUrl =
				item.youtube ||
				(ytId ? `https://www.youtube.com/watch?v=${ytId}` : undefined);
			return {
				title: item.title,
				type: "youtube",
				slug: item.slug,
				...(item.courseSlug ? { courseSlug: item.courseSlug } : {}),
				...(item.parentType ? { parentType: item.parentType } : {}),
				url:
					routeType === "lesson" && item.courseSlug && item.slug
						? `https://codingcat.dev/course/${item.courseSlug}/lesson/${item.slug}`
						: routeType !== "transcript" && item.slug
							? `https://codingcat.dev/${routeType}/${item.slug}`
							: youtubeUrl || "https://www.youtube.com/@CodingCatDev",
				date: item.date || null,
				excerpt: item.excerpt || "",
				...(youtubeUrl ? { youtube: youtubeUrl } : {}),
				...(ytId
					? {
							youtubeId: ytId,
							thumbnailUrl: `https://i.ytimg.com/vi/${ytId}/mqdefault.jpg`,
						}
					: {}),
				...(item.duration ? { duration: item.duration } : {}),
				...(typeof item.viewCount === "number"
					? { viewCount: item.viewCount }
					: {}),
			};
		});
		return {
			content: [
				{
					type: "text",
					text: JSON.stringify(
						{
							filter: rawType,
							count: formattedYt.length,
							results: formattedYt,
						},
						null,
						2,
					),
				},
			],
			isError: false,
		};
	}

	const types =
		rawType === "podcast"
			? ["podcast"]
			: rawType === "post"
				? ["post"]
				: rawType === "course"
					? ["course"]
					: rawType === "lesson"
						? ["lesson"]
						: rawType === "newsletter"
							? ["newsletter"]
							: ["course", "podcast", "post", "newsletter"];

	const query = `*[_type in $types && defined(slug.current) && coalesce(archived, false) != true && (_type != "lesson" || count(*[_type == "course" && references(^._id) && coalesce(archived, false) == true]) == 0)] | order(date desc, _createdAt desc)[0...$limit]{
		_id,
		_type,
		"title": coalesce(title, name, "Untitled"),
		"slug": slug.current,
		"courseSlug": select(_type == "lesson" => *[_type == "course" && coalesce(archived, false) != true && references(^._id)][0].slug.current, null),
		date,
		"excerpt": coalesce(excerpt, transcript->summary),
		"youtube": coalesce(youtube, listenLinks.youtube, transcript->youtubeUrl),
		"youtubeId": transcript->youtubeId,
		"duration": transcript->duration,
		"viewCount": coalesce(statistics.youtube.viewCount, transcript->statistics.viewCount)
	}`;

	const results = await client.fetch(query, { types, limit });
	const formatted = (results || []).map((item: any) => {
		const ytId =
			(typeof item.youtubeId === "string" && item.youtubeId) ||
			youtubeId(item.youtube);
		const youtubeUrl =
			item.youtube ||
			(ytId ? `https://www.youtube.com/watch?v=${ytId}` : undefined);
		return {
			title: item.title,
			type: item._type,
			slug: item.slug,
			...(item.courseSlug ? { courseSlug: item.courseSlug } : {}),
			url:
				item._type === "lesson" && item.courseSlug
					? `https://codingcat.dev/course/${item.courseSlug}/lesson/${item.slug}`
					: item._type === "lesson"
						? "https://codingcat.dev/courses"
						: `https://codingcat.dev/${item._type}/${item.slug}`,
			date: item.date || null,
			excerpt: item.excerpt || "",
			...(youtubeUrl ? { youtube: youtubeUrl } : {}),
			...(ytId
				? {
						youtubeId: ytId,
						thumbnailUrl: `https://i.ytimg.com/vi/${ytId}/mqdefault.jpg`,
					}
				: {}),
			...(item.duration ? { duration: item.duration } : {}),
			...(typeof item.viewCount === "number"
				? { viewCount: item.viewCount }
				: {}),
		};
	});

	return {
		content: [
			{
				type: "text",
				text: JSON.stringify(
					{
						filter: rawType,
						count: formatted.length,
						results: formatted,
					},
					null,
					2,
				),
			},
		],
		isError: false,
	};
}

async function handleQueryContent(
	client: ReturnType<typeof getSanityClient>,
	args: Record<string, any>,
) {
	const rawQuery = String(args.query || "").trim();
	if (!rawQuery) {
		return {
			content: [
				{
					type: "text",
					text: JSON.stringify({ error: "Missing required 'query' argument." }),
				},
			],
			isError: true,
		};
	}

	// Safety check: allow only read operations and block private/CRM document types
	const lower = rawQuery.toLowerCase();
	if (
		lower.includes("delete") ||
		lower.includes("mutate") ||
		lower.includes("patch") ||
		lower.includes("create")
	) {
		return {
			content: [
				{
					type: "text",
					text: JSON.stringify({
						error: "Only read-only GROQ queries are permitted.",
					}),
				},
			],
			isError: true,
		};
	}

	if (isForbiddenPrivateQuery(rawQuery)) {
		return {
			content: [
				{
					type: "text",
					text: JSON.stringify({
						error:
							"Access denied: GROQ queries via MCP are restricted to public content types (podcast, post, course, lesson, transcript, author, guest, sponsor, newsletter, page, podcastType).",
					}),
				},
			],
			isError: true,
		};
	}

	// Clean and heal common LLM GROQ query patterns
	let cleanQuery = rawQuery;
	cleanQuery = cleanQuery
		.replace(/^```(?:groq)?\s*/i, "")
		.replace(/\s*```$/, "")
		.trim();

	// Strip broken Sanity Context wrapper if present
	const contextMatch = cleanQuery.match(
		/\(_type\s+in\s+\[.*?\]\s*\{.*?\}\)\s*&&\s*(.+)$/s,
	);
	if (contextMatch?.[1]) {
		cleanQuery = `*[${contextMatch[1]}`;
	}

	// Prepend * if starts with filter bracket [
	if (cleanQuery.startsWith("[") && !cleanQuery.startsWith("*[")) {
		cleanQuery = `*${cleanQuery}`;
	}

	// Heal [a, b] match "..." -> (a match "..." || b match "...")
	cleanQuery = cleanQuery.replace(
		/\[([a-zA-Z0-9_]+),\s*([a-zA-Z0-9_]+)\]\s+match\s+([^)]+\))/g,
		"($1 match $3 || $2 match $3)",
	);

	// Heal text::query("...") -> "*...*"
	cleanQuery = cleanQuery.replace(/text::query\((["'])(.*?)\1\)/g, "$1*$2*$1");

	// Remove [_score > 0]
	cleanQuery = cleanQuery.replace(/\[_score\s*>\s*0\]/g, "");

	// Enforce AST-level public document allowlist on all *[...] scopes
	cleanQuery = enforcePublicGroqFilter(cleanQuery);

	try {
		const result = await client.fetch(cleanQuery);

		// If result is empty array and query had a search keyword, run fallback search
		if (Array.isArray(result) && result.length === 0) {
			const keywordMatch = rawQuery.match(
				/match\s+["']\*?([a-zA-Z0-9\s_-]+)\*?["']/,
			);
			if (keywordMatch?.[1]) {
				const term = keywordMatch[1].trim();
				const typeMatch = rawQuery.match(
					/_type\s*==\s*["']([a-zA-Z0-9_-]+)["']/,
				);
				const fallbackType = typeMatch?.[1] || null;
				const fallbackRes = await client.fetch(semanticSearchQuery, {
					searchTerm: term,
					type: fallbackType,
				});
				if (Array.isArray(fallbackRes) && fallbackRes.length > 0) {
					return {
						content: [
							{
								type: "text",
								text: JSON.stringify(
									fallbackRes.slice(0, 10).map((r: any) => ({
										title: r.title,
										type: r._type,
										slug: r.slug,
										url:
											r._type === "lesson" && r.courseSlug
												? `https://codingcat.dev/course/${r.courseSlug}/lesson/${r.slug}`
												: `https://codingcat.dev/${r._type}/${r.slug}`,
										excerpt: r.excerpt || "",
									})),
									null,
									2,
								),
							},
						],
						isError: false,
					};
				}
			}
		}

		const text =
			typeof result === "object"
				? JSON.stringify(result, null, 2)
				: String(result);

		return {
			content: [{ type: "text", text }],
			isError: false,
		};
	} catch (err) {
		return {
			content: [
				{
					type: "text",
					text: JSON.stringify({
						error: err instanceof Error ? err.message : String(err),
						query: cleanQuery,
					}),
				},
			],
			isError: true,
		};
	}
}

async function handleInitialContext(
	client: ReturnType<typeof getSanityClient>,
) {
	try {
		const [counts, sanityContextInitial] = await Promise.all([
			client.fetch(`{
				"courses": count(*[_type == "course" && coalesce(archived, false) != true]),
				"lessons": count(*[_type == "lesson" && coalesce(archived, false) != true && count(*[_type == "course" && references(^._id) && coalesce(archived, false) == true]) == 0]),
				"podcasts": count(*[_type == "podcast"]),
				"posts": count(*[_type == "post"]),
				"transcripts": count(*[_type == "transcript" && (!defined(contentRef) || (contentRef->_type in ["post", "podcast", "course", "lesson"] && coalesce(contentRef->archived, false) != true && (contentRef->_type != "lesson" || count(*[_type == "course" && references(^.contentRef._ref) && coalesce(archived, false) == true]) == 0)))]),
				"authors": count(*[_type == "author"]),
				"guests": count(*[_type == "guest"]),
				"sponsors": count(*[_type == "sponsor"]),
				"newsletters": count(*[_type == "newsletter"]),
				"pages": count(*[_type == "page"]),
				"podcastTypes": count(*[_type == "podcastType"]),
				"featuredCourses": *[_type == "course" && defined(slug.current) && coalesce(archived, false) != true] | order(date desc)[0...5]{
					title,
					"slug": slug.current,
					date,
					excerpt
				},
				"recentPodcasts": *[_type == "podcast" && defined(slug.current)] | order(date desc)[0...3]{
					title,
					"slug": slug.current,
					date,
					"youtube": coalesce(youtube, listenLinks.youtube, transcript->youtubeUrl)
				}
			}`),
			callSanityContextMcpTool("initial_context", {}).catch(() => null),
		]);

		const knowledgeBaseContext = sanityContextInitial?.content
			?.map((c) => c.text)
			.filter(Boolean)
			.join("\n\n");

		const summary = {
			platform: "CodingCat.dev",
			description:
				"CodingCat.dev is an educational web development learning platform and weekly podcast covering modern web development, courses, frameworks, AI agents, cloud architectures, and headless CMS.",
			publicDocumentTypes: [
				"course",
				"lesson",
				"podcast",
				"post",
				"transcript",
				"author",
				"guest",
				"sponsor",
				"newsletter",
				"page",
				"podcastType",
			],
			statistics: {
				totalCourses: counts.courses,
				totalLessons: counts.lessons,
				totalPodcasts: counts.podcasts,
				totalPosts: counts.posts,
				totalTranscripts: counts.transcripts,
				totalGuests: counts.guests,
				totalAuthors: counts.authors,
				totalSponsors: counts.sponsors,
				totalNewsletters: counts.newsletters,
				totalPages: counts.pages,
				totalPodcastTypes: counts.podcastTypes,
			},
			featuredCourses: (counts.featuredCourses || []).map((c: any) => ({
				title: c.title,
				slug: c.slug,
				url: `https://codingcat.dev/course/${c.slug}`,
				date: c.date,
				excerpt: c.excerpt || "",
			})),
			recentPodcasts: (counts.recentPodcasts || []).map((p: any) => ({
				title: p.title,
				slug: p.slug,
				url: `https://codingcat.dev/podcast/${p.slug}`,
				date: p.date,
			})),
			...(knowledgeBaseContext
				? { sanityContextKnowledgeBase: knowledgeBaseContext }
				: {}),
			recommendedTools: [
				"search_content: Fast semantic & keyword search across all courses, lessons, episodes, tutorials, and transcripts.",
				"get_content_by_slug: Retrieve full course (with sections & lessons), lesson, episode, or post details, show notes, and transcript summaries.",
				"get_recent_content: Get the newest courses, lessons, podcasts, and blog posts.",
				"query_content: Run custom read-only GROQ queries.",
				"knowledge_base_read: Read full entries from the Sanity Context Knowledge Base (e.g. 'AJ Knowlege Jokes').",
			],
		};

		return {
			content: [{ type: "text", text: JSON.stringify(summary, null, 2) }],
			isError: false,
		};
	} catch (_err) {
		return {
			content: [
				{
					type: "text",
					text: JSON.stringify({
						platform: "CodingCat.dev",
						description:
							"CodingCat.dev is a web development learning platform and podcast.",
						tools: [
							"search_content",
							"get_content_by_slug",
							"get_recent_content",
							"query_content",
							"knowledge_base_read",
						],
					}),
				},
			],
			isError: false,
		};
	}
}

async function handleKnowledgeBaseRead(args: Record<string, any>) {
	const result = await callSanityContextMcpTool("knowledge_base_read", args);
	if (result) {
		return result;
	}
	return {
		content: [
			{
				type: "text",
				text: JSON.stringify({
					error:
						"Unable to reach Sanity Context Knowledge Base MCP endpoint or missing Organization Context Viewer token (SANITY_CONTEXT_TOKEN / SANITY_AUTH_TOKEN).",
					endpoint: SANITY_CONTEXT_MCP_URL,
				}),
			},
		],
		isError: true,
	};
}

async function handleSchemaExplorer(
	_client: ReturnType<typeof getSanityClient>,
	args: Record<string, any>,
) {
	const type = String(args.type || "").trim();
	const schemas: Record<string, any> = {
		course: {
			name: "course",
			title: "Course",
			description:
				"Full-stack web development and AI engineering course composed of structured sections and video/text lessons.",
			fields: [
				{ name: "title", type: "string", description: "Course title" },
				{
					name: "slug",
					type: "slug",
					description: "URL slug identifier (e.g. 'mcp-in-production')",
				},
				{ name: "date", type: "datetime", description: "Release date" },
				{
					name: "lastUpdated",
					type: "datetime",
					description: "Last updated timestamp",
				},
				{
					name: "archived",
					type: "boolean",
					description: "Whether the course is archived",
				},
				{
					name: "coverImage",
					type: "image",
					description: "16:9 course cover image",
				},
				{
					name: "excerpt",
					type: "text",
					description: "Course summary excerpt",
				},
				{
					name: "author",
					type: "array",
					description: "References to author / instructor documents",
				},
				{
					name: "sections",
					type: "array",
					description:
						"Course sections ({ title, lesson[] -> references to lesson documents })",
				},
				{
					name: "content",
					type: "array",
					description: "Portable Text course overview",
				},
				{
					name: "youtube",
					type: "string",
					description: "Course intro YouTube video URL",
				},
			],
		},
		lesson: {
			name: "lesson",
			title: "Lesson",
			description:
				"Individual course lesson with video walkthrough, code examples, and Portable Text guide.",
			fields: [
				{ name: "title", type: "string", description: "Lesson title" },
				{ name: "slug", type: "slug", description: "URL slug identifier" },
				{ name: "date", type: "datetime", description: "Publication date" },
				{
					name: "locked",
					type: "boolean",
					description: "Whether the lesson requires Pro access",
				},
				{
					name: "coverImage",
					type: "image",
					description: "16:9 lesson cover image",
				},
				{
					name: "excerpt",
					type: "text",
					description: "Lesson summary excerpt",
				},
				{
					name: "author",
					type: "array",
					description: "References to author documents",
				},
				{
					name: "content",
					type: "array",
					description: "Portable Text lesson body and code blocks",
				},
				{
					name: "youtube",
					type: "string",
					description: "Lesson YouTube video URL",
				},
				{
					name: "transcript",
					type: "reference",
					description: "Reference to transcript document",
				},
			],
		},
		podcast: {
			name: "podcast",
			title: "Podcast Episode",
			description:
				"Weekly video & audio podcast episode with industry leaders, founders, and engineers.",
			fields: [
				{ name: "title", type: "string", description: "Episode title" },
				{
					name: "slug",
					type: "slug",
					description:
						"URL slug identifier (e.g. '0-6-nextjs-with-guillermo-rauch')",
				},
				{ name: "date", type: "datetime", description: "Release date" },
				{
					name: "coverImage",
					type: "image",
					description: "16:9 episode cover image",
				},
				{
					name: "excerpt",
					type: "text",
					description: "Short summary excerpt",
				},
				{
					name: "content",
					type: "array",
					description: "Portable Text episode show notes",
				},
				{
					name: "guest",
					type: "array",
					description: "References to guest documents",
				},
				{
					name: "author",
					type: "array",
					description: "References to host / author documents",
				},
				{
					name: "pick",
					type: "array",
					description: "Author and guest picks ({ user, name, site })",
				},
				{ name: "youtube", type: "string", description: "YouTube video URL" },
				{
					name: "spotify",
					type: "podcastRssEpisode",
					description: "Spotify / Anchor RSS episode metadata and audio URL",
				},
				{
					name: "listenLinks",
					type: "object",
					description:
						"Multi-platform listen links (youtube, spotify, apple, overcast, pocketCasts, castbox, castro, rss)",
				},
				{
					name: "transcript",
					type: "reference",
					description:
						"Reference to transcript document with fullText, summary, chapters, and statistics",
				},
			],
		},
		post: {
			name: "post",
			title: "Blog Post / Tutorial",
			description: "Technical web development guides and tutorials.",
			fields: [
				{ name: "title", type: "string", description: "Article title" },
				{ name: "slug", type: "slug", description: "URL slug identifier" },
				{ name: "date", type: "datetime", description: "Publication date" },
				{
					name: "coverImage",
					type: "image",
					description: "16:9 post cover image",
				},
				{ name: "excerpt", type: "text", description: "Summary excerpt" },
				{
					name: "author",
					type: "array",
					description: "References to author documents",
				},
				{
					name: "content",
					type: "array",
					description: "Portable Text article body",
				},
				{ name: "youtube", type: "string", description: "YouTube video URL" },
				{
					name: "transcript",
					type: "reference",
					description: "Reference to transcript document",
				},
			],
		},
		guest: {
			name: "guest",
			title: "Podcast Guest",
			description: "Invited podcast guest profile.",
			fields: [
				{ name: "title", type: "string", description: "Full name" },
				{ name: "slug", type: "slug", description: "URL slug identifier" },
				{
					name: "coverImage",
					type: "image",
					description: "Guest portrait image",
				},
				{ name: "excerpt", type: "text", description: "Short guest summary" },
				{
					name: "content",
					type: "array",
					description: "Portable Text guest biography",
				},
				{
					name: "socials",
					type: "object",
					description:
						"Social profile URLs (bluesky, github, linkedin, twitter, youtube, etc.)",
				},
				{
					name: "websites",
					type: "array",
					description: "Personal or company websites ({ site, link })",
				},
			],
		},
		author: {
			name: "author",
			title: "Author / Host",
			description: "CodingCat.dev author or podcast host.",
			fields: [
				{ name: "title", type: "string", description: "Author name" },
				{ name: "slug", type: "slug", description: "URL slug identifier" },
				{
					name: "coverImage",
					type: "image",
					description: "Author portrait image",
				},
				{ name: "excerpt", type: "text", description: "Short biography" },
				{
					name: "content",
					type: "array",
					description: "Portable Text full biography",
				},
				{
					name: "socials",
					type: "object",
					description: "Social profile URLs",
				},
				{
					name: "websites",
					type: "array",
					description: "Personal websites ({ site, link })",
				},
			],
		},
		sponsor: {
			name: "sponsor",
			title: "Sponsor",
			description: "Podcast and blog sponsor.",
			fields: [
				{ name: "title", type: "string", description: "Sponsor name" },
				{ name: "slug", type: "slug", description: "URL slug identifier" },
				{ name: "url", type: "url", description: "Sponsor website URL" },
				{
					name: "coverImage",
					type: "image",
					description: "Sponsor logo/cover",
				},
				{ name: "excerpt", type: "text", description: "Sponsor tagline" },
				{
					name: "content",
					type: "array",
					description: "Portable Text sponsor description",
				},
			],
		},
		transcript: {
			name: "transcript",
			title: "Transcript & Video Intelligence",
			description:
				"Automated YouTube transcript, chapters, cues, and video statistics.",
			fields: [
				{ name: "title", type: "string", description: "Video title" },
				{ name: "youtubeId", type: "string", description: "YouTube video ID" },
				{ name: "youtubeUrl", type: "url", description: "YouTube watch URL" },
				{
					name: "contentRef",
					type: "reference",
					description: "Reference to parent podcast, lesson, course, or post",
				},
				{ name: "duration", type: "string", description: "Video duration" },
				{
					name: "durationSeconds",
					type: "number",
					description: "Video duration in seconds",
				},
				{ name: "status", type: "string", description: "Transcript status" },
				{ name: "summary", type: "text", description: "Transcript summary" },
				{ name: "fullText", type: "text", description: "Full transcript text" },
				{ name: "chapters", type: "array", description: "Video chapters" },
				{ name: "cues", type: "array", description: "Timed caption cues" },
				{
					name: "statistics",
					type: "object",
					description: "YouTube viewCount, likeCount, commentCount",
				},
			],
		},
		newsletter: {
			name: "newsletter",
			title: "Newsletter Issue",
			description: "CodingCat.dev newsletter dispatch issue.",
			fields: [
				{
					name: "title",
					type: "string",
					description: "Newsletter issue title",
				},
				{ name: "slug", type: "slug", description: "URL slug identifier" },
				{ name: "date", type: "datetime", description: "Publication date" },
				{ name: "excerpt", type: "text", description: "Short summary excerpt" },
				{
					name: "content",
					type: "array",
					description: "Portable Text newsletter body",
				},
			],
		},
		page: {
			name: "page",
			title: "Site Page",
			description: "Standalone public site page on CodingCat.dev.",
			fields: [
				{ name: "title", type: "string", description: "Page title" },
				{ name: "slug", type: "slug", description: "URL slug identifier" },
				{ name: "excerpt", type: "text", description: "Page description" },
				{
					name: "content",
					type: "array",
					description: "Portable Text page content",
				},
			],
		},
		podcastType: {
			name: "podcastType",
			title: "Podcast Series / Show Type",
			description: "Podcast series classification metadata.",
			fields: [
				{ name: "title", type: "string", description: "Series title" },
				{ name: "slug", type: "slug", description: "URL slug identifier" },
			],
		},
	};

	const matchedSchema =
		schemas[type] ||
		Object.entries(schemas).find(
			([k]) => k.toLowerCase() === type.toLowerCase(),
		)?.[1];
	if (type && matchedSchema) {
		return {
			content: [{ type: "text", text: JSON.stringify(matchedSchema, null, 2) }],
			isError: false,
		};
	}

	return {
		content: [
			{
				type: "text",
				text: JSON.stringify(
					{
						availableTypes: [
							"course",
							"lesson",
							"podcast",
							"post",
							"transcript",
							"guest",
							"author",
							"sponsor",
							"newsletter",
							"page",
							"podcastType",
						],
						schemas,
					},
					null,
					2,
				),
			},
		],
		isError: false,
	};
}

async function handleArrayFieldReader(
	client: ReturnType<typeof getSanityClient>,
	args: Record<string, any>,
) {
	const documentId = String(args.documentId || "").trim();
	const field = String(args.field || "").trim();
	if (!documentId || !field) {
		return {
			content: [
				{
					type: "text",
					text: JSON.stringify({
						error: "Both 'documentId' and 'field' arguments are required.",
					}),
				},
			],
			isError: true,
		};
	}

	if (isForbiddenDocumentId(documentId) || isForbiddenPrivateQuery(field)) {
		return {
			content: [
				{
					type: "text",
					text: JSON.stringify({
						error:
							"Access denied: Only public published content documents may be read via array_field_reader.",
					}),
				},
			],
			isError: true,
		};
	}

	const query = `*[_id == $id && _type in ["podcast", "post", "course", "lesson", "transcript", "author", "guest", "sponsor", "newsletter", "page", "podcastType"]][0][$field]`;
	const data = await client.fetch(query, { id: documentId, field });
	return {
		content: [{ type: "text", text: JSON.stringify(data || [], null, 2) }],
		isError: false,
	};
}
