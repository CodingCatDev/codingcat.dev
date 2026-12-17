import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AjBrandPill, ChalkboardDotBg, InkLoopAccent, RubberStampSlam, WashiTapeTag } from "../primitives";
import { BRAND_2027, FONT_STACK } from "../theme";

const STAGES = [
	{
		year: "2014",
		title: "Heavy Containers",
		metric: "1,400ms+ cold boot",
		bg: BRAND_2027.CORAL_STAMP_BG,
		accent: BRAND_2027.CORAL_INK,
		yOffset: 230,
	},
	{
		year: "2018",
		title: "Serverless Lambdas",
		metric: "410ms micro-VM spinup",
		bg: BRAND_2027.SOFT_LAVENDER,
		accent: BRAND_2027.PLUM_INK,
		yOffset: 120,
	},
	{
		year: "2026",
		title: "Cloudflare V8 Isolates",
		metric: "3ms memory context",
		bg: BRAND_2027.MINT_STAMP_BG,
		accent: BRAND_2027.MINT_INK,
		yOffset: 10,
	},
];

export const PaperEvolutionTimeline: React.FC = () => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();

	return (
		<ChalkboardDotBg>
			{/* Header Strip */}
			<div
				style={{
					position: "absolute",
					top: 68,
					left: 88,
					right: 88,
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
				}}
			>
				<AjBrandPill />
				<WashiTapeTag label="STEPPED ARCHITECTURE TIMELINE" delay={6} tone="mint" />
			</div>

			{/* Headline */}
			<div style={{ position: "absolute", top: 185, left: 88, right: 88 }}>
				<h1
					style={{
						margin: 0,
						fontFamily: FONT_STACK.DISPLAY,
						fontWeight: 900,
						fontSize: 72,
						letterSpacing: "-0.025em",
						color: BRAND_2027.PLUM_INK,
					}}
				>
					Why Edge Compute Beat Cold Starts
				</h1>
			</div>

			{/* Stepped Paper Timeline Track */}
			<div
				style={{
					position: "absolute",
					top: 340,
					left: 88,
					right: 88,
					height: 580,
					display: "grid",
					gridTemplateColumns: "repeat(3, 1fr)",
					gap: 44,
					alignItems: "start",
				}}
			>
				{STAGES.map((stage, idx) => {
					const enter = spring({
						frame: frame - (16 + idx * 24),
						fps,
						config: { damping: 14, stiffness: 150 },
					});
					const slideY = interpolate(enter, [0, 1], [110, 0]);
					const opacity = interpolate(enter, [0, 0.35, 1], [0, 1, 1]);
					const isWinner = idx === 2;

					return (
						<div
							key={stage.year}
							style={{
								position: "relative",
								marginTop: stage.yOffset,
								backgroundColor: BRAND_2027.PURE_WHITE,
								border: `4px solid ${BRAND_2027.PLUM_INK}`,
								borderRadius: 28,
								padding: "36px 32px",
								boxShadow: `9px 11px 0px ${isWinner ? BRAND_2027.ROYAL_PURPLE : BRAND_2027.PLUM_INK}`,
								transform: `translateY(${slideY}px)`,
								opacity,
							}}
						>
							<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
								<span
									style={{
										fontFamily: FONT_STACK.MONO,
										fontWeight: 900,
										fontSize: 28,
										padding: "6px 18px",
										borderRadius: 12,
										backgroundColor: stage.bg,
										color: stage.accent,
										border: `2.5px solid ${BRAND_2027.PLUM_INK}`,
									}}
								>
									{stage.year}
								</span>
								{isWinner ? (
									<RubberStampSlam text="SUB-5MS" delay={86} tone="mint" rotateDeg={5} />
								) : null}
							</div>

							<h2
								style={{
									margin: "28px 0 12px",
									fontFamily: FONT_STACK.DISPLAY,
									fontWeight: 900,
									fontSize: 42,
									lineHeight: 1.1,
									color: BRAND_2027.PLUM_INK,
								}}
							>
								{stage.title}
							</h2>

							<div style={{ position: "relative", display: "inline-block", marginTop: 8 }}>
								<p
									style={{
										margin: 0,
										fontFamily: FONT_STACK.MONO,
										fontWeight: 700,
										fontSize: 24,
										color: stage.accent,
									}}
								>
									{stage.metric}
								</p>
								{isWinner ? (
									<div style={{ position: "absolute", top: -14, left: -18 }}>
										<InkLoopAccent width={295} height={58} delay={78} />
									</div>
								) : null}
							</div>
						</div>
					);
				})}
			</div>
		</ChalkboardDotBg>
	);
};
