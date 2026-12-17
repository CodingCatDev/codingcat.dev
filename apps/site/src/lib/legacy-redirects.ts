export const LEGACY_3D_AJ_POST_TARGET =
	"/post/14-open-source-repos-code-driven-video-how-we-built-3d-aj";
export const LEGACY_COURSES_TARGET = "/courses";
export const LEGACY_BLOG_TARGET = "/blog";

/**
 * Legacy time-boxed contest / CFP promos moved back to draft in Sanity.
 */
export const PURGED_POST_REDIRECTS: Readonly<Record<string, string>> = {
	"cfp-2024": LEGACY_BLOG_TARGET,
	"hacktober-2022-contest": LEGACY_BLOG_TARGET,
};

/**
 * All 29 purged course slugs mapped to their canonical single-hop 301 destination.
 * - Flagship 1, Flagship 2, and Tool 01-05 -> /post/14-open-source-repos-code-driven-video-how-we-built-3d-aj
 * - Flagship 3-5, Tool 06-14, Mismatched 1-2, and Odin 1-8 -> /courses
 */
export const PURGED_COURSE_REDIRECTS: Readonly<Record<string, string>> = {
	"agentic-3d-web-pipelines-blender-mcp-threejs": LEGACY_3D_AJ_POST_TARGET,
	"automated-media-engineering-ffmpeg-yt-dlp-contact-sheets":
		LEGACY_COURSES_TARGET,
	"blender-headless-python-web-devs": LEGACY_3D_AJ_POST_TARGET,
	"blender-mcp-agentic-3d-scenes": LEGACY_3D_AJ_POST_TARGET,
	"chatterbox-local-voice-cloning": LEGACY_COURSES_TARGET,
	"chrome-devtools-mcp-visual-agent-loops": LEGACY_COURSES_TARGET,
	"comfyui-3d-turnarounds-video-workflows": LEGACY_COURSES_TARGET,
	"deterministic-html-motion-hyperframes-gsap-devtools-mcp":
		LEGACY_COURSES_TARGET,
	"faster-whisper-word-level-captions": LEGACY_COURSES_TARGET,
	"ffmpeg-ai-video-contact-sheet-critics": LEGACY_COURSES_TARGET,
	"full-stack-ai-agents-typescript": LEGACY_COURSES_TARGET,
	"gsap-deterministic-timelines-svg": LEGACY_COURSES_TARGET,
	"hyperframes-html-to-video-agents": LEGACY_COURSES_TARGET,
	"impeccable-automated-design-critique": LEGACY_COURSES_TARGET,
	"local-gpu-audio-diffusion-chatterbox-faster-whisper-comfyui":
		LEGACY_COURSES_TARGET,
	"odin-advanced-html-css-and-a11y": LEGACY_COURSES_TARGET,
	"odin-databases-and-sql": LEGACY_COURSES_TARGET,
	"odin-git-and-github-workflows": LEGACY_COURSES_TARGET,
	"odin-intermediate-html-and-css-grid": LEGACY_COURSES_TARGET,
	"odin-javascript-deep-dive": LEGACY_COURSES_TARGET,
	"odin-modern-react-and-typescript": LEGACY_COURSES_TARGET,
	"odin-nodejs-backend-and-getting-hired": LEGACY_COURSES_TARGET,
	"odin-web-development-foundations": LEGACY_COURSES_TARGET,
	"programmatic-video-react-remotion-agent-skills": LEGACY_3D_AJ_POST_TARGET,
	"remotion-react-video-production": LEGACY_3D_AJ_POST_TARGET,
	"remotion-skills-ai-agents": LEGACY_3D_AJ_POST_TARGET,
	"threejs-webgpu-3d-mascots": LEGACY_3D_AJ_POST_TARGET,
	"yt-dlp-librosa-reference-beat-extraction": LEGACY_COURSES_TARGET,
	"zero-cold-start-edge-stack": LEGACY_COURSES_TARGET,
};

/**
 * All 123 purged lesson slugs mapped to their parent course's canonical 301 destination
 * so legacy `/lesson/<slug>` routes never 404 or double-hop.
 */
export const PURGED_LESSON_REDIRECTS: Readonly<Record<string, string>> = {
	"agentic-3d-web-pipelines-blender-mcp-threejs-lesson-1-3d-turnaround":
		LEGACY_3D_AJ_POST_TARGET,
	"agentic-3d-web-pipelines-blender-mcp-threejs-lesson-2-blender-mcp":
		LEGACY_3D_AJ_POST_TARGET,
	"agentic-3d-web-pipelines-blender-mcp-threejs-lesson-3-pbr-shaders":
		LEGACY_3D_AJ_POST_TARGET,
	"agentic-3d-web-pipelines-blender-mcp-threejs-lesson-4-zero-lcp":
		LEGACY_3D_AJ_POST_TARGET,
	"agentic-3d-web-pipelines-blender-mcp-threejs-lesson-5-unified-rig":
		LEGACY_3D_AJ_POST_TARGET,
	"automated-media-engineering-ffmpeg-yt-dlp-contact-sheets-lesson-1-yt-dlp":
		LEGACY_COURSES_TARGET,
	"automated-media-engineering-ffmpeg-yt-dlp-contact-sheets-lesson-2-beats-json":
		LEGACY_COURSES_TARGET,
	"automated-media-engineering-ffmpeg-yt-dlp-contact-sheets-lesson-3-contact-sheet":
		LEGACY_COURSES_TARGET,
	"automated-media-engineering-ffmpeg-yt-dlp-contact-sheets-lesson-4-14-lufs":
		LEGACY_COURSES_TARGET,
	"automated-media-engineering-ffmpeg-yt-dlp-contact-sheets-lesson-5-ffmpeg-pipe":
		LEGACY_COURSES_TARGET,
	"blender-headless-python-web-devs-lesson-1-bpy-data":
		LEGACY_3D_AJ_POST_TARGET,
	"blender-headless-python-web-devs-lesson-2-modifiers":
		LEGACY_3D_AJ_POST_TARGET,
	"blender-headless-python-web-devs-lesson-3-pbr-tokens":
		LEGACY_3D_AJ_POST_TARGET,
	"blender-headless-python-web-devs-lesson-4-bone-rig":
		LEGACY_3D_AJ_POST_TARGET,
	"blender-headless-python-web-devs-lesson-5-headless-cli":
		LEGACY_3D_AJ_POST_TARGET,
	"blender-mcp-agentic-3d-scenes-lesson-1-blender-mcp":
		LEGACY_3D_AJ_POST_TARGET,
	"blender-mcp-agentic-3d-scenes-lesson-2-scene-info": LEGACY_3D_AJ_POST_TARGET,
	"blender-mcp-agentic-3d-scenes-lesson-3-code-exec": LEGACY_3D_AJ_POST_TARGET,
	"blender-mcp-agentic-3d-scenes-lesson-4-viewport-png":
		LEGACY_3D_AJ_POST_TARGET,
	"blender-mcp-agentic-3d-scenes-lesson-5-glb-sync": LEGACY_3D_AJ_POST_TARGET,
	"chatterbox-local-voice-cloning-lesson-1-ref-audio": LEGACY_COURSES_TARGET,
	"chatterbox-local-voice-cloning-lesson-2-zero-shot": LEGACY_COURSES_TARGET,
	"chatterbox-local-voice-cloning-lesson-3-pacing-tune": LEGACY_COURSES_TARGET,
	"chatterbox-local-voice-cloning-lesson-4-phonetics": LEGACY_COURSES_TARGET,
	"chatterbox-local-voice-cloning-lesson-5-crossfade": LEGACY_COURSES_TARGET,
	"chrome-devtools-mcp-visual-agent-loops-lesson-1-devtools-mcp":
		LEGACY_COURSES_TARGET,
	"chrome-devtools-mcp-visual-agent-loops-lesson-2-seek-snap":
		LEGACY_COURSES_TARGET,
	"chrome-devtools-mcp-visual-agent-loops-lesson-3-boundingbox":
		LEGACY_COURSES_TARGET,
	"chrome-devtools-mcp-visual-agent-loops-lesson-4-webgl-audit":
		LEGACY_COURSES_TARGET,
	"chrome-devtools-mcp-visual-agent-loops-lesson-5-score-8":
		LEGACY_COURSES_TARGET,
	"comfyui-3d-turnarounds-video-workflows-lesson-1-api-json":
		LEGACY_COURSES_TARGET,
	"comfyui-3d-turnarounds-video-workflows-lesson-2-multi-view":
		LEGACY_COURSES_TARGET,
	"comfyui-3d-turnarounds-video-workflows-lesson-3-image-3d":
		LEGACY_COURSES_TARGET,
	"comfyui-3d-turnarounds-video-workflows-lesson-4-gen-trace":
		LEGACY_COURSES_TARGET,
	"comfyui-3d-turnarounds-video-workflows-lesson-5-vram-queue":
		LEGACY_COURSES_TARGET,
	"deterministic-html-motion-hyperframes-gsap-devtools-mcp-lesson-1-seek-t":
		LEGACY_COURSES_TARGET,
	"deterministic-html-motion-hyperframes-gsap-devtools-mcp-lesson-2-hyperframes":
		LEGACY_COURSES_TARGET,
	"deterministic-html-motion-hyperframes-gsap-devtools-mcp-lesson-3-gsap-scrub":
		LEGACY_COURSES_TARGET,
	"deterministic-html-motion-hyperframes-gsap-devtools-mcp-lesson-4-impeccable":
		LEGACY_COURSES_TARGET,
	"deterministic-html-motion-hyperframes-gsap-devtools-mcp-lesson-5-devtools-mcp":
		LEGACY_COURSES_TARGET,
	"faster-whisper-word-level-captions-lesson-1-ctranslate2":
		LEGACY_COURSES_TARGET,
	"faster-whisper-word-level-captions-lesson-2-word-clock":
		LEGACY_COURSES_TARGET,
	"faster-whisper-word-level-captions-lesson-3-srt-json": LEGACY_COURSES_TARGET,
	"faster-whisper-word-level-captions-lesson-4-4-visemes":
		LEGACY_COURSES_TARGET,
	"faster-whisper-word-level-captions-lesson-5-keyword-cut":
		LEGACY_COURSES_TARGET,
	"ffmpeg-ai-video-contact-sheet-critics-lesson-1-image2pipe":
		LEGACY_COURSES_TARGET,
	"ffmpeg-ai-video-contact-sheet-critics-lesson-2-tile-6x5":
		LEGACY_COURSES_TARGET,
	"ffmpeg-ai-video-contact-sheet-critics-lesson-3-360px-test":
		LEGACY_COURSES_TARGET,
	"ffmpeg-ai-video-contact-sheet-critics-lesson-4-loudnorm":
		LEGACY_COURSES_TARGET,
	"ffmpeg-ai-video-contact-sheet-critics-lesson-5-loop-check":
		LEGACY_COURSES_TARGET,
	"why-typescript-won-the-ai-application-layer": LEGACY_COURSES_TARGET,
	"deterministic-agent-workflows-vs-autonomous-loops": LEGACY_COURSES_TARGET,
	"hybrid-web-ai-routing-browser-gemini-nano-cloud": LEGACY_COURSES_TARGET,
	"serverless-gpus-without-dockerfiles-runpod-flash": LEGACY_COURSES_TARGET,
	"agent-evals-guardrails-spend-caps-in-production": LEGACY_COURSES_TARGET,
	"gsap-deterministic-timelines-svg-lesson-1-tl-time-t": LEGACY_COURSES_TARGET,
	"gsap-deterministic-timelines-svg-lesson-2-ui-morph": LEGACY_COURSES_TARGET,
	"gsap-deterministic-timelines-svg-lesson-3-svg-pivots": LEGACY_COURSES_TARGET,
	"gsap-deterministic-timelines-svg-lesson-4-spring-ease":
		LEGACY_COURSES_TARGET,
	"gsap-deterministic-timelines-svg-lesson-5-a11y-motion":
		LEGACY_COURSES_TARGET,
	"hyperframes-html-to-video-agents-lesson-1-1-file-html":
		LEGACY_COURSES_TARGET,
	"hyperframes-html-to-video-agents-lesson-2-frame-hook": LEGACY_COURSES_TARGET,
	"hyperframes-html-to-video-agents-lesson-3-font-datauri":
		LEGACY_COURSES_TARGET,
	"hyperframes-html-to-video-agents-lesson-4-seeded-hash":
		LEGACY_COURSES_TARGET,
	"hyperframes-html-to-video-agents-lesson-5-speed-test": LEGACY_COURSES_TARGET,
	"impeccable-automated-design-critique-lesson-1-slop-trap":
		LEGACY_COURSES_TARGET,
	"impeccable-automated-design-critique-lesson-2-impeccable":
		LEGACY_COURSES_TARGET,
	"impeccable-automated-design-critique-lesson-3-type-scale":
		LEGACY_COURSES_TARGET,
	"impeccable-automated-design-critique-lesson-4-spring-tiers":
		LEGACY_COURSES_TARGET,
	"impeccable-automated-design-critique-lesson-5-polish-gate":
		LEGACY_COURSES_TARGET,
	"local-gpu-audio-diffusion-chatterbox-faster-whisper-comfyui-lesson-1-chatterbox":
		LEGACY_COURSES_TARGET,
	"local-gpu-audio-diffusion-chatterbox-faster-whisper-comfyui-lesson-2-phonetics":
		LEGACY_COURSES_TARGET,
	"local-gpu-audio-diffusion-chatterbox-faster-whisper-comfyui-lesson-3-faster-whisper":
		LEGACY_COURSES_TARGET,
	"local-gpu-audio-diffusion-chatterbox-faster-whisper-comfyui-lesson-4-aj-visemes":
		LEGACY_COURSES_TARGET,
	"local-gpu-audio-diffusion-chatterbox-faster-whisper-comfyui-lesson-5-comfyui-api":
		LEGACY_COURSES_TARGET,
	"gpu-accelerated-css-transforms-and-view-transitions": LEGACY_COURSES_TARGET,
	"wcag-accessibility-aria-focus-rings-and-screen-readers":
		LEGACY_COURSES_TARGET,
	"sql-joins-aggregations-subqueries-and-indexing": LEGACY_COURSES_TARGET,
	"edge-sqlite-cloudflare-d1-and-drizzle-orm": LEGACY_COURSES_TARGET,
	"git-internals-commits-trees-and-staging-area": LEGACY_COURSES_TARGET,
	"branching-merging-and-rebasing-without-fear": LEGACY_COURSES_TARGET,
	"css-grid-architecture-2d-layouts-and-subgrid": LEGACY_COURSES_TARGET,
	"modern-html-forms-client-validation-and-user-valid": LEGACY_COURSES_TARGET,
	"event-loop-promises-async-await-and-fetch": LEGACY_COURSES_TARGET,
	"test-driven-development-vitest-and-pure-functions": LEGACY_COURSES_TARGET,
	"effects-custom-hooks-and-avoiding-useeffect-traps": LEGACY_COURSES_TARGET,
	"type-safe-routing-data-fetching-and-server-rendering": LEGACY_COURSES_TARGET,
	"http-servers-middleware-pipelines-and-hono-vs-express":
		LEGACY_COURSES_TARGET,
	"engineering-portfolio-open-source-prs-and-system-design-interviews":
		LEGACY_COURSES_TARGET,
	"how-the-web-works-http-dns-and-devtools": LEGACY_COURSES_TARGET,
	"semantic-html5-dom-tree-and-accessibility": LEGACY_COURSES_TARGET,
	"css-box-model-cascade-and-flexbox-layout-engine": LEGACY_COURSES_TARGET,
	"javascript-fundamentals-variables-functions-and-dom-events":
		LEGACY_COURSES_TARGET,
	"programmatic-video-react-remotion-agent-skills-lesson-1-usecurrentframe":
		LEGACY_3D_AJ_POST_TARGET,
	"programmatic-video-react-remotion-agent-skills-lesson-2-agent-skills":
		LEGACY_3D_AJ_POST_TARGET,
	"programmatic-video-react-remotion-agent-skills-lesson-3-spring-math":
		LEGACY_3D_AJ_POST_TARGET,
	"programmatic-video-react-remotion-agent-skills-lesson-4-adaptive-ratio":
		LEGACY_3D_AJ_POST_TARGET,
	"programmatic-video-react-remotion-agent-skills-lesson-5-parallel-render":
		LEGACY_3D_AJ_POST_TARGET,
	"remotion-react-video-production-lesson-1-usecurrentframe":
		LEGACY_3D_AJ_POST_TARGET,
	"remotion-react-video-production-lesson-2-sequence": LEGACY_3D_AJ_POST_TARGET,
	"remotion-react-video-production-lesson-3-spring": LEGACY_3D_AJ_POST_TARGET,
	"remotion-react-video-production-lesson-4-data-props":
		LEGACY_3D_AJ_POST_TARGET,
	"remotion-react-video-production-lesson-5-npx-remotion":
		LEGACY_3D_AJ_POST_TARGET,
	"remotion-skills-ai-agents-lesson-1-skill-gap": LEGACY_3D_AJ_POST_TARGET,
	"remotion-skills-ai-agents-lesson-2-npx-skills": LEGACY_3D_AJ_POST_TARGET,
	"remotion-skills-ai-agents-lesson-3-style-gate": LEGACY_3D_AJ_POST_TARGET,
	"remotion-skills-ai-agents-lesson-4-state-lists": LEGACY_3D_AJ_POST_TARGET,
	"remotion-skills-ai-agents-lesson-5-sub-agents": LEGACY_3D_AJ_POST_TARGET,
	"threejs-webgpu-3d-mascots-lesson-1-lazy-webgl": LEGACY_3D_AJ_POST_TARGET,
	"threejs-webgpu-3d-mascots-lesson-2-gltfloader": LEGACY_3D_AJ_POST_TARGET,
	"threejs-webgpu-3d-mascots-lesson-3-aces-filmic": LEGACY_3D_AJ_POST_TARGET,
	"threejs-webgpu-3d-mascots-lesson-4-pupil-track": LEGACY_3D_AJ_POST_TARGET,
	"threejs-webgpu-3d-mascots-lesson-5-cc-seek": LEGACY_3D_AJ_POST_TARGET,
	"yt-dlp-librosa-reference-beat-extraction-lesson-1-yt-dlp-cli":
		LEGACY_COURSES_TARGET,
	"yt-dlp-librosa-reference-beat-extraction-lesson-2-0-5s-slice":
		LEGACY_COURSES_TARGET,
	"yt-dlp-librosa-reference-beat-extraction-lesson-3-style-guide":
		LEGACY_COURSES_TARGET,
	"yt-dlp-librosa-reference-beat-extraction-lesson-4-beats-json":
		LEGACY_COURSES_TARGET,
	"yt-dlp-librosa-reference-beat-extraction-lesson-5-downbeat-cut":
		LEGACY_COURSES_TARGET,
	"why-v8-isolates-beat-containers-at-the-edge": LEGACY_COURSES_TARGET,
	"astro-7-server-islands-cloudflare-workers-setup": LEGACY_COURSES_TARGET,
	"sqlite-at-the-edge-with-cloudflare-d1": LEGACY_COURSES_TARGET,
	"self-hosted-edge-authentication-better-auth-d1": LEGACY_COURSES_TARGET,
	"zero-downtime-cicd-observability-cloudflare": LEGACY_COURSES_TARGET,
};

function decodeSegment(segment: string): string {
	try {
		return decodeURIComponent(segment);
	} catch {
		return segment;
	}
}

/**
 * Resolves single-hop 301 redirect targets for purged courses and lessons.
 * Matches:
 * - `/course/<purged-slug>` and `/courses/<purged-slug>`
 * - `/course/<purged-slug>/lesson/<anything>` and `/course/<purged-slug>/<anything>`
 * - `/lesson/<purged-lesson-slug>`
 * Supports trailing slashes and `.md` / `/index.md` suffixes.
 */
export function resolveLegacyRedirect(pathname: string): string | null {
	if (!pathname) {
		return null;
	}
	const pathOnly = pathname.split(/[?#]/, 1)[0] || pathname;
	const cleanPath =
		pathOnly.length > 1 ? pathOnly.replace(/\/+$/, "") || "/" : pathOnly;
	const normalized =
		cleanPath.replace(/\/index\.md$/i, "").replace(/\.md$/i, "") || "/";

	const courseMatch = normalized.match(/^\/courses?\/([^/]+)(?:\/.*)?$/i);
	if (courseMatch?.[1]) {
		const courseSlug = decodeSegment(courseMatch[1]).toLowerCase();
		if (Object.hasOwn(PURGED_COURSE_REDIRECTS, courseSlug)) {
			return PURGED_COURSE_REDIRECTS[courseSlug];
		}
	}

	const lessonMatch = normalized.match(/^\/lesson\/([^/]+)$/i);
	if (lessonMatch?.[1]) {
		const lessonSlug = decodeSegment(lessonMatch[1]).toLowerCase();
		if (Object.hasOwn(PURGED_LESSON_REDIRECTS, lessonSlug)) {
			return PURGED_LESSON_REDIRECTS[lessonSlug];
		}
	}

	const postMatch = normalized.match(/^\/post\/([^/]+)$/i);
	if (postMatch?.[1]) {
		const postSlug = decodeSegment(postMatch[1]).toLowerCase();
		if (Object.hasOwn(PURGED_POST_REDIRECTS, postSlug)) {
			return PURGED_POST_REDIRECTS[postSlug];
		}
	}

	return null;
}
