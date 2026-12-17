import fs from "node:fs";
import path from "node:path";
import cloudflare from "@astrojs/cloudflare";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig, fontProviders } from "astro/config";

/**
 * Inline font files as Uint8Array at build time.
 * Required for OG image generation on Workers, which has no filesystem.
 * Harvested verbatim from the pre-Next Astro app (branch `dev`,
 * apps/web/astro.config.mjs) — it is the payoff of a long debugging arc
 * around Satori/workers-og and should not be re-derived.
 */
function rawFonts(extensions) {
	return {
		name: "vite-plugin-raw-fonts",
		enforce: "pre",
		resolveId(id, importer) {
			if (extensions.some((ext) => id.includes(ext))) {
				if (id.startsWith(".")) {
					return path.resolve(path.dirname(importer), id);
				}
				return id;
			}
		},
		load(id) {
			if (extensions.some((ext) => id.includes(ext))) {
				const buffer = fs.readFileSync(id);
				return `export default new Uint8Array([${Array.from(buffer).join(",")}]);`;
			}
		},
	};
}

export default defineConfig({
	session: false,
	security: {
		checkOrigin: false,
	},
	site: process.env.SITE_URL ?? "https://codingcat.dev",
	output: "server",
	adapter: cloudflare({
		// Images are Sanity CDN URLs already transformed by @sanity/image-url;
		// do not route them through Cloudflare Images.
		imageService: "passthrough",
		remoteBindings: false,
	}),
	integrations: [react()],
	// Replaces next/font/google. The CSS variable names match the ones
	// apps/web/app/globals.css already binds to body / headings, so the token
	// contract carries over unchanged.
	fonts: [
		{
			provider: fontProviders.google(),
			name: "Inter",
			cssVariable: "--font-inter",
			weights: ["400 700"],
			styles: ["normal"],
			subsets: ["latin"],
			fallbacks: ["system-ui", "sans-serif"],
		},
		{
			provider: fontProviders.google(),
			name: "Nunito",
			cssVariable: "--font-nunito",
			weights: ["400 900"],
			styles: ["normal"],
			subsets: ["latin"],
			fallbacks: ["system-ui", "sans-serif"],
		},
		{
			provider: fontProviders.google(),
			name: "Caveat",
			cssVariable: "--font-caveat",
			weights: ["400 700"],
			styles: ["normal"],
			subsets: ["latin"],
			fallbacks: ["cursive", "sans-serif"],
		},
		{
			provider: fontProviders.google(),
			name: "JetBrains Mono",
			cssVariable: "--font-mono",
			weights: ["400 700"],
			styles: ["normal"],
			subsets: ["latin"],
			fallbacks: ["monospace"],
		},
	],
	// Legacy RSS feed redirects. Listing stubs (/blog/page, /podcasts/page,
	// /authors, /guests, /sponsors) are implemented as dedicated SSR redirect
	// pages to guarantee true HTTP 302 Found status codes.
	redirects: {
		"/rss.xml": { status: 301, destination: "/blog/rss.xml" },
		"/podcast/rss.xml": { status: 301, destination: "/podcasts/rss.xml" },
		"/feed.xml": { status: 301, destination: "/blog/rss.xml" },
		"/feeds": { status: 301, destination: "/blog/rss.xml" },
		"/courses/rss.xml": { status: 301, destination: "/blog/rss.xml" },
		"/api/youtube/rss.xml": { status: 301, destination: "/podcasts/rss.xml" },
		"/login": { status: 301, destination: "/sign-in" },
		"/shorts": { status: 301, destination: "/podcasts" },
		"/studio": { status: 301, destination: "/" },
		"/portal": { status: 301, destination: "/sponsorships" },
		"/post/meta-muse-vs-grok-bot-2026-persistent-ai-agent-landscape": {
			status: 301,
			destination: "/course/full-stack-ai-agents-typescript",
		},
		"/course/deterministic-html5-video-rendering-hyperframes-gsap": {
			status: 301,
			destination:
				"/course/deterministic-html-motion-hyperframes-gsap-devtools-mcp",
		},
		"/post/deterministic-html5-video-rendering-hyperframes-gsap": {
			status: 301,
			destination:
				"/course/deterministic-html-motion-hyperframes-gsap-devtools-mcp",
		},
		"/course/local-rtx-5090-voice-cloning-f5-tts-chatterbox-whisper": {
			status: 301,
			destination:
				"/course/local-gpu-audio-diffusion-chatterbox-faster-whisper-comfyui",
		},
		"/post/local-rtx-5090-voice-cloning-f5-tts-chatterbox-whisper": {
			status: 301,
			destination:
				"/course/local-gpu-audio-diffusion-chatterbox-faster-whisper-comfyui",
		},
		"/course/visual-qa-reference-grammar-chrome-devtools-mcp-ffmpeg": {
			status: 301,
			destination: "/course/chrome-devtools-mcp-visual-agent-loops",
		},
		"/post/visual-qa-reference-grammar-chrome-devtools-mcp-ffmpeg": {
			status: 301,
			destination: "/course/chrome-devtools-mcp-visual-agent-loops",
		},
		"/course/hybrid-web-ai-gemini-nano-firebase-workers": {
			status: 301,
			destination:
				"/post/hybrid-web-ai-routing-gemini-nano-firebase-ai-logic-workers",
		},
		"/course/hybrid-web-ai-gemini-nano-webmcp-firebase": {
			status: 301,
			destination:
				"/post/hybrid-web-ai-routing-gemini-nano-firebase-ai-logic-workers",
		},
		"/course/odin-react-19-and-typescript": {
			status: 301,
			destination: "/course/odin-modern-react-and-typescript",
		},
		"/podcast": { status: 301, destination: "/sponsorships" },
		"/code-with-codingcatdev": { status: 301, destination: "/sponsorships" },
		"/blog-sponsorship": { status: 301, destination: "/sponsorships" },
		"/pro": { status: 301, destination: "/courses" },
		"/course/intro-to-svelte": { status: 301, destination: "/course/svelte" },
		"/posts": { status: 301, destination: "/blog" },
		"/tutorials": { status: 301, destination: "/courses" },
		"/frameworks": { status: 301, destination: "/topics" },
		"/languages": { status: 301, destination: "/topics" },
		"/categories": { status: 301, destination: "/topics" },
		"/tags": { status: 301, destination: "/topics" },
	},
	vite: {
		plugins: [tailwindcss(), rawFonts([".ttf", ".otf"])],
		assetsInclude: ["**/*.wasm"],
		optimizeDeps: {
			include: ["astro/assets/services/noop"],
		},
	},
});
