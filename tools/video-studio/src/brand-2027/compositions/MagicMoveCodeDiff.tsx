import React from "react";
import { interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";
import { AjBrandPill, ChalkboardDotBg, RubberStampSlam, WashiTapeTag } from "../primitives";
import { BRAND_2027, FONT_STACK } from "../theme";

export const MagicMoveCodeDiff: React.FC = () => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();

	const cardIn = spring({ frame: frame - 8, fps, config: { damping: 14, stiffness: 150 } });
	const wipe = spring({ frame: frame - 42, fps, config: { damping: 16, stiffness: 130 } });
	const bracketIn = spring({ frame: frame - 66, fps, config: { damping: 14, stiffness: 160 } });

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
				<WashiTapeTag label="CLOUDFLARE WORKERS · EDGE CACHE" delay={6} tone="mint" />
			</div>

			{/* Editorial Title */}
			<div style={{ position: "absolute", top: 185, left: 88, right: 88 }}>
				<h1
					style={{
						margin: 0,
						fontFamily: FONT_STACK.DISPLAY,
						fontWeight: 900,
						fontSize: 68,
						color: BRAND_2027.PLUM_INK,
					}}
				>
					Zero-Cold-Start Edge Caching
				</h1>
				<div style={{ marginTop: 18 }}>
					<WashiTapeTag label="Sub-millisecond cache lookup before upstream fetch" delay={20} tone="mint" />
				</div>
			</div>

			{/* Dot-Free File-Tabbed Code Frame + Margin Bracket Annotation */}
			<div
				style={{
					position: "absolute",
					top: 390,
					left: 88,
					right: 88,
					display: "flex",
					alignItems: "center",
					gap: 48,
					transform: `translateY(${interpolate(cardIn, [0, 1], [60, 0])}px)`,
					opacity: interpolate(cardIn, [0, 0.3, 1], [0, 1, 1]),
				}}
			>
				{/* Code Card (Strictly ZERO macOS dots!) */}
				<div style={{ flex: 1 }}>
					<div
						style={{
							display: "inline-block",
							backgroundColor: BRAND_2027.WARM_PLUM_DARK,
							color: BRAND_2027.MINT_WASHI,
							fontFamily: FONT_STACK.MONO,
							fontWeight: 800,
							fontSize: 24,
							padding: "12px 28px",
							borderRadius: "16px 16px 0 0",
							border: `3.5px solid ${BRAND_2027.PLUM_INK}`,
							borderBottom: "none",
						}}
					>
						edge-cache.ts
					</div>

					<div
						style={{
							backgroundColor: BRAND_2027.PURE_WHITE,
							border: `4px solid ${BRAND_2027.PLUM_INK}`,
							borderRadius: "0 24px 24px 24px",
							boxShadow: `10px 12px 0px ${BRAND_2027.ROYAL_PURPLE}`,
							padding: "36px 0",
							fontFamily: FONT_STACK.MONO,
							fontSize: 32,
							lineHeight: 1.75,
						}}
					>
						<div style={{ padding: "8px 42px", color: BRAND_2027.PLUM_MUTED, opacity: 0.72 }}>
							{"  "}const cache = caches.default;
						</div>

						{/* Highlighted Mint Washi Diff Line */}
						<div
							style={{
								position: "relative",
								padding: "10px 42px",
								backgroundColor: `rgba(134, 239, 172, ${interpolate(wipe, [0, 1], [0, 0.42])})`,
								borderLeft: `10px solid ${BRAND_2027.MINT_INK}`,
								color: BRAND_2027.PLUM_INK,
								fontWeight: 800,
							}}
						>
							<span style={{ color: BRAND_2027.MINT_INK, fontWeight: 900, marginRight: 16 }}>+</span>
							return (await cache.match(req)) ?? fetch(req);
						</div>

						<div style={{ padding: "8px 42px", color: BRAND_2027.PLUM_MUTED, opacity: 0.72 }}>
							{"  "}// served directly from edge PoP
						</div>
					</div>
				</div>

				{/* Right Margin Bracket & Stamp */}
				<div
					style={{
						width: 390,
						borderLeft: `6px solid ${BRAND_2027.ROYAL_PURPLE}`,
						paddingLeft: 28,
						display: "flex",
						flexDirection: "column",
						gap: 20,
						opacity: interpolate(bracketIn, [0, 1], [0, 1]),
						transform: `translateX(${interpolate(bracketIn, [0, 1], [32, 0])}px)`,
					}}
				>
					<RubberStampSlam text="4MS HIT" delay={72} tone="mint" rotateDeg={-4} />
					<p
						style={{
							margin: 0,
							fontFamily: FONT_STACK.DISPLAY,
							fontWeight: 900,
							fontSize: 34,
							lineHeight: 1.25,
							color: BRAND_2027.ROYAL_PURPLE,
						}}
					>
						Zero container wakeup, zero database roundtrip.
					</p>
				</div>
			</div>
		</ChalkboardDotBg>
	);
};
