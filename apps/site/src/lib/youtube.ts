/**
 * Extract an 11-character YouTube video id from any of the URL forms the CMS
 * accepts. Ported from the Next app's `youtubeParser`, which returned `false`
 * on no match; this returns undefined so callers can use `??`.
 */
const YOUTUBE_URL =
	/(?:youtu\.be\/|youtube\.com\/(?:live\/|shorts\/|embed\/|v\/|watch\?v=)|u\/\w\/)([^#&?/]+)/;

export function youtubeId(input?: string | null): string | undefined {
	if (!input) {
		return undefined;
	}
	const match = input.match(YOUTUBE_URL);
	const id = match?.[1];
	return id?.length === 11 ? id : undefined;
}

/**
 * Format an ISO 8601 duration (e.g. "PT45M10S") or raw seconds count
 * into human-readable "MM:SS" or "H:MM:SS" for UI pills and search results.
 */
export function formatDuration(
	raw?: string | null,
	durationSeconds?: number | null,
): string | undefined {
	if (
		typeof durationSeconds === "number" &&
		Number.isFinite(durationSeconds) &&
		durationSeconds > 0
	) {
		const total = Math.floor(durationSeconds);
		const hrs = Math.floor(total / 3600);
		const mins = Math.floor((total % 3600) / 60);
		const secs = total % 60;
		if (hrs > 0) {
			return `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
		}
		return `${mins}:${String(secs).padStart(2, "0")}`;
	}
	if (!raw || typeof raw !== "string") {
		return undefined;
	}
	const trimmed = raw.trim();
	if (!trimmed) {
		return undefined;
	}
	const isoMatch = trimmed.match(/^PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?$/i);
	if (isoMatch) {
		const hrs = Number(isoMatch[1] || 0);
		const mins = Number(isoMatch[2] || 0);
		const secs = Number(isoMatch[3] || 0);
		if (hrs === 0 && mins === 0 && secs === 0) {
			return undefined;
		}
		if (hrs > 0) {
			return `${hrs}:${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
		}
		return `${mins}:${String(secs).padStart(2, "0")}`;
	}
	return trimmed;
}
