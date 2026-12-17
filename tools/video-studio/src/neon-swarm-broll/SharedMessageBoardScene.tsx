import React from "react";
import { AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig } from "remotion";

const MESSAGES = [
	{ id: "#1", tag: "BRIEF", route: "@coordinator -> @parser", text: "Build BookmarkSchema + URL normalizer in wt/parser.", color: "#38BDF8", start: 15 },
	{ id: "#2", tag: "BRIEF", route: "@coordinator -> @api-route", text: "Wire GET/POST /api/bookmarks with Cloudflare D1 in wt/api-route.", color: "#38BDF8", start: 45 },
	{ id: "#6", tag: "DONE", route: "@api-tests -> @verifier", text: "3 integration tests added in wt/api-tests. Claiming green.", color: "#C084FC", start: 85 },
	{ id: "#7", tag: "REJECT", route: "@verifier -> @api-tests", text: "FAIL: duplicate-slug test expects 200, route returns 409 Conflict.", color: "#FCA5A5", start: 135 },
	{ id: "#8", tag: "DONE", route: "@api-tests -> @verifier", text: "Patched assertion to 409 + DUPLICATE_BOOKMARK. Vitest 3/3 pass.", color: "#C084FC", start: 185 },
	{ id: "#9", tag: "PASS", route: "@verifier -> @coordinator", text: "Verified all 3 worktrees + astro check + vitest. Ready to merge.", color: "#86EFAC", start: 230 },
];

export const SharedMessageBoardScene: React.FC = () => {
	const frame = useCurrentFrame();
	const { fps } = useVideoConfig();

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
			}}
		>
			<div style={{ marginBottom: 36, display: "flex", justifyContent: "space-between", alignItems: "flex-end" }}>
				<div>
					<div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 22, color: "#C084FC", letterSpacing: 2 }}>
						APPEND-ONLY SHARED MESSAGE BOARD
					</div>
					<div style={{ fontSize: 54, fontWeight: 900, marginTop: 6 }}>
						Targeted Retries Without Waking Idle Workers
					</div>
				</div>
				<div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 22, color: "#86EFAC" }}>
					Waiting agents = 0 tokens
				</div>
			</div>

			<div style={{ display: "flex", flexDirection: "column", gap: 20 }}>
				{MESSAGES.map((m) => {
					const s = spring({ frame: frame - m.start, fps, config: { damping: 15 } });
					if (frame < m.start) return null;
					return (
						<div
							key={m.id}
							style={{
								display: "flex",
								alignItems: "center",
								gap: 24,
								padding: "22px 30px",
								borderRadius: 20,
								border: `2px solid ${m.color}`,
								background: "rgba(19,27,46,0.95)",
								boxShadow: `0 0 24px ${m.color}28`,
								transform: `translateX(${interpolate(s, [0, 1], [-50, 0])}px)`,
								opacity: s,
							}}
						>
							<div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 26, fontWeight: 800, color: "#94A3B8", width: 56 }}>
								{m.id}
							</div>
							<div
								style={{
									fontFamily: "JetBrains Mono, monospace",
									fontSize: 18,
									fontWeight: 800,
									padding: "6px 16px",
									borderRadius: 10,
									background: `${m.color}26`,
									color: m.color,
									width: 110,
									textAlign: "center",
								}}
							>
								{m.tag}
							</div>
							<div style={{ fontFamily: "JetBrains Mono, monospace", fontSize: 22, fontWeight: 700, color: "#E2E8F0", width: 390 }}>
								{m.route}
							</div>
							<div style={{ fontSize: 24, color: "#F8FAFC", flex: 1 }}>{m.text}</div>
						</div>
					);
				})}
			</div>
		</AbsoluteFill>
	);
};
