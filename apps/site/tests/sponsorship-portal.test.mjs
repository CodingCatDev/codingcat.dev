import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { loadModule } from "./helpers.mjs";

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
});
