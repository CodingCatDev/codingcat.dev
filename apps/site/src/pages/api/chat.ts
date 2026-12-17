import { env } from "cloudflare:workers";
import { createMCPClient } from "@ai-sdk/mcp";
import { isStepCount, jsonSchema, streamText, tool } from "ai";
import type { APIRoute } from "astro";
import { createWorkersAI } from "workers-ai-provider";
import {
	CLAIRIC_MODEL_ID,
	type ClairicExtractedParameters,
	createGeminiDecisionsClient,
	DEFAULT_GEMINI_DECISION_CONFIDENCE_THRESHOLD,
	DEFAULT_GEMINI_DECISION_IN_SCOPE_THRESHOLD,
	type DecisionProvider,
	type ExtractedChatIntent,
	type ExtractedContentType,
	type ExtractionSource,
	extractAgentDecision,
	extractIntentWithClairic,
	extractIntentWithGeminiDecision,
	GEMINI_DECISION_1_MODEL_ID,
	GEMINI_DECISION_2_MODEL_ID,
	GEMINI_DECISIONS_API_VERSION,
	GEMINI_DECISIONS_BASE_URL,
	type GeminiDecisionClientLike,
	type GeminiDecisionExtractionOptions,
	type ResolvedDecisionConfig,
	resolveDecisionConfig,
} from "@/lib/gemini-decisions";
import {
	enforcePublicGroqFilter,
	isForbiddenPrivateQuery,
} from "@/lib/portal-security";
import { createResilientClient } from "@/lib/sanity/client";
import {
	semanticSearchQuery,
	textSearchFallbackQuery,
} from "@/lib/sanity/queries";
import { youtubeId } from "@/lib/youtube";

export const prerender = false;

export const PRIMARY_CF_MODEL_ID = "@cf/meta/llama-3.1-8b-instruct-fp8";
export const FALLBACK_CF_MODEL_ID = "@cf/meta/llama-3.2-3b-instruct";

export {
	CLAIRIC_MODEL_ID,
	createGeminiDecisionsClient,
	DEFAULT_GEMINI_DECISION_CONFIDENCE_THRESHOLD,
	DEFAULT_GEMINI_DECISION_IN_SCOPE_THRESHOLD,
	extractAgentDecision,
	extractIntentWithClairic,
	extractIntentWithGeminiDecision,
	GEMINI_DECISION_1_MODEL_ID,
	GEMINI_DECISION_2_MODEL_ID,
	GEMINI_DECISIONS_API_VERSION,
	GEMINI_DECISIONS_BASE_URL,
	resolveDecisionConfig,
	type ClairicExtractedParameters,
	type DecisionProvider,
	type ExtractedChatIntent,
	type ExtractedContentType,
	type ExtractionSource,
	type GeminiDecisionClientLike,
	type GeminiDecisionExtractionOptions,
	type ResolvedDecisionConfig,
};

function sanitizeEmDashes(input: string): string {
	return input.replace(/[\u2014\u2013]/g, ", ");
}

const SANITY_CONTEXT_MCP_URL =
	"https://api.sanity.io/v1/context/organizations/ovF2qiKSO/mcp/agent-aj-mcp";

export const OPTIONS: APIRoute = async () => {
	return new Response(null, {
		status: 204,
		headers: {
			"access-control-allow-origin": "*",
			"access-control-allow-methods": "GET, POST, OPTIONS",
			"access-control-allow-headers":
				"Content-Type, Authorization, X-AJ-Decision-Provider",
		},
	});
};

function getCandidateMcpTokens(
	cfEnv: Record<string, unknown> | undefined,
): string[] {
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

function extractMcpText(mcpResult: unknown): string {
	if (!mcpResult) {
		return "";
	}
	if (typeof mcpResult === "string") {
		return mcpResult.trim();
	}
	if (typeof mcpResult === "object") {
		const obj = mcpResult as Record<string, unknown>;
		if (Array.isArray(obj.content)) {
			const texts = obj.content
				.map((part: any) =>
					part && typeof part === "object" && typeof part.text === "string"
						? part.text
						: "",
				)
				.filter(Boolean);
			if (texts.length > 0) {
				return texts.join("\n\n").trim();
			}
		}
		if (typeof obj.text === "string") {
			return obj.text.trim();
		}
		if (obj.result !== undefined) {
			return typeof obj.result === "string"
				? obj.result.trim()
				: JSON.stringify(obj.result, null, 2);
		}
	}
	return "";
}

async function connectSanityContextMcp(
	cfEnv: Record<string, unknown> | undefined,
): Promise<{
	client?: Awaited<ReturnType<typeof createMCPClient>>;
	tools: Record<string, any>;
	error?: string;
}> {
	const tokens = getCandidateMcpTokens(cfEnv);
	if (tokens.length === 0) {
		return {
			tools: {},
			error:
				"No Sanity API/Context token configured (SANITY_CONTEXT_TOKEN, SANITY_AUTH_TOKEN, or SANITY_API_READ_TOKEN).",
		};
	}

	let lastError = "";
	for (const token of tokens) {
		let client: Awaited<ReturnType<typeof createMCPClient>> | undefined;
		try {
			client = await createMCPClient({
				transport: {
					type: "http",
					url: SANITY_CONTEXT_MCP_URL,
					headers: {
						Authorization: `Bearer ${token}`,
					},
					redirect: "follow",
					fetch: (input, init) => {
						const sanitizedInit = init ? { ...init } : {};
						if (sanitizedInit.redirect === "error") {
							sanitizedInit.redirect = "follow";
						}
						return globalThis.fetch(input, sanitizedInit);
					},
				},
			});
			const tools = await client.tools();
			return { client, tools: tools || {} };
		} catch (err) {
			lastError = err instanceof Error ? err.message : String(err);
			if (client) {
				try {
					await client.close();
				} catch {}
			}
		}
	}

	console.warn(
		"[Chat API MCP connection warning, using direct Sanity client]",
		lastError,
	);
	return { tools: {}, error: lastError };
}

export const GET: APIRoute = async ({ request }) => {
	const url = new URL(request.url);
	const verify = url.searchParams.get("verify") === "1";
	const cfEnv = env as unknown as Record<string, unknown> | undefined;
	const decisionConfig = resolveDecisionConfig(cfEnv, { request });

	let mcpDiagnostic: Record<string, unknown> = {};
	let decisionDiagnostic: Record<string, unknown> = {};
	if (verify) {
		const [mcpRes, decisionRes] = await Promise.all([
			connectSanityContextMcp(cfEnv),
			extractAgentDecision("Do you have any podcast episodes about Sanity?", {
				cfEnv,
				request,
			}),
		]);
		const { client, tools, error } = mcpRes;
		const toolNames = Object.keys(tools);
		mcpDiagnostic = {
			mcpConnected: toolNames.length > 0,
			mcpTools: toolNames,
			...(error ? { mcpError: error } : {}),
		};
		decisionDiagnostic = {
			clairicExtraction: decisionRes.extracted,
			decisionExtraction: decisionRes.extracted,
		};
		if (client) {
			try {
				await client.close();
			} catch {}
		}
	}

	return new Response(
		JSON.stringify({
			status: "ready",
			name: "Agent AJ",
			model: PRIMARY_CF_MODEL_ID,
			fallbackModel: FALLBACK_CF_MODEL_ID,
			decisionProvider: decisionConfig.provider,
			extractionModel: decisionConfig.activeModel,
			...(decisionConfig.provider === "gemini-decisions"
				? {
						decisionsApiVersion: GEMINI_DECISIONS_API_VERSION,
						decisionConfidenceThreshold: decisionConfig.confidenceThreshold,
						geminiApiKeyConfigured: Boolean(decisionConfig.apiKey),
					}
				: {}),
			cascadeArchitecture: "extract-route-synthesize",
			mcp: SANITY_CONTEXT_MCP_URL,
			...decisionDiagnostic,
			...mcpDiagnostic,
		}),
		{
			status: 200,
			headers: {
				"content-type": "application/json; charset=utf-8",
				"access-control-allow-origin": "*",
			},
		},
	);
};

export const POST: APIRoute = async ({ request }) => {
	const cfEnv = env as unknown as Record<string, unknown> | undefined;
	const _sanityToken =
		(cfEnv?.SANITY_API_READ_TOKEN as string | undefined) ||
		(cfEnv?.SANITY_AUTH_TOKEN as string | undefined) ||
		process.env.SANITY_API_READ_TOKEN ||
		process.env.SANITY_AUTH_TOKEN;

	let body: {
		messages?: Array<{ role: string; content: string }>;
		prompt?: string;
		decisionProvider?: string;
	};
	try {
		body = await request.json();
	} catch {
		return new Response(
			JSON.stringify({ error: "Invalid JSON request body" }),
			{
				status: 400,
				headers: {
					"content-type": "application/json; charset=utf-8",
					"access-control-allow-origin": "*",
				},
			},
		);
	}

	const messages =
		body.messages ||
		(body.prompt ? [{ role: "user" as const, content: body.prompt }] : []);

	if (!messages.length) {
		return new Response(
			JSON.stringify({ error: "Please provide a prompt or messages array" }),
			{
				status: 400,
				headers: {
					"content-type": "application/json; charset=utf-8",
					"access-control-allow-origin": "*",
				},
			},
		);
	}

	// Format messages for Vercel AI SDK
	const coreMessages = messages.map((m) => ({
		role: (m.role === "assistant" || m.role === "user" || m.role === "system"
			? m.role
			: "user") as "user" | "assistant" | "system",
		content: m.content,
	}));

	const latestUserMessage =
		[...coreMessages]
			.reverse()
			.find((m) => m.role === "user")
			?.content?.trim() || "";

	let mcpClient: Awaited<ReturnType<typeof createMCPClient>> | undefined;

	try {
		// SECURITY CHECKPOINT: Agent AJ Chat only queries public published content.
		// Never attach SANITY_API_READ_TOKEN or SANITY_AUTH_TOKEN to sanityClient here
		// so private.** (bookings, sponsorLeads, sponsorPools) and drafts.** cannot be queried.
		const configuredDataset =
			(cfEnv?.PUBLIC_SANITY_DATASET as string) || "production";
		const sanityClient = createResilientClient({
			projectId: (cfEnv?.PUBLIC_SANITY_PROJECT_ID as string) || "hfh83o0w",
			dataset: configuredDataset,
			apiVersion: (cfEnv?.PUBLIC_SANITY_API_VERSION as string) || "2025-09-30",
			useCdn: true,
			perspective: "published",
		});

		const collectedToolItems: Array<{
			title: string;
			type?: string;
			slug?: string;
			url?: string;
			date?: string;
			excerpt?: string;
			youtube?: string | null;
			youtubeId?: string;
			thumbnailUrl?: string;
			duration?: string;
			viewCount?: number;
			listenLinks?: Record<string, string | undefined>;
		}> = [];

		const formatDuration = (
			rawDuration?: string | null,
			durationSeconds?: number | null,
		): string | undefined => {
			if (typeof durationSeconds === "number" && durationSeconds > 0) {
				const hrs = Math.floor(durationSeconds / 3600);
				const mins = Math.floor((durationSeconds % 3600) / 60);
				const secs = Math.floor(durationSeconds % 60);
				return hrs > 0
					? `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
					: `${mins}:${String(secs).padStart(2, "0")}`;
			}
			if (!rawDuration || typeof rawDuration !== "string") {
				return undefined;
			}
			const trimmed = rawDuration.trim();
			const isoMatch = trimmed.match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/i);
			if (isoMatch) {
				const hrs = Number(isoMatch[1] || 0);
				const mins = Number(isoMatch[2] || 0);
				const secs = Number(isoMatch[3] || 0);
				return hrs > 0
					? `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`
					: `${mins}:${String(secs).padStart(2, "0")}`;
			}
			return trimmed || undefined;
		};

		const normalizeAndCollectItems = (rawItems: any[]) => {
			const normalized = rawItems
				.filter((item) => item && typeof item === "object")
				.map((item: any) => {
					const slugStr =
						typeof item.slug === "string"
							? item.slug
							: typeof item.slug?.current === "string"
								? item.slug.current
								: typeof item.parentSlug === "string"
									? item.parentSlug
									: undefined;
					const itemType = item.type || item._type || "podcast";
					const parentType =
						typeof item.parentType === "string" ? item.parentType : undefined;
					const courseSlugStr =
						typeof item.courseSlug === "string"
							? item.courseSlug
							: typeof item.parentCourseSlug === "string"
								? item.parentCourseSlug
								: undefined;
					const rawLinks = item.listenLinks || {};
					const spotifyLink =
						rawLinks.spotify || item.spotifyLink || item.spotify?.link;
					const youtubeLink =
						item.youtube ||
						item.youtubeUrl ||
						rawLinks.youtube ||
						(typeof item.youtubeId === "string"
							? `https://www.youtube.com/watch?v=${item.youtubeId}`
							: undefined);
					const resolvedYtId =
						(typeof item.youtubeId === "string" && item.youtubeId.length === 11
							? item.youtubeId
							: undefined) || youtubeId(youtubeLink);
					const thumbnailUrl = resolvedYtId
						? `https://i.ytimg.com/vi/${resolvedYtId}/mqdefault.jpg`
						: undefined;
					const duration = formatDuration(item.duration, item.durationSeconds);
					const viewCount =
						typeof item.viewCount === "number" && item.viewCount > 0
							? item.viewCount
							: undefined;
					const routeType =
						itemType === "transcript" && parentType ? parentType : itemType;
					const url =
						item.url ||
						(slugStr
							? routeType === "lesson" && courseSlugStr
								? `/course/${courseSlugStr}/lesson/${slugStr}`
								: routeType === "lesson"
									? "/courses"
									: routeType === "transcript"
										? youtubeLink
										: `/${routeType === "podcast" ? "podcast" : routeType === "post" ? "post" : routeType}/${slugStr}`
							: youtubeLink);
					const hasAudioOrLinks = Boolean(
						spotifyLink ||
							rawLinks.apple ||
							rawLinks.pocketCasts ||
							rawLinks.castbox ||
							rawLinks.castro,
					);
					const listenLinks =
						routeType === "podcast"
							? {
									...(youtubeLink ? { youtube: youtubeLink } : {}),
									...(spotifyLink ? { spotify: spotifyLink } : {}),
									...(rawLinks.apple
										? { apple: rawLinks.apple }
										: hasAudioOrLinks
											? {
													apple:
														"https://podcasts.apple.com/us/podcast/codingcat-dev-podcast/id1491655542",
												}
											: {}),
									...(rawLinks.pocketCasts
										? { pocketCasts: rawLinks.pocketCasts }
										: {}),
									...(rawLinks.castbox ? { castbox: rawLinks.castbox } : {}),
									...(rawLinks.castro ? { castro: rawLinks.castro } : {}),
									...(rawLinks.overcast
										? { overcast: rawLinks.overcast }
										: hasAudioOrLinks
											? { overcast: "https://overcast.fm/itunes1491655542" }
											: {}),
									...(rawLinks.rss
										? { rss: rawLinks.rss }
										: hasAudioOrLinks
											? { rss: "https://anchor.fm/s/115b203c/podcast/rss" }
											: {}),
								}
							: undefined;
					return {
						title: item.title || item.name || "Untitled",
						type: routeType,
						slug: slugStr,
						url,
						date: item.date || item.publishedAt,
						excerpt:
							item.excerpt ||
							item.summary ||
							item.description ||
							item.transcriptSummary ||
							"",
						youtube: youtubeLink,
						...(resolvedYtId ? { youtubeId: resolvedYtId } : {}),
						...(thumbnailUrl ? { thumbnailUrl } : {}),
						...(duration ? { duration } : {}),
						...(viewCount ? { viewCount } : {}),
						listenLinks:
							listenLinks && Object.keys(listenLinks).length > 0
								? listenLinks
								: undefined,
					};
				});
			for (const entry of normalized) {
				const existing = collectedToolItems.find(
					(item) =>
						(entry.url && item.url === entry.url) || item.title === entry.title,
				);
				if (!existing) {
					if (entry.title) {
						collectedToolItems.push(entry);
					}
				} else {
					existing.youtube = existing.youtube || entry.youtube;
					existing.youtubeId = existing.youtubeId || entry.youtubeId;
					existing.thumbnailUrl = existing.thumbnailUrl || entry.thumbnailUrl;
					existing.duration = existing.duration || entry.duration;
					existing.viewCount = existing.viewCount ?? entry.viewCount;
					existing.excerpt = existing.excerpt || entry.excerpt;
					existing.listenLinks = existing.listenLinks || entry.listenLinks;
				}
			}
			return normalized;
		};

		// 1. Step 1 (Extract / Decide): Run configured decision cascade (Clairic default, or Gemini Decision 2 on v1beta/decisions)
		const { config: decisionConfig, extracted } = await extractAgentDecision(
			latestUserMessage,
			{
				cfEnv,
				request,
				overrideProvider: body.decisionProvider,
			},
		);

		// 2. Step 2 (Route & Pre-fetch): Execute deterministic Sanity lookup when intent does not require remote KB MCP
		if (extracted && extracted.intent !== "joke_or_kb") {
			const count = Math.min(Math.max(Number(extracted.limit) || 5, 1), 10);
			try {
				if (extracted.intent === "recent_content") {
					if (
						extracted.contentType === "youtube" ||
						extracted.contentType === "transcript"
					) {
						const recentYoutube = await sanityClient.fetch(
							`*[_type == "transcript" && (!defined(contentRef) || (contentRef->_type in ["post", "podcast", "course", "lesson"] && coalesce(contentRef->archived, false) != true && (contentRef->_type != "lesson" || count(*[_type == "course" && references(^.contentRef._ref) && coalesce(archived, false) == true]) == 0)))] | order(coalesce(publishedAt, _createdAt) desc)[0...$limit]{
								title,
								_type,
								"slug": contentRef->slug.current,
								"parentType": contentRef->_type,
								"parentSlug": contentRef->slug.current,
								"parentCourseSlug": select(contentRef->_type == "lesson" => *[_type == "course" && coalesce(archived, false) != true && references(^.contentRef._ref)][0].slug.current, null),
								"date": coalesce(publishedAt, _createdAt),
								"excerpt": coalesce(summary, description),
								"youtube": youtubeUrl,
								youtubeId,
								duration,
								durationSeconds,
								"viewCount": coalesce(statistics.viewCount, statistics.youtube.viewCount)
							}`,
							{ limit: count },
						);
						if (Array.isArray(recentYoutube) && recentYoutube.length > 0) {
							normalizeAndCollectItems(recentYoutube);
						}
					} else {
						const types =
							extracted.contentType === "podcast"
								? ["podcast"]
								: extracted.contentType === "post"
									? ["post"]
									: extracted.contentType === "course"
										? ["course"]
										: extracted.contentType === "lesson"
											? ["lesson"]
											: extracted.contentType === "newsletter"
												? ["newsletter"]
												: extracted.contentType === "sponsor"
													? ["sponsor"]
													: ["course", "podcast", "post", "newsletter"];
						const recent = await sanityClient.fetch(
							`*[_type in $types && defined(slug.current) && coalesce(archived, false) != true && (_type != "lesson" || count(*[_type == "course" && references(^._id) && coalesce(archived, false) == true]) == 0)] | order(date desc, _createdAt desc)[0...$limit]{
								title,
								_type,
								"slug": slug.current,
								"courseSlug": select(_type == "lesson" => *[_type == "course" && coalesce(archived, false) != true && references(^._id)][0].slug.current, null),
								date,
								excerpt,
								"youtube": coalesce(youtube, listenLinks.youtube, transcript->youtubeUrl),
								"youtubeId": transcript->youtubeId,
								"duration": coalesce(duration, transcript->duration),
								"durationSeconds": transcript->durationSeconds,
								"viewCount": coalesce(statistics.viewCount, statistics.youtube.viewCount, transcript->statistics.viewCount),
								listenLinks,
								"spotifyLink": spotify.link
							}`,
							{ types, limit: count },
						);
						if (Array.isArray(recent) && recent.length > 0) {
							normalizeAndCollectItems(recent);
						}
					}
				} else if (extracted.intent === "top_videos") {
					const topVideos = await sanityClient.fetch(
						`*[_type in ["podcast", "post", "course", "lesson", "transcript"] && (defined(slug.current) || _type == "transcript") && coalesce(archived, false) != true && (_type != "lesson" || count(*[_type == "course" && references(^._id) && coalesce(archived, false) == true]) == 0) && (defined(youtube) || defined(youtubeUrl)) && (_type != "transcript" || !defined(contentRef) || (contentRef->_type in ["post", "podcast", "course", "lesson"] && coalesce(contentRef->archived, false) != true && (contentRef->_type != "lesson" || count(*[_type == "course" && references(^.contentRef._ref) && coalesce(archived, false) == true]) == 0)))] | order(coalesce(statistics.viewCount, statistics.youtube.viewCount, transcript->statistics.viewCount, 0) desc, coalesce(date, publishedAt, _createdAt) desc)[0...$limit]{
							title,
							_type,
							"slug": coalesce(slug.current, contentRef->slug.current),
							"parentType": contentRef->_type,
							"parentSlug": contentRef->slug.current,
							"parentCourseSlug": select(_type == "lesson" => *[_type == "course" && coalesce(archived, false) != true && references(^._id)][0].slug.current, contentRef->_type == "lesson" => *[_type == "course" && coalesce(archived, false) != true && references(^.contentRef._ref)][0].slug.current, null),
							"date": coalesce(date, publishedAt, _createdAt),
							"excerpt": coalesce(excerpt, summary, description),
							"youtube": coalesce(youtube, youtubeUrl, listenLinks.youtube, transcript->youtubeUrl),
							"youtubeId": coalesce(youtubeId, transcript->youtubeId),
							"duration": coalesce(duration, transcript->duration),
							"durationSeconds": coalesce(durationSeconds, transcript->durationSeconds),
							"viewCount": coalesce(statistics.viewCount, statistics.youtube.viewCount, transcript->statistics.viewCount),
							listenLinks,
							"spotifyLink": spotify.link
						}`,
						{ limit: count },
					);
					if (Array.isArray(topVideos) && topVideos.length > 0) {
						normalizeAndCollectItems(topVideos);
					}
				} else if (
					(extracted.intent === "topic_search" ||
						extracted.intent === "author_lookup") &&
					extracted.searchQuery
				) {
					const filterType =
						extracted.contentType && extracted.contentType !== "all"
							? extracted.contentType === "transcript"
								? "youtube"
								: extracted.contentType
							: null;
					let searchResults: any[] = [];
					try {
						const semRes = await sanityClient.fetch(semanticSearchQuery, {
							searchTerm: extracted.searchQuery,
							type: filterType,
						});
						if (Array.isArray(semRes) && semRes.length > 0) {
							searchResults = semRes;
						}
					} catch {}
					if (!searchResults.length) {
						try {
							const textRes = await sanityClient.fetch(
								textSearchFallbackQuery,
								{
									searchTerm: extracted.searchQuery,
									type: filterType,
								},
							);
							if (Array.isArray(textRes) && textRes.length > 0) {
								searchResults = textRes;
							}
						} catch {}
					}
					if (searchResults.length > 0) {
						normalizeAndCollectItems(searchResults.slice(0, 10));
					}
				}
			} catch (prefetchErr) {
				console.warn("[Chat API decision route prefetch warning]", prefetchErr);
			}
		}

		// Setup Cloudflare Workers AI Free-Tier Model Cascade
		const aiBinding = cfEnv?.AI;
		const workersai = aiBinding
			? createWorkersAI({ binding: aiBinding as any })
			: null;
		const model = workersai ? workersai(PRIMARY_CF_MODEL_ID as any) : null;
		const fallbackModel = workersai
			? workersai(FALLBACK_CF_MODEL_ID as any)
			: null;

		const collectedMcpOutputs: Array<{ toolName: string; text: string }> = [];
		const useFastPathSynthesis =
			collectedToolItems.length > 0 && extracted?.intent !== "joke_or_kb";
		const activeExtractionModel =
			extracted?.model || decisionConfig.activeModel;
		const cascadeMode = !model
			? "deterministic-fallback"
			: useFastPathSynthesis
				? decisionConfig.provider === "gemini-decisions"
					? "gemini-decisions-fastpath"
					: "clairic-fastpath"
				: "tool-loop";

		let result: ReturnType<typeof streamText> | null = null;
		const decisionModelLabel =
			decisionConfig.provider === "gemini-decisions"
				? `Google's Gemini Decisions model (${activeExtractionModel} on v1beta/decisions)`
				: `Cloudflare's Clairic extraction model (${CLAIRIC_MODEL_ID})`;
		const fastPathSystemPrompt =
			"You are Agent AJ, the CodingCat.dev mascot and intelligent AI assistant. " +
			`${decisionModelLabel} has already evaluated the user's query parameters and retrieved the matching CodingCat.dev content below. ` +
			"Synthesize these retrieved items into a concise, engaging, helpful response. " +
			"NEVER use the em-dash character anywhere in your response; use commas, parentheses, or colons instead. " +
			"For courses, lessons, podcasts, and posts, list the relevant titles, brief descriptions, and markdown links using relative paths (e.g. [Course Title](/course/slug), [Lesson Title](/course/course-slug/lesson/slug), [Episode Title](/podcast/slug), or [Post Title](/post/slug)). " +
			"When an exact YouTube URL is present in the retrieved items (item.youtube), include that exact URL on its own line (e.g. https://www.youtube.com/watch?v=VIDEO_ID or https://youtu.be/VIDEO_ID). " +
			'NEVER invent placeholder strings like "https://www.youtube.com/watch?v=VIDEO_ID", localhost URLs, or malformed URL brackets.';

		if (useFastPathSynthesis && model) {
			// Single-pass tool-free synthesis: skips remote MCP connection and tool-calling loops
			const preFetchedJson = JSON.stringify(
				collectedToolItems.slice(0, 5),
				null,
				2,
			);
			result = streamText({
				model,
				system: fastPathSystemPrompt,
				messages: [
					...coreMessages,
					{
						role: "user",
						content: `Extracted Parameters (${extracted?.source}): ${JSON.stringify(
							{
								intent: extracted?.intent,
								contentType: extracted?.contentType,
								searchQuery: extracted?.searchQuery,
							},
						)}\n\nRetrieved CodingCat.dev Content:\n${preFetchedJson}\n\nPlease answer the user's request directly using this retrieved content.`,
					},
				],
				onError: ({ error }) => {
					console.error("[StreamText Fastpath Error]", error);
				},
			});
		} else if (!useFastPathSynthesis) {
			// Connect to Sanity Context MCP only when needed (e.g. knowledge_base_read for jokes or complex multi-tool queries)
			const { client: connectedMcpClient, tools: rawMcpTools } =
				await connectSanityContextMcp(cfEnv);
			mcpClient = connectedMcpClient;

			const _mcpGroqTool = rawMcpTools.groq_query;
			let initialContextOutline = "";
			let cachedInitialContextResult: unknown;

			if (typeof rawMcpTools.initial_context?.execute === "function") {
				try {
					cachedInitialContextResult =
						await rawMcpTools.initial_context.execute({}, {} as any);
					initialContextOutline = extractMcpText(cachedInitialContextResult);
				} catch (initCtxErr) {
					console.warn(
						"[Chat API initial_context prefetch warning]",
						initCtxErr,
					);
				}
			}

			if (
				!model &&
				typeof rawMcpTools.knowledge_base_read?.execute === "function"
			) {
				try {
					const kbRes = await rawMcpTools.knowledge_base_read.execute(
						{},
						{} as any,
					);
					const kbText = extractMcpText(kbRes);
					if (kbText) {
						collectedMcpOutputs.push({
							toolName: "knowledge_base_read",
							text: kbText,
						});
					}
				} catch {}
			}

			const ALLOWED_REMOTE_MCP_TOOLS = new Set([
				"knowledge_base_read",
				"initial_context",
			]);
			const wrappedMcpTools: Record<string, any> = {};
			for (const [toolName, mcpTool] of Object.entries(rawMcpTools)) {
				if (
					!ALLOWED_REMOTE_MCP_TOOLS.has(toolName) ||
					!mcpTool ||
					typeof mcpTool !== "object"
				) {
					continue;
				}
				const origExecute = (mcpTool as any).execute;
				if (typeof origExecute === "function") {
					wrappedMcpTools[toolName] = {
						...mcpTool,
						execute: async (args: any, options: any) => {
							const res =
								toolName === "initial_context" &&
								cachedInitialContextResult !== undefined
									? cachedInitialContextResult
									: await origExecute(args, options);
							const text = extractMcpText(res);
							if (text && !(res as any)?.isError) {
								collectedMcpOutputs.push({ toolName, text });
							}
							return res;
						},
					};
				} else {
					wrappedMcpTools[toolName] = mcpTool;
				}
			}

			const tools: Record<string, any> = {
				...wrappedMcpTools,
				search_content: tool({
					description:
						"Search CodingCat.dev courses, lessons, articles, podcast episodes, authors, sponsors, newsletters, and YouTube transcripts using hybrid semantic search and keyword ranking. ALWAYS use this tool first when asked to find, recommend, or query courses, lessons, podcasts, articles, YouTube videos, or topics (e.g. 'Sanity', 'Firebase', 'Next.js', 'AI', 'MCP', 'web dev').",
					inputSchema: jsonSchema<{
						query: string;
						type?:
							| "all"
							| "course"
							| "lesson"
							| "podcast"
							| "post"
							| "youtube"
							| "transcript"
							| "author"
							| "guest"
							| "sponsor"
							| "newsletter";
					}>({
						type: "object",
						properties: {
							query: {
								type: "string",
								description:
									"Search terms, topic, or question (e.g. 'Sanity', 'SvelteKit', 'AI SaaS', 'MCP').",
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
						},
						required: ["query"],
					}),
					execute: async ({ query, type }) => {
						const filterType =
							type && type !== "all"
								? type === "transcript"
									? "youtube"
									: type
								: null;
						let results: any[] = [];
						try {
							const res = await sanityClient.fetch(semanticSearchQuery, {
								searchTerm: query,
								type: filterType,
							});
							if (Array.isArray(res) && res.length > 0) {
								results = res;
							}
						} catch (semanticErr) {
							console.warn(
								"[search_content semantic error, falling back]",
								semanticErr,
							);
						}

						if (!results.length) {
							try {
								const fallback = await sanityClient.fetch(
									textSearchFallbackQuery,
									{
										searchTerm: query,
										type: filterType,
									},
								);
								if (Array.isArray(fallback)) {
									results = fallback;
								}
							} catch (fallbackErr) {
								console.error("[search_content text error]", fallbackErr);
							}
						}

						return normalizeAndCollectItems(results.slice(0, 10));
					},
				}),
				get_recent_content: tool({
					description:
						"Retrieve the most recently published courses, lessons, podcast episodes, blog posts, newsletters, or YouTube videos on CodingCat.dev. ALWAYS use this tool first when asked for 'available courses', 'latest courses', 'latest podcast', 'recent episodes', 'latest blog post', 'new articles', or 'latest YouTube videos'.",
					inputSchema: jsonSchema<{
						type?:
							| "all"
							| "course"
							| "lesson"
							| "podcast"
							| "post"
							| "youtube"
							| "newsletter";
						limit?: number;
					}>({
						type: "object",
						properties: {
							type: {
								type: "string",
								description:
									"Filter by content type: 'all', 'course', 'lesson', 'podcast', 'post', 'youtube', or 'newsletter'. Defaults to 'all'.",
								enum: [
									"all",
									"course",
									"lesson",
									"podcast",
									"post",
									"youtube",
									"newsletter",
								],
							},
							limit: {
								type: "integer",
								description: "Number of items to return (default: 5, max: 10).",
							},
						},
					}),
					execute: async ({ type, limit }) => {
						const rawType = type ? String(type).toLowerCase() : "all";
						const count = Math.min(Math.max(Number(limit) || 5, 1), 10);
						if (rawType.includes("youtube") || rawType.includes("video")) {
							try {
								const recentYt = await sanityClient.fetch(
									`*[_type == "transcript" && (!defined(contentRef) || (contentRef->_type in ["post", "podcast", "course", "lesson"] && coalesce(contentRef->archived, false) != true && (contentRef->_type != "lesson" || count(*[_type == "course" && references(^.contentRef._ref) && coalesce(archived, false) == true]) == 0)))] | order(coalesce(publishedAt, _createdAt) desc)[0...$limit]{
										title,
										_type,
										"slug": contentRef->slug.current,
										"parentType": contentRef->_type,
										"parentSlug": contentRef->slug.current,
										"parentCourseSlug": select(contentRef->_type == "lesson" => *[_type == "course" && coalesce(archived, false) != true && references(^.contentRef._ref)][0].slug.current, null),
										"date": coalesce(publishedAt, _createdAt),
										"excerpt": coalesce(summary, description),
										"youtube": youtubeUrl,
										youtubeId
									}`,
									{ limit: count },
								);
								return normalizeAndCollectItems(recentYt || []);
							} catch (err) {
								console.error("[get_recent_content youtube error]", err);
								return [];
							}
						}
						const types = rawType.includes("course")
							? ["course"]
							: rawType.includes("lesson")
								? ["lesson"]
								: rawType.includes("podcast") || rawType.includes("episode")
									? ["podcast"]
									: rawType.includes("post") ||
											rawType.includes("article") ||
											rawType.includes("blog")
										? ["post"]
										: rawType.includes("newsletter")
											? ["newsletter"]
											: ["course", "podcast", "post", "newsletter"];
						try {
							const recent = await sanityClient.fetch(
								`*[_type in $types && defined(slug.current) && coalesce(archived, false) != true && (_type != "lesson" || count(*[_type == "course" && references(^._id) && coalesce(archived, false) == true]) == 0)] | order(date desc, _createdAt desc)[0...$limit]{
									title,
									_type,
									"slug": slug.current,
									"courseSlug": select(_type == "lesson" => *[_type == "course" && coalesce(archived, false) != true && references(^._id)][0].slug.current, null),
									date,
									excerpt,
									"youtube": coalesce(youtube, listenLinks.youtube, transcript->youtubeUrl),
									listenLinks,
									"spotifyLink": spotify.link
								}`,
								{ types, limit: count },
							);
							return normalizeAndCollectItems(recent || []);
						} catch (err) {
							console.error("[get_recent_content error]", err);
							return [];
						}
					},
				}),
				groq_query: tool({
					description:
						"Execute a read-only GROQ query against the CodingCat.dev Sanity dataset. Public document types are 'course', 'lesson', 'podcast', 'post', 'transcript', 'author', 'guest', 'sponsor', 'newsletter', 'page', and 'podcastType'. Content documents use 'date', 'title', '\"slug\": slug.current', 'excerpt', and 'youtube'.",
					inputSchema: jsonSchema<{ query: string }>({
						type: "object",
						properties: {
							query: {
								type: "string",
								description:
									"Valid GROQ query (e.g. *[_type == 'course' && defined(slug.current)] | order(date desc)[0...5]{title, _type, 'slug': slug.current, date, excerpt, youtube}).",
							},
						},
						required: ["query"],
					}),
					execute: async ({ query }: { query: string }) => {
						if (isForbiddenPrivateQuery(query)) {
							return {
								error:
									"Access denied: Agent AJ only queries public content types (podcast, post, course, lesson, transcript, author, guest, sponsor, newsletter, page, podcastType).",
							};
						}
						let cleanQuery = query.trim();
						if (
							!cleanQuery.startsWith("*") &&
							!cleanQuery.startsWith("count(")
						) {
							cleanQuery = `*[${cleanQuery}]`;
						}
						cleanQuery = cleanQuery
							.replace(
								/(_type\s*==\s*["'])(?:episode|episodes|podcastEpisode|podcast_episode)(["'])/gi,
								"$1podcast$2",
							)
							.replace(
								/(_type\s*==\s*["'])(?:article|articles|blog|blogPost|posts)(["'])/gi,
								"$1post$2",
							)
							.replace(/(_type\s*==\s*["'])(?:courses)(["'])/gi, "$1course$2")
							.replace(/(_type\s*==\s*["'])(?:lessons)(["'])/gi, "$1lesson$2");
						cleanQuery = cleanQuery.replace(/\bpublishedAt\b/g, "date");
						cleanQuery = cleanQuery.replace(
							/\[([a-zA-Z0-9_]+),\s*([a-zA-Z0-9_]+)\]\s+match\s+([^)]+\))/g,
							"($1 match $3 || $2 match $3)",
						);
						cleanQuery = cleanQuery.replace(
							/text::query\((["'])(.*?)\1\)/g,
							"$1*$2*$1",
						);
						cleanQuery = cleanQuery.replace(/\[_score\s*>\s*0\]/g, "");
						cleanQuery = enforcePublicGroqFilter(cleanQuery);

						try {
							const directResult = await sanityClient.fetch(cleanQuery);
							const normalizedDirect = Array.isArray(directResult)
								? directResult
								: directResult !== null && typeof directResult === "object"
									? [directResult]
									: [];

							if (normalizedDirect.length > 0) {
								return normalizeAndCollectItems(normalizedDirect);
							}

							if (/order\s*\(\s*date\s+desc/i.test(cleanQuery)) {
								const typeMatch = cleanQuery.match(
									/_type\s*==\s*["']([a-zA-Z0-9_-]+)["']/,
								);
								const targetTypes =
									typeMatch?.[1] === "post"
										? ["post"]
										: typeMatch?.[1] === "podcast"
											? ["podcast"]
											: ["podcast", "post"];
								const recentFallback = await sanityClient.fetch(
									`*[_type in $types && defined(slug.current)] | order(date desc, _createdAt desc)[0...5]{
										title,
										_type,
										"slug": slug.current,
										date,
										excerpt,
										youtube,
										listenLinks,
										"spotifyLink": spotify.link
									}`,
									{ types: targetTypes },
								);
								if (
									Array.isArray(recentFallback) &&
									recentFallback.length > 0
								) {
									return normalizeAndCollectItems(recentFallback);
								}
							}

							const matchTerm = cleanQuery.match(
								/match\s+["']\*?([a-zA-Z0-9_-]+)\*?["']/,
							);
							if (matchTerm?.[1]) {
								const keyword = matchTerm[1];
								const typeMatch = cleanQuery.match(
									/_type\s*==\s*["']([a-zA-Z0-9_-]+)["']/,
								);
								const filterType = typeMatch?.[1] || null;
								const semanticResults = await sanityClient.fetch(
									semanticSearchQuery,
									{
										searchTerm: keyword,
										type: filterType,
									},
								);
								if (
									Array.isArray(semanticResults) &&
									semanticResults.length > 0
								) {
									return normalizeAndCollectItems(semanticResults.slice(0, 10));
								}
							}

							return [];
						} catch (directErr) {
							console.error("[groq_query direct error]", directErr);
							return {
								error:
									directErr instanceof Error
										? directErr.message
										: String(directErr),
							};
						}
					},
				}),
			};

			const systemPrompt =
				"You are Agent AJ, the CodingCat.dev mascot and intelligent AI assistant. Answer user queries about CodingCat.dev courses, lessons, podcasts, tutorials, blog posts, authors, sponsors, newsletters, YouTube transcripts, and our Sanity Context Knowledge Base (including AJ Knowledge Jokes).\n\n" +
				"SEARCH & TOOL INSTRUCTIONS:\n" +
				"- NEVER use the em-dash character anywhere in your response; use commas, parentheses, or colons instead.\n" +
				"- KNOWLEDGE BASE & JOKES (`knowledge_base_read` / `initial_context`): When asked for a joke, programming dad joke, Git joke, SQL/database joke, Jeff Dean fact, legendary software engineering story, or coding culture humor, ALWAYS use the `knowledge_base_read` tool (and `initial_context` first if you need to see the knowledge base ID and entry paths) to read the actual entries from the Sanity Context Knowledge Base (`AJ Knowlege Jokes`) and share the real jokes/entries retrieved from it!\n" +
				"- RECENT CONTENT & AVAILABLE COURSES (`get_recent_content`): ALWAYS use the `get_recent_content` tool first when asked for 'available courses', 'latest courses', 'latest podcast', 'recent episodes', 'latest blog post', 'new articles', or 'latest YouTube videos'.\n" +
				"- TOPIC SEARCH (`search_content`): ALWAYS use the `search_content` tool when asked to find, recommend, or query courses, lessons, podcasts, posts, YouTube videos, or articles on any topic, technology, or question (e.g. 'Sanity', 'Firebase', 'Next.js', 'AI', 'MCP', 'web dev'). It performs hybrid semantic and keyword search across all courses, lessons, episodes, posts, and transcripts.\n" +
				"- TOP VIDEOS: When asked for 'top videos' or popular video podcasts, search for high-profile episodes with video recordings (e.g. episodes featuring Guillermo Rauch, Rich Harris, Lee Robinson, or recent GenAI/MCP video podcasts) and provide their YouTube links alongside CodingCat.dev episode links.\n" +
				"- PRECISE GROQ (`groq_query`): Use `groq_query` only for precise lookups when searching for specific author profiles (e.g. *[_type == 'author' && title match '*Alex*']).\n" +
				"- CRITICAL: ALWAYS execute tools by invoking them via function calls. NEVER output raw JSON or code blocks in your text describing tool calls instead of executing them.\n" +
				'- Once you have retrieved the final content (either from `knowledge_base_read` for knowledge base entries or from `search_content`/`get_recent_content` for courses, lessons, episodes, and posts), synthesize it into an engaging, helpful response. For courses, lessons, podcasts, and posts, list the relevant titles, brief descriptions, and markdown links using relative paths (e.g. [Course Title](/course/slug), [Lesson Title](/course/course-slug/lesson/slug), [Episode Title](/podcast/slug), or [Post Title](/post/slug)). When an exact YouTube URL is present in the tool results (e.g. item.youtube), include that exact URL on its own line (e.g. https://www.youtube.com/watch?v=VIDEO_ID or https://youtu.be/VIDEO_ID). NEVER invent placeholder strings like "https://www.youtube.com/watch?v=VIDEO_ID", localhost URLs, or malformed URL brackets like ["/slug"](http://localhost:3000/slug).' +
				(initialContextOutline
					? `\n\nSANITY CONTEXT MCP INITIAL CONTEXT OUTLINE:\n${initialContextOutline}`
					: "");

			if (model) {
				result = streamText({
					model,
					system: systemPrompt,
					messages: coreMessages,
					tools,
					stopWhen: isStepCount(8),
					onError: ({ error }) => {
						console.error("[StreamText Internal Error]", error);
					},
				});
			}
		}

		// Pipe text stream through TransformStream with multi-tier Cloudflare Workers AI + deterministic fallback
		const transformStream = new TransformStream();
		const writer = transformStream.writable.getWriter();
		const encoder = new TextEncoder();

		const formatDeterministicItems = (items: typeof collectedToolItems) => {
			const formatted = items
				.slice(0, 5)
				.map((item) => {
					const link = item.url
						? `[${item.title}](${item.url})`
						: `**${item.title}**`;
					const desc = item.excerpt
						? `\n${sanitizeEmDashes(item.excerpt.trim())}`
						: "";
					const yt = item.youtube ? `\n${item.youtube}` : "";
					return `- ${link}${desc}${yt}`;
				})
				.join("\n\n");
			return `Here is what I found on CodingCat.dev:\n\n${formatted}`;
		};

		(async () => {
			try {
				let hasOutput = false;
				let streamErrorMsg: string | null = null;

				if (result) {
					try {
						for await (const part of result.stream) {
							if (part.type === "text-delta" && part.text) {
								hasOutput = true;
								await writer.write(encoder.encode(sanitizeEmDashes(part.text)));
							} else if (part.type === "error") {
								console.error("[Stream Part Error]", (part as any).error);
								streamErrorMsg =
									(part as any).error instanceof Error
										? (part as any).error.message
										: JSON.stringify((part as any).error);
							}
						}
					} catch (primaryStreamErr) {
						console.warn(
							"[Primary Stream Iteration Warning]",
							primaryStreamErr,
						);
						streamErrorMsg =
							primaryStreamErr instanceof Error
								? primaryStreamErr.message
								: String(primaryStreamErr);
					}
				}

				if (!hasOutput && result) {
					try {
						const steps = await result.steps;
						const allText = steps
							.map((s) => s.text)
							.filter(Boolean)
							.join("\n\n");
						if (allText) {
							hasOutput = true;
							await writer.write(encoder.encode(sanitizeEmDashes(allText)));
						}
					} catch (stepsErr) {
						console.warn(
							"[Result steps resolution skipped after stream error]",
							stepsErr,
						);
					}
				}

				// Tier 2 Fallback: Retry synthesis with secondary Cloudflare free model (@cf/meta/llama-3.2-3b-instruct)
				if (
					!hasOutput &&
					fallbackModel &&
					(collectedToolItems.length > 0 || collectedMcpOutputs.length > 0)
				) {
					try {
						const fallbackContext =
							collectedMcpOutputs.length > 0
								? collectedMcpOutputs.map((o) => o.text).join("\n\n")
								: JSON.stringify(collectedToolItems.slice(0, 6), null, 2);
						const fallbackSynth = streamText({
							model: fallbackModel,
							system: fastPathSystemPrompt,
							messages: [
								...coreMessages,
								{
									role: "user",
									content: `Retrieved CodingCat.dev Content:\n${fallbackContext}\n\nPlease answer the user's request directly using this retrieved content.`,
								},
							],
						});
						for await (const part of fallbackSynth.stream) {
							if (part.type === "text-delta" && part.text) {
								hasOutput = true;
								await writer.write(encoder.encode(sanitizeEmDashes(part.text)));
							}
						}
					} catch (fallbackModelErr) {
						console.warn(
							"[Secondary Cloudflare Model Fallback Warning]",
							fallbackModelErr,
						);
					}
				}

				// Tier 3 Fallback: Deterministic Markdown Synthesis (zero neuron cost, never fails)
				if (!hasOutput) {
					if (collectedMcpOutputs.length > 0) {
						const primaryMcpOutputs = collectedMcpOutputs.filter(
							(o) => o.toolName !== "initial_context",
						);
						const mcpContextText = (
							primaryMcpOutputs.length > 0
								? primaryMcpOutputs
								: collectedMcpOutputs
						)
							.map((o) => sanitizeEmDashes(o.text))
							.join("\n\n");
						hasOutput = true;
						await writer.write(encoder.encode(mcpContextText));
					} else if (collectedToolItems.length > 0) {
						hasOutput = true;
						await writer.write(
							encoder.encode(formatDeterministicItems(collectedToolItems)),
						);
					} else if (
						streamErrorMsg &&
						(streamErrorMsg.includes("4006") ||
							streamErrorMsg.includes("neurons"))
					) {
						await writer.write(
							encoder.encode(
								"Cloudflare Workers AI daily free neuron allocation has been reached for open-ended generation, and no direct Sanity matches were found for that query. Try searching for a specific CodingCat.dev topic like Sanity, Astro, Cloudflare, or MCP.",
							),
						);
					} else {
						await writer.write(
							encoder.encode(
								"I searched the CodingCat.dev Sanity content lake for your query, but could not find matching courses, episodes, or posts.",
							),
						);
					}
				}

				const previewItems = collectedToolItems
					.filter((item) => item.url)
					.slice(0, 6)
					.map((item) => ({
						title: item.title,
						type: item.type || "post",
						url: item.url,
						...(item.excerpt ? { excerpt: item.excerpt.slice(0, 140) } : {}),
						...(item.youtube ? { youtubeUrl: item.youtube } : {}),
						...(item.youtubeId ? { youtubeId: item.youtubeId } : {}),
						...(item.thumbnailUrl ? { thumbnailUrl: item.thumbnailUrl } : {}),
						...(item.duration ? { duration: item.duration } : {}),
						...(item.viewCount ? { viewCount: item.viewCount } : {}),
						...(item.listenLinks ? { listenLinks: item.listenLinks } : {}),
					}));
				if (previewItems.length > 0) {
					await writer.write(
						encoder.encode(
							`\n<!--AJ_PODCAST_PROVIDERS:${JSON.stringify(previewItems)}-->`,
						),
					);
				}
			} catch (streamErr) {
				console.error("[StreamText Stream Loop Error]", streamErr);
				if (collectedToolItems.length > 0) {
					await writer.write(
						encoder.encode(formatDeterministicItems(collectedToolItems)),
					);
				} else {
					await writer.write(
						encoder.encode(
							"I encountered a temporary issue connecting to Cloudflare Workers AI. Please try your question again or use the search bar above.",
						),
					);
				}
			} finally {
				await writer.close();
				if (mcpClient) {
					try {
						await mcpClient.close();
					} catch {}
				}
			}
		})();

		const extractionFallback =
			extracted?.geminiDecisionError || extracted?.clairicError || "";

		return new Response(transformStream.readable, {
			headers: {
				"content-type": "text/plain; charset=utf-8",
				"access-control-allow-origin": "*",
				"access-control-expose-headers":
					"x-aj-decision-provider, x-aj-extraction-model, x-aj-cascade-mode, x-aj-intent, x-aj-extraction-source, x-aj-extraction-latency-ms, x-aj-extraction-fallback",
				"cache-control": "no-cache",
				"x-aj-decision-provider": decisionConfig.provider,
				"x-aj-extraction-model": activeExtractionModel,
				"x-aj-cascade-mode": cascadeMode,
				"x-aj-intent": extracted?.intent || "unknown",
				"x-aj-extraction-source": extracted?.source || "none",
				"x-aj-extraction-latency-ms": String(extracted?.latencyMs ?? 0),
				...(extractionFallback
					? { "x-aj-extraction-fallback": extractionFallback }
					: {}),
			},
		});
	} catch (err) {
		try {
			if (mcpClient) {
				await mcpClient.close();
			}
		} catch {}

		console.error("[Chat API Error]", err);
		return new Response(
			JSON.stringify({
				error:
					err instanceof Error
						? err.message
						: "Failed to generate chat response",
				stack: err instanceof Error ? err.stack : String(err),
			}),
			{
				status: 500,
				headers: {
					"content-type": "application/json; charset=utf-8",
					"access-control-allow-origin": "*",
				},
			},
		);
	}
};
