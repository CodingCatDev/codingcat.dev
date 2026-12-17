import React from "react";
import {
	AbsoluteFill,
	interpolate,
	spring,
	useCurrentFrame,
	useVideoConfig,
} from "remotion";

const WORKERS = [
	{ name: "@parser", lane: "src/lib/bookmarks-parser.ts", wt: "wt/parser", color: "#38BDF8" },
	{ name: "@api-route", lane: "src/pages/api/bookmarks.ts", wt: "wt/api-route", color: "#C084FC" },
	{ name: "@api-tests", lane: "tests/api/bookmarks.test.ts", wt: "wt/api-tests", color: "#86EFAC" },
];

export const SwarmArchitectureScene: React.FC = () => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();

	const titleSpring = spring({ frame, fps, config: { damping: 14 } });
	const coordSpring = spring({ frame: frame - 20, fps, config: { damping: 14 } });
	const verifierSpring = spring({ frame: frame - 170, fps, config: { damping: 14 } });
	const glowPulse = interpolate(Math.sin(frame / 15), [-1, 1], [0.55, 1]);

	return (
		<AbsoluteFill
			style={{
				backgroundColor: "#140E1C",
				backgroundImage:
					"linear-gradient(rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.04) 1px, transparent 1px)",
				backgroundSize: "40px 40px",
				fontFamily: "Inter, system-ui, sans-serif",
				color: "#F8FAFC",
				padding: 72,
				justifyContent: "space-between",
			}}
		>
			{/* Ambient Neon Prism Glow */}
			<div
				style={{
					position: "absolute",
					top: -120,
					left: "30%",
					width: 800,
					height: 460,
					borderRadius: "50%",
					background:
						"radial-gradient(circle, rgba(56,189,248,0.28) 0%, rgba(192,132,252,0.22) 45%, rgba(250,204,21,0.08) 75%, transparent 100%)",
					filter: "blur(60px)",
					opacity: glowPulse,
				}}
			/>

			{/* Header */}
			<div
				style={{
					display: "flex",
					justifyContent: "space-between",
					alignItems: "center",
					transform: `translateY(${interpolate(titleSpring, [0, 1], [-24, 0])}px)`,
					opacity: titleSpring,
				}}
			>
				<div>
					<div
						style={{
							fontFamily: "JetBrains Mono, monospace",
							fontSize: 22,
							color: "#38BDF8",
							letterSpacing: 2,
							textTransform: "uppercase",
							marginBottom: 8,
						}}
					>
						ANTIGRAVITY /SWARM PROTOCOL
					</div>
					<div style={{ fontSize: 58, fontWeight: 900, letterSpacing: -1 }}>
						Gemini 4 Neon{" "}
						<span
							style={{
								background: "linear-gradient(90deg, #38BDF8, #C084FC, #86EFAC)",
								WebkitBackgroundClip: "text",
								WebkitTextFillColor: "transparent",
							}}
						>
							Multi-Agent Topology
						</span>
					</div>
				</div>
				<div
					style={{
						padding: "12px 24px",
						borderRadius: 999,
						border: "2px solid rgba(192,132,252,0.5)",
						background: "rgba(19,27,46,0.9)",
						fontFamily: "JetBrains Mono, monospace",
						fontSize: 22,
						fontWeight: 700,
					}}
				>
					codingcat.dev
				</div>
			</div>

			{/* Coordinator Box */}
			<div
				style={{
					alignSelf: "center",
					width: 780,
					padding: "28px 36px",
					borderRadius: 24,
					border: "3px solid #38BDF8",
					background: "rgba(19,27,46,0.95)",
					boxShadow: "0 0 40px rgba(56,189,248,0.28)",
					transform: `scale(${interpolate(coordSpring, [0, 1], [0.9, 1])})`,
					opacity: coordSpring,
					textAlign: "center",
				}}
			>
				<div
					style={{
						fontFamily: "JetBrains Mono, monospace",
						fontSize: 20,
						color: "#38BDF8",
						marginBottom: 6,
					}}
				>
					COORDINATOR · GEMINI 4 NEON (THINKING: HIGH)
				</div>
				<div style={{ fontSize: 32, fontWeight: 800 }}>
					Never edits code. Splits feature into 3 isolated lanes.
				</div>
			</div>

			{/* 3 Parallel Hydrogen Workers */}
			<div style={{ display: "flex", gap: 36, justifyContent: "center" }}>
				{WORKERS.map((worker, idx) => {
					const wSpring = spring({
						frame: frame - (65 + idx * 20),
						fps,
						config: { damping: 14 },
					});
					return (
						<div
							key={worker.name}
							style={{
								flex: 1,
								padding: 28,
								borderRadius: 22,
								border: `2px solid ${worker.color}`,
								background: "rgba(19,27,46,0.9)",
								boxShadow: `0 0 28px ${worker.color}33`,
								transform: `translateY(${interpolate(wSpring, [0, 1], [40, 0])}px)`,
								opacity: wSpring,
							}}
						>
							<div
								style={{
									display: "flex",
									justifyContent: "space-between",
									alignItems: "center",
									marginBottom: 12,
								}}
							>
								<span
									style={{
										fontFamily: "JetBrains Mono, monospace",
										fontSize: 28,
										fontWeight: 800,
										color: worker.color,
									}}
								>
									{worker.name}
								</span>
								<span
									style={{
										fontFamily: "JetBrains Mono, monospace",
										fontSize: 16,
										padding: "4px 12px",
										borderRadius: 999,
										background: "rgba(124,58,237,0.25)",
										color: "#E9D5FF",
									}}
								>
									Hydrogen
								</span>
							</div>
							<div
								style={{
									fontFamily: "JetBrains Mono, monospace",
									fontSize: 20,
									color: "#CBD5E1",
									marginBottom: 10,
								}}
							>
								{worker.lane}
							</div>
							<div
								style={{
									fontFamily: "JetBrains Mono, monospace",
									fontSize: 18,
									color: "#86EFAC",
								}}
							>
								git worktree: {worker.wt}
							</div>
						</div>
					);
				})}
			</div>

			{/* Verifier Box */}
			<div
				style={{
					alignSelf: "center",
					width: 920,
					padding: "24px 36px",
					borderRadius: 24,
					border: "3px solid #86EFAC",
					background: "rgba(11,34,32,0.92)",
					boxShadow: "0 0 40px rgba(134,239,172,0.25)",
					transform: `translateY(${interpolate(verifierSpring, [0, 1], [32, 0])}px)`,
					opacity: verifierSpring,
					display: "flex",
					justifyContent: "space-between",
					alignItems: "center",
				}}
			>
				<div>
					<div
						style={{
							fontFamily: "JetBrains Mono, monospace",
							fontSize: 20,
							color: "#86EFAC",
							marginBottom: 4,
						}}
					>
						@VERIFIER · SEPARATE MODEL (GEMINI 4 CARBON)
					</div>
					<div style={{ fontSize: 28, fontWeight: 800 }}>
						Reads real diffs, reruns Vitest, rejects bad claims back to author
					</div>
				</div>
				<div
					style={{
						fontSize: 44,
						fontWeight: 900,
						color: "#86EFAC",
					}}
				>
					✓ PASS
				</div>
			</div>
		</AbsoluteFill>
	);
};
