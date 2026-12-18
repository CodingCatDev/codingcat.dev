import type { APIRoute } from "astro";
import {
	extractPortalAllowedEmails,
	verifyPortalRequestAuth,
} from "@/lib/portal-security";
import { getSanityServerClient } from "@/lib/sanity/write-client";

export const POST: APIRoute = async ({ request, url }) => {
	let body: {
		token?: string;
		adTalkingPoints?: string;
		ctaUrl?: string;
		targetLaunchDate?: string;
		billingEmail?: string;
		poNumber?: string;
		billingAddress?: string;
	} = {};

	try {
		body = await request.json();
	} catch {
		return new Response(
			JSON.stringify({ ok: false, message: "Invalid JSON payload" }),
			{ status: 400, headers: { "Content-Type": "application/json" } },
		);
	}

	const token = body.token?.trim();
	if (!token) {
		return new Response(
			JSON.stringify({ ok: false, message: "Portal token is required" }),
			{ status: 400, headers: { "Content-Type": "application/json" } },
		);
	}

	const { client, canWrite } = getSanityServerClient();
	const leadQuery: string = `*[_type == "sponsorLead" && (portalToken == $token || legacyPortalToken == $token || _id == $privateLeadId)][0]{
		_id,
		portalToken,
		contactEmail,
		coordinatorEmail,
		coordinatorEmails,
		allowedEmails,
		billingEmail
	}`;
	const doc = await client.fetch<Record<string, any> | null>(leadQuery, {
		token,
		privateLeadId: `private.sponsorLead-${token}`,
	} as Record<string, unknown>);

	if (!doc) {
		return new Response(
			JSON.stringify({ ok: false, message: "Deal Room not found" }),
			{ status: 404, headers: { "Content-Type": "application/json" } },
		);
	}

	const auth = await verifyPortalRequestAuth({
		request,
		url,
		token: doc.portalToken || token,
		allowedEmails: extractPortalAllowedEmails(doc),
	});

	if (!auth.authorized) {
		return new Response(
			JSON.stringify({
				ok: false,
				message: "Please verify your email to update Deal Room details.",
			}),
			{ status: 403, headers: { "Content-Type": "application/json" } },
		);
	}

	if (!canWrite) {
		return new Response(
			JSON.stringify({ ok: true, message: "Saved locally (read-only env)" }),
			{ status: 200, headers: { "Content-Type": "application/json" } },
		);
	}

	const patchFields: Record<string, unknown> = {
		runOfShowUpdatedAt: new Date().toISOString(),
		runOfShowUpdatedBy: auth.verifiedEmail || "Sponsor",
	};

	if (typeof body.adTalkingPoints === "string") {
		patchFields.adTalkingPoints = body.adTalkingPoints.trim();
	}
	if (typeof body.ctaUrl === "string") {
		patchFields.ctaUrl = body.ctaUrl.trim();
	}
	if (typeof body.targetLaunchDate === "string") {
		patchFields.targetLaunchDate = body.targetLaunchDate.trim();
	}
	if (typeof body.billingEmail === "string") {
		patchFields.billingEmail = body.billingEmail.trim();
	}
	if (typeof body.poNumber === "string") {
		patchFields.poNumber = body.poNumber.trim();
	}
	if (typeof body.billingAddress === "string") {
		patchFields.billingAddress = body.billingAddress.trim();
	}

	const effectiveCtaUrl =
		typeof patchFields.ctaUrl === "string" ? patchFields.ctaUrl : "";
	const effectiveLaunchDate =
		typeof patchFields.targetLaunchDate === "string"
			? patchFields.targetLaunchDate
			: "";
	const effectiveTalkingPoints =
		typeof patchFields.adTalkingPoints === "string"
			? patchFields.adTalkingPoints
			: "";

	const summaryLines = [
		effectiveCtaUrl ? `CTA / UTM Link: ${effectiveCtaUrl}` : "",
		effectiveLaunchDate
			? `Target Launch / Episode Date: ${effectiveLaunchDate}`
			: "",
		effectiveTalkingPoints
			? `Ad-Read & Talking Points:\n${effectiveTalkingPoints}`
			: "",
	].filter(Boolean);

	if (summaryLines.length > 0) {
		patchFields.guestQuestions = summaryLines.join("\n\n");
	}

	const billingEmail =
		typeof patchFields.billingEmail === "string"
			? patchFields.billingEmail
			: "";
	if (billingEmail.includes("@")) {
		const existingAllowed = Array.isArray(doc.allowedEmails)
			? doc.allowedEmails
			: [];
		patchFields.allowedEmails = Array.from(
			new Set(
				[
					...existingAllowed,
					doc.contactEmail,
					billingEmail.toLowerCase(),
				].filter(Boolean),
			),
		);
	}

	await client.patch(doc._id).set(patchFields).commit();

	return new Response(
		JSON.stringify({
			ok: true,
			message: "Sponsorship details saved",
		}),
		{ status: 200, headers: { "Content-Type": "application/json" } },
	);
};
