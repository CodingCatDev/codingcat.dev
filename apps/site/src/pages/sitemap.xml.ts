import type { APIRoute } from "astro";
import { classifyFirebaseArchiveSlug } from "@/lib/firebase-archive-redirects";
import { sitemapQuery } from "@/lib/sanity/queries";
import {
	EXCLUDED_PAGE_SLUGS,
	isCourseIndexable,
	isLessonIndexable,
	isProfileIndexable,
	MIN_PAGE_BODY_CHARS,
	MIN_TOPIC_MATCHES,
} from "@/lib/seo-indexability";
import { itemMatchesTopic, type SanityTagItem, TOPICS } from "@/lib/topics";
import { escapeXml } from "@/lib/xml";

interface SitemapLessonEntry {
	slug?: string | null;
	title?: string | null;
	excerpt?: string | null;
	tags?: SanityTagItem[] | null;
	hasVideo?: boolean;
	bodyCharCount?: number | null;
}

interface SitemapEntry {
	_type: string;
	_updatedAt?: string | null;
	slug?: string | null;
	title?: string | null;
	excerpt?: string | null;
	tags?: SanityTagItem[] | null;
	bodyCharCount?: number | null;
	refCount?: number | null;
	archived?: boolean | null;
	hasVideo?: boolean;
	lessonEntries?: Array<SitemapLessonEntry | null> | null;
	lessonSlugs?: Array<string | null> | null;
}

interface SitemapUrl {
	loc: string;
	lastmod?: string;
	changefreq: string;
	priority: string;
}

function maxIsoDate(
	dates: Array<string | null | undefined>,
): string | undefined {
	let maxMs = 0;
	for (const d of dates) {
		if (!d) {
			continue;
		}
		const ms = Date.parse(d);
		if (!Number.isNaN(ms) && ms > maxMs) {
			maxMs = ms;
		}
	}
	return maxMs > 0 ? new Date(maxMs).toISOString() : undefined;
}

/**
 * Hand-built rather than via @astrojs/sitemap: every content URL here is
 * resolved at runtime from Sanity, filtered by canonical indexability rules.
 */
export const GET: APIRoute = async ({ locals }) => {
	const content = ((await locals.sanity.fetchPublished(sitemapQuery)) ??
		[]) as unknown as SitemapEntry[];
	const origin = locals.siteUrl.origin;

	const postEntries = content.filter(
		(e) =>
			e._type === "post" &&
			Boolean(e.slug) &&
			classifyFirebaseArchiveSlug(e.slug as string) === null,
	);
	const podcastEntries = content.filter(
		(e) => e._type === "podcast" && Boolean(e.slug),
	);
	const newsletterEntries = content.filter(
		(e) => e._type === "newsletter" && Boolean(e.slug),
	);
	const courseEntries = content.filter((e) => {
		if (e._type !== "course" || !e.slug) {
			return false;
		}
		const lessons = (e.lessonEntries ?? []).filter(
			(l): l is SitemapLessonEntry => Boolean(l?.slug),
		);
		const hasAnyLessonVideo = lessons.some((l) => Boolean(l.hasVideo));
		return isCourseIndexable({
			slug: e.slug,
			archived: e.archived,
			hasVideo: e.hasVideo,
			hasAnyLessonVideo,
		});
	});

	const latestAll = maxIsoDate(content.map((c) => c._updatedAt));
	const latestCourses = maxIsoDate(courseEntries.map((c) => c._updatedAt));
	const latestPodcasts = maxIsoDate(podcastEntries.map((c) => c._updatedAt));
	const latestPosts = maxIsoDate(postEntries.map((c) => c._updatedAt));
	const latestNewsletters = maxIsoDate(
		newsletterEntries.map((c) => c._updatedAt),
	);

	// Only include topic hubs that meet the minimum content threshold (>= 3 items)
	const indexableTopicEntries: SitemapUrl[] = [];
	for (const topic of TOPICS) {
		const matchedDates: Array<string | null | undefined> = [];
		let matchCount = 0;

		for (const course of courseEntries) {
			let matched = itemMatchesTopic(
				course.title,
				course.excerpt,
				topic,
				course.tags,
			);
			if (!matched) {
				for (const lesson of course.lessonEntries ?? []) {
					if (
						lesson &&
						itemMatchesTopic(lesson.title, lesson.excerpt, topic, lesson.tags)
					) {
						matched = true;
						break;
					}
				}
			}
			if (matched) {
				matchCount++;
				matchedDates.push(course._updatedAt);
			}
		}

		for (const post of postEntries) {
			if (itemMatchesTopic(post.title, post.excerpt, topic, post.tags)) {
				matchCount++;
				matchedDates.push(post._updatedAt);
			}
		}

		for (const podcast of podcastEntries) {
			if (
				itemMatchesTopic(podcast.title, podcast.excerpt, topic, podcast.tags)
			) {
				matchCount++;
				matchedDates.push(podcast._updatedAt);
			}
		}

		if (matchCount >= MIN_TOPIC_MATCHES) {
			indexableTopicEntries.push({
				loc: `${origin}/topic/${encodeURI(topic.slug)}`,
				lastmod: maxIsoDate(matchedDates),
				changefreq: "weekly",
				priority: "0.8",
			});
		}
	}

	const rawUrls: SitemapUrl[] = [
		{
			loc: `${origin}/`,
			lastmod: latestAll,
			changefreq: "weekly",
			priority: "1",
		},
		{
			loc: `${origin}/courses`,
			lastmod: latestCourses,
			changefreq: "weekly",
			priority: "0.9",
		},
		{
			loc: `${origin}/podcasts`,
			lastmod: latestPodcasts,
			changefreq: "daily",
			priority: "0.9",
		},
		{
			loc: `${origin}/blog`,
			lastmod: latestPosts,
			changefreq: "daily",
			priority: "0.9",
		},
		{
			loc: `${origin}/newsletter`,
			lastmod: latestNewsletters,
			changefreq: "weekly",
			priority: "0.8",
		},
		{
			loc: `${origin}/topics`,
			lastmod: latestAll,
			changefreq: "weekly",
			priority: "0.8",
		},
		...indexableTopicEntries,
		{
			loc: `${origin}/about`,
			changefreq: "monthly",
			priority: "0.6",
		},
		{
			loc: `${origin}/sponsorships`,
			changefreq: "monthly",
			priority: "0.7",
		},
		{
			loc: `${origin}/merch`,
			changefreq: "monthly",
			priority: "0.6",
		},
		{
			loc: `${origin}/book`,
			changefreq: "weekly",
			priority: "0.6",
		},
		{
			loc: `${origin}/developers`,
			changefreq: "monthly",
			priority: "0.6",
		},
		{
			loc: `${origin}/demos/web-ai`,
			changefreq: "weekly",
			priority: "0.7",
		},
		{
			loc: `${origin}/picks`,
			lastmod: latestPodcasts,
			changefreq: "weekly",
			priority: "0.8",
		},
		{
			loc: `${origin}/paths`,
			lastmod: latestCourses,
			changefreq: "weekly",
			priority: "0.8",
		},
		{
			loc: `${origin}/tools/ai-latency`,
			changefreq: "weekly",
			priority: "0.7",
		},
		{
			loc: `${origin}/starters`,
			changefreq: "weekly",
			priority: "0.7",
		},
		{
			loc: `${origin}/transcripts`,
			lastmod: latestPodcasts,
			changefreq: "weekly",
			priority: "0.8",
		},
		{
			loc: `${origin}/diagrams`,
			lastmod: latestAll,
			changefreq: "weekly",
			priority: "0.7",
		},
		{
			loc: `${origin}/contact`,
			changefreq: "monthly",
			priority: "0.5",
		},
		{
			loc: `${origin}/privacy`,
			changefreq: "monthly",
			priority: "0.5",
		},
		...content.flatMap((entry): SitemapUrl[] => {
			if (!entry.slug) {
				return [];
			}
			const slug = entry.slug.trim();
			const encodedSlug = encodeURI(slug);
			const lastmod = entry._updatedAt
				? new Date(entry._updatedAt).toISOString()
				: undefined;

			if (entry._type === "page") {
				if (EXCLUDED_PAGE_SLUGS.has(slug)) {
					return [];
				}
				if (
					typeof entry.bodyCharCount === "number" &&
					entry.bodyCharCount < MIN_PAGE_BODY_CHARS
				) {
					return [];
				}
				return [
					{
						loc: `${origin}/${encodedSlug}`,
						lastmod,
						changefreq: "monthly",
						priority: "0.5",
					},
				];
			}

			if (
				entry._type === "post" &&
				classifyFirebaseArchiveSlug(slug) !== null
			) {
				return [];
			}

			if (entry._type === "guest" || entry._type === "sponsor") {
				if (!isProfileIndexable(entry)) {
					return [];
				}
			}

			if (entry._type === "course") {
				const lessons = (entry.lessonEntries ?? []).filter(
					(l): l is SitemapLessonEntry => Boolean(l?.slug),
				);
				const hasAnyLessonVideo = lessons.some((l) => Boolean(l.hasVideo));
				const courseMeta = {
					slug,
					archived: entry.archived,
					hasVideo: entry.hasVideo,
					hasAnyLessonVideo,
				};
				if (!isCourseIndexable(courseMeta)) {
					return [];
				}
				const primaryUrl: SitemapUrl = {
					loc: `${origin}/course/${encodedSlug}`,
					lastmod,
					changefreq: "monthly",
					priority: "0.7",
				};
				const lessonUrls: SitemapUrl[] = lessons
					.filter((l) => isLessonIndexable(courseMeta, l))
					.map((l) => ({
						loc: `${origin}/course/${encodedSlug}/lesson/${encodeURI((l.slug as string).trim())}`,
						lastmod,
						changefreq: "monthly",
						priority: "0.6",
					}));
				return [primaryUrl, ...lessonUrls];
			}

			return [
				{
					loc: `${origin}/${entry._type}/${encodedSlug}`,
					lastmod,
					changefreq: "monthly",
					priority: entry._type === "newsletter" ? "0.6" : "0.5",
				},
			];
		}),
	];

	const seenLocs = new Set<string>();
	const urls = rawUrls.filter((u) => {
		if (seenLocs.has(u.loc)) {
			return false;
		}
		seenLocs.add(u.loc);
		return true;
	});

	const body = urls
		.map(
			(url) => `<url>
<loc>${escapeXml(url.loc)}</loc>${url.lastmod ? `\n<lastmod>${url.lastmod}</lastmod>` : ""}
<changefreq>${url.changefreq}</changefreq>
<priority>${url.priority}</priority>
</url>`,
		)
		.join("\n");

	return new Response(
		`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${body}
</urlset>
`,
		{
			headers: {
				"content-type": "application/xml; charset=utf-8",
				"cache-control": "max-age=0, s-maxage=3600",
			},
		},
	);
};
