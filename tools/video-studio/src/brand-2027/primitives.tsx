import React from "react";
import { AbsoluteFill, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { BRAND_2027, FONT_STACK } from "./theme";

export const ChalkboardDotBg: React.FC<{ children: React.ReactNode }> = ({ children }) => {
	return (
		<AbsoluteFill
			style={{
				backgroundColor: BRAND_2027.CHALK_PAPER,
				backgroundImage: `radial-gradient(${BRAND_2027.DOT_LAVENDER} 1.6px, transparent 1.6px)`,
				backgroundSize: "26px 26px",
				fontFamily: FONT_STACK.SANS,
				color: BRAND_2027.PLUM_INK,
				overflow: "hidden",
			}}
		>
			{children}
		</AbsoluteFill>
	);
};

export const AcousticFoamBg: React.FC = () => {
	return (
		<AbsoluteFill style={{ overflow: "hidden", backgroundColor: BRAND_2027.WARM_PLUM_DARK }}>
			<Img
				src={staticFile("brand/acoustic-foam-wall-ref.jpg")}
				style={{ width: "100%", height: "100%", objectFit: "cover" }}
			/>
		</AbsoluteFill>
	);
};

export const AjBrandPill: React.FC<{ scale?: number }> = ({ scale = 1 }) => {
	return (
		<div
			style={{
				display: "inline-flex",
				alignItems: "center",
				gap: 14 * scale,
				backgroundColor: BRAND_2027.PURE_WHITE,
				border: `3px solid ${BRAND_2027.PLUM_INK}`,
				borderRadius: 999,
				padding: `${8 * scale}px ${22 * scale}px ${8 * scale}px ${10 * scale}px`,
				boxShadow: `4px 5px 0px ${BRAND_2027.PLUM_INK}`,
			}}
		>
			<div
				style={{
					width: 52 * scale,
					height: 52 * scale,
					borderRadius: "50%",
					backgroundColor: BRAND_2027.PURE_WHITE,
					border: `2.5px solid ${BRAND_2027.PLUM_INK}`,
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
					overflow: "hidden",
				}}
			>
				<Img
					src={staticFile("brand/AJHeadphones.png")}
					style={{ width: "86%", height: "86%", objectFit: "contain" }}
				/>
			</div>
			<span
				style={{
					fontFamily: FONT_STACK.DISPLAY,
					fontWeight: 900,
					fontSize: 28 * scale,
					letterSpacing: "-0.02em",
					color: BRAND_2027.PLUM_INK,
				}}
			>
				CodingCat<span style={{ color: BRAND_2027.ROYAL_PURPLE }}>.dev</span>
			</span>
		</div>
	);
};

export const WashiTapeTag: React.FC<{
	label: string;
	delay?: number;
	rotateDeg?: number;
	tone?: "mint" | "lavender";
}> = ({ label, delay = 0, rotateDeg = -1.5, tone = "mint" }) => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();
	const progress = spring({ frame: frame - delay, fps, config: { damping: 14, stiffness: 180 } });
	const bg = tone === "mint" ? "rgba(134, 239, 172, 0.58)" : "rgba(221, 214, 254, 0.72)";
	const ink = tone === "mint" ? BRAND_2027.MINT_INK : BRAND_2027.PLUM_INK;

	return (
		<div
			style={{
				display: "inline-flex",
				alignItems: "center",
				padding: "8px 18px",
				backgroundColor: bg,
				color: ink,
				borderRadius: 6,
				fontFamily: FONT_STACK.MONO,
				fontWeight: 800,
				fontSize: 20,
				letterSpacing: "0.04em",
				transform: `rotate(${rotateDeg}deg) scale(${interpolate(progress, [0, 1], [0.75, 1])})`,
				opacity: interpolate(progress, [0, 0.4, 1], [0, 1, 1]),
				clipPath: "polygon(2% 0%, 98% 2%, 100% 25%, 97% 50%, 100% 78%, 98% 100%, 2% 98%, 0% 72%, 2% 45%, 0% 18%)",
			}}
		>
			{label}
		</div>
	);
};

export const RubberStampSlam: React.FC<{
	text: string;
	delay?: number;
	tone?: "mint" | "coral";
	rotateDeg?: number;
}> = ({ text, delay = 30, tone = "mint", rotateDeg = -6 }) => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();
	const slam = spring({ frame: frame - delay, fps, config: { damping: 11, stiffness: 220, mass: 0.7 } });
	const scale = interpolate(slam, [0, 1], [2.2, 1]);
	const opacity = interpolate(frame - delay, [0, 5], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
	const isMint = tone === "mint";

	return (
		<div
			style={{
				display: "inline-flex",
				alignItems: "center",
				justifyContent: "center",
				padding: "10px 22px",
				border: `4px solid ${isMint ? BRAND_2027.MINT_INK : BRAND_2027.CORAL_INK}`,
				outline: `2px dashed ${isMint ? BRAND_2027.MINT_INK : BRAND_2027.CORAL_INK}`,
				outlineOffset: -8,
				borderRadius: 10,
				backgroundColor: isMint ? BRAND_2027.MINT_STAMP_BG : BRAND_2027.CORAL_STAMP_BG,
				color: isMint ? BRAND_2027.MINT_INK : BRAND_2027.CORAL_INK,
				fontFamily: FONT_STACK.MONO,
				fontWeight: 900,
				fontSize: 28,
				letterSpacing: "0.08em",
				textTransform: "uppercase",
				opacity,
				transform: `rotate(${rotateDeg}deg) scale(${scale})`,
				boxShadow: `4px 5px 0px ${BRAND_2027.PLUM_INK}`,
			}}
		>
			{text}
		</div>
	);
};

export const InkLoopAccent: React.FC<{
	width: number;
	height: number;
	delay?: number;
	color?: string;
}> = ({ width, height, delay = 15, color = BRAND_2027.ROYAL_PURPLE }) => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();
	const draw = spring({ frame: frame - delay, fps, config: { damping: 18, stiffness: 110 } });
	const dashLen = (width + height) * 2.2;

	return (
		<svg
			width={width}
			height={height}
			viewBox={`0 0 ${width} ${height}`}
			style={{ overflow: "visible", pointerEvents: "none" }}
		>
			<rect
				x={4}
				y={4}
				width={width - 8}
				height={height - 8}
				rx={height / 2}
				fill="none"
				stroke={color}
				strokeWidth={6}
				strokeLinecap="round"
				strokeDasharray={dashLen}
				strokeDashoffset={interpolate(draw, [0, 1], [dashLen, 0])}
			/>
		</svg>
	);
};

export const TornPaperSeam: React.FC<{ orientation?: "horizontal" | "vertical" }> = ({ orientation = "horizontal" }) => {
	if (orientation === "vertical") {
		return (
			<svg viewBox="0 0 36 1000" preserveAspectRatio="none" style={{ width: 32, height: "100%", display: "block" }}>
				<path
					d="M0,0 L26,0 L12,48 L29,96 L15,152 L28,205 L10,260 L27,315 L14,370 L30,430 L12,488 L26,545 L14,605 L29,662 L11,720 L27,780 L13,840 L28,900 L15,955 L26,1000 L0,1000 Z"
					fill={BRAND_2027.PURE_WHITE}
				/>
				<path
					d="M0,0 L18,0 L6,48 L21,96 L9,152 L20,205 L4,260 L19,315 L7,370 L22,430 L5,488 L19,545 L7,605 L21,662 L5,720 L19,780 L6,840 L20,900 L8,955 L19,1000 L0,1000 Z"
					fill={BRAND_2027.CHALK_PAPER}
				/>
			</svg>
		);
	}
	return (
		<svg viewBox="0 0 1000 44" preserveAspectRatio="none" style={{ width: "100%", height: 40, display: "block" }}>
			<path
				d="M0,4 L45,18 L92,5 L145,22 L202,7 L258,24 L315,6 L372,21 L428,4 L486,23 L542,8 L598,25 L655,7 L712,22 L768,5 L825,24 L882,8 L940,21 L1000,6 L1000,44 L0,44 Z"
				fill={BRAND_2027.PURE_WHITE}
			/>
			<path
				d="M0,12 L45,26 L92,13 L145,30 L202,15 L258,32 L315,14 L372,29 L428,12 L486,31 L542,16 L598,33 L655,15 L712,30 L768,13 L825,32 L882,16 L940,29 L1000,14 L1000,44 L0,44 Z"
				fill={BRAND_2027.WARM_PLUM_DARK}
			/>
		</svg>
	);
};
