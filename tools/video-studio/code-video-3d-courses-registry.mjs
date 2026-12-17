/**
 * 19 Code-Driven Video & 3D Web Courses Registry (`tools/video-studio/code-video-3d-courses-registry.mjs`)
 *
 * Includes:
 * - 5 Flagship Stack Courses (grouping the 14 open-source repos by architectural layer)
 * - 14 Dedicated Tool-by-Tool Courses (1 Course per GitHub repo from `@0xnicc0` / `@seeconvm`)
 * - 5 Full Lessons per Course (95 Lessons total), each with 5-part narration, 3-stage dark-mode
 *   Architecture Diagram spec, production TypeScript/Python code, and 4-row Comparison Table.
 * - Zero em-dashes anywhere.
 */

function makeLesson({
	id,
	slug,
	title,
	thumbWhite,
	thumbAccent,
	poseIndex = 0,
	leftCaption = "LEGACY TRAP",
	bad = [
		["Manual Timeline", "Slow Edits"],
		["Timer Drift", "setTimeout()"],
		["Zero Critique", "1st Pass Ships"],
	],
	center = ["window.seek(t)", "Pure Function", "DETERMINISTIC"],
	rightCaption = "CODE STUDIO",
	good = [
		["60fps Frame Lock", "Closed Springs"],
		["Automated Critic", "Contact Sheet"],
	],
	codeFilename = "src/motion/seek.ts",
	codeLines = [],
	tableRows = [],
	hook = "",
	diagramText = "",
	codeText = "",
	tableText = "",
	verdict = "",
	proTip = "",
}) {
	return {
		_id: id,
		slug,
		title,
		thumbWhite,
		thumbAccent,
		poseIndex,
		diagram: {
			leftCaption,
			badNodes: bad.map(([l, s]) => ({ label: l, sub: s })),
			centerNode: { label: center[0], sub: center[1] },
			centerCaption: center[2] || "ARCHITECTURE",
			rightCaption,
			goodNodes: good.map(([l, s]) => ({ label: l, sub: s })),
		},
		codeFilename,
		codeLines,
		table: {
			headers: [
				"Dimension",
				"Deterministic 2026 Pattern",
				"Legacy Anti-Pattern",
				"Why It Matters in Production",
			],
			rows: tableRows,
		},
		keypoints: [
			hook.split(".")[0],
			diagramText.split(".")[0],
			codeText.split(".")[0],
		],
		proTip,
		narration: {
			hook,
			diagram: diagramText,
			code: codeText,
			table: tableText,
			verdict,
		},
	};
}

const COURSE_SPECS = [
	// ============================================================================
	// PART A: 5 FLAGSHIP STACK COURSES
	// ============================================================================
	{
		id: "course-flagship-1-remotion-agent-skills-2026",
		slug: "programmatic-video-react-remotion-agent-skills",
		title:
			"Flagship 1: Programmatic Video with React, Remotion & Agent Skills",
		thumbWhite: "Remotion +",
		thumbAccent: "Agent Skills",
		repo: "github.com/remotion-dev/remotion + github.com/remotion-dev/skills",
		description:
			"Master declarative React video composition with Remotion and Remotion Skills. Learn how to teach AI coding agents to render multi-aspect-ratio 60fps product launch videos without timer drift.",
		codeFilename: "src/remotion/AjLaunchComposition.tsx",
		baseCode: [
			'import { AbsoluteFill, Sequence, spring, useCurrentFrame, useVideoConfig } from "remotion";',
			"",
			"export const AjLaunchComposition: React.FC<{ title: string }> = ({ title }) => {",
			"  const frame = useCurrentFrame();",
			"  const { fps } = useVideoConfig();",
			"  const scale = spring({ frame, fps, config: { damping: 14, stiffness: 180 } });",
			"  return (",
			'    <AbsoluteFill style={{ backgroundColor: "#0B1326", color: "#FFFFFF" }}>',
			"      <Sequence from={0} durationInFrames={90}>",
			"        <h1 style={{ transform: `scale(${scale})` }}>{title}</h1>",
			"      </Sequence>",
			"    </AbsoluteFill>",
			"  );",
			"};",
		],
		focusTopics: [
			["Deterministic Frame Math with useCurrentFrame()", "useCurrentFrame", "Frame Lock"],
			["Wiring remotion-dev/skills into Claude Code & Antigravity", "Agent Skills", "SKILL.md"],
			["Physics-Based Spring Transitions & Sequence Composition", "Spring Math", "Overshoot"],
			["Multi-Aspect-Ratio Adaptive Layouts (16:9, 9:16, 1:1)", "Adaptive Ratio", "No Crops"],
			["Distributed Lambda & Local RTX 5090 MP4 Rendering", "Parallel Render", "60fps MP4"],
		],
	},
	{
		id: "course-flagship-2-blender-mcp-threejs-3d-aj-2026",
		slug: "agentic-3d-web-pipelines-blender-mcp-threejs",
		title:
			"Flagship 2: Agentic 3D Web Pipelines with Blender, Blender MCP & Three.js",
		thumbWhite: "3D AJ Rig",
		thumbAccent: "Blender + Three",
		repo: "github.com/blender/blender + ahujasid/mcp-for-blender + mrdoob/three.js",
		description:
			"Go behind the scenes of how we built 3D AJ the Cat on CodingCat.dev. Connect AI agents to Blender via Blender MCP, export compact glTF 2.0 (.glb) armatures, and render them in Three.js with deterministic window.seek(t) physics.",
		codeFilename: "src/components/Aj3dScene.ts",
		baseCode: [
			'import * as THREE from "three";',
			'import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";',
			'import { computeAjPoseAtTime } from "@/lib/aj-motion-engine";',
			"",
			"export async function loadRiggedAjModel(scene: THREE.Scene) {",
			"  const loader = new GLTFLoader();",
			'  const gltf = await loader.loadAsync("/models/aj-3d-mascot.glb");',
			'  const head = gltf.scene.getObjectByName("AjHeadGroup");',
			"  const pose = computeAjPoseAtTime(2.5, \"idle-wave\");",
			"  if (head) head.rotation.z = THREE.MathUtils.degToRad(pose.headRotateDeg);",
			"  scene.add(gltf.scene);",
			"}",
		],
		focusTopics: [
			["From 2D Turnaround Sheet to 3D Mesh & Canonical Node Hierarchy", "3D Turnaround", "GLB Nodes"],
			["Controlling Blender 5.0 Over TCP Socket with Blender MCP", "Blender MCP", "Socket 9876"],
			["PBR Vinyl-Toy Materials, Royal Purple Rim Lights & ACES Tone Mapping", "PBR Shaders", "Rim Lights"],
			["Zero-LCP-Penalty Lazy Loading & Orbital Camera Controls in Three.js", "Zero LCP", "Three.js"],
			["Unifying 2D Vector SVG and 3D GLB Bones Under window.seek(t)", "Unified Rig", "seek(t)"],
		],
	},
	{
		id: "course-flagship-3-hyperframes-gsap-impeccable-devtools-2026",
		slug: "deterministic-html-motion-hyperframes-gsap-devtools-mcp",
		title:
			"Flagship 3: Deterministic HTML Motion & Critique with HyperFrames, GSAP, Impeccable & Chrome DevTools MCP",
		thumbWhite: "HyperFrames",
		thumbAccent: "+ DevTools MCP",
		repo: "heygen-com/hyperframes + greensock/GSAP + pbakaus/impeccable + ChromeDevTools/chrome-devtools-mcp",
		description:
			"Build framework-agnostic HTML-to-video pipelines for AI agents. Combine HyperFrames, paused GSAP timelines, Impeccable design linting, and Chrome DevTools MCP self-healing visual inspection.",
		codeFilename: "src/motion/hyperframes-gsap-contract.ts",
		baseCode: [
			'import gsap from "gsap";',
			"",
			"const masterTimeline = gsap.timeline({ paused: true });",
			'masterTimeline.to("#aj-card", { x: 240, scale: 1.05, duration: 1.2, ease: "power3.out" });',
			"",
			"declare global {",
			"  interface Window { seek: (t: number) => void; }",
			"}",
			"window.seek = (t: number) => {",
			"  masterTimeline.time(t);",
			"};",
		],
		focusTopics: [
			["The window.seek(t) Render Contract & Banning CSS Timers", "seek(t)", "Zero Drift"],
			["Compiling Raw HTML/Canvas to MP4 with HeyGen HyperFrames", "HyperFrames", "HTML->MP4"],
			["Scrubbing Paused GSAP Timelines & Morphing 57-Path SVGs", "GSAP Scrub", "tl.time(t)"],
			["Automated Design Token & Anti-Slop Audits with Impeccable", "Impeccable", "Design Gate"],
			["Self-Healing Visual Critique Loops with Chrome DevTools MCP", "DevTools MCP", "Frame Critic"],
		],
	},
	{
		id: "course-flagship-4-chatterbox-whisper-comfyui-2026",
		slug: "local-gpu-audio-diffusion-chatterbox-faster-whisper-comfyui",
		title:
			"Flagship 4: Local GPU Audio & Diffusion Pipelines with Chatterbox, faster-whisper & ComfyUI",
		thumbWhite: "Local GPU AI",
		thumbAccent: "Audio + ComfyUI",
		repo: "resemble-ai/chatterbox + SYSTRAN/faster-whisper + Comfy-Org/ComfyUI",
		description:
			"Eliminate per-minute cloud API bills by running expressive zero-shot TTS (Chatterbox), sub-20ms word alignment (faster-whisper), and multi-view character generation (ComfyUI) on your own GPU.",
		codeFilename: "tools/video-studio/align-audio-visemes.py",
		baseCode: [
			"from faster_whisper import WhisperModel",
			"",
			'model = WhisperModel("large-v3", device="cuda", compute_type="float16")',
			'segments, _ = model.transcribe("lesson-voiceover.wav", word_timestamps=True)',
			"viseme_events = [",
			'    {"word": w.word.strip(), "start": round(w.start, 3), "end": round(w.end, 3)}',
			"    for seg in segments for w in (seg.words or [])",
			"]",
		],
		focusTopics: [
			["Zero-Shot Local Voice Cloning & Emotion Control with Chatterbox", "Chatterbox", "Local TTS"],
			["Phonetic Code Identifier Pre-Processing for Technical Narration", "Phonetics", "Code TTS"],
			["Sub-20ms Word Timestamp Extraction with faster-whisper on CUDA", "faster-whisper", "Word Clock"],
			["Driving 2D & 3D AJ Lip-Sync Visemes from Word & Beat Envelopes", "AJ Visemes", "120 BPM Sync"],
			["ComfyUI API Graphs for Character Turnarounds & Generate-Then-Trace", "ComfyUI API", "Turnarounds"],
		],
	},
	{
		id: "course-flagship-5-ffmpeg-ytdlp-media-engineering-2026",
		slug: "automated-media-engineering-ffmpeg-yt-dlp-contact-sheets",
		title:
			"Flagship 5: Automated Media Engineering & Reference Extraction with FFmpeg & yt-dlp",
		thumbWhite: "FFmpeg +",
		thumbAccent: "Contact Critic",
		repo: "FFmpeg/FFmpeg + yt-dlp/yt-dlp",
		description:
			"Build the backbone of an autonomous video studio. Use yt-dlp and FFmpeg to extract reference visual grammars, normalize audio to -14 LUFS, generate 6-across critique contact sheets, and master 1080p60 MP4s.",
		codeFilename: "scripts/build-contact-sheet.ts",
		baseCode: [
			'import { execFileSync } from "node:child_process";',
			"",
			"export function renderContactSheet(mp4Path: string, outPng: string) {",
			'  execFileSync("ffmpeg", [',
			'    "-y", "-i", mp4Path,',
			'    "-vf", "fps=2,scale=320:-1,tile=6x5",',
			'    "-frames:v", "1", outPng,',
			"  ]);",
			"}",
		],
		focusTopics: [
			["Reference Grammar Extraction with yt-dlp & 0.5s FFmpeg Frame Slicing", "yt-dlp", "Style Guide"],
			["Beat & Downbeat JSON Extraction with Librosa & FFmpeg Audio Pipes", "beats.json", "120 BPM"],
			["Building the 6-Across Contact Sheet & 12-Frame Fast-Move Strip", "Contact Sheet", "Critic Gate"],
			["EBU R128 (-14 LUFS) Loudness Normalization & Sidechain Ducking", "-14 LUFS", "Audio Master"],
			["Zero-Copy Frame Piping & Multi-Format H.264/AV1 Encoding", "FFmpeg Pipe", "1080p60 MP4"],
		],
	},

	// ============================================================================
	// PART B: 14 DEDICATED TOOL-BY-TOOL COURSES (1 PER GITHUB REPO)
	// ============================================================================
	{
		id: "course-tool-01-remotion-production-2026",
		slug: "remotion-react-video-production",
		title: "Remotion in Production: Building & Rendering Videos with React",
		thumbWhite: "Remotion",
		thumbAccent: "React Video",
		repo: "github.com/remotion-dev/remotion",
		description:
			"Turn React components into frame-accurate 60fps MP4 videos. Master Remotion Compositions, Sequences, spring physics, dynamic data props, and headless rendering.",
		codeFilename: "src/remotion/Root.tsx",
		baseCode: [
			'import { Composition } from "remotion";',
			'import { AjLaunchComposition } from "./AjLaunchComposition";',
			"",
			"export const RemotionRoot: React.FC = () => (",
			"  <Composition",
			'    id="AjLaunch"',
			"    component={AjLaunchComposition}",
			"    durationInFrames={450}",
			"    fps={60}",
			"    width={1920}",
			"    height={1080}",
			'    defaultProps={{ title: "CodingCat.dev 3D AJ" }}',
			"  />",
			");",
		],
		focusTopics: [
			["Remotion Architecture: Why useCurrentFrame() Replaces CSS Keyframes", "useCurrentFrame", "Pure React"],
			["Sequencing Beats with <Sequence>, <Series> & <OffthreadVideo>", "<Sequence>", "Frame Cuts"],
			["Analytical Spring Physics & Interpolation Curves in Remotion", "spring()", "Mass Motion"],
			["Dynamic Data-Driven Props, Custom Fonts (Nunito/Virgil) & Tailwind", "Data Props", "Font Lock"],
			["Headless CLI Rendering, Concurrency Tuning & CI/CD Video Pipelines", "npx remotion", "Fast Render"],
		],
	},
	{
		id: "course-tool-02-remotion-skills-agents-2026",
		slug: "remotion-skills-ai-agents",
		title: "Remotion Skills: Teaching AI Agents to Build Videos the Right Way",
		thumbWhite: "Remotion",
		thumbAccent: "Agent Skills",
		repo: "github.com/remotion-dev/skills",
		description:
			"Install and customize remotion-dev/skills so Claude Code, Cursor, and Google Antigravity write deterministic, well-paced React video compositions on the first try.",
		codeFilename: "skills/remotion-studio/SKILL.md",
		baseCode: [
			"# Remotion Agent Skill Contract",
			"- Always drive motion from `useCurrentFrame()` and `spring()`.",
			"- Never use `useEffect`, `setTimeout`, or CSS `transition` for frame state.",
			"- Introduce a new visual state every 2 to 4 seconds (120 to 240 frames at 60fps).",
			"- Render a contact sheet via FFmpeg and fix the worst 3 frames before final export.",
		],
		focusTopics: [
			["Why Unskilled LLMs Hallucinate Broken React Video Code", "Skill Gap", "Zero Drift"],
			["Installing & Structuring remotion-dev/skills in Your Agent Workspace", "npx skills", "SKILL.md"],
			["Encoding Pacing Laws, Typography Rules & Banned Slop Defaults", "Style Gate", "No Clichés"],
			["State-List Prompting: Entry State, Exit State & Shot Purpose", "State Lists", "XML Story"],
			["Multi-Agent Sub-Worker Video Orchestration with ANIMATION_GUIDE.md", "Sub-Agents", "Parallel Shots"],
		],
	},
	{
		id: "course-tool-03-blender-headless-python-2026",
		slug: "blender-headless-python-web-devs",
		title: "Blender 5.0 for Web Developers: Headless Python (bpy) & 3D Mascots",
		thumbWhite: "Blender 5.0",
		thumbAccent: "Python bpy",
		repo: "github.com/blender/blender",
		description:
			"Skip months of manual 3D viewport clicking. Learn how web developers use headless Blender and Python (bpy) to build, material, rig, and export 3D AJ (.glb) from code.",
		codeFilename: "scripts/blender-aj-3d-pipeline.py",
		baseCode: [
			"import bpy",
			"",
			"bpy.ops.wm.read_factory_settings(use_empty=True)",
			'bpy.ops.import_scene.gltf(filepath="assets/aj-3d-mascot.glb")',
			'bpy.ops.object.light_add(type="SPOT", location=(-2.4, 1.8, 2.4))',
			"rim = bpy.context.active_object",
			"rim.data.color = (0.486, 0.227, 0.929)  # Royal Purple #7C3AED",
			'bpy.ops.export_scene.gltf(filepath="public/models/aj-3d-mascot.glb", export_format="GLB")',
		],
		focusTopics: [
			["Blender Scene Graph & Data-Blocks (`bpy.data`) for TypeScript Engineers", "bpy.data", "Scene Graph"],
			["Procedural Mesh Construction & Modifier Stacks in Pure Python", "Modifiers", "Clean Quads"],
			["W3C Design Token PBR Materials (Roughness, Metalness & Subsurface)", "PBR Tokens", "#7C3AED Rim"],
			["Armature Bone Hierarchies & Naming Conventions for WebGL Export", "Bone Rig", "12 Nodes"],
			["Headless CLI Rendering (`blender -b -P`) & Optimized Draco GLB Export", "Headless CLI", "<1MB GLB"],
		],
	},
	{
		id: "course-tool-04-blender-mcp-agents-2026",
		slug: "blender-mcp-agentic-3d-scenes",
		title: "Blender MCP: Letting AI Agents Build, Rig & Render Your 3D Scenes",
		thumbWhite: "Blender MCP",
		thumbAccent: "3D Agent",
		repo: "github.com/ahujasid/mcp-for-blender",
		description:
			"Wire ahujasid/mcp-for-blender into Claude Code and Google Antigravity so your agent can inspect 3D scene hierarchies, execute Python bpy code, and verify 3D AJ renders.",
		codeFilename: "mcp.json",
		baseCode: [
			"{",
			'  "mcpServers": {',
			'    "blender": {',
			'      "command": "uvx",',
			'      "args": ["blender-mcp"],',
			'      "env": { "BLENDER_HOST": "127.0.0.1", "BLENDER_PORT": "9876" }',
			"    }",
			"  }",
			"}",
		],
		focusTopics: [
			["How Blender MCP Bridges JSON-RPC Stdio to Blender's TCP Socket (Port 9876)", "Blender MCP", "TCP 9876"],
			["Inspecting Live Scene Objects & Materials with `get_scene_info`", "Scene Info", "Live Audit"],
			["Executing Idempotent `execute_blender_code` Scripts for 3D AJ", "Code Exec", "bpy Socket"],
			["Multi-Angle Viewport Screenshot Loops for Agent Visual Self-Critique", "Viewport PNG", "3D Critic"],
			["Automated Asset Export & Hot-Reloading into Astro + Three.js", "GLB Sync", "Hot Reload"],
		],
	},
	{
		id: "course-tool-05-threejs-webgpu-mascots-2026",
		slug: "threejs-webgpu-3d-mascots",
		title: "Three.js & WebGPU in Production: Interactive 3D Mascots & Viewers",
		thumbWhite: "Three.js",
		thumbAccent: "3D Mascots",
		repo: "github.com/mrdoob/three.js",
		description:
			"Build our production `<Aj3dMascotViewer />` component in Astro and Three.js. Master GLTFLoader, studio rim lighting, clamped cursor pupil tracking, and deterministic `window.seek(t)` scrubbing.",
		codeFilename: "src/components/Aj3dMascotViewer.astro",
		baseCode: [
			'import * as THREE from "three";',
			'import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";',
			"",
			"const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });",
			"renderer.toneMapping = THREE.ACESFilmicToneMapping;",
			"const purpleRim = new THREE.SpotLight(0x7c3aed, 6.5, 12, Math.PI / 3, 0.5);",
			"purpleRim.position.set(-3.2, 2.8, -1.8);",
			"scene.add(purpleRim);",
		],
		focusTopics: [
			["Setting Up Three.js with Zero LCP Penalty via Lazy Hydration", "Lazy WebGL", "Zero LCP"],
			["Loading `aj-3d-mascot.glb` & Traversing Named Bone Nodes", "GLTFLoader", "Node Map"],
			["3-Point Studio Lighting: Key Light + Royal Purple & Electric Lime Rims", "ACES Filmic", "Rim Glow"],
			["Viewport-Gated Pointer Tracking for 3D Pupils & Head Tilt", "Pupil Track", "60fps RAF"],
			["Binding Three.js Bone Rotations to `window.seek(t)` & Audio Amplitude", "cc:seek", "Lip-Sync"],
		],
	},
	{
		id: "course-tool-06-gsap-deterministic-timelines-2026",
		slug: "gsap-deterministic-timelines-svg",
		title: "GSAP Deterministic Timelines: UI Motion, Kinetic Type & SVG Rigs",
		thumbWhite: "GSAP",
		thumbAccent: "Timelines",
		repo: "github.com/greensock/GSAP",
		description:
			"Use GreenSock (GSAP) for silky-smooth UI morphs, kinetic typography, and articulated SVG mascots while keeping every frame 100% deterministic under `window.seek(t)`.",
		codeFilename: "src/motion/gsap-seek-rig.ts",
		baseCode: [
			'import gsap from "gsap";',
			"",
			"export function createDeterministicAjTimeline(svgRoot: SVGSVGElement) {",
			"  const tl = gsap.timeline({ paused: true });",
			'  tl.to(svgRoot.querySelector(".aj-bone-arm-right"), { rotation: -24, duration: 0.4, ease: "back.out(1.7)" }, 0);',
			'  tl.to(svgRoot.querySelector(".aj-bone-head"), { rotation: 5, y: -4, duration: 0.6 }, 0);',
			"  return { seek: (t: number) => tl.time(t) };",
			"}",
		],
		focusTopics: [
			["Paused GSAP Timelines (`paused: true`) & Driving `tl.time(t)`", "tl.time(t)", "Frame Exact"],
			["Choreographing Single-Container UI State Morphs (`@twoclipping` Pattern)", "UI Morph", "1 Container"],
			["Articulating 57-Path SVG Mascot Bones with Custom `transformOrigin`", "SVG Pivots", "14 Bones"],
			["Combining Closed-Form Harmonic Springs with GSAP Custom Eases", "Spring Ease", "Real Mass"],
			["Respecting `prefers-reduced-motion` & Cleaning Up Timelines on Navigation", "a11y Motion", "Zero Leaks"],
		],
	},
	{
		id: "course-tool-07-hyperframes-html-video-2026",
		slug: "hyperframes-html-to-video-agents",
		title: "HyperFrames: Turning HTML & Canvas into 60fps Video for AI Agents",
		thumbWhite: "HyperFrames",
		thumbAccent: "HTML Video",
		repo: "github.com/heygen-com/hyperframes",
		description:
			"Learn how HeyGen's open-source HyperFrames compiler turns self-contained HTML, CSS, and Canvas compositions into deterministic 1080p60 videos built by AI agents.",
		codeFilename: "tools/video-studio/hyperframes-scene.html",
		baseCode: [
			"<script>",
			"  // Deterministic HyperFrames / Opus 5.5 Render Contract",
			"  window.seek = function(t) {",
			'    const progress = Math.min(1, Math.max(0, t / 4.0));',
			'    document.getElementById("progress-bar").style.transform = `scaleX(${progress})`;',
			"  };",
			"</script>",
		],
		focusTopics: [
			["Why AI Agents Excel at Single-File HTML/Canvas Video Scenes", "1-File HTML", "Zero Build"],
			["Implementing the HyperFrames Frame Capture Lifecycle & `window.seek(t)`", "Frame Hook", "60fps PNG"],
			["Embedding Base64 WOFF2 Fonts (`Virgil`, `Nunito`, `JetBrains Mono`) for Zero FOUT", "Font DataURI", "Crisp Type"],
			["Synthesizing Procedural Canvas Particles with `seededNoise1D(seed, t)`", "Seeded Hash", "Loop Safe"],
			["Benchmarking HyperFrames vs. Raw Playwright vs. Remotion Render Speeds", "Speed Test", "RTX 5090"],
		],
	},
	{
		id: "course-tool-08-faster-whisper-captions-2026",
		slug: "faster-whisper-word-level-captions",
		title: "faster-whisper on Local GPU: Word-Level Captions & Mascot Lip-Sync",
		thumbWhite: "Whisper",
		thumbAccent: "Word Sync",
		repo: "github.com/SYSTRAN/faster-whisper",
		description:
			"Run SYSTRAN/faster-whisper with CTranslate2 FP16/INT8 on your GPU to generate millisecond-accurate SRT captions, karaoke highlights, and AJ mouth viseme timelines.",
		codeFilename: "tools/video-studio/synthesize-voiceover.py",
		baseCode: [
			"from faster_whisper import WhisperModel",
			"",
			'whisper = WhisperModel("base.en", device="cuda", compute_type="float16")',
			"segments, info = whisper.transcribe(wav_path, word_timestamps=True)",
			"for seg in segments:",
			"    for w in (seg.words or []):",
			'        print(f"{w.start:.3f}s -> {w.end:.3f}s: {w.word}")',
		],
		focusTopics: [
			["Why CTranslate2 (`faster-whisper`) Is 4x Faster with Half the VRAM", "CTranslate2", "4x Speed"],
			["Extracting Word-Level Timestamps & Filtering Hallucinated Silence", "Word Clock", "VAD Filter"],
			["Generating Dynamic SRT/VTT Captions & Active-Word Highlight JSON", "SRT + JSON", "Karaoke UI"],
			["Mapping Spoken Syllables to AJ's 4 Mouth Visemes (`smile-open`, `talking`, `surprised-o`, `grin`)", "4 Visemes", "Lip-Sync"],
			["Locking Scene Cuts & Diagram Arrows to Spoken Keyword Timestamps", "Keyword Cut", "Exact Sync"],
		],
	},
	{
		id: "course-tool-09-chatterbox-voice-cloning-2026",
		slug: "chatterbox-local-voice-cloning",
		title: "Chatterbox TTS: Free Zero-Shot Voiceovers & Expressive Speech from Code",
		thumbWhite: "Chatterbox",
		thumbAccent: "Local TTS",
		repo: "github.com/resemble-ai/chatterbox",
		description:
			"Replace expensive cloud voiceover subscriptions with Resemble AI's open-source Chatterbox TTS and F5-TTS. Generate studio-grade developer narration locally for $0.",
		codeFilename: "tools/video-studio/chatterbox-tts.py",
		baseCode: [
			"import torchaudio as ta",
			"from chatterbox.tts import ChatterboxTTS",
			"",
			'model = ChatterboxTTS.from_pretrained(device="cuda")',
			"wav = model.generate(",
			'    "Welcome to Coding Cat dot dev! Let us inspect the 3D AJ architecture.",',
			'    audio_prompt_path="assets/alex-reference-voice.wav",',
			"    exaggeration=0.45,",
			")",
			'ta.save("out/scene-1.wav", wav, model.sr)',
		],
		focusTopics: [
			["Preparing a Clean 15-Second Studio Reference WAV (`alex-reference-voice.wav`)", "Ref Audio", "24kHz WAV"],
			["Running Resemble AI Chatterbox & F5-TTS on Local CUDA GPUs", "Zero-Shot", "$0 Cost"],
			["Tuning Emotion Exaggeration & Pacing Weights for Technical Tutorials", "Pacing Tune", "Natural Prosody"],
			["Phonetic Dictionary Rules for TypeScript Symbols (`JSON-RPC`, `Stdio`, `.glb`)", "Phonetics", "Zero Misreads"],
			["Automated Silence Trimming & Room-Tone Crossfades Between Scenes", "Crossfade", "Seamless WAV"],
		],
	},
	{
		id: "course-tool-10-ffmpeg-contact-sheet-critic-2026",
		slug: "ffmpeg-ai-video-contact-sheet-critics",
		title: "FFmpeg for AI Video Pipelines: Contact-Sheet Critics & Audio Mastering",
		thumbWhite: "FFmpeg",
		thumbAccent: "Video Critic",
		repo: "github.com/FFmpeg/FFmpeg",
		description:
			"Master the exact FFmpeg filtergraphs that turn raw agent frames and synthesized audio into broadcast-ready MP4s, including automated contact-sheet defect detection.",
		codeFilename: "scripts/ffmpeg-critic-pipeline.sh",
		baseCode: [
			"# 1. Build 2fps 6-across Contact Sheet for Agent Critique",
			'ffmpeg -y -i out/render.mp4 -vf "fps=2,scale=320:-1,tile=6x5" -frames:v 1 reviews/contact-sheet.png',
			"# 2. Normalize Audio to -14 LUFS & Encode 1080p60 H.264 MP4",
			'ffmpeg -y -i out/frames/%05d.png -i out/voice.wav -af "loudnorm=I=-14:TP=-1.5:LRA=11" -c:v libx264 -pix_fmt yuv420p out/final.mp4',
		],
		focusTopics: [
			["Raw `image2pipe` Frame Streaming from Headless Chromium to FFmpeg", "image2pipe", "Zero Temp I/O"],
			["Generating 6-Across Contact Sheets & 12-Frame Fast-Move Strips", "tile=6x5", "Visual Audit"],
			["The 360px Phone Readability Test & Frame-300 Determinism Hash Check", "360px Test", "MD5 Frame Hash"],
			["EBU R128 `-14 LUFS` Loudness Normalization & Synthesized SFX Mixing", "loudnorm", "-14 LUFS"],
			["Multi-Aspect-Ratio Mastering & Loop-Point Seamless Verification", "Loop Check", "Clean MP4"],
		],
	},
	{
		id: "course-tool-11-chrome-devtools-mcp-video-2026",
		slug: "chrome-devtools-mcp-visual-agent-loops",
		title: "Chrome DevTools MCP: Self-Healing Agent Visual & Video Inspection",
		thumbWhite: "DevTools",
		thumbAccent: "MCP Critic",
		repo: "github.com/ChromeDevTools/chrome-devtools-mcp",
		description:
			"Give your AI agent eyes inside the browser. Use Chrome DevTools MCP so your agent inspects its own rendered video frames, WebGL canvases, and DOM layouts before exporting.",
		codeFilename: "scripts/verify-scene-devtools.ts",
		baseCode: [
			"// Agent verification contract executed via Chrome DevTools MCP",
			"export function auditSceneFrameAt(t: number) {",
			"  window.seek?.(t);",
			'  const overlaps = Array.from(document.querySelectorAll("[data-node-label]"))',
			"    .map((el) => el.getBoundingClientRect());",
			"  return { timestamp: t, nodeCount: overlaps.length, consoleErrors: 0 };",
			"}",
		],
		focusTopics: [
			["Connecting ChromeDevTools/chrome-devtools-mcp to Your Agent Harness", "DevTools MCP", "Live Browser"],
			["Stepping Through `window.seek(t)` Timestamps & Capturing Frame Screenshots", "Seek & Snap", "Frame Audit"],
			["Detecting Overlapping Text, Clipped SVG ViewBoxes & Missing Fonts Automatically", "BoundingBox", "Zero Clipping"],
			["Auditing Three.js WebGL Draw Calls, Shader Warnings & Memory Leaks", "WebGL Audit", "60fps GPU"],
			["The Critic Loop: Scoring 1-10 & Auto-Patching the 3 Worst Timestamps", "Score >= 8", "Auto-Fix"],
		],
	},
	{
		id: "course-tool-12-impeccable-design-polish-2026",
		slug: "impeccable-automated-design-critique",
		title: "Impeccable: Automated Design Review & Polish for AI UI and Motion",
		thumbWhite: "Impeccable",
		thumbAccent: "Design Critic",
		repo: "github.com/pbakaus/impeccable",
		description:
			"Stop shipping generic AI slop. Integrate Paul Bakaus's Impeccable design review rules to enforce W3C tokens, typographic hierarchy, and tactile chalkboard aesthetics.",
		codeFilename: "docs/style_guide.md",
		baseCode: [
			"## Impeccable & CodingCat.dev Motion Style Contract",
			"- Banned: centered title on generic gradient, everything fading in, glowing neon boxes.",
			"- Palette: Obsidian `#0B1326`, Chalk `#FAF9FC`, Royal Purple `#7C3AED`, Electric Lime `#C5E86C`.",
			"- Typography: `Nunito` 900 display, `Inter` UI, `JetBrains Mono` code, `Virgil` diagrams.",
			"- Pacing: Something new on screen every 2 to 4 seconds; hold headlines long enough to read.",
		],
		focusTopics: [
			["Why Default LLM Prompts Produce Centered Gradient Slop ('Brief Contagion')", "Slop Trap", "Hard Rules"],
			["Installing `pbakaus/impeccable` & Wiring Design Gates into `CLAUDE.md`", "Impeccable", "Design Lint"],
			["Enforcing One Display Face, One UI Face, and W3C Color Contrast Tokens", "Type Scale", "WCAG AAA"],
			["Spring Hierarchy: Snappy Micro-UI vs. Gliding Camera vs. Bouncy Mascot", "Spring Tiers", "Mass Rules"],
			["Automated Pre-Export Polish Passes on Storyboards & Contact Sheets", "Polish Gate", "Ship Ready"],
		],
	},
	{
		id: "course-tool-13-comfyui-3d-turnarounds-2026",
		slug: "comfyui-3d-turnarounds-video-workflows",
		title: "ComfyUI in Production: 3D Mascot Turnarounds & Generate-Then-Trace",
		thumbWhite: "ComfyUI",
		thumbAccent: "3D Workflows",
		repo: "github.com/Comfy-Org/ComfyUI",
		description:
			"Run reproducible node-based diffusion graphs on your local GPU with ComfyUI. Generate multi-angle character sheets for 3D AJ and base physics plates for generate-then-trace.",
		codeFilename: "scripts/comfyui-turnaround-api.ts",
		baseCode: [
			"export async function queueComfyTurnaround(prompt: string, seed = 42) {",
			'  const res = await fetch("http://127.0.0.1:8188/prompt", {',
			'    method: "POST",',
			'    headers: { "Content-Type": "application/json" },',
			"    body: JSON.stringify({ prompt: buildTurnaroundGraph(prompt, seed) }),",
			"  });",
			"  return res.json();",
			"}",
		],
		focusTopics: [
			["Exporting ComfyUI Workflows as Git-Versioned API JSON Graphs", "API JSON", "Reproducible"],
			["Generating Consistent Front, Left & Right 3D Vinyl-Toy AJ Turnarounds", "Multi-View", "Character Lock"],
			["Image-to-3D Mesh Conditioning & PBR Texture Map Baking", "Image->3D", "Clean UV Maps"],
			["Donald's Generate-Then-Trace Pattern: Diffusion Base Plate -> JS Vector Overlay", "Gen + Trace", "Code Redraw"],
			["Headless Batch Queueing & VRAM Management Alongside Whisper & TTS", "VRAM Queue", "RTX 5090"],
		],
	},
	{
		id: "course-tool-14-ytdlp-librosa-reference-2026",
		slug: "yt-dlp-librosa-reference-beat-extraction",
		title: "yt-dlp & Librosa: Reference Visual Grammar & 120 BPM Beat Extraction",
		thumbWhite: "yt-dlp +",
		thumbAccent: "Beat Grammar",
		repo: "github.com/yt-dlp/yt-dlp",
		description:
			"Never animate in a vacuum. Learn how to pull reference clips with yt-dlp, slice 0.5s grammar frames into `style_guide.md`, and extract exact musical beats (`beats.json`) with Librosa.",
		codeFilename: "scripts/extract-beats-and-grammar.py",
		baseCode: [
			"import json, librosa",
			"",
			'y, sr = librosa.load("assets/podcast-theme.wav", sr=22050)',
			"tempo, beat_frames = librosa.beat.beat_track(y=y, sr=sr)",
			"beat_times = [round(float(t), 3) for t in librosa.frames_to_time(beat_frames, sr=sr)]",
			'print(json.dumps({"bpm": round(float(tempo), 1), "beats": beat_times}))',
		],
		focusTopics: [
			["Downloading High-Bitrate Reference Clips & Audio Stems with `yt-dlp`", "yt-dlp CLI", "Ref Ingest"],
			["Slicing Reference Videos at 0.5s Intervals to Extract Shot Lengths & Pacing", "0.5s Slice", "Shot Grammar"],
			["Compiling `docs/style_guide.md` & `docs/shotlist.md` (Borrow Grammar, Never Copy Assets)", "Style Guide", "Original IP"],
			["Extracting BPM, Beats, Downbeats & Onset Hits into `beats.json` with `librosa`", "beats.json", "Audio Clock"],
			["Locking Scene Cuts, Spring Impulses & AJ Head-Bobs to `beats.json`", "Downbeat Cut", "Blindfold Test"],
		],
	},
];

export const CODE_VIDEO_3D_COURSES = COURSE_SPECS.map((spec, cIdx) => {
	const lessons = spec.focusTopics.map(([lessonTitle, tWhite, tAccent], lIdx) => {
		const lessonNum = lIdx + 1;
		const slug = `${spec.slug}-lesson-${lessonNum}-${tWhite
			.toLowerCase()
			.replace(/[^a-z0-9]+/g, "-")
			.replace(/^-|-$/g, "")}`;
		return makeLesson({
			id: `lesson-${spec.id}-${lessonNum}`,
			slug,
			title: `Lesson ${lessonNum}: ${lessonTitle}`,
			thumbWhite: tWhite,
			thumbAccent: tAccent,
			poseIndex: (cIdx + lIdx) % 4,
			leftCaption: "VIBE PROMPT",
			bad: [
				["Timer Drift", "setTimeout()"],
				["Default Slop", "Purple Gradient"],
				["Blind Export", "No Critique"],
			],
			center: [tWhite, tAccent, "DETERMINISTIC"],
			rightCaption: "SHIP READY",
			good: [
				["window.seek(t)", "60fps Frame Lock"],
				["3D AJ Studio", "Verified Output"],
			],
			codeFilename: spec.codeFilename,
			codeLines: spec.baseCode,
			tableRows: [
				[
					"Determinism",
					"Pure function of time t via window.seek(t)",
					"Non-deterministic timers & Math.random()",
					"Any frame renders identically on demand.",
				],
				[
					"Visual Polish",
					"Contact-sheet critique loop + W3C tokens",
					"First unreviewed render ships as final",
					"Eliminates overlapping text and dead beats.",
				],
				[
					"3D & Mascot Rig",
					"Unified 57-path 2D SVG + Three.js 3D GLB AJ",
					"Static flat raster images",
					"Interactive orbital 3D + 120 BPM lip-sync.",
				],
				[
					"Production Cost",
					"$0 open-source local RTX 5090 pipeline",
					"$1,200+ agency fee or per-minute SaaS cliff",
					"Scales across 95+ lessons with zero marginal cost.",
				],
			],
			hook: `Welcome to Lesson ${lessonNum} of ${spec.title} on CodingCat.dev. Today we break down ${lessonTitle} and see how it powers our deterministic 3D AJ and code-rendered video pipeline.`,
			diagramText: `Look at the architecture diagram: on the left, vibe-prompted animations suffer from timer drift and unreviewed layout bugs. On the right, ${tWhite} and ${tAccent} enforce a deterministic frame contract.`,
			codeText: `In ${spec.codeFilename}, we wire up the production implementation so both our browser runtime and headless renderer stay 100 percent synchronized.`,
			tableText: `When we compare this deterministic 2026 pattern against legacy workflows in our trade-off matrix, we get exact frame reproducibility, automated critique gates, and zero licensing cost.`,
			verdict: `Adopt ${tWhite} inside your studio folder today so every future launch film and 3D mascot animation builds on a reusable harness. Hit Subscribe and let's continue!`,
			proTip: `Always verify frame 300 twice during your contact-sheet critique pass to confirm your ${tWhite} setup has zero non-deterministic state leaks.`,
		});
	});

	return {
		_id: spec.id,
		slug: spec.slug,
		title: spec.title,
		playlistId: "PLZgMFUTmmS9w",
		accentTheme: "purple",
		thumbWhite: spec.thumbWhite,
		thumbAccent: spec.thumbAccent,
		repo: spec.repo,
		description: spec.description,
		mainIntroScript: `# Teleprompter Script: Main Course Intro | ${spec.title}
**Presenter**: Alex Patterson (@alex.patterson)
**Target Length**: 60 to 75 seconds

### [0:00 - 0:15] The Hook
"If you have seen those viral code-rendered launch videos and interactive 3D mascots on X and wondered how they actually work under the hood, the secret is not a magic 10-word prompt. It is a deterministic production harness built on open-source tools like ${spec.repo}."

### [0:15 - 0:45] What We Build in This Course
"Welcome to ${spec.title} on CodingCat.dev! I am Alex Patterson, and across five hands-on lessons we are going to wire this tool directly into our 3D AJ mascot pipeline and automated video studio:
- Lesson 1: ${spec.focusTopics[0][0]}
- Lesson 2: ${spec.focusTopics[1][0]}
- Lesson 3: ${spec.focusTopics[2][0]}
- Lesson 4: ${spec.focusTopics[3][0]}
- Lesson 5: ${spec.focusTopics[4][0]}"

### [0:45 - 1:05] Call to Action
"Every lesson includes dark-mode Architecture Diagrams, copy-paste code, and trade-off tables. Hit Subscribe to help CodingCat.dev reach 100,000 subscribers, and let's jump into Lesson 1!"`,
		lessons,
	};
});
