import type { APIRoute } from "astro";

/**
 * Stateless BYOK relay for Gemini Nano Banana 3 (`POST /v1beta/interactions`).
 * Strictly requires the caller's own `x-goog-api-key` header and never reads
 * server credentials, keeping CodingCat.dev operating cost at $0.
 */
export const prerender = false;

const UPSTREAM_URL =
	"https://generativelanguage.googleapis.com/v1beta/interactions";
const ALLOWED_MODEL = "gemini-nano-banana-3";
const MAX_BODY_BYTES = 18 * 1024 * 1024;
const UPSTREAM_TIMEOUT_MS = 295_000;

interface UpstreamContentItem {
	type?: string;
	mime_type?: string;
	data?: string;
	text?: string;
}

interface UpstreamStep {
	type?: string;
	content?: UpstreamContentItem[];
	text?: string;
}

interface UpstreamResponse {
	id?: string;
	steps?: UpstreamStep[];
	output_image?: {
		mime_type?: string;
		data?: string;
	};
	output_text?: string;
	usage?: unknown;
	error?: {
		code?: number;
		message?: string;
		status?: string;
	};
}

function problemResponse(
	status: number,
	title: string,
	detail: string,
	typeSuffix: string,
): Response {
	return new Response(
		JSON.stringify(
			{
				type: `https://codingcat.dev/errors/${typeSuffix}`,
				title,
				status,
				detail,
				instance: "/api/nano-banana-3",
			},
			null,
			2,
		),
		{
			status,
			headers: {
				"content-type": "application/problem+json; charset=utf-8",
				"cache-control": "no-store, private",
			},
		},
	);
}

function isAllowedOrigin(origin: string | null): boolean {
	if (!origin) {
		return true;
	}
	if (
		origin === "https://codingcat.dev" ||
		origin === "https://dev.codingcat.dev"
	) {
		return true;
	}
	return /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin);
}

export const POST: APIRoute = async ({ request }) => {
	const origin = request.headers.get("origin");
	if (!isAllowedOrigin(origin)) {
		return problemResponse(
			403,
			"Forbidden Origin",
			"Requests to /api/nano-banana-3 must originate from codingcat.dev or localhost.",
			"forbidden-origin",
		);
	}

	const apiKey = request.headers.get("x-goog-api-key")?.trim() || "";
	if (apiKey.length < 10) {
		return problemResponse(
			400,
			"Missing Gemini API Key",
			"Provide your own paid-tier Gemini API key in the x-goog-api-key header.",
			"missing-api-key",
		);
	}

	const declaredLength = Number(request.headers.get("content-length") || "0");
	if (Number.isFinite(declaredLength) && declaredLength > MAX_BODY_BYTES) {
		return problemResponse(
			413,
			"Payload Too Large",
			"Request body exceeds the 18 MB limit for /api/nano-banana-3.",
			"payload-too-large",
		);
	}

	let rawText = "";
	try {
		rawText = await request.text();
	} catch {
		return problemResponse(
			400,
			"Invalid Request Body",
			"Unable to read the request body.",
			"invalid-body",
		);
	}

	if (rawText.length > MAX_BODY_BYTES) {
		return problemResponse(
			413,
			"Payload Too Large",
			"Request body exceeds the 18 MB limit for /api/nano-banana-3.",
			"payload-too-large",
		);
	}

	let body: Record<string, unknown>;
	try {
		const parsed = JSON.parse(rawText);
		if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
			return problemResponse(
				400,
				"Invalid JSON Object",
				"Request body must be a JSON object.",
				"invalid-json",
			);
		}
		body = parsed as Record<string, unknown>;
	} catch {
		return problemResponse(
			400,
			"Invalid JSON",
			"Request body must contain valid JSON.",
			"invalid-json",
		);
	}

	if (body.model !== undefined && body.model !== ALLOWED_MODEL) {
		return problemResponse(
			400,
			"Unsupported Model",
			`Only "${ALLOWED_MODEL}" is supported by /api/nano-banana-3.`,
			"unsupported-model",
		);
	}

	if (body.input === undefined) {
		return problemResponse(
			400,
			"Missing Input",
			"The request body must include an input prompt or multimodal content array.",
			"missing-input",
		);
	}

	const upstreamPayload: Record<string, unknown> = {
		model: ALLOWED_MODEL,
		input: body.input,
	};

	if (
		typeof body.previous_interaction_id === "string" &&
		body.previous_interaction_id.trim().length > 0
	) {
		upstreamPayload.previous_interaction_id =
			body.previous_interaction_id.trim();
	}

	if (Array.isArray(body.response_modalities)) {
		upstreamPayload.response_modalities = body.response_modalities;
	}

	if (
		body.generation_config &&
		typeof body.generation_config === "object" &&
		!Array.isArray(body.generation_config)
	) {
		upstreamPayload.generation_config = body.generation_config;
	}

	if (
		body.response_format &&
		typeof body.response_format === "object" &&
		!Array.isArray(body.response_format)
	) {
		upstreamPayload.response_format = body.response_format;
	}

	const startedAt = Date.now();
	let upstreamRes: Response;
	try {
		upstreamRes = await fetch(UPSTREAM_URL, {
			method: "POST",
			headers: {
				"Content-Type": "application/json",
				"x-goog-api-key": apiKey,
				"Api-Revision": "2026-05-20",
			},
			body: JSON.stringify(upstreamPayload),
			signal: AbortSignal.timeout(UPSTREAM_TIMEOUT_MS),
		});
	} catch (err) {
		const message =
			err instanceof Error ? err.message : "Upstream request failed.";
		return problemResponse(
			502,
			"Upstream Network Error",
			`Failed to reach Gemini Interactions API: ${message}`,
			"upstream-network-error",
		);
	}

	const elapsedMs = Date.now() - startedAt;
	let upstreamJson: UpstreamResponse | null = null;
	let upstreamRaw = "";
	try {
		upstreamRaw = await upstreamRes.text();
		upstreamJson = upstreamRaw
			? (JSON.parse(upstreamRaw) as UpstreamResponse)
			: null;
	} catch {
		upstreamJson = null;
	}

	if (!upstreamRes.ok) {
		const errMessage =
			upstreamJson?.error?.message ||
			(upstreamRaw ? upstreamRaw.slice(0, 500) : upstreamRes.statusText) ||
			"Gemini Interactions API returned an error.";
		return new Response(
			JSON.stringify(
				{
					type: "https://codingcat.dev/errors/upstream-api-error",
					title: "Gemini API Error",
					status: upstreamRes.status,
					detail: errMessage,
					elapsedMs,
				},
				null,
				2,
			),
			{
				status: upstreamRes.status,
				headers: {
					"content-type": "application/problem+json; charset=utf-8",
					"cache-control": "no-store, private",
				},
			},
		);
	}

	const images: Array<{
		index: number;
		mime_type: string;
		data: string;
		is_svg: boolean;
	}> = [];
	const texts: string[] = [];
	const thoughts: string[] = [];

	for (const step of upstreamJson?.steps || []) {
		if (step.type === "thought") {
			if (typeof step.text === "string" && step.text.trim()) {
				thoughts.push(step.text.trim());
			}
			for (const item of step.content || []) {
				if (typeof item.text === "string" && item.text.trim()) {
					thoughts.push(item.text.trim());
				}
			}
			continue;
		}
		if (step.type !== "model_output") {
			continue;
		}
		for (const item of step.content || []) {
			if (item.type === "image" && typeof item.data === "string" && item.data) {
				const mime = String(item.mime_type || "image/png");
				images.push({
					index: images.length,
					mime_type: mime,
					data: item.data,
					is_svg: mime.includes("svg"),
				});
			} else if (
				item.type === "text" &&
				typeof item.text === "string" &&
				item.text.trim()
			) {
				texts.push(item.text.trim());
			}
		}
	}

	if (images.length === 0 && upstreamJson?.output_image?.data) {
		const mime = String(upstreamJson.output_image.mime_type || "image/png");
		images.push({
			index: 0,
			mime_type: mime,
			data: upstreamJson.output_image.data,
			is_svg: mime.includes("svg"),
		});
	}

	if (texts.length === 0 && upstreamJson?.output_text) {
		texts.push(upstreamJson.output_text);
	}

	return new Response(
		JSON.stringify({
			id: upstreamJson?.id || null,
			model: ALLOWED_MODEL,
			images,
			texts,
			thoughts,
			usage: upstreamJson?.usage ?? null,
			elapsedMs,
		}),
		{
			status: 200,
			headers: {
				"content-type": "application/json; charset=utf-8",
				"cache-control": "no-store, private",
			},
		},
	);
};
