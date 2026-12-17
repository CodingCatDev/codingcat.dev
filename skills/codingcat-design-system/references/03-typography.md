# 03. Typography: Font Stacks, Type Scale & Hierarchy

CodingCat.dev pairs sharp, authoritative geometric display titles (`Plus Jakarta Sans`) with high-legibility UI typography (`Inter`), developer-grade monospace (`JetBrains Mono` confined to code blocks, URLs, and keyboard shortcuts), and hand-drawn diagram lettering (`Virgil` inside visual diagrams only).

## Canonical Font Stacks

| Role | Font Family Stack | CSS Variable | Weights | Primary Usage |
| :--- | :--- | :--- | :--- | :--- |
| **Display Headings (`H1` to `H3`)** | `'Plus Jakarta Sans', 'Inter', system-ui, sans-serif` | `--font-display` | `600`, `700`, `800` | Title Case Hero `H1` headlines, page titles, section display headers, and card titles. |
| **UI Sans, Metadata & Prose** | `'Inter', system-ui, -apple-system, sans-serif` | `--font-sans` | `400`, `500`, `600`, `700` | Subheadings (`H4` to `H6`), long-form article prose, navigation, buttons, pill badges, dates, and table cells. |
| **Code & Endpoints Only** | `'JetBrains Mono', ui-monospace, monospace` | `--font-mono` | `400`, `500`, `700` | Confined strictly to `<pre>` code blocks, inline `<code>`, API endpoints, CLI commands, and keyboard shortcuts (`⌘K`). |
| **Diagram Annotations Only** | `'Virgil', sans-serif` | `--font-hand` | `400`, `700` | Used exclusively inside SVG visual architecture diagrams (`ExcalidrawDiagram.astro`); never use on page UI subtitles or marketing copy. |

## Type Scale & Line-Height Specification

| Element / Token | Font Family | Size (rem / px) | Weight | Line Height | Letter Spacing | Color Token |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Display Hero (`H1`)** | `Plus Jakarta Sans` | `3.5rem` (`56px`) | `800` | `1.08` (`60px`) | `-0.025em` (`tracking-tight`) | `#2A1155` light / `#F5F3FF` dark |
| **Page Title (`H1`)** | `Plus Jakarta Sans` | `2.75rem` (`44px`) | `800` | `1.12` (`50px`) | `-0.025em` (`tracking-tight`) | `#2A1155` light / `#F5F3FF` dark |
| **Section Heading (`H2`)** | `Plus Jakarta Sans` | `2rem` (`32px`) | `700` / `800` | `1.18` (`38px`) | `-0.025em` (`tracking-tight`) | `#2A1155` light / `#F5F3FF` dark |
| **Card / Sub Heading (`H3`)** | `Plus Jakarta Sans` | `1.5rem` (`24px`) | `700` / `800` | `1.28` (`31px`) | `-0.02em` | `#2A1155` light / `#F5F3FF` dark |
| **UI Subhead (`H4`)** | `Inter` | `1.25rem` (`20px`) | `700` | `1.35` (`27px`) | `-0.015em` | `#2A1155` light / `#F5F3FF` dark |
| **Body Large (Lead)** | `Inter` | `1.125rem` (`18px`) | `500` | `1.65` (`30px`) | `0em` | `#4C1D95` light / `#DDD6FE` dark |
| **Body Standard** | `Inter` | `1rem` (`16px`) | `400` | `1.6` (`26px`) | `0em` | `#2A1155` light / `#F5F3FF` dark |
| **UI Label / Pill / Date** | `Inter` | `0.75rem` (`12px`) | `600` / `700` | `1.3` (`16px`) | `0.02em` | `#4C1D95` light / `#DDD6FE` dark |
| **Code & Shortcut (`code`, `kbd`)** | `JetBrains Mono` | `0.875rem` (`14px`) | `500` / `600` | `1.5` (`21px`) | `0em` | `#2A1155` light / `#86EFAC` dark |
| **Visual Diagram Annotation** | `Virgil` | `1.125rem` (`18px`) | `700` | `1.25` (`22px`) | `0em` | `#2A1155`, `#FFFFFF`, `#EDE9FE`, or `#86EFAC` |

## Thumbnail & Video Display Typography Rules
- **Thumbnail Display Text**: Title-case `Plus Jakarta Sans` (`800`) or `Inter` (`800`).
- **Word Limit**: Maximum **3 to 5 words** per thumbnail so mobile viewers can read it in under a second.
- **Color & Contrast**: High-contrast crisp white (`#FFFFFF`) paired with a single Electric Lime (`#C5E86C`) highlight keyword and a hard dark drop shadow (`--cc-thumbnail-drop`: `0 12px 24px rgba(0, 0, 0, 0.85)`).
- **Diagram Labels**: Always render diagram labels in `Virgil` using high-contrast Deep Plum (`#2A1155`), Warm Chalk White (`#F5F3FF`), Soft Lavender (`#EDE9FE`), or Mint (`#86EFAC`) on `#FAF9FC` or `#1D1528` canvases (zero yellow).
