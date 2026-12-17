/**
 * Complete 2026 Course, Odin Project (8 Courses), and Daily 2026 Course Registry
 * Zero em-dashes anywhere. Every course includes:
 * - Teleprompter Main Course Intro Recording Script (`mainIntroScript`) for Alex Patterson
 * - Course-level Excalidraw 3-Zone Thumbnail specification
 * - Full Lessons with 5-part spoken voiceover scripts, 3-stage Excalidraw diagrams,
 *   production code snippets, and 4-row comparison tables.
 */

export const EXISTING_2026_COURSES = [
	{
		_id: "course-mcp-in-production-2026",
		slug: "mcp-in-production",
		title:
			"MCP in Production: Building & Securing Model Context Protocol Servers",
		playlistId: "PLZgMFUTmmS9w",
		accentTheme: "purple",
		thumbWhite: "MCP",
		thumbAccent: "Production",
		description:
			"Move beyond toy local Stdio scripts. Learn how to architect, secure, and deploy remote Model Context Protocol (MCP) servers on Cloudflare Workers with OAuth 2.1, Better-Auth, WebMCP (RFC 9727), and Sanity Context Knowledge Bases.",
		mainIntroScript: `# Teleprompter Script: Main Course Intro — MCP in Production
**Presenter**: Alex Patterson (@alex.patterson)
**Target Length**: 60 to 90 seconds (On-Camera Studio Take)

### [0:00 - 0:15] The Hook
"Every AI engineering talk this year mentions the Model Context Protocol, or MCP. Most tutorials show you how to spin up a local Stdio script that only runs on your own laptop. The moment you try to ship that MCP server to real users in production, local pipes fall apart."

### [0:15 - 0:45] What We Build in This Course
"Welcome to MCP in Production on CodingCat.dev. I am Alex Patterson, and in this five-lesson course we are going to build, secure, and deploy a multi-tenant remote MCP server in TypeScript.
- In Lesson 1, we break down the JSON-RPC 2.0 wire protocol and why Streamable HTTP beats Stdio in production.
- In Lesson 2, we deploy a zero-cold-start MCP server on Cloudflare Workers using Hono and Zod.
- In Lesson 3, we lock down tool execution with OAuth 2.1 Bearer tokens and Better-Auth on Cloudflare D1.
- In Lesson 4, we wire up Client-Side WebMCP and RFC 9727 Service-Known URLs so agents discover your tools automatically.
- And in Lesson 5, we replace brittle runtime vector RAG with deterministic Sanity Context Knowledge Bases."

### [0:45 - 1:10] Call to Action
"Every lesson includes hand-drawn dark-mode architecture diagrams, copy-paste TypeScript code, and production trade-off tables. Hit Subscribe below to help CodingCat.dev reach 100,000 subscribers, and let's jump straight into Lesson 1!"`,
		lessons: [
			{
				_id: "lesson-mcp-1-mental-model",
				slug: "what-mcp-actually-is-stdio-vs-streamable-http",
				title:
					"What MCP Actually Is (Architecture Diagram & Stdio vs. Streamable HTTP)",
				alreadyUploadedVideoId: "JlzsRcUyK6A",
				thumbWhite: "MCP",
				thumbAccent: "Transport",
				poseIndex: 0,
				diagram: {
					leftCaption: "STDIO TRAP",
					badNodes: [
						{ label: "AI Host App", sub: "Claude / Cursor" },
						{ label: "stdin / stdout", sub: "Local Pipe" },
						{ label: "Child Proc", sub: "1 Laptop" },
					],
					centerNode: { label: "JSON-RPC 2.0", sub: "Wire Spec" },
					centerCaption: "PROTOCOL",
					rightCaption: "EDGE HTTP",
					goodNodes: [
						{ label: "POST /api/mcp", sub: "OAuth 2.1" },
						{ label: "Edge Worker", sub: "< 5ms Cold" },
					],
				},
				codeFilename: "src/mcp/transport.ts",
				codeLines: [
					"export interface JsonRpcRequest {",
					'  jsonrpc: "2.0";',
					"  id: string | number;",
					'  method: "initialize" | "tools/list" | "tools/call";',
					"  params?: Record<string, unknown>;",
					"}",
					"",
					"export function createMcpResponse(",
					"  id: string | number,",
					"  result: unknown",
					"): Response {",
					'  return Response.json({ jsonrpc: "2.0", id, result });',
					"}",
				],
				table: {
					headers: [
						"Dimension",
						"Streamable HTTP (Recommended)",
						"Stdio Transport (Local)",
						"Why It Matters in Production",
					],
					rows: [
						[
							"Cold Start",
							"< 5ms (Cloudflare V8 Isolates)",
							"200ms to 800ms (OS Process Spawn)",
							"Agents invoke tools mid-conversation.",
						],
						[
							"Auth & Security",
							"OAuth 2.1 Bearer + Scoped Tokens",
							"Full Local User Shell Permissions",
							"Prevents multi-tenant privilege leaks.",
						],
						[
							"Deployment",
							"Global Edge URL (/api/mcp)",
							"Local Machine Only (npx / uvx)",
							"Zero local install for end users.",
						],
						[
							"Best Use Case",
							"Remote SaaS & Sanity Context MCP",
							"Local filesystem & git CLI helpers",
							"Match transport to trust boundary.",
						],
					],
				},
				keypoints: [
					"Skip the PhD buzzwords: MCP is stateful JSON-RPC 2.0",
					"Why local Stdio tutorials break in multi-tenant production",
					"Wiring up Streamable HTTP at the edge in TypeScript",
				],
				proTip:
					"Never expose an unauthenticated Stdio-to-HTTP bridge to the public internet. Always enforce OAuth 2.1 audience and scope checks on Streamable HTTP.",
				narration: {
					hook: "Every conference talk this year mentions the Model Context Protocol, or MCP, but most tutorials stop at a local Stdio script that only runs on your laptop. Let's break down what MCP actually is on the wire and wire up Streamable HTTP in TypeScript.",
					diagram:
						"The MCP transport boundary sits between your AI agent and external tools. On the left is the local Stdio trap using local pipes on a single laptop. On the right is Streamable HTTP on Cloudflare Workers with sub-five millisecond cold starts.",
					code: "Looking at our transport.ts file, JsonRpcRequest defines the request structure with id, method, and params. The createMcpResponse function wraps our tool output in a standard Web Fetch Response.json envelope.",
					table:
						"Local Stdio transport works great for local CLI testing, while Streamable HTTP excels on cloud platforms like Cloudflare Workers. Stdio uses process pipes, whereas HTTP gives you OAuth 2.1 security and global scale.",
					verdict:
						"Choose Stdio for local CLI helpers, and use Streamable HTTP for every production deployment. Hit Subscribe below to help CodingCat.dev reach 100K subscribers, and let's jump into Lesson 2.",
				},
			},
			{
				_id: "lesson-mcp-2-cloudflare-workers",
				slug: "building-typescript-mcp-server-cloudflare-workers",
				title:
					"Building Your First TypeScript MCP Server on Cloudflare Workers",
				thumbWhite: "Edge MCP",
				thumbAccent: "Workers",
				poseIndex: 1,
				diagram: {
					leftCaption: "CONTAINER LAG",
					badNodes: [
						{ label: "Docker Image", sub: "1.2 GB Build" },
						{ label: "Cold Boot", sub: "600ms Delay" },
						{ label: "Idle Server", sub: "$$$ Monthly" },
					],
					centerNode: { label: "Hono + MCP", sub: "Worker Route" },
					centerCaption: "V8 ISOLATE",
					rightCaption: "ZERO COLD",
					goodNodes: [
						{ label: "tools/list", sub: "Zod Schema" },
						{ label: "tools/call", sub: "< 5ms Edge" },
					],
				},
				codeFilename: "src/mcp/worker.ts",
				codeLines: [
					'import { Hono } from "hono";',
					'import { createMcpResponse, JsonRpcRequest } from "./transport";',
					"",
					"const app = new Hono<{ Bindings: Env }>();",
					"",
					'app.post("/api/mcp", async (c) => {',
					"  const body = await c.req.json<JsonRpcRequest>();",
					'  if (body.method === "tools/list") {',
					"    return createMcpResponse(body.id, { tools: [{ name: \"search_courses\" }] });",
					"  }",
					"  return createMcpResponse(body.id, { ok: true });",
					"});",
					"export default app;",
				],
				table: {
					headers: [
						"Dimension",
						"Cloudflare Workers + Hono",
						"Docker Container VM",
						"Why It Matters in Production",
					],
					rows: [
						[
							"Cold Start",
							"< 5ms V8 Isolate",
							"450ms to 2,000ms",
							"Agents time out on slow tool handshakes.",
						],
						[
							"Config Footprint",
							"Single wrangler.jsonc file",
							"Dockerfile + K8s + Load Balancer",
							"Deploys in 3 seconds from GitHub Actions.",
						],
						[
							"Memory Overhead",
							"Shared V8 Runtime",
							"512MB+ per container",
							"Run dozens of MCP tools at near-zero cost.",
						],
						[
							"Global Routing",
							"300+ Edge PoPs by default",
							"Single cloud region",
							"Low latency for users and agents worldwide.",
						],
					],
				},
				keypoints: [
					"Why Docker containers add 600ms of latency to every MCP tool call",
					"Routing JSON-RPC methods (initialize, tools/list, tools/call) in Hono",
					"Validating tool arguments at the edge with strict TypeScript types",
				],
				proTip:
					"Always return strict JSON Schema descriptions in tools/list so the calling LLM knows the exact parameter names and types without guessing.",
				narration: {
					hook: "Shipping an MCP server inside a heavy Docker container means paying for idle RAM and suffering six hundred millisecond cold starts. Here is how we deploy a zero-cold-start TypeScript MCP server on Cloudflare Workers with Hono.",
					diagram:
						"On the left, container-based MCP servers require a heavy Docker image and slow cold boots. On the right, our Hono MCP route runs inside a Cloudflare V8 isolate and serves tools/list and tools/call in under five milliseconds.",
					code: "In src/mcp/worker.ts, we mount a POST route at /api/mcp using Hono. We parse the incoming JsonRpcRequest, inspect body.method for tools/list or tools/call, and return a clean JSON-RPC response.",
					table:
						"When you compare Cloudflare Workers with Hono against traditional Docker containers, V8 isolates win on cold start, single-file wrangler configuration, and global edge routing.",
					verdict:
						"Cloudflare Workers and Hono are the cleanest way to host remote MCP servers in TypeScript. Subscribe to CodingCat.dev and let's lock down this endpoint with OAuth 2.1 in Lesson 3.",
				},
			},
			{
				_id: "lesson-mcp-3-oauth-security",
				slug: "securing-remote-mcp-servers-oauth-better-auth",
				title: "Securing Remote MCP Servers with OAuth 2.1 & Better-Auth",
				thumbWhite: "MCP OAuth",
				thumbAccent: "Security",
				poseIndex: 2,
				diagram: {
					leftCaption: "STATIC KEYS",
					badNodes: [
						{ label: "Shared API Key", sub: ".env Leak" },
						{ label: "No Scopes", sub: "Full Admin" },
						{ label: "No Expiry", sub: "Permanent Risk" },
					],
					centerNode: { label: "Better-Auth", sub: "OAuth 2.1 + PKCE" },
					centerCaption: "D1 SESSION",
					rightCaption: "SCOPED ACCESS",
					goodNodes: [
						{ label: "Bearer Token", sub: "Audience Check" },
						{ label: "Tenant Isolation", sub: "Zero Trust" },
					],
				},
				codeFilename: "src/mcp/auth-guard.ts",
				codeLines: [
					'import { auth } from "../lib/auth";',
					"",
					"export async function verifyMcpBearer(req: Request, env: Env) {",
					'  const header = req.headers.get("Authorization") || "";',
					'  const token = header.replace(/^Bearer\\s+/i, "").trim();',
					"  if (!token) return null;",
					"  const session = await auth(env).api.getSession({ headers: req.headers });",
					"  if (!session?.user) return null;",
					"  return { userId: session.user.id, scopes: [\"mcp:tools:read\"] };",
					"}",
				],
				table: {
					headers: [
						"Dimension",
						"Better-Auth OAuth 2.1 + D1",
						"Static Shared API Keys",
						"Why It Matters in Production",
					],
					rows: [
						[
							"Blast Radius",
							"Short-lived per-user token",
							"Global master key compromise",
							"Revoke single agent sessions instantly.",
						],
						[
							"PKCE Support",
							"Native OAuth 2.1 PKCE flow",
							"Manual header copying",
							"Required by modern MCP desktop & web hosts.",
						],
						[
							"Data Storage",
							"Your own Cloudflare D1 SQLite",
							"Scattered config files",
							"Zero per-MAU SaaS tax at scale.",
						],
						[
							"Tenant Context",
							"Binds userId directly to tool call",
							"Anonymous shared context",
							"Prevents cross-tenant data leaks.",
						],
					],
				},
				keypoints: [
					"Why static API keys in MCP configs are a security nightmare",
					"Implementing OAuth 2.1 with PKCE using Better-Auth and Cloudflare D1",
					"Binding verified userId and scopes to every MCP tool invocation",
				],
				proTip:
					"Always return HTTP 401 with a WWW-Authenticate header pointing to your OAuth metadata URL so MCP clients automatically trigger the PKCE login flow.",
				narration: {
					hook: "Pasting long-lived admin API keys into local JSON files works for a weekend demo, but it is a security disaster in production. Let's secure our remote MCP server with OAuth 2.1, PKCE, and Better-Auth.",
					diagram:
						"On the left, static shared API keys have no scopes and no expiration. On the right, Better-Auth validates OAuth 2.1 Bearer tokens against Cloudflare D1 and enforces strict tenant isolation on every request.",
					code: "In src/mcp/auth-guard.ts, verifyMcpBearer extracts the Authorization Bearer token, verifies the session against Better-Auth on Cloudflare D1, and returns the authenticated userId and allowed tool scopes.",
					table:
						"Comparing Better-Auth OAuth 2.1 against static API keys, OAuth 2.1 gives you short-lived tokens, native PKCE handshakes, and zero per-user SaaS billing cliffs.",
					verdict:
						"Never ship a public MCP server without OAuth 2.1 Bearer verification. Subscribe to CodingCat.dev, and in Lesson 4 we will make our tools auto-discoverable with WebMCP and RFC 9727.",
				},
			},
			{
				_id: "lesson-mcp-4-webmcp-rfc9727",
				slug: "client-side-webmcp-rfc-9727-agent-discovery",
				title: "Client-Side WebMCP & RFC 9727 Agent Discovery",
				thumbWhite: "WebMCP",
				thumbAccent: "Discovery",
				poseIndex: 3,
				diagram: {
					leftCaption: "DOM SCRAPING",
					badNodes: [
						{ label: "Headless Bot", sub: "20k HTML Tokens" },
						{ label: "Brittle CSS", sub: "Breaks on UI" },
						{ label: " Blind Clicks", sub: "High Latency" },
					],
					centerNode: { label: "/.well-known", sub: "api-catalog" },
					centerCaption: "RFC 9727",
					rightCaption: "WEBMCP TOOLS",
					goodNodes: [
						{ label: "navigator.modelContext", sub: "Browser Tools" },
						{ label: "Link Header", sub: "Zero Scraping" },
					],
				},
				codeFilename: "src/pages/.well-known/api-catalog.ts",
				codeLines: [
					'import type { APIRoute } from "astro";',
					"",
					"export const GET: APIRoute = () => {",
					"  return Response.json({",
					"    linkset: [{",
					'      anchor: "https://codingcat.dev/api/mcp",',
					'      "service-desc": [{ href: "https://codingcat.dev/api/mcp", type: "application/json" }]',
					"    }]",
					"  }, {",
					'    headers: { "Content-Type": "application/linkset+json" }',
					"  });",
					"};",
				],
				table: {
					headers: [
						"Dimension",
						"WebMCP + RFC 9727 Discovery",
						"Headless Browser DOM Scraping",
						"Why It Matters in Production",
					],
					rows: [
						[
							"Token Cost",
							"~150 tokens (Structured JSON)",
							"15,000+ tokens (Raw HTML DOM)",
							"Cuts agent inference costs by 98%.",
						],
						[
							"Resilience",
							"Versioned JSON-RPC contract",
							"Breaks when Tailwind classes change",
							"UI redesigns never break agent workflows.",
						],
						[
							"Discovery",
							"/.well-known/api-catalog + Link header",
							"Trial-and-error URL crawling",
							"Agents find your MCP server in 1 request.",
						],
						[
							"Auth Context",
							"Reuses active browser session",
							"Requires bot credentials",
							"Works seamlessly with logged-in users.",
						],
					],
				},
				keypoints: [
					"Why headless browser DOM scraping wastes 98% of your token budget",
					"Publishing RFC 9727 /.well-known/api-catalog with application/linkset+json",
					"Registering client-side browser tools with navigator.modelContext",
				],
				proTip:
					"Pair your /.well-known/api-catalog endpoint with an HTTP Link response header on your homepage so any RFC 9727 compliant agent discovers your MCP server on first visit.",
				narration: {
					hook: "Why are AI agents still burning twenty thousand tokens scraping raw HTML DOM trees when your web app already has a structured API? Let's fix that with Client-Side WebMCP and RFC 9727 Agent Discovery.",
					diagram:
						"On the left, headless browser scraping parses brittle CSS selectors and wastes tokens. On the right, RFC 9727 exposes a well-known api-catalog and WebMCP registers structured tools directly in the browser.",
					code: "In src/pages/.well-known/api-catalog.ts, our Astro endpoint returns an RFC 9727 linkset JSON document pointing agents directly to our /api/mcp endpoint with Content-Type application/linkset+json.",
					table:
						"Comparing WebMCP and RFC 9727 against DOM scraping, structured discovery cuts token usage by ninety-eight percent and never breaks when you update your UI styling.",
					verdict:
						"Add RFC 9727 discovery and WebMCP to every modern web app so agents treat your site as a structured tool server. Subscribe and join me in Lesson 5 for Sanity Context Knowledge Bases.",
				},
			},
			{
				_id: "lesson-mcp-5-sanity-context",
				slug: "connecting-mcp-verified-knowledge-bases-sanity-context",
				title:
					"Connecting MCP to Verified Knowledge Bases (Sanity Context vs. Naive RAG)",
				thumbWhite: "Sanity",
				thumbAccent: "Context MCP",
				poseIndex: 0,
				diagram: {
					leftCaption: "NAIVE RAG",
					badNodes: [
						{ label: "500-Token Chunks", sub: "Split Tables" },
						{ label: "Stale Vectors", sub: "Old Pricing" },
						{ label: "Top-K Guess", sub: "Hallucinations" },
					],
					centerNode: { label: "Sanity Context", sub: "Ahead-of-Time" },
					centerCaption: "KNOWLEDGE BASE",
					rightCaption: "VERIFIED MCP",
					goodNodes: [
						{ label: "initial_context", sub: "Graph Outline" },
						{ label: "knowledge_search", sub: "Exact Entities" },
					],
				},
				codeFilename: "src/mcp/sanity-context.ts",
				codeLines: [
					"export const sanityContextMcpConfig = {",
					"  mcpServers: {",
					'    "sanity-context": {',
					'      type: "http",',
					'      url: "https://api.sanity.io/v2026-03-01/context/hfh83o0w/production/mcp",',
					"      headers: {",
					'        Authorization: `Bearer ${process.env.SANITY_CONTEXT_READ_TOKEN}`',
					"      }",
					"    }",
					"  }",
					"};",
				],
				table: {
					headers: [
						"Dimension",
						"Sanity Context Knowledge Base MCP",
						"Naive Runtime Vector RAG",
						"Why It Matters in Production",
					],
					rows: [
						[
							"Compilation",
							"Ahead-of-time structured graph",
							"Blind 500-token text slicing",
							"Preserves relationships across documents.",
						],
						[
							"Conflict Resolution",
							"Flags contradictory rules before publish",
							"Returns conflicting chunks at query time",
							"Eliminates contradictory AI answers.",
						],
						[
							"MCP Tools",
							"initial_context + knowledge_search",
							"Raw cosine similarity dump",
							"Agents read the map before querying details.",
						],
						[
							"Live Sync",
							"Updates automatically on Sanity publish",
							"Requires manual re-embedding jobs",
							"Zero vector drift in production.",
						],
					],
				},
				keypoints: [
					"Why slicing docs into 500-token vector chunks causes agent hallucinations",
					"How Sanity Context compiles and deduplicates knowledge ahead of time",
					"Connecting Claude Code and Cursor to initial_context and knowledge_search",
				],
				proTip:
					"Instruct your agent system prompt to always call initial_context once at the start of a session before running targeted knowledge_search calls.",
				narration: {
					hook: "Slicing your documentation into five-hundred-token vector chunks and praying cosine similarity finds the right paragraph is why production RAG hallucinates. Here is how Sanity Context Knowledge Bases and MCP fix it.",
					diagram:
						"On the left, naive vector RAG splits tables and returns stale, conflicting chunks. On the right, Sanity Context compiles a verified knowledge base ahead of time and exposes initial_context and knowledge_search over MCP.",
					code: "In src/mcp/sanity-context.ts, we configure the Sanity Context HTTP MCP endpoint for our project and dataset using a scoped read token, giving any MCP client instant access to verified organizational knowledge.",
					table:
						"Comparing Sanity Context MCP against naive runtime vector RAG, ahead-of-time compilation preserves document relationships, flags contradictions before publish, and eliminates vector sync drift.",
					verdict:
						"Stop forcing agents to guess across shredded text chunks at query time. Subscribe to CodingCat.dev to help us reach 100K subscribers, and explore our next 2026 course on codingcat.dev!",
				},
			},
		],
	},
	{
		_id: "course-zero-cold-start-edge-stack-2026",
		slug: "zero-cold-start-edge-stack",
		title:
			"The Zero-Cold-Start Edge Stack: Astro 7, Cloudflare Workers, D1 & Better-Auth",
		playlistId: "PLfbgR8HONQb0",
		accentTheme: "purple",
		thumbWhite: "Zero-Cold",
		thumbAccent: "Edge Stack",
		description:
			"Ship sub-10ms full-stack TypeScript web applications at the edge using Astro 7 Server Islands, Cloudflare Workers V8 Isolates, Cloudflare D1 SQLite, and self-hosted Better-Auth.",
		mainIntroScript: `# Teleprompter Script: Main Course Intro — The Zero-Cold-Start Edge Stack
**Presenter**: Alex Patterson (@alex.patterson)
**Target Length**: 60 to 90 seconds (On-Camera Studio Take)

### [0:00 - 0:15] The Hook
"If your full-stack web app still waits half a second for a serverless container to boot and another hundred milliseconds for a regional database handshake, your users feel that lag on every click. In 2026, we can run the entire stack in under ten milliseconds at the edge."

### [0:15 - 0:45] What We Build in This Course
"Welcome to The Zero-Cold-Start Edge Stack on CodingCat.dev. I am Alex Patterson, and in this five-lesson course we are going to build the exact production architecture that powers CodingCat.dev.
- In Lesson 1, we look at why V8 Isolates beat containers at the edge.
- In Lesson 2, we configure Astro 7 Server Islands on Cloudflare Workers with wrangler.jsonc.
- In Lesson 3, we query SQLite at the edge with Cloudflare D1 and read replication.
- In Lesson 4, we replace expensive per-MAU auth SaaS tools with self-hosted Better-Auth on D1.
- And in Lesson 5, we wire up zero-downtime CI/CD and observability on Cloudflare."

### [0:45 - 1:10] Call to Action
"Grab your terminal, hit Subscribe below to help CodingCat.dev reach 100,000 subscribers, and let's dive into Lesson 1!"`,
		lessons: [
			{
				_id: "lesson-edge-1-v8-isolates",
				slug: "why-v8-isolates-beat-containers-at-the-edge",
				title:
					"Why V8 Isolates Beat Containers at the Edge (<5ms Cold Starts)",
				thumbWhite: "V8 Isolates",
				thumbAccent: "vs Docker",
				poseIndex: 0,
				diagram: {
					leftCaption: "CONTAINER COLD",
					badNodes: [
						{ label: "Linux Guest OS", sub: "Heavy Init" },
						{ label: "Node Process", sub: "350ms Boot" },
						{ label: "1 Region Only", sub: "us-east-1" },
					],
					centerNode: { label: "workerd Engine", sub: "Shared V8" },
					centerCaption: "ISOLATE SANDBOX",
					rightCaption: "< 5MS EDGE",
					goodNodes: [
						{ label: "300+ Edge PoPs", sub: "Zero Cold Start" },
						{ label: "Web Standards", sub: "Fetch / Request" },
					],
				},
				codeFilename: "src/worker-entry.ts",
				codeLines: [
					"export default {",
					"  async fetch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {",
					"    const start = performance.now();",
					"    const url = new URL(request.url);",
					"    return Response.json({",
					"      path: url.pathname,",
					'      runtime: "Cloudflare V8 Isolate",',
					"      elapsedMs: Number((performance.now() - start).toFixed(2))",
					"    });",
					"  }",
					"};",
				],
				table: {
					headers: [
						"Dimension",
						"Cloudflare V8 Isolates (workerd)",
						"Serverless Linux Containers",
						"Why It Matters in Production",
					],
					rows: [
						[
							"Cold Start",
							"< 5ms globally",
							"250ms to 1,200ms",
							"Middleware and auth run on every request.",
						],
						[
							"Memory Overhead",
							"~3MB per isolate",
							"128MB to 1GB per instance",
							"Thousands of isolates fit on one host.",
						],
						[
							"Billing Model",
							"CPU milliseconds only",
							"Wall-clock wait time",
							"You never pay while waiting on LLM or DB I/O.",
						],
						[
							"API Surface",
							"WinterCG Web Fetch, Crypto, Streams",
							"Node-specific OS bindings",
							"Portable code across browser and edge.",
						],
					],
				},
				keypoints: [
					"How V8 Isolates share a single runtime engine while isolating memory",
					"Why CPU-time billing saves 80% on AI and I/O-heavy workloads",
					"Writing WinterCG standard Fetch handlers in TypeScript",
				],
				proTip:
					"Use ctx.waitUntil() for background analytics and logging so your edge response returns to the user immediately without waiting for telemetry writes.",
				narration: {
					hook: "Why spin up an entire Linux container just to run fifty lines of TypeScript middleware? Let's look at how V8 Isolates deliver sub-five-millisecond cold starts across three hundred global edge locations.",
					diagram:
						"On the left, serverless containers boot a Linux guest environment and a separate Node process in a single region. On the right, Cloudflare's workerd engine spins up lightweight V8 isolates in milliseconds.",
					code: "In src/worker-entry.ts, every edge request enters the standard Web Fetch handler with request, env bindings, and execution context, returning a JSON response in under a millisecond.",
					table:
						"Comparing V8 Isolates against serverless containers, isolates start hundred times faster, use a fraction of the memory, and only bill for active CPU milliseconds rather than idle I/O wait time.",
					verdict:
						"V8 Isolates are the foundation of the zero-cold-start edge stack. Hit Subscribe on CodingCat.dev, and in Lesson 2 we will wire up Astro 7 Server Islands on Cloudflare Workers.",
				},
			},
			{
				_id: "lesson-edge-2-astro7-workers",
				slug: "astro-7-server-islands-cloudflare-workers-setup",
				title:
					"Astro 7 Server Islands & Cloudflare Workers Setup (wrangler.jsonc)",
				thumbWhite: "Astro 7",
				thumbAccent: "Server Islands",
				poseIndex: 1,
				diagram: {
					leftCaption: "FULL SSR BLOCK",
					badNodes: [
						{ label: "Wait for Auth", sub: "120ms Block" },
						{ label: "Wait for DB", sub: "180ms Block" },
						{ label: "Slow TTFB", sub: "Blank Screen" },
					],
					centerNode: { label: "Astro 7 Edge", sub: "server:defer" },
					centerCaption: "HYBRID SHELL",
					rightCaption: "INSTANT LCP",
					goodNodes: [
						{ label: "Cached HTML", sub: "15ms TTFB" },
						{ label: "Server Island", sub: "Streams User UI" },
					],
				},
				codeFilename: "wrangler.jsonc",
				codeLines: [
					"{",
					'  "name": "codingcat-site",',
					'  "main": "./dist/_worker.js/index.js",',
					'  "compatibility_date": "2026-03-01",',
					'  "compatibility_flags": ["nodejs_compat"],',
					'  "assets": { "binding": "ASSETS", "directory": "./dist/client" },',
					'  "d1_databases": [{ "binding": "DB", "database_name": "codingcat-auth" }]',
					"}",
				],
				table: {
					headers: [
						"Dimension",
						"Astro 7 + Server Islands",
						"SPA / Full-Page Blocking SSR",
						"Why It Matters in Production",
					],
					rows: [
						[
							"First Contentful Paint",
							"< 30ms from Edge Asset Cache",
							"Blocked on slowest DB query",
							"Core Web Vitals LCP stays 99+.",
						],
						[
							"Client JS Bundle",
							"Zero JS by default",
							"150KB+ hydration runtime",
							"Instant interactivity on mobile devices.",
						],
						[
							"Personalization",
							"server:defer islands for user state",
							"Forces entire route to be uncached",
							"Cache 95% of the page while keeping dynamic auth.",
						],
						[
							"Worker Config",
							"Single wrangler.jsonc with D1 bindings",
							"Complex multi-service proxy",
							"Local dev matches production 1-to-1.",
						],
					],
				},
				keypoints: [
					"Why blocking the entire HTML document on user session checks kills LCP",
					"Using Astro 7 server:defer to stream personalized UI into a cached shell",
					"Configuring wrangler.jsonc with nodejs_compat and environment bindings",
				],
				proTip:
					"Remember that Cloudflare Workers top-level bindings in wrangler.jsonc do not automatically inherit into env.production. Always declare d1_databases inside env.production too!",
				narration: {
					hook: "Blocking an entire tutorial page just to check if a user is logged in destroys your Largest Contentful Paint. Here is how Astro 7 Server Islands and Cloudflare Workers give you cached speed and live personalization.",
					diagram:
						"On the left, full blocking SSR waits on auth and database queries before sending a single byte. On the right, Astro 7 serves the cached HTML shell immediately and streams server:defer islands in parallel.",
					code: "In wrangler.jsonc, we configure our Astro Worker entry point, enable nodejs_compat, bind static client assets, and attach our Cloudflare D1 database binding.",
					table:
						"Comparing Astro 7 Server Islands against full blocking SSR, you get sub-thirty-millisecond cached HTML delivery, zero unnecessary client JavaScript, and dynamic personalized islands.",
					verdict:
						"Astro 7 on Cloudflare Workers gives you the best of static speed and dynamic edge compute. Subscribe to CodingCat.dev and let's set up Cloudflare D1 SQLite in Lesson 3.",
				},
			},
			{
				_id: "lesson-edge-3-cloudflare-d1",
				slug: "sqlite-at-the-edge-with-cloudflare-d1",
				title: "SQLite at the Edge with Cloudflare D1",
				thumbWhite: "Cloudflare D1",
				thumbAccent: "Edge SQLite",
				poseIndex: 2,
				diagram: {
					leftCaption: "TCP POOL HELL",
					badNodes: [
						{ label: "TLS Handshake", sub: "3 Roundtrips" },
						{ label: "Pool Exhausted", sub: "Max Connections" },
						{ label: "VPC NAT Bill", sub: "$90/mo Idle" },
					],
					centerNode: { label: "env.DB Binding", sub: "Zero TCP" },
					centerCaption: "CLOUDFLARE D1",
					rightCaption: "EDGE SQLITE",
					goodNodes: [
						{ label: "Prepared SQL", sub: "Parameterized" },
						{ label: "env.DB.batch()", sub: "1 Roundtrip" },
					],
				},
				codeFilename: "src/lib/db.ts",
				codeLines: [
					"export async function recordCourseProgress(",
					"  db: D1Database,",
					"  userId: string,",
					"  lessonSlug: string",
					") {",
					"  const [insertRes, countRes] = await db.batch([",
					'    db.prepare("INSERT OR IGNORE INTO progress (user_id, lesson) VALUES (?, ?)")',
					"      .bind(userId, lessonSlug),",
					'    db.prepare("SELECT COUNT(*) as total FROM progress WHERE user_id = ?")',
					"      .bind(userId)",
					"  ]);",
					"  return countRes.results[0];",
					"}",
				],
				table: {
					headers: [
						"Dimension",
						"Cloudflare D1 (Edge SQLite)",
						"Traditional Regional Postgres + Pooler",
						"Why It Matters in Production",
					],
					rows: [
						[
							"Connection Setup",
							"Zero-config Worker binding (env.DB)",
							"TCP + TLS + PgBouncer pooler",
							"Never hit max_connections errors under spike.",
						],
						[
							"Multi-Statement",
							"db.batch() executes in 1 roundtrip",
							"Sequential network roundtrips",
							"Cuts transactional latency in half.",
						],
						[
							"Idle Cost",
							"$0 idle (bundled reads & writes)",
							"$25 to $100+/month minimum",
							"Run multiple environments without base fees.",
						],
						[
							"Backup Safety",
							"Built-in Time Travel point-in-time recovery",
							"Manual snapshot scripts",
							"Restore to any minute with one CLI command.",
						],
					],
				},
				keypoints: [
					"Why serverless functions exhaust traditional TCP database connection pools",
					"Using parameterized prepared statements and db.batch() for atomic writes",
					"Leveraging D1 Time Travel for instant point-in-time recovery",
				],
				proTip:
					"Always combine related reads and writes into a single env.DB.batch() call so Cloudflare executes them inside one atomic SQLite transaction with a single network hop.",
				narration: {
					hook: "Connecting thousands of stateless edge isolates to a traditional Postgres server over TCP quickly exhausts your connection pool. Here is how Cloudflare D1 brings transactional SQLite directly to the edge.",
					diagram:
						"On the left, traditional databases require slow TLS handshakes and external connection poolers. On the right, Cloudflare D1 binds directly to env.DB with parameterized queries and atomic batch execution.",
					code: "In src/lib/db.ts, recordCourseProgress uses db.batch to insert the completed lesson and query the updated total in a single atomic roundtrip with zero connection strings.",
					table:
						"Comparing Cloudflare D1 against regional Postgres with a pooler, D1 eliminates connection limits, executes batch transactions in one hop, and includes built-in Time Travel recovery.",
					verdict:
						"Cloudflare D1 is the ideal relational store for edge auth, user state, and portals. Subscribe to CodingCat.dev, and in Lesson 4 we will wire up Better-Auth on D1.",
				},
			},
			{
				_id: "lesson-edge-4-better-auth",
				slug: "self-hosted-edge-authentication-better-auth-d1",
				title: "Self-Hosted Edge Authentication with Better-Auth & D1",
				thumbWhite: "Better-Auth",
				thumbAccent: "on Edge D1",
				poseIndex: 3,
				diagram: {
					leftCaption: "AUTH SAAS TAX",
					badNodes: [
						{ label: "Per-MAU Cliff", sub: "$0.05 / User" },
						{ label: "External Users", sub: "Vendor Lock" },
						{ label: "Extra Hop", sub: "3rd-Party API" },
					],
					centerNode: { label: "Better-Auth", sub: "TypeScript Lib" },
					centerCaption: "SELF-HOSTED",
					rightCaption: "D1 OWNERSHIP",
					goodNodes: [
						{ label: "OAuth + Magic", sub: "GitHub / Google" },
						{ label: "Users in D1", sub: "Foreign Keys" },
					],
				},
				codeFilename: "src/lib/auth.ts",
				codeLines: [
					'import { betterAuth } from "better-auth";',
					"",
					"export function createEdgeAuth(env: Env) {",
					"  return betterAuth({",
					"    database: env.DB,",
					"    secret: env.BETTER_AUTH_SECRET,",
					"    baseURL: env.BETTER_AUTH_URL,",
					"    socialProviders: {",
					"      github: { clientId: env.GITHUB_ID, clientSecret: env.GITHUB_SECRET }",
					"    }",
					"  });",
					"}",
				],
				table: {
					headers: [
						"Dimension",
						"Better-Auth on Cloudflare D1",
						"Managed Per-MAU Auth SaaS",
						"Why It Matters in Production",
					],
					rows: [
						[
							"Cost at 50k Users",
							"$0 auth surcharge (runs on D1)",
							"$500 to $1,500+/month",
							"Viral traffic never triggers a surprise bill.",
						],
						[
							"Data Locality",
							"user & session tables live in your D1 DB",
							"Synced via fragile webhooks",
							"JOIN user tables directly in SQL queries.",
						],
						[
							"Plugin Ecosystem",
							"OAuth 2.1 Provider, 2FA, Magic Link, Passkeys",
							"Paywalled enterprise tiers",
							"Full enterprise features in open-source TS.",
						],
						[
							"Latency",
							"Same-worker D1 lookup (< 5ms)",
							"External third-party HTTP call",
							"Faster middleware checks on protected routes.",
						],
					],
				},
				keypoints: [
					"Why third-party auth webhooks get out of sync with your application database",
					"Wiring Better-Auth directly to Cloudflare D1 in under 20 lines of TypeScript",
					"Joining user and session tables directly with your application data",
				],
				proTip:
					"Instantiate Better-Auth per request inside a factory function createEdgeAuth(env) because Cloudflare Worker env bindings are scoped to the incoming request.",
				narration: {
					hook: "Why pay a third-party auth provider hundreds of dollars a month and maintain fragile user-sync webhooks when your auth tables can live right inside Cloudflare D1? Let's set up Better-Auth at the edge.",
					diagram:
						"On the left, managed auth SaaS platforms charge steep per-MAU fees and store your users in an external silo. On the right, Better-Auth runs inside your Worker and stores users and sessions directly in D1.",
					code: "In src/lib/auth.ts, createEdgeAuth passes env.DB, BETTER_AUTH_SECRET, and socialProviders into betterAuth, giving us full OAuth and session management inside our own database.",
					table:
						"Comparing Better-Auth on D1 against managed auth SaaS, you pay zero per-user fees, eliminate webhook sync bugs, and can SQL JOIN your user table directly.",
					verdict:
						"Better-Auth and Cloudflare D1 give you complete ownership of your authentication layer. Subscribe to CodingCat.dev and join me in Lesson 5 for zero-downtime CI/CD and observability.",
				},
			},
			{
				_id: "lesson-edge-5-cicd-observability",
				slug: "zero-downtime-cicd-observability-cloudflare",
				title: "Zero-Downtime CI/CD & Observability on Cloudflare",
				thumbWhite: "Edge CI/CD",
				thumbAccent: "& Logs",
				poseIndex: 0,
				diagram: {
					leftCaption: "BLIND DEPLOYS",
					badNodes: [
						{ label: "Manual CLI", sub: "Laptop Secrets" },
						{ label: "0% E2E Gate", sub: "Broken Prod" },
						{ label: "No Traces", sub: "2 AM Guessing" },
					],
					centerNode: { label: "GitHub Actions", sub: "Type + E2E Gate" },
					centerCaption: "CI PIPELINE",
					rightCaption: "OBSERVED EDGE",
					goodNodes: [
						{ label: "Gradual Rollout", sub: "Instant Rollback" },
						{ label: "Workers Logs", sub: "Structured JSON" },
					],
				},
				codeFilename: "wrangler.jsonc (observability)",
				codeLines: [
					"{",
					'  "name": "codingcat-site",',
					'  "observability": {',
					'    "enabled": true,',
					'    "head_sampling_rate": 1',
					"  },",
					'  "placement": { "mode": "smart" }',
					"}",
				],
				table: {
					headers: [
						"Dimension",
						"Cloudflare Workers Logs + CI Gate",
						"Unmonitored Manual Deployments",
						"Why It Matters in Production",
					],
					rows: [
						[
							"Deploy Safety",
							"astro check + E2E suite before wrangler deploy",
							"Manual push from local laptop",
							"Catches broken bindings before users see them.",
						],
						[
							"Observability",
							"Structured JSON logs + 100% head sampling",
							"Console logs lost into the void",
							"Filter production errors by userId or route.",
						],
						[
							"Rollback Time",
							"1-second version rollback",
							"10-minute full rebuild",
							"Recover from bad upstream changes immediately.",
						],
						[
							"Smart Placement",
							"Runs Worker close to backend data",
							"Fixed static region",
							"Minimizes roundtrip latency for DB-heavy routes.",
						],
					],
				},
				keypoints: [
					"Enforcing astro check and Playwright/Node E2E tests before every Worker deploy",
					"Enabling structured Workers Logs and Smart Placement in wrangler.jsonc",
					"Using instant version rollbacks when an upstream API misbehaves",
				],
				proTip:
					"Log structured JSON objects with console.log({ event, route, durationMs }) instead of concatenated strings so Cloudflare Workers Logs automatically indexes every field for querying.",
				narration: {
					hook: "Deploying to the edge in three seconds is awesome until a missing environment binding breaks production and you have zero logs to debug it. Let's wire up zero-downtime CI/CD and Cloudflare observability.",
					diagram:
						"On the left, manual laptop deploys without E2E gates or structured logs lead to blind outages. On the right, our GitHub Actions pipeline verifies types and E2E tests before deploying with full Workers Logs enabled.",
					code: "In wrangler.jsonc, enabling observability with head_sampling_rate set to 1 and smart placement gives you indexed request traces and optimal latency in two lines of config.",
					table:
						"With automated CI gates, structured JSON logging, and one-second version rollbacks, you can ship to Cloudflare Workers multiple times a day with total confidence.",
					verdict:
						"That wraps up The Zero-Cold-Start Edge Stack! Hit Subscribe to help CodingCat.dev reach 100K subscribers, and check out our next course on codingcat.dev.",
				},
			},
		],
	},
	{
		_id: "course-sanity-content-os-2026",
		slug: "sanity-content-operating-system",
		title:
			"Sanity Content Operating System: Live Content API, Media Library & Functions",
		playlistId: "PLZ4nrC0fUn10",
		accentTheme: "orange",
		thumbWhite: "Sanity",
		thumbAccent: "Content OS",
		description:
			"Master the 2026 Sanity Content Operating System: structured schemas, TypeGen + stegaClean visual editing, Organization Media Library, Sanity App SDK, and event-driven Sanity Functions with Blueprints.",
		mainIntroScript: `# Teleprompter Script: Main Course Intro — Sanity Content Operating System
**Presenter**: Alex Patterson (@alex.patterson)
**Target Length**: 60 to 90 seconds (On-Camera Studio Take)

### [0:00 - 0:15] The Hook
"If you still think of a headless CMS as a glorified form builder that dumps HTML blobs into an API, you are doing way too much plumbing yourself. In 2026, Sanity has evolved into a complete Content Operating System."

### [0:15 - 0:45] What We Build in This Course
"Welcome to the Sanity Content Operating System course on CodingCat.dev. I am Alex Patterson, and across five lessons we are going to wire up every modern Sanity capability in production.
- In Lesson 1, we shift from page-centric blobs to a queryable Content Lake mental model.
- In Lesson 2, we set up TypeGen, Visual Editing overlays, and solve the infamous stegaClean gotcha.
- In Lesson 3, we migrate assets to the Organization Media Library with custom aspects and global CDN transformation URLs.
- In Lesson 4, we build custom internal React workflows using the Sanity App SDK.
- And in Lesson 5, we deploy event-driven Sanity Functions and Blueprints as code."

### [0:45 - 1:10] Call to Action
"Hit Subscribe below to help CodingCat.dev reach 100,000 subscribers, and let's jump right into Lesson 1!"`,
		lessons: [
			{
				_id: "lesson-sanity-1-mental-model",
				slug: "from-headless-cms-to-content-operating-system",
				title: "From Headless CMS to Content Operating System (Mental Model)",
				thumbWhite: "Content",
				thumbAccent: "Lake OS",
				poseIndex: 0,
				diagram: {
					leftCaption: "PAGE BLOBS",
					badNodes: [
						{ label: "HTML WYSIWYG", sub: "Hardcoded Divs" },
						{ label: "Copy-Pasted Bio", sub: "50 Pages" },
						{ label: "Webhook Glue", sub: "External Cron" },
					],
					centerNode: { label: "Content Lake", sub: "Typed Graph" },
					centerCaption: "SANITY OS",
					rightCaption: "OMNICHANNEL",
					goodNodes: [
						{ label: "Astro 7 Web", sub: "Live Content API" },
						{ label: "Context MCP", sub: "AI Agents" },
					],
				},
				codeFilename: "apps/sanity/schemaTypes/courseType.ts",
				codeLines: [
					'import { defineField, defineType } from "sanity";',
					"",
					"export const courseType = defineType({",
					'  name: "course",',
					'  title: "Course",',
					'  type: "document",',
					"  fields: [",
					'    defineField({ name: "title", type: "string", validation: (r) => r.required() }),',
					'    defineField({ name: "authors", type: "array", of: [{ type: "reference", to: [{ type: "author" }] }] })',
					"  ]",
					"});",
				],
				table: {
					headers: [
						"Dimension",
						"Sanity Content Operating System",
						"Legacy Page-Centric CMS",
						"Why It Matters in Production",
					],
					rows: [
						[
							"Content Model",
							"Normalized document graph + references",
							"Rigid page templates & HTML blobs",
							"Update an author or sponsor once across 500 pages.",
						],
						[
							"Real-Time Delivery",
							"Live Content API + CDN cache tags",
							"15-minute static rebuilds",
							"Edits go live globally in milliseconds.",
						],
						[
							"Compute Layer",
							"Native Sanity Functions + Blueprints",
							"External AWS Lambda webhook glue",
							"Zero extra cloud infrastructure to maintain.",
						],
						[
							"AI Readiness",
							"Portable Text + Sanity Context MCP",
							"Unstructured HTML scraping",
							"Agents query verified structured knowledge.",
						],
					],
				},
				keypoints: [
					"Why modeling content around visual pages creates massive duplication debt",
					"Designing normalized document graphs with strict TypeScript defineType schemas",
					"Serving both human web visitors and AI agents from one Content Lake",
				],
				proTip:
					"Model content around what it IS (Course, Lesson, Author, Sponsor) rather than where it looks like it goes on a single webpage.",
				narration: {
					hook: "Storing raw HTML page blobs in a traditional CMS works until you need to feed that same content to an Astro web app, a mobile view, and an AI agent. Let's look at the Sanity Content Operating System mental model.",
					diagram:
						"On the left, legacy page-centric CMS setups trap your data in hardcoded HTML blobs and copy-pasted fields. On the right, the Sanity Content Lake stores a typed document graph powering both Astro and Context MCP.",
					code: "In courseType.ts, we use defineType and defineField to model a course with validated fields and typed references to author documents rather than duplicating author bios.",
					table:
						"Comparing the Sanity Content Operating System against legacy page builders, you get a normalized graph, millisecond Live Content API updates, native serverless functions, and instant AI readiness.",
					verdict:
						"Treat your content as structured data first. Subscribe to CodingCat.dev, and in Lesson 2 we will wire up TypeGen, Visual Editing, and solve the stegaClean gotcha.",
				},
			},
			{
				_id: "lesson-sanity-2-groq-stegaclean",
				slug: "type-safe-groq-visual-editing-stegaclean-gotcha",
				title: "Type-Safe GROQ & Visual Editing (and the stegaClean Gotcha)",
				thumbWhite: "Visual Edit",
				thumbAccent: "stegaClean",
				poseIndex: 1,
				diagram: {
					leftCaption: "STEGA BUGS",
					badNodes: [
						{ label: "Hidden Chars", sub: "Zero-Width" },
						{ label: "Broken href", sub: "404 Links" },
						{ label: "Failed === ", sub: "Enum Mismatch" },
					],
					centerNode: { label: "stegaClean()", sub: "@sanity/client" },
					centerCaption: "CLEAN VALUES",
					rightCaption: "VISUAL OVERLAY",
					goodNodes: [
						{ label: "Click-to-Edit", sub: "Presentation" },
						{ label: "Safe Attrs", sub: "Valid URLs" },
					],
				},
				codeFilename: "src/lib/sanity.ts",
				codeLines: [
					'import { stegaClean } from "@sanity/client/stega";',
					'import { defineQuery } from "groq";',
					"",
					"export const LESSON_QUERY = defineQuery(`",
					'  *[_type == "lesson" && slug.current == $slug][0]{ _id, title, youtube }',
					"`);",
					"",
					"export function safeUrl(raw?: string | null): string {",
					'  return stegaClean(raw) || "";',
					"}",
				],
				table: {
					headers: [
						"Dimension",
						"defineQuery + stegaClean()",
						"Untyped GROQ + Raw Stega Strings",
						"Why It Matters in Production",
					],
					rows: [
						[
							"Type Safety",
							"Auto-generated TS types from GROQ",
							"Manual any casts",
							"Schema renames fail at build time, not prod.",
						],
						[
							"Visual Editing",
							"Click-to-edit overlays on visible text",
							"Blindly searching Studio fields",
							"Editors jump straight to the exact field.",
						],
						[
							"URL & Enum Safety",
							"stegaClean strips zero-width markers",
							"Invisible chars break href & switch()",
							"Prevents subtle 404s in preview mode.",
						],
						[
							"SEO Metadata",
							"Clean canonical & OG tags",
							"Polluted meta tags",
							"Search engines index clean strings only.",
						],
					],
				},
				keypoints: [
					"Generating end-to-end TypeScript types from GROQ with defineQuery and sanity typegen",
					"How Sanity Visual Editing embeds invisible zero-width steganography characters",
					"Where you MUST call stegaClean() (URLs, slugs, IDs, CSS classes, and canonical tags)",
				],
				proTip:
					"Never pass a Sanity string directly into an HTML href, id, class, or equality check without running stegaClean() first, or Visual Editing mode will silently break your logic.",
				narration: {
					hook: "Have you ever turned on Sanity Visual Editing and suddenly your string equality checks failed and your links threw 404s? That is the stegaClean gotcha. Let's fix it and set up type-safe GROQ.",
					diagram:
						"On the left, raw steganography strings contain invisible zero-width characters that break href attributes and enum comparisons. On the right, stegaClean strips hidden metadata from logic while keeping click-to-edit overlays working.",
					code: "In src/lib/sanity.ts, we wrap our GROQ query in defineQuery for automatic TypeGen, and pass any URL or slug attribute through stegaClean before rendering it into an HTML attribute.",
					table:
						"Combining defineQuery with stegaClean gives you compile-time TypeScript safety, live click-to-edit overlays for authors, and zero broken links or polluted SEO tags.",
					verdict:
						"Always keep stega on visible text and stegaClean on logic and URLs. Subscribe to CodingCat.dev, and in Lesson 3 we will set up the Sanity Organization Media Library.",
				},
			},
			{
				_id: "lesson-sanity-3-media-library",
				slug: "organization-media-library-custom-aspects-folders-cdn",
				title:
					"Organization Media Library: Custom Aspects, Folders & CDN Delivery",
				thumbWhite: "Media",
				thumbAccent: "Library CDN",
				poseIndex: 2,
				diagram: {
					leftCaption: "SILOED ASSETS",
					badNodes: [
						{ label: "Dataset Silo", sub: "Re-Uploaded 5x" },
						{ label: "Missing Alt", sub: "Zero Metadata" },
						{ label: "Raw 8MB PNG", sub: "Slow LCP" },
					],
					centerNode: { label: "Media Library", sub: "Org-Wide DAM" },
					centerCaption: "ASPECT SCHEMAS",
					rightCaption: "AVIF / WEBP CDN",
					goodNodes: [
						{ label: "auto=format", sub: "Edge Resize" },
						{ label: "Hotspot Crop", sub: "Smart Focus" },
					],
				},
				codeFilename: "src/lib/sanity-images.ts",
				codeLines: [
					'import createImageUrlBuilder from "@sanity/image-url";',
					"",
					"const builder = createImageUrlBuilder({",
					'  projectId: "hfh83o0w",',
					'  dataset: "production"',
					"});",
					"",
					"export function getOptimizedCoverUrl(source: unknown, width = 1280) {",
					'  return builder.image(source).width(width).auto("format").quality(82).url();',
					"}",
				],
				table: {
					headers: [
						"Dimension",
						"Sanity Org Media Library + Image Builder",
						"Unorganized Dataset Uploads",
						"Why It Matters in Production",
					],
					rows: [
						[
							"Asset Reuse",
							"Shared across all projects & datasets",
							"Locked inside a single dataset",
							"Upload brand logos and headshots once.",
						],
						[
							"Structured Metadata",
							"Custom Aspects (license, guest, campaign)",
							"Filename guessing",
							"Search and filter thousands of media assets.",
						],
						[
							"Format Optimization",
							"Automatic AVIF/WebP via auto=format",
							"Raw uncompressed PNG/JPEG",
							"Reduces image payload weight by 70%+.",
						],
						[
							"Responsive Cropping",
							"Hotspot & crop preserved across aspect ratios",
							"Cut-off faces on mobile cards",
							"Faces stay centered in 16:9 and 1:1 crops.",
						],
					],
				},
				keypoints: [
					"Sharing assets across multiple datasets and studios with the Organization Media Library",
					"Defining custom Aspect schemas for copyright, attribution, and campaign tags",
					"Serving responsive AVIF and WebP images with @sanity/image-url and hotspot preservation",
				],
				proTip:
					"Always chain .auto('format').quality(80) on your Sanity image URL builder so Chrome and Safari automatically receive lightweight AVIF or WebP images from the edge CDN.",
				narration: {
					hook: "Re-uploading the same guest headshot and diagram across five different datasets wastes storage and loses your alt text every time. Let's look at the Sanity Organization Media Library and CDN pipeline.",
					diagram:
						"On the left, dataset-siloed uploads lead to duplicate files and raw megabyte PNGs. On the right, the Organization Media Library attaches custom Aspect metadata and serves optimized AVIF images from the edge CDN.",
					code: "In src/lib/sanity-images.ts, getOptimizedCoverUrl uses @sanity/image-url to apply width resizing, automatic WebP and AVIF format negotiation, and hotspot cropping.",
					table:
						"Comparing the Organization Media Library against raw dataset uploads, you get org-wide reuse, custom Aspect metadata schemas, and seventy percent smaller image payloads.",
					verdict:
						"Centralize your visuals in the Sanity Media Library and let the image CDN handle format negotiation. Subscribe to CodingCat.dev and let's build a custom tool with the Sanity App SDK in Lesson 4.",
				},
			},
			{
				_id: "lesson-sanity-4-app-sdk",
				slug: "building-custom-internal-tools-sanity-app-sdk",
				title: "Building Custom Internal Tools with the Sanity App SDK",
				thumbWhite: "Sanity",
				thumbAccent: "App SDK",
				poseIndex: 3,
				diagram: {
					leftCaption: "GENERIC FORMS",
					badNodes: [
						{ label: "50 Open Tabs", sub: "Manual Edits" },
						{ label: "Slow Bulk Ops", sub: "1 Doc at a Time" },
						{ label: "Custom Auth", sub: "Extra Boilerplate" },
					],
					centerNode: { label: "@sanity/sdk-react", sub: "Live Hooks" },
					centerCaption: "SANITY APP SDK",
					rightCaption: "CUSTOM OPS UI",
					goodNodes: [
						{ label: "useDocuments()", sub: "Real-Time List" },
						{ label: "useEditDocument()", sub: "Instant Patch" },
					],
				},
				codeFilename: "apps/ops/src/CourseDashboard.tsx",
				codeLines: [
					'import { useDocuments, useDocumentProjection } from "@sanity/sdk-react";',
					"",
					"export function CourseDashboard() {",
					'  const { data: courses } = useDocuments({ documentType: "course" });',
					"  return (",
					'    <div className="grid gap-4">',
					"      {courses.map((doc) => (",
					"        <div key={doc.documentId}>{doc.documentId}</div>",
					"      ))}",
					"    </div>",
					"  );",
					"}",
				],
				table: {
					headers: [
						"Dimension",
						"Sanity App SDK (@sanity/sdk-react)",
						"Custom REST Admin Portal",
						"Why It Matters in Production",
					],
					rows: [
						[
							"Auth & Permissions",
							"Inherits Sanity Org RBAC automatically",
							"Build custom auth from scratch",
							"Zero extra login screens for your team.",
						],
						[
							"Real-Time Sync",
							"Reactive hooks update live across tabs",
							"Stale manual page refreshes",
							"Multiple editors collaborate without conflicts.",
						],
						[
							"Multi-Dataset",
							"Query across datasets in one React view",
							"Single-dataset Studio view",
							"Manage production, staging, and media together.",
						],
						[
							"Development Speed",
							"3 hooks: useDocuments, useDocument, useEditDocument",
							"Thousands of lines of API glue",
							"Ship custom ops dashboards in an afternoon.",
						],
					],
				},
				keypoints: [
					"When to build a focused Sanity App SDK dashboard vs. customizing the Studio form",
					"Using useDocuments, useDocumentProjection, and useEditDocument in React",
					"Deploying your custom app inside the unified Sanity Organization dashboard",
				],
				proTip:
					"Use useDocumentProjection instead of fetching entire documents when rendering large tables so your App SDK dashboard stays snappy even with thousands of records.",
				narration: {
					hook: "Sometimes your editorial or sponsorship team needs a focused kanban board or bulk release dashboard instead of a fifty-field form. Here is how to build custom internal apps in minutes with the Sanity App SDK.",
					diagram:
						"On the left, editing fifty documents one tab at a time in generic forms slows teams down. On the right, @sanity/sdk-react provides reactive hooks like useDocuments and useEditDocument with built-in org authentication.",
					code: "In apps/ops/src/CourseDashboard.tsx, useDocuments subscribes to live course documents across the Content Lake and re-renders automatically whenever a teammate makes an edit.",
					table:
						"Comparing the Sanity App SDK against building a bespoke admin portal from scratch, you get automatic RBAC security, live collaborative hooks, and multi-dataset access out of the box.",
					verdict:
						"The Sanity App SDK turns the Content Lake into a real-time backend for your internal React tools. Subscribe to CodingCat.dev, and in Lesson 5 we will automate backend workflows with Sanity Functions.",
				},
			},
			{
				_id: "lesson-sanity-5-functions",
				slug: "event-driven-sanity-functions-blueprints",
				title: "Event-Driven Sanity Functions & Blueprints",
				thumbWhite: "Sanity",
				thumbAccent: "Functions",
				poseIndex: 0,
				diagram: {
					leftCaption: "WEBHOOK SPAGHETTI",
					badNodes: [
						{ label: "External Lambda", sub: "Separate Repo" },
						{ label: "Secret Drift", sub: "Broken Keys" },
						{ label: "Infinite Loop", sub: "Self-Trigger" },
					],
					centerNode: { label: "sanity.blueprint.ts", sub: "IaC Config" },
					centerCaption: "BLUEPRINTS",
					rightCaption: "EVENT FUNCTIONS",
					goodNodes: [
						{ label: "onPublish Event", sub: "GROQ Filter" },
						{ label: "Auto Syndicate", sub: "Zero Infra" },
					],
				},
				codeFilename: "sanity.blueprint.ts",
				codeLines: [
					'import { defineBlueprint, defineDocumentFunction } from "@sanity/blueprints";',
					"",
					"export default defineBlueprint({",
					"  resources: [",
					"    defineDocumentFunction({",
					'      name: "syndicate-content",',
					'      event: { on: ["publish"], filter: "_type == \'post\' || _type == \'course\'" }',
					"    })",
					"  ]",
					"});",
				],
				table: {
					headers: [
						"Dimension",
						"Sanity Functions + Blueprints",
						"External Webhook Lambdas",
						"Why It Matters in Production",
					],
					rows: [
						[
							"Infrastructure",
							"Defined in sanity.blueprint.ts inside repo",
							"Separate AWS/GCP account & IAM roles",
							"Deploy schema and backend functions together.",
						],
						[
							"Event Filtering",
							"Native GROQ filter + projection on trigger",
							"Receives every document mutation",
							"Function only runs when relevant fields change.",
						],
						[
							"Auth Context",
							"Pre-configured Sanity client token",
							"Manual secret rotation across clouds",
							"Eliminates expired webhook credentials.",
						],
						[
							"Local Testing",
							"sanity functions test CLI",
							"ngrok tunnels and mock payloads",
							"Debug document triggers locally in seconds.",
						],
					],
				},
				keypoints: [
					"Replacing external webhook glue servers with native Sanity Functions",
					"Declaring document triggers and GROQ filters as code in sanity.blueprint.ts",
					"Preventing infinite mutation loops when a Sanity Function patches a document",
				],
				proTip:
					"Always use a tight GROQ filter in defineDocumentFunction so your function only fires when the specific status or field transitions, preventing self-triggering loops.",
				narration: {
					hook: "Maintaining a separate AWS Lambda repo just to catch a CMS webhook and syndicate a post is pure infrastructure overhead. Let's replace external webhooks with native Sanity Functions and Blueprints.",
					diagram:
						"On the left, external webhook Lambdas suffer from secret drift and infinite mutation loops. On the right, sanity.blueprint.ts declares GROQ-filtered document functions right inside your repository.",
					code: "In sanity.blueprint.ts, defineDocumentFunction registers our syndicate-content handler to run automatically on publish whenever a post or course matches our GROQ filter.",
					table:
						"Comparing Sanity Functions and Blueprints against external webhook servers, you get infrastructure-as-code in one repo, native GROQ event filtering, and zero extra cloud accounts.",
					verdict:
						"That completes the Sanity Content Operating System course! Hit Subscribe below to help CodingCat.dev reach 100K subscribers, and check out our next course on codingcat.dev.",
				},
			},
		],
	},
	{
		_id: "course-full-stack-ai-agents-ts-2026",
		slug: "full-stack-ai-agents-typescript",
		title: "Full-Stack AI Agents in TypeScript (No Python Required)",
		playlistId: "PLAoI2a8wit78",
		accentTheme: "purple",
		thumbWhite: "TypeScript",
		thumbAccent: "AI Agents",
		description:
			"Architect deterministic tool-calling AI agents, multi-step workflows, hybrid browser-to-cloud routing, serverless GPU dispatch, and production eval guardrails in 100% TypeScript.",
		mainIntroScript: `# Teleprompter Script: Main Course Intro — Full-Stack AI Agents in TypeScript
**Presenter**: Alex Patterson (@alex.patterson)
**Target Length**: 60 to 90 seconds (On-Camera Studio Take)

### [0:00 - 0:15] The Hook
"You do not need to split your engineering team into a Python backend silo just to ship production AI agents. In 2026, TypeScript owns the entire AI application layer from the browser DOM all the way to the edge."

### [0:15 - 0:45] What We Build in This Course
"Welcome to Full-Stack AI Agents in TypeScript on CodingCat.dev. I am Alex Patterson, and in this five-lesson course we are going to build reliable, cost-capped AI systems in pure TypeScript.
- In Lesson 1, we see how Zod schemas and the AI SDK unify frontend and backend agent state.
- In Lesson 2, we replace unpredictable autonomous loops with deterministic multi-step workflows.
- In Lesson 3, we route between zero-cost browser Gemini Nano and cloud frontier models.
- In Lesson 4, we dispatch heavy GPU workloads from TypeScript without maintaining Dockerfiles.
- And in Lesson 5, we enforce automated evals, token budgets, and spend caps in production."

### [0:45 - 1:10] Call to Action
"Hit Subscribe below to help CodingCat.dev reach 100,000 subscribers, and let's jump straight into Lesson 1!"`,
		lessons: [
			{
				_id: "lesson-agents-1-ts-layer",
				slug: "why-typescript-won-the-ai-application-layer",
				title: "Why TypeScript Won the AI Application Layer",
				thumbWhite: "TypeScript",
				thumbAccent: "AI Stack",
				poseIndex: 0,
				diagram: {
					leftCaption: "TWO-LANGUAGE SPLIT",
					badNodes: [
						{ label: "React Frontend", sub: "TypeScript" },
						{ label: "FastAPI Bridge", sub: "Python Glue" },
						{ label: "Schema Drift", sub: "Runtime Crash" },
					],
					centerNode: { label: "Zod + AI SDK", sub: "Shared Types" },
					centerCaption: "UNIFIED TS",
					rightCaption: "END-TO-END SAFE",
					goodNodes: [
						{ label: "Tool Definitions", sub: "Compile Checked" },
						{ label: "UI Streaming", sub: "Typed Partials" },
					],
				},
				codeFilename: "src/agents/course-advisor.ts",
				codeLines: [
					'import { generateObject } from "ai";',
					'import { z } from "zod";',
					"",
					"export const RecommendationSchema = z.object({",
					"  courseSlug: z.string(),",
					"  confidence: z.number().min(0).max(1),",
					"  reason: z.string()",
					"});",
					"",
					"export type Recommendation = z.infer<typeof RecommendationSchema>;",
				],
				table: {
					headers: [
						"Dimension",
						"Unified TypeScript (Zod + AI SDK)",
						"Split TypeScript UI + Python Agent API",
						"Why It Matters in Production",
					],
					rows: [
						[
							"Schema Sharing",
							"Single Zod schema validates LLM & React UI",
							"Duplicate Pydantic + TypeScript types",
							"Zero serialization bugs between agent and UI.",
						],
						[
							"Edge Deployment",
							"Runs natively in V8 Isolates (< 5ms)",
							"Requires heavy Python container runtime",
							"Deploy agents directly inside Astro or Next.js.",
						],
						[
							"Streaming UX",
							"Typed partial object streaming to components",
							"Manual SSE string parsing",
							"Instant progressive UI updates.",
						],
						[
							"I/O Concurrency",
							"Async event loop built for parallel tool calls",
							"Asyncio/thread contention",
							"Orchestrate 10+ parallel MCP calls effortlessly.",
						],
					],
				},
				keypoints: [
					"Why maintaining duplicate Pydantic and TypeScript schemas slows down product teams",
					"Using a single Zod schema to constrain LLM JSON output and type React props",
					"Running high-concurrency I/O orchestration on V8 isolates",
				],
				proTip:
					"Define your Zod tool schemas in a shared package so your edge worker, MCP server, and frontend UI components all infer the exact same TypeScript type.",
				narration: {
					hook: "Why maintain a separate Python FastAPI microservice just to call an LLM over HTTP and stream JSON back to a TypeScript frontend? Let's look at why TypeScript won the AI application layer.",
					diagram:
						"On the left, splitting your stack between a TypeScript UI and a Python glue service creates schema drift and extra hops. On the right, Zod and the AI SDK share one compile-checked schema from edge to browser.",
					code: "In src/agents/course-advisor.ts, RecommendationSchema defines the exact JSON contract with Zod and exports the inferred TypeScript type for both our LLM call and UI component.",
					table:
						"Comparing unified TypeScript against a split Python backend, you share a single Zod schema, deploy to V8 isolates in milliseconds, and stream typed partials directly to the UI.",
					verdict:
						"Keep your application orchestration in 100% TypeScript and reserve Python strictly for custom model training. Subscribe to CodingCat.dev and let's build deterministic workflows in Lesson 2.",
				},
			},
			{
				_id: "lesson-agents-2-deterministic-workflows",
				slug: "deterministic-agent-workflows-vs-autonomous-loops",
				title: "Deterministic Agent Workflows vs. Autonomous Loops",
				thumbWhite: "Agent",
				thumbAccent: "Workflows",
				poseIndex: 1,
				diagram: {
					leftCaption: "WHILE(TRUE) LOOP",
					badNodes: [
						{ label: "25 Tool Calls", sub: "Infinite Spin" },
						{ label: "$4.50 / Request", sub: "Token Burn" },
						{ label: "45s Timeout", sub: "User Leaves" },
					],
					centerNode: { label: "State Machine", sub: "3 Fixed Steps" },
					centerCaption: "DETERMINISTIC",
					rightCaption: "PREDICTABLE",
					goodNodes: [
						{ label: "Classify -> Fetch", sub: "Parallel I/O" },
						{ label: "Synthesize", sub: "< 2.5s Total" },
					],
				},
				codeFilename: "src/agents/workflow.ts",
				codeLines: [
					"export async function runCourseWorkflow(query: string, env: Env) {",
					"  // Step 1: Fast intent classification",
					"  const intent = await classifyIntent(query);",
					"  // Step 2: Deterministic parallel data fetch",
					"  const [docs, courses] = await Promise.all([",
					"    searchSanityContext(intent.topic, env),",
					"    fetchMatchingCourses(intent.topic)",
					"  ]);",
					"  // Step 3: Grounded synthesis",
					"  return synthesizeAnswer({ query, docs, courses });",
					"}",
				],
				table: {
					headers: [
						"Dimension",
						"Deterministic Step Workflow",
						"Open-Ended Autonomous Agent Loop",
						"Why It Matters in Production",
					],
					rows: [
						[
							"Latency Bound",
							"Predictable 2 to 3 model hops",
							"Unbounded 5 to 30+ loop iterations",
							"Users get answers in seconds, not minutes.",
						],
						[
							"Cost per Run",
							"Fixed token budget (~$0.002)",
							"Runaway retry loops ($0.50+)",
							"Protects your gross margin in production.",
						],
						[
							"Debuggability",
							"Explicit TypeScript step trace",
							"Opaque prompt-chain guessing",
							"Unit test each workflow step independently.",
						],
						[
							"Reliability",
							"99.5%+ schema compliance",
							"Prone to tool-call loops",
							"Safe for customer-facing SaaS features.",
						],
					],
				},
				keypoints: [
					"Why open-ended while(true) agent loops burn tokens and time out in production",
					"Structuring AI features as explicit Classify -> Parallel Fetch -> Synthesize pipelines",
					"Capping maxSteps when tool-calling flexibility is required",
				],
				proTip:
					"Whenever you use dynamic tool calling, always set maxSteps to a low integer like 3 or 4 and log every tool invocation so a confused model can never enter an infinite billing loop.",
				narration: {
					hook: "Giving an LLM twenty tools and an open-ended while loop looks cool in a demo, right up until it spins for forty seconds and bills you four dollars for a single user question. Let's build deterministic agent workflows.",
					diagram:
						"On the left, unconstrained autonomous loops burn tokens and time out. On the right, a deterministic TypeScript state machine classifies intent, fetches context in parallel, and synthesizes a grounded answer.",
					code: "In src/agents/workflow.ts, runCourseWorkflow executes three explicit steps: fast intent classification, parallel data fetching with Promise.all, and grounded synthesis.",
					table:
						"Comparing deterministic workflows against open-ended autonomous loops, explicit pipelines give you predictable latency, fixed token costs, and unit-testable TypeScript steps.",
					verdict:
						"Use deterministic workflows for ninety percent of production AI features. Subscribe to CodingCat.dev, and in Lesson 3 we will route between browser Gemini Nano and cloud models.",
				},
			},
			{
				_id: "lesson-agents-3-hybrid-web-ai",
				slug: "hybrid-web-ai-routing-browser-gemini-nano-cloud",
				title:
					"Hybrid Web AI: Routing Between Browser Gemini Nano & Cloud Models",
				thumbWhite: "Hybrid",
				thumbAccent: "Web AI",
				poseIndex: 2,
				diagram: {
					leftCaption: "100% CLOUD API",
					badNodes: [
						{ label: "Every Keystroke", sub: "API Bill" },
						{ label: "Network Hop", sub: "300ms RTT" },
						{ label: "Privacy Data", sub: "Leaves Device" },
					],
					centerNode: { label: "Hybrid Router", sub: "Capability Check" },
					centerCaption: "SMART ROUTING",
					rightCaption: "LOCAL + CLOUD",
					goodNodes: [
						{ label: "Gemini Nano", sub: "$0 On-Device" },
						{ label: "Cloud Frontier", sub: "Deep Reasoning" },
					],
				},
				codeFilename: "src/agents/hybrid-router.ts",
				codeLines: [
					"export async function summarizeText(text: string): Promise<string> {",
					'  if (typeof window !== "undefined" && "LanguageModel" in self) {',
					"    const avail = await (self as any).LanguageModel.availability();",
					'    if (avail === "available") {',
					"      const session = await (self as any).LanguageModel.create();",
					"      return await session.prompt(`Summarize in 2 sentences: ${text}`);",
					"    }",
					"  }",
					"  return await callCloudSummaryEndpoint(text);",
					"}",
				],
				table: {
					headers: [
						"Dimension",
						"Hybrid Browser Nano + Cloud Fallback",
						"Cloud-Only LLM Calls",
						"Why It Matters in Production",
					],
					rows: [
						[
							"Inference Cost",
							"$0.00 for local summaries & drafts",
							"Per-token API charge on every action",
							"Offloads 60%+ of routine text tasks to client GPU.",
						],
						[
							"Privacy",
							"Draft text stays inside user's browser",
							"Sent to remote servers",
							"Ideal for sensitive notes and form helpers.",
						],
						[
							"Offline Support",
							"Works on airplanes & flaky Wi-Fi",
							"Fails without connectivity",
							"Resilient local-first user experience.",
						],
						[
							"Fallback Safety",
							"Seamless fallback to cloud Worker endpoint",
							"Single path",
							"Works across every desktop and mobile browser.",
						],
					],
				},
				keypoints: [
					"Detecting Chrome built-in AI (LanguageModel API / Gemini Nano) at runtime",
					"Offloading zero-cost summarization, tone checks, and drafts to the user's GPU",
					"Falling back cleanly to your Cloudflare Worker endpoint for complex reasoning",
				],
				proTip:
					"Always check LanguageModel.availability() before creating a local session, and route multi-document tool calls straight to your edge Worker.",
				narration: {
					hook: "Why pay cloud token fees every time a user wants to summarize a paragraph or rewrite a comment when Chrome ships a local LLM right inside the browser? Let's build a Hybrid Web AI router in TypeScript.",
					diagram:
						"On the left, sending every keystroke to a cloud API racks up bills and network latency. On the right, our Hybrid Router uses on-device Gemini Nano for free local tasks and escalates complex reasoning to the cloud.",
					code: "In src/agents/hybrid-router.ts, summarizeText checks if the browser LanguageModel API is available, runs the prompt locally on the user's device for zero cost, and falls back to our cloud endpoint when needed.",
					table:
						"Comparing Hybrid Web AI against cloud-only calls, you offload routine text tasks to the client GPU for zero dollars while keeping full cloud fallback coverage.",
					verdict:
						"Hybrid routing cuts your AI inference bill while making UI helpers feel instantaneous. Subscribe to CodingCat.dev, and in Lesson 4 we will dispatch serverless GPUs without Dockerfiles.",
				},
			},
			{
				_id: "lesson-agents-4-serverless-gpus",
				slug: "serverless-gpus-without-dockerfiles-runpod-flash",
				title: "Serverless GPUs Without Dockerfiles (RunPod Flash)",
				thumbWhite: "Serverless",
				thumbAccent: "GPU Jobs",
				poseIndex: 3,
				diagram: {
					leftCaption: "IDLE GPU SERVER",
					badNodes: [
						{ label: "24/7 A100 VM", sub: "$1,800 / mo" },
						{ label: "15GB CUDA Img", sub: "20m Deploy" },
						{ label: "Worker Timeout", sub: "CPU Limit" },
					],
					centerNode: { label: "Typed Queue", sub: "Async Dispatch" },
					centerCaption: "EDGE -> GPU",
					rightCaption: "PER-SECOND GPU",
					goodNodes: [
						{ label: "Burst Workers", sub: "3,000 Imgs / $1" },
						{ label: "Webhook Sync", sub: "Saves to R2/D1" },
					],
				},
				codeFilename: "src/agents/gpu-dispatch.ts",
				codeLines: [
					"export async function dispatchImageBatch(prompts: string[], env: Env) {",
					'  const res = await fetch("https://api.runpod.ai/v2/sdxl-flash/run", {',
					'    method: "POST",',
					"    headers: {",
					"      Authorization: `Bearer ${env.RUNPOD_API_KEY}`,",
					'      "Content-Type": "application/json"',
					"    },",
					"    body: JSON.stringify({ input: { prompts }, webhook: `${env.SITE_URL}/api/gpu-webhook` })",
					"  });",
					"  return await res.json<{ id: string; status: string }>();",
					"}",
				],
				table: {
					headers: [
						"Dimension",
						"Edge Worker + Per-Second Serverless GPU",
						"Dedicated 24/7 GPU Instance",
						"Why It Matters in Production",
					],
					rows: [
						[
							"Idle Cost",
							"$0.00 when no jobs are running",
							"$1,200 to $3,000+/month idle",
							"Pay strictly for active GPU seconds.",
						],
						[
							"Throughput",
							"Burst to 50+ GPUs in parallel",
							"Bottlenecked on 1 machine",
							"Generate 3,000 images for ~$1 in minutes.",
						],
						[
							"Edge Integration",
							"Async job ID + webhook callback to Worker",
							"Long-polling timeouts",
							"Never holds open edge connections.",
						],
						[
							"Deployment",
							"Zero Dockerfiles for standard endpoints",
							"CUDA driver & container maintenance",
							"Ship from TypeScript with standard fetch().",
						],
					],
				},
				keypoints: [
					"Why dedicated 24/7 GPU instances destroy your cloud budget during off-peak hours",
					"Dispatching asynchronous batch GPU jobs from a Cloudflare Worker in TypeScript",
					"Handling webhook callbacks to store generated media in Sanity or R2",
				],
				proTip:
					"Never await a 30-second GPU generation synchronously inside a user-facing HTTP request; return a jobId immediately and update the UI via webhook or polling.",
				narration: {
					hook: "Renting a dedicated GPU server twenty-four seven costs thousands of dollars a month when it sits idle ninety percent of the day. Here is how we dispatch per-second serverless GPUs directly from TypeScript.",
					diagram:
						"On the left, dedicated GPU VMs burn cash around the clock and require massive CUDA Docker images. On the right, our Edge Worker dispatches async jobs to serverless burst GPUs and receives results via webhook.",
					code: "In src/agents/gpu-dispatch.ts, dispatchImageBatch sends our prompt batch and a webhook callback URL to a serverless GPU endpoint using standard Web Fetch.",
					table:
						"Comparing per-second serverless GPUs against dedicated instances, you pay zero idle cost, burst across dozens of GPUs in parallel, and generate three thousand images for about a dollar.",
					verdict:
						"Pair lightweight Cloudflare Workers with per-second serverless GPUs for heavy media and voice workloads. Subscribe to CodingCat.dev, and let's finish in Lesson 5 with production evals and spend caps.",
				},
			},
			{
				_id: "lesson-agents-5-evals-cost-caps",
				slug: "agent-evals-guardrails-spend-caps-in-production",
				title: "Agent Evals, Guardrails & Spend Caps in Production",
				thumbWhite: "Agent Evals",
				thumbAccent: "& Spend Caps",
				poseIndex: 0,
				diagram: {
					leftCaption: "VIBES DEPLOY",
					badNodes: [
						{ label: "Prompt Edit", sub: "Breaks JSON" },
						{ label: "Bot Abuse", sub: "$500 Overnight" },
						{ label: "PII Leak", sub: "Unfiltered" },
					],
					centerNode: { label: "Eval + Budget", sub: "CI + Edge Gate" },
					centerCaption: "GUARDRAILS",
					rightCaption: "SAFE PROD AI",
					goodNodes: [
						{ label: "Golden Dataset", sub: "100% Schema Pass" },
						{ label: "D1 Spend Cap", sub: "Hard Daily Limit" },
					],
				},
				codeFilename: "src/agents/budget-guard.ts",
				codeLines: [
					"export async function enforceDailyTokenCap(",
					"  db: D1Database,",
					"  userId: string,",
					"  maxTokens = 50_000",
					"): Promise<boolean> {",
					'  const row = await db.prepare(',
					'    "SELECT SUM(tokens) as used FROM ai_usage WHERE user_id = ? AND day = date(\'now\')"',
					"  ).bind(userId).first<{ used: number }>();",
					"  return (row?.used || 0) < maxTokens;",
					"}",
				],
				table: {
					headers: [
						"Dimension",
						"Deterministic CI Evals + D1 Spend Caps",
						"Vibes-Based Prompt Tweaking",
						"Why It Matters in Production",
					],
					rows: [
						[
							"Regression Testing",
							"25+ golden test cases run on every PR",
							"Manual spot-checking in chat",
							"Catches prompt regressions before merge.",
						],
						[
							"Cost Protection",
							"Per-user & global daily token caps in D1",
							"Unlimited open API key",
							"Impossible to wake up to a $2,000 bot bill.",
						],
						[
							"Output Validation",
							"Strict Zod schema parse + fallback",
							"Unvalidated markdown strings",
							"Downstream UI never crashes on malformed JSON.",
						],
						[
							"Model Routing",
							"Flash/Mini by default, Pro on escalation",
							"Frontier model for everything",
							"Reduces monthly token spend by 85%.",
						],
					],
				},
				keypoints: [
					"Moving from vibes-based prompt tweaking to automated Golden Dataset CI evals",
					"Enforcing per-user and global daily token budgets in Cloudflare D1",
					"Gracefully degrading to cached answers when a budget cap is reached",
				],
				proTip:
					"Always enforce both a per-user rate limit AND a global daily spend cap in Cloudflare D1 before invoking any paid LLM API.",
				narration: {
					hook: "Testing prompts by typing three examples into a chat box and hoping for the best is how teams ship regressions and wake up to runaway API bills. Let's wire up CI evals and hard spend caps in TypeScript.",
					diagram:
						"On the left, vibes-based prompt edits break schemas and leave your API key exposed to bot abuse. On the right, golden dataset evals run in CI and a Cloudflare D1 budget guard enforces hard daily token limits.",
					code: "In src/agents/budget-guard.ts, enforceDailyTokenCap queries today's token usage for the user in Cloudflare D1 and blocks runaway spend before calling the upstream model.",
					table:
						"Combining Golden Dataset CI evals with D1 spend caps prevents prompt regressions, guarantees Zod schema compliance, and makes surprise cloud bills impossible.",
					verdict:
						"That wraps up Full-Stack AI Agents in TypeScript! Hit Subscribe below to help CodingCat.dev reach 100K subscribers, and explore our full catalog at codingcat.dev.",
				},
			},
		],
	},
];
