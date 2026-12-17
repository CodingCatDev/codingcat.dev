import { env } from "cloudflare:workers";
import type { APIRoute } from "astro";
import {
	semanticSearchQuery,
	textSearchFallbackQuery,
} from "@/lib/sanity/queries";
import { resolveHref } from "@/lib/sanity/resolve-href";
import { formatDuration, youtubeId } from "@/lib/youtube";
import {
	CLAIRIC_MODEL_ID,
	type ClairicExtractedParameters,
	extractAgentDecision,
	extractIntentWithClairic,
} from "./chat";

export interface SearchMatchedTimestamp {
	title: string;
	startSeconds: number;
	timestamp: string;
	youtubeUrl?: string;
}

export interface SearchResultItem {
	id: string;
	type:
		| "post"
		| "podcast"
		| "course"
		| "lesson"
		| "transcript"
		| "youtube"
		| "author"
		| "guest"
		| "sponsor"
		| "newsletter"
		| string;
	title: string;
	slug: string;
	href: string;
	excerpt?: string;
	date?: string;
	score?: number;
	youtubeUrl?: string;
	youtubeId?: string;
	thumbnailUrl?: string;
	duration?: string;
	viewCount?: number;
	matchedTimestamp?: SearchMatchedTimestamp;
}

interface RawChapterItem {
	start?: number | null;
	timestamp?: string | null;
	title?: string | null;
}

export function findMatchedChapter(
	chapters: RawChapterItem[] | null | undefined,
	searchQuery: string,
	ytId?: string,
): SearchMatchedTimestamp | undefined {
	if (!Array.isArray(chapters) || chapters.length === 0) {
		return undefined;
	}
	const tokens = searchQuery
		.toLowerCase()
		.split(/\W+/)
		.filter((w) => w.length >= 3);

	let bestChapter: RawChapterItem | undefined;
	let bestScore = 0;

	for (const ch of chapters) {
		const title = typeof ch?.title === "string" ? ch.title.trim() : "";
		if (!title) {
			continue;
		}
		const lower = title.toLowerCase();
		let score = 0;
		for (const t of tokens) {
			if (lower.includes(t)) {
				score += 1;
			}
		}
		if (score > bestScore) {
			bestScore = score;
			bestChapter = ch;
		}
	}

	if (!bestChapter) {
		return undefined;
	}
	const title = String(bestChapter.title).trim();
	const startSeconds =
		typeof bestChapter.start === "number" &&
		Number.isFinite(bestChapter.start) &&
		bestChapter.start >= 0
			? Math.floor(bestChapter.start)
			: 0;
	const timestamp =
		(typeof bestChapter.timestamp === "string" &&
			bestChapter.timestamp.trim()) ||
		formatDuration(null, startSeconds) ||
		"0:00";
	const youtubeUrl = ytId
		? `https://www.youtube.com/watch?v=${ytId}&t=${startSeconds}s`
		: undefined;

	return {
		title,
		startSeconds,
		timestamp,
		...(youtubeUrl ? { youtubeUrl } : {}),
	};
}

export interface SearchResponse {
	query: string;
	type?: string;
	total: number;
	hits: SearchResultItem[];
	semantic: boolean;
	extraction?: ClairicExtractedParameters & { model: string };
}

export const GET: APIRoute = async ({ request, url, locals }) => {
	const query = url.searchParams.get("q")?.trim() ?? "";
	const filterType = url.searchParams.get("type")?.trim() || "all";

	if (!query || query.length < 2) {
		const emptyResponse: SearchResponse = {
			query,
			type: filterType,
			total: 0,
			hits: [],
			semantic: false,
		};
		return new Response(JSON.stringify(emptyResponse), {
			status: 200,
			headers: {
				"Content-Type": "application/json",
				"Cache-Control": "public, max-age=60, s-maxage=300",
			},
		});
	}

	const cfEnv = env as unknown as Record<string, unknown> | undefined;
	const { config: decisionConfig, extracted: decisionResult } =
		await extractAgentDecision(query, {
			cfEnv,
			request,
		});
	const extracted =
		decisionResult ?? (await extractIntentWithClairic(query, cfEnv?.AI));
	const activeExtractionModel =
		extracted?.model || decisionConfig.activeModel || CLAIRIC_MODEL_ID;
	const rawEffectiveType =
		filterType !== "all"
			? filterType
			: extracted?.contentType && extracted.contentType !== "all"
				? extracted.contentType
				: null;
	const effectiveType =
		rawEffectiveType === "transcript" ? "youtube" : rawEffectiveType;
	const effectiveSearchTerm = extracted?.searchQuery || query;

	const params = {
		searchTerm: effectiveSearchTerm,
		type: effectiveType,
	};

	let rawHits: any[] = [];
	let isSemantic = false;

	// 0. If decision model extracted a 'recent_content' or 'top_videos' intent, fetch directly
	if (extracted?.intent === "recent_content") {
		try {
			if (effectiveType === "youtube") {
				const recentYoutube = await locals.sanity.fetchPublished(
					`*[_type == "transcript" && (!defined(contentRef) || (contentRef->_type in ["post", "podcast", "course", "lesson"] && coalesce(contentRef->archived, false) != true && (contentRef->_type != "lesson" || count(*[_type == "course" && references(^.contentRef._ref) && coalesce(archived, false) == true]) == 0)))] | order(coalesce(publishedAt, _createdAt) desc)[0...20]{
						_id,
						_type,
						title,
						"slug": coalesce(contentRef->slug.current, youtubeId),
						"courseSlug": select(contentRef->_type == "lesson" => *[_type == "course" && coalesce(archived, false) != true && references(^.contentRef._ref)][0].slug.current, null),
						"parentType": contentRef->_type,
						"parentSlug": contentRef->slug.current,
						"excerpt": coalesce(summary, description),
						"youtube": youtubeUrl,
						youtubeId,
						duration,
						durationSeconds,
						chapters[]{ start, timestamp, title },
						"viewCount": statistics.viewCount,
						"date": coalesce(publishedAt, _createdAt)
					}`,
					{},
				);
				if (Array.isArray(recentYoutube) && recentYoutube.length > 0) {
					rawHits = recentYoutube;
					isSemantic = true;
				}
			} else {
				const recentTypes =
					effectiveType === "podcast"
						? ["podcast"]
						: effectiveType === "post"
							? ["post"]
							: effectiveType === "course"
								? ["course"]
								: effectiveType === "lesson"
									? ["lesson"]
									: effectiveType === "newsletter"
										? ["newsletter"]
										: effectiveType === "sponsor"
											? ["sponsor"]
											: ["course", "podcast", "post", "newsletter"];
				const recentResult = await locals.sanity.fetchPublished(
					`*[_type in $types && defined(slug.current) && coalesce(archived, false) != true && (_type != "lesson" || count(*[_type == "course" && references(^._id) && coalesce(archived, false) == true]) == 0)] | order(date desc, _createdAt desc)[0...20]{
						_id,
						_type,
						title,
						"slug": slug.current,
						"courseSlug": select(_type == "lesson" => *[_type == "course" && coalesce(archived, false) != true && references(^._id)][0].slug.current, null),
						"excerpt": coalesce(excerpt, transcript->summary),
						"youtube": coalesce(youtube, listenLinks.youtube, transcript->youtubeUrl),
						"youtubeId": transcript->youtubeId,
						"duration": transcript->duration,
						"durationSeconds": transcript->durationSeconds,
						"chapters": transcript->chapters[]{ start, timestamp, title },
						"viewCount": coalesce(statistics.youtube.viewCount, transcript->statistics.viewCount),
						date
					}`,
					{ types: recentTypes },
				);
				if (Array.isArray(recentResult) && recentResult.length > 0) {
					rawHits = recentResult;
					isSemantic = true;
				}
			}
		} catch {}
	} else if (extracted?.intent === "top_videos") {
		try {
			const topVideoResult = await locals.sanity.fetchPublished(
				`*[_type in ["podcast", "post", "course", "lesson", "transcript"] && (defined(slug.current) || _type == "transcript") && coalesce(archived, false) != true && (_type != "lesson" || count(*[_type == "course" && references(^._id) && coalesce(archived, false) == true]) == 0) && (defined(youtube) || defined(youtubeUrl)) && (_type != "transcript" || !defined(contentRef) || (contentRef->_type in ["post", "podcast", "course", "lesson"] && coalesce(contentRef->archived, false) != true && (contentRef->_type != "lesson" || count(*[_type == "course" && references(^.contentRef._ref) && coalesce(archived, false) == true]) == 0)))] | order(coalesce(statistics.viewCount, statistics.youtube.viewCount, transcript->statistics.viewCount, 0) desc, coalesce(date, publishedAt, _createdAt) desc)[0...20]{
					_id,
					_type,
					title,
					"slug": coalesce(slug.current, contentRef->slug.current, youtubeId),
					"courseSlug": select(
						_type == "lesson" => *[_type == "course" && coalesce(archived, false) != true && references(^._id)][0].slug.current,
						contentRef->_type == "lesson" => *[_type == "course" && coalesce(archived, false) != true && references(^.contentRef._ref)][0].slug.current,
						null
					),
					"parentType": contentRef->_type,
					"parentSlug": contentRef->slug.current,
					"excerpt": coalesce(excerpt, summary, description),
					"youtube": coalesce(youtubeUrl, youtube, listenLinks.youtube, transcript->youtubeUrl),
					"youtubeId": coalesce(youtubeId, transcript->youtubeId),
					"duration": coalesce(duration, transcript->duration),
					"durationSeconds": coalesce(durationSeconds, transcript->durationSeconds),
					"chapters": coalesce(chapters, transcript->chapters)[]{ start, timestamp, title },
					"viewCount": coalesce(statistics.viewCount, statistics.youtube.viewCount, transcript->statistics.viewCount),
					"date": coalesce(date, publishedAt, _createdAt)
				}`,
				{},
			);
			if (Array.isArray(topVideoResult) && topVideoResult.length > 0) {
				rawHits = topVideoResult;
				isSemantic = true;
			}
		} catch {}
	}

	// 1. Attempt Sanity native dataset embeddings semantic search
	if (rawHits.length === 0) {
		try {
			const result = await locals.sanity.fetchPublished(
				semanticSearchQuery,
				params,
			);
			if (Array.isArray(result)) {
				rawHits = result;
				isSemantic = true;
			}
		} catch (semanticError) {
			// Log debug info and fall back to token-matching GROQ search
			console.warn(
				"[Sanity Search] Semantic search unavailable or embeddings pending, falling back to text match:",
				semanticError instanceof Error ? semanticError.message : semanticError,
			);
		}
	}

	// 2. If semantic query errored or yielded empty, try the text-match query
	if (!isSemantic || rawHits.length === 0) {
		try {
			const fallbackResult = await locals.sanity.fetchPublished(
				textSearchFallbackQuery,
				params,
			);
			if (Array.isArray(fallbackResult) && fallbackResult.length > 0) {
				rawHits = fallbackResult;
			} else if (effectiveSearchTerm !== query) {
				const rawFallback = await locals.sanity.fetchPublished(
					textSearchFallbackQuery,
					{
						searchTerm: query,
						type: filterType === "all" ? null : filterType,
					},
				);
				if (Array.isArray(rawFallback)) {
					rawHits = rawFallback;
				}
			}
		} catch (fallbackError) {
			console.error("[Sanity Search] Search query failed:", fallbackError);
			return new Response(
				JSON.stringify({
					query,
					type: filterType,
					total: 0,
					hits: [],
					semantic: false,
					error: "Search failed to query content index",
				}),
				{
					status: 500,
					headers: { "Content-Type": "application/json" },
				},
			);
		}
	}

	// Format hits cleanly for clients and deduplicate parent + transcript pairs
	const mappedHits: SearchResultItem[] = rawHits
		.filter((item) => item && (item.slug || item.youtubeId || item.youtube))
		.map((item) => {
			const rawType = item._type || "post";
			const parentType =
				typeof item.parentType === "string" ? item.parentType : undefined;
			const slug = item.slug || item.parentSlug || item.youtubeId || "";
			const ytId =
				(typeof item.youtubeId === "string" && item.youtubeId) ||
				youtubeId(item.youtube);
			const youtubeUrl =
				item.youtube ||
				(ytId ? `https://www.youtube.com/watch?v=${ytId}` : undefined);
			const thumbnailUrl = ytId
				? `https://i.ytimg.com/vi/${ytId}/mqdefault.jpg`
				: undefined;
			const duration = formatDuration(
				item.duration,
				typeof item.durationSeconds === "number"
					? item.durationSeconds
					: undefined,
			);
			const matchedTimestamp = findMatchedChapter(
				item.chapters,
				effectiveSearchTerm,
				ytId,
			);
			const viewCount =
				typeof item.viewCount === "number" ? item.viewCount : undefined;

			const routeType =
				rawType === "transcript" && parentType ? parentType : rawType;
			const href =
				routeType === "lesson" && item.courseSlug && slug
					? `/course/${item.courseSlug}/lesson/${slug}`
					: routeType === "lesson"
						? "/courses"
						: routeType === "transcript"
							? youtubeUrl || "https://www.youtube.com/@CodingCatDev"
							: resolveHref(routeType, slug) ||
								(slug ? `/${routeType}/${slug}` : youtubeUrl || "/");

			const displayType = rawType === "transcript" ? "youtube" : rawType;

			return {
				id: item._id,
				type: displayType,
				title: item.title || item.name || "Untitled",
				slug,
				href,
				excerpt: item.excerpt || undefined,
				date: item.date || undefined,
				score: typeof item._score === "number" ? item._score : undefined,
				...(youtubeUrl ? { youtubeUrl } : {}),
				...(ytId ? { youtubeId: ytId } : {}),
				...(thumbnailUrl ? { thumbnailUrl } : {}),
				...(duration ? { duration } : {}),
				...(viewCount !== undefined ? { viewCount } : {}),
				...(matchedTimestamp ? { matchedTimestamp } : {}),
			};
		});

	const deduplicatedMap = new Map<string, SearchResultItem>();
	for (const hit of mappedHits) {
		const key = hit.href || hit.youtubeId || hit.id;
		const existing = deduplicatedMap.get(key);
		if (!existing) {
			deduplicatedMap.set(key, hit);
		} else {
			// Prefer the canonical CodingCat.dev document type over standalone "youtube" transcript if both match the same href, while merging YouTube metadata
			const preferIncoming =
				existing.type === "youtube" && hit.type !== "youtube";
			const merged: SearchResultItem = {
				...(preferIncoming ? hit : existing),
				youtubeUrl: hit.youtubeUrl || existing.youtubeUrl,
				youtubeId: hit.youtubeId || existing.youtubeId,
				thumbnailUrl: hit.thumbnailUrl || existing.thumbnailUrl,
				duration: hit.duration || existing.duration,
				viewCount: hit.viewCount ?? existing.viewCount,
				matchedTimestamp: hit.matchedTimestamp || existing.matchedTimestamp,
				excerpt:
					(preferIncoming ? hit.excerpt : existing.excerpt) ||
					hit.excerpt ||
					existing.excerpt,
			};
			deduplicatedMap.set(key, merged);
		}
	}
	const hits = Array.from(deduplicatedMap.values()).slice(0, 24);

	const response: SearchResponse = {
		query,
		type: filterType,
		total: hits.length,
		hits,
		semantic: isSemantic,
		...(extracted
			? {
					extraction: {
						...extracted,
						model: activeExtractionModel,
					},
				}
			: {}),
	};

	const extractionFallback =
		extracted?.geminiDecisionError || extracted?.clairicError || "";

	return new Response(JSON.stringify(response), {
		status: 200,
		headers: {
			"Content-Type": "application/json",
			"Cache-Control": url.searchParams.has("decisionProvider")
				? "no-store"
				: "public, max-age=60, s-maxage=300",
			"x-aj-decision-provider": decisionConfig.provider,
			"x-aj-extraction-model": activeExtractionModel,
			"x-aj-extraction-source": extracted?.source || "none",
			"x-aj-intent": extracted?.intent || "unknown",
			"x-aj-extraction-latency-ms": String(extracted?.latencyMs ?? 0),
			...(extractionFallback
				? { "x-aj-extraction-fallback": extractionFallback }
				: {}),
		},
	});
};
