import { stegaClean } from "@sanity/client/stega";
import { absoluteUrl, SITE_NAME } from "./site";
import { youtubeId } from "./youtube";

function cleanText(val?: string | null): string | undefined {
	if (val == null) {
		return undefined;
	}
	const trimmed = stegaClean(val).trim();
	return trimmed ? trimmed : undefined;
}

function cleanDescription(
	desc?: string | null,
	fallback?: string | null,
): string | undefined {
	const trimmed = cleanText(desc);
	if (trimmed && trimmed.toLowerCase() !== "fix me") {
		return trimmed;
	}
	const fb = cleanText(fallback);
	return fb && fb.toLowerCase() !== "fix me" ? fb : undefined;
}

/**
 * JSON-LD builders, ported from the Next app's lib/structured-data.ts.
 *
 * The `schema-dts` types are deliberately not carried over: they cost a
 * dependency and a great deal of type gymnastics (the Next version needed a
 * triple cast to build a @graph) to describe objects that are serialized to
 * a string immediately. The shapes below are the ones actually emitted.
 */

interface Node {
	"@type": string;
	"@id"?: string;
	[key: string]: unknown;
}

export function buildGraph(nodes: Node[]) {
	return {
		"@context": "https://schema.org",
		"@graph": nodes,
	};
}

export const orgId = (origin: string) => `${origin}/#organization`;
export const websiteId = (origin: string) => `${origin}/#website`;
export const personId = (
	origin: string,
	slug: string,
	kind: "author" | "guest" = "author",
) => `${origin}/${kind}/${cleanText(slug) ?? slug}#person`;

export function organizationSchema(origin: string, logoUrl?: string): Node {
	const cleanLogoUrl = cleanText(logoUrl);
	return {
		"@type": "Organization",
		"@id": orgId(origin),
		name: SITE_NAME,
		url: origin,
		...(cleanLogoUrl
			? { logo: { "@type": "ImageObject", url: cleanLogoUrl } }
			: {}),
		sameAs: [
			"https://www.youtube.com/@CodingCatDev",
			"https://twitter.com/CodingCatDev",
			"https://github.com/codingcatdev",
			"https://www.linkedin.com/company/codingcatdev",
			"https://bsky.app/profile/codingcat.dev",
		],
	};
}

export function websiteSchema(origin: string): Node {
	return {
		"@type": "WebSite",
		"@id": websiteId(origin),
		name: SITE_NAME,
		url: origin,
		publisher: { "@id": orgId(origin) },
		potentialAction: {
			"@type": "SearchAction",
			target: {
				"@type": "EntryPoint",
				urlTemplate: `${origin}/search?q={search_term_string}`,
			},
			"query-input": "required name=search_term_string",
		},
	};
}

export function breadcrumbSchema(
	origin: string,
	crumbs: Array<{ name: string; path: string }>,
): Node {
	return {
		"@type": "BreadcrumbList",
		itemListElement: crumbs.map((crumb, index) => ({
			"@type": "ListItem",
			position: index + 1,
			name: cleanText(crumb.name) ?? crumb.name,
			item: absoluteUrl(cleanText(crumb.path) ?? crumb.path, origin),
		})),
	};
}

export interface PersonRefInput {
	title?: string | null;
	slug?: string | null;
	socials?: Record<string, unknown> | null;
	websites?: unknown[] | null;
}

function buildPersonNode(
	origin: string,
	person: PersonRefInput,
	kind: "author" | "guest" = "author",
): Node | null {
	const name = cleanText(person.title);
	if (!name) {
		return null;
	}
	const cleanSlug = cleanText(person.slug);
	const sameAs = collectProfileUrls(person.socials, person.websites);
	return {
		"@type": "Person",
		...(cleanSlug
			? {
					"@id": personId(origin, cleanSlug, kind),
					url: absoluteUrl(`/${kind}/${cleanSlug}`, origin),
				}
			: {}),
		name,
		...(sameAs.length ? { sameAs } : {}),
	};
}

function buildPersonNodes(
	origin: string,
	people: Array<PersonRefInput> | null | undefined,
	kind: "author" | "guest" = "author",
): Node[] {
	return (people ?? [])
		.map((person) => buildPersonNode(origin, person, kind))
		.filter((node): node is Node => Boolean(node));
}

interface ArticleInput {
	title?: string | null;
	excerpt?: string | null;
	date?: string | null;
	_updatedAt?: string | null;
	imageUrl?: string;
	authors?: Array<PersonRefInput> | null;
	articleType?: "TechArticle" | "Article";
}

export function articleSchema(
	origin: string,
	content: ArticleInput,
	path: string,
): Node {
	const cleanPath = cleanText(path) ?? path;
	const url = absoluteUrl(cleanPath, origin);
	const title = cleanText(content.title);
	const datePublished = cleanText(content.date);
	const dateModified = cleanText(content._updatedAt);
	const imageUrl = cleanText(content.imageUrl);
	const authors = buildPersonNodes(origin, content.authors, "author");

	return {
		"@type": content.articleType ?? "TechArticle",
		"@id": `${url}#article`,
		headline: title,
		description: cleanDescription(content.excerpt, title),
		...(imageUrl ? { image: imageUrl } : {}),
		...(datePublished ? { datePublished } : {}),
		...(dateModified ? { dateModified } : {}),
		...(authors.length ? { author: authors } : {}),
		publisher: { "@id": orgId(origin) },
		mainEntityOfPage: { "@type": "WebPage", "@id": url },
		speakable: {
			"@type": "SpeakableSpecification",
			cssSelector: ["article h1", "article p:first-of-type"],
		},
		url,
	};
}

interface PersonInput {
	title?: string | null;
	excerpt?: string | null;
	imageUrl?: string;
	socials?: Record<string, unknown> | null;
	websites?: unknown[] | null;
}

/** Collect URL-like strings from the loosely-typed socials object and websites array. */
function collectProfileUrls(
	socials?: Record<string, unknown> | null,
	websites?: unknown[] | null,
): string[] {
	const urls: string[] = [];
	const pushIfUrl = (value: unknown) => {
		if (typeof value === "string") {
			const cleaned = stegaClean(value).trim();
			if (cleaned.startsWith("http")) {
				urls.push(cleaned);
			}
		}
	};
	if (socials) {
		for (const value of Object.values(socials)) {
			pushIfUrl(value);
		}
	}
	if (Array.isArray(websites)) {
		for (const entry of websites) {
			if (entry && typeof entry === "object") {
				for (const value of Object.values(entry)) {
					pushIfUrl(value);
				}
			}
		}
	}
	return Array.from(new Set(urls));
}

export function personSchema(
	origin: string,
	content: PersonInput,
	path: string,
): Node {
	const cleanPath = cleanText(path) ?? path;
	const url = absoluteUrl(cleanPath, origin);
	const sameAs = collectProfileUrls(content.socials, content.websites);
	const name = cleanText(content.title);
	const description = cleanText(content.excerpt);
	const imageUrl = cleanText(content.imageUrl);

	return {
		"@type": "Person",
		"@id": `${url}#person`,
		name,
		description,
		...(imageUrl ? { image: imageUrl } : {}),
		...(sameAs.length ? { sameAs } : {}),
		url,
	};
}

export interface VideoChapterInput {
	title?: string | null;
	start?: number | null;
	timestamp?: string | null;
}

export function videoObjectSchema(
	origin: string,
	video: {
		title?: string | null;
		description?: string | null;
		uploadDate?: string | null;
		thumbnailUrl?: string;
		youtubeUrl?: string | null;
		durationSeconds?: number | null;
		transcript?: string | null;
		chapters?: Array<VideoChapterInput> | null;
	},
	path: string,
): Node | null {
	const rawYoutubeUrl = cleanText(video.youtubeUrl);
	if (!rawYoutubeUrl) {
		return null;
	}

	const cleanPath = cleanText(path) ?? path;
	const url = absoluteUrl(cleanPath, origin);
	const title = cleanText(video.title);
	const uploadDate = cleanText(video.uploadDate);
	const thumbnailUrl = cleanText(video.thumbnailUrl);
	const transcript = cleanText(video.transcript);

	// Format ISO 8601 duration: PT#M#S or PT#S
	let durationIso: string | undefined;
	if (video.durationSeconds && video.durationSeconds > 0) {
		const hours = Math.floor(video.durationSeconds / 3600);
		const minutes = Math.floor((video.durationSeconds % 3600) / 60);
		const seconds = Math.floor(video.durationSeconds % 60);
		let d = "PT";
		if (hours > 0) {
			d += `${hours}H`;
		}
		if (minutes > 0) {
			d += `${minutes}M`;
		}
		if (seconds > 0 || d === "PT") {
			d += `${seconds}S`;
		}
		durationIso = d;
	}

	const ytId = youtubeId(rawYoutubeUrl);
	const resolvedThumb =
		thumbnailUrl ||
		(ytId ? `https://i.ytimg.com/vi/${ytId}/hqdefault.jpg` : undefined);
	const watchUrl = ytId
		? `https://www.youtube.com/watch?v=${ytId}`
		: rawYoutubeUrl;
	const embedUrl = ytId
		? `https://www.youtube.com/embed/${ytId}?rel=0`
		: rawYoutubeUrl
				.replace("watch?v=", "embed/")
				.replace("youtu.be/", "www.youtube.com/embed/");

	const totalDuration =
		typeof video.durationSeconds === "number" &&
		Number.isFinite(video.durationSeconds) &&
		video.durationSeconds > 0
			? Math.floor(video.durationSeconds)
			: undefined;

	const validChapters = (video.chapters ?? [])
		.flatMap((ch) => {
			if (!ch || typeof ch.start !== "number" || !Number.isFinite(ch.start)) {
				return [];
			}
			const cleanTitle = cleanText(ch.title);
			if (!cleanTitle) {
				return [];
			}
			return [
				{
					title: cleanTitle,
					startOffset: Math.max(0, Math.floor(ch.start)),
				},
			];
		})
		.sort((a, b) => a.startOffset - b.startOffset);

	const clips = validChapters.map((ch, idx) => {
		const nextStart = validChapters[idx + 1]?.startOffset;
		const candidateEnd =
			typeof nextStart === "number" ? nextStart : totalDuration;
		const endOffset =
			typeof candidateEnd === "number" && candidateEnd > ch.startOffset
				? candidateEnd
				: undefined;
		const sep = watchUrl.includes("?") ? "&" : "?";
		return {
			"@type": "Clip",
			name: ch.title,
			startOffset: ch.startOffset,
			...(typeof endOffset === "number" ? { endOffset } : {}),
			url: `${watchUrl}${sep}t=${ch.startOffset}s`,
		};
	});

	return {
		"@type": "VideoObject",
		"@id": `${url}#video`,
		name: title,
		description: cleanDescription(video.description, title),
		...(resolvedThumb ? { thumbnailUrl: [resolvedThumb] } : {}),
		...(uploadDate ? { uploadDate } : {}),
		...(durationIso ? { duration: durationIso } : {}),
		...(transcript ? { transcript } : {}),
		contentUrl: watchUrl,
		embedUrl,
		...(clips.length ? { hasPart: clips } : {}),
		...(ytId
			? {
					potentialAction: {
						"@type": "SeekToAction",
						target: `${watchUrl}&t={seek_to_second_number}`,
						"startOffset-input": "required name=seek_to_second_number",
					},
				}
			: {}),
	};
}

export function faqSchema(
	faqs: Array<{ question: string; answer: string }>,
): Node | null {
	if (!faqs || faqs.length === 0) {
		return null;
	}

	return {
		"@type": "FAQPage",
		mainEntity: faqs.map((faq) => ({
			"@type": "Question",
			name: cleanText(faq.question) ?? faq.question,
			acceptedAnswer: {
				"@type": "Answer",
				text: cleanText(faq.answer) ?? faq.answer,
			},
		})),
	};
}

/**
 * Automatically extracts Q&A pairs from Portable Text blocks where an H2/H3 heading
 * is phrased as a question (ends with `?` or starts with How/Why/What/When/Where/Can/Should/Is).
 */
export function extractFaqsFromPortableText(
	blocks: unknown,
): Array<{ question: string; answer: string }> {
	if (!Array.isArray(blocks)) {
		return [];
	}

	const faqs: Array<{ question: string; answer: string }> = [];
	let currentQuestion: string | null = null;
	let currentAnswerParts: string[] = [];

	const flush = () => {
		if (currentQuestion && currentAnswerParts.length > 0) {
			const answer = currentAnswerParts.join(" ").trim();
			if (answer.length >= 25) {
				faqs.push({ question: currentQuestion, answer: answer.slice(0, 600) });
			}
		}
		currentQuestion = null;
		currentAnswerParts = [];
	};

	for (const block of blocks) {
		if (!block || typeof block !== "object") {
			continue;
		}
		const b = block as {
			_type?: string;
			style?: string;
			children?: Array<{ text?: string }>;
		};
		if (b._type !== "block" || !Array.isArray(b.children)) {
			continue;
		}

		const text = b.children
			.map((c) => (typeof c?.text === "string" ? c.text : ""))
			.join("")
			.trim();
		if (!text) {
			continue;
		}

		if (b.style === "h2" || b.style === "h3" || b.style === "h4") {
			flush();
			const isQuestion =
				text.endsWith("?") ||
				/^(how|why|what|when|where|can|should|is|does|do)\b/i.test(text);
			if (isQuestion) {
				currentQuestion = text.endsWith("?") ? text : `${text}?`;
			}
		} else if (currentQuestion && currentAnswerParts.length < 3) {
			currentAnswerParts.push(text);
		}
	}

	flush();
	return faqs.slice(0, 8);
}

interface PodcastEpisodeInput {
	title?: string | null;
	excerpt?: string | null;
	date?: string | null;
	imageUrl?: string;
	episodeNumber?: number | null;
	season?: number | null;
	episode?: number | null;
	audioUrl?: string | null;
	transcript?: string | null;
	authors?: Array<PersonRefInput> | null;
	guests?: Array<PersonRefInput> | null;
}

export function podcastEpisodeSchema(
	origin: string,
	content: PodcastEpisodeInput,
	path: string,
): Node {
	const cleanPath = cleanText(path) ?? path;
	const url = absoluteUrl(cleanPath, origin);
	const title = cleanText(content.title);
	const datePublished = cleanText(content.date);
	const imageUrl = cleanText(content.imageUrl);
	const audioUrl = cleanText(content.audioUrl);
	const transcript = cleanText(content.transcript);
	const authors = buildPersonNodes(origin, content.authors, "author");
	const contributors = buildPersonNodes(origin, content.guests, "guest");

	return {
		"@type": "PodcastEpisode",
		"@id": `${url}#episode`,
		url,
		name: title,
		description: cleanDescription(content.excerpt, title),
		...(datePublished ? { datePublished } : {}),
		...(imageUrl ? { image: imageUrl } : {}),
		...(authors.length ? { author: authors } : {}),
		...(contributors.length ? { contributor: contributors } : {}),
		...(content.episodeNumber
			? { episodeNumber: content.episodeNumber }
			: {
					...(content.season ? { seasonNumber: content.season } : {}),
					...(content.episode ? { episodeNumber: content.episode } : {}),
				}),
		...(audioUrl
			? {
					associatedMedia: {
						"@type": "AudioObject",
						contentUrl: audioUrl,
					},
				}
			: {}),
		...(transcript ? { transcript } : {}),
		partOfSeries: {
			"@type": "PodcastSeries",
			name: "CodingCat.dev Podcast",
			url: `${origin}/podcasts`,
		},
	};
}

export interface CourseSchemaInput {
	title?: string | null;
	excerpt?: string | null;
	date?: string | null;
	_updatedAt?: string | null;
	imageUrl?: string;
	authors?: Array<PersonRefInput> | null;
	lessons?: Array<{ title?: string | null; slug?: string | null }> | null;
	courseSlug?: string | null;
}

export function courseSchema(
	origin: string,
	course: CourseSchemaInput,
	path: string,
): Node {
	const cleanPath = cleanText(path) ?? path;
	const url = absoluteUrl(cleanPath, origin);
	const title = cleanText(course.title);
	const datePublished = cleanText(course.date);
	const dateModified = cleanText(course._updatedAt);
	const imageUrl = cleanText(course.imageUrl);
	const cleanCourseSlug = cleanText(course.courseSlug);
	const instructors = buildPersonNodes(origin, course.authors, "author");

	const lessonParts = (course.lessons ?? []).flatMap((l, idx) => {
		const lessonSlug = cleanText(l?.slug);
		if (!lessonSlug) {
			return [];
		}
		const lessonPath = cleanCourseSlug
			? `/course/${cleanCourseSlug}/lesson/${lessonSlug}`
			: `${cleanPath.replace(/\/+$/, "")}/lesson/${lessonSlug}`;
		const lessonUrl = absoluteUrl(lessonPath, origin);
		return [
			{
				"@type": "LearningResource",
				"@id": `${lessonUrl}#learning-resource`,
				name: cleanText(l?.title) || `Lesson ${idx + 1}`,
				url: lessonUrl,
			},
		];
	});

	return {
		"@type": "Course",
		"@id": `${url}#course`,
		name: title,
		description: cleanDescription(course.excerpt, title),
		url,
		provider: { "@id": orgId(origin) },
		inLanguage: "en",
		isAccessibleForFree: true,
		offers: {
			"@type": "Offer",
			price: 0,
			priceCurrency: "USD",
			category: "Free",
		},
		hasCourseInstance: [
			{
				"@type": "CourseInstance",
				courseMode: "online",
				...(instructors.length ? { instructor: instructors } : {}),
			},
		],
		...(instructors.length
			? { author: instructors, instructor: instructors }
			: {}),
		...(imageUrl ? { image: imageUrl } : {}),
		...(datePublished ? { datePublished } : {}),
		...(dateModified ? { dateModified } : {}),
		...(lessonParts.length ? { hasPart: lessonParts } : {}),
	};
}

export interface LearningResourceInput {
	title?: string | null;
	description?: string | null;
	date?: string | null;
	_updatedAt?: string | null;
	imageUrl?: string;
	courseTitle?: string | null;
	coursePath: string;
	authors?: Array<PersonRefInput> | null;
	hasVideo?: boolean;
	position?: number;
}

export function learningResourceSchema(
	origin: string,
	lesson: LearningResourceInput,
	path: string,
): Node {
	const cleanPath = cleanText(path) ?? path;
	const cleanCoursePath = cleanText(lesson.coursePath) ?? lesson.coursePath;
	const url = absoluteUrl(cleanPath, origin);
	const courseUrl = absoluteUrl(cleanCoursePath, origin);
	const title = cleanText(lesson.title);
	const courseTitle = cleanText(lesson.courseTitle);
	const datePublished = cleanText(lesson.date);
	const dateModified = cleanText(lesson._updatedAt);
	const imageUrl = cleanText(lesson.imageUrl);
	const authors = buildPersonNodes(origin, lesson.authors, "author");

	return {
		"@type": "LearningResource",
		"@id": `${url}#learning-resource`,
		name: title,
		description: cleanDescription(lesson.description, title),
		url,
		learningResourceType: "Lesson",
		inLanguage: "en",
		isAccessibleForFree: true,
		isPartOf: {
			"@type": "Course",
			"@id": `${courseUrl}#course`,
			...(courseTitle ? { name: courseTitle } : {}),
			url: courseUrl,
		},
		provider: { "@id": orgId(origin) },
		...(authors.length ? { author: authors } : {}),
		...(imageUrl ? { image: imageUrl } : {}),
		...(datePublished ? { datePublished } : {}),
		...(dateModified ? { dateModified } : {}),
		...(typeof lesson.position === "number"
			? { position: lesson.position }
			: {}),
		...(lesson.hasVideo ? { video: { "@id": `${url}#video` } } : {}),
	};
}
