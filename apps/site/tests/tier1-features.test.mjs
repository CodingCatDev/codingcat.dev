import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { describe, it } from "node:test";
import {
	createMockSanityContext,
	loadBaseline,
	loadModule,
	SITE_ROOT,
	SRC_DIR,
} from "./helpers.mjs";

describe("Tier 1 - Feature Coverage", () => {
	// ── 1. Public Content Routes ──────────────────────────────────────────
	describe("Public Content Routes", () => {
		it("1.1 Core page files exist in src/pages/", () => {
			const requiredPages = [
				"index.astro",
				"404.astro",
				"[slug].astro",
				"blog/index.astro",
				"blog/page/[num].astro",
				"post/[slug].astro",
				"podcasts/index.astro",
				"podcasts/page/[num].astro",
				"podcast/[slug].astro",
				"authors/page/[num].astro",
				"author/[slug].astro",
				"guests/page/[num].astro",
				"guest/[slug].astro",
				"sponsors/page/[num].astro",
				"sponsor/[slug].astro",
				"search.astro",
				"sponsorships.astro",
			];

			for (const p of requiredPages) {
				const fullPath = path.resolve(SRC_DIR, "pages", p);
				assert.ok(
					fs.existsSync(fullPath),
					`Required page ${p} should exist on disk`,
				);
			}
		});

		it("1.2 [slug].astro catch-all handles page documents and 404s missing slugs", () => {
			const slugFile = fs.readFileSync(
				path.resolve(SRC_DIR, "pages/[slug].astro"),
				"utf-8",
			);
			assert.ok(
				slugFile.includes("pageQuery"),
				"[slug].astro must load pageQuery",
			);
			assert.ok(
				slugFile.includes("return new Response(null, { status: 404 });"),
				"[slug].astro must return 404 when document is not found",
			);
			assert.ok(
				slugFile.includes("PortableTextContent"),
				"[slug].astro must render PortableTextContent",
			);
		});

		it("1.3 Pagination routes use resolvePage helper with numeric bounds", () => {
			const blogNumFile = fs.readFileSync(
				path.resolve(SRC_DIR, "pages/blog/page/[num].astro"),
				"utf-8",
			);
			assert.ok(
				blogNumFile.includes("resolvePage"),
				"Blog pagination must import resolvePage",
			);
			assert.ok(
				blogNumFile.includes("Astro.params.num"),
				"Blog pagination must read num param",
			);

			const podcastsNumFile = fs.readFileSync(
				path.resolve(SRC_DIR, "pages/podcasts/page/[num].astro"),
				"utf-8",
			);
			assert.ok(
				podcastsNumFile.includes("resolvePage"),
				"Podcasts pagination must import resolvePage",
			);
		});

		it("1.4 Detail routes verify document existence and return 404 on missing entity", () => {
			const postFile = fs.readFileSync(
				path.resolve(SRC_DIR, "pages/post/[slug].astro"),
				"utf-8",
			);
			assert.ok(
				postFile.includes("return new Response(null, { status: 404 });"),
				"post/[slug].astro must 404 missing posts",
			);

			const podcastFile = fs.readFileSync(
				path.resolve(SRC_DIR, "pages/podcast/[slug].astro"),
				"utf-8",
			);
			assert.ok(
				podcastFile.includes("return new Response(null, { status: 404 });"),
				"podcast/[slug].astro must 404 missing podcasts",
			);
		});

		it("1.5 404 page exists and renders BaseLayout with title and status", () => {
			const errPage = fs.readFileSync(
				path.resolve(SRC_DIR, "pages/404.astro"),
				"utf-8",
			);
			assert.ok(
				errPage.includes("BaseLayout"),
				"404.astro must render BaseLayout",
			);
			assert.ok(
				errPage.includes("Page not found"),
				"404.astro must declare Page not found",
			);
			assert.ok(
				errPage.includes("Astro.response.status = 404;"),
				"404.astro must set status = 404",
			);
			assert.ok(
				errPage.includes("This page wandered off"),
				"404.astro must render error message",
			);
		});

		it("1.6 Route resolution contract check: /search is noindex and /sponsorships exists as dedicated route", () => {
			const searchPageExists = fs.existsSync(
				path.resolve(SRC_DIR, "pages/search.astro"),
			);
			const sponsorshipsPageExists = fs.existsSync(
				path.resolve(SRC_DIR, "pages/sponsorships.astro"),
			);
			assert.ok(searchPageExists, "search.astro exists");
			assert.ok(sponsorshipsPageExists, "sponsorships.astro exists");

			const searchSrc = fs.readFileSync(
				path.resolve(SRC_DIR, "pages/search.astro"),
				"utf-8",
			);
			assert.ok(
				searchSrc.includes('robots="noindex, follow"'),
				"search.astro must emit noindex, follow",
			);

			const sitemapSrc = fs.readFileSync(
				path.resolve(SRC_DIR, "pages/sitemap.xml.ts"),
				"utf-8",
			);
			assert.ok(
				!sitemapSrc.includes('"/search"'),
				"sitemap.xml.ts must exclude /search",
			);
		});

		it("1.7 search.astro and SearchModal render semantic search UI with filters, modal, and breadcrumbs", () => {
			const searchFile =
				fs.readFileSync(path.resolve(SRC_DIR, "pages/search.astro"), "utf-8") +
				"\n" +
				fs.readFileSync(
					path.resolve(SRC_DIR, "components/SearchPlayground.astro"),
					"utf-8",
				);
			const modalFile = fs.readFileSync(
				path.resolve(SRC_DIR, "components/SearchModal.astro"),
				"utf-8",
			);
			const apiFile = fs.readFileSync(
				path.resolve(SRC_DIR, "pages/api/search.ts"),
				"utf-8",
			);
			assert.ok(searchFile.includes("BaseLayout"), "Must use BaseLayout");
			assert.ok(searchFile.includes("Breadcrumbs"), "Must render Breadcrumbs");
			assert.ok(searchFile.includes("search-input"), "Must have search input");
			assert.ok(searchFile.includes("/api/search"), "Must query /api/search");
			assert.ok(
				searchFile.includes('data-type="course"'),
				"Must have course filter",
			);
			assert.ok(
				searchFile.includes('data-type="post"'),
				"Must have post filter",
			);
			assert.ok(
				searchFile.includes('data-type="podcast"'),
				"Must have podcast filter",
			);
			assert.ok(
				searchFile.includes('data-type="youtube"'),
				"Must have youtube filter",
			);
			assert.ok(
				searchFile.includes('data-type="author"'),
				"Must have author filter",
			);
			assert.ok(
				searchFile.includes('data-type="guest"'),
				"Must have guest filter",
			);
			assert.ok(
				searchFile.includes("state-ready"),
				"Must have ready empty state",
			);
			assert.ok(
				modalFile.includes("search-modal"),
				"SearchModal must define modal dialog",
			);
			assert.ok(
				modalFile.includes('data-type="youtube"'),
				"SearchModal must have youtube filter",
			);
			assert.ok(
				apiFile.includes("semanticSearchQuery"),
				"API must utilize semanticSearchQuery",
			);
		});

		it("1.8 sponsorships.astro renders package tiers and inquiry form", () => {
			const sponsorFile = fs.readFileSync(
				path.resolve(SRC_DIR, "pages/sponsorships.astro"),
				"utf-8",
			);
			assert.ok(sponsorFile.includes("BaseLayout"), "Must use BaseLayout");
			assert.ok(sponsorFile.includes("Breadcrumbs"), "Must render Breadcrumbs");
			assert.ok(
				sponsorFile.includes("SPONSOR_PACKAGE_TIERS"),
				"Must render SPONSOR_PACKAGE_TIERS",
			);
			assert.ok(
				sponsorFile.includes("sponsorship-form"),
				"Must include inquiry form",
			);
		});

		it("1.9 /api/sponsorship endpoint validates required fields and handles submissions", async () => {
			const sponsorshipModule = loadModule("src/pages/api/sponsorship.ts");
			assert.equal(typeof sponsorshipModule.POST, "function");

			// Valid JSON submission
			const validRes = await sponsorshipModule.POST({
				request: new Request("https://codingcat.dev/api/sponsorship", {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({
						name: "Jane Dev",
						email: "jane@example.com",
						company: "Tech Corp",
						tier: "Dedicated Video",
						message: "Looking for sponsorship in Q4",
					}),
				}),
			});
			assert.equal(validRes.status, 200);
			const validJson = await validRes.json();
			assert.equal(validJson.success, true);
			assert.equal(validJson.message, "Inquiry received");

			// Valid form-encoded submission
			const formParams = new URLSearchParams({
				name: "John Dev",
				email: "john@example.com",
				tier: "Quick Shout-Out",
			});
			const validFormRes = await sponsorshipModule.POST({
				request: new Request("https://codingcat.dev/api/sponsorship", {
					method: "POST",
					headers: { "Content-Type": "application/x-www-form-urlencoded" },
					body: formParams.toString(),
				}),
			});
			assert.equal(validFormRes.status, 200);
			const formJson = await validFormRes.json();
			assert.equal(formJson.success, true);

			// Missing email returns 400
			const missingEmailRes = await sponsorshipModule.POST({
				request: new Request("https://codingcat.dev/api/sponsorship", {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ name: "Jane Dev", tier: "Dedicated Video" }),
				}),
			});
			assert.equal(missingEmailRes.status, 400);

			// Missing name returns 400
			const missingNameRes = await sponsorshipModule.POST({
				request: new Request("https://codingcat.dev/api/sponsorship", {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({
						email: "jane@example.com",
						tier: "Dedicated Video",
					}),
				}),
			});
			assert.equal(missingNameRes.status, 400);

			// Missing tier returns 400
			const missingTierRes = await sponsorshipModule.POST({
				request: new Request("https://codingcat.dev/api/sponsorship", {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ name: "Jane Dev", email: "jane@example.com" }),
				}),
			});
			assert.equal(missingTierRes.status, 400);
		});
	});

	// ── 2. RSS & JSON Feeds ───────────────────────────────────────────────
	describe("RSS & JSON Feeds", () => {
		const feeds = loadModule("src/lib/feeds.ts");

		it("2.1 buildRss2 produces valid RSS 2.0 with XML declaration and namespaces", () => {
			const mockSanity = createMockSanityContext();
			const now = new Date("2026-08-18T12:00:00Z");
			const xml = feeds.buildRss2({
				origin: "https://codingcat.dev",
				type: "post",
				items: [
					{
						_id: "post-1",
						_type: "post",
						title: "Test Post",
						slug: "test-post",
						excerpt: "A test excerpt",
						date: "2026-08-10T00:00:00Z",
						author: [{ title: "Alex Patterson", slug: "alex-patterson" }],
					},
				],
				now,
				sanity: mockSanity,
			});

			assert.ok(
				xml.startsWith(`<?xml version="1.0" encoding="utf-8"?>`),
				"Must have XML declaration",
			);
			assert.ok(xml.includes(`<rss version="2.0"`), "Must be RSS 2.0");
			assert.ok(
				xml.includes(`xmlns:dc="http://purl.org/dc/elements/1.1/"`),
				"Must declare dc namespace",
			);
			assert.ok(
				xml.includes(
					`xmlns:content="http://purl.org/rss/1.0/modules/content/"`,
				),
				"Must declare content namespace",
			);
			assert.ok(
				xml.includes("<title>CodingCat.dev - post feed</title>"),
				"Must have channel title",
			);
			assert.ok(
				xml.includes("<link>https://codingcat.dev/blog</link>"),
				"Must have channel link",
			);
		});

		it("2.2 buildRss2 wraps title and excerpt in CDATA and preserves Sanity _id as GUID", () => {
			const mockSanity = createMockSanityContext();
			const xml = feeds.buildRss2({
				origin: "https://codingcat.dev",
				type: "post",
				items: [
					{
						_id: "guid-sanity-12345",
						_type: "post",
						title: "Exploring <Next.js> & Astro",
						slug: "exploring-next-astro",
						excerpt: "Comparing <b>frameworks</b>",
						date: "2026-08-10T00:00:00Z",
					},
				],
				now: new Date(),
				sanity: mockSanity,
			});

			assert.ok(
				xml.includes("<title><![CDATA[Exploring <Next.js> & Astro]]></title>"),
				"Title must be CDATA wrapped",
			);
			assert.ok(
				xml.includes(
					"<description><![CDATA[Comparing <b>frameworks</b>]]></description>",
				),
				"Excerpt must be CDATA wrapped",
			);
			assert.ok(
				xml.includes(`<guid isPermaLink="false">guid-sanity-12345</guid>`),
				"Sanity _id must be verbatim GUID with isPermaLink=false",
			);
		});

		it("2.3 buildPodcastRss declares itunes, atom, and podcast namespaces", () => {
			const mockSanity = createMockSanityContext();
			const xml = feeds.buildPodcastRss({
				origin: "https://codingcat.dev",
				type: "podcast",
				items: [],
				now: new Date("2026-08-18T12:00:00Z"),
				sanity: mockSanity,
			});

			assert.ok(
				xml.includes(
					`xmlns:itunes="http://www.itunes.apple.com/dtds/podcast-1.0.dtd"`,
				),
				"Must declare itunes namespace",
			);
			assert.ok(
				xml.includes(`xmlns:atom="http://www.w3.org/2005/Atom"`),
				"Must declare atom namespace",
			);
			assert.ok(
				xml.includes(`xmlns:podcast="https://podcastindex.org/namespace/1.0"`),
				"Must declare podcast namespace",
			);
			assert.ok(
				xml.includes(
					`<atom:link href="https://codingcat.dev/podcasts/rss.xml" rel="self" type="application/rss+xml" />`,
				),
				"Must have atom self link",
			);
			assert.ok(
				xml.includes('<itunes:category text="Technology" />'),
				"Must declare Technology category",
			);
			assert.ok(
				xml.includes("<itunes:explicit>false</itunes:explicit>"),
				"Must declare itunes:explicit",
			);
		});

		it("2.4 buildPodcastRss serializes audio enclosure with url, length, and audio/mpeg type", () => {
			const mockSanity = createMockSanityContext();
			const xml = feeds.buildPodcastRss({
				origin: "https://codingcat.dev",
				type: "podcast",
				items: [
					{
						_id: "pod-1",
						_type: "podcast",
						title: "Episode 1: Astro Migration",
						slug: "episode-1-astro-migration",
						spotify: {
							enclosures: [
								{
									url: "https://anchor.fm/s/123/play/456/audio.mp3",
									length: 12345678,
									type: "audio/mpeg",
								},
							],
							itunes: {
								duration: "00:45:30",
								episodeType: "full",
							},
						},
						season: 2,
						episode: 5,
					},
				],
				now: new Date(),
				sanity: mockSanity,
			});

			assert.ok(
				xml.includes(
					`<enclosure url="https://anchor.fm/s/123/play/456/audio.mp3" length="12345678" type="audio/mpeg" />`,
				),
				"Enclosure tag must match",
			);
			assert.ok(
				xml.includes("<itunes:duration>00:45:30</itunes:duration>"),
				"Duration tag must match",
			);
			assert.ok(
				!xml.includes("<itunes:season>"),
				"Retired season tag must not be emitted",
			);
			assert.ok(
				xml.includes("<itunes:episode>5</itunes:episode>"),
				"Episode tag must match",
			);
		});

		it("2.5 buildJsonFeed outputs JSON Feed version 1 compliant structure", () => {
			const mockSanity = createMockSanityContext();
			const jsonStr = feeds.buildJsonFeed({
				origin: "https://codingcat.dev",
				type: "post",
				items: [
					{
						_id: "json-1",
						_type: "post",
						title: "JSON Feed Test",
						slug: "json-feed-test",
						excerpt: "Summary text",
						date: "2026-08-10T00:00:00Z",
					},
				],
				now: new Date(),
				sanity: mockSanity,
			});

			const feed = JSON.parse(jsonStr);
			assert.equal(feed.version, "https://jsonfeed.org/version/1");
			assert.equal(feed.home_page_url, "https://codingcat.dev/blog");
			assert.equal(feed.feed_url, "https://codingcat.dev/blog/rss.json");
			assert.equal(feed.items.length, 1);
			assert.equal(feed.items[0].id, "json-1");
			assert.equal(
				feed.items[0].url,
				"https://codingcat.dev/post/json-feed-test",
			);
			assert.equal(feed.items[0].title, "JSON Feed Test");
		});

		it("2.6 Feeds enforce FEED_LIMIT constant = 50", () => {
			assert.equal(
				feeds.FEED_LIMIT,
				50,
				"FEED_LIMIT must be 50 to avoid feed bloat",
			);
		});
	});

	// ── 3. Sitemap ────────────────────────────────────────────────────────
	describe("Sitemap", () => {
		const sitemapModule = loadModule("src/pages/sitemap.xml.ts");

		it("3.1 sitemap.xml.ts exports GET handler", () => {
			assert.equal(
				typeof sitemapModule.GET,
				"function",
				"GET handler must be exported",
			);
		});

		it("3.2 Sitemap response includes correct Content-Type and Cache-Control headers", async () => {
			const mockSanity = createMockSanityContext({
				fetchPublished: async () => [],
			});
			const locals = {
				sanity: mockSanity,
				siteUrl: new URL("https://codingcat.dev"),
			};

			const res = await sitemapModule.GET({ locals });
			assert.equal(res.status, 200);
			assert.equal(
				res.headers.get("content-type"),
				"application/xml; charset=utf-8",
			);
			assert.equal(
				res.headers.get("cache-control"),
				"max-age=0, s-maxage=3600",
			);
		});

		it("3.3 Sitemap includes canonical root and /newsletter, excludes /search", async () => {
			const mockSanity = createMockSanityContext({
				fetchPublished: async () => [],
			});
			const locals = {
				sanity: mockSanity,
				siteUrl: new URL("https://codingcat.dev"),
			};

			const res = await sitemapModule.GET({ locals });
			const xml = await res.text();

			assert.ok(
				xml.includes("<loc>https://codingcat.dev/</loc>"),
				"Canonical root URL with trailing slash must be present",
			);
			assert.ok(
				xml.includes("<priority>1</priority>"),
				"Root URL priority must be 1",
			);
			assert.ok(
				xml.includes("<loc>https://codingcat.dev/newsletter</loc>"),
				"/newsletter must be present",
			);
			assert.ok(
				!xml.includes("<loc>https://codingcat.dev/search</loc>"),
				"/search must be excluded from sitemap",
			);
			assert.ok(
				xml.includes("<changefreq>daily</changefreq>"),
				"Homepage changefreq must be daily",
			);
		});

		it("3.4 Sitemap maps page types to /:slug and content types to /:type/:slug", async () => {
			const mockSanity = createMockSanityContext({
				fetchPublished: async () => [
					{
						_type: "page",
						slug: "terms-of-use",
						_updatedAt: "2026-08-01T00:00:00.000Z",
					},
					{
						_type: "post",
						slug: "sample-tutorial",
						_updatedAt: "2026-08-02T00:00:00.000Z",
					},
					{
						_type: "podcast",
						slug: "sample-episode",
						_updatedAt: "2026-08-03T00:00:00.000Z",
					},
				],
			});
			const locals = {
				sanity: mockSanity,
				siteUrl: new URL("https://codingcat.dev"),
			};

			const res = await sitemapModule.GET({ locals });
			const xml = await res.text();

			assert.ok(
				xml.includes("<loc>https://codingcat.dev/terms-of-use</loc>"),
				"page type maps to /terms-of-use",
			);
			assert.ok(
				xml.includes("<loc>https://codingcat.dev/post/sample-tutorial</loc>"),
				"post type maps to /post/sample-tutorial",
			);
			assert.ok(
				xml.includes("<loc>https://codingcat.dev/podcast/sample-episode</loc>"),
				"podcast type maps to /podcast/sample-episode",
			);
		});

		it("3.5 Sitemap conforms to urlset schema xmlns http://www.sitemaps.org/schemas/sitemap/0.9", async () => {
			const mockSanity = createMockSanityContext({
				fetchPublished: async () => [],
			});
			const locals = {
				sanity: mockSanity,
				siteUrl: new URL("https://codingcat.dev"),
			};

			const res = await sitemapModule.GET({ locals });
			const xml = await res.text();
			assert.ok(
				xml.includes(
					`<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">`,
				),
				"Must declare sitemap schema namespace",
			);
		});
	});

	// ── 4. Robots.txt ─────────────────────────────────────────────────────
	describe("Robots.txt", () => {
		const robotsModule = loadModule("src/pages/robots.txt.ts");

		it("4.1 robots.txt.ts exports GET handler", () => {
			assert.equal(
				typeof robotsModule.GET,
				"function",
				"GET handler must be exported",
			);
		});

		it("4.2 Production robots allows root and machine endpoints, omits /api/og/, and disallows /dashboard/ and /guest-portal/", async () => {
			const locals = { siteUrl: new URL("https://codingcat.dev") };
			const res = await robotsModule.GET({ locals });
			const body = await res.text();

			assert.ok(body.includes("User-Agent: *"));
			assert.ok(body.includes("Allow: /"));
			assert.ok(!body.includes("Allow: /api/og/"));
			assert.ok(body.includes("Disallow: /dashboard/"));
			assert.ok(body.includes("Disallow: /guest-portal/"));
			assert.ok(body.includes("Host: https://codingcat.dev"));
			assert.ok(body.includes("Sitemap: https://codingcat.dev/sitemap.xml"));
		});

		it("4.3 Non-production robots disallows all crawling (Disallow: /)", async () => {
			const locals = { siteUrl: new URL("https://codingcatdev.workers.dev") };
			const res = await robotsModule.GET({ locals });
			const body = await res.text();

			assert.ok(body.includes("User-Agent: *"));
			assert.ok(body.includes("Disallow: /"));
			assert.ok(
				!body.includes("Allow: /"),
				"Non-production must not contain Allow: /",
			);
			assert.ok(
				!body.includes("Host:"),
				"Non-production must not contain Host:",
			);
		});

		it("4.4 Robots response headers set text/plain; charset=utf-8 and cache-control", async () => {
			const locals = { siteUrl: new URL("https://codingcat.dev") };
			const res = await robotsModule.GET({ locals });

			assert.equal(res.status, 200);
			assert.equal(
				res.headers.get("content-type"),
				"text/plain; charset=utf-8",
			);
			assert.equal(
				res.headers.get("cache-control"),
				"max-age=0, s-maxage=3600",
			);
		});

		it("4.5 Production output matches baseline robots.txt byte-for-byte", async () => {
			const baseline = loadBaseline("robots.txt");
			const locals = { siteUrl: new URL("https://codingcat.dev") };
			const res = await robotsModule.GET({ locals });
			const body = await res.text();

			assert.equal(
				body.trim(),
				baseline.trim(),
				"Production robots.txt output must match baseline snapshot",
			);
		});
	});

	// ── 5. Strict Social Covers & 2027 Option A2 Static Fallback ───────────
	describe("Strict Social Covers & 2027 Static Fallback", () => {
		const socialCover = loadModule("src/lib/social-cover.ts");

		it("5.1 Legacy /api/og/* Satori endpoints and og-utils are completely removed", () => {
			assert.equal(fs.existsSync(path.resolve(SRC_DIR, "pages/api/og")), false);
			assert.equal(fs.existsSync(path.resolve(SRC_DIR, "lib/og.ts")), false);
			assert.equal(
				fs.existsSync(path.resolve(SRC_DIR, "lib/og-utils.ts")),
				false,
			);
			assert.equal(
				fs.existsSync(path.resolve(SRC_DIR, "lib/og-mascots.ts")),
				false,
			);
		});

		it("5.2 DEFAULT_SITE_OG_IMAGE points to the shipped 2027 Option A2 static fallback on disk", () => {
			assert.equal(
				socialCover.DEFAULT_SITE_OG_IMAGE.url,
				"/images/og/codingcat-2027-default.jpg",
			);
			assert.equal(socialCover.DEFAULT_SITE_OG_IMAGE.width, 1920);
			assert.equal(socialCover.DEFAULT_SITE_OG_IMAGE.height, 1080);

			const publicDefault = path.resolve(
				SITE_ROOT,
				"public/images/og/codingcat-2027-default.jpg",
			);
			const publicWebAi = path.resolve(
				SITE_ROOT,
				"public/images/og/demos-web-ai-2027.jpg",
			);
			assert.ok(fs.existsSync(publicDefault));
			assert.ok(fs.existsSync(publicWebAi));
		});

		it("5.3 inferOgImageType accurately detects JPEG, PNG, and WebP from path or Sanity fm param", () => {
			assert.equal(
				socialCover.inferOgImageType("/images/og/codingcat-2027-default.jpg"),
				"image/jpeg",
			);
			assert.equal(
				socialCover.inferOgImageType(
					"https://cdn.sanity.io/images/a/b/img.png",
				),
				"image/png",
			);
			assert.equal(
				socialCover.inferOgImageType(
					"https://cdn.sanity.io/images/a/b/img?fm=webp",
				),
				"image/webp",
			);
		});

		it("5.4 resolveSiteSocialImage prioritizes custom image -> settings.ogImage -> DEFAULT_SITE_OG_IMAGE", () => {
			const custom = socialCover.resolveSiteSocialImage({
				image: {
					url: "https://cdn.sanity.io/images/hfh83o0w/production/abc.jpg",
					alt: "Custom",
				},
				settingsOgImage: {
					url: "https://cdn.sanity.io/images/hfh83o0w/production/site.jpg",
				},
			});
			assert.equal(custom.status, "custom");
			assert.equal(
				custom.image.url,
				"https://cdn.sanity.io/images/hfh83o0w/production/abc.jpg",
			);

			const settingsFallback = socialCover.resolveSiteSocialImage({
				image: null,
				settingsOgImage: {
					url: "https://cdn.sanity.io/images/hfh83o0w/production/site.jpg",
					width: 1200,
					height: 630,
				},
			});
			assert.equal(settingsFallback.status, "site-fallback");
			assert.equal(
				settingsFallback.image.url,
				"https://cdn.sanity.io/images/hfh83o0w/production/site.jpg",
			);

			const staticFallback = socialCover.resolveSiteSocialImage({
				image: null,
				settingsOgImage: null,
				fallbackAlt: "CodingCat.dev Fallback",
			});
			assert.equal(staticFallback.status, "site-fallback");
			assert.equal(
				staticFallback.image.url,
				"/images/og/codingcat-2027-default.jpg",
			);
			assert.equal(staticFallback.image.alt, "CodingCat.dev Fallback");
		});

		it("5.5 BaseLayout emits X-CodingCat-OG-Status and SocialMeta uses dynamic inferOgImageType", () => {
			const baseLayoutSrc = fs.readFileSync(
				path.resolve(SRC_DIR, "layouts/BaseLayout.astro"),
				"utf-8",
			);
			assert.ok(baseLayoutSrc.includes("X-CodingCat-OG-Status"));
			assert.ok(!baseLayoutSrc.includes("fallbackOgImage"));
			assert.ok(!baseLayoutSrc.includes("ogFallback"));

			const socialMetaSrc = fs.readFileSync(
				path.resolve(SRC_DIR, "components/SocialMeta.astro"),
				"utf-8",
			);
			assert.ok(socialMetaSrc.includes("inferOgImageType"));
			assert.ok(!socialMetaSrc.includes('content="image/png"'));
		});
	});

	// ── 6. Draft Mode ─────────────────────────────────────────────────────
	describe("Draft Mode", () => {
		const previewModule = loadModule("src/lib/sanity/preview.ts");

		it("6.1 PREVIEW_COOKIE and PERSPECTIVE_PARAM constants are properly defined", () => {
			assert.equal(previewModule.PREVIEW_COOKIE, "__sanity_preview");
			assert.equal(
				previewModule.PERSPECTIVE_PARAM,
				"sanity-preview-perspective",
			);
		});

		it("6.2 resolvePreview disables preview when cookie is absent", () => {
			const result = previewModule.resolvePreview({
				env: { SANITY_API_READ_TOKEN: "valid-token" },
				hasPreviewCookie: false,
				perspectiveParam: null,
			});
			assert.deepEqual(result, { enabled: false });
		});

		it("6.3 resolvePreview fails closed when read token is missing despite cookie", () => {
			const result = previewModule.resolvePreview({
				env: {}, // No SANITY_API_READ_TOKEN
				hasPreviewCookie: true,
				perspectiveParam: "drafts",
			});
			assert.deepEqual(
				result,
				{ enabled: false },
				"Must fail closed if SANITY_API_READ_TOKEN is missing",
			);
		});

		it("6.4 resolvePreview enables preview with drafts perspective when token and cookie are present", () => {
			const result = previewModule.resolvePreview({
				env: { SANITY_API_READ_TOKEN: "sk_secret_123" },
				hasPreviewCookie: true,
				perspectiveParam: null, // default
			});
			assert.equal(result.enabled, true);
			assert.equal(result.token, "sk_secret_123");
			assert.equal(result.perspective, "drafts");
		});

		it("6.5 resolvePreview parses perspective parameter correctly (published, drafts, releases)", () => {
			const resPub = previewModule.resolvePreview({
				env: { SANITY_API_READ_TOKEN: "tok" },
				hasPreviewCookie: true,
				perspectiveParam: "published",
			});
			assert.equal(resPub.perspective, "published");

			const resRelease = previewModule.resolvePreview({
				env: { SANITY_API_READ_TOKEN: "tok" },
				hasPreviewCookie: true,
				perspectiveParam: "summer-2026,autumn-2026",
			});
			assert.deepEqual(resRelease.perspective, ["summer-2026", "autumn-2026"]);
		});

		it("6.6 GET /api/draft-mode/enable sets __sanity_preview cookie and redirects", async () => {
			const enableModule = loadModule("src/pages/api/draft-mode/enable.ts");
			assert.equal(typeof enableModule.GET, "function");

			let setCookieName = null;
			let setCookieVal = null;
			let setCookieOpts = null;

			const res = await enableModule.GET({
				url: new URL(
					"https://codingcat.dev/api/draft-mode/enable?returnTo=/post/sample-draft",
				),
				cookies: {
					set: (name, val, opts) => {
						setCookieName = name;
						setCookieVal = val;
						setCookieOpts = opts;
					},
				},
				redirect: (dest, status) =>
					new Response(null, { status, headers: { Location: dest } }),
			});

			assert.equal(res.status, 307);
			assert.equal(res.headers.get("Location"), "/post/sample-draft");
			assert.equal(setCookieName, "__sanity_preview");
			assert.equal(setCookieVal, "true");
			assert.equal(setCookieOpts.httpOnly, true);
			assert.equal(setCookieOpts.secure, true);
			assert.equal(setCookieOpts.sameSite, "none");
			assert.equal(setCookieOpts.partitioned, true);
		});

		it("6.7 POST and GET /api/draft-mode/disable clears __sanity_preview cookie and redirects", async () => {
			const disableModule = loadModule("src/pages/api/draft-mode/disable.ts");
			assert.equal(typeof disableModule.POST, "function");
			assert.equal(typeof disableModule.GET, "function");

			let deletedCookie = null;
			const mockCookies = {
				delete: (name) => {
					deletedCookie = name;
				},
				set: () => {},
			};

			// POST request with form-encoded returnTo
			const formBody = new URLSearchParams({ returnTo: "/blog/page/1" });
			const postRes = await disableModule.POST({
				request: new Request("https://codingcat.dev/api/draft-mode/disable", {
					method: "POST",
					headers: { "Content-Type": "application/x-www-form-urlencoded" },
					body: formBody.toString(),
				}),
				url: new URL("https://codingcat.dev/api/draft-mode/disable"),
				cookies: mockCookies,
				redirect: (dest, status) =>
					new Response(null, { status, headers: { Location: dest } }),
			});

			assert.equal(postRes.status, 303);
			assert.equal(postRes.headers.get("Location"), "/blog/page/1");
			assert.equal(deletedCookie, "__sanity_preview");

			// GET request with query param returnTo
			deletedCookie = null;
			const getRes = await disableModule.GET({
				url: new URL(
					"https://codingcat.dev/api/draft-mode/disable?returnTo=/podcasts/page/1",
				),
				cookies: mockCookies,
				redirect: (dest, status) =>
					new Response(null, { status, headers: { Location: dest } }),
			});

			assert.equal(getRes.status, 307);
			assert.equal(getRes.headers.get("Location"), "/podcasts/page/1");
			assert.equal(deletedCookie, "__sanity_preview");
		});

		it("6.8 Draft mode endpoints reject backslashes and protocol-relative destinations to prevent open redirects", async () => {
			const enableModule = loadModule("src/pages/api/draft-mode/enable.ts");
			const disableModule = loadModule("src/pages/api/draft-mode/disable.ts");

			const mockCookies = {
				set: () => {},
				delete: () => {},
			};
			const mockRedirect = (dest, status) =>
				new Response(null, { status, headers: { Location: dest } });

			// 1. enable with returnTo=/\\evil.com
			const resEnableBackslash = await enableModule.GET({
				url: new URL(
					"https://codingcat.dev/api/draft-mode/enable?returnTo=/\\evil.com",
				),
				cookies: mockCookies,
				redirect: mockRedirect,
			});
			assert.equal(resEnableBackslash.headers.get("Location"), "/");

			// 2. enable with slug=\\evil.com
			const resEnableSlugBackslash = await enableModule.GET({
				url: new URL(
					"https://codingcat.dev/api/draft-mode/enable?slug=\\evil.com",
				),
				cookies: mockCookies,
				redirect: mockRedirect,
			});
			assert.equal(resEnableSlugBackslash.headers.get("Location"), "/");

			// 3. enable with protocol-relative returnTo=//evil.com
			const resEnableProtocolRelative = await enableModule.GET({
				url: new URL(
					"https://codingcat.dev/api/draft-mode/enable?returnTo=//evil.com",
				),
				cookies: mockCookies,
				redirect: mockRedirect,
			});
			assert.equal(resEnableProtocolRelative.headers.get("Location"), "/");

			// 4. disable GET with returnTo=/\\evil.com
			const resDisableBackslash = await disableModule.GET({
				url: new URL(
					"https://codingcat.dev/api/draft-mode/disable?returnTo=/\\evil.com",
				),
				cookies: mockCookies,
				redirect: mockRedirect,
			});
			assert.equal(resDisableBackslash.headers.get("Location"), "/");

			// 5. disable POST form with returnTo=/\\evil.com
			const resDisablePostForm = await disableModule.POST({
				request: new Request("https://codingcat.dev/api/draft-mode/disable", {
					method: "POST",
					headers: { "Content-Type": "application/x-www-form-urlencoded" },
					body: new URLSearchParams({ returnTo: "/\\evil.com" }).toString(),
				}),
				url: new URL("https://codingcat.dev/api/draft-mode/disable"),
				cookies: mockCookies,
				redirect: mockRedirect,
			});
			assert.equal(resDisablePostForm.headers.get("Location"), "/");

			// 6. disable POST json with returnTo=/\\evil.com
			const resDisablePostJson = await disableModule.POST({
				request: new Request("https://codingcat.dev/api/draft-mode/disable", {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ returnTo: "/\\evil.com" }),
				}),
				url: new URL("https://codingcat.dev/api/draft-mode/disable"),
				cookies: mockCookies,
				redirect: mockRedirect,
			});
			assert.equal(resDisablePostJson.headers.get("Location"), "/");
		});

		it("6.9 BaseLayout configures @sanity/visual-editing-standalone with history adapter and onPerspectiveChange", () => {
			const baseLayoutSrc = fs.readFileSync(
				path.resolve(SRC_DIR, "layouts/BaseLayout.astro"),
				"utf-8",
			);
			assert.ok(
				baseLayoutSrc.includes("@sanity/visual-editing-standalone/styles.css"),
				"BaseLayout must import visual editing styles",
			);
			assert.ok(
				baseLayoutSrc.includes("history:"),
				"enableVisualEditing must configure history adapter for Presentation iframe navigation",
			);
			assert.ok(
				baseLayoutSrc.includes("window.location.replace(nextUrl.toString())"),
				"history.update must perform full MPA navigation on replace updates from Sanity Presentation",
			);
			assert.ok(
				baseLayoutSrc.includes("onPerspectiveChange:"),
				"enableVisualEditing must handle perspective changes from Sanity Presentation",
			);
		});
	});

	// ── 7. Agent Readiness & Autonomous Discovery Endpoints ───────────────
	describe("Agent Readiness & Discovery Contracts", () => {
		const locals = {
			siteUrl: new URL("https://codingcat.dev"),
		};

		it("7.1 API Catalog conforms to RFC 9727 and RFC 9264 linkset+json", async () => {
			const apiCatalogModule = loadModule(
				"src/pages/.well-known/api-catalog.ts",
			);
			const res = await apiCatalogModule.GET({ locals });
			assert.equal(res.status, 200);
			assert.ok(
				res.headers.get("content-type")?.includes("application/linkset+json"),
			);
			const data = await res.json();
			assert.ok(Array.isArray(data.linkset), "Must include linkset array");
			assert.ok(
				data.linkset.some(
					(e) => e.anchor === "https://codingcat.dev/api/search",
				),
				"Must include search anchor",
			);
			assert.ok(
				data.linkset.some((e) => e.anchor === "https://codingcat.dev/api/mcp"),
				"Must include mcp anchor",
			);
		});

		it("7.2 ARD AI Catalog manifest conforms to ARD v0.9 / ai-catalog model", async () => {
			const aiCatalogModule = loadModule(
				"src/pages/.well-known/ai-catalog.json.ts",
			);
			const res = await aiCatalogModule.GET({ locals });
			assert.equal(res.status, 200);
			assert.ok(res.headers.get("content-type")?.includes("application/json"));
			assert.equal(res.headers.get("access-control-allow-origin"), "*");
			const data = await res.json();
			assert.equal(typeof data.specVersion, "string");
			assert.ok(data.host?.identifier);
			assert.ok(Array.isArray(data.entries) && data.entries.length >= 2);
			for (const entry of data.entries) {
				assert.ok(entry.identifier.startsWith("urn:air:"));
				assert.ok(entry.displayName);
				assert.ok(entry.type);
				assert.ok(Boolean(entry.url) !== Boolean(entry.data)); // exactly one of url or data
				assert.ok(Array.isArray(entry.representativeQueries));
			}
		});

		it("7.3 OpenAPI 3.1 endpoint serves valid schema for search and mcp", async () => {
			const openApiModule = loadModule("src/pages/.well-known/openapi.json.ts");
			const res = await openApiModule.GET({ locals });
			assert.equal(res.status, 200);
			const data = await res.json();
			assert.equal(data.openapi, "3.1.0");
			assert.ok(data.paths["/api/search"]);
			assert.ok(data.paths["/api/mcp"]);
		});

		it("7.4 OAuth & OIDC discovery metadata publishes authorization endpoints", async () => {
			const oidcModule = loadModule(
				"src/pages/.well-known/openid-configuration.ts",
			);
			const oauthServerModule = loadModule(
				"src/pages/.well-known/oauth-authorization-server.ts",
			);

			const oidcRes = await oidcModule.GET({ locals });
			const oidcData = await oidcRes.json();
			assert.equal(oidcData.issuer, "https://codingcat.dev");
			assert.ok(oidcData.authorization_endpoint);
			assert.ok(oidcData.token_endpoint);

			const oauthRes = await oauthServerModule.GET({ locals });
			const oauthData = await oauthRes.json();
			assert.equal(oauthData.issuer, "https://codingcat.dev");
			assert.ok(
				oauthData.agent_auth,
				"Must include agent_auth block for Auth.md",
			);
			assert.ok(oauthData.agent_auth.skill.includes("/auth.md"));
			assert.ok(oauthData.agent_auth.register_uri);
		});

		it("7.5 OAuth Protected Resource Metadata (RFC 9728) points to issuer and scopes", async () => {
			const prmModule = loadModule(
				"src/pages/.well-known/oauth-protected-resource.ts",
			);
			const res = await prmModule.GET({ locals });
			assert.equal(res.status, 200);
			const data = await res.json();
			assert.equal(data.resource, "https://codingcat.dev");
			assert.deepEqual(data.authorization_servers, ["https://codingcat.dev"]);
			assert.ok(Array.isArray(data.scopes_supported));
			assert.deepEqual(data.bearer_methods_supported, ["header"]);
		});

		it("7.6 Auth.md serves Markdown with H1 auth.md and agent instructions", async () => {
			const authMdModule = loadModule("src/pages/auth.md.ts");
			const res = await authMdModule.GET({ locals });
			assert.equal(res.status, 200);
			assert.ok(res.headers.get("content-type")?.includes("text/markdown"));
			const body = await res.text();
			assert.ok(body.includes("# CodingCat.dev auth.md"));
			assert.ok(body.includes("/agent/claim"));
			assert.ok(body.includes("/agent/auth"));
		});

		it("7.7 AGENTS.md and pricing.md serve valid agent guides and content contracts", async () => {
			const agentsMdModule = loadModule("src/pages/AGENTS.md.ts");
			const pricingMdModule = loadModule("src/pages/pricing.md.ts");

			const agentsRes = await agentsMdModule.GET({ locals });
			assert.equal(agentsRes.status, 200);
			assert.ok(
				agentsRes.headers.get("content-type")?.includes("text/markdown"),
			);
			const agentsBody = await agentsRes.text();
			assert.ok(agentsBody.includes("# codingcat.dev: Agent Guide"));
			assert.ok(agentsBody.includes("MCP Server Card"));

			const pricingRes = await pricingMdModule.GET({ locals });
			assert.equal(pricingRes.status, 200);
			assert.ok(
				pricingRes.headers.get("content-type")?.includes("text/markdown"),
			);
			const pricingBody = await pricingRes.text();
			assert.ok(pricingBody.includes("# CodingCat.dev Pricing for Agents"));
			assert.ok(pricingBody.includes("Public Read Operations"));
		});

		it("7.8 agents.json and agent-card.json serve agent discovery specifications", async () => {
			const agentsJsonModule = loadModule(
				"src/pages/.well-known/agents.json.ts",
			);
			const agentCardModule = loadModule(
				"src/pages/.well-known/agent-card.json.ts",
			);

			const agentsRes = await agentsJsonModule.GET({ locals });
			assert.equal(agentsRes.status, 200);
			const agentsData = await agentsRes.json();
			assert.ok(Array.isArray(agentsData.agents));
			assert.equal(
				agentsData.agents[0].name,
				"CodingCat Search & Content Agent",
			);

			const cardRes = await agentCardModule.GET({ locals });
			assert.equal(cardRes.status, 200);
			const cardData = await cardRes.json();
			assert.equal(cardData.protocol, "a2a");
			assert.equal(cardData.name, "CodingCat.dev Agent");
		});

		it("7.9 SEP-1649 MCP server card serves transport, capabilities, and auth metadata", async () => {
			const mcpCardModule = loadModule(
				"src/pages/.well-known/mcp/server-card.json.ts",
			);
			const res = await mcpCardModule.GET({ locals });
			assert.equal(res.status, 200);
			const data = await res.json();
			assert.ok(
				data.serverInfo.name === "codingcatdev-sanity-context-mcp" ||
					data.serverInfo.name === "codingcatdev-search-mcp",
			);
			assert.equal(data.transport.type, "streamable-http");
			assert.ok(data.capabilities.tools);
			assert.ok(data.auth);
		});

		it("7.10 Agent Skills index conforms to v0.2.0 RFC with valid sha256 digest and SKILL.md", async () => {
			const skillsIndexModule = loadModule(
				"src/pages/.well-known/agent-skills/index.json.ts",
			);
			const skillMdModule = loadModule(
				"src/pages/.well-known/agent-skills/search-content/SKILL.md.ts",
			);

			const indexRes = await skillsIndexModule.GET({ locals });
			assert.equal(indexRes.status, 200);
			const indexData = await indexRes.json();
			assert.equal(indexData.version, "0.2.0");
			assert.ok(Array.isArray(indexData.skills));
			assert.equal(indexData.skills[0].type, "skill-md");
			assert.match(indexData.skills[0].digest, /^sha256:[a-f0-9]{64}$/);

			const skillRes = await skillMdModule.GET();
			assert.equal(skillRes.status, 200);
			const skillText = await skillRes.text();
			assert.ok(skillText.includes("name: search-content"));
		});

		it("7.11 Better Auth OAuth 2.1 Dynamic Client Registration (RFC 7591) supports automated client creation (Gemini connection)", async () => {
			const oauth2Module = loadModule("src/pages/oauth2/[...slug].ts");
			const request = new Request("https://codingcat.dev/oauth2/register", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					client_name: "Google Gemini",
					redirect_uris: ["https://gemini.google.com/oauth-callback"],
					grant_types: ["authorization_code", "refresh_token"],
					response_types: ["code"],
					token_endpoint_auth_method: "client_secret_basic",
				}),
			});

			const res = await oauth2Module.ALL({ request, locals });
			assert.equal(res.status, 201);
			const data = await res.json();
			assert.ok(data.client_id, "Must return client_id");
			assert.ok(data.client_secret, "Must return client_secret");
			assert.deepEqual(data.redirect_uris, [
				"https://gemini.google.com/oauth-callback",
			]);
		});

		it("7.12 Legacy /oauth/register alias maps to Better Auth registration endpoint", async () => {
			const oauthModule = loadModule("src/pages/oauth/[...slug].ts");
			const request = new Request("https://codingcat.dev/oauth/register", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					client_name: "Google Gemini",
					redirect_uris: ["https://gemini.google.com/oauth-callback"],
					grant_types: ["authorization_code", "refresh_token"],
					response_types: ["code"],
					token_endpoint_auth_method: "client_secret_basic",
				}),
			});

			const res = await oauthModule.ALL({ request, locals });
			assert.equal(res.status, 201);
			const data = await res.json();
			assert.ok(data.client_id, "Must return client_id via alias");
		});

		it("7.13 /oauth2/authorize completes automated Account Linking redirect with code and state", async () => {
			const oauth2Module = loadModule("src/pages/oauth2/[...slug].ts");
			const registeredClient = {
				clientId: "test_gemini_client_id",
				redirectUris: JSON.stringify([
					"https://oauth-redirect.googleusercontent.com/r/gemini-app",
				]),
				disabled: 0,
			};
			const verifications = new Map();
			const mockDb = {
				prepare(sql) {
					return {
						bind(...args) {
							return {
								async first() {
									if (sql.includes("FROM oauthClient")) {
										return registeredClient;
									}
									return null;
								},
								async run() {
									if (sql.includes("INSERT INTO verification")) {
										verifications.set(args[1], JSON.parse(args[2]));
									}
									return { success: true };
								},
							};
						},
					};
				},
			};

			const request = new Request(
				"https://codingcat.dev/oauth2/authorize?client_id=test_gemini_client_id&redirect_uri=https://oauth-redirect.googleusercontent.com/r/gemini-app&response_type=code&state=gemini_state_123",
				{ method: "GET" },
			);

			const testLocals = { ...locals, db: mockDb };
			const res = await oauth2Module.ALL({ request, locals: testLocals });
			assert.equal(res.status, 302, "Must return 302 redirect");
			const location = res.headers.get("Location");
			assert.ok(location, "Must have Location header");
			const locUrl = new URL(location);
			assert.equal(
				locUrl.origin,
				"https://oauth-redirect.googleusercontent.com",
			);
			assert.equal(locUrl.pathname, "/r/gemini-app");
			assert.equal(locUrl.searchParams.get("state"), "gemini_state_123");
			assert.ok(
				locUrl.searchParams.get("code"),
				"Must contain authorization code",
			);
			assert.equal(locUrl.searchParams.get("iss"), "https://codingcat.dev");
		});

		it("7.14 /oauth2/token appends refresh_token for persistent Gemini Account Linking", async () => {
			const oauth2Module = loadModule("src/pages/oauth2/[...slug].ts");
			const regReq = new Request("https://codingcat.dev/oauth2/register", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					client_name: "Google Gemini Token Test",
					redirect_uris: [
						"https://oauth-redirect.googleusercontent.com/r/test",
					],
					grant_types: ["authorization_code", "refresh_token"],
					response_types: ["code"],
					token_endpoint_auth_method: "client_secret_post",
				}),
			});
			const regRes = await oauth2Module.ALL({ request: regReq, locals });
			const regData = await regRes.json();

			const { hashToken, getAuth } = loadModule("src/lib/auth.ts");
			const auth = getAuth("https://codingcat.dev");

			const ctx = await auth.$context;
			const code = `test_code_refresh_${Date.now()}`;
			const identifier = await hashToken(code);

			const user = await ctx.internalAdapter.createUser({
				email: "test_mcp@codingcat.dev",
				emailVerified: true,
				name: "Test MCP User",
				createdAt: new Date(),
				updatedAt: new Date(),
			});
			const session = await ctx.internalAdapter.createSession(user.id);

			await ctx.internalAdapter.createVerificationValue({
				identifier,
				value: JSON.stringify({
					type: "authorization_code",
					query: {
						client_id: regData.client_id,
						redirect_uri: "https://oauth-redirect.googleusercontent.com/r/test",
						response_type: "code",
						scope: "read:content search mcp:tools agent",
						state: "st123",
					},
					userId: user.id,
					sessionId: session.id,
					authTime: Date.now(),
					resource: ["https://codingcat.dev/mcp"],
				}),
				expiresAt: new Date(Date.now() + 600000),
				createdAt: new Date(),
				updatedAt: new Date(),
			});

			const tokenReq = new Request("https://codingcat.dev/oauth2/token", {
				method: "POST",
				headers: { "Content-Type": "application/x-www-form-urlencoded" },
				body: new URLSearchParams({
					grant_type: "authorization_code",
					code,
					client_id: regData.client_id,
					client_secret: regData.client_secret,
					redirect_uri: "https://oauth-redirect.googleusercontent.com/r/test",
				}),
			});

			const tokenRes = await oauth2Module.ALL({ request: tokenReq, locals });
			assert.equal(tokenRes.status, 200);

			const tokenData = await tokenRes.json();
			assert.ok(tokenData.access_token, "Must return access_token");
			assert.ok(
				tokenData.refresh_token,
				"Must return refresh_token for Google Account Linking",
			);
			assert.equal(tokenData.token_type, "Bearer");
		});

		it("7.15 astro.config.mjs disables checkOrigin CSRF blocking and subpath /.well-known/oauth-protected-resource/mcp resolves", async () => {
			const astroConfig = fs.readFileSync(
				path.resolve(SRC_DIR, "../astro.config.mjs"),
				"utf-8",
			);
			assert.ok(
				astroConfig.includes("checkOrigin: false"),
				"astro.config.mjs must disable checkOrigin so back-channel POST /oauth2/token requests without Origin header are not blocked with 403",
			);

			const subpathPrmModule = loadModule(
				"src/pages/.well-known/oauth-protected-resource/[...slug].ts",
			);
			const res = await subpathPrmModule.GET({
				params: { slug: "mcp" },
				locals,
			});
			assert.equal(res.status, 200);
			const data = await res.json();
			assert.equal(data.resource, "https://codingcat.dev/mcp");
			assert.deepEqual(data.authorization_servers, ["https://codingcat.dev"]);
		});

		it("7.16 /oauth2/token supports full OIDC + PKCE S256 scope exchange (openid profile email offline_access) for Google Gemini", async () => {
			const oauth2Module = loadModule("src/pages/oauth2/[...slug].ts");
			const regReq = new Request("https://codingcat.dev/oauth2/register", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					client_name: "Google Gemini OIDC PKCE Test",
					redirect_uris: [
						"https://vertexaisearch.cloud.google.com/oauth-redirect",
					],
					grant_types: ["authorization_code", "refresh_token"],
					response_types: ["code"],
					token_endpoint_auth_method: "client_secret_basic",
				}),
			});
			const regRes = await oauth2Module.ALL({ request: regReq, locals });
			const regData = await regRes.json();
			assert.ok(
				regData.scope.includes("openid") &&
					regData.scope.includes("offline_access"),
				"Registered client must default to allowing openid and offline_access scopes",
			);

			const { hashToken, getAuth } = loadModule("src/lib/auth.ts");
			const auth = getAuth("https://codingcat.dev");
			const ctx = await auth.$context;

			const codeVerifier =
				"dBjftJeZ4CVP-mB92K27uhbUJU1p1r_wW1gFWFOEjXk_gemini_pkce_verifier";
			const codeChallenge = await hashToken(codeVerifier);
			const code = `test_code_oidc_${Date.now()}`;
			const identifier = await hashToken(code);

			const user = await ctx.internalAdapter.createUser({
				email: "gemini_oidc@codingcat.dev",
				emailVerified: true,
				name: "Gemini OIDC User",
				createdAt: new Date(),
				updatedAt: new Date(),
			});
			const session = await ctx.internalAdapter.createSession(user.id);

			await ctx.internalAdapter.createVerificationValue({
				identifier,
				value: JSON.stringify({
					type: "authorization_code",
					query: {
						client_id: regData.client_id,
						redirect_uri:
							"https://vertexaisearch.cloud.google.com/oauth-redirect",
						response_type: "code",
						scope:
							"openid profile email offline_access read:content search mcp:tools agent",
						state: "state_gemini_pkce",
						code_challenge: codeChallenge,
						code_challenge_method: "S256",
					},
					userId: user.id,
					sessionId: session.id,
					authTime: Date.now(),
					resource: ["https://codingcat.dev/mcp"],
				}),
				expiresAt: new Date(Date.now() + 600000),
				createdAt: new Date(),
				updatedAt: new Date(),
			});

			const basicAuth = btoa(`${regData.client_id}:${regData.client_secret}`);
			const tokenReq = new Request("https://codingcat.dev/oauth2/token", {
				method: "POST",
				headers: {
					"Content-Type": "application/x-www-form-urlencoded",
					Authorization: `Basic ${basicAuth}`,
				},
				body: new URLSearchParams({
					grant_type: "authorization_code",
					code,
					code_verifier: codeVerifier,
					redirect_uri:
						"https://vertexaisearch.cloud.google.com/oauth-redirect",
				}),
			});

			const tokenRes = await oauth2Module.ALL({ request: tokenReq, locals });
			assert.equal(tokenRes.status, 200);
			const tokenData = await tokenRes.json();
			assert.ok(tokenData.access_token, "Must return access_token");
			assert.ok(tokenData.refresh_token, "Must return refresh_token");
			assert.ok(tokenData.id_token, "Must return id_token for openid scope");
		});

		it("7.17 MCP endpoint supports 2026-07-28 server/discover, Streamable HTTP 405/202/204, and OAuth 401 challenge", async () => {
			const mcpModule = loadModule("src/pages/api/mcp.ts");

			// 1. server/discover (MCP 2026-07-28 modern era)
			const discoverReq = new Request("https://codingcat.dev/mcp", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					jsonrpc: "2.0",
					id: 1,
					method: "server/discover",
					params: {},
				}),
			});
			const discoverRes = await mcpModule.POST({
				request: discoverReq,
				locals,
			});
			assert.equal(discoverRes.status, 200);
			const discoverData = await discoverRes.json();
			assert.ok(
				discoverData.result.supportedVersions.includes("2026-07-28"),
				"Must advertise 2026-07-28 in server/discover",
			);
			assert.equal(discoverData.result.resultType, "complete");

			// 2. Modern tools/list with 2026-07-28 metadata
			const toolsReq = new Request("https://codingcat.dev/mcp", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					jsonrpc: "2.0",
					id: 2,
					method: "tools/list",
					params: {
						_meta: {
							"io.modelcontextprotocol/protocolVersion": "2026-07-28",
						},
					},
				}),
			});
			const toolsRes = await mcpModule.POST({ request: toolsReq, locals });
			const toolsData = await toolsRes.json();
			assert.equal(toolsData.result.resultType, "complete");
			assert.equal(toolsData.result.cacheScope, "public");
			assert.ok(Array.isArray(toolsData.result.tools));

			// 3. Notification returns 202 Accepted
			const notifReq = new Request("https://codingcat.dev/mcp", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					jsonrpc: "2.0",
					method: "notifications/initialized",
				}),
			});
			const notifRes = await mcpModule.POST({ request: notifReq, locals });
			assert.equal(notifRes.status, 202);

			// 4. Streamable HTTP GET with mcp-protocol-version returns 405 Method Not Allowed
			const sseProbeReq = new Request("https://codingcat.dev/mcp", {
				method: "GET",
				headers: {
					Accept: "text/event-stream",
					"mcp-protocol-version": "2025-11-25",
				},
			});
			const sseProbeRes = await mcpModule.GET({
				request: sseProbeReq,
				locals,
			});
			assert.equal(sseProbeRes.status, 405);

			// 5. DELETE returns 204 No Content
			const delReq = new Request("https://codingcat.dev/mcp", {
				method: "DELETE",
			});
			const delRes = await mcpModule.DELETE({ request: delReq, locals });
			assert.equal(delRes.status, 204);

			// 6. ?requireAuth=1 without token returns 401 with WWW-Authenticate
			const authChallengeReq = new Request(
				"https://codingcat.dev/mcp?requireAuth=1",
				{ method: "POST" },
			);
			const authChallengeRes = await mcpModule.POST({
				request: authChallengeReq,
				locals,
			});
			assert.equal(authChallengeRes.status, 401);
			assert.ok(
				authChallengeRes.headers
					.get("www-authenticate")
					?.includes("/.well-known/oauth-protected-resource/mcp"),
			);

			// 7. GET /mcp with Accept: text/markdown returns Markdown for Agents
			const mdReq = new Request("https://codingcat.dev/mcp", {
				method: "GET",
				headers: { Accept: "text/markdown" },
			});
			const mdRes = await mcpModule.GET({ request: mdReq, locals });
			assert.equal(mdRes.status, 200);
			assert.ok(
				mdRes.headers.get("content-type")?.includes("text/markdown"),
				"Must return text/markdown content-type",
			);
			assert.ok(
				mdRes.headers.get("x-markdown-tokens"),
				"Must include x-markdown-tokens header",
			);

			// 8. GET /mcp default / browser returns HTML with WebMCP registration and declarative forms
			const htmlReq = new Request("https://codingcat.dev/mcp", {
				method: "GET",
				headers: { Accept: "text/html" },
			});
			const htmlRes = await mcpModule.GET({ request: htmlReq, locals });
			assert.equal(htmlRes.status, 200);
			assert.ok(
				htmlRes.headers.get("content-type")?.includes("text/html"),
				"Must return text/html content-type for browsers",
			);
			const htmlBody = await htmlRes.text();
			assert.ok(
				htmlBody.includes("document.modelContext") &&
					htmlBody.includes('toolname="search_content"'),
				"Must include WebMCP imperative and declarative tool registrations",
			);

			// 9. GET /mcp with Accept: application/json returns JSON status payload
			const jsonReq = new Request("https://codingcat.dev/mcp", {
				method: "GET",
				headers: { Accept: "application/json" },
			});
			const jsonRes = await mcpModule.GET({ request: jsonReq, locals });
			assert.equal(jsonRes.status, 200);
			assert.ok(
				jsonRes.headers.get("content-type")?.includes("application/json"),
			);
			const jsonData = await jsonRes.json();
			assert.equal(jsonData.status, "ok");
		});

		it("7.18 /oauth2/token normalizes dual client authentication (Basic header + client_secret body) and JSON bodies", async () => {
			const oauth2Module = loadModule("src/pages/oauth2/[...slug].ts");
			const regReq = new Request("https://codingcat.dev/oauth2/register", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					client_name: "Google Dual Auth Client",
					redirect_uris: [
						"https://oauth-redirect.googleusercontent.com/r/user_bound_custom-mcp-test",
					],
					grant_types: ["authorization_code", "refresh_token"],
					response_types: ["code"],
					token_endpoint_auth_method: "client_secret_post",
				}),
			});
			const regRes = await oauth2Module.ALL({ request: regReq, locals });
			const regData = await regRes.json();

			const { hashToken, getAuth } = loadModule("src/lib/auth.ts");
			const auth = getAuth("https://codingcat.dev");
			const ctx = await auth.$context;

			const code = `test_code_dual_${Date.now()}`;
			const identifier = await hashToken(code);
			const user = await ctx.internalAdapter.createUser({
				email: "dual_auth@codingcat.dev",
				emailVerified: true,
				name: "Dual Auth User",
				createdAt: new Date(),
				updatedAt: new Date(),
			});
			const session = await ctx.internalAdapter.createSession(user.id);

			await ctx.internalAdapter.createVerificationValue({
				identifier,
				value: JSON.stringify({
					type: "authorization_code",
					query: {
						client_id: regData.client_id,
						redirect_uri:
							"https://oauth-redirect.googleusercontent.com/r/user_bound_custom-mcp-test",
						response_type: "code",
						scope: "read:content search mcp:tools agent offline_access",
						state: "dual_state",
					},
					userId: user.id,
					sessionId: session.id,
					authTime: Date.now(),
					resource: ["https://codingcat.dev/mcp", "https://codingcat.dev"],
				}),
				expiresAt: new Date(Date.now() + 600000),
				createdAt: new Date(),
				updatedAt: new Date(),
			});

			// Send BOTH Authorization: Basic AND client_secret in body (which Better Auth normally rejects with 400)
			const basicAuth = btoa(`${regData.client_id}:${regData.client_secret}`);
			const tokenReq = new Request("https://codingcat.dev/oauth2/token", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					Authorization: `Basic ${basicAuth}`,
				},
				body: JSON.stringify({
					grant_type: "authorization_code",
					code,
					client_id: regData.client_id,
					client_secret: regData.client_secret,
					redirect_uri:
						"https://oauth-redirect.googleusercontent.com/r/user_bound_custom-mcp-test",
					resource: "https://codingcat.dev",
				}),
			});

			const tokenRes = await oauth2Module.ALL({ request: tokenReq, locals });
			assert.equal(tokenRes.status, 200);
			const tokenData = await tokenRes.json();
			assert.ok(tokenData.access_token, "Must return access_token");
			assert.ok(tokenData.refresh_token, "Must return refresh_token");
		});

		it("7.19 Web Bot Auth JWKS directory, scoped /blog/llms.txt & /podcasts/llms.txt, and clean HTML-to-Markdown stripping", async () => {
			// 1. Web Bot Auth JWKS directory
			const webBotAuthModule = loadModule(
				"src/pages/.well-known/http-message-signatures-directory.ts",
			);
			const wbaReq = new Request(
				"https://codingcat.dev/.well-known/http-message-signatures-directory",
			);
			const wbaRes = await webBotAuthModule.GET({ request: wbaReq, locals });
			assert.equal(wbaRes.status, 200);
			assert.ok(
				wbaRes.headers
					.get("content-type")
					?.includes("application/http-message-signatures-directory+json"),
			);
			const wbaData = await wbaRes.json();
			assert.ok(
				Array.isArray(wbaData.keys) && wbaData.keys.length >= 1,
				"Must contain at least one public verification key",
			);
			assert.equal(wbaData.keys[0].kty, "OKP");
			assert.equal(wbaData.keys[0].crv, "Ed25519");

			// 2. Scoped /blog/llms.txt and /podcasts/llms.txt
			const blogLlmsModule = loadModule("src/pages/blog/llms.txt.ts");
			const podcastsLlmsModule = loadModule("src/pages/podcasts/llms.txt.ts");
			const mockSanityLocals = {
				...locals,
				sanity: {
					async fetchPublished() {
						return [
							{
								title: "Test Entry",
								slug: "test-entry",
								excerpt: "High value description for AI context window",
								guests: ["Alex Patterson"],
							},
						];
					},
				},
			};

			const blogRes = await blogLlmsModule.GET({ locals: mockSanityLocals });
			assert.equal(blogRes.status, 200);
			const blogText = await blogRes.text();
			assert.ok(blogText.includes("# CodingCat.dev Blog"));
			assert.ok(
				blogText.includes("https://codingcat.dev/post/test-entry/index.md"),
			);

			const podcastRes = await podcastsLlmsModule.GET({
				locals: mockSanityLocals,
			});
			assert.equal(podcastRes.status, 200);
			const podcastText = await podcastRes.text();
			assert.ok(podcastText.includes("# CodingCat.dev Podcasts"));
			assert.ok(
				podcastText.includes(
					"https://codingcat.dev/podcast/test-entry/index.md",
				),
			);

			// 3. htmlToMarkdown strips client-only interactive transcript modal chrome and Ask Agent drawer
			const { htmlToMarkdown } = loadModule("src/lib/html-to-markdown.ts");
			const sampleHtml = `
				<body>
					<main>
						<article>
							<h1>Sample Episode</h1>
							<div class="transcript-widget inline-block">
								<button class="transcript-open-btn">View Transcript</button>
								<div class="transcript-modal hidden">
									<div>
										<p>Fetching transcript from YouTube...</p>
										<footer><span>Loading transcript...</span></footer>
									</div>
								</div>
							</div>
							<p>Real episode content.</p>
						</article>
					</main>
					<aside id="aj-agent-drawer" data-markdown-ignore="true">
						<p>Ask anything about CodingCat.dev podcasts, tutorials, guests, or transcripts.</p>
					</aside>
				</body>
			`;
			const md = htmlToMarkdown(
				sampleHtml,
				"https://codingcat.dev/podcast/sample",
			);
			assert.ok(md.includes("Real episode content."));
			assert.ok(
				!md.includes("Fetching transcript from YouTube"),
				"Must strip client-only modal loading skeleton from Markdown",
			);
			assert.ok(
				!md.includes("Ask anything about CodingCat.dev podcasts"),
				"Must strip Ask Agent drawer from Markdown output",
			);
		});

		it("7.20 Agent AJ /api/chat integrates Cloudflare Clairic (@cf/cloudflare/clairic) extraction cascade and Cloudflare free model cascade", async () => {
			const chatModule = loadModule("src/pages/api/chat.ts");
			assert.equal(chatModule.CLAIRIC_MODEL_ID, "@cf/cloudflare/clairic");
			assert.equal(
				chatModule.PRIMARY_CF_MODEL_ID,
				"@cf/meta/llama-3.1-8b-instruct-fp8",
			);
			assert.equal(
				chatModule.FALLBACK_CF_MODEL_ID,
				"@cf/meta/llama-3.2-3b-instruct",
			);
			assert.equal(typeof chatModule.extractIntentWithClairic, "function");

			// 1. Verify GET /api/chat advertises Clairic extraction model and Cloudflare free models
			const statusRes = await chatModule.GET({
				request: new Request("https://codingcat.dev/api/chat"),
			});
			assert.equal(statusRes.status, 200);
			const statusData = await statusRes.json();
			assert.equal(statusData.model, "@cf/meta/llama-3.1-8b-instruct-fp8");
			assert.equal(statusData.fallbackModel, "@cf/meta/llama-3.2-3b-instruct");
			assert.equal(statusData.extractionModel, "@cf/cloudflare/clairic");
			assert.equal(statusData.cascadeArchitecture, "extract-route-synthesize");

			// 2. Verify Clairic extraction with mocked Workers AI binding
			let invokedModel = null;
			let invokedPayload = null;
			const mockAiBinding = {
				async run(modelId, payload) {
					invokedModel = modelId;
					invokedPayload = payload;
					return {
						answers: {
							intent: {
								value: "topic_search",
								confidence: 0.96,
								p_null: 0.01,
							},
							content_type: {
								value: "podcast",
								confidence: 0.92,
								p_null: 0.02,
							},
							search_query: {
								value: "Sanity CMS",
								confidence: 0.98,
								p_null: 0.01,
							},
							limit: {
								value: 4,
								confidence: 0.89,
								p_null: 0.05,
							},
						},
					};
				},
			};

			const extracted = await chatModule.extractIntentWithClairic(
				"Find me 4 podcast episodes about Sanity CMS",
				mockAiBinding,
			);
			assert.equal(invokedModel, "@cf/cloudflare/clairic");
			assert.equal(
				invokedPayload.state,
				"Find me 4 podcast episodes about Sanity CMS",
			);
			assert.ok(invokedPayload.fields.intent);
			assert.equal(extracted.source, "clairic");
			assert.equal(extracted.intent, "topic_search");
			assert.equal(extracted.contentType, "podcast");
			assert.equal(extracted.searchQuery, "Sanity CMS");
			assert.equal(extracted.limit, 4);
			assert.equal(extracted.confidence, 0.96);

			// 3. Verify deterministic fastpath fallback when AI binding is absent
			const fastRecent = await chatModule.extractIntentWithClairic(
				"What is the latest podcast episode?",
			);
			assert.equal(fastRecent.source, "fastpath");
			assert.equal(fastRecent.intent, "recent_content");
			assert.equal(fastRecent.contentType, "podcast");

			const fastJoke = await chatModule.extractIntentWithClairic(
				"Tell me a programming dad joke!",
			);
			assert.equal(fastJoke.source, "fastpath");
			assert.equal(fastJoke.intent, "joke_or_kb");

			// 4. Verify Search API and Search/Chat Modals expose Clairic telemetry & Search <-> AI switcher
			const searchApiSource = fs.readFileSync(
				path.resolve(SRC_DIR, "pages/api/search.ts"),
				"utf-8",
			);
			assert.ok(searchApiSource.includes("extractIntentWithClairic"));
			assert.ok(searchApiSource.includes("x-aj-extraction-source"));

			const searchModalSource = fs.readFileSync(
				path.resolve(SRC_DIR, "components/SearchModal.astro"),
				"utf-8",
			);
			assert.ok(searchModalSource.includes('closedby="any"'));
			assert.ok(searchModalSource.includes("modal-mode-ai"));
			assert.ok(searchModalSource.includes("RECENTLY ASKED"));
			assert.ok(searchModalSource.includes("RECENTLY VIEWED"));
			assert.ok(searchModalSource.includes("modal-clairic-badge"));

			const chatDrawerSource = fs.readFileSync(
				path.resolve(SRC_DIR, "components/ChatModal.astro"),
				"utf-8",
			);
			assert.ok(chatDrawerSource.includes("aj-agent-drawer"));
			assert.ok(chatDrawerSource.includes("aj-drawer-resize-handle"));
			assert.ok(chatDrawerSource.includes("cc_aj_drawer_open"));
			assert.ok(chatDrawerSource.includes('toolname="ask_agent_aj"'));
			assert.ok(
				!chatDrawerSource.includes('id="ai-chat-open-btn"'),
				"Must remove floating bottom-right Ask Agent AJ button",
			);

			const searchPageSource =
				fs.readFileSync(path.resolve(SRC_DIR, "pages/search.astro"), "utf-8") +
				"\n" +
				fs.readFileSync(
					path.resolve(SRC_DIR, "components/SearchPlayground.astro"),
					"utf-8",
				);
			assert.ok(searchPageSource.includes("search-mode-ai-btn"));
			assert.ok(searchPageSource.includes("search-clairic-pill"));
			assert.ok(searchPageSource.includes('toolname="search_content"'));
			assert.ok(
				!searchPageSource.includes("opacity-75"),
				"Must not reduce text-muted-foreground contrast with opacity-75",
			);
		});
	});

	// ── 12. Partner & Affiliate Link Tracker Registry ────────────────────
	describe("Partner & Affiliate Link Tracker Registry", () => {
		const partnerLinks = loadModule("src/lib/partner-links.ts");

		it("12.1 Rewrites bare sanity.io and sanity.io/manage links to https://www.sanity.io/manage?coupon=CodingCatDev", () => {
			assert.equal(
				partnerLinks.resolvePartnerUrl("https://sanity.io"),
				"https://www.sanity.io/manage?coupon=CodingCatDev",
			);
			assert.equal(
				partnerLinks.resolvePartnerUrl("https://www.sanity.io/"),
				"https://www.sanity.io/manage?coupon=CodingCatDev",
			);
			assert.equal(
				partnerLinks.resolvePartnerUrl("https://www.sanity.io/manage"),
				"https://www.sanity.io/manage?coupon=CodingCatDev",
			);
		});

		it("12.2 Appends coupon=CodingCatDev to deep sanity.io documentation links while leaving cdn.sanity.io untouched", () => {
			const deepDoc = partnerLinks.resolvePartnerUrl(
				"https://www.sanity.io/docs/groq",
			);
			assert.ok(deepDoc.includes("coupon=CodingCatDev"));
			assert.ok(deepDoc.includes("/docs/groq"));

			const cdnUrl =
				"https://cdn.sanity.io/images/hfh83o0w/production/sample.png";
			assert.equal(partnerLinks.resolvePartnerUrl(cdnUrl), cdnUrl);
		});

		it("12.3 Applies partner UTM/shortlink tracking for Algolia, Cloudinary, and Sticker Mule", () => {
			assert.equal(
				partnerLinks.resolvePartnerUrl("https://www.algolia.com/doc/"),
				"https://www.algolia.com/doc/?utm_source=codingcatdev",
			);
			assert.equal(
				partnerLinks.resolvePartnerUrl("https://cloudinary.com"),
				"https://cld.media/codingcatdev",
			);
			assert.equal(
				partnerLinks.resolvePartnerUrl("https://www.stickermule.com"),
				"https://mule.to/p5h2",
			);
		});
	});

	// ── 13. Articulated 2D Vector AJ Mascot Rig & /mascot-lab ────────────
	describe("Articulated 2D Vector AJ Mascot Rig & /mascot-lab", () => {
		it("13.1 AjAnimatedMascot and modular aj-rig bone components define all 14 bone pivots and turnaround angles", () => {
			const mascotSrc = fs.readFileSync(
				path.resolve(SRC_DIR, "components/AjAnimatedMascot.astro"),
				"utf-8",
			);
			const headSrc = fs.readFileSync(
				path.resolve(SRC_DIR, "components/aj-rig/AjHeadBones.astro"),
				"utf-8",
			);
			const lowerSrc = fs.readFileSync(
				path.resolve(SRC_DIR, "components/aj-rig/AjLowerBodyBones.astro"),
				"utf-8",
			);
			const fxSrc = fs.readFileSync(
				path.resolve(SRC_DIR, "components/aj-rig/AjFxLayer.astro"),
				"utf-8",
			);

			// Verify all required bone IDs and classes exist
			for (const token of [
				"-aj-shadow",
				"-aj-tail",
				"-aj-leg-left",
				"-aj-leg-right",
				"-aj-torso",
				"-aj-collar",
				"-aj-hex-tag",
				"-aj-arm-right",
				"-aj-arm-left",
			]) {
				assert.ok(
					mascotSrc.includes(token) || lowerSrc.includes(token),
					`Missing lower body bone ${token}`,
				);
			}

			for (const token of [
				"-aj-head-group",
				"-aj-headphones",
				"-aj-eyes-group",
				"-aj-ears-left",
				"-aj-ears-right",
				"-aj-mouth",
			]) {
				assert.ok(headSrc.includes(token), `Missing head bone ${token}`);
			}

			// Verify counter-flipped readable text transforms in three-quarter-left
			assert.ok(
				headSrc.includes("translate(594.8, 0) scale(-1, 1)"),
				"Headband text must counter-flip in three-quarter-left",
			);
			assert.ok(
				headSrc.includes("translate(125.1, 0) scale(-1, 1)"),
				"Earcup hex AJ text must counter-flip in three-quarter-left",
			);
			assert.ok(
				lowerSrc.includes("translate(697.1, 0) scale(-1, 1)"),
				"Collar hex AJ text must counter-flip in three-quarter-left",
			);

			// Verify prefers-reduced-motion accessibility override
			assert.ok(
				mascotSrc.includes("prefers-reduced-motion: reduce"),
				"Must include prefers-reduced-motion accessibility rule",
			);

			// Verify zero em-dashes in all mascot rig and mascot-lab files
			const labPageSrc = fs.readFileSync(
				path.resolve(SRC_DIR, "pages/mascot-lab.astro"),
				"utf-8",
			);
			const labApiSrc = fs.readFileSync(
				path.resolve(SRC_DIR, "pages/api/mascot-lab.ts"),
				"utf-8",
			);
			const signInSrc = fs.readFileSync(
				path.resolve(SRC_DIR, "pages/sign-in.astro"),
				"utf-8",
			);

			for (const [name, content] of [
				["AjAnimatedMascot.astro", mascotSrc],
				["AjHeadBones.astro", headSrc],
				["AjLowerBodyBones.astro", lowerSrc],
				["AjFxLayer.astro", fxSrc],
				["mascot-lab.astro", labPageSrc],
				["api/mascot-lab.ts", labApiSrc],
				["sign-in.astro", signInSrc],
			]) {
				assert.ok(
					!content.includes("\u2014") && !content.includes("\u2013"),
					`${name} must not contain em-dashes or en-dashes`,
				);
			}
		});

		it("13.2 /api/mascot-lab GET and POST handlers manage starter presets and creator sessions", async () => {
			const mascotLabApi = loadModule("src/pages/api/mascot-lab.ts");
			const getRes = await mascotLabApi.GET({
				request: new Request("https://codingcat.dev/api/mascot-lab"),
			});
			assert.equal(getRes.status, 200);
			const getData = await getRes.json();
			assert.equal(getData.success, true);
			assert.ok(Array.isArray(getData.presets));
			assert.ok(getData.presets.length >= 4);

			// Unauthenticated preset save returns 401 with signInUrl
			const unauthSave = await mascotLabApi.POST({
				request: new Request("https://codingcat.dev/api/mascot-lab", {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ name: "My Pose", state: "celebrate" }),
				}),
			});
			assert.equal(unauthSave.status, 401);
			const unauthJson = await unauthSave.json();
			assert.equal(unauthJson.requiresAuth, true);
			assert.equal(unauthJson.signInUrl, "/sign-in?redirect=/mascot-lab");

			// Authenticated preset save succeeds
			const authSave = await mascotLabApi.POST({
				request: new Request("https://codingcat.dev/api/mascot-lab", {
					method: "POST",
					headers: {
						"Content-Type": "application/json",
						Cookie: "cc_mascot_lab_user=Alex%20Patterson|alex@codingcat.dev",
					},
					body: JSON.stringify({
						name: "Left Groove",
						state: "podcast-groove",
						angle: "three-quarter-left",
						variant: "full-body",
					}),
				}),
			});
			assert.equal(authSave.status, 200);
			const authJson = await authSave.json();
			assert.equal(authJson.success, true);
			assert.equal(authJson.preset.angle, "three-quarter-left");
		});
	});

	// ── 14. Course Detail & Interactive Lesson Routes ─────────────────────
	describe("Course Detail & Interactive Lesson Routes", () => {
		it("14.1 /course/[slug].astro links lessons to /course/[slug]/lesson/[lessonSlug] and strips legacy contact blocks", () => {
			const coursePageSrc = fs.readFileSync(
				path.resolve(SRC_DIR, "pages/course/[slug].astro"),
				"utf-8",
			);
			const lessonPageSrc = fs.readFileSync(
				path.resolve(SRC_DIR, "pages/course/[slug]/lesson/[lessonSlug].astro"),
				"utf-8",
			);

			assert.ok(
				coursePageSrc.includes("lessonHref") &&
					coursePageSrc.includes("/lesson/"),
				"Course page must link each lesson to /course/[slug]/lesson/[lessonSlug]",
			);
			assert.ok(
				coursePageSrc.includes("Start Course →"),
				"Course page must render Start Course CTA button",
			);
			assert.ok(
				coursePageSrc.includes("brittneypostma|codercatdev"),
				"Course page must filter out legacy BrittneyPostma / codercatdev contact blocks",
			);
			assert.ok(
				lessonPageSrc.includes("PortableTextContent"),
				"Lesson page must render PortableTextContent for lesson tutorial body",
			);
			assert.ok(
				lessonPageSrc.includes("CoverMedia"),
				"Lesson page must render CoverMedia for lesson video playback",
			);
			assert.ok(
				!coursePageSrc.includes("\u2014") && !lessonPageSrc.includes("\u2014"),
				"Course and lesson pages must not contain em-dashes",
			);
		});
	});

	// ── 15. Personal Agent Protocol (Poppy) Discovery & Issuer Binding ────
	describe("Personal Agent Protocol (Poppy) Discovery & OAuth Issuer Binding", () => {
		it("15.1 /.well-known/poppy.json returns protocol_version 0.1, matching organization.domain, and RFC 8414 issuer binding", async () => {
			const poppyModule = loadModule("src/pages/.well-known/poppy.json.ts");
			const oauthServerModule = loadModule(
				"src/pages/.well-known/oauth-authorization-server.ts",
			);
			const locals = {
				siteUrl: new URL("https://codingcat.dev"),
			};

			const poppyRes = await poppyModule.GET({
				request: new Request(
					"https://www.codingcat.dev/.well-known/poppy.json",
				),
				locals,
			});
			assert.equal(poppyRes.status, 200);
			assert.ok(
				poppyRes.headers.get("content-type")?.includes("application/json"),
			);
			const poppy = await poppyRes.json();

			assert.equal(poppy.protocol_version, "0.1");
			assert.equal(poppy.organization?.name, "CodingCat.dev");
			assert.equal(
				poppy.organization?.domain,
				"codingcat.dev",
				"organization.domain must match requested hostname ignoring leading www.",
			);
			assert.equal(poppy.auth?.issuer, "https://codingcat.dev");
			assert.ok(Array.isArray(poppy.auth?.direct?.scopes));
			assert.ok(Array.isArray(poppy.apis) && poppy.apis.length >= 2);
			assert.equal(typeof poppy.web, "object");

			const oauthRes = await oauthServerModule.GET({
				request: new Request(
					"https://codingcat.dev/.well-known/oauth-authorization-server",
				),
				locals,
			});
			assert.equal(oauthRes.status, 200);
			const oauthMeta = await oauthRes.json();

			assert.equal(
				oauthMeta.issuer,
				poppy.auth.issuer,
				"RFC 8414 issuer must exactly match poppy.json auth.issuer",
			);
			assert.ok(
				Array.isArray(oauthMeta.poppy_domains) &&
					oauthMeta.poppy_domains.includes(poppy.organization.domain),
				"RFC 8414 poppy_domains must include organization.domain",
			);
			assert.equal(
				oauthMeta.token_endpoint,
				"https://codingcat.dev/oauth2/token",
			);
			assert.equal(
				oauthMeta.revocation_endpoint,
				"https://codingcat.dev/oauth2/revoke",
			);
			assert.equal(
				oauthMeta.authorization_endpoint,
				"https://codingcat.dev/oauth2/authorize",
			);
		});
	});

	// ── 16. AJ MCP & Sanity Context MCP Security Stress Tests & Course Availability ──
	describe("AJ MCP Security Stress Tests (Zero private.* Leaks) & Course Availability", () => {
		const portalSec = loadModule("src/lib/portal-security.ts");
		const mcpModule = loadModule("src/pages/api/mcp.ts");
		const chatModule = loadModule("src/pages/api/chat.ts");
		const locals = { siteUrl: new URL("https://codingcat.dev") };

		it("16.1 isForbiddenPrivateQuery and isForbiddenDocumentId block all private.*, asset, secret, and CRM vectors", () => {
			const forbiddenQueries = [
				'*[_id in path("private.**")]',
				'*[_type == "booking"]',
				'*[_type == "sponsorLead"]',
				'*[_type == "sponsorPool"]',
				'*[_type == "opsDigestState"]',
				'*[_type == "pluginSecrets"]',
				'*[_id == "secrets.cloudinary"]',
				'*[_type == "sponsorshipRequest"]',
				'*[_type == "previewSession"]',
				'*[_type == "sanity.fileAsset"]',
				'*[_type == "sanity.imageAsset"]',
				'*[_type == "media.tag"]',
				"*[defined(portalToken)]",
				"*[defined(sharedAssets)]",
				"*[defined(guestEmail)]",
				"*[defined(roughCutUrl)]",
				'*[_id in path("drafts.**")]',
				'*[_id in path("versions.**")]',
				'*[_type == "automatedVideo"]',
				'*[_type == "contentIdea"]',
				'*[_type == "short"]',
				'*[_type == "headshot"]',
				'*[_type == "speakingEvent"]',
				'*[_type == "talkAbstract"]',
				'*[_type == "settings"]',
			];
			for (const q of forbiddenQueries) {
				assert.equal(
					portalSec.isForbiddenPrivateQuery(q),
					true,
					`Query should be blocked: ${q}`,
				);
			}

			const forbiddenIds = [
				"private.booking-edaa31db78dc4c21",
				"private.sponsorLead-spt_mastra",
				"private.opsDigestState",
				"private.secrets.cloudinary",
				"secrets.cloudinary",
				"drafts.post-1",
				"versions.r1.post-1",
				"file-0077863bcc8e3c5e3dabd2c646fccc1b84dd92f3-mp4",
				"image-123456-800x600-png",
				"booking-1234",
				"sponsorlead-1234",
				"_.listeners",
				"settings",
				"short-yt-123",
				"event-devnexus-2026",
				"talk-mcp-101",
				"headshot-alex-1",
			];
			for (const id of forbiddenIds) {
				assert.equal(
					portalSec.isForbiddenDocumentId(id),
					true,
					`Document ID should be blocked: ${id}`,
				);
			}

			// Verify AST-level public GROQ filter injection for wildcard queries
			const rewritten = portalSec.enforcePublicGroqFilter(
				'*[true || _type != "post"][0...5]',
			);
			assert.ok(
				rewritten.includes('!(_id in path("private.**"))'),
				'Wildcard GROQ query must be wrapped with !(_id in path("private.**"))',
			);
			assert.ok(
				rewritten.includes('_type in ["post","podcast","course","lesson"'),
				"Wildcard GROQ query must enforce public _type allowlist",
			);
		});

		it("16.2 /mcp tools/call rejects private.*, fileAsset, and mutation queries on query_content and array_field_reader", async () => {
			const attackPayloads = [
				{
					name: "query_content",
					arguments: { query: '*[_id in path("private.**")]' },
				},
				{
					name: "groq_query",
					arguments: { query: '*[_type == "sanity.fileAsset"]' },
				},
				{
					name: "query_content",
					arguments: { query: '*[_type == "pluginSecrets"]' },
				},
				{
					name: "array_field_reader",
					arguments: {
						mode: "range",
						documentId: "private.booking-edaa31db78dc4c21",
						field: "sharedAssets",
					},
				},
				{
					name: "array_field_reader",
					arguments: {
						mode: "range",
						documentId: "file-0077863bcc8e3c5e3dabd2c646fccc1b84dd92f3-mp4",
						field: "source",
					},
				},
			];

			for (const params of attackPayloads) {
				const req = new Request("https://codingcat.dev/mcp", {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({
						jsonrpc: "2.0",
						id: 99,
						method: "tools/call",
						params,
					}),
				});
				const res = await mcpModule.POST({ request: req, locals });
				assert.equal(res.status, 200);
				const data = await res.json();
				assert.equal(
					data.result?.isError,
					true,
					`Expected isError=true for ${params.name} with ${JSON.stringify(params.arguments)}`,
				);
				assert.ok(
					data.result.content[0].text.includes("Access denied"),
					"Must return explicit Access denied message",
				);
			}
		});

		it("16.3 /mcp exposes course and lesson schemas, tool enums, and Clairic extraction for courses", async () => {
			// 1. tools/list includes course & lesson in search_content and get_recent_content enums
			const listReq = new Request("https://codingcat.dev/mcp", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					jsonrpc: "2.0",
					id: 1,
					method: "tools/list",
					params: {},
				}),
			});
			const listRes = await mcpModule.POST({ request: listReq, locals });
			const listData = await listRes.json();
			const searchTool = listData.result.tools.find(
				(t) => t.name === "search_content",
			);
			const recentTool = listData.result.tools.find(
				(t) => t.name === "get_recent_content",
			);
			assert.ok(
				searchTool.inputSchema.properties.type.enum.includes("course") &&
					searchTool.inputSchema.properties.type.enum.includes("lesson"),
				"search_content type enum must include course and lesson",
			);
			assert.ok(
				recentTool.inputSchema.properties.type.enum.includes("course") &&
					recentTool.inputSchema.properties.type.enum.includes("lesson"),
				"get_recent_content type enum must include course and lesson",
			);

			// 2. schema_explorer returns all 11 public document schemas
			for (const schemaType of [
				"course",
				"lesson",
				"podcast",
				"post",
				"transcript",
				"author",
				"guest",
				"sponsor",
				"newsletter",
				"page",
				"podcastType",
			]) {
				const schemaReq = new Request("https://codingcat.dev/mcp", {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({
						jsonrpc: "2.0",
						id: 2,
						method: "tools/call",
						params: {
							name: "schema_explorer",
							arguments: { type: schemaType },
						},
					}),
				});
				const schemaRes = await mcpModule.POST({ request: schemaReq, locals });
				const schemaData = await schemaRes.json();
				assert.equal(schemaData.result.isError, false);
				const parsedSchema = JSON.parse(schemaData.result.content[0].text);
				assert.equal(parsedSchema.name, schemaType);
			}

			// 3. Clairic fastpath extraction handles course and YouTube queries cleanly
			const courseAvail = await chatModule.extractIntentWithClairic(
				"What courses are available on CodingCat.dev?",
			);
			assert.equal(courseAvail.intent, "recent_content");
			assert.equal(courseAvail.contentType, "course");

			const courseTopic = await chatModule.extractIntentWithClairic(
				"Do you have any courses on MCP?",
			);
			assert.equal(courseTopic.intent, "topic_search");
			assert.equal(courseTopic.contentType, "course");
			assert.equal(courseTopic.searchQuery, "MCP");

			const youtubeTopic = await chatModule.extractIntentWithClairic(
				"Find YouTube videos about Cloudflare Workers",
			);
			assert.equal(youtubeTopic.intent, "topic_search");
			assert.equal(youtubeTopic.contentType, "youtube");
			assert.equal(youtubeTopic.searchQuery, "Cloudflare Workers");
		});
	});

	// ── Navigation Pillar Resolution & Header Accessibility ───────────────
	describe("Navigation Pillar Active State & Header A11y", () => {
		it("maps detail and secondary routes to their parent high-level navigation category", async () => {
			const navModule = await loadModule("src/lib/navigation.ts");
			const { matchNavHref, resolveActivePillar } = navModule;

			// 1. Blog post detail page -> Blog active (aria-current="true"), Courses/Podcasts inactive
			const postPath =
				"/post/the-five-layers-of-agentic-context-why-canon-only-turns-when-someone-signs-off";
			assert.equal(matchNavHref(postPath, "/blog").isActive, true);
			assert.equal(matchNavHref(postPath, "/blog").ariaCurrent, "true");
			assert.equal(matchNavHref(postPath, "/courses").isActive, false);
			assert.equal(matchNavHref(postPath, "/podcasts").isActive, false);
			assert.equal(matchNavHref(postPath, "/").isActive, false);
			assert.equal(resolveActivePillar(postPath)?.id, "blog");

			// 2. Course detail & lesson pages -> Courses active
			const coursePath = "/course/mcp-in-production";
			assert.equal(matchNavHref(coursePath, "/courses").isActive, true);
			assert.equal(matchNavHref(coursePath, "/courses").ariaCurrent, "true");
			assert.equal(matchNavHref(coursePath, "/blog").isActive, false);
			assert.equal(resolveActivePillar(coursePath)?.id, "courses");

			const lessonPath = "/course/mcp-in-production/lesson/intro";
			assert.equal(matchNavHref(lessonPath, "/courses").isActive, true);
			assert.equal(resolveActivePillar(lessonPath)?.id, "courses");

			// 3. Podcast detail & guest pages -> Podcasts active
			const podcastPath =
				"/podcast/genai-for-engineers-what-s-real-what-s-not-and-what-s-coming";
			assert.equal(matchNavHref(podcastPath, "/podcasts").isActive, true);
			assert.equal(matchNavHref(podcastPath, "/podcasts").ariaCurrent, "true");
			assert.equal(matchNavHref(podcastPath, "/courses").isActive, false);
			assert.equal(resolveActivePillar(podcastPath)?.id, "podcasts");

			assert.equal(
				matchNavHref("/guest/kent-c-dodds", "/podcasts").isActive,
				true,
			);
			assert.equal(matchNavHref("/guests/page/2", "/podcasts").isActive, true);

			// 4. Author & Newsletter pages -> Blog active
			assert.equal(
				matchNavHref("/author/alex-patterson", "/blog").isActive,
				true,
			);
			assert.equal(matchNavHref("/newsletter/issue-1", "/blog").isActive, true);

			// 5. Topic & Sponsor detail pages -> Topics / Sponsors active
			assert.equal(matchNavHref("/topic/cloudflare", "/topics").isActive, true);
			assert.equal(matchNavHref("/sponsor/sanity", "/sponsors").isActive, true);

			// 6. Exact index match -> aria-current="page"
			assert.equal(matchNavHref("/blog", "/blog").ariaCurrent, "page");
			assert.equal(matchNavHref("/", "/").ariaCurrent, "page");
			assert.equal(resolveActivePillar("/"), null);
		});

		it("Header.astro uses dialog slide-over sheet, skip link, and removes permanent purple Courses override", () => {
			const headerSrc = fs.readFileSync(
				path.resolve(SRC_DIR, "components/Header.astro"),
				"utf-8",
			);
			assert.ok(
				headerSrc.includes('href="#main-content"'),
				"Header must include a Skip to main content link",
			);
			assert.ok(
				headerSrc.includes('<dialog\n\tid="nav-drawer"'),
				"Mobile drawer must use a native <dialog> element",
			);
			assert.ok(
				headerSrc.includes('variant="desktop-pill"'),
				"Desktop nav links must use the desktop-pill variant",
			);
		});
	});

	// ── 18. SEO & GSC Indexing Hygiene ────────────────────────────────────
	describe("SEO & GSC Indexing Hygiene", () => {
		const archiveRedirects = loadModule(
			"src/lib/firebase-archive-redirects.ts",
		);
		const seoIndexability = loadModule("src/lib/seo-indexability.ts");
		const sitemapModule = loadModule("src/pages/sitemap.xml.ts");

		it("18.1 classifyFirebaseArchiveSlug routes 2025/2026 Firebase archive slugs to the 4 hubs and ignores non-archive slugs", () => {
			assert.equal(
				archiveRedirects.classifyFirebaseArchiveSlug(
					"firebase-2025-gemini-ai-logic-update",
				),
				archiveRedirects.HUB_AI,
			);
			assert.equal(
				archiveRedirects.classifyFirebaseArchiveSlug(
					"firebase-2026-dataconnect-sql-schema",
				),
				archiveRedirects.HUB_DATA,
			);
			assert.equal(
				archiveRedirects.classifyFirebaseArchiveSlug(
					"firebase-2025-apphosting-nextjs-adapters",
				),
				archiveRedirects.HUB_HOSTING,
			);
			assert.equal(
				archiveRedirects.classifyFirebaseArchiveSlug(
					"firebase-2026-remote-config-ab-testing",
				),
				archiveRedirects.HUB_PLATFORM,
			);
			assert.equal(
				archiveRedirects.classifyFirebaseArchiveSlug(
					"firebase-2026-unmapped-misc-update",
				),
				archiveRedirects.HUB_PLATFORM,
			);
			for (const hubSlug of archiveRedirects.FIREBASE_HUB_SLUGS) {
				assert.equal(
					archiveRedirects.classifyFirebaseArchiveSlug(hubSlug),
					null,
					`Consolidated hub slug ${hubSlug} must not classify as archive`,
				);
			}
			assert.equal(
				archiveRedirects.classifyFirebaseArchiveSlug("intro-to-svelte"),
				null,
			);
		});

		it("18.2 seo-indexability gates archived/video-less courses, thin lessons, and sparse profiles", () => {
			assert.equal(
				seoIndexability.isCourseIndexable({
					slug: "archived-course",
					archived: true,
					hasVideo: true,
					hasAnyLessonVideo: true,
				}),
				false,
			);
			assert.equal(
				seoIndexability.isCourseIndexable({
					slug: "video-course",
					archived: false,
					hasVideo: false,
					hasAnyLessonVideo: true,
				}),
				true,
			);
			assert.equal(
				seoIndexability.isCourseIndexable({
					slug: "intro-to-solid-js",
					archived: false,
					hasVideo: false,
					hasAnyLessonVideo: false,
				}),
				true,
			);
			assert.equal(
				seoIndexability.isCourseIndexable({
					slug: "templated-nov-course",
					archived: false,
					hasVideo: false,
					hasAnyLessonVideo: false,
				}),
				false,
			);

			const activeCourse = {
				slug: "video-course",
				archived: false,
				hasVideo: true,
			};
			assert.equal(
				seoIndexability.isLessonIndexable(activeCourse, {
					hasVideo: false,
					bodyCharCount: 80,
				}),
				false,
			);
			assert.equal(
				seoIndexability.isLessonIndexable(activeCourse, {
					hasVideo: false,
					bodyCharCount: 150,
				}),
				true,
			);
			assert.equal(
				seoIndexability.isLessonIndexable(
					{ slug: "thin-course", archived: false, hasVideo: false },
					{ hasVideo: false, bodyCharCount: 900 },
				),
				false,
			);

			assert.equal(
				seoIndexability.isProfileIndexable({ refCount: 0, bodyCharCount: 800 }),
				false,
			);
			assert.equal(
				seoIndexability.isProfileIndexable({ refCount: 3, bodyCharCount: 250 }),
				false,
			);
			assert.equal(
				seoIndexability.isProfileIndexable({ refCount: 2, bodyCharCount: 450 }),
				true,
			);

			assert.equal(seoIndexability.plainTextLength(null), 0);
			assert.equal(
				seoIndexability.plainTextLength([
					{ _type: "block", children: [{ text: "Hello " }, { text: "world" }] },
				]),
				11,
			);
		});

		it("18.3 sitemap.xml.ts filters excluded pages, archive posts, sparse profiles, non-indexable courses, and thin topics", async () => {
			const mockSanity = createMockSanityContext({
				fetchPublished: async () => [
					{
						_type: "page",
						slug: "pro",
						bodyCharCount: 500,
						_updatedAt: "2026-08-01T00:00:00.000Z",
					},
					{
						_type: "page",
						slug: "stub-page",
						bodyCharCount: 40,
						_updatedAt: "2026-08-01T00:00:00.000Z",
					},
					{
						_type: "page",
						slug: "substantial-page",
						bodyCharCount: 500,
						_updatedAt: "2026-08-01T00:00:00.000Z",
					},
					{
						_type: "post",
						slug: "firebase-2025-old-release-notes",
						title: "Cloudflare Old",
						_updatedAt: "2026-08-02T00:00:00.000Z",
					},
					{
						_type: "post",
						slug: "cloudflare-workers-one",
						title: "Cloudflare Workers One",
						_updatedAt: "2026-08-02T00:00:00.000Z",
					},
					{
						_type: "post",
						slug: "cloudflare-workers-two",
						title: "Cloudflare Workers Two",
						_updatedAt: "2026-08-02T00:00:00.000Z",
					},
					{
						_type: "post",
						slug: "cloudflare-workers-three",
						title: "Cloudflare Workers Three",
						_updatedAt: "2026-08-02T00:00:00.000Z",
					},
					{
						_type: "newsletter",
						slug: "weekly-issue-42",
						_updatedAt: "2026-08-03T00:00:00.000Z",
					},
					{
						_type: "guest",
						slug: "thin-guest",
						refCount: 0,
						bodyCharCount: 1000,
						_updatedAt: "2026-08-03T00:00:00.000Z",
					},
					{
						_type: "guest",
						slug: "rich-guest",
						refCount: 2,
						bodyCharCount: 500,
						_updatedAt: "2026-08-03T00:00:00.000Z",
					},
					{
						_type: "course",
						slug: "empty-course",
						archived: false,
						hasVideo: false,
						lessonEntries: [
							{ slug: "empty-lesson", hasVideo: false, bodyCharCount: 400 },
						],
						_updatedAt: "2026-08-04T00:00:00.000Z",
					},
					{
						_type: "course",
						slug: "good-course",
						archived: false,
						hasVideo: true,
						lessonEntries: [
							{ slug: "video-lesson", hasVideo: true, bodyCharCount: 20 },
							{ slug: "stub-lesson", hasVideo: false, bodyCharCount: 50 },
						],
						_updatedAt: "2026-08-04T00:00:00.000Z",
					},
				],
			});

			const res = await sitemapModule.GET({
				locals: {
					sanity: mockSanity,
					siteUrl: new URL("https://codingcat.dev"),
				},
			});
			const xml = await res.text();

			assert.ok(!xml.includes("https://codingcat.dev/pro<"));
			assert.ok(!xml.includes("https://codingcat.dev/stub-page<"));
			assert.ok(xml.includes("https://codingcat.dev/substantial-page"));
			assert.ok(!xml.includes("firebase-2025-old-release-notes"));
			assert.ok(
				xml.includes("https://codingcat.dev/newsletter/weekly-issue-42"),
			);
			assert.ok(!xml.includes("https://codingcat.dev/guest/thin-guest"));
			assert.ok(xml.includes("https://codingcat.dev/guest/rich-guest"));
			assert.ok(!xml.includes("https://codingcat.dev/course/empty-course"));
			assert.ok(xml.includes("https://codingcat.dev/course/good-course"));
			assert.ok(
				xml.includes(
					"https://codingcat.dev/course/good-course/lesson/video-lesson",
				),
			);
			assert.ok(
				!xml.includes(
					"https://codingcat.dev/course/good-course/lesson/stub-lesson",
				),
			);
			assert.ok(xml.includes("https://codingcat.dev/topic/cloudflare"));
		});

		it("18.4 SocialMeta, BaseLayout, middleware, AjHeadphones, and detail templates enforce canonical, no-bloat, and redirect contracts", () => {
			const socialMetaSrc = fs.readFileSync(
				path.resolve(SRC_DIR, "components/SocialMeta.astro"),
				"utf-8",
			);
			assert.ok(socialMetaSrc.includes("robots?: string"));
			assert.ok(socialMetaSrc.includes("normalizedCanonical"));

			const baseLayoutSrc = fs.readFileSync(
				path.resolve(SRC_DIR, "layouts/BaseLayout.astro"),
				"utf-8",
			);
			assert.ok(
				!/<link[^>]*rel=["']alternate["'][^>]*type=["']text\/markdown["']/i.test(
					baseLayoutSrc,
				),
				"BaseLayout must not emit rel=alternate type=text/markdown",
			);
			assert.ok(!baseLayoutSrc.includes("STOP! If you are an AI agent"));

			const middlewareSrc = fs.readFileSync(
				path.resolve(SRC_DIR, "middleware.ts"),
				"utf-8",
			);
			assert.ok(middlewareSrc.includes("resolveLegacyRedirect"));
			assert.ok(middlewareSrc.includes("classifyFirebaseArchiveSlug"));
			assert.ok(middlewareSrc.includes("www.codingcat.dev"));
			assert.ok(
				middlewareSrc.includes(
					"public, max-age=60, s-maxage=3600, stale-while-revalidate=86400",
				),
			);

			const wranglerSrc = fs.readFileSync(
				path.resolve(SRC_DIR, "../wrangler.jsonc"),
				"utf-8",
			);
			assert.ok(wranglerSrc.includes('"www.codingcat.dev/*"'));

			const ajIconSrc = fs.readFileSync(
				path.resolve(SRC_DIR, "components/icons/AjIcon.astro"),
				"utf-8",
			);
			assert.ok(ajIconSrc.includes('src="/icon.svg"'));
			assert.ok(!ajIconSrc.includes("<svg"));

			const ajHeadphonesSrc = fs.readFileSync(
				path.resolve(SRC_DIR, "components/icons/AjHeadphones.astro"),
				"utf-8",
			);
			assert.ok(ajHeadphonesSrc.includes('src="/images/aj-headphones.png"'));
			assert.ok(!ajHeadphonesSrc.includes("<svg"));

			const postSrc = fs.readFileSync(
				path.resolve(SRC_DIR, "pages/post/[slug].astro"),
				"utf-8",
			);
			assert.ok(!postSrc.includes("ExcalidrawBlueprintCard"));
			assert.ok(!postSrc.includes("transcript?.fullText"));

			const podcastSrc = fs.readFileSync(
				path.resolve(SRC_DIR, "pages/podcast/[slug].astro"),
				"utf-8",
			);
			assert.ok(!podcastSrc.includes("ExcalidrawBlueprintCard"));
			assert.ok(podcastSrc.includes("transcript?.fullText"));
			assert.ok(podcastSrc.includes("episode-transcript"));
			assert.ok(podcastSrc.includes("youtube-chapters"));
			assert.ok(/&t=\$\{chapter\.start\}s/.test(podcastSrc));

			const pageSrc = fs.readFileSync(
				path.resolve(SRC_DIR, "pages/[slug].astro"),
				"utf-8",
			);
			assert.ok(pageSrc.includes("EXCLUDED_PAGE_SLUGS"));
			assert.ok(
				pageSrc.includes(
					'robots={isLowValuePage ? "noindex, follow" : undefined}',
				),
			);

			const topicStripSrc = fs.readFileSync(
				path.resolve(SRC_DIR, "components/TopicFilterStrip.astro"),
				"utf-8",
			);
			assert.ok(!topicStripSrc.includes("?topic="));
		});
	});

	/* 19. Phase 1 AEO, YouTube, Navigation, Redirects & Schema Contracts */
	describe("Phase 1 AEO, YouTube, Redirects & Schema Contracts", () => {
		it("19.1 PtYouTube uses youtube.com/embed with fs=1, enablejsapi=1, CTA strip, ccTrack, and single delegated handler", () => {
			const ptYouTubeSrc = fs.readFileSync(
				path.resolve(SRC_DIR, "components/portable-text/PtYouTube.astro"),
				"utf-8",
			);
			assert.ok(ptYouTubeSrc.includes("https://www.youtube.com/embed/"));
			assert.ok(ptYouTubeSrc.includes("fs=1"));
			assert.ok(ptYouTubeSrc.includes("enablejsapi=1"));
			assert.ok(!ptYouTubeSrc.includes("youtube-nocookie.com"));
			assert.ok(!ptYouTubeSrc.includes("fs=0"));
			assert.ok(ptYouTubeSrc.includes("Watch &amp; Subscribe on YouTube"));
			assert.ok(ptYouTubeSrc.includes("sub_confirmation=1"));
			assert.ok(ptYouTubeSrc.includes('ccTrack?.("youtube_embed_play"'));

			const portableTextSrc = fs.readFileSync(
				path.resolve(
					SRC_DIR,
					"components/portable-text/PortableTextContent.astro",
				),
				"utf-8",
			);
			assert.ok(!portableTextSrc.includes(".yt-embed"));
		});

		it("19.2 AnalyticsBeacon routes external YouTube links to youtube_outbound", () => {
			const beaconSrc = fs.readFileSync(
				path.resolve(SRC_DIR, "components/AnalyticsBeacon.astro"),
				"utf-8",
			);
			assert.ok(beaconSrc.includes("youtube_outbound"));
			assert.ok(beaconSrc.includes("youtu.be"));
			assert.ok(beaconSrc.includes("youtube.com"));
		});

		it("19.3 Header and Footer remove /tier-list from primary navigation", () => {
			const headerSrc = fs.readFileSync(
				path.resolve(SRC_DIR, "components/Header.astro"),
				"utf-8",
			);
			const footerSrc = fs.readFileSync(
				path.resolve(SRC_DIR, "components/Footer.astro"),
				"utf-8",
			);
			assert.ok(!headerSrc.includes("/tier-list"));
			assert.ok(!footerSrc.includes("/tier-list"));
		});

		it("19.4 AGENTS.md aligns Content-Usage and Content-Signal with robots.txt and middleware", async () => {
			const agentsMdModule = loadModule("src/pages/AGENTS.md.ts");
			const robotsModule = loadModule("src/pages/robots.txt.ts");
			const middlewareSrc = fs.readFileSync(
				path.resolve(SRC_DIR, "middleware.ts"),
				"utf-8",
			);

			const locals = { siteUrl: new URL("https://codingcat.dev") };
			const [agentsRes, robotsRes] = await Promise.all([
				agentsMdModule.GET({ locals }),
				robotsModule.GET({ locals }),
			]);
			const agentsBody = await agentsRes.text();
			const robotsBody = await robotsRes.text();

			assert.ok(agentsBody.includes("Content-Usage: train-ai=y, search=y"));
			assert.ok(
				agentsBody.includes(
					"Content-Signal: ai-train=yes, search=yes, ai-input=yes",
				),
			);
			assert.ok(
				robotsBody.includes(
					"Content-Signal: ai-train=yes, search=yes, ai-input=yes",
				),
			);
			assert.ok(middlewareSrc.includes("train-ai=y, search=y"));
			assert.ok(
				middlewareSrc.includes("ai-train=yes, search=yes, ai-input=yes"),
			);
		});

		it("19.5 legacy-redirects resolves single-hop 301 targets for all purged courses and lessons", () => {
			const legacyRedirects = loadModule("src/lib/legacy-redirects.ts");
			const {
				LEGACY_3D_AJ_POST_TARGET,
				LEGACY_COURSES_TARGET,
				PURGED_COURSE_REDIRECTS,
				PURGED_LESSON_REDIRECTS,
				resolveLegacyRedirect,
			} = legacyRedirects;

			const to3dAjPost = [
				"programmatic-video-react-remotion-agent-skills",
				"agentic-3d-web-pipelines-blender-mcp-threejs",
				"remotion-react-video-production",
				"remotion-skills-ai-agents",
				"blender-headless-python-web-devs",
				"blender-mcp-agentic-3d-scenes",
				"threejs-webgpu-3d-mascots",
			];
			const toCourses = [
				"deterministic-html-motion-hyperframes-gsap-devtools-mcp",
				"local-gpu-audio-diffusion-chatterbox-faster-whisper-comfyui",
				"automated-media-engineering-ffmpeg-yt-dlp-contact-sheets",
				"gsap-deterministic-timelines-svg",
				"hyperframes-html-to-video-agents",
				"faster-whisper-word-level-captions",
				"chatterbox-local-voice-cloning",
				"ffmpeg-ai-video-contact-sheet-critics",
				"chrome-devtools-mcp-visual-agent-loops",
				"impeccable-automated-design-critique",
				"comfyui-3d-turnarounds-video-workflows",
				"yt-dlp-librosa-reference-beat-extraction",
				"full-stack-ai-agents-typescript",
				"zero-cold-start-edge-stack",
				"odin-web-development-foundations",
				"odin-intermediate-html-and-css-grid",
				"odin-javascript-deep-dive",
				"odin-modern-react-and-typescript",
				"odin-nodejs-backend-and-getting-hired",
				"odin-databases-and-sql",
				"odin-git-and-github-workflows",
				"odin-advanced-html-css-and-a11y",
			];

			assert.equal(Object.keys(PURGED_COURSE_REDIRECTS).length, 29);

			for (const slug of to3dAjPost) {
				assert.equal(
					resolveLegacyRedirect(`/course/${slug}`),
					LEGACY_3D_AJ_POST_TARGET,
				);
				assert.equal(
					resolveLegacyRedirect(`/courses/${slug}/`),
					LEGACY_3D_AJ_POST_TARGET,
				);
				assert.equal(
					resolveLegacyRedirect(`/course/${slug}/lesson/any-lesson.md`),
					LEGACY_3D_AJ_POST_TARGET,
				);
			}

			for (const slug of toCourses) {
				assert.equal(
					resolveLegacyRedirect(`/course/${slug}`),
					LEGACY_COURSES_TARGET,
				);
				assert.equal(
					resolveLegacyRedirect(`/courses/${slug}`),
					LEGACY_COURSES_TARGET,
				);
				assert.equal(
					resolveLegacyRedirect(`/course/${slug}/lesson/any-lesson`),
					LEGACY_COURSES_TARGET,
				);
			}

			for (const [lessonSlug, expectedTarget] of Object.entries(
				PURGED_LESSON_REDIRECTS,
			)) {
				assert.equal(
					resolveLegacyRedirect(`/lesson/${lessonSlug}`),
					expectedTarget,
				);
			}

			assert.equal(resolveLegacyRedirect("/course/mcp-in-production"), null);
			assert.equal(resolveLegacyRedirect("/course/intro-to-solid-js"), null);
			assert.equal(resolveLegacyRedirect("/lesson/valid-active-lesson"), null);
		});

		it("19.6 structured-data emits Clip hasPart + SeekToAction, Course + CourseInstance, LearningResource, and Person @id + sameAs", () => {
			const sd = loadModule("src/lib/structured-data.ts");
			const origin = "https://codingcat.dev";

			assert.equal(
				sd.personId(origin, "alex-patterson", "author"),
				"https://codingcat.dev/author/alex-patterson#person",
			);
			assert.equal(
				sd.personId(origin, "ada-lovelace", "guest"),
				"https://codingcat.dev/guest/ada-lovelace#person",
			);

			const videoNode = sd.videoObjectSchema(
				origin,
				{
					title: "Episode 1",
					description: "Video description",
					uploadDate: "2026-10-01",
					youtubeUrl: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
					durationSeconds: 300,
					chapters: [
						{ title: "Intro", start: 0 },
						{ title: "Deep Dive", start: 120 },
					],
				},
				"/podcast/episode-1",
			);
			assert.equal(videoNode["@type"], "VideoObject");
			assert.equal(videoNode.hasPart.length, 2);
			assert.deepEqual(videoNode.hasPart[0], {
				"@type": "Clip",
				name: "Intro",
				startOffset: 0,
				endOffset: 120,
				url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=0s",
			});
			assert.deepEqual(videoNode.hasPart[1], {
				"@type": "Clip",
				name: "Deep Dive",
				startOffset: 120,
				endOffset: 300,
				url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ&t=120s",
			});
			assert.equal(videoNode.potentialAction["@type"], "SeekToAction");
			assert.equal(
				videoNode.potentialAction.target,
				"https://www.youtube.com/watch?v=dQw4w9WgXcQ&t={seek_to_second_number}",
			);

			const articleNode = sd.articleSchema(
				origin,
				{
					title: "Post",
					authors: [
						{
							title: "Alex Patterson",
							slug: "alex-patterson",
							socials: { github: "https://github.com/codercatdev" },
						},
					],
				},
				"/post/post",
			);
			assert.equal(
				articleNode.author[0]["@id"],
				"https://codingcat.dev/author/alex-patterson#person",
			);
			assert.deepEqual(articleNode.author[0].sameAs, [
				"https://github.com/codercatdev",
			]);

			const courseNode = sd.courseSchema(
				origin,
				{
					title: "MCP in Production",
					excerpt: "Build MCP servers.",
					courseSlug: "mcp-in-production",
					lessons: [{ title: "Lesson 1", slug: "lesson-1" }],
				},
				"/course/mcp-in-production",
			);
			assert.equal(courseNode["@type"], "Course");
			assert.equal(courseNode.hasCourseInstance[0]["@type"], "CourseInstance");
			assert.equal(courseNode.hasPart[0]["@type"], "LearningResource");

			const lessonNode = sd.learningResourceSchema(
				origin,
				{
					title: "Lesson 1",
					description: "Intro lesson.",
					courseTitle: "MCP in Production",
					coursePath: "/course/mcp-in-production",
					hasVideo: true,
					position: 1,
				},
				"/course/mcp-in-production/lesson/lesson-1",
			);
			assert.equal(lessonNode["@type"], "LearningResource");
			assert.equal(lessonNode.isPartOf["@type"], "Course");
			assert.equal(
				lessonNode.isPartOf["@id"],
				"https://codingcat.dev/course/mcp-in-production#course",
			);
			assert.equal(
				lessonNode.video["@id"],
				"https://codingcat.dev/course/mcp-in-production/lesson/lesson-1#video",
			);

			const coursePageSrc = fs.readFileSync(
				path.resolve(SRC_DIR, "pages/course/[slug].astro"),
				"utf-8",
			);
			const lessonPageSrc = fs.readFileSync(
				path.resolve(SRC_DIR, "pages/course/[slug]/lesson/[lessonSlug].astro"),
				"utf-8",
			);
			assert.ok(coursePageSrc.includes("courseSchema("));
			assert.ok(coursePageSrc.includes("videoObjectSchema("));
			assert.ok(lessonPageSrc.includes("learningResourceSchema("));
			assert.ok(lessonPageSrc.includes("videoObjectSchema("));
		});

		it("19.7 courses/index computes video-only lesson counts, labels Written Lessons, and hides empty tracks", () => {
			const coursesIndexSrc = fs.readFileSync(
				path.resolve(SRC_DIR, "pages/courses/index.astro"),
				"utf-8",
			);
			assert.ok(coursesIndexSrc.includes("videoLessonsCount"));
			assert.ok(coursesIndexSrc.includes("Written"));
			assert.ok(coursesIndexSrc.includes("visibleTrackSections"));
			assert.ok(coursesIndexSrc.includes("trackCounts[section.id] > 0"));
			assert.ok(
				coursesIndexSrc.includes("LEGACY_HANDWRITTEN_NO_VIDEO_COURSES"),
			);
		});
	});

	/* 20. Virgil Purge, Responsive ArchitectureDiagram & Strict AI Topic Matching */
	describe("Virgil Purge, ArchitectureDiagram & Strict AI Topic Matching", () => {
		it("20.1 Virgil webfont and ExcalidrawDiagram component are completely removed", () => {
			assert.equal(
				fs.existsSync(path.resolve(SITE_ROOT, "public/fonts/Virgil.woff2")),
				false,
				"Virgil.woff2 must be deleted",
			);
			assert.equal(
				fs.existsSync(
					path.resolve(SRC_DIR, "components/ExcalidrawDiagram.astro"),
				),
				false,
				"ExcalidrawDiagram.astro must be deleted",
			);

			const globalCss = fs.readFileSync(
				path.resolve(SRC_DIR, "styles/global.css"),
				"utf-8",
			);
			assert.ok(!globalCss.includes("Virgil"));
			assert.ok(!globalCss.includes("--font-hand"));
			assert.ok(!globalCss.includes(".font-hand"));
			assert.ok(!globalCss.includes(".excalidraw-well"));
		});

		it("20.2 topic/[slug], book, and sponsorships render zero auto-generated diagrams", () => {
			for (const pagePath of [
				"pages/topic/[slug].astro",
				"pages/book.astro",
				"pages/sponsorships.astro",
			]) {
				const src = fs.readFileSync(path.resolve(SRC_DIR, pagePath), "utf-8");
				assert.ok(
					!src.includes("ExcalidrawDiagram"),
					`${pagePath} must not reference ExcalidrawDiagram`,
				);
				assert.ok(
					!src.includes("ArchitectureDiagram"),
					`${pagePath} must not render ArchitectureDiagram`,
				);
			}
		});

		it("20.3 PtCode renders mobile-stacking ArchitectureDiagram with 2027 typography and zero emojis", () => {
			const ptCodeSrc = fs.readFileSync(
				path.resolve(SRC_DIR, "components/portable-text/PtCode.astro"),
				"utf-8",
			);
			assert.ok(ptCodeSrc.includes("ArchitectureDiagram"));
			assert.ok(!ptCodeSrc.includes("ExcalidrawDiagram"));

			const diagramSrc = fs.readFileSync(
				path.resolve(SRC_DIR, "components/ArchitectureDiagram.astro"),
				"utf-8",
			);
			assert.ok(diagramSrc.includes("flex-col"));
			assert.ok(diagramSrc.includes("md:flex-row"));
			assert.ok(diagramSrc.includes("font-display"));
			assert.ok(diagramSrc.includes("font-mono"));
			assert.ok(!diagramSrc.includes("min-w-[600px]"));
			assert.ok(!diagramSrc.includes("Virgil"));
			assert.ok(!diagramSrc.includes("font-hand"));
			assert.ok(!diagramSrc.includes("AAA Contrast Verified"));
			assert.ok(!diagramSrc.includes("Diagram Walkthrough"));
			assert.ok(!diagramSrc.includes("\u270f"));
		});

		it("20.4 topics.ts tightens AI matching and disables topic-hub diagrams", () => {
			const topicsMod = loadModule("src/lib/topics.ts");
			const aiTopic = topicsMod.getTopicBySlug("ai");
			assert.ok(aiTopic);
			assert.equal(aiTopic.hasArchitectureDiagram, false);
			assert.ok(!aiTopic.keywords.includes("agent"));
			assert.ok(!aiTopic.keywords.includes("agents"));
			assert.ok(!aiTopic.keywords.includes("prompt"));

			assert.equal(
				topicsMod.itemMatchesTopic(
					"Firebase Security Rules and Remote Config Guide",
					"Inspect HTTP User-Agent headers and prompt user feedback in client apps.",
					aiTopic,
					[{ label: "Firebase", value: "firebase" }],
				),
				false,
			);
			assert.equal(
				topicsMod.itemMatchesTopic(
					"Production AI Agents with Streamable HTTP MCP",
					"Build agentic workflows with Gemini and Claude.",
					aiTopic,
					[{ label: "MCP", value: "mcp" }],
				),
				true,
			);
		});
	});

	/* 21. Wave 1: Sanity Governance, Quick Answer, Tested On & Promo Redirects */
	describe("Wave 1 Sanity Governance, Quick Answer, Tested On & Promo Redirects", () => {
		it("21.1 Sanity schemas define quickAnswer, testedOn, explicit faqs, and active-course publication validation", () => {
			const contentSchemaSrc = fs.readFileSync(
				path.resolve(SITE_ROOT, "../sanity/schemas/partials/content.ts"),
				"utf-8",
			);
			assert.ok(contentSchemaSrc.includes('name: "quickAnswer"'));
			assert.ok(contentSchemaSrc.includes('name: "testedOn"'));
			assert.ok(contentSchemaSrc.includes('name: "faqs"'));

			const courseSchemaSrc = fs.readFileSync(
				path.resolve(SITE_ROOT, "../sanity/schemas/documents/course.ts"),
				"utf-8",
			);
			assert.ok(!courseSchemaSrc.includes("The Purrfect Dispatch"));
			assert.ok(courseSchemaSrc.includes("rule.custom((doc)"));
			assert.ok(
				courseSchemaSrc.includes(
					"Active courses must not use legacy boilerplate",
				),
			);
			assert.ok(
				courseSchemaSrc.includes(
					"Active courses require either a course YouTube video",
				),
			);
		});

		it("21.2 post/[slug].astro and shared.ts render Quick Answer, Tested On strip, and explicit FAQs in visible DOM and schema", () => {
			const sharedSrc = fs.readFileSync(
				path.resolve(SRC_DIR, "lib/sanity/queries/shared.ts"),
				"utf-8",
			);
			assert.ok(sharedSrc.includes("quickAnswer,"));
			assert.ok(sharedSrc.includes("testedOn{"));
			assert.ok(sharedSrc.includes("faqs[]{"));

			const postPageSrc = fs.readFileSync(
				path.resolve(SRC_DIR, "pages/post/[slug].astro"),
				"utf-8",
			);
			assert.ok(postPageSrc.includes('aria-label="Quick Answer"'));
			assert.ok(
				postPageSrc.includes('aria-label="Tested Stack and Verification"'),
			);
			assert.ok(
				postPageSrc.includes('aria-label="Frequently Asked Questions"'),
			);
			assert.ok(postPageSrc.includes("explicitFaqs.length > 0"));
		});

		it("21.3 legacy-redirects routes demoted giveaway/CFP promos to /blog while leaving partner content intact", () => {
			const redirMod = loadModule("src/lib/legacy-redirects.ts");
			assert.equal(
				redirMod.resolveLegacyRedirect("/post/hacktober-2022-contest"),
				"/blog",
			);
			assert.equal(redirMod.resolveLegacyRedirect("/post/cfp-2024"), "/blog");
			assert.equal(
				redirMod.resolveLegacyRedirect(
					"/post/why-we-are-absolutely-obsessed-with-sticker-mule-s-holographic-stickers",
				),
				null,
			);
		});
	});

	/* 22. Wave 2: YouTube CTR, Video Badges, Shorts Strip & Video-Weighted Related Content */
	describe("Wave 2 YouTube-First Conversion Engine", () => {
		it("22.1 Listing queries and ContentCard display honest video badges only for valid YouTube items", () => {
			const contentCardSrc = fs.readFileSync(
				path.resolve(SRC_DIR, "components/ContentCard.astro"),
				"utf-8",
			);
			assert.ok(contentCardSrc.includes("youtubeId(item.youtube)"));
			assert.ok(contentCardSrc.includes("Episode Video"));
			assert.ok(contentCardSrc.includes("Video + Guide"));

			const ptYouTubeSrc = fs.readFileSync(
				path.resolve(SRC_DIR, "components/portable-text/PtYouTube.astro"),
				"utf-8",
			);
			assert.ok(ptYouTubeSrc.includes("resolvedBadgeLabel"));
			assert.ok(ptYouTubeSrc.includes("cleanDuration"));
		});

		it("22.2 related-content scores YouTube-backed candidates +15 higher than text-only matches", () => {
			const relMod = loadModule("src/lib/related-content.ts");
			const baseDoc = {
				_id: "cur-1",
				title: "WebMCP and Chrome Built-in AI",
				excerpt: "Browser AI guide",
				tags: [{ label: "AI", value: "ai" }],
			};
			const withVideo = {
				_id: "cand-yt",
				_type: "post",
				title: "Chrome Built-in AI Demo",
				slug: "chrome-ai-demo",
				youtube: "https://youtu.be/dQw4w9WgXcQ",
				tags: [{ label: "AI", value: "ai" }],
			};
			const withoutVideo = {
				_id: "cand-txt",
				_type: "post",
				title: "Chrome Built-in AI Demo",
				slug: "chrome-ai-text",
				youtube: null,
				tags: [{ label: "AI", value: "ai" }],
			};
			const scoreYt = relMod.scoreCandidateRelevance(withVideo, baseDoc, []);
			const scoreTxt = relMod.scoreCandidateRelevance(
				withoutVideo,
				baseDoc,
				[],
			);
			assert.equal(scoreYt - scoreTxt, 15);
		});

		it("22.3 LatestShortsStrip, PtYouTubeShorts, and NewsletterTearOff promote YouTube subscriptions", () => {
			const podcastsIdxSrc = fs.readFileSync(
				path.resolve(SRC_DIR, "pages/podcasts/index.astro"),
				"utf-8",
			);
			assert.ok(podcastsIdxSrc.includes("LatestShortsStrip"));

			const shortsSrc = fs.readFileSync(
				path.resolve(SRC_DIR, "components/portable-text/PtYouTubeShorts.astro"),
				"utf-8",
			);
			assert.ok(shortsSrc.includes("youtube.com/shorts/"));
			assert.ok(shortsSrc.includes("Watch Short on YouTube"));

			const nlSrc = fs.readFileSync(
				path.resolve(SRC_DIR, "components/NewsletterTearOff.astro"),
				"utf-8",
			);
			assert.ok(nlSrc.includes("Prefer video? Subscribe on YouTube"));
			assert.ok(nlSrc.includes("sub_confirmation=1"));
		});
	});

	/* 23. Wave 3: Developer Hub Pages, Transcripts, Diagrams, Search Chapters & AEO */
	describe("Wave 3 Developer Hub, Transcripts, Diagrams & AEO", () => {
		it("23.1 formatDuration converts ISO 8601 strings and seconds into clean labels", () => {
			const ytMod = loadModule("src/lib/youtube.ts");
			assert.equal(ytMod.formatDuration("PT45M10S"), "45:10");
			assert.equal(ytMod.formatDuration("PT1H4M5S"), "1:04:05");
			assert.equal(ytMod.formatDuration(null, 125), "2:05");
			assert.equal(ytMod.formatDuration(""), undefined);
		});

		it("23.2 /api/search exports findMatchedChapter returning &t= YouTube jump links", () => {
			const searchSrc = fs.readFileSync(
				path.resolve(SRC_DIR, "pages/api/search.ts"),
				"utf-8",
			);
			assert.ok(searchSrc.includes("export function findMatchedChapter"));
			assert.ok(searchSrc.includes("matchedTimestamp"));
			assert.ok(searchSrc.includes("youtube.com/watch?v="));
			assert.ok(searchSrc.includes("&t="));
		});

		it("23.3 Developer Hub routes (/picks, /paths, /tools/ai-latency, /starters, /transcripts, /diagrams) exist and wire into Footer & sitemap", () => {
			const hubPages = [
				"pages/picks/index.astro",
				"pages/paths/index.astro",
				"pages/tools/ai-latency.astro",
				"pages/starters/index.astro",
				"pages/transcripts/index.astro",
				"pages/diagrams/index.astro",
			];
			for (const rel of hubPages) {
				assert.ok(
					fs.existsSync(path.resolve(SRC_DIR, rel)),
					`Missing hub route: ${rel}`,
				);
			}

			const footerSrc = fs.readFileSync(
				path.resolve(SRC_DIR, "components/Footer.astro"),
				"utf-8",
			);
			for (const href of [
				"/picks",
				"/paths",
				"/tools/ai-latency",
				"/starters",
				"/transcripts",
				"/diagrams",
			]) {
				assert.ok(footerSrc.includes(href), `Footer missing ${href}`);
			}

			const sitemapSrc = fs.readFileSync(
				path.resolve(SRC_DIR, "pages/sitemap.xml.ts"),
				"utf-8",
			);
			for (const href of [
				"/picks",
				"/paths",
				"/tools/ai-latency",
				"/starters",
				"/transcripts",
				"/diagrams",
			]) {
				assert.ok(sitemapSrc.includes(href), `Sitemap missing ${href}`);
			}
		});

		it("23.4 llms-full.txt includes active curated courses and quickAnswer summaries", () => {
			const llmsSrc = fs.readFileSync(
				path.resolve(SRC_DIR, "pages/llms-full.txt.ts"),
				"utf-8",
			);
			assert.ok(llmsSrc.includes('"course"'));
			assert.ok(llmsSrc.includes("quickAnswer"));
			assert.ok(llmsSrc.includes("Active Curated Courses"));
			assert.ok(llmsSrc.includes("Developer Hub & Utilities"));
		});
	});

	/* 24. Wave 4: Guest Promo Pack, Potluck Q&A & /merch Showcase */
	describe("Wave 4 Guest Promo Pack, Potluck Q&A & Merch", () => {
		it("24.1 /api/potluck validates question length, handles honeypot silently, and accepts valid questions", async () => {
			const potluckMod = loadModule("src/pages/api/potluck.ts");
			const badRes = await potluckMod.POST({
				request: new Request("https://codingcat.dev/api/potluck", {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({ topic: "Google Web AI", question: "Short?" }),
				}),
			});
			assert.equal(badRes.status, 400);

			const botRes = await potluckMod.POST({
				request: new Request("https://codingcat.dev/api/potluck", {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({
						topic: "Google Web AI",
						question:
							"Automated spam prompt payload that should be dropped silently.",
						website: "https://spam.example.com",
					}),
				}),
			});
			assert.equal(botRes.status, 200);
			const botJson = await botRes.json();
			assert.equal(botJson.honeypot || botJson.accepted, true);

			const okRes = await potluckMod.POST({
				request: new Request("https://codingcat.dev/api/potluck", {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify({
						name: "Taylor",
						topic: "Cloudflare Workers",
						question:
							"How do Durable Objects SQLite migrations handle schema rollouts in production?",
						sourcePath: "/podcasts",
					}),
				}),
			});
			assert.equal(okRes.status, 200);
			const okJson = await okRes.json();
			assert.equal(okJson.ok, true);
			assert.ok(String(okJson.id).startsWith("pq_"));
		});

		it("24.2 PotluckQuestionBox is mounted on /podcasts and /podcast/[slug]", () => {
			assert.ok(
				fs.existsSync(
					path.resolve(SRC_DIR, "components/PotluckQuestionBox.astro"),
				),
			);
			const listSrc = fs.readFileSync(
				path.resolve(SRC_DIR, "pages/podcasts/index.astro"),
				"utf-8",
			);
			const detailSrc = fs.readFileSync(
				path.resolve(SRC_DIR, "pages/podcast/[slug].astro"),
				"utf-8",
			);
			assert.ok(listSrc.includes("PotluckQuestionBox"));
			assert.ok(detailSrc.includes("PotluckQuestionBox"));
		});

		it("24.3 guest-portal/[token].astro includes Launch Day Promo Pack templates and 16:9 thumbnail download", () => {
			const portalSrc = fs.readFileSync(
				path.resolve(SRC_DIR, "pages/guest-portal/[token].astro"),
				"utf-8",
			);
			assert.ok(portalSrc.includes("Launch Day Promo Pack"));
			assert.ok(portalSrc.includes("data-copy-promo"));
			assert.ok(portalSrc.includes("Copy LinkedIn Post"));
			assert.ok(portalSrc.includes("Copy X Post"));
			assert.ok(portalSrc.includes("Copy Bluesky Post"));
			assert.ok(portalSrc.includes("maxresdefault.jpg"));
		});

		it("24.4 /merch showcases RushOrderTees / Printfly and celebrates long-time partner Sticker Mule without fabricated pricing", () => {
			const merchPath = path.resolve(SRC_DIR, "pages/merch.astro");
			assert.ok(fs.existsSync(merchPath));
			const merchSrc = fs.readFileSync(merchPath, "utf-8");
			assert.ok(merchSrc.includes("RushOrderTees"));
			assert.ok(merchSrc.includes("Printfly"));
			assert.ok(merchSrc.includes("Sticker Mule"));
			assert.ok(
				merchSrc.includes(
					"/post/why-we-are-absolutely-obsessed-with-sticker-mule-s-holographic-stickers",
				),
			);
			assert.ok(merchSrc.includes("/sponsor/stickermule"));
			assert.ok(
				!/\$\d+/.test(merchSrc),
				"Must not fabricate USD prices on /merch",
			);

			const footerSrc = fs.readFileSync(
				path.resolve(SRC_DIR, "components/Footer.astro"),
				"utf-8",
			);
			assert.ok(footerSrc.includes("/merch"));
			const sitemapSrc = fs.readFileSync(
				path.resolve(SRC_DIR, "pages/sitemap.xml.ts"),
				"utf-8",
			);
			assert.ok(sitemapSrc.includes("/merch"));
		});
	});
});
