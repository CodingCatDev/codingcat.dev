import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AjBrandPill, ChalkboardDotBg, RubberStampSlam, WashiTapeTag } from "../primitives";
import { BRAND_2027, FONT_STACK } from "../theme";

const BARS = [
	{
		label: "Docker Container",
		msText: "1,420ms",
		widthPct: 92,
		bg: BRAND_2027.WARM_CORAL,
		ink: BRAND_2027.CORAL_INK,
		delay: 16,
		winner: false,
	},
	{
		label: "Serverless Function",
		msText: "410ms",
		widthPct: 48,
		bg: BRAND_2027.SOFT_LAVENDER,
		ink: BRAND_2027.PLUM_INK,
		delay: 32,
		winner: false,
	},
	{
		label: "Cloudflare Workers",
		msText: "3ms",
		widthPct: 14,
		bg: BRAND_2027.ROYAL_PURPLE,
		ink: BRAND_2027.PURE_WHITE,
		delay: 48,
		winner: true,
	},
];

export const BenchmarkBarRace: React.FC = () => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();

	return (
		<ChalkboardDotBg>
			{/* Header Row */}
			<div
				style={{
					position: "absolute",
					top: 64,
					left: 88,
					right: 88,
					display: "flex",
					alignItems: "center",
					justifyContent: "space-between",
				}}
			>
				<AjBrandPill />
				<WashiTapeTag label="COLD-START BENCHMARK" delay={6} tone="mint" />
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
					Cold-Start Latency (Lower Wins)
				</h1>
			</div>

			{/* Torn-Paper Benchmark Bars */}
			<div
				style={{
					position: "absolute",
					top: 345,
					left: 88,
					right: 88,
					display: "flex",
					flexDirection: "column",
					gap: 38,
				}}
			>
				{BARS.map((bar) => {
					const grow = spring({ frame: frame - bar.delay, fps, config: { damping: 15, stiffness: 120 } });
					const currentPct = interpolate(grow, [0, 1], [4, bar.widthPct]);

					return (
						<div
							key={bar.label}
							style={{
								backgroundColor: BRAND_2027.PURE_WHITE,
								border: `4px solid ${BRAND_2027.PLUM_INK}`,
								borderRadius: 24,
								padding: "24px 32px",
								boxShadow: `7px 9px 0px ${bar.winner ? BRAND_2027.ROYAL_PURPLE : BRAND_2027.PLUM_INK}`,
							}}
						>
							<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
								<span
									style={{
										fontFamily: FONT_STACK.DISPLAY,
										fontWeight: 900,
										fontSize: 34,
										color: BRAND_2027.PLUM_INK,
									}}
								>
									{bar.label}
								</span>
								<div style={{ display: "flex", alignItems: "center", gap: 20 }}>
									{bar.winner ? <RubberStampSlam text="WINNER" delay={78} tone="mint" rotateDeg={-5} /> : null}
									<span
										style={{
											fontFamily: FONT_STACK.MONO,
											fontWeight: 900,
											fontSize: 34,
											color: bar.winner ? BRAND_2027.ROYAL_PURPLE : BRAND_2027.PLUM_INK,
										}}
									>
										{bar.msText}
									</span>
								</div>
							</div>

							<div
								style={{
									width: "100%",
									height: 44,
									backgroundColor: "#F5F3FB",
									border: `3px solid ${BRAND_2027.PLUM_INK}`,
									borderRadius: 14,
									overflow: "hidden",
								}}
							>
								<div
									style={{
										width: `${currentPct}%`,
										height: "100%",
										backgroundColor: bar.bg,
										borderRight: `3px solid ${BRAND_2027.PLUM_INK}`,
									}}
								/>
							</div>
						</div>
					);
				})}
			</div>
		</ChalkboardDotBg>
	);
};
