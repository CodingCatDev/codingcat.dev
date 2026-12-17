---
name: codingcat-podcast-editor
description: CodingCat.dev Podcast Story Producer & Retention Editor: Alex's 9 Edit Rules, Torn-Paper Rip Intro + paper-rip SFX, 30-45% Mid-Roll stingers, 4K Layered-Kit Diagrams, 10/10 Critic, Resolve .drp & 1080p MP4.
---

# CodingCat.dev Podcast Story Producer & Retention Editor

Turns raw multi-track StreamYard recordings into tight, guest-first YouTube Podcast Episodes in DaVinci Resolve Studio and RTX 5090 NVENC MP4s under our **Warm Chalkboard + Warm Plum-Charcoal (`#1D1528`) + Layered Non-Yellow Kit** brand.

## Non-Negotiable Editorial Laws

1. **Never Ship Raw Heuristic Edits**: Every Episode MUST pass full-transcript Story Editing (`out/editorial-cut-sheet.json`) and score **10/10** on `ccpod audit-edit`.
2. **Edit Like Alex (`alex_aggressive`)**: Apply all **9 Alex Edit Rules** in [`references/story-editing-playbook.md`](./references/story-editing-playbook.md) across both halves equally (`~25%` to `40%` retention tightening via non-destructive Resolve ripple cuts).
3. **Zero Yellow Torn-Paper Rip Intro, Mid-Roll & Outro (`codingcat-brand-studio`)**:
   - **Intro (`3.2s`)**: Per-episode Torn Chalkboard Title Card (using Soft Lavender + Mint badges, zero yellow) ripping vertically open down the center with physical **paper-rip SFX** over **crisp generated alternating purple/charcoal acoustic foam** (`acoustic-foam-wall-ref.jpg`) directly into the live show.
   - **Mid-Roll (`30%` to `45%`)**: 1 story-timed slot at a clean topic shift wrapped in `1.5s` Torn-Paper Stingers (`raw/sponsor-midroll.mp4` -> `raw/alex-midroll.mp4` -> evergreen, or `[MIDROLL SLOT]` marker + DAI timestamp).
   - **Outro (`12s`)**: Approved Torn-Paper End-Screen with crisp foam flanks, white AJ medallion, Mint & Soft Lavender pills.
4. **Tight `15` to `20s` Cold Open**: Complete spoken sentences snapped to `transcript.words` before the Torn-Paper Intro (`--cold-open` default).
5. **2D Motion Graphics, Real Voice & Layered-Kit Covers**: 3 transcript-grounded 4K Layered-Kit Diagrams (`V4`) or Remotion `brand-2027` motion clips, single closed-mouth `-40 lbs` cover via `codingcat-brand-studio`, real voice only (zero AI TTS), zero em-dashes, canonical pillars, and Markdown table in `sanity_show_notes_md`.

## 4-Stage Pipeline (`ccpod`)

| Stage | Command | Output | Hard Gate |
| :--- | :--- | :--- | :--- |
| **1. Ingest** | `ccpod prepare <ep>` | `out/transcript.json`, screen crops/zooms | Exact XML offsets verified |
| **2. Story Edit** | Read 100% transcript | `out/editorial-cut-sheet.json` | 9 Alex Rules + `30-45%` midroll |
| **3. Critic** | `ccpod apply-plan` + `audit-edit` | Ripple FCPXMLs, Diagrams, DAI time | **10/10 PASS** |
| **4. Build** | `ccpod resolve-build` + `render` | `.drp`, `1080p MP4`, `3` Shorts | `offline_clips: 0`, zero yellow |
