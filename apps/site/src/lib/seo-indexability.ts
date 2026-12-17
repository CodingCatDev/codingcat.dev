export const EXCLUDED_PAGE_SLUGS = new Set([
	"privacy-policy",
	"docs",
	"pro",
	"podcast",
	"code-with-codingcatdev",
	"blog-sponsorship",
	"sponsorships",
]);

export const LEGACY_HANDWRITTEN_NO_VIDEO_COURSES = new Set([
	"intro-to-solid-js",
]);

export const MIN_PROFILE_BIO_CHARS = 400;
export const MIN_TOPIC_MATCHES = 3;
export const MIN_LESSON_BODY_CHARS = 120;
export const MIN_PAGE_BODY_CHARS = 100;

export function isCourseIndexable(course: {
	slug?: string | null;
	archived?: boolean | null;
	hasVideo?: boolean;
	hasAnyLessonVideo?: boolean;
}): boolean {
	if (course.archived === true) {
		return false;
	}
	if (course.hasVideo || course.hasAnyLessonVideo) {
		return true;
	}
	if (course.slug && LEGACY_HANDWRITTEN_NO_VIDEO_COURSES.has(course.slug)) {
		return true;
	}
	return false;
}

export function isLessonIndexable(
	course: {
		slug?: string | null;
		archived?: boolean | null;
		hasVideo?: boolean;
		hasAnyLessonVideo?: boolean;
	},
	lesson: {
		hasVideo?: boolean;
		bodyCharCount?: number | null;
	},
): boolean {
	if (!isCourseIndexable(course)) {
		return false;
	}
	return (
		Boolean(lesson.hasVideo) ||
		(lesson.bodyCharCount ?? 0) >= MIN_LESSON_BODY_CHARS
	);
}

export function isProfileIndexable(doc: {
	refCount?: number | null;
	bodyCharCount?: number | null;
}): boolean {
	return (
		(doc.refCount ?? 0) > 0 && (doc.bodyCharCount ?? 0) >= MIN_PROFILE_BIO_CHARS
	);
}

/**
 * Extracts plain text length from Sanity Portable Text blocks (matching
 * GROQ `coalesce(length(pt::text(content)), 0)` closely for bio/prose gating).
 */
export function plainTextLength(blocks: unknown): number {
	if (!Array.isArray(blocks)) {
		return 0;
	}
	const parts: string[] = [];
	for (const block of blocks) {
		if (!block || typeof block !== "object") {
			continue;
		}
		const b = block as {
			_type?: string;
			children?: Array<{ text?: unknown }>;
		};
		if (b._type === "block" && Array.isArray(b.children)) {
			const text = b.children
				.map((c) => (typeof c?.text === "string" ? c.text : ""))
				.join("");
			if (text) {
				parts.push(text);
			}
		}
	}
	return parts.join("\n").length;
}
