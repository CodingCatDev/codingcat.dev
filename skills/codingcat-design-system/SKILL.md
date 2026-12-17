---
name: codingcat-design-system
description: CodingCat.dev 10-module UI design system, W3C tokens, Tailwind v4 theme, typography, Warm Chalkboard & Warm Plum-Charcoal components, Layered Non-Yellow Kit, and AJ mascot rules.
---

# CodingCat.dev Design System Skill (2027)

Complete 10-module UI specification for **CodingCat.dev** (`@alex.patterson` & **AJ the Cat**) built on **Warm Chalkboard Paper Light (`#FAF9FC`)** and **Warm Plum-Charcoal Dark (`#1D1528`)**, using strictly the **Layered Non-Yellow Emphasis Kit**.

## Strict UI & Terminology Guardrails

1. **Canonical Content Pillars**: **Courses** -> **Lessons**, **Podcasts** -> **Episodes**, **Blog** -> **Blog Posts**, and **Diagrams** (never `"Excalidraw"` in user-facing UI, never `"Teardowns"`, `"Blueprints"`, or `"Purrfect"`).
2. **Zero Yellow & Layered Emphasis Kit**: Never use sunny yellow (`#FEF08A`, `#FACC15`, `#FDE047`) highlighter streaks or sticky-note bubbles. Emphasize using Royal Purple/Warm Coral ink loops and double underlines, translucent Mint Washi-Tape (`#86EFAC` / `.cc-washi-mint`), tilted Mint/Coral rubber stamps (`.cc-rubber-stamp`), Soft Lavender left-bar callout cards (`.cc-lavender-callout`), and left-margin brackets.
3. **Header & Mobile Drawer (`#site-header`)**: Render standalone `AjIcon` (`/icon.svg`) without any circle badge; reserve standalone `AjHeadphones` (`/images/aj-headphones.png`, no circle) for all podcast sections, podcast headings, and podcast players. Never add `"Get Started"` to `#site-header`. Keep desktop links (`lg:flex`), utility controls (`Search`, `Ask Agent`, `ThemeToggle`), and mobile 3-line menu `#nav-drawer-toggle` opening the dot-grid `#nav-drawer`.
4. **Typography & Formatting**: `Plus Jakarta Sans` (700/800) display `H1` through `H3`, `Inter` UI/prose/badges, `JetBrains Mono` strictly inside code blocks/endpoints/shortcuts, `Virgil` diagram labels only (`ExcalidrawDiagram.astro`). Zero em-dashes anywhere; always use structured Markdown tables for comparisons.
5. **No Paw Emojis (`🐾`)**: Never pair `🐾` with `codingcat.dev`; use `AJHeadphones.png` or `<AjAnimatedMascot />`.

## Reference Modules (`references/`)

| Module | File | Focus |
| :--- | :--- | :--- |
| **01. Overview** | [`references/01-overview.md`](./references/01-overview.md) | Ethos, Warm Chalkboard/Plum surfaces, AJ vs. Alex rules |
| **02. Colors** | [`references/02-colors.md`](./references/02-colors.md) | Light `#FAF9FC` / `#2A1155`, Dark `#1D1528` / `#C084FC`, Layered Kit |
| **03. Typography** | [`references/03-typography.md`](./references/03-typography.md) | `Plus Jakarta Sans`, `Inter`, `JetBrains Mono`, `Virgil` scales |
| **04-07. Layout** | `04-spacing.md` .. `07-focus.md` | Spacing grid, `.hand-border`, `.shadow-sketch`, focus rings |
| **08. Components** | [`references/08-components.md`](./references/08-components.md) | Drawer, hero, cards, Diagrams, TierList, Torn Footer |
| **09. Assets** | [`references/09-assets.md`](./references/09-assets.md) | `-40 lbs` Alex refs, crisp foam wall, AJ & vendor marks |
| **10. Files** | [`references/10-files.md`](./references/10-files.md) | `tokens/tokens.json`, `tokens/theme.css`, MDX schemas |
