import React from "react";
import { AbsoluteFill, Audio, Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import { AjBrandPill, ChalkboardDotBg, RubberStampSlam, TornPaperSeam, WashiTapeTag } from "../primitives";
import { BRAND_2027, FONT_STACK } from "../theme";

export interface CleoShortIsometricStackProps {
	headline?: string;
	audioSrc?: string;
}

const STACK_LAYERS = [
	{ name: "Client", tag: "0ms Chrome Prompt", fill: BRAND_2027.PURE_WHITE, ink: BRAND_2027.PLUM_INK, tagTone: "mint" as const },
	{ name: "V8 Isolate", tag: "< 5ms Boot", fill: BRAND_2027.ROYAL_PURPLE, ink: BRAND_2027.PURE_WHITE, tagTone: "lavender" as const },
	{ name: "Edge Cache", tag: "Global KV Hit", fill: BRAND_2027.MINT_STAMP_BG, ink: BRAND_2027.MINT_INK, tagTone: "mint" as const },
];

export const CleoShortIsometricStack: React.FC<CleoShortIsometricStackProps> = ({
	headline = "HOW V8 ISOLATES KILL COLD STARTS",
	audioSrc,
}) => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();

	// Vertical torn-paper wipe down into crisp alternating purple/charcoal acoustic foam studio slot
	const revealFoam = spring({ frame: frame - 108, fps, config: { damping: 16, stiffness: 110 } });
	const bottomFoldTop = interpolate(revealFoam, [0, 1], [1920, 1210]);

	return (
		<ChalkboardDotBg>
			{audioSrc ? <Audio src={audioSrc} /> : null}

			{/* Top Header Safe Zone (Zero Yellow) */}
			<div
				style={{
					position: "absolute",
					top: 86,
					left: 64,
					right: 64,
					display: "flex",
					flexDirection: "column",
					gap: 24,
				}}
			>
				<div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
					<AjBrandPill scale={1.05} />
					<RubberStampSlam text="REAL VOICE" delay={14} tone="mint" rotateDeg={4} />
				</div>

				<h1
					style={{
						margin: 0,
						fontFamily: FONT_STACK.DISPLAY,
						fontWeight: 900,
						fontSize: 64,
						lineHeight: 1.05,
						letterSpacing: "-0.025em",
						color: BRAND_2027.PLUM_INK,
					}}
				>
					{headline}
				</h1>
			</div>

			{/* Animated 3-Layer Isometric Architecture Stack */}
			<div
				style={{
					position: "absolute",
					top: 430,
					left: 88,
					right: 88,
					height: 680,
					display: "flex",
					flexDirection: "column",
					alignItems: "center",
					justifyContent: "center",
				}}
			>
				{STACK_LAYERS.map((layer, idx) => {
					const enter = spring({
						frame: frame - (16 + idx * 18),
						fps,
						config: { damping: 13, stiffness: 150 },
					});
					const lift = interpolate(enter, [0, 1], [140, 0]);
					const opacity = interpolate(enter, [0, 0.35, 1], [0, 1, 1]);
					const yOffset = idx * 195;

					return (
						<div
							key={layer.name}
							style={{
								position: "absolute",
								top: yOffset,
								width: "100%",
								display: "flex",
								alignItems: "center",
								justifyContent: "space-between",
								gap: 24,
								transform: `translateY(${lift}px)`,
								opacity,
							}}
						>
							{/* Isometric Rhombus Tile SVG */}
							<div style={{ width: 500, height: 185, position: "relative" }}>
								<svg viewBox="0 0 500 185" style={{ width: "100%", height: "100%", overflow: "visible" }}>
									<polygon
										points="250,24 470,96 250,168 30,96"
										fill={BRAND_2027.PLUM_INK}
										transform="translate(8, 12)"
									/>
									<polygon
										points="250,16 470,88 250,160 30,88"
										fill={layer.fill}
										stroke={BRAND_2027.PLUM_INK}
										strokeWidth={5}
										strokeLinejoin="round"
									/>
									<text
										x={250}
										y={97}
										textAnchor="middle"
										fill={layer.ink}
										style={{
											fontFamily: FONT_STACK.DISPLAY,
											fontWeight: 900,
											fontSize: 34,
										}}
									>
										{layer.name}
									</text>
								</svg>
							</div>

							{/* Pastel Mint/Lavender Washi-Tape Tag */}
							<div style={{ flexShrink: 0 }}>
								<WashiTapeTag label={layer.tag} delay={22 + idx * 18} tone={layer.tagTone} />
							</div>
						</div>
					);
				})}
			</div>

			{/* Jagged Torn-Paper Reveal Into Crisp Studio Acoustic Foam Real-Camera Slot */}
			<div
				style={{
					position: "absolute",
					left: 0,
					right: 0,
					top: bottomFoldTop,
					bottom: 0,
					backgroundColor: BRAND_2027.WARM_PLUM_DARK,
				}}
			>
				<div style={{ position: "absolute", top: -34, left: 0, right: 0 }}>
					<TornPaperSeam orientation="horizontal" />
				</div>
				<AbsoluteFill style={{ overflow: "hidden" }}>
					<Img
						src={staticFile("brand/acoustic-foam-wall-ref.jpg")}
						style={{ width: "100%", height: "100%", objectFit: "cover", opacity: 0.94 }}
					/>
					<div
						style={{
							position: "absolute",
							inset: 0,
							background: "linear-gradient(180deg, rgba(29,21,40,0.18) 0%, rgba(29,21,40,0.72) 100%)",
							display: "flex",
							flexDirection: "column",
							alignItems: "center",
							justifyContent: "center",
							padding: "48px 64px",
							gap: 18,
						}}
					>
						<span
							style={{
								fontFamily: FONT_STACK.MONO,
								fontWeight: 800,
								fontSize: 22,
								letterSpacing: "0.08em",
								textTransform: "uppercase",
								color: BRAND_2027.MINT_WASHI,
								border: `2px solid ${BRAND_2027.MINT_WASHI}`,
								backgroundColor: "rgba(6, 78, 59, 0.72)",
								borderRadius: 999,
								padding: "8px 20px",
							}}
						>
							REAL-CAMERA PRESENTER TRACK SLOT
						</span>
						<p
							style={{
								margin: 0,
								fontFamily: FONT_STACK.DISPLAY,
								fontWeight: 900,
								fontSize: 40,
								color: BRAND_2027.PURE_WHITE,
								textAlign: "center",
							}}
						>
							Composite live A-cam cut + real voice here
						</p>
					</div>
				</AbsoluteFill>
			</div>
		</ChalkboardDotBg>
	);
};
