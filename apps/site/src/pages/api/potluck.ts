import { env } from "cloudflare:workers";
import type { APIRoute } from "astro";

export const prerender = false;

export interface PotluckPayload {
	name?: string;
	email?: string;
	topic?: string;
	question?: string;
	sourcePath?: string;
	website?: string;
}

export interface PotluckValidationResult {
	ok: boolean;
	honeypot?: boolean;
	error?: string;
	sanitized?: {
		name: string;
		email: string;
		topic: string;
		question: string;
		sourcePath: string;
	};
}

export function validatePotluckPayload(
	payload: PotluckPayload,
): PotluckValidationResult {
	if (
		typeof payload.website === "string" &&
		payload.website.trim().length > 0
	) {
		return { ok: true, honeypot: true };
	}

	const rawQuestion =
		typeof payload.question === "string" ? payload.question.trim() : "";
	if (rawQuestion.length < 12) {
		return {
			ok: false,
			error: "Please write a question of at least 12 characters.",
		};
	}
	if (rawQuestion.length > 1200) {
		return {
			ok: false,
			error: "Please keep questions under 1200 characters.",
		};
	}

	const rawTopic =
		typeof payload.topic === "string" && payload.topic.trim().length > 0
			? payload.topic.trim().slice(0, 80)
			: "General Web Engineering";
	const rawName =
		typeof payload.name === "string" ? payload.name.trim().slice(0, 80) : "";
	const rawEmail =
		typeof payload.email === "string" ? payload.email.trim().slice(0, 120) : "";

	if (rawEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(rawEmail)) {
		return {
			ok: false,
			error: "Please provide a valid email address or leave it blank.",
		};
	}

	const rawSourcePath =
		typeof payload.sourcePath === "string" &&
		payload.sourcePath.trim().startsWith("/")
			? payload.sourcePath.trim().slice(0, 160)
			: "/podcasts";

	return {
		ok: true,
		sanitized: {
			name: rawName,
			email: rawEmail,
			topic: rawTopic,
			question: rawQuestion,
			sourcePath: rawSourcePath,
		},
	};
}

async function ensurePotluckTable(db: D1Database) {
	await db
		.prepare(
			`CREATE TABLE IF NOT EXISTS potluck_questions (
				id TEXT PRIMARY KEY,
				name TEXT,
				email TEXT,
				topic TEXT NOT NULL,
				question TEXT NOT NULL,
				sourcePath TEXT,
				createdAt INTEGER NOT NULL
			)`,
		)
		.run();
}

export const POST: APIRoute = async ({ request }) => {
	let payload: PotluckPayload = {};
	try {
		payload = (await request.json()) as PotluckPayload;
	} catch {
		return new Response(
			JSON.stringify({ ok: false, error: "Invalid JSON payload." }),
			{
				status: 400,
				headers: { "Content-Type": "application/json" },
			},
		);
	}

	const validation = validatePotluckPayload(payload);
	if (!validation.ok) {
		return new Response(
			JSON.stringify({ ok: false, error: validation.error }),
			{
				status: 400,
				headers: { "Content-Type": "application/json" },
			},
		);
	}

	if (validation.honeypot || !validation.sanitized) {
		return new Response(JSON.stringify({ ok: true, accepted: true }), {
			status: 200,
			headers: { "Content-Type": "application/json" },
		});
	}

	const id = `pq_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
	const createdAt = Date.now();
	const db = (env as unknown as { DB?: D1Database })?.DB;
	let storedInDb = false;

	if (db) {
		try {
			await ensurePotluckTable(db);
			await db
				.prepare(
					`INSERT INTO potluck_questions (id, name, email, topic, question, sourcePath, createdAt)
					 VALUES (?, ?, ?, ?, ?, ?, ?)`,
				)
				.bind(
					id,
					validation.sanitized.name || null,
					validation.sanitized.email || null,
					validation.sanitized.topic,
					validation.sanitized.question,
					validation.sanitized.sourcePath,
					createdAt,
				)
				.run();
			storedInDb = true;
		} catch (err) {
			console.warn("[Potluck] Failed to persist question in D1:", err);
		}
	}

	return new Response(
		JSON.stringify({
			ok: true,
			id,
			storedInDb,
			message:
				"Question received! Alex reviews community Potluck questions for upcoming YouTube podcast recordings.",
		}),
		{
			status: 200,
			headers: { "Content-Type": "application/json" },
		},
	);
};
