/**
 * @deprecated Legacy SVG diagram scene engine retained solely for
 * `scripts/generate-14-repos-3d-aj-assets.mjs`. Do NOT use for new 2027 videos;
 * use `tools/video-studio/src/brand-2027/` (Remotion 2D Motion Studio) instead.
 *
 * CodingCat.dev Full Excalidraw & UML Dark Whiteboard SVG Scene Engine (`excalidraw-svg-renderer.mjs`)
 *
 * Supports content-driven architectural & UML diagram archetypes on a hand-drawn
 * Rough.js / Virgil dark-mode canvas (`#000000` with `#212121` grid):
 *
 * 1. `sequence`: UML Sequence Diagram (Actor/Service header cards, vertical dashed lifelines,
 *    activation bars, sync/async message arrows, and loop/alt frames).
 * 2. `uml-class`: UML Class / Interface / Bone Hierarchy Diagram (3-compartment double-stroked boxes
 *    with `«stereotype» ClassName`, typed fields, method signatures, and inheritance/composition arrows).
 * 3. `state-machine`: UML State Machine & Event Loop Diagram (Initial node, rounded state boxes with
 *    entry/do actions, self-transitions, and circular feedback loop arrows with `[guard]` pills).
 * 4. `layered-stack`: Multi-Tier System / Component Stack (Horizontal layer bands with protocol ports,
 *    cylinders/databases, and vertical data-flow arrows).
 * 5. `pipeline`: Multi-Step Linear / Branching Pipeline (`Step 01 -> Step 02 -> Step 03 -> Step 04`
 *    with decision diamonds, cylinder stores, and timing badges; zero X/Checkmark).
 * 6. `anatomy-map`: Central Hub / Character / Packet Anatomy Callout Map (Central card/hub surrounded
 *    by radial callout cards and curved pointer arrows).
 * 7. `comparison`: Anti-Pattern (`✗`) vs. Recommended (`✓`) 3-Stage Comparison (reserved for explicit
 *    myth-busting or legacy-vs-modern comparisons).
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const VIRGIL_B64 = fs
	.readFileSync(path.join(__dirname, "assets", "Virgil.woff2"))
	.toString("base64");

const AJ_LOGO_URI = `data:image/png;base64,${fs
	.readFileSync(path.join(__dirname, "assets", "aj-logo-64.png"))
	.toString("base64")}`;

const POSE_FILES = [
	"alex-pose-purple.png",
	"alex-pose-pointing.png",
	"alex-pose-thinking.png",
	"alex-pose-thumbs.png",
	"alex-pose-pointing-right.png",
	"alex-pose-mind-blown.png",
	"alex-pose-skeptical.png",
	"alex-pose-presenting.png",
];

const CLEAN_POSE_FILES = [
	"alex-pose-purple-clean.png",
	"alex-pose-pointing-clean.png",
	"alex-pose-thinking-clean.png",
	"alex-pose-thumbs-clean.png",
	"alex-pose-pointing-right-clean.png",
	"alex-pose-mind-blown-clean.png",
	"alex-pose-skeptical-clean.png",
	"alex-pose-presenting-clean.png",
];

export const POSE_URIS = POSE_FILES.map((f) => {
	const p = path.join(__dirname, "assets", f);
	return `data:image/png;base64,${fs.readFileSync(p).toString("base64")}`;
});

export const CLEAN_POSE_URIS = CLEAN_POSE_FILES.map((f) => {
	const p = path.join(__dirname, "assets", f);
	return `data:image/png;base64,${fs.readFileSync(p).toString("base64")}`;
});

export function escapeXml(s) {
	return String(s || "")
		.replace(/&/g, "&amp;")
		.replace(/</g, "&lt;")
		.replace(/>/g, "&gt;")
		.replace(/"/g, "&quot;");
}

/**
 * Computes a safe font-size and optional SVG textLength attribute so that
 * text is guaranteed to fit strictly inside `maxWidthPx` without ever touching
 * or crossing a box/pill border.
 */
export function fitSvgTextAttrs(
	text,
	maxWidthPx,
	baseFontSize = 18,
	minFontSize = 11.5,
	charWidthRatio = 0.58,
) {
	const str = String(text || "");
	if (!str) return `font-size="${baseFontSize}"`;
	// Uppercase strings in Virgil are slightly wider (~0.63 * fontSize)
	const upperRatio =
		(str.replace(/[^A-Z]/g, "").length / Math.max(1, str.length)) > 0.5
			? Math.max(charWidthRatio, 0.63)
			: charWidthRatio;
	const estAtBase = str.length * baseFontSize * upperRatio;
	if (estAtBase <= maxWidthPx) {
		return `font-size="${baseFontSize}"`;
	}
	const scaled = Math.max(
		minFontSize,
		Number((maxWidthPx / (str.length * upperRatio)).toFixed(1)),
	);
	const estAtScaled = str.length * scaled * upperRatio;
	if (estAtScaled > maxWidthPx) {
		return `font-size="${scaled}" textLength="${Math.round(maxWidthPx)}" lengthAdjust="spacingAndGlyphs"`;
	}
	return `font-size="${scaled}"`;
}

function svgDefs(isOrange = false) {
	return `
    <defs>
      <pattern id="hatch-purple" width="9" height="9" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
        <line x1="0" y1="0" x2="0" y2="9" stroke="${isOrange ? "#FF5500" : "#7C3AED"}" stroke-width="2.6" stroke-opacity="0.52" />
      </pattern>
      <pattern id="hatch-lime" width="9" height="9" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
        <line x1="0" y1="0" x2="0" y2="9" stroke="${isOrange ? "#FF5500" : "#86EFAC"}" stroke-width="2.6" stroke-opacity="0.46" />
      </pattern>
      <pattern id="hatch-sky" width="9" height="9" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
        <line x1="0" y1="0" x2="0" y2="9" stroke="#38BDF8" stroke-width="2.6" stroke-opacity="0.46" />
      </pattern>
      <pattern id="hatch-gold" width="9" height="9" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
        <line x1="0" y1="0" x2="0" y2="9" stroke="#FACC15" stroke-width="2.6" stroke-opacity="0.46" />
      </pattern>
      <pattern id="hatch-coral" width="9" height="9" patternTransform="rotate(45 0 0)" patternUnits="userSpaceOnUse">
        <line x1="0" y1="0" x2="0" y2="9" stroke="#FCA5A5" stroke-width="2.6" stroke-opacity="0.46" />
      </pattern>
      <filter id="glow-check" x="-25%" y="-25%" width="150%" height="150%">
        <feGaussianBlur stdDeviation="5" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
    </defs>
  `;
}

/**
 * Excalidraw Double-Stroked Wobbly Rectangle Primitive
 */
export function svgSketchBox({
	x,
	y,
	w,
	h,
	rx = 12,
	fill = "#0B1326",
	hatchId = "hatch-purple",
	stroke = "#FFFFFF",
	accentStroke = "#B4A7D6",
	dashed = false,
}) {
	const dashAttr = dashed ? 'stroke-dasharray="8 6"' : "";
	return `
    <g>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${rx}" fill="${fill}" fill-opacity="0.94" stroke="${stroke}" stroke-width="2.5" ${dashAttr} />
      ${hatchId ? `<rect x="${x + 4}" y="${y + 4}" width="${w - 8}" height="${h - 8}" rx="${Math.max(4, rx - 3)}" fill="url(#${hatchId})" />` : ""}
      <rect x="${x + 2.5}" y="${y - 2}" width="${w}" height="${h}" rx="${rx + 1}" fill="none" stroke="${accentStroke}" stroke-width="1.8" stroke-opacity="0.88" ${dashAttr} />
    </g>
  `;
}

/**
 * Excalidraw Double-Stroked Cylinder / Database / Storage Primitive
 */
export function svgSketchCylinder({
	x,
	y,
	w,
	h,
	label,
	sub,
	hatchId = "hatch-sky",
	stroke = "#FFFFFF",
	accentStroke = "#38BDF8",
}) {
	const ry = 14;
	const bodyH = h - ry * 2;
	const bodyPath = `M ${x} ${y + ry} L ${x} ${y + ry + bodyH} A ${w / 2} ${ry} 0 0 0 ${x + w} ${y + ry + bodyH} L ${x + w} ${y + ry}`;
	const maxTextW = Math.max(80, w - 32);
	return `
    <g>
      <path d="${bodyPath}" fill="#0B1326" stroke="${stroke}" stroke-width="2.5" />
      <path d="${bodyPath}" fill="url(#${hatchId})" stroke="${accentStroke}" stroke-width="1.6" transform="translate(2, -1)" />
      <ellipse cx="${x + w / 2}" cy="${y + ry}" rx="${w / 2}" ry="${ry}" fill="#131B2E" stroke="${stroke}" stroke-width="2.5" />
      <ellipse cx="${x + w / 2 + 1.5}" cy="${y + ry - 1}" rx="${w / 2}" ry="${ry}" fill="none" stroke="${accentStroke}" stroke-width="1.6" />
      <text x="${x + w / 2}" y="${y + h / 2 + 6}" text-anchor="middle" fill="#FFFFFF" font-family="'Virgil', cursive" ${fitSvgTextAttrs(label, maxTextW, 19.5, 12.5)} font-weight="700">${escapeXml(label)}</text>
      ${sub ? `<text x="${x + w / 2}" y="${y + h / 2 + 28}" text-anchor="middle" fill="#BAE6FD" font-family="'Virgil', cursive" ${fitSvgTextAttrs(sub, maxTextW, 14.5, 11)}>${escapeXml(sub)}</text>` : ""}
    </g>
  `;
}

/**
 * Excalidraw Double-Stroked Diamond Decision Gate Primitive
 */
export function svgSketchDiamond({
	cx,
	cy,
	rx,
	ry,
	label,
	sub,
	hatchId = "hatch-gold",
	stroke = "#FFFFFF",
	accentStroke = "#FACC15",
}) {
	const p1 = `M ${cx} ${cy - ry} L ${cx + rx} ${cy} L ${cx} ${cy + ry} L ${cx - rx} ${cy} Z`;
	const p2 = `M ${cx + 2} ${cy - ry - 2} L ${cx + rx + 2} ${cy + 1} L ${cx - 1} ${cy + ry + 2} L ${cx - rx - 2} ${cy - 1} Z`;
	// Inside a diamond of half-width rx, horizontal chord at y = cy +/- 12 is ~1.25 * rx
	const safeLabelW = Math.max(72, Math.round(rx * 1.24));
	const safeSubW = Math.max(64, Math.round(rx * 1.05));
	return `
    <g>
      <path d="${p1}" fill="#0B1326" stroke="${stroke}" stroke-width="2.5" stroke-linejoin="round" />
      <path d="${p1}" fill="url(#${hatchId})" />
      <path d="${p2}" fill="none" stroke="${accentStroke}" stroke-width="1.8" stroke-linejoin="round" />
      <text x="${cx}" y="${cy + (sub ? -3 : 5)}" text-anchor="middle" fill="#FFFFFF" font-family="'Virgil', cursive" ${fitSvgTextAttrs(label, safeLabelW, 17, 11.5)} font-weight="700">${escapeXml(label)}</text>
      ${sub ? `<text x="${cx}" y="${cy + 17}" text-anchor="middle" fill="#FEF08A" font-family="'Virgil', cursive" ${fitSvgTextAttrs(sub, safeSubW, 13.5, 10.5)}>${escapeXml(sub)}</text>` : ""}
    </g>
  `;
}

/**
 * Excalidraw Sketchy Arrow Primitive (supports straight, curved, dashed, open/closed/diamond UML heads)
 */
export function svgSketchArrow({
	x1,
	y1,
	x2,
	y2,
	label = "",
	color = "#FFFFFF",
	labelColor = "#C5E86C",
	dashed = false,
	curveOffset = 0,
	headType = "open", // "open" | "triangle" | "diamond"
}) {
	const mx = (x1 + x2) / 2;
	const my = (y1 + y2) / 2 + curveOffset;
	const pathD =
		curveOffset !== 0
			? `M ${x1} ${y1} Q ${mx} ${my} ${x2} ${y2}`
			: `M ${x1} ${y1} L ${x2} ${y2}`;
	const pathD2 =
		curveOffset !== 0
			? `M ${x1 + 1} ${y1 + 1.5} Q ${mx} ${my + 2} ${x2 - 1} ${y2 - 1}`
			: `M ${x1 + 1} ${y1 + 1.5} L ${x2 - 1} ${y2 - 1}`;

	const angle = Math.atan2(
		y2 - (curveOffset !== 0 ? my : y1),
		x2 - (curveOffset !== 0 ? mx : x1),
	);
	const headLen = 13;
	const ax1 = x2 - headLen * Math.cos(angle - Math.PI / 6);
	const ay1 = y2 - headLen * Math.sin(angle - Math.PI / 6);
	const ax2 = x2 - headLen * Math.cos(angle + Math.PI / 6);
	const ay2 = y2 - headLen * Math.sin(angle + Math.PI / 6);

	const dashAttr = dashed ? 'stroke-dasharray="7 5"' : "";
	let headSvg = `<path d="M ${ax1} ${ay1} L ${x2} ${y2} L ${ax2} ${ay2}" fill="none" stroke="${color}" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" />`;
	if (headType === "triangle") {
		headSvg = `<polygon points="${x2},${y2} ${ax1},${ay1} ${ax2},${ay2}" fill="#0B1326" stroke="${color}" stroke-width="2.5" />`;
	} else if (headType === "diamond") {
		const bx = x2 - headLen * 1.8 * Math.cos(angle);
		const by = y2 - headLen * 1.8 * Math.sin(angle);
		headSvg = `<polygon points="${x2},${y2} ${ax1},${ay1} ${bx},${by} ${ax2},${ay2}" fill="${color}" stroke="${color}" stroke-width="2" />`;
	}

	const labelY = curveOffset !== 0 ? my - 8 : my - 10;
	const pillW = label ? Math.min(340, Math.max(Math.ceil(label.length * 10.6) + 28, 78)) : 0;

	return `
    <g>
      <path d="${pathD}" fill="none" stroke="${color}" stroke-width="2.6" stroke-linecap="round" ${dashAttr} />
      <path d="${pathD2}" fill="none" stroke="${color}" stroke-width="1.4" stroke-opacity="0.65" stroke-linecap="round" ${dashAttr} />
      ${headSvg}
      ${
				label
					? `<g>
              <rect x="${mx - pillW / 2}" y="${labelY - 17}" width="${pillW}" height="24" rx="8" fill="#050811" fill-opacity="0.95" stroke="${color}" stroke-width="1.3" stroke-opacity="0.7" />
              <text x="${mx}" y="${labelY}" text-anchor="middle" fill="${labelColor}" font-family="'Virgil', cursive" ${fitSvgTextAttrs(label, pillW - 22, 15, 11.5)} font-weight="700">${escapeXml(label)}</text>
            </g>`
					: ""
			}
    </g>
  `;
}

/**
 * 1. UML SEQUENCE DIAGRAM RENDERER (`layout: "sequence"`)
 * Renders participant lifelines, activation bars, sync/async arrows, and loop/alt frames.
 */
export function buildExcalidrawSequenceSvg({
	width = 880,
	height = 540,
	participants = [
		{ id: "browser", label: "Headless Chrome", sub: "Playwright" },
		{ id: "seek", label: "window.seek(t)", sub: "Frame Engine" },
		{ id: "spring", label: "closedFormSpring", sub: "Pure Math" },
		{ id: "ffmpeg", label: "FFmpeg Critic", sub: "Contact Sheet" },
	],
	messages = [
		{ from: 0, to: 1, label: "1. window.seek(4.000)", type: "sync" },
		{ from: 1, to: 2, label: "2. evaluateSpringTrack(t)", type: "sync" },
		{ from: 2, to: 1, label: "3. pose { jaw, head, blink }", type: "return" },
		{ from: 1, to: 0, label: "4. Paint deterministic DOM/GLB", type: "return" },
		{ from: 0, to: 3, label: "5. Pipe 900 PNGs -> tile=6x5", type: "sync" },
		{ from: 3, to: 0, label: "6. Score >= 8/10 Verified MP4", type: "return" },
	],
	frameLabel = "loop [Every Frame t = 0..899 @ 60fps]",
}) {
	const count = participants.length;
	const marginX = 36;
	const usableW = width - marginX * 2;
	const colSpan = usableW / count;
	const boxW = Math.min(188, colSpan - 14);
	const boxH = 68;
	const topY = 22;
	const lifelineTop = topY + boxH;
	const lifelineBottom = height - 28;

	const colCenters = participants.map(
		(_, idx) => Math.round(marginX + idx * colSpan + colSpan / 2),
	);

	const palettes = [
		["hatch-purple", "#C084FC"],
		["hatch-lime", "#C5E86C"],
		["hatch-sky", "#38BDF8"],
		["hatch-gold", "#FACC15"],
	];

	const participantsSvg = participants
		.map((p, idx) => {
			const cx = colCenters[idx];
			const x = Math.round(cx - boxW / 2);
			const [hatchId, accent] = palettes[idx % palettes.length];
			const innerTextMaxW = boxW - 26;
			return `
        <g>
          <!-- Dashed Lifeline -->
          <line x1="${cx}" y1="${lifelineTop}" x2="${cx}" y2="${lifelineBottom}" stroke="${accent}" stroke-width="2.2" stroke-dasharray="8 7" stroke-opacity="0.65" />
          <!-- Activation Bar (starts below the combined fragment loop tag) -->
          <rect x="${cx - 7}" y="${lifelineTop + 52}" width="14" height="${lifelineBottom - lifelineTop - 76}" rx="4" fill="#131B2E" stroke="${accent}" stroke-width="2" />
          <!-- Top Participant Box -->
          ${svgSketchBox({ x, y: topY, w: boxW, h: boxH, rx: 10, hatchId, accentStroke: accent })}
          <rect x="${x + 8}" y="${topY + 8}" width="${boxW - 16}" height="${boxH - 16}" rx="6" fill="#0B1326" fill-opacity="0.88" />
          <text x="${cx}" y="${topY + 32}" text-anchor="middle" fill="#FFFFFF" font-family="'Virgil', cursive" ${fitSvgTextAttrs(p.label, innerTextMaxW, 18, 12)} font-weight="700">${escapeXml(p.label)}</text>
          <text x="${cx}" y="${topY + 53}" text-anchor="middle" fill="${accent}" font-family="'Virgil', cursive" ${fitSvgTextAttrs(p.sub || "", innerTextMaxW, 14, 10.5)}>${escapeXml(p.sub || "")}</text>
        </g>
      `;
		})
		.join("\n");

	// Optional UML Combined Fragment (`loop` / `alt` frame) with dynamically sized pentagonal tag
	const tagW = frameLabel
		? Math.min(width - 80, Math.max(Math.ceil(frameLabel.length * 10.2) + 38, 220))
		: 0;
	const frameSvg = frameLabel
		? `
      <g>
        <rect x="20" y="${lifelineTop + 14}" width="${width - 40}" height="${lifelineBottom - lifelineTop - 24}" rx="10" fill="none" stroke="#B4A7D6" stroke-width="2" stroke-dasharray="10 6" stroke-opacity="0.75" />
        <path d="M 20 ${lifelineTop + 14} L ${20 + tagW} ${lifelineTop + 14} L ${20 + tagW} ${lifelineTop + 34} L ${20 + tagW - 14} ${lifelineTop + 44} L 20 ${lifelineTop + 44} Z" fill="#1E1B4B" stroke="#B4A7D6" stroke-width="2" />
        <text x="32" y="${lifelineTop + 34}" fill="#C5E86C" font-family="'Virgil', cursive" ${fitSvgTextAttrs(frameLabel, tagW - 28, 15, 11.5)} font-weight="700">${escapeXml(frameLabel)}</text>
      </g>
    `
		: "";

	const msgStartY = lifelineTop + 68;
	const msgSpanY = Math.min(
		62,
		Math.floor((lifelineBottom - msgStartY - 24) / Math.max(messages.length, 1)),
	);

	const messagesSvg = messages
		.map((m, i) => {
			const y = msgStartY + i * msgSpanY;
			const c1 = colCenters[m.from] ?? colCenters[0];
			const c2 = colCenters[m.to] ?? colCenters[1];
			const dir = c2 >= c1 ? 1 : -1;
			const x1 = c1 + dir * 9;
			const x2 = c2 - dir * 9;
			const isReturn = m.type === "return";
			return svgSketchArrow({
				x1,
				y1: y,
				x2,
				y2: y,
				label: m.label,
				color: isReturn ? "#86EFAC" : "#FFFFFF",
				labelColor: isReturn ? "#86EFAC" : "#FEF08A",
				dashed: isReturn,
			});
		})
		.join("\n");

	return `
    <svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      ${svgDefs(false)}
      ${participantsSvg}
      ${frameSvg}
      ${messagesSvg}
    </svg>
  `;
}

/**
 * 2. UML CLASS / INTERFACE / 3D RIG HIERARCHY DIAGRAM (`layout: "uml-class"`)
 * Renders authentic 3-compartment UML Class boxes (`«stereotype» Name`, `+ field: type`, `+ method(): return`)
 * arranged in a clean 2x2 grid with a wide 224px central corridor so relationship pills never overlap boxes.
 */
export function buildExcalidrawUmlClassSvg({
	width = 880,
	height = 540,
	classes,
	relations = [
		{ from: "engine", to: "svg2d", label: "drives pose(t)", headType: "diamond" },
		{ from: "engine", to: "glb3d", label: "syncs 60fps", headType: "diamond" },
		{ from: "blender", to: "glb3d", label: "756 KB .glb", headType: "triangle" },
	],
}) {
	const colW = 304;
	const leftX = 24;
	const rightX = width - colW - 24;
	const topY = 16;
	const botY = 286;
	const boxH = 232;

	const defaultSlots = [
		{ x: leftX, y: topY, w: colW, h: boxH },
		{ x: rightX, y: topY, w: colW, h: boxH },
		{ x: leftX, y: botY, w: colW, h: boxH },
		{ x: rightX, y: botY, w: colW, h: boxH },
	];

	const rawClasses = classes || [
		{
			id: "engine",
			stereotype: "«module»",
			name: "AjMotionEngine",
			hatchId: "hatch-purple",
			accent: "#C084FC",
			fields: ["+ bpm: number = 120", "+ seed: uint32 = 1337"],
			methods: [
				"+ closedFormSpring(dt): f32",
				"+ seededNoise1D(seed, t): f32",
				"+ computeAjPoseAtTime(t): Pose",
			],
		},
		{
			id: "svg2d",
			stereotype: "«Astro Component»",
			name: "AjAnimatedMascot",
			hatchId: "hatch-lime",
			accent: "#86EFAC",
			fields: ["+ paths: 57 SVG Layers", "+ pivots: 14 Bone Groups"],
			methods: [
				"+ window.seek(t: number)",
				"+ setAjAudioAmplitude(amp)",
				"+ triggerCelebrate(): WAAPI",
			],
		},
		{
			id: "glb3d",
			stereotype: "«Three.js WebGL»",
			name: "Aj3dMascotViewer",
			hatchId: "hatch-sky",
			accent: "#38BDF8",
			fields: ["+ model: aj-3d-mascot.glb", "+ lights: Purple + Lime Rims"],
			methods: [
				"+ loadAsync('/models/aj.glb')",
				"+ applyPoseAtTime(t: number)",
				"+ orbitPointerTrack(dx, dy)",
			],
		},
		{
			id: "blender",
			stereotype: "«GLB Armature»",
			name: "AjRoot (12 Nodes)",
			hatchId: "hatch-gold",
			accent: "#FACC15",
			fields: [
				"+ AjHeadGroup / AjJawMouth",
				"+ AjEyeLeftPupil / Right",
				"+ AjHeadphonesGroup",
			],
			methods: [
				"+ verify_aj_glb(bpy.data)",
				"+ export_scene.gltf(GLB)",
			],
		},
	];

	// Normalize any 4-class input onto the 2x2 grid so every class has 304px width and a 224px center corridor
	const resolvedClasses = rawClasses.slice(0, 4).map((c, idx) => ({
		...c,
		...defaultSlots[idx],
	}));
	const classMap = new Map(resolvedClasses.map((c) => [c.id, c]));

	const classesSvg = resolvedClasses
		.map((c) => {
			const headerH = 60;
			const fieldsH = Math.max(58, (c.fields?.length || 1) * 23 + 14);
			const div1Y = c.y + headerH;
			const div2Y = div1Y + fieldsH;
			const maxInnerW = c.w - 28;

			const fieldsSvg = (c.fields || [])
				.map(
					(f, idx) =>
						`<text x="${c.x + 14}" y="${div1Y + 23 + idx * 22}" fill="#E2E8F0" font-family="'Virgil', monospace" ${fitSvgTextAttrs(f, maxInnerW, 14.5, 11, 0.56)}>${escapeXml(f)}</text>`,
				)
				.join("\n");

			const methodsSvg = (c.methods || [])
				.map(
					(m, idx) =>
						`<text x="${c.x + 14}" y="${div2Y + 23 + idx * 22}" fill="#C5E86C" font-family="'Virgil', monospace" ${fitSvgTextAttrs(m, maxInnerW, 14.5, 11, 0.56)}>${escapeXml(m)}</text>`,
				)
				.join("\n");

			return `
        <g>
          ${svgSketchBox({
						x: c.x,
						y: c.y,
						w: c.w,
						h: c.h,
						rx: 10,
						hatchId: c.hatchId || "hatch-purple",
						accentStroke: c.accent || "#C084FC",
					})}
          <rect x="${c.x + 6}" y="${div1Y}" width="${c.w - 12}" height="${c.h - headerH - 6}" rx="6" fill="#070B16" fill-opacity="0.92" />
          <!-- Compartment Divider 1 -->
          <line x1="${c.x}" y1="${div1Y}" x2="${c.x + c.w}" y2="${div1Y}" stroke="#FFFFFF" stroke-width="2.2" />
          <!-- Compartment Divider 2 -->
          <line x1="${c.x}" y1="${div2Y}" x2="${c.x + c.w}" y2="${div2Y}" stroke="${c.accent || "#B4A7D6"}" stroke-width="1.8" stroke-dasharray="6 4" />
          <!-- Stereotype & Class Name -->
          <text x="${c.x + c.w / 2}" y="${c.y + 22}" text-anchor="middle" fill="${c.accent || "#C084FC"}" font-family="'Virgil', cursive" ${fitSvgTextAttrs(c.stereotype || "«class»", maxInnerW, 14, 10.5)}>${escapeXml(c.stereotype || "«class»")}</text>
          <text x="${c.x + c.w / 2}" y="${c.y + 47}" text-anchor="middle" fill="#FFFFFF" font-family="'Virgil', cursive" ${fitSvgTextAttrs(c.name, maxInnerW, 20.5, 13)} font-weight="700">${escapeXml(c.name)}</text>
          ${fieldsSvg}
          ${methodsSvg}
        </g>
      `;
		})
		.join("\n");

	// Route the 3 UML relations cleanly through the 224px-wide central corridor (x = 328..552)
	const c0 = resolvedClasses[0];
	const c1 = resolvedClasses[1] || c0;
	const c2 = resolvedClasses[2] || c0;
	const c3 = resolvedClasses[3] || c1;

	const corridorRels = [
		// 1. Top-Left -> Top-Right (horizontal across top of corridor)
		{
			x1: c0.x + c0.w + 4,
			y1: c0.y + 108,
			x2: c1.x - 4,
			y2: c1.y + 108,
			label: relations[0]?.label || "composes",
			headType: relations[0]?.headType || "diamond",
		},
		// 2. Top-Left -> Bottom-Left (routed via center corridor diagonal to Bottom-Left or Top-Right)
		{
			x1: c0.x + c0.w + 4,
			y1: c0.y + 188,
			x2: c2.x + c2.w + 4,
			y2: c2.y + 52,
			label: relations[1]?.label || "dispatches",
			headType: relations[1]?.headType || "diamond",
			curveOffset: 0,
		},
		// 3. Bottom-Right -> Bottom-Left (horizontal across bottom of corridor)
		{
			x1: c3.x - 4,
			y1: c3.y + 132,
			x2: c2.x + c2.w + 4,
			y2: c2.y + 132,
			label: relations[2]?.label || "implements",
			headType: relations[2]?.headType || "triangle",
		},
	];

	const relsSvg = corridorRels
		.map((r, idx) => {
			if (idx === 1) {
				// Curved connector inside the center corridor from Top-Left right edge to Bottom-Left right edge
				const mx = Math.round(width / 2);
				const my = Math.round((r.y1 + r.y2) / 2);
				const pillW = Math.min(206, Math.max(Math.ceil(r.label.length * 10.2) + 26, 92));
				return `
          <g>
            <path d="M ${r.x1} ${r.y1} C ${mx + 24} ${r.y1}, ${mx + 24} ${r.y2}, ${r.x2} ${r.y2}" fill="none" stroke="#FFFFFF" stroke-width="2.5" />
            <polygon points="${r.x2},${r.y2} ${r.x2 + 12},${r.y2 - 6} ${r.x2 + 22},${r.y2} ${r.x2 + 12},${r.y2 + 6}" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="1.5" />
            <rect x="${mx - pillW / 2}" y="${my - 13}" width="${pillW}" height="24" rx="8" fill="#050811" fill-opacity="0.96" stroke="#FFFFFF" stroke-width="1.3" />
            <text x="${mx}" y="${my + 4}" text-anchor="middle" fill="#FEF08A" font-family="'Virgil', cursive" ${fitSvgTextAttrs(r.label, pillW - 20, 14.5, 11)} font-weight="700">${escapeXml(r.label)}</text>
          </g>
        `;
			}
			return svgSketchArrow({
				x1: r.x1,
				y1: r.y1,
				x2: r.x2,
				y2: r.y2,
				label: r.label,
				color: "#FFFFFF",
				labelColor: "#FEF08A",
				headType: r.headType,
			});
		})
		.join("\n");

	return `
    <svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      ${svgDefs(false)}
      ${classesSvg}
      ${relsSvg}
    </svg>
  `;
}

/**
 * 3. UML STATE MACHINE & FEEDBACK LOOP DIAGRAM (`layout: "state-machine"`)
 * Renders circular or state-driven loops (`[Initial] -> State 1 -> State 2 -> Decision -> State 3 -> Loop`).
 */
export function buildExcalidrawStateMachineSvg({
	width = 880,
	height = 540,
	centerTitle = "120 BPM & Critic Loop",
	states,
	transitions = [
		{ from: 0, to: 1, label: "24kHz WAV stream" },
		{ from: 1, to: 2, label: "sub-20ms word timestamps" },
		{ from: 2, to: 3, label: "window.seek(t) 60fps PNGs" },
		{ from: 3, to: 0, label: "[score < 8] patch worst 3 beats" },
	],
}) {
	const boxW = Math.round(width * 0.27);
	const boxH = Math.round(height * 0.22);
	const leftX = Math.round(width * 0.06);
	const rightX = Math.round(width * 0.67);
	const topY = Math.round(height * 0.09);
	const botY = Math.round(height * 0.66);

	const resolvedStates = states || [
		{
			id: "s1",
			x: leftX,
			y: topY,
			w: boxW,
			h: boxH,
			badge: "STATE 01",
			label: "Synthesize Audio",
			sub: "Chatterbox / F5-TTS WAV",
			hatchId: "hatch-purple",
			accent: "#C084FC",
		},
		{
			id: "s2",
			x: rightX,
			y: topY,
			w: boxW,
			h: boxH,
			badge: "STATE 02",
			label: "Extract Word Clock",
			sub: "faster-whisper + beats.json",
			hatchId: "hatch-sky",
			accent: "#38BDF8",
		},
		{
			id: "s3",
			x: rightX,
			y: botY,
			w: boxW,
			h: boxH,
			badge: "STATE 03",
			label: "Drive AJ Visemes",
			sub: "setAjAudioAmplitude(120)",
			hatchId: "hatch-lime",
			accent: "#86EFAC",
		},
		{
			id: "s4",
			x: leftX,
			y: botY,
			w: boxW,
			h: boxH,
			badge: "STATE 04",
			label: "Contact-Sheet Critic",
			sub: "FFmpeg 6x5 + DevTools MCP",
			hatchId: "hatch-gold",
			accent: "#FACC15",
		},
	];
	const s0 = resolvedStates[0];
	const s1 = resolvedStates[1];
	const s2 = resolvedStates[2];
	const s3 = resolvedStates[3];

	const statesSvg = resolvedStates
		.map((s) => {
			const badgeText = String(s.badge || "STATE");
			const badgeW = Math.min(
				s.w - 32,
				Math.max(Math.ceil(badgeText.length * 9.8) + 28, 108),
			);
			const badgeX = s.x + 16;
			const innerMaxW = s.w - 34;
			return `
      <g>
        ${svgSketchBox({
					x: s.x,
					y: s.y,
					w: s.w,
					h: s.h,
					rx: 22,
					hatchId: s.hatchId,
					accentStroke: s.accent,
				})}
        <rect x="${s.x + 12}" y="${s.y + 12}" width="${s.w - 24}" height="${s.h - 24}" rx="14" fill="#0B1326" fill-opacity="0.9" />
        <rect x="${badgeX}" y="${s.y - 12}" width="${badgeW}" height="24" rx="8" fill="${s.accent}" stroke="#0B1326" stroke-width="2" />
        <text x="${badgeX + badgeW / 2}" y="${s.y + 4}" text-anchor="middle" fill="#0B1326" font-family="'Virgil', cursive" ${fitSvgTextAttrs(badgeText, badgeW - 18, 13, 10, 0.62)} font-weight="900">${escapeXml(badgeText)}</text>
        <text x="${s.x + s.w / 2}" y="${s.y + 56}" text-anchor="middle" fill="#FFFFFF" font-family="'Virgil', cursive" ${fitSvgTextAttrs(s.label, innerMaxW, 20.5, 13)} font-weight="700">${escapeXml(s.label)}</text>
        <text x="${s.x + s.w / 2}" y="${s.y + 86}" text-anchor="middle" fill="${s.accent}" font-family="'Virgil', cursive" ${fitSvgTextAttrs(s.sub, innerMaxW, 15.5, 11.5)}>${escapeXml(s.sub)}</text>
      </g>
    `;
		})
		.join("\n");

	const arrowsSvg = [
		// Top Left -> Top Right
		svgSketchArrow({
			x1: s0.x + s0.w + 8,
			y1: s0.y + s0.h / 2,
			x2: s1.x - 8,
			y2: s1.y + s1.h / 2,
			label: transitions[0]?.label || "step 1",
			curveOffset: -22,
		}),
		// Top Right -> Bottom Right
		svgSketchArrow({
			x1: s1.x + s1.w / 2,
			y1: s1.y + s1.h + 8,
			x2: s2.x + s2.w / 2,
			y2: s2.y - 8,
			label: transitions[1]?.label || "step 2",
		}),
		// Bottom Right -> Bottom Left
		svgSketchArrow({
			x1: s2.x - 8,
			y1: s2.y + s2.h / 2,
			x2: s3.x + s3.w + 8,
			y2: s3.y + s3.h / 2,
			label: transitions[2]?.label || "step 3",
			curveOffset: 24,
		}),
		// Bottom Left -> Top Left
		svgSketchArrow({
			x1: s3.x + s3.w / 2,
			y1: s3.y - 8,
			x2: s0.x + s0.w / 2,
			y2: s0.y + s0.h + 8,
			label: transitions[3]?.label || "loop",
			dashed: true,
			color: "#FACC15",
		}),
	].join("\n");

	// Center Diamond Hub
	const diamondSvg = svgSketchDiamond({
		cx: Math.round(width / 2),
		cy: Math.round(height / 2),
		rx: 132,
		ry: 58,
		label: centerTitle,
		sub: "Shared Clock",
	});

	return `
    <svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      ${svgDefs(false)}
      <!-- Initial UML Bullseye State -->
      <circle cx="24" cy="${s0.y + s0.h / 2}" r="10" fill="#C5E86C" stroke="#FFFFFF" stroke-width="2.5" />
      <line x1="34" y1="${s0.y + s0.h / 2}" x2="${s0.x - 4}" y2="${s0.y + s0.h / 2}" stroke="#C5E86C" stroke-width="2.5" />
      ${statesSvg}
      ${diamondSvg}
      ${arrowsSvg}
    </svg>
  `;
}

/**
 * 4. LAYERED SYSTEM STACK / COMPONENT TOPOLOGY (`layout: "layered-stack"`)
 * Renders horizontal architectural layers with component nodes and cylinder stores.
 */
export function buildExcalidrawLayeredStackSvg({
	width = 880,
	height = 540,
	layers = [
		{
			badge: "LAYER 1 · UI & VIEWPORT",
			title: "Astro 7 Island + Three.js WebGL / 57-Path SVG",
			nodes: ["AnimatedHero.astro", "Aj3dMascotViewer", "/mascot-lab Scrubber"],
			hatchId: "hatch-purple",
			accent: "#C084FC",
		},
		{
			badge: "LAYER 2 · DETERMINISTIC MOTION ENGINE",
			title: "window.seek(t) + closedFormSpring(dt) + seededNoise1D()",
			nodes: ["Pure Function Pose(t)", "120 BPM Beat Sync", "Zero Math.random()"],
			hatchId: "hatch-lime",
			accent: "#86EFAC",
		},
		{
			badge: "LAYER 3 · AGENT MCP & GPU STUDIO HARNESS",
			title: "Blender MCP (:9876) + faster-whisper + FFmpeg Critic",
			nodes: ["aj-3d-mascot.glb", "RTX 5090 F5-TTS", "6x5 Contact Sheet"],
			hatchId: "hatch-sky",
			accent: "#38BDF8",
		},
	],
}) {
	const layerH = 136;
	const gapY = 34;
	const startY = 24;

	const layersSvg = layers
		.map((l, idx) => {
			const y = startY + idx * (layerH + gapY);
			const nodeW = 236;
			const nodeGap = 24;
			const nodesStartX = Math.round((width - (nodeW * 3 + nodeGap * 2)) / 2);

			const badgeText = String(l.badge || `LAYER ${idx + 1}`);
			const badgeW = Math.min(
				340,
				Math.max(Math.ceil(badgeText.length * 9.5) + 28, 200),
			);
			const titleX = 42 + badgeW + 18;
			const maxTitleW = Math.max(180, width - 48 - titleX);

			const pillsSvg = (l.nodes || [])
				.map((nLabel, nIdx) => {
					const nx = nodesStartX + nIdx * (nodeW + nodeGap);
					const ny = y + 58;
					return `
            <g>
              <rect x="${nx}" y="${ny}" width="${nodeW}" height="58" rx="10" fill="#0B1326" stroke="#FFFFFF" stroke-width="2.2" />
              <rect x="${nx + 2}" y="${ny - 1.5}" width="${nodeW}" height="58" rx="11" fill="none" stroke="${l.accent}" stroke-width="1.6" />
              <text x="${nx + nodeW / 2}" y="${ny + 35}" text-anchor="middle" fill="#FFFFFF" font-family="'Virgil', cursive" ${fitSvgTextAttrs(nLabel, nodeW - 28, 18, 12)} font-weight="700">${escapeXml(nLabel)}</text>
            </g>
          `;
				})
				.join("\n");

			const downArrow =
				idx < layers.length - 1
					? svgSketchArrow({
							x1: Math.round(width / 2),
							y1: y + layerH + 2,
							x2: Math.round(width / 2),
							y2: y + layerH + gapY - 2,
							label: idx === 0 ? "cc:seek(t)" : "MCP + GLB",
							color: "#C5E86C",
						})
					: "";

			return `
        <g>
          ${svgSketchBox({
						x: 24,
						y,
						w: width - 48,
						h: layerH,
						rx: 16,
						hatchId: l.hatchId,
						accentStroke: l.accent,
					})}
          <rect x="42" y="${y + 12}" width="${badgeW}" height="26" rx="8" fill="#050811" stroke="${l.accent}" stroke-width="1.6" />
          <text x="${42 + badgeW / 2}" y="${y + 30}" text-anchor="middle" fill="${l.accent}" font-family="'Virgil', cursive" ${fitSvgTextAttrs(badgeText, badgeW - 20, 14, 10.5, 0.62)} font-weight="700">${escapeXml(badgeText)}</text>
          <text x="${titleX}" y="${y + 31}" fill="#FFFFFF" font-family="'Virgil', cursive" ${fitSvgTextAttrs(l.title, maxTitleW, 18.5, 12)} font-weight="700">${escapeXml(l.title)}</text>
          ${pillsSvg}
          ${downArrow}
        </g>
      `;
		})
		.join("\n");

	return `
    <svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      ${svgDefs(false)}
      ${layersSvg}
    </svg>
  `;
}

/**
 * 5. MULTI-STAGE PIPELINE / DATAFLOW DIAGRAM (`layout: "pipeline"`)
 * Renders a 4-stage pipeline with a database cylinder, decision diamond, and output nodes (Zero Coral X).
 */
export function buildExcalidrawPipelineSvg({
	width = 880,
	height = 540,
	steps = [
		{ badge: "01 · INGEST", label: "Brief & Ref Clip", sub: "style_guide.md" },
		{ badge: "02 · ENGINE", label: "window.seek(t)", sub: "Closed Springs" },
		{ badge: "03 · CRITIC", label: "Contact Sheet", sub: "Score >= 8/10" },
		{ badge: "04 · MASTER", label: "1080p60 MP4", sub: "-14 LUFS Audio" },
	],
	storeLabel = "Sanity CDN + GLB",
	storeSub = "Production Assets",
}) {
	const boxW = 182;
	const boxH = 128;
	const topY = 72;
	const gapX = 32;
	const startX = 24;
	const palettes = [
		["hatch-purple", "#C084FC"],
		["hatch-sky", "#38BDF8"],
		["hatch-gold", "#FACC15"],
		["hatch-lime", "#86EFAC"],
	];

	const stepsSvg = steps
		.slice(0, 4)
		.map((s, idx) => {
			const x = startX + idx * (boxW + gapX);
			const [hatchId, accent] = palettes[idx % palettes.length];
			const innerMaxW = boxW - 28;
			const badgeText = s.badge || `STEP 0${idx + 1}`;
			const arrow =
				idx < 3
					? svgSketchArrow({
							x1: x + boxW + 4,
							y1: topY + boxH / 2,
							x2: x + boxW + gapX - 4,
							y2: topY + boxH / 2,
							color: "#FFFFFF",
						})
					: "";
			return `
        <g>
          ${svgSketchBox({ x, y: topY, w: boxW, h: boxH, rx: 14, hatchId, accentStroke: accent })}
          <rect x="${x + 10}" y="${topY + 10}" width="${boxW - 20}" height="${boxH - 20}" rx="8" fill="#0B1326" fill-opacity="0.9" />
          <text x="${x + boxW / 2}" y="${topY + 34}" text-anchor="middle" fill="${accent}" font-family="'Virgil', cursive" ${fitSvgTextAttrs(badgeText, innerMaxW, 13.5, 10.5, 0.62)} font-weight="700">${escapeXml(badgeText)}</text>
          <text x="${x + boxW / 2}" y="${topY + 68}" text-anchor="middle" fill="#FFFFFF" font-family="'Virgil', cursive" ${fitSvgTextAttrs(s.label, innerMaxW, 19.5, 12.5)} font-weight="700">${escapeXml(s.label)}</text>
          <text x="${x + boxW / 2}" y="${topY + 96}" text-anchor="middle" fill="#CBD5E1" font-family="'Virgil', cursive" ${fitSvgTextAttrs(s.sub || "", innerMaxW, 15, 11)}>${escapeXml(s.sub || "")}</text>
          ${arrow}
        </g>
      `;
		})
		.join("\n");

	// Bottom Data Store Cylinder + Decision Gate
	const cylSvg = svgSketchCylinder({
		x: 110,
		y: 312,
		w: 230,
		h: 150,
		label: storeLabel,
		sub: storeSub,
	});

	const diamondSvg = svgSketchDiamond({
		cx: 580,
		cy: 386,
		rx: 138,
		ry: 68,
		label: "Hash Frame 300x2",
		sub: "Deterministic?",
	});

	const bottomArrows = [
		svgSketchArrow({
			x1: 225,
			y1: 310,
			x2: 330,
			y2: topY + boxH + 6,
			label: "hydrate assets",
			color: "#38BDF8",
		}),
		svgSketchArrow({
			x1: 560,
			y1: topY + boxH + 6,
			x2: 580,
			y2: 316,
			label: "verify MD5",
			color: "#FACC15",
		}),
		svgSketchArrow({
			x1: 718,
			y1: 386,
			x2: 768,
			y2: topY + boxH + 6,
			label: "[PASS]",
			color: "#86EFAC",
			curveOffset: 18,
		}),
	].join("\n");

	return `
    <svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      ${svgDefs(false)}
      ${stepsSvg}
      ${cylSvg}
      ${diamondSvg}
      ${bottomArrows}
    </svg>
  `;
}

/**
 * 6. CROW'S FOOT ENTITY-RELATIONSHIP DIAGRAM (`layout: "erd"`)
 * Renders database/schema tables with PK/FK badges and Crow's Foot cardinality connectors (`||--o{`).
 */
export function buildExcalidrawErdSvg({
	width = 880,
	height = 540,
	tables = [
		{
			id: "t_users",
			x: 16,
			y: 28,
			w: 232,
			h: 204,
			name: "users",
			badge: "D1 · SQLite",
			hatchId: "hatch-purple",
			accent: "#C084FC",
			columns: [
				{ key: "PK", name: "id", type: "text uuid" },
				{ key: "UK", name: "email", type: "text unique" },
				{ key: "", name: "role", type: "text default" },
			],
		},
		{
			id: "t_sessions",
			x: 326,
			y: 22,
			w: 236,
			h: 208,
			name: "sessions",
			badge: "Edge KV + D1",
			hatchId: "hatch-sky",
			accent: "#38BDF8",
			columns: [
				{ key: "PK", name: "token", type: "text primary" },
				{ key: "FK", name: "user_id", type: "users.id" },
				{ key: "", name: "expires_at", type: "int unix" },
			],
		},
		{
			id: "t_accounts",
			x: 326,
			y: 294,
			w: 236,
			h: 208,
			name: "oauth_accounts",
			badge: "Better-Auth",
			hatchId: "hatch-lime",
			accent: "#86EFAC",
			columns: [
				{ key: "PK", name: "provider_id", type: "text key" },
				{ key: "FK", name: "user_id", type: "users.id" },
				{ key: "", name: "scope", type: "read:org" },
			],
		},
		{
			id: "t_audit",
			x: 640,
			y: 158,
			w: 224,
			h: 204,
			name: "audit_events",
			badge: "Append-Only",
			hatchId: "hatch-gold",
			accent: "#FACC15",
			columns: [
				{ key: "PK", name: "seq_id", type: "int auto" },
				{ key: "FK", name: "session_id", type: "sessions" },
				{ key: "", name: "latency_ms", type: "< 5ms" },
			],
		},
	],
	relations = [
		{ from: 0, to: 1, label: "1:N" },
		{ from: 0, to: 2, label: "1:N" },
		{ from: 1, to: 3, label: "1:N" },
	],
}) {
	const tablesSvg = tables
		.map((t) => {
			const headerH = 54;
			const colsSvg = (t.columns || [])
				.slice(0, 3)
				.map((c, idx) => {
					const rowY = t.y + headerH + 22 + idx * 46;
					const keyColor =
						c.key === "PK" ? "#FACC15" : c.key === "FK" ? "#38BDF8" : "#C084FC";
					const badgeSvg = c.key
						? `<rect x="${t.x + 14}" y="${rowY - 16}" width="36" height="22" rx="6" fill="#050811" stroke="${keyColor}" stroke-width="1.5" />
               <text x="${t.x + 32}" y="${rowY}" text-anchor="middle" fill="${keyColor}" font-family="'Virgil', cursive" font-size="12.5" font-weight="700">${escapeXml(c.key)}</text>`
						: `<circle cx="${t.x + 32}" cy="${rowY - 5}" r="4" fill="#64748B" />`;
					return `
            <g>
              ${badgeSvg}
              <text x="${t.x + 58}" y="${rowY}" fill="#FFFFFF" font-family="'Virgil', cursive" ${fitSvgTextAttrs(c.name, t.w - 140, 16.5, 11.5)} font-weight="700">${escapeXml(c.name)}</text>
              <text x="${t.x + t.w - 14}" y="${rowY}" text-anchor="end" fill="#94A3B8" font-family="'Virgil', cursive" ${fitSvgTextAttrs(c.type, 82, 13.5, 10)}>${escapeXml(c.type)}</text>
            </g>
          `;
				})
				.join("\n");

			return `
        <g>
          ${svgSketchBox({ x: t.x, y: t.y, w: t.w, h: t.h, rx: 12, hatchId: t.hatchId, accentStroke: t.accent })}
          <rect x="${t.x + 6}" y="${t.y + headerH}" width="${t.w - 12}" height="${t.h - headerH - 6}" rx="8" fill="#0B1326" fill-opacity="0.94" />
          <line x1="${t.x + 4}" y1="${t.y + headerH}" x2="${t.x + t.w - 4}" y2="${t.y + headerH}" stroke="#FFFFFF" stroke-width="2.2" />
          <text x="${t.x + 16}" y="${t.y + 34}" fill="#FFFFFF" font-family="'Virgil', cursive" ${fitSvgTextAttrs(t.name, t.w - 108, 20, 13)} font-weight="700">${escapeXml(t.name)}</text>
          <rect x="${t.x + t.w - 92}" y="${t.y + 14}" width="78" height="24" rx="7" fill="#050811" stroke="${t.accent}" stroke-width="1.4" />
          <text x="${t.x + t.w - 53}" y="${t.y + 31}" text-anchor="middle" fill="${t.accent}" font-family="'Virgil', cursive" ${fitSvgTextAttrs(t.badge || "Table", 68, 12.5, 9.5)} font-weight="700">${escapeXml(t.badge || "Table")}</text>
          ${colsSvg}
        </g>
      `;
		})
		.join("\n");

	// Crow's foot connectors (`||--o{`)
	const relsSvg = relations
		.map((rel) => {
			const src = tables[rel.from];
			const dst = tables[rel.to];
			if (!src || !dst) return "";
			const x1 = src.x + src.w;
			const y1 = src.y + Math.round(src.h * 0.52);
			const x2 = dst.x;
			const y2 = dst.y + Math.round(dst.h * 0.48);
			const mx = Math.round((x1 + x2) / 2);
			const my = Math.round((y1 + y2) / 2);
			const pillW = 46;
			return `
        <g>
          <path d="M ${x1} ${y1} C ${mx} ${y1}, ${mx} ${y2}, ${x2} ${y2}" fill="none" stroke="#FFFFFF" stroke-width="2.5" />
          <!-- One (||) tick marks on parent side -->
          <line x1="${x1 + 9}" y1="${y1 - 9}" x2="${x1 + 9}" y2="${y1 + 9}" stroke="#C5E86C" stroke-width="2.6" />
          <line x1="${x1 + 15}" y1="${y1 - 9}" x2="${x1 + 15}" y2="${y1 + 9}" stroke="#C5E86C" stroke-width="2.6" />
          <!-- Crow's foot (o{) on child side -->
          <circle cx="${x2 - 16}" cy="${y2}" r="4.5" fill="#0B1326" stroke="#38BDF8" stroke-width="2.2" />
          <path d="M ${x2 - 11} ${y2} L ${x2} ${y2 - 9} M ${x2 - 11} ${y2} L ${x2} ${y2} M ${x2 - 11} ${y2} L ${x2} ${y2 + 9}" stroke="#38BDF8" stroke-width="2.4" stroke-linecap="round" />
          <rect x="${mx - pillW / 2}" y="${my - 26}" width="${pillW}" height="20" rx="6" fill="#050811" stroke="#C5E86C" stroke-width="1.3" />
          <text x="${mx}" y="${my - 12}" text-anchor="middle" fill="#C5E86C" font-family="'Virgil', cursive" font-size="12.5" font-weight="700">${escapeXml(rel.label)}</text>
        </g>
      `;
		})
		.join("\n");

	return `
    <svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      ${svgDefs(false)}
      ${tablesSvg}
      ${relsSvg}
    </svg>
  `;
}

/**
 * 7. C4 CONTAINER & TRUST-BOUNDARY DIAGRAM (`layout: "c4-context"`)
 * Renders dashed security/deployment trust-boundary zones (Browser Sandbox, Cloudflare Edge, Origin VPC)
 * with internal containers, database cylinders, and boundary-crossing protocol arrows.
 */
export function buildExcalidrawC4ContextSvg({
	width = 880,
	height = 540,
	zones = [
		{
			badge: "BOUNDARY 01 · CLIENT",
			title: "Browser Sandbox",
			accent: "#C084FC",
			hatchId: "hatch-purple",
			nodes: [
				{ label: "Astro Island", sub: "Client Runtime" },
				{ label: "WebMCP Client", sub: "Tool Schema" },
			],
		},
		{
			badge: "BOUNDARY 02 · EDGE ISOLATE",
			title: "Cloudflare Edge Network",
			accent: "#38BDF8",
			hatchId: "hatch-sky",
			nodes: [
				{ label: "Hono Router", sub: "Sub-5ms Isolate" },
				{ label: "Better-Auth", sub: "Session Guard" },
			],
		},
		{
			badge: "BOUNDARY 03 · DATA PLANE",
			title: "Durable Storage Tier",
			accent: "#86EFAC",
			hatchId: "hatch-lime",
			nodes: [
				{ label: "Cloudflare D1", sub: "SQLite Replicas" },
				{ label: "Sanity Content", sub: "GROQ Lake" },
			],
		},
	],
}) {
	const padX = 20;
	const gapX = 24;
	const zoneW = Math.floor((width - padX * 2 - gapX * 2) / 3);
	const zoneY = 26;
	const zoneH = height - 52;

	const zonesSvg = zones
		.slice(0, 3)
		.map((z, idx) => {
			const zx = padX + idx * (zoneW + gapX);
			const cardW = zoneW - 32;
			const cardH = 148;
			const n0 = z.nodes?.[0] || { label: "Service A", sub: "Node" };
			const n1 = z.nodes?.[1] || { label: "Service B", sub: "Store" };

			const secondNodeSvg =
				idx === 2
					? svgSketchCylinder({
							x: zx + 16,
							y: zoneY + 292,
							w: cardW,
							h: 162,
							label: n1.label,
							sub: n1.sub,
							hatchId: z.hatchId,
							accentStroke: z.accent,
						})
					: `
            <g>
              ${svgSketchBox({ x: zx + 16, y: zoneY + 296, w: cardW, h: cardH, rx: 14, hatchId: z.hatchId, accentStroke: z.accent })}
              <rect x="${zx + 28}" y="${zoneY + 308}" width="${cardW - 24}" height="${cardH - 24}" rx="9" fill="#0B1326" fill-opacity="0.92" />
              <text x="${zx + zoneW / 2}" y="${zoneY + 362}" text-anchor="middle" fill="#FFFFFF" font-family="'Virgil', cursive" ${fitSvgTextAttrs(n1.label, cardW - 40, 20, 12.5)} font-weight="700">${escapeXml(n1.label)}</text>
              <text x="${zx + zoneW / 2}" y="${zoneY + 394}" text-anchor="middle" fill="${z.accent}" font-family="'Virgil', cursive" ${fitSvgTextAttrs(n1.sub, cardW - 40, 15.5, 11)}>${escapeXml(n1.sub)}</text>
            </g>
          `;

			const crossArrow =
				idx < 2
					? svgSketchArrow({
							x1: zx + zoneW - 12,
							y1: zoneY + 178,
							x2: zx + zoneW + gapX + 12,
							y2: zoneY + 178,
							label: idx === 0 ? "mTLS" : "RPC",
							color: "#C5E86C",
							curveOffset: -26,
						})
					: "";

			return `
        <g>
          <!-- Dashed Trust Boundary Container -->
          <rect x="${zx}" y="${zoneY}" width="${zoneW}" height="${zoneH}" rx="18" fill="#050811" fill-opacity="0.65" stroke="${z.accent}" stroke-width="2.6" stroke-dasharray="10 7" />
          <rect x="${zx + 12}" y="${zoneY + 14}" width="${zoneW - 24}" height="26" rx="7" fill="#0B1326" stroke="${z.accent}" stroke-width="1.5" />
          <text x="${zx + zoneW / 2}" y="${zoneY + 32}" text-anchor="middle" fill="${z.accent}" font-family="'Virgil', cursive" ${fitSvgTextAttrs(z.badge, zoneW - 40, 13, 10, 0.62)} font-weight="700">${escapeXml(z.badge)}</text>
          <text x="${zx + zoneW / 2}" y="${zoneY + 68}" text-anchor="middle" fill="#FFFFFF" font-family="'Virgil', cursive" ${fitSvgTextAttrs(z.title, zoneW - 28, 18.5, 12)} font-weight="700">${escapeXml(z.title)}</text>

          <!-- Top Container Node -->
          ${svgSketchBox({ x: zx + 16, y: zoneY + 96, w: cardW, h: cardH, rx: 14, hatchId: z.hatchId, accentStroke: z.accent })}
          <rect x="${zx + 28}" y="${zoneY + 108}" width="${cardW - 24}" height="${cardH - 24}" rx="9" fill="#0B1326" fill-opacity="0.92" />
          <text x="${zx + zoneW / 2}" y="${zoneY + 162}" text-anchor="middle" fill="#FFFFFF" font-family="'Virgil', cursive" ${fitSvgTextAttrs(n0.label, cardW - 40, 20, 12.5)} font-weight="700">${escapeXml(n0.label)}</text>
          <text x="${zx + zoneW / 2}" y="${zoneY + 194}" text-anchor="middle" fill="${z.accent}" font-family="'Virgil', cursive" ${fitSvgTextAttrs(n0.sub, cardW - 40, 15.5, 11)}>${escapeXml(n0.sub)}</text>

          <!-- Internal Vertical Arrow -->
          ${svgSketchArrow({ x1: zx + zoneW / 2, y1: zoneY + 246, x2: zx + zoneW / 2, y2: zoneY + 290, color: "#FFFFFF" })}

          <!-- Bottom Container / Cylinder Node -->
          ${secondNodeSvg}
          ${crossArrow}
        </g>
      `;
		})
		.join("\n");

	return `
    <svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      ${svgDefs(false)}
      ${zonesSvg}
    </svg>
  `;
}

/**
 * 8. UML ACTIVITY SWIMLANE DIAGRAM (`layout: "swimlane"`)
 * Renders 3 parallel actor/service swimlane columns with cross-lane workflow steps and decision gates.
 */
export function buildExcalidrawSwimlaneSvg({
	width = 880,
	height = 540,
	lanes = [
		{
			title: "Browser / User",
			sub: "Client Lane",
			accent: "#C084FC",
			hatchId: "hatch-purple",
			topStep: { label: "1. Trigger Action", sub: "Sign-In / Request" },
			botStep: { label: "5. Hydrate UI", sub: "Zero Layout Shift" },
		},
		{
			title: "Edge Worker",
			sub: "Middleware Lane",
			accent: "#38BDF8",
			hatchId: "hatch-sky",
			topStep: { label: "2. Verify Session", sub: "Hono + Better-Auth" },
			botStep: { label: "4. Sign Cookie", sub: "HttpOnly + Secure" },
		},
		{
			title: "D1 / Identity",
			sub: "Persistence Lane",
			accent: "#86EFAC",
			hatchId: "hatch-lime",
			topStep: { label: "3. Query Replica", sub: "Sub-5ms Read" },
			botStep: { label: "Audit Committed", sub: "Deterministic State" },
		},
	],
}) {
	const marginX = 22;
	const laneW = Math.floor((width - marginX * 2) / 3);
	const topY = 20;
	const laneH = height - 40;
	const headerH = 64;

	const lanesSvg = lanes
		.slice(0, 3)
		.map((l, idx) => {
			const lx = marginX + idx * laneW;
			const cardW = laneW - 36;
			const cardX = lx + 18;
			return `
        <g>
          <!-- Swimlane Column Frame -->
          <rect x="${lx}" y="${topY}" width="${laneW}" height="${laneH}" fill="#050811" fill-opacity="0.55" stroke="#FFFFFF" stroke-width="2.2" />
          <rect x="${lx + 3}" y="${topY + 3}" width="${laneW - 6}" height="${headerH - 4}" fill="url(#${l.hatchId})" stroke="${l.accent}" stroke-width="1.8" />
          <text x="${lx + laneW / 2}" y="${topY + 30}" text-anchor="middle" fill="#FFFFFF" font-family="'Virgil', cursive" ${fitSvgTextAttrs(l.title, laneW - 28, 19.5, 12.5)} font-weight="700">${escapeXml(l.title)}</text>
          <text x="${lx + laneW / 2}" y="${topY + 52}" text-anchor="middle" fill="${l.accent}" font-family="'Virgil', cursive" ${fitSvgTextAttrs(l.sub, laneW - 28, 13.5, 10.5)}>${escapeXml(l.sub)}</text>

          <!-- Top Activity Node in Lane -->
          ${svgSketchBox({ x: cardX, y: topY + 104, w: cardW, h: 112, rx: 14, hatchId: l.hatchId, accentStroke: l.accent })}
          <rect x="${cardX + 10}" y="${topY + 114}" width="${cardW - 20}" height="92" rx="8" fill="#0B1326" fill-opacity="0.92" />
          <text x="${lx + laneW / 2}" y="${topY + 156}" text-anchor="middle" fill="#FFFFFF" font-family="'Virgil', cursive" ${fitSvgTextAttrs(l.topStep.label, cardW - 32, 18.5, 12)} font-weight="700">${escapeXml(l.topStep.label)}</text>
          <text x="${lx + laneW / 2}" y="${topY + 184}" text-anchor="middle" fill="#CBD5E1" font-family="'Virgil', cursive" ${fitSvgTextAttrs(l.topStep.sub, cardW - 32, 14.5, 10.5)}>${escapeXml(l.topStep.sub)}</text>

          <!-- Bottom Activity Node in Lane -->
          ${svgSketchBox({ x: cardX, y: topY + 314, w: cardW, h: 112, rx: 14, hatchId: l.hatchId, accentStroke: l.accent })}
          <rect x="${cardX + 10}" y="${topY + 324}" width="${cardW - 20}" height="92" rx="8" fill="#0B1326" fill-opacity="0.92" />
          <text x="${lx + laneW / 2}" y="${topY + 366}" text-anchor="middle" fill="#FFFFFF" font-family="'Virgil', cursive" ${fitSvgTextAttrs(l.botStep.label, cardW - 32, 18.5, 12)} font-weight="700">${escapeXml(l.botStep.label)}</text>
          <text x="${lx + laneW / 2}" y="${topY + 394}" text-anchor="middle" fill="${l.accent}" font-family="'Virgil', cursive" ${fitSvgTextAttrs(l.botStep.sub, cardW - 32, 14.5, 10.5)}>${escapeXml(l.botStep.sub)}</text>
        </g>
      `;
		})
		.join("\n");

	const c0 = marginX + laneW * 0.5;
	const c1 = marginX + laneW * 1.5;
	const c2 = marginX + laneW * 2.5;
	const halfCard = (laneW - 36) / 2;

	const crossLaneArrows = [
		svgSketchArrow({ x1: c0 + halfCard, y1: topY + 160, x2: c1 - halfCard, y2: topY + 160, color: "#C5E86C" }),
		svgSketchArrow({ x1: c1 + halfCard, y1: topY + 160, x2: c2 - halfCard, y2: topY + 160, color: "#38BDF8" }),
		svgSketchArrow({ x1: c2, y1: topY + 218, x2: c2, y2: topY + 310, label: "[valid]", color: "#86EFAC" }),
		svgSketchArrow({ x1: c2 - halfCard, y1: topY + 370, x2: c1 + halfCard, y2: topY + 370, color: "#86EFAC" }),
		svgSketchArrow({ x1: c1 - halfCard, y1: topY + 370, x2: c0 + halfCard, y2: topY + 370, color: "#C5E86C" }),
	].join("\n");

	return `
    <svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      ${svgDefs(false)}
      ${lanesSvg}
      ${crossLaneArrows}
    </svg>
  `;
}

/**
 * 9. CONCURRENCY, WATERFALL & LATENCY TIMELINE (`layout: "timeline-gantt"`)
 * Renders a millisecond timing axis with stacked horizontal latency/streaming bars (Blocking vs. Parallel).
 */
export function buildExcalidrawTimelineSvg({
	width = 880,
	height = 540,
	axisLabels = ["0ms", "50ms", "150ms", "300ms", "500ms"],
	tracks = [
		{
			name: "1. Legacy Cold Start",
			sub: "Serial Container Boot",
			startPct: 0.0,
			widthPct: 0.92,
			badge: "480ms BLOCKED",
			hatchId: "hatch-coral",
			accent: "#FCA5A5",
		},
		{
			name: "2. Edge V8 Isolate",
			sub: "Instant TLS + Routing",
			startPct: 0.0,
			widthPct: 0.18,
			badge: "4.2ms COLD START",
			hatchId: "hatch-purple",
			accent: "#C084FC",
		},
		{
			name: "3. Streaming HTML Shell",
			sub: "Astro Server Island",
			startPct: 0.14,
			widthPct: 0.34,
			badge: "TTFB 18ms",
			hatchId: "hatch-sky",
			accent: "#38BDF8",
		},
		{
			name: "4. Parallel D1 + Auth",
			sub: "Promise.all() Read",
			startPct: 0.18,
			widthPct: 0.38,
			badge: "29ms COMPLETE",
			hatchId: "hatch-lime",
			accent: "#86EFAC",
		},
	],
}) {
	const leftColW = 248;
	const chartX = leftColW + 24;
	const chartW = width - chartX - 28;
	const topAxisY = 58;
	const rowStartY = 92;
	const rowH = 104;

	const ticksSvg = axisLabels
		.map((lbl, idx) => {
			const tx = Math.round(chartX + (idx / (axisLabels.length - 1)) * chartW);
			return `
        <g>
          <line x1="${tx}" y1="${topAxisY}" x2="${tx}" y2="${height - 28}" stroke="#334155" stroke-width="1.8" stroke-dasharray="6 6" />
          <rect x="${tx - 34}" y="18" width="68" height="28" rx="7" fill="#0B1326" stroke="#94A3B8" stroke-width="1.5" />
          <text x="${tx}" y="37" text-anchor="middle" fill="#FFFFFF" font-family="'Virgil', cursive" font-size="14.5" font-weight="700">${escapeXml(lbl)}</text>
        </g>
      `;
		})
		.join("\n");

	const tracksSvg = tracks
		.slice(0, 4)
		.map((tr, idx) => {
			const ry = rowStartY + idx * rowH;
			const bx = Math.round(chartX + tr.startPct * chartW);
			const bw = Math.max(128, Math.round(tr.widthPct * chartW));
			return `
        <g>
          <!-- Track Label Box on Left -->
          <rect x="20" y="${ry}" width="${leftColW - 12}" height="82" rx="12" fill="#0B1326" stroke="${tr.accent}" stroke-width="2" />
          <text x="34" y="${ry + 34}" fill="#FFFFFF" font-family="'Virgil', cursive" ${fitSvgTextAttrs(tr.name, leftColW - 38, 17.5, 11.5)} font-weight="700">${escapeXml(tr.name)}</text>
          <text x="34" y="${ry + 60}" fill="#94A3B8" font-family="'Virgil', cursive" ${fitSvgTextAttrs(tr.sub, leftColW - 38, 14, 10.5)}>${escapeXml(tr.sub)}</text>

          <!-- Horizontal Duration Waterfall Bar -->
          ${svgSketchBox({ x: bx, y: ry + 8, w: bw, h: 66, rx: 14, hatchId: tr.hatchId, accentStroke: tr.accent })}
          <rect x="${bx + 14}" y="${ry + 22}" width="${bw - 28}" height="38" rx="8" fill="#050811" fill-opacity="0.88" stroke="${tr.accent}" stroke-width="1.4" />
          <text x="${bx + bw / 2}" y="${ry + 47}" text-anchor="middle" fill="${tr.accent}" font-family="'Virgil', cursive" ${fitSvgTextAttrs(tr.badge, bw - 40, 16.5, 11)} font-weight="700">${escapeXml(tr.badge)}</text>
        </g>
      `;
		})
		.join("\n");

	return `
    <svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      ${svgDefs(false)}
      <line x1="${chartX}" y1="${topAxisY}" x2="${chartX + chartW}" y2="${topAxisY}" stroke="#FFFFFF" stroke-width="2.5" />
      ${ticksSvg}
      ${tracksSvg}
    </svg>
  `;
}

/**
 * 10. HIERARCHICAL AST, DOM, ISLAND & DAG TREE (`layout: "tree-graph"`)
 * Renders a 3-level root -> branch -> leaf tree / DAG with active hydration island highlights.
 */
export function buildExcalidrawTreeGraphSvg({
	width = 880,
	height = 540,
	rootNode = { badge: "ROOT AST · SERVER", label: "BaseLayout.astro", sub: "Zero-JS Static Shell" },
	midNodes = [
		{ badge: "STATIC NODE", label: "Header + SEO", sub: "0 KB Client JS", hatchId: "hatch-purple", accent: "#C084FC" },
		{ badge: "SERVER ISLAND", label: "server:defer", sub: "Edge Personalization", hatchId: "hatch-sky", accent: "#38BDF8" },
		{ badge: "CLIENT ISLAND", label: "client:visible", sub: "Interactive Rig", hatchId: "hatch-lime", accent: "#86EFAC" },
	],
	leafNodes = [
		{ label: "Cached HTML", sub: "CDN Edge Hit", accent: "#C084FC" },
		{ label: "D1 Session", sub: "Streamed Chunk", accent: "#38BDF8" },
		{ label: "AjMascot.astro", sub: "57-Layer SVG", accent: "#86EFAC" },
	],
}) {
	const rootW = 296;
	const rootH = 104;
	const rootX = Math.round((width - rootW) / 2);
	const rootY = 22;

	const colSpan = Math.floor((width - 40) / 3);
	const cardW = colSpan - 24;
	const midY = 198;
	const midH = 114;
	const leafY = 388;
	const leafH = 106;

	const rootSvg = `
    <g>
      ${svgSketchBox({ x: rootX, y: rootY, w: rootW, h: rootH, rx: 16, hatchId: "hatch-gold", accentStroke: "#FACC15" })}
      <rect x="${rootX + 12}" y="${rootY + 12}" width="${rootW - 24}" height="${rootH - 24}" rx="10" fill="#0B1326" fill-opacity="0.92" />
      <text x="${width / 2}" y="${rootY + 36}" text-anchor="middle" fill="#FACC15" font-family="'Virgil', cursive" font-size="13" font-weight="700">${escapeXml(rootNode.badge)}</text>
      <text x="${width / 2}" y="${rootY + 64}" text-anchor="middle" fill="#FFFFFF" font-family="'Virgil', cursive" ${fitSvgTextAttrs(rootNode.label, rootW - 40, 20, 13)} font-weight="700">${escapeXml(rootNode.label)}</text>
      <text x="${width / 2}" y="${rootY + 86}" text-anchor="middle" fill="#FEF08A" font-family="'Virgil', cursive" ${fitSvgTextAttrs(rootNode.sub, rootW - 40, 14.5, 11)}>${escapeXml(rootNode.sub)}</text>
    </g>
  `;

	const branchesSvg = midNodes
		.slice(0, 3)
		.map((m, idx) => {
			const cx = Math.round(20 + idx * colSpan + colSpan / 2);
			const bx = cx - Math.round(cardW / 2);
			const leaf = leafNodes[idx] || { label: "Leaf Node", sub: "Output", accent: m.accent };
			return `
        <g>
          ${svgSketchArrow({ x1: width / 2 + (idx - 1) * 55, y1: rootY + rootH + 4, x2: cx, y2: midY - 6, color: m.accent })}
          ${svgSketchBox({ x: bx, y: midY, w: cardW, h: midH, rx: 14, hatchId: m.hatchId, accentStroke: m.accent })}
          <rect x="${bx + 10}" y="${midY + 10}" width="${cardW - 20}" height="${midH - 20}" rx="8" fill="#0B1326" fill-opacity="0.92" />
          <text x="${cx}" y="${midY + 34}" text-anchor="middle" fill="${m.accent}" font-family="'Virgil', cursive" ${fitSvgTextAttrs(m.badge, cardW - 32, 12.5, 10, 0.62)} font-weight="700">${escapeXml(m.badge)}</text>
          <text x="${cx}" y="${midY + 64}" text-anchor="middle" fill="#FFFFFF" font-family="'Virgil', cursive" ${fitSvgTextAttrs(m.label, cardW - 32, 19, 12)} font-weight="700">${escapeXml(m.label)}</text>
          <text x="${cx}" y="${midY + 90}" text-anchor="middle" fill="#CBD5E1" font-family="'Virgil', cursive" ${fitSvgTextAttrs(m.sub, cardW - 32, 14.5, 10.5)}>${escapeXml(m.sub)}</text>

          ${svgSketchArrow({ x1: cx, y1: midY + midH + 4, x2: cx, y2: leafY - 6, color: "#FFFFFF" })}
          ${svgSketchBox({ x: bx, y: leafY, w: cardW, h: leafH, rx: 14, hatchId: m.hatchId, accentStroke: m.accent })}
          <rect x="${bx + 10}" y="${leafY + 10}" width="${cardW - 20}" height="${leafH - 20}" rx="8" fill="#050811" fill-opacity="0.92" />
          <text x="${cx}" y="${leafY + 48}" text-anchor="middle" fill="#FFFFFF" font-family="'Virgil', cursive" ${fitSvgTextAttrs(leaf.label, cardW - 32, 18.5, 12)} font-weight="700">${escapeXml(leaf.label)}</text>
          <text x="${cx}" y="${leafY + 76}" text-anchor="middle" fill="${m.accent}" font-family="'Virgil', cursive" ${fitSvgTextAttrs(leaf.sub, cardW - 32, 14.5, 10.5)}>${escapeXml(leaf.sub)}</text>
        </g>
      `;
		})
		.join("\n");

	return `
    <svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      ${svgDefs(false)}
      ${rootSvg}
      ${branchesSvg}
    </svg>
  `;
}

/**
 * 11. 2x2 ARCHITECTURAL TRADE-OFF QUADRANT MATRIX (`layout: "quadrant-matrix"`)
 * Renders intersecting X and Y axes with 4 architectural trade-off quadrants and plotted items.
 */
export function buildExcalidrawQuadrantSvg({
	width = 880,
	height = 540,
	xAxisLeft = "LOW DX / COMPLEX",
	xAxisRight = "HIGH DX / ZERO CONFIG",
	yAxisTop = "SUB-5MS EDGE SCALE",
	yAxisBottom = "COLD START LATENCY",
	quadrants = [
		{
			title: "High Scale · Heavy Ops",
			label: "Custom K8s / VPC",
			sub: "Manual YAML Drift",
			hatchId: "hatch-sky",
			accent: "#38BDF8",
		},
		{
			title: "SWEET SPOT · S-TIER",
			label: "Cloudflare Workers + D1",
			sub: "Hono + Better-Auth",
			hatchId: "hatch-lime",
			accent: "#86EFAC",
		},
		{
			title: "Legacy Bottleneck",
			label: "Monolith Containers",
			sub: "500ms Cold Starts",
			hatchId: "hatch-coral",
			accent: "#FCA5A5",
		},
		{
			title: "Fast Prototype · Cliff",
			label: "Managed Per-MAU Auth",
			sub: "Surprise Bill Curve",
			hatchId: "hatch-gold",
			accent: "#FACC15",
		},
	],
}) {
	const cx = Math.round(width / 2);
	const cy = Math.round(height / 2);
	const qw = 340;
	const qh = 178;
	const positions = [
		{ x: cx - qw - 28, y: cy - qh - 24 }, // Top-Left
		{ x: cx + 28, y: cy - qh - 24 }, // Top-Right (Sweet Spot)
		{ x: cx - qw - 28, y: cy + 24 }, // Bottom-Left
		{ x: cx + 28, y: cy + 24 }, // Bottom-Right
	];

	const quadsSvg = quadrants
		.slice(0, 4)
		.map((q, idx) => {
			const pos = positions[idx];
			return `
        <g>
          ${svgSketchBox({ x: pos.x, y: pos.y, w: qw, h: qh, rx: 16, hatchId: q.hatchId, accentStroke: q.accent })}
          <rect x="${pos.x + 12}" y="${pos.y + 12}" width="${qw - 24}" height="${qh - 24}" rx="10" fill="#0B1326" fill-opacity="0.92" />
          <rect x="${pos.x + 22}" y="${pos.y + 20}" width="${qw - 44}" height="26" rx="7" fill="#050811" stroke="${q.accent}" stroke-width="1.4" />
          <text x="${pos.x + qw / 2}" y="${pos.y + 38}" text-anchor="middle" fill="${q.accent}" font-family="'Virgil', cursive" ${fitSvgTextAttrs(q.title, qw - 64, 13.5, 10.5, 0.62)} font-weight="700">${escapeXml(q.title)}</text>
          <text x="${pos.x + qw / 2}" y="${pos.y + 96}" text-anchor="middle" fill="#FFFFFF" font-family="'Virgil', cursive" ${fitSvgTextAttrs(q.label, qw - 44, 21.5, 13)} font-weight="700">${escapeXml(q.label)}</text>
          <text x="${pos.x + qw / 2}" y="${pos.y + 132}" text-anchor="middle" fill="#CBD5E1" font-family="'Virgil', cursive" ${fitSvgTextAttrs(q.sub, qw - 44, 16, 11.5)}>${escapeXml(q.sub)}</text>
        </g>
      `;
		})
		.join("\n");

	return `
    <svg viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
      ${svgDefs(false)}
      ${quadsSvg}
      <!-- X and Y Axes with Double-Stroked Sketchy Lines -->
      <line x1="28" y1="${cy}" x2="${width - 28}" y2="${cy}" stroke="#FFFFFF" stroke-width="3" />
      <line x1="${cx}" y1="36" x2="${cx}" y2="${height - 36}" stroke="#FFFFFF" stroke-width="3" />
      <!-- Axis Pills -->
      <rect x="${cx - 120}" y="8" width="240" height="28" rx="8" fill="#050811" stroke="#C5E86C" stroke-width="1.8" />
      <text x="${cx}" y="27" text-anchor="middle" fill="#C5E86C" font-family="'Virgil', cursive" font-size="14" font-weight="700">▲ ${escapeXml(yAxisTop)}</text>
      <rect x="${cx - 120}" y="${height - 36}" width="240" height="28" rx="8" fill="#050811" stroke="#FCA5A5" stroke-width="1.8" />
      <text x="${cx}" y="${height - 17}" text-anchor="middle" fill="#FCA5A5" font-family="'Virgil', cursive" font-size="14" font-weight="700">▼ ${escapeXml(yAxisBottom)}</text>
    </svg>
  `;
}

/**
 * Generates a double-stroked wobbly document card SVG group with a folded top-right corner
 * and a 45-degree hachure interior box.
 */
function svgDocumentCard({
	x,
	y,
	w,
	h,
	title,
	sub,
	hatchId = "hatch-purple",
	strokeColor = "#FFFFFF",
	accentStroke = "#B4A7D6",
}) {
	const fold = 22;
	const p1 = `M ${x} ${y + 8} Q ${x} ${y} ${x + 8} ${y} L ${x + w - fold} ${y} L ${x + w} ${y + fold} L ${x + w} ${y + h - 8} Q ${x + w} ${y + h} ${x + w - 8} ${y + h} L ${x + 8} ${y + h} Q ${x} ${y + h} ${x} ${y + h - 8} Z`;
	const p2 = `M ${x - 2} ${y + 10} Q ${x + 1} ${y - 2} ${x + 10} ${y + 2} L ${x + w - fold - 1} ${y - 2} L ${x + w + 2} ${y + fold + 1} L ${x + w - 1} ${y + h - 6} Q ${x + w + 2} ${y + h + 2} ${x + w - 10} ${y + h - 1} L ${x + 6} ${y + h + 2} Q ${x - 2} ${y + h - 1} ${x - 2} ${y + h - 10} Z`;
	const foldPath = `M ${x + w - fold} ${y} L ${x + w - fold} ${y + fold} L ${x + w} ${y + fold}`;

	const innerX = x + 14;
	const innerY = y + (sub ? 66 : 48);
	const innerW = w - 28;
	const innerH = Math.max(36, h - (sub ? 80 : 62));

	return `
    <g>
      <path d="${p1}" fill="#090D16" fill-opacity="0.96" stroke="${strokeColor}" stroke-width="2.6" stroke-linejoin="round" />
      <path d="${p2}" fill="none" stroke="${accentStroke}" stroke-width="1.8" stroke-opacity="0.85" stroke-linejoin="round" />
      <path d="${foldPath}" fill="#1E293B" stroke="${strokeColor}" stroke-width="2.4" stroke-linejoin="round" />
      <text x="${x + 14}" y="${y + 32}" fill="#FFFFFF" font-family="'Virgil', cursive" ${fitSvgTextAttrs(title, w - fold - 18, 19, 12)} font-weight="700">${escapeXml(title)}</text>
      ${sub ? `<text x="${x + 14}" y="${y + 54}" fill="#CBD5E1" font-family="'Virgil', cursive" ${fitSvgTextAttrs(sub, w - 28, 15.5, 11)}>${escapeXml(sub)}</text>` : ""}
      <rect x="${innerX}" y="${innerY}" width="${innerW}" height="${innerH}" rx="6" fill="#131B2E" stroke="${accentStroke}" stroke-width="1.8" />
      <rect x="${innerX}" y="${innerY}" width="${innerW}" height="${innerH}" rx="6" fill="url(#${hatchId})" />
    </g>
  `;
}

function svgOutputNode({
	x,
	y,
	w,
	h,
	line1,
	line2,
	hatchId = "hatch-lime",
	strokeColor = "#FFFFFF",
	accentStroke = "#B4A7D6",
}) {
	const maxLineW = w - 44;
	return `
    <g>
      <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="14" fill="#0B1326" stroke="${strokeColor}" stroke-width="2.8" />
      <rect x="${x + 3}" y="${y - 2}" width="${w}" height="${h}" rx="15" fill="url(#${hatchId})" stroke="${accentStroke}" stroke-width="2" />
      <rect x="${x + 12}" y="${y + 12}" width="${w - 24}" height="${h - 24}" rx="8" fill="#131B2E" fill-opacity="0.88" />
      <text x="${x + 22}" y="${y + 42}" fill="#FFFFFF" font-family="'Virgil', cursive" ${fitSvgTextAttrs(line1, maxLineW, 23, 13.5)} font-weight="700">${escapeXml(line1)}</text>
      <text x="${x + 22}" y="${y + 70}" fill="#86EFAC" font-family="'Virgil', cursive" ${fitSvgTextAttrs(line2 || "", maxLineW, 19.5, 12.5)}>${escapeXml(line2 || "")}</text>
    </g>
  `;
}

/**
 * Deterministic Layout Selector from Content / Spec:
 * Automatically chooses across all 12 architectural & UML archetypes:
 * `sequence`, `uml-class`, `state-machine`, `layered-stack`, `pipeline`,
 * `erd`, `c4-context`, `swimlane`, `timeline-gantt`, `tree-graph`, `quadrant-matrix`,
 * or `comparison` so diagrams reflect the topic instead of repeating X/Checkmark!
 */
export function selectDiagramLayoutForTopic(titleOrCaption = "", explicitLayout = "") {
	if (explicitLayout) return explicitLayout;
	const raw =
		typeof titleOrCaption === "object" && titleOrCaption !== null
			? `${titleOrCaption.title || ""} ${titleOrCaption.centerCaption || ""} ${titleOrCaption.rightCaption || ""} ${titleOrCaption.leftCaption || ""}`
			: String(titleOrCaption);
	const t = raw.toLowerCase();
	if (/erd|sql|sqlite|d1|postgres|drizzle|prisma|table|foreign key|relation|migration/.test(t)) {
		return "erd";
	}
	if (/c4|boundary|sandbox|vpc|zero-trust|cors|isolate|perimeter|deployment/.test(t)) {
		return "c4-context";
	}
	if (/swimlane|oauth|better-auth|handoff|checkout|stripe|webhook|role/.test(t)) {
		return "swimlane";
	}
	if (/waterfall|latency|cold start|ttfb|lcp|streaming|suspense|concurrency|gantt|timing/.test(t)) {
		return "timeline-gantt";
	}
	if (/ast|dom|tree|island|hydration|git|dag|monorepo|router/.test(t)) {
		return "tree-graph";
	}
	if (/quadrant|matrix|trade-off|2x2|tier list/.test(t)) {
		return "quadrant-matrix";
	}
	if (/sequence|protocol|rpc|transport|socket|mcp|request|handshake|hyperframes|html-to-video|whisper|caption/.test(t)) {
		return "sequence";
	}
	if (/3d|blender|three|glb|rig|bone|class|schema|interface|type|hierarchy|mesh|armature|turnaround/.test(t)) {
		return "uml-class";
	}
	if (/loop|critic|state|spring|gsap|timeline|viseme|audio|chatterbox|beat|contact|impeccable|librosa/.test(t)) {
		return "state-machine";
	}
	if (/stack|layer|comfy|remotion|architecture|studio|system|edge|cloudflare/.test(t)) {
		return "layered-stack";
	}
	if (/vs\.|versus|anti-pattern|myth|trap/.test(t)) {
		return "comparison";
	}
	return "pipeline";
}

/**
 * Universal Content-Driven Diagram Dispatcher (`buildExcalidraw3StageSvg` keeps backward-compatible
 * export name for callers while dispatching to the right Excalidraw/UML layout!).
 */
export function buildExcalidraw3StageSvg(opts = {}) {
	const {
		width = 880,
		height = 540,
		layout: rawLayout = "",
		leftCaption = "LEGACY",
		badNodes = [
			{ label: "Step 1", sub: "Input" },
			{ label: "Step 2", sub: "Process" },
			{ label: "Step 3", sub: "State" },
		],
		centerNode = { label: "Core Engine", sub: "Runtime" },
		centerCaption = "ARCHITECTURE",
		rightCaption = "PRODUCTION",
		goodNodes = [
			{ label: "Output A", sub: "Verified" },
			{ label: "Output B", sub: "60fps" },
		],
		accentTheme = "purple",
		highlightSide = "both",
	} = opts;

	const seedText = `${rawLayout} ${centerNode?.label || ""} ${rightCaption} ${leftCaption}`;
	const layout = selectDiagramLayoutForTopic(seedText, rawLayout);

	if (layout === "sequence") {
		return buildExcalidrawSequenceSvg({
			width,
			height,
			participants: opts.participants || [
				{ id: "p0", label: badNodes[0]?.label || "Client / Agent", sub: badNodes[0]?.sub || "Caller" },
				{ id: "p1", label: centerNode.label || "Core Engine", sub: centerNode.sub || centerCaption },
				{ id: "p2", label: goodNodes[0]?.label || "Runtime Layer", sub: goodNodes[0]?.sub || rightCaption },
				{ id: "p3", label: goodNodes[1]?.label || "Output / Critic", sub: goodNodes[1]?.sub || "Verified" },
			],
			messages: opts.messages || [
				{ from: 0, to: 1, label: `1. ${badNodes[1]?.label || "invoke"} (${badNodes[1]?.sub || "input"})`, type: "sync" },
				{ from: 1, to: 2, label: `2. ${centerNode.label} -> ${goodNodes[0]?.label || "execute"}`, type: "sync" },
				{ from: 2, to: 3, label: `3. ${goodNodes[0]?.sub || "transform"} -> ${goodNodes[1]?.label || "verify"}`, type: "sync" },
				{ from: 3, to: 1, label: `4. ${goodNodes[1]?.sub || "verified state"}`, type: "return" },
				{ from: 1, to: 0, label: `5. Deterministic ${rightCaption} result`, type: "return" },
			],
			frameLabel: opts.frameLabel ?? `loop [${centerCaption} · ${rightCaption}]`,
		});
	}

	if (layout === "uml-class") {
		const colW = Math.round(width * 0.275);
		return buildExcalidrawUmlClassSvg({
			width,
			height,
			classes: opts.classes || [
				{
					id: "c_core",
					x: Math.round(width * 0.02),
					y: Math.round(height * 0.06),
					w: colW,
					h: Math.round(height * 0.40),
					stereotype: `«${centerCaption}»`,
					name: centerNode.label || "CoreEngine",
					hatchId: "hatch-purple",
					accent: "#C084FC",
					fields: [
						`+ mode: "${centerNode.sub || "deterministic"}"`,
						`+ target: "${rightCaption}"`,
					],
					methods: [
						`+ init(${badNodes[0]?.label || "config"})`,
						`+ execute(t: number): State`,
					],
				},
				{
					id: "c_out1",
					x: Math.round((width - colW) / 2),
					y: Math.round(height * 0.04),
					w: colW,
					h: Math.round(height * 0.40),
					stereotype: "«Component»",
					name: goodNodes[0]?.label || "PrimaryModule",
					hatchId: "hatch-lime",
					accent: "#86EFAC",
					fields: [`+ spec: "${goodNodes[0]?.sub || "active"}"`, `+ input: "${badNodes[1]?.label || "stream"}"`],
					methods: ["+ renderFrame(t: f64)", "+ validateContract(): bool"],
				},
				{
					id: "c_out2",
					x: Math.round((width - colW) / 2),
					y: Math.round(height * 0.53),
					w: colW,
					h: Math.round(height * 0.41),
					stereotype: "«Interface»",
					name: goodNodes[1]?.label || "OutputAdapter",
					hatchId: "hatch-sky",
					accent: "#38BDF8",
					fields: [`+ metric: "${goodNodes[1]?.sub || "60fps"}"`, `+ context: "${badNodes[2]?.label || "node"}"`],
					methods: ["+ syncState(payload)", "+ exportArtifact(): Binary"],
				},
				{
					id: "c_spec",
					x: Math.round(width - colW - width * 0.02),
					y: Math.round(height * 0.28),
					w: colW,
					h: Math.round(height * 0.43),
					stereotype: "«Schema / AST»",
					name: rightCaption || "ProductionSpec",
					hatchId: "hatch-gold",
					accent: "#FACC15",
					fields: [
						`+ ${badNodes[0]?.sub || "strictTypes"}`,
						`+ ${badNodes[1]?.sub || "zeroDrift"}`,
					],
					methods: ["+ verifyDeterminism()", "+ serialize(): Buffer"],
				},
			],
			relations: opts.relations || [
				{ from: "c_core", to: "c_out1", label: "composes", headType: "diamond" },
				{ from: "c_core", to: "c_out2", label: "dispatches", headType: "diamond" },
				{ from: "c_spec", to: "c_out1", label: "implements", headType: "triangle" },
			],
		});
	}

	if (layout === "state-machine") {
		const boxW = Math.round(width * 0.27);
		const boxH = Math.round(height * 0.22);
		const leftX = Math.round(width * 0.06);
		const rightX = Math.round(width * 0.67);
		const topY = Math.round(height * 0.09);
		const botY = Math.round(height * 0.66);
		return buildExcalidrawStateMachineSvg({
			width,
			height,
			centerTitle: centerNode.label || centerCaption,
			states: opts.states || [
				{
					id: "s1",
					x: leftX,
					y: topY,
					w: boxW,
					h: boxH,
					badge: "STATE 01 · INIT",
					label: badNodes[0]?.label || "Ingest State",
					sub: badNodes[0]?.sub || "Load Spec",
					hatchId: "hatch-purple",
					accent: "#C084FC",
				},
				{
					id: "s2",
					x: rightX,
					y: topY,
					w: boxW,
					h: boxH,
					badge: "STATE 02 · COMPUTE",
					label: centerNode.label || "Transform",
					sub: centerNode.sub || centerCaption,
					hatchId: "hatch-sky",
					accent: "#38BDF8",
				},
				{
					id: "s3",
					x: rightX,
					y: botY,
					w: boxW,
					h: boxH,
					badge: "STATE 03 · RENDER",
					label: goodNodes[0]?.label || "Execute Output",
					sub: goodNodes[0]?.sub || rightCaption,
					hatchId: "hatch-lime",
					accent: "#86EFAC",
				},
				{
					id: "s4",
					x: leftX,
					y: botY,
					w: boxW,
					h: boxH,
					badge: "STATE 04 · VERIFY",
					label: goodNodes[1]?.label || "Critic Gate",
					sub: goodNodes[1]?.sub || "Audit Pass",
					hatchId: "hatch-gold",
					accent: "#FACC15",
				},
			],
			transitions: opts.transitions || [
				{ from: 0, to: 1, label: badNodes[1]?.label || "trigger event" },
				{ from: 1, to: 2, label: centerCaption },
				{ from: 2, to: 3, label: rightCaption },
				{ from: 3, to: 0, label: "[feedback loop]" },
			],
		});
	}

	if (layout === "layered-stack") {
		return buildExcalidrawLayeredStackSvg({
			width,
			height,
			layers: opts.layers || [
				{
					badge: `LAYER 1 · ${leftCaption}`,
					title: `${badNodes[0]?.label || "Input Layer"} (${badNodes[0]?.sub || "Client"})`,
					nodes: [
						badNodes[0]?.label || "Source A",
						badNodes[1]?.label || "Source B",
						badNodes[2]?.label || "Source C",
					],
					hatchId: "hatch-purple",
					accent: "#C084FC",
				},
				{
					badge: `LAYER 2 · ${centerCaption}`,
					title: `${centerNode.label} (${centerNode.sub || "Core Engine"})`,
					nodes: [
						centerNode.label,
						centerNode.sub || "Deterministic Router",
						rightCaption,
					],
					hatchId: "hatch-sky",
					accent: "#38BDF8",
				},
				{
					badge: `LAYER 3 · ${rightCaption}`,
					title: `Verified Production Outputs (${goodNodes[0]?.sub || "60fps"})`,
					nodes: [
						goodNodes[0]?.label || "Output 1",
						goodNodes[1]?.label || "Output 2",
						goodNodes[1]?.sub || "Ship Ready",
					],
					hatchId: "hatch-lime",
					accent: "#86EFAC",
				},
			],
		});
	}

	if (layout === "pipeline") {
		return buildExcalidrawPipelineSvg({
			width,
			height,
			steps: opts.steps || [
				{ badge: "01 · INPUT", label: badNodes[0]?.label || "Source", sub: badNodes[0]?.sub || "" },
				{ badge: "02 · CORE", label: centerNode.label, sub: centerNode.sub || "" },
				{ badge: "03 · STAGE", label: goodNodes[0]?.label || "Transform", sub: goodNodes[0]?.sub || "" },
				{ badge: "04 · SHIP", label: goodNodes[1]?.label || "Output", sub: goodNodes[1]?.sub || "" },
			],
			storeLabel: centerCaption,
			storeSub: rightCaption,
		});
	}

	if (layout === "erd") {
		return buildExcalidrawErdSvg({
			width,
			height,
			tables: opts.tables,
			relations: opts.relations,
		});
	}

	if (layout === "c4-context") {
		return buildExcalidrawC4ContextSvg({
			width,
			height,
			zones: opts.zones,
		});
	}

	if (layout === "swimlane") {
		return buildExcalidrawSwimlaneSvg({
			width,
			height,
			lanes: opts.lanes,
		});
	}

	if (layout === "timeline-gantt") {
		return buildExcalidrawTimelineSvg({
			width,
			height,
			axisLabels: opts.axisLabels,
			tracks: opts.tracks,
		});
	}

	if (layout === "tree-graph") {
		return buildExcalidrawTreeGraphSvg({
			width,
			height,
			rootNode: opts.rootNode,
			midNodes: opts.midNodes,
			leafNodes: opts.leafNodes,
		});
	}

	if (layout === "quadrant-matrix") {
		return buildExcalidrawQuadrantSvg({
			width,
			height,
			xAxisLeft: opts.xAxisLeft,
			xAxisRight: opts.xAxisRight,
			yAxisTop: opts.yAxisTop,
			yAxisBottom: opts.yAxisBottom,
			quadrants: opts.quadrants,
		});
	}

	// Default / Explicit `comparison` mode (Anti-Pattern Coral X vs. Green Checkmark)
	const isOrange = accentTheme === "orange";
	const borderAccent = isOrange ? "#FF5500" : "#B4A7D6";
	const checkColor = isOrange ? "#FF5500" : "#86EFAC";
	const checkGlow = isOrange ? "#FF5500" : "#C5E86C";
	const leftOp = highlightSide === "right" ? "0.62" : "1.0";
	const rightOp = highlightSide === "left" ? "0.68" : "1.0";

	const b0 = badNodes[0] || { label: "Legacy Step 1", sub: "" };
	const b1 = badNodes[1] || { label: "Legacy Step 2", sub: "" };
	const b2 = badNodes[2] || { label: "Legacy Step 3", sub: "" };
	const g0 = goodNodes[0] || { label: "Edge Target 1", sub: "" };
	const g1 = goodNodes[1] || { label: "Edge Target 2", sub: "" };

	return `
  <svg viewBox="0 0 880 540" width="${width}" height="${height}" xmlns="http://www.w3.org/2000/svg">
    ${svgDefs(isOrange)}
    <g opacity="${leftOp}">
      <rect x="18" y="18" width="296" height="442" rx="18" fill="#090D16" fill-opacity="0.55" stroke="${borderAccent}" stroke-width="3" />
      <rect x="21" y="15" width="296" height="442" rx="20" fill="none" stroke="#FFFFFF" stroke-width="1.6" stroke-opacity="0.7" />
      ${svgDocumentCard({ x: 38, y: 38, w: 162, h: 158, title: b0.label, sub: b0.sub, hatchId: "hatch-purple", accentStroke: borderAccent })}
      ${svgDocumentCard({ x: 128, y: 128, w: 166, h: 162, title: b1.label, sub: b1.sub, hatchId: "hatch-purple", accentStroke: borderAccent })}
      ${svgDocumentCard({ x: 38, y: 268, w: 162, h: 164, title: b2.label, sub: b2.sub, hatchId: "hatch-purple", accentStroke: borderAccent })}
      <g>
        <path d="M 96 175 L 204 312 M 102 172 L 210 309" stroke="#FCA5A5" stroke-width="14" stroke-linecap="round" />
        <path d="M 204 175 L 96 312 M 210 178 L 102 315" stroke="#EF4444" stroke-width="14" stroke-linecap="round" />
        <path d="M 96 175 L 204 312 M 204 175 L 96 312" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-opacity="0.8" />
      </g>
      <path d="M 68 512 Q 46 498 62 466" fill="none" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round" />
      <path d="M 52 476 L 63 464 L 70 479" fill="none" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" />
      <text x="82" y="520" fill="#FFFFFF" font-family="'Virgil', cursive" font-size="27" font-weight="700" letter-spacing="1">${escapeXml(leftCaption)}</text>
    </g>
    <g>
      <path d="M 326 248 L 398 248 M 328 251 L 396 246" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round" />
      <path d="M 380 236 L 401 248 L 380 260" fill="none" stroke="#FFFFFF" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" />
    </g>
    <g>
      ${svgDocumentCard({ x: 412, y: 150, w: 168, h: 196, title: centerNode.label, sub: centerNode.sub, hatchId: "hatch-purple", accentStroke: borderAccent })}
      <path d="M 484 510 Q 456 468 474 396" fill="none" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round" />
      <path d="M 462 410 L 475 394 L 484 412" fill="none" stroke="#FFFFFF" stroke-width="2.8" stroke-linecap="round" stroke-linejoin="round" />
      <text x="496" y="520" fill="#FFFFFF" font-family="'Virgil', cursive" font-size="26" font-weight="700">${escapeXml(centerCaption)}</text>
    </g>
    <g opacity="${rightOp}">
      <path d="M 592 222 L 642 180" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" />
      <path d="M 624 180 L 644 178 L 636 196" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
      <path d="M 592 276 L 642 324" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" />
      <path d="M 636 306 L 644 326 L 624 322" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" />
      <g filter="url(#glow-check)">
        <path d="M 564 90 L 598 134 L 686 24" fill="none" stroke="${checkColor}" stroke-width="16" stroke-linecap="round" stroke-linejoin="round" />
        <path d="M 568 86 L 601 130 L 690 20" fill="none" stroke="${checkGlow}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round" />
      </g>
      <text x="668" y="96" fill="#FFFFFF" font-family="'Virgil', cursive" font-size="27" font-weight="700">${escapeXml(rightCaption)}</text>
      <path d="M 730 108 L 714 140" fill="none" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" />
      <path d="M 710 126 L 713 142 L 726 134" fill="none" stroke="#FFFFFF" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" />
      ${svgOutputNode({ x: 652, y: 152, w: 214, h: 102, line1: g0.label, line2: g0.sub, hatchId: "hatch-lime", accentStroke: borderAccent })}
      ${svgOutputNode({ x: 652, y: 282, w: 214, h: 102, line1: g1.label, line2: g1.sub, hatchId: "hatch-lime", accentStroke: borderAccent })}
    </g>
  </svg>`;
}

/**
 * Builds the 1376x768 (16:9) Excalidraw 3-Zone YouTube Thumbnail HTML
 * supporting any content-driven diagram archetype (`sequence`, `uml-class`, `state-machine`,
 * `layered-stack`, `pipeline`, or `comparison`) on the left two-thirds + photorealistic Alex Patterson on the right.
 */
export function buildExcalidrawThumbnailHtml(opts = {}) {
	const {
		headlineWhite = "MCP",
		headlineAccent = "Transport",
		poseIndex = 0,
		presenterSide = "right",
		accentTheme = "purple",
		showCodingCatBadgeOnShirt = true,
	} = opts;

	const isOrange = accentTheme === "orange";
	const activePoseUris = isOrange ? POSE_URIS : CLEAN_POSE_URIS;
	const poseUri = activePoseUris[poseIndex % activePoseUris.length];
	const THEME_HEX_MAP = {
		purple: "#C5E86C",
		orange: "#FF5500",
		cyan: "#38BDF8",
		emerald: "#86EFAC",
		gold: "#FACC15",
	};
	const titleAccentHex = THEME_HEX_MAP[accentTheme] || "#C5E86C";
	const totalHeadlineChars = `${headlineWhite} ${headlineAccent}`.length;
	const headlineFontSize =
		totalHeadlineChars > 24 ? 64 : totalHeadlineChars > 19 ? 76 : 88;

	const isLeft = presenterSide === "left";
	const diagramWidth = isLeft ? 836 : 880;
	const diagramSvg = buildExcalidraw3StageSvg({
		...opts,
		width: diagramWidth,
		height: 540,
		highlightSide: "both",
	});

	const headlinePosStyle = isLeft
		? "top:24px;left:498px;right:36px;"
		: "top:24px;left:46px;right:360px;";
	const diagramPosStyle = isLeft
		? "top:172px;left:506px;width:842px;height:550px;"
		: "top:172px;left:32px;width:884px;height:550px;";
	const presenterPosStyle = isLeft
		? "bottom:0;left:-14px;width:546px;height:738px;"
		: "bottom:0;right:-10px;width:592px;height:738px;";
	const badgePosStyle = isLeft
		? "bottom:24px;left:24px;"
		: "bottom:24px;right:24px;";

	return `<!DOCTYPE html>
<html>
<head>
<meta charset="utf-8" />
<style>
  @font-face {
    font-family: 'Virgil';
    src: url("data:font/woff2;base64,${VIRGIL_B64}") format("woff2");
    font-weight: normal;
    font-style: normal;
  }
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1376px;
    height: 768px;
    overflow: hidden;
    background-color: #000000;
    background-image:
      linear-gradient(to right, #1F1F1F 1px, transparent 1px),
      linear-gradient(to bottom, #1F1F1F 1px, transparent 1px);
    background-size: 32px 32px;
    font-family: 'Inter', 'Segoe UI', system-ui, -apple-system, sans-serif;
    color: #FFFFFF;
    position: relative;
  }
</style>
</head>
<body>
  <div style="position:absolute;${headlinePosStyle}z-index:10;display:flex;align-items:baseline;gap:20px;white-space:nowrap;">
    <span style="font-size:${headlineFontSize}px;font-weight:900;letter-spacing:-2px;color:#FFFFFF;text-shadow:0 6px 24px rgba(0,0,0,0.9);">
      ${escapeXml(headlineWhite)}
    </span>
    <span style="font-size:${headlineFontSize}px;font-weight:900;letter-spacing:-2px;color:${titleAccentHex};text-shadow:0 6px 24px rgba(0,0,0,0.9);">
      ${escapeXml(headlineAccent)}
    </span>
  </div>

  <div style="position:absolute;${diagramPosStyle}z-index:5;">
    ${diagramSvg}
  </div>

  <!-- Unclipped Transparent-Alpha Studio Cutout of Alex Patterson Overlaid on Top (z-index: 20) -->
  <div style="position:absolute;${presenterPosStyle}z-index:20;pointer-events:none;display:flex;align-items:flex-end;justify-content:center;">
    <img src="${poseUri}" style="width:100%;height:100%;object-fit:contain;object-position:bottom center;filter:drop-shadow(0 12px 28px rgba(0,0,0,0.88));" />
  </div>
  ${
		showCodingCatBadgeOnShirt
			? `<div style="position:absolute;${badgePosStyle}z-index:25;display:flex;align-items:center;gap:10px;background:rgba(11,19,38,0.95);border:2.5px solid #C5E86C;border-radius:999px;padding:6px 20px 6px 10px;font-family:'Virgil',cursive;font-size:22px;color:#C5E86C;box-shadow:0 6px 18px rgba(0,0,0,0.88);">
          <img src="${AJ_LOGO_URI}" style="width:34px;height:34px;object-fit:contain;display:block;" alt="AJ Logo" />
          <span>codingcat.dev</span>
        </div>`
			: ""
	}
</body>
</html>`;
}
