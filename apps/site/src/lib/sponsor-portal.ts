import { resolveSponsorTier } from "@/lib/sanity/write-client";

export type SponsorPortalMode = "proposal" | "assets" | "deal_room";

export interface SafeSponsorDeliverable {
	title: string;
	channel?: string;
	status: string;
	url?: string;
	views?: number;
}

export interface SafeSponsorReceivedChecklist {
	hasLogo: boolean;
	hasTalkingPoints: boolean;
	hasCtaUrl: boolean;
	hasLaunchDate: boolean;
	receivedCount: number;
	totalItems: number;
	assetCount: number;
	assetLabels: string[];
}

export interface SafeSponsorPublicView {
	portalToken: string;
	companyName: string;
	contactFirstName: string;
	website?: string;
	status: string;
	statusLabel: string;
	packageName: string;
	packageDescription: string;
	rateCard?: string;
	totalAmountCents: number | null;
	customBudget?: string;
	billingProvider: string;
	targetLaunchDate?: string;
	deliverables: SafeSponsorDeliverable[];
	receivedChecklist: SafeSponsorReceivedChecklist;
	hasInvoiceOrPayment: boolean;
	isPaid: boolean;
	portalMode: SponsorPortalMode;
	showBillingSection: boolean;
}

/**
 * Audience figures shared verbatim across /sponsorships and /portal/[token].
 */
export const SPONSOR_AUDIENCE_METRICS = {
	subscribers: "62.5K+",
	totalViews: "405K+",
	tier1GeoShare: "21.1%",
	shortPlatforms: "7 Platforms",
} as const;

export function hasOpenOrPaidInvoice(
	doc: Record<string, unknown> | null | undefined,
): boolean {
	if (!doc || typeof doc !== "object") {
		return false;
	}
	return Boolean(
		doc.stripeDepositInvoiceUrl ||
			doc.stripeDepositInvoicePdfUrl ||
			doc.stripeDepositInvoiceId ||
			doc.stripeBalanceInvoiceUrl ||
			doc.stripeBalanceInvoiceId ||
			doc.stripeDepositCheckoutUrl ||
			doc.stripeBalanceCheckoutUrl ||
			doc.depositPaidAt ||
			doc.balancePaidAt,
	);
}

export function resolveSponsorPortalMode(opts: {
	status?: string | null;
	portalMode?: string | null;
	queryMode?: string | null;
	showBilling?: boolean | null;
	hasInvoiceOrPayment?: boolean;
}): SponsorPortalMode {
	const qm = (opts.queryMode || "").trim().toLowerCase();
	if (qm === "assets" || qm === "intake" || qm === "creative") {
		return "assets";
	}
	if (qm === "proposal" || qm === "overview") {
		return "proposal";
	}
	if (qm === "billing" || qm === "deal_room" || qm === "deal-room") {
		return "deal_room";
	}

	const pm = (opts.portalMode || "").trim().toLowerCase();
	if (pm === "assets") {
		return "assets";
	}
	if (pm === "proposal") {
		return "proposal";
	}
	if (pm === "deal_room") {
		return "deal_room";
	}

	const status = (opts.status || "new").trim().toLowerCase();
	const hasInvoice = Boolean(opts.hasInvoiceOrPayment);
	const forceBilling = Boolean(opts.showBilling);

	if (status === "assets_pending" || status === "active") {
		return "assets";
	}

	if (
		status === "new" ||
		status === "contacted" ||
		status === "replied" ||
		status === "negotiating"
	) {
		return "proposal";
	}

	// Outreach records marked deposit_sent before an invoice actually exists
	// should stay in clean proposal mode rather than rendering an empty billing room.
	if (status === "deposit_sent" && !hasInvoice && !forceBilling) {
		return "proposal";
	}

	if (hasInvoice || forceBilling) {
		return "deal_room";
	}

	return "assets";
}

export function shouldShowBillingSection(opts: {
	mode: SponsorPortalMode;
	hasInvoiceOrPayment: boolean;
	showBilling?: boolean | null;
}): boolean {
	if (opts.hasInvoiceOrPayment || Boolean(opts.showBilling)) {
		return true;
	}
	return opts.mode === "deal_room";
}

export function extractSafeContactFirstName(raw?: string | null): string {
	const clean = (raw || "").trim();
	if (!clean) {
		return "";
	}
	const first = clean.split(/\s+/)[0] || "";
	return first.replace(/[^A-Za-z0-9'-]/g, "").slice(0, 40);
}

function formatStatusLabel(status: string, mode: SponsorPortalMode): string {
	switch (status) {
		case "negotiating":
		case "new":
		case "contacted":
		case "replied":
			return mode === "assets" ? "Creative Handoff" : "Proposal Overview";
		case "assets_pending":
			return "Creative Assets Needed";
		case "active":
		case "booked":
			return "Active Campaign";
		case "deposit_sent":
			return mode === "proposal" ? "Proposal Overview" : "Invoice Open";
		case "deposit_paid":
			return "Deposit Received";
		case "balance_sent":
			return "Balance Invoice Open";
		case "paid":
			return "Paid in Full";
		default:
			return mode === "assets"
				? "Creative Intake"
				: mode === "deal_room"
					? "Deal Room"
					: "Proposal Overview";
	}
}

/**
 * Builds a strictly allowlisted public view-model for a sponsorLead document.
 * Guarantees internal CRM fields (`notes`, `threadId`, `contactEmail`,
 * `billingEmail`, `poNumber`, `billingAddress`, `allowedEmails`, private asset URLs,
 * and Stripe hosted invoice URLs) are never exposed to unauthenticated browsers.
 */
export function sanitizeSponsorLeadForPublicView(
	doc: Record<string, any>,
	opts?: { queryMode?: string | null },
): SafeSponsorPublicView {
	const status =
		typeof doc.status === "string" && doc.status.trim()
			? doc.status.trim().toLowerCase()
			: "new";
	const hasInvoiceOrPayment = hasOpenOrPaidInvoice(doc);
	const showBilling = Boolean(doc.showBilling);
	const portalMode = resolveSponsorPortalMode({
		status,
		portalMode: typeof doc.portalMode === "string" ? doc.portalMode : undefined,
		queryMode: opts?.queryMode,
		showBilling,
		hasInvoiceOrPayment,
	});
	const showBillingSection = shouldShowBillingSection({
		mode: portalMode,
		hasInvoiceOrPayment,
		showBilling,
	});

	const rawDeliverables = Array.isArray(doc.deliverables)
		? doc.deliverables
		: [];
	const deliverables: SafeSponsorDeliverable[] = rawDeliverables
		.filter(
			(d: any) => d && typeof d.title === "string" && d.title.trim().length > 0,
		)
		.map((d: any) => ({
			title: String(d.title).trim(),
			...(typeof d.channel === "string" && d.channel.trim()
				? { channel: d.channel.trim() }
				: {}),
			status:
				typeof d.status === "string" && d.status.trim()
					? d.status.trim()
					: "planned",
			...(typeof d.url === "string" && d.url.trim().startsWith("http")
				? { url: d.url.trim() }
				: {}),
			...(typeof d.views === "number" && d.views > 0 ? { views: d.views } : {}),
		}));

	const totalAmountCents =
		typeof doc.totalAmountCents === "number" && doc.totalAmountCents > 0
			? doc.totalAmountCents
			: null;

	let packageName = "Custom Sponsorship Partnership";
	let packageDescription =
		"Tailored multi-channel developer campaign across CodingCat.dev YouTube, podcast episodes, and technical guides.";

	if (typeof doc.rateCard === "string" && doc.rateCard.trim()) {
		const matchedTier = resolveSponsorTier(doc.rateCard);
		packageName = matchedTier.name;
		packageDescription = matchedTier.description;
	} else if (
		deliverables.some((d) =>
			d.title.toLowerCase().includes("sponsor of the month"),
		)
	) {
		packageName = "Sponsor of the Month (4x Ads)";
		packageDescription =
			"Four integrated host-read placements across CodingCat.dev YouTube episodes and podcast feeds.";
	}

	const sharedAssets = Array.isArray(doc.sharedAssets) ? doc.sharedAssets : [];
	const hasLogo = sharedAssets.some(
		(a: any) =>
			a &&
			(a.category === "logo" ||
				/\.(svg|png|webp)$/i.test(String(a.title || ""))),
	);
	const hasTalkingPoints =
		typeof doc.adTalkingPoints === "string" &&
		doc.adTalkingPoints.trim().length > 0;
	const hasCtaUrl =
		typeof doc.ctaUrl === "string" && doc.ctaUrl.trim().length > 0;
	const hasLaunchDate =
		typeof doc.targetLaunchDate === "string" &&
		doc.targetLaunchDate.trim().length > 0;
	const receivedCount = [
		hasLogo,
		hasTalkingPoints,
		hasCtaUrl,
		hasLaunchDate,
	].filter(Boolean).length;

	const assetLabels = sharedAssets
		.filter((a: any) => a && typeof a.title === "string" && a.title.trim())
		.map((a: any) => String(a.title).trim())
		.slice(0, 12);

	const isPaid = Boolean(doc.balancePaidAt) || status === "paid";

	return {
		portalToken: typeof doc.portalToken === "string" ? doc.portalToken : "",
		companyName:
			typeof doc.companyName === "string" && doc.companyName.trim()
				? doc.companyName.trim()
				: "Sponsor Partner",
		contactFirstName: extractSafeContactFirstName(doc.contactName),
		website:
			typeof doc.website === "string" && doc.website.trim().startsWith("http")
				? doc.website.trim()
				: undefined,
		status,
		statusLabel: formatStatusLabel(status, portalMode),
		packageName,
		packageDescription,
		rateCard:
			typeof doc.rateCard === "string" && doc.rateCard.trim()
				? doc.rateCard.trim()
				: undefined,
		totalAmountCents,
		customBudget:
			typeof doc.customBudget === "string" && doc.customBudget.trim()
				? doc.customBudget.trim()
				: undefined,
		billingProvider:
			doc.billingProvider === "passionfroot" || doc.source === "passionfroot"
				? "passionfroot"
				: "stripe",
		targetLaunchDate: hasLaunchDate
			? String(doc.targetLaunchDate).trim()
			: undefined,
		deliverables,
		receivedChecklist: {
			hasLogo,
			hasTalkingPoints,
			hasCtaUrl,
			hasLaunchDate,
			receivedCount,
			totalItems: 4,
			assetCount: sharedAssets.length,
			assetLabels,
		},
		hasInvoiceOrPayment,
		isPaid,
		portalMode,
		showBillingSection,
	};
}
