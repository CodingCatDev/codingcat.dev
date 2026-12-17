# Dual-Theme Visual Diagram Archetypes & Prompt Specs (`diagram-archetypes.md`)

Use these **12 engineering topologies** strictly for **in-article technical diagrams**, **embedded course slides**, and **Remotion / DaVinci Resolve animated B-roll** (`V4` overlays). Never generate `#000000` graph paper diagrams or UML grids for YouTube thumbnails or social share covers.

---

## 1. Non-Negotiable Diagram Rules

1. **Public UI Naming Law**: Always label these **Diagrams**, **Visual Diagrams**, or **Architecture Diagrams** in UI badges, headings, and captions (never write `"Excalidraw"` in user-facing copy).
2. **Render Deterministic SVG / Remotion First**: On `codingcat.dev`, Remotion (`tools/video-studio/src/brand-2027/`), or DaVinci Resolve (`ccpod/diagrams.py`), render crisp vector boxes/text (`Virgil` + `JetBrains Mono` / `Plus Jakarta Sans`) with dynamic padding and Layered Kit non-yellow emphasis (Mint Washi-Tape, Soft Lavender, Royal Purple, Warm Coral).
3. **Markdown Table Companion**: Follow every diagram in Blog Posts or Show Notes with a structured Markdown comparison/summary table (zero em-dashes).

---

## 2. Content-Driven Topology Selector (12 Archetypes)

| Archetype ID | Diagram Type | When to Use It | Key Structural Primitives |
| :--- | :--- | :--- | :--- |
| **`sequence`** | **UML Sequence Diagram** | Auth flows, OAuth 2.1 MCP tool calls, `window.seek(t)` loops, webhooks, SSR streaming | 3 to 4 top participant boxes, vertical dashed lifelines, activation bars, numbered solid request arrows (`->`), dashed return arrows (`-->`), and a `loop` / `alt` fragment frame |
| **`uml-class`** | **UML Class & Schema Hierarchy** | TypeScript interfaces, Sanity schemas, 3D rig hierarchies, ORM models | 3 to 4 3-compartment UML Class boxes (`«stereotype» Name` / `+ fields` / `+ methods()`) connected by open diamonds (`◇`) or hollow triangles (`▷`) |
| **`state-machine`** | **UML State Machine & Loop** | Agentic critic loops, retry/backoff machines, UI lifecycles | Initial bullseye dot (`●`), 4 rounded state boxes (`STATE 01`..`04`), central decision diamond (`◇`), and curved transitions with `[guard]` labels |
| **`layered-stack`** | **Layered System Stack** | Full-stack architectures, Cloudflare Edge + D1 + Workers tiers, framework comparisons | 3 wide horizontal tier bands (`LAYER 1`..`LAYER 3`) containing 3 inner component pills labeled with pastel Mint Washi-Tape strips (`Client` / `V8 Isolate` / `Edge Cache`) |
| **`pipeline`** | **Multi-Stage Dataflow Pipeline** | Compilers, ETL workflows, CI/CD pipelines, Sanity Media Library asset chains | 4 left-to-right stage boxes (`01`..`04`), a 3D cylinder store node, and a decision diamond (`◇`) with `[PASS]` arrow |
| **`erd`** | **Crow's Foot Entity-Relationship (ERD)** | Cloudflare D1 / SQLite schemas, Sanity references, auth user/session tables | 4 table boxes with `PK` (Royal Purple), `FK` (Sky), and `UK` (Mint) key badges, connected by Crow's Foot cardinality lines (`\|\|--o{`) |
| **`c4-context`** | **C4 Container & Trust Boundaries** | Browser Sandbox vs. Edge Isolate vs. Durable Storage Plane, mTLS/OAuth perimeters | 3 dashed trust-boundary containers wrapping internal service nodes and database cylinders, connected by labeled RPC/mTLS arrows |
| **`swimlane`** | **UML Activity Swimlane** | Cross-actor handoffs (`Browser` / `Edge Worker` / `Sanity`), OAuth login, webhooks | 3 parallel swimlane columns with headers and step cards flowing across dividers (`1 -> 2 -> 3 -> 4`) |
| **`timeline-gantt`** | **Latency & Concurrency Waterfall** | Chrome Built-in AI (`0ms`) vs. Cloud API (`480ms`), V8 Isolate cold starts, `Promise.all` | Millisecond time axis (`0ms..500ms`) with vertical ticks and stacked horizontal bars comparing stalls (Coral `#FCA5A5`) vs. fast edge runs (Royal Purple `#7C3AED` / Mint `#86EFAC`) |
| **`tree-graph`** | **AST, DOM & Server Island Tree** | Astro 7 Server Islands (`server:defer`), React trees, Git DAGs, monorepo routes | Hierarchical root -> branch -> leaf tree with color-coded island/branch badges |
| **`quadrant-matrix`** | **2x2 Architectural Trade-Off** | Plotting 4 architectural choices across 2 axes (`DX / Simplicity` vs. `Edge Latency`) | Intersecting X and Y axes with 4 quadrant cards (`Top-Right = SWEET SPOT`) |
| **`comparison`** | **Anti-Pattern (`✗`) vs. Recommended (`✓`)** | Strictly when contrasting a concrete anti-pattern against a modern pattern (cap at 15% max) | Left anti-pattern boundary with Coral (`#FCA5A5`) `X` -> Center transform -> Right recommended pattern with Mint (`#86EFAC`) `✓` |

---

## 3. Dual-Theme Surface Tokens

| Surface Mode | Canvas Background | Grid / Border Strokes | Box Fills (Layered Non-Yellow Kit) | When to Use |
| :--- | :--- | :--- | :--- | :--- |
| **Warm Chalkboard Paper (Light)** | `#FAF9FC` with faint `#D8B4FE` `20px` dot grid | Double-stroked `#2A1155` & `#7C3AED` sketch lines | Pastel `#EDE9FE` (Lavender), `#BAE6FD` (Sky), `#FEE2E2` (Coral), `#DCFCE7` / Mint Washi `#86EFAC` | Primary site diagrams, Remotion scenes, and 4K Podcast `V4` B-roll |
| **Warm Plum-Charcoal (Dark)** | `#1D1528` with subtle `#281E36` surface & `rgba(216,180,254,0.12)` dots | Double-stroked `#F5F3FF` & `#C084FC` chalk strokes | Deep `rgba(59,7,100,0.65)`, `rgba(8,47,73,0.8)`, `rgba(6,78,59,0.72)`, `rgba(127,29,29,0.45)` | Dark Mode article embeds and dark footer sections |

## 4. Standalone Diagram Prompt Compiler (Zero Yellow, Zero Human Cutouts)

```text
Flat 2D hand-drawn architectural [ARCHETYPE_NAME] diagram (16:9 aspect ratio) in CodingCat.dev [Warm Chalkboard Light (#FAF9FC background with #2A1155 ink strokes) OR Warm Plum-Charcoal Dark (#1D1528 background with crisp #F5F3FF and #C084FC chalk strokes)] aesthetic.
1. Every container, UML compartment, cylinder store, and decision diamond uses double-stroked sketchy marker borders and subtle pastel Mint Washi-Tape / Soft Lavender / Coral accents (strictly ZERO yellow).
2. Include 3 to 5 clear nodes max, concise labels (2 to 4 words each) fitting cleanly inside borders, plus JetBrains Mono badges.
3. Topology layout: [DESCRIBE EXACT NODES, LIFELINES, LANES, OR ARROWS].
4. Zero human faces inside the diagram. Zero visible hex codes. Small official AJHeadphones.png white medallion bottom-right (no paw emojis, zero macOS dots).
```
