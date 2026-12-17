import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

const ROWS = [
	{ seat: "Planner (Neon · high)", tokens: "8k in / 4k out", cost: 0.084, max: 0.18, color: "#38BDF8" },
	{ seat: "8x Workers (Hydrogen · low/med)", tokens: "48k in / 12k out", cost: 0.162, max: 0.18, color: "#C084FC" },
	{ seat: "Merger (Neon · high)", tokens: "20k in / 5k out", cost: 0.135, max: 0.18, color: "#60A5FA" },
	{ seat: "Verifier (Neon · high)", tokens: "15k in / 3k out", cost: 0.090, max: 0.18, color: "#86EFAC" },
];

export const SwarmCostBreakdownScene: React.FC = () => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();
	const totalSpring = spring({ frame: frame - 150, fps, config: { damping: 14 } });

	return (
		<AbsoluteFill
			style={{
				backgroundColor: "#140E1C",
				backgroundImage:
					"linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)",
				backgroundSize: "40px 40px",
				fontFamily: "Inter, system-ui, sans-serif",
				color: "#F8FAFC",
				padding: 80,
				justifyContent: "space-between",
			}}
		>
			<div>
				<div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 22, color: "#86EFAC", letterSpacing: 2 }}>
					PRODUCTION TOKEN ECONOMICS
				</div>
				<div style={{ fontSize: 58, fontWeight: 900, marginTop: 8 }}>
					What One 8-Worker Checked Swarm Run Costs
				</div>
			</div>

			<div style={{ display: "flex", flexDirection: "column", gap: 32 }}>
				{ROWS.map((row, idx) => {
					const s = spring({ frame: frame - (20 + idx * 25), fps, config: { damping: 15 } });
					const pct = interpolate(s, [0, 1], [0, (row.cost / row.max) * 100]);
					return (
						<div key={row.seat} style={{ display: "flex", flexDirection: "column", gap: 10 }}>
							<div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
								<span style={{ fontSize: 28, fontWeight: 800 }}>{row.seat}</span>
								<span style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 24, color: "#94A3B8" }}>
									{row.tokens} ·{" "}
									<strong style={{ color: row.color }}>${row.cost.toFixed(3)}</strong>
								</span>
							</div>
							<div style={{ height: 28, borderRadius: 999, background: "rgba(255,255,255,0.08)", overflow: "hidden" }}>
								<div
									style={{
										width: `${pct}%`,
										height: "100%",
										borderRadius: 999,
										background: row.color,
										boxShadow: `0 0 20px ${row.color}`,
									}}
								/>
							</div>
						</div>
					);
				})}
			</div>

			<div
				style={{
					display: "flex",
					justifyContent: "space-between",
					alignItems: "center",
					padding: "28px 40px",
					borderRadius: 24,
					border: "2px solid #86EFAC",
					background: "rgba(11,34,32,0.92)",
					opacity: totalSpring,
					transform: `translateY(${interpolate(totalSpring, [0, 1], [24, 0])}px)`,
				}}
			>
				<div>
					<div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 20, color: "#86EFAC" }}>
						TIP: CACHE SHARED PREFIXES AT $0.15 / 1M (95% DISCOUNT)
					</div>
					<div style={{ fontSize: 32, fontWeight: 800, marginTop: 4 }}>
						Total for 1 Full Checked Run (Before Caching)
					</div>
				</div>
				<div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 64, fontWeight: 900, color: "#86EFAC" }}>
					$0.471
				</div>
			</div>
		</AbsoluteFill>
	);
};
