import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import { loadModule, SRC_DIR } from "./helpers.mjs";

describe("Sponsorship Tiers, Invoice & Deal Room Session", () => {
	it("1.10 SPONSOR_PACKAGE_TIERS includes 8th custom-hackathon tier and resolves hackathon/custom inquiries", () => {
		const writeClient = loadModule("src/lib/sanity/write-client.ts");
		assert.equal(writeClient.SPONSOR_PACKAGE_TIERS.length, 8);
		const customTier = writeClient.SPONSOR_PACKAGE_TIERS.find(
			(t) => t.id === "custom-hackathon",
		);
		assert.ok(customTier, "Must include custom-hackathon tier");
		assert.equal(customTier.isCustom, true);
		assert.equal(
			writeClient.resolveSponsorTier("hackathon").id,
			"custom-hackathon",
		);
		assert.equal(
			writeClient.resolveSponsorTier("Custom Event").id,
			"custom-hackathon",
		);
		assert.equal(
			writeClient.resolveSponsorTier("custom-hackathon").id,
			"custom-hackathon",
		);
	});

	it("1.11 /api/sponsorship sets cc_portal_session cookie accepted by verifyPortalRequestAuth", async () => {
		const sponsorshipModule = loadModule("src/pages/api/sponsorship.ts");
		const portalSecurity = loadModule("src/lib/portal-security.ts");
		const res = await sponsorshipModule.POST({
			request: new Request("https://codingcat.dev/api/sponsorship", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					name: "Hackathon Sponsor",
					email: "devrel@acme.dev",
					company: "Acme Dev",
					tier: "Custom / Hackathon / Event Sponsorship",
					paymentPreference: "invoice",
					budget: "$1,500",
				}),
			}),
		});
		assert.equal(res.status, 200);
		const json = await res.json();
		assert.ok(json.portalToken, "Must return portalToken");
		const setCookie = res.headers.get("set-cookie") || "";
		assert.ok(
			setCookie.includes("cc_portal_session="),
			"Must set cc_portal_session cookie",
		);
		const cookiePair = setCookie.split(";")[0];
		const portalReq = new Request(
			`https://codingcat.dev/portal/${json.portalToken}`,
			{ headers: { Cookie: cookiePair } },
		);
		const auth = await portalSecurity.verifyPortalRequestAuth({
			request: portalReq,
			url: new URL(portalReq.url),
			token: json.portalToken,
			allowedEmails: ["devrel@acme.dev"],
		});
		assert.equal(auth.authorized, true);
		assert.equal(auth.verifiedEmail, "devrel@acme.dev");
	});

	it("1.12 /api/portal/sponsor-details validates required token", async () => {
		const detailsModule = loadModule("src/pages/api/portal/sponsor-details.ts");
		assert.equal(typeof detailsModule.POST, "function");
		const res = await detailsModule.POST({
			request: new Request("https://codingcat.dev/api/portal/sponsor-details", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({ ctaUrl: "https://acme.dev" }),
			}),
			url: new URL("https://codingcat.dev/api/portal/sponsor-details"),
		});
		assert.equal(res.status, 400);
	});

	it("1.13 Minimal negotiating / outreach sponsorLead resolves to proposal mode with zero billing chrome and zero leaked internal fields", () => {
		const portalMod = loadModule("src/lib/sponsor-portal.ts");
		const minimalTailscaleDoc = {
			_id: "private.sponsorLead-spt_tailscale_a7c4e291f3b8",
			portalToken: "spt_tailscale_a7c4e291f3b8",
			companyName: "Tailscale",
			contactName: "Tiana He",
			contactEmail: "tiana@tailscale.com",
			website: "https://tailscale.com",
			status: "negotiating",
			notes: "INTERNAL: Private home address and Gmail thread context",
			threadId: "1a27b7b743f80459",
			billingEmail: "ap@tailscale.com",
			poNumber: "PO-SECRET-99",
			billingAddress: "123 Private Way",
			totalAmountCents: null,
			deliverables: null,
		};

		const view =
			portalMod.sanitizeSponsorLeadForPublicView(minimalTailscaleDoc);
		assert.equal(view.portalMode, "proposal");
		assert.equal(view.showBillingSection, false);
		assert.equal(view.totalAmountCents, null);
		assert.deepEqual(view.deliverables, []);
		assert.equal(view.contactFirstName, "Tiana");

		const serialized = JSON.stringify(view);
		assert.ok(!serialized.includes("INTERNAL:"), "Must never leak notes");
		assert.ok(
			!serialized.includes("1a27b7b743f80459"),
			"Must never leak threadId",
		);
		assert.ok(
			!serialized.includes("tiana@tailscale.com"),
			"Must never leak contactEmail",
		);
		assert.ok(
			!serialized.includes("ap@tailscale.com"),
			"Must never leak billingEmail",
		);
		assert.ok(!serialized.includes("PO-SECRET-99"), "Must never leak poNumber");

		// Outreach doc with status deposit_sent but no actual invoice stays in proposal mode
		const outreachDepositSent = portalMod.sanitizeSponsorLeadForPublicView({
			...minimalTailscaleDoc,
			status: "deposit_sent",
		});
		assert.equal(outreachDepositSent.portalMode, "proposal");
		assert.equal(outreachDepositSent.showBillingSection, false);
	});

	it("1.14 Creative-intake mode (assets_pending / active / ?mode=assets) hides billing when no invoice is open and tracks checklist", () => {
		const portalMod = loadModule("src/lib/sponsor-portal.ts");
		const rushOrderDoc = {
			portalToken: "spt_rushordertees_9f3c2a7e4b81",
			companyName: "RushOrderTees",
			contactName: "Casey Corradin",
			contactEmail: "c.corradin@printfly.com",
			status: "assets_pending",
			totalAmountCents: 80000,
			adTalkingPoints: "Mention soft ringspun crew tees and fast turnaround.",
			ctaUrl: "https://www.rushordertees.com/?utm_source=codingcat",
			targetLaunchDate: "January 2027",
			sharedAssets: [{ title: "rushordertees-logo.svg", category: "logo" }],
			deliverables: [
				{
					title: "Sponsor of the Month Ad Read #1",
					channel: "youtube",
					status: "pending",
				},
			],
		};

		const intakeView = portalMod.sanitizeSponsorLeadForPublicView(rushOrderDoc);
		assert.equal(intakeView.portalMode, "assets");
		assert.equal(intakeView.showBillingSection, false);
		assert.equal(intakeView.receivedChecklist.hasLogo, true);
		assert.equal(intakeView.receivedChecklist.hasTalkingPoints, true);
		assert.equal(intakeView.receivedChecklist.hasCtaUrl, true);
		assert.equal(intakeView.receivedChecklist.hasLaunchDate, true);
		assert.equal(intakeView.receivedChecklist.receivedCount, 4);

		// ?mode=assets override works on negotiating docs too
		const queryOverride = portalMod.sanitizeSponsorLeadForPublicView(
			{ ...rushOrderDoc, status: "negotiating" },
			{ queryMode: "assets" },
		);
		assert.equal(queryOverride.portalMode, "assets");
		assert.equal(queryOverride.showBillingSection, false);
	});

	it("1.15 Deal Room / Billing mode activates when an invoice exists or showBilling is enabled", () => {
		const portalMod = loadModule("src/lib/sponsor-portal.ts");
		const invoicedDoc = {
			portalToken: "spt_invoiced_12345678",
			companyName: "Acme Cloud",
			contactName: "Jordan Lee",
			status: "deposit_sent",
			rateCard: "sponsor-of-the-month",
			totalAmountCents: 80000,
			stripeDepositInvoiceUrl: "https://invoice.stripe.com/i/acct_123/test_inv",
			stripeDepositInvoicePdfUrl: "https://pay.stripe.com/invoice/acct_123/pdf",
		};

		const dealView = portalMod.sanitizeSponsorLeadForPublicView(invoicedDoc);
		assert.equal(dealView.portalMode, "deal_room");
		assert.equal(dealView.hasInvoiceOrPayment, true);
		assert.equal(dealView.showBillingSection, true);

		// Public view-model still never exposes private Stripe invoice URLs before verification
		const serialized = JSON.stringify(dealView);
		assert.ok(
			!serialized.includes("invoice.stripe.com"),
			"Invoice URLs must be gated behind verification",
		);

		// Explicit showBilling=true also exposes billing section
		const forcedBilling = portalMod.sanitizeSponsorLeadForPublicView({
			portalToken: "spt_forced_1234",
			companyName: "Acme Cloud",
			status: "active",
			showBilling: true,
		});
		assert.equal(forcedBilling.portalMode, "assets");
		assert.equal(forcedBilling.showBillingSection, true);
	});

	it("1.16 SponsorPortalView and /api/stripe/milestone enforce inline verification and zero em-dashes", () => {
		const viewSrc = fs.readFileSync(
			path.resolve(SRC_DIR, "components/SponsorPortalView.astro"),
			"utf-8",
		);
		assert.ok(viewSrc.includes("Confirm &amp; Request Invoice"));
		assert.ok(viewSrc.includes("Creative Handoff Checklist"));
		assert.ok(viewSrc.includes("Billing, Invoices &amp; Finance Approval"));
		const forbiddenDashRe = /[\u2014\u2013]| \x2d\x2d /;
		assert.ok(
			!forbiddenDashRe.test(viewSrc),
			"SponsorPortalView must contain zero em-dashes",
		);

		const milestoneSrc = fs.readFileSync(
			path.resolve(SRC_DIR, "pages/api/stripe/milestone.ts"),
			"utf-8",
		);
		assert.ok(milestoneSrc.includes("verifyPortalRequestAuth"));
	});
});
