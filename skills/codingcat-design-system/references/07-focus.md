# 07. Focus States: Keyboard Accessibility on Warm Chalkboard & Plum Surfaces

Every interactive element on CodingCat.dev must exhibit an unmistakable, WCAG AAA-compliant keyboard focus indicator against Light Warm Chalkboard (`#FAF9FC`) and Dark Warm Plum-Charcoal (`#1D1528`) surfaces.

## Canonical Focus Ring Patterns

| Context | Tailwind Classes | Ring Color | Offset Color |
| :--- | :--- | :--- | :--- |
| **Standard Interactive Elements (Buttons, Links, Cards, Tabs)** | `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#7C3AED] dark:focus-visible:ring-[#86EFAC] focus-visible:ring-offset-2 focus-visible:ring-offset-[#FAF9FC] dark:focus-visible:ring-offset-[#1D1528]` | Royal Purple (`#7C3AED`) Light / Mint (`#86EFAC`) Dark | `#FAF9FC` / `#1D1528` |
| **Form Inputs, Search Bars & Select Menus** | `focus-visible:outline-none focus-visible:border-[#7C3AED] focus-visible:ring-2 focus-visible:ring-[#7C3AED]/40` | Royal Purple (`#7C3AED` at 40%) | None (inline border + outer halo) |
| **Destructive Actions** | `focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#FCA5A5] focus-visible:ring-offset-2 focus-visible:ring-offset-[#1D1528]` | Coral (`#FCA5A5`) | Warm Plum-Charcoal (`#1D1528`) |

## Implementation Rules
1. **Always Prefer `:focus-visible` over `:focus`**: Prevent sticky focus rings on mouse click while guaranteeing full visibility for keyboard (`Tab` / `Shift+Tab`) and screen-reader users.
2. **Never Remove Outlines Without Replacement**: Never apply `outline-none` or `focus:outline-none` unless immediately paired with a `focus-visible:ring-2` token.
3. **Nested Card Focus**: When an entire Bento Tutorial Card is clickable, apply `group` to the outer `<a>` tag with the focus ring on the `rounded-2xl` container.
