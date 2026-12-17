# Rapid UI Prototyping Workflow: Google Stitch, Figma MCP & Astro (`figma-and-stitch-workflow.md`)

Use this workflow whenever redesigning `codingcat.dev` sections, creating `/author-portal` or `/author/[slug]` layouts, or building reusable Figma component kits.

---

## 1. Authoritative Design Sources & Tokens

| Source | Identifier / Path | Role |
| :--- | :--- | :--- |
| **Google Stitch Light Mode** | `https://stitch.withgoogle.com/projects/3020591313534241286?node-id=8d1319903d504a79ae56110486455e17` | Warm Chalkboard (`#FAF9FC`, `#2A1155`, `#7C3AED`, `#86EFAC`, `#FCA5A5`) layout reference |
| **Google Stitch Dark Mode** | `https://stitch.withgoogle.com/projects/3020591313534241286?node-id=b9e00f99c0d34e9884bf7766a014577b` | Dark Warm Plum-Charcoal (`#1D1528`, `#281E36`, `#C084FC`) layout reference |
| **Repo W3C Tokens** | `tokens/tokens.json` & `tokens/theme.css` | Canonical CSS custom properties & Tailwind v4 `@theme` variables |
| **Design System Reference** | `skills/codingcat-design-system/` | Exact color, radius, shadow, header, and component rules |

---

## 2. Rapid Ideation-to-Code Loop

1. **Explore Fast in Google Stitch or Image Generation**: When testing major layout directions (for example, homepage authority hero vs. author portal cards), generate 2 to 3 visual concepts first so Alex picks visually.
2. **Build & Maintain in Figma via Figma MCP**:
   - Inspect existing files and variables with `get_metadata` and `get_variable_defs`.
   - Use `create_new_file` / `use_figma` / `generate_figma_design` to assemble reusable frames (`1920x1080` YouTube Safe Zone, `1200x630` Social Safe Zone, Desktop `1440px`, Mobile `390px`).
   - Run `get_screenshot` after every edit and inspect via `brand-critic-checklist.md` before showing Alex.
3. **Sync Back to Astro 7 & Tailwind v4**:
   - Translate approved Figma frames via `get_design_context` into Astro components (`apps/site/src/components/`), mapping every token directly to `tokens/theme.css` (`Plus Jakarta Sans` display `H1` to `H3`, `Inter` UI/prose/labels, `JetBrains Mono` code/endpoints/shortcuts, `Virgil` diagram annotations).
   - Never introduce hardcoded off-brand hex values, never add `"Get Started"` to `#site-header`, and never use em-dashes in UI strings.
4. **Code-to-Figma Round-Trip**:
   - Capture live Astro pages back into Figma with `send_code_to_figma` so the Brand Kit stays synchronized with production.
