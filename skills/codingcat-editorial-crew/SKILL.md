---
name: codingcat-editorial-crew
description: Orchestrates the 5-role CodingCat.dev agent crew (Brand Studio, Growth Marketing, Podcast Editor, Site Engineer, Voice Critic) around Alex's Weekly Command Ritual.
---

# CodingCat.dev 5-Role Orchestrated Crew Skill

Coordinates continuous background work across CodingCat.dev while protecting Alex Patterson's voice and keeping every public publish, cover swap, and UI ship gated behind Alex's approval.

## 1. The 5-Role Specialist Roster (6 Canonical Skills)

| Role | Primary Skill(s) | Core Ownership | Hard Gate (Alex Required) |
| :--- | :--- | :--- | :--- |
| **1. Brand Studio** | `codingcat-brand-studio` | `-40 lbs` single-portrait covers (`1920x1080` w/ `1200x630` safe crop), crisp foam Torn-Paper, Layered Non-Yellow Kit, dual-theme Diagrams, 15-Point Brand Critic QA | Approves cover winners & UI mocks |
| **2. Growth Marketing** | `codingcat-growth-marketing` | Plushcap + daily.dev + YouTube telemetry, bullish Google/Cloudflare briefs, Postiz drafts, title/CTR hypotheses | Approves campaigns & Postiz blasts |
| **3. Podcast Producer** | `codingcat-podcast-editor` | Full-transcript story editing (9 Alex Edit Rules), `ccpod` Torn-Paper Rip Intro + Paper-Rip SFX + story-timed Mid-Roll + Mint captions, Remotion `brand-2027` 2D motion B-roll, Resolve `.drp` & `1080p MP4` | Reviews Resolve timeline / MP4 before YT publish |
| **4. Site & MCP Engineer** | `codingcat-design-system` + `AGENTS.md` | Astro 7 + Tailwind v4 + Sanity v6 + `/mcp` OAuth authoring (`author:draft`), Playwright & OG cover audits | Reviews & merges PRs to `main` |
| **5. Editorial Voice Critic** | `alex-voice-and-copy` | Pre-queue linting (zero em-dashes, tables, canonical pillars, zero `"Purrfect"`/`"Excalidraw"`, zero yellow highlighters) | Rejects drafts failing quality bar |

## 2. Parallel Execution & Handoff Protocol

1. **Fan Out Specialist Work**: Run Roles 1 to 4 via `invoke_subagent` or `run_workflow`, routing every deliverable through **Role 5 (`alex-voice-and-copy`)** + **15-Point Brand Critic** before queuing for Alex.
2. **Real Voice Only on YouTube**: Never generate or publish synthetic TTS voiceover factories; pair Remotion `brand-2027` 2D motion clips strictly with real-camera Alex narration.
3. **Human-in-the-Loop Gate**: Never publish live Sanity docs, merge PRs, upload `public` YouTube videos, or fire social posts automatically. Land everything cleanly in [`references/weekly-command-ritual.md`](./references/weekly-command-ritual.md).
