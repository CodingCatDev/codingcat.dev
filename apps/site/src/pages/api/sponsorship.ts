import { env } from "cloudflare:workers";
import type { APIRoute } from "astro";
import { sendCodingCatEmail } from "@/lib/email";
import { createGoogleCalendarBookingEvent } from "@/lib/google-calendar";
import { createPortalSessionCookieHeader } from "@/lib/portal-security";
import {
	getSanityServerClient,
	resolveSponsorTier,
} from "@/lib/sanity/write-client";
import {
	createStripeMilestoneCheckout,
	createStripeMilestoneInvoice,
} from "@/lib/stripe";

interface SponsorshipPayload {
	name?: string;
	fullName?: string;
	email?: string;
	company?: string;
	companyName?: string;
	website?: string;
	tier?: string | string[];
	sponsorshipTier?: string | string[];
	paymentPreference?: "checkout" | "invoice";
	daysUntilDue?: number | string;
	budget?: string;
	billingEmail?: string;
	poNumber?: string;
	billingAddress?: string;
	kickoffSlotStartAt?: string;
	message?: string;
}

export const POST: APIRoute = async ({ request, url }) => {
	let data: SponsorshipPayload = {};
	const contentType = request.headers.get("content-type") ?? "";

	if (contentType.includes("application/json")) {
		try {
			data = (await request.json()) as SponsorshipPayload;
		} catch {
			return new Response(
				JSON.stringify({ success: false, message: "Invalid JSON payload" }),
				{
					status: 400,
					headers: { "Content-Type": "application/json" },
				},
			);
		}
	} else if (
		contentType.includes("application/x-www-form-urlencoded") ||
		contentType.includes("multipart/form-data")
	) {
		try {
			const formData = await request.formData();
			const formObj: Record<string, unknown> = {};
			for (const [key, value] of formData.entries()) {
				if (typeof value === "string") {
					formObj[key] = value;
				}
			}
			data = formObj as SponsorshipPayload;
		} catch {
			return new Response(
				JSON.stringify({ success: false, message: "Invalid form payload" }),
				{
					status: 400,
					headers: { "Content-Type": "application/json" },
				},
			);
		}
	} else {
		try {
			const text = await request.text();
			data = JSON.parse(text) as SponsorshipPayload;
		} catch {
			return new Response(
				JSON.stringify({
					success: false,
					message: "Unsupported Content-Type or invalid payload",
				}),
				{
					status: 400,
					headers: { "Content-Type": "application/json" },
				},
			);
		}
	}

	const name = (data.name ?? data.fullName)?.trim();
	const email = data.email?.trim();
	const company =
		(data.company ?? data.companyName)?.trim() || name || "Sponsor Partner";
	const website = data.website?.trim();
	const rawTier = data.tier ?? data.sponsorshipTier;
	const paymentPreference =
		data.paymentPreference === "invoice" ? "invoice" : "checkout";
	const daysUntilDue = Number(data.daysUntilDue) === 30 ? 30 : 15;
	const customBudget = data.budget?.trim();
	const billingEmail = data.billingEmail?.trim();
	const poNumber = data.poNumber?.trim();
	const billingAddress = data.billingAddress?.trim();
	const kickoffSlotStartAt = data.kickoffSlotStartAt?.trim();
	const message = data.message?.trim();

	if (!name) {
		return new Response(
			JSON.stringify({ success: false, message: "Name is required" }),
			{
				status: 400,
				headers: { "Content-Type": "application/json" },
			},
		);
	}

	if (!email || !email.includes("@")) {
		return new Response(
			JSON.stringify({
				success: false,
				message: "A valid email address is required",
			}),
			{
				status: 400,
				headers: { "Content-Type": "application/json" },
			},
		);
	}

	const hasTier =
		(typeof rawTier === "string" && rawTier.trim().length > 0) ||
		(Array.isArray(rawTier) && rawTier.length > 0);

	if (!hasTier) {
		return new Response(
			JSON.stringify({
				success: false,
				message: "Sponsorship tier selection is required",
			}),
			{
				status: 400,
				headers: { "Content-Type": "application/json" },
			},
		);
	}

	const selectedTier = resolveSponsorTier(rawTier);
	const portalToken = `spt_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`;
	const leadId = `private.sponsorLead-${portalToken}`;

	const workerEnv = (env ?? {}) as unknown as Record<
		string,
		string | undefined
	>;
	const fallbackOrigin = url?.origin ?? new URL(request.url).origin;
	const siteUrl = (workerEnv.SITE_URL || fallbackOrigin).replace(/\/$/, "");

	const portalUrl = kickoffSlotStartAt
		? `${siteUrl}/portal/${portalToken}?bookedSlot=${encodeURIComponent(kickoffSlotStartAt)}`
		: `${siteUrl}/portal/${portalToken}`;

	// 1. Optional 15-min Sponsor Kickoff Call booking if slot pre-selected on /sponsorships
	let calendarEventUrl: string | undefined;
	if (kickoffSlotStartAt) {
		try {
			const calResult = await createGoogleCalendarBookingEvent({
				guestName: name,
				guestEmail: email,
				company,
				track: "sponsor-kickoff",
				startAt: kickoffSlotStartAt,
				durationMinutes: 15,
				topics:
					message ||
					`15-Min Sponsor Kickoff: ${selectedTier.name} ($${selectedTier.priceUsd})`,
				portalUrl,
			});
			calendarEventUrl = calResult.htmlLink || calResult.addToCalendarUrl;
		} catch {
			// Non-fatal
		}
	}

	// 2. Stripe Invoice (for Finance Approval) or 100% Checkout session
	let stripeDepositCheckoutUrl: string | undefined;
	let stripeDepositInvoiceId: string | undefined;
	let stripeDepositInvoiceUrl: string | undefined;
	let stripeDepositInvoicePdfUrl: string | undefined;
	let stripeDepositInvoiceNumber: string | undefined;

	if (paymentPreference === "invoice") {
		try {
			const invoice = await createStripeMilestoneInvoice({
				leadId,
				portalToken,
				companyName: company,
				contactEmail: email,
				...(billingEmail ? { billingEmail } : {}),
				...(poNumber ? { poNumber } : {}),
				...(billingAddress ? { billingAddress } : {}),
				packageName: selectedTier.name,
				milestone: "full",
				amountCents: selectedTier.totalAmountCents,
				siteUrl,
				daysUntilDue,
			});
			if (invoice) {
				stripeDepositInvoiceId = invoice.invoiceId;
				stripeDepositInvoiceUrl = invoice.hostedInvoiceUrl;
				stripeDepositInvoicePdfUrl = invoice.invoicePdfUrl;
				stripeDepositInvoiceNumber = invoice.invoiceNumber;
			}
		} catch {
			// Non-fatal if Stripe is not configured in local dev
		}
	}

	if (!stripeDepositInvoiceUrl) {
		try {
			const checkout = await createStripeMilestoneCheckout({
				leadId,
				portalToken,
				companyName: company,
				contactEmail: email,
				packageName: selectedTier.name,
				milestone: "full",
				amountCents: selectedTier.totalAmountCents,
				siteUrl,
			});
			stripeDepositCheckoutUrl = checkout?.checkoutUrl;
		} catch {
			// Non-fatal if Stripe is not configured in local dev
		}
	}

	const allowedEmails = Array.from(
		new Set(
			[email, ...(billingEmail ? [billingEmail] : [])].map((e) =>
				e.toLowerCase(),
			),
		),
	);

	// 3. Persist sponsorLead directly in Sanity
	const { client, canWrite } = getSanityServerClient();
	if (canWrite) {
		try {
			await client.createOrReplace({
				_id: leadId,
				_type: "sponsorLead",
				companyName: company,
				contactName: name,
				contactEmail: email,
				allowedEmails,
				...(website ? { website } : {}),
				...(customBudget ? { customBudget } : {}),
				...(billingEmail ? { billingEmail } : {}),
				...(poNumber ? { poNumber } : {}),
				...(billingAddress ? { billingAddress } : {}),
				portalToken,
				portalMode:
					stripeDepositInvoiceUrl || stripeDepositCheckoutUrl
						? "deal_room"
						: "proposal",
				showBilling: Boolean(
					stripeDepositInvoiceUrl || stripeDepositCheckoutUrl,
				),
				source: "inbound",
				paymentTerms:
					paymentPreference === "invoice" ? `net${daysUntilDue}` : "upfront",
				status: kickoffSlotStartAt
					? "booked"
					: stripeDepositInvoiceUrl || stripeDepositCheckoutUrl
						? "deposit_sent"
						: "new",
				rateCard: selectedTier.id,
				totalAmountCents: selectedTier.totalAmountCents,
				depositAmountCents: 0,
				balanceAmountCents: 0,
				...(stripeDepositCheckoutUrl ? { stripeDepositCheckoutUrl } : {}),
				...(stripeDepositInvoiceId ? { stripeDepositInvoiceId } : {}),
				...(stripeDepositInvoiceUrl ? { stripeDepositInvoiceUrl } : {}),
				...(stripeDepositInvoicePdfUrl ? { stripeDepositInvoicePdfUrl } : {}),
				...(stripeDepositInvoiceNumber ? { stripeDepositInvoiceNumber } : {}),
				intent:
					message ||
					`Selected package: ${selectedTier.name} ($${selectedTier.priceUsd})`,
				deliverables: selectedTier.deliverables.map((d, idx) => ({
					_key: `deliv-${idx}`,
					title: d.title,
					channel: d.channel,
					status: "pending",
				})),
				lastEmailAt: new Date().toISOString(),
			});
		} catch {
			// Fallback to stateless Deal Room params if write token lacks permissions
		}
	}

	// 4. Fire-and-forget notification email via Cloudflare Email Routing if bound
	await sendCodingCatEmail({
		to: "alex@codingcat.dev",
		subject: `[CodingCat.dev Sponsor Inquiry] ${company} (${selectedTier.name}, $${selectedTier.priceUsd})`,
		text: [
			"New Sponsorship Inquiry on CodingCat.dev",
			`Company: ${company}`,
			`Contact: ${name} <${email}>`,
			`Package: ${selectedTier.name} ($${selectedTier.priceUsd} total, ${paymentPreference === "invoice" ? `NET ${daysUntilDue} Invoice` : "100% Card/ACH"})`,
			...(customBudget ? [`Custom Budget / Scope: ${customBudget}`] : []),
			...(billingEmail ? [`Billing / AP Email: ${billingEmail}`] : []),
			...(poNumber ? [`PO Number: ${poNumber}`] : []),
			...(stripeDepositInvoiceUrl
				? [`Stripe Invoice URL: ${stripeDepositInvoiceUrl}`]
				: []),
			...(kickoffSlotStartAt
				? [`15-Min Kickoff Slot Booked: ${kickoffSlotStartAt}`]
				: []),
			...(calendarEventUrl ? [`Calendar Event: ${calendarEventUrl}`] : []),
			`Deal Room URL: ${portalUrl}`,
			`Message: ${message || "(none)"}`,
		].join("\n"),
	});

	const sessionCookie = await createPortalSessionCookieHeader({
		token: portalToken,
		email,
		isHttps: siteUrl.startsWith("https://"),
	});

	return new Response(
		JSON.stringify({
			success: true,
			message: "Inquiry received",
			inquiryId: leadId,
			dealId: leadId,
			portalToken,
			portalUrl,
			dealRoomUrl: portalUrl,
			kickoffSlotStartAt,
			calendarEventUrl,
			totalAmountUsd: selectedTier.priceUsd,
			paymentPreference,
			stripeDepositCheckoutUrl,
			stripeDepositInvoiceUrl,
			stripeDepositInvoicePdfUrl,
			stripeDepositInvoiceNumber,
		}),
		{
			status: 200,
			headers: {
				"Content-Type": "application/json",
				"Set-Cookie": sessionCookie,
			},
		},
	);
};
