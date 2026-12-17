# Module 08: Core UI Components & Canonical Terminology

1. **Canonical Content Pillars & Labels**:
   - **Courses** (`/courses` -> `/course/[slug]`): Cards show lesson count (`X Lessons`), badge `Course`, and CTA `Start Course →`.
   - **Podcasts** (`/podcasts` -> `/podcast/[slug]`): Cards show badge `Podcast`, and CTA `Watch Episode →`.
   - **Blog** (`/blog` -> `/post/[slug]`): Cards show badge `Blog Post`, and CTA `Read Post →`.
   - **Tier List** (`/tier-list`): Dedicated 2027 Web & Edge AI Stack Tier List (`S` Royal Purple, `A` Mint, `B` Lavender, `C` Chalk Lavender, `D` Warm Coral, zero yellow!).
   - **Diagrams**: Always label hand-drawn diagrams as `Visual Diagram`, `Architecture Diagram`, or `[Diagram Walkthrough]`. Never write `"Excalidraw"` or `"Purrfect"` in user-facing UI copy.
2. **Floating Pill Navigation Bar & `#31` Mobile Drawer (`Header.astro`)**:
   - Features `AjHeadphones` inside a **pure-white (`#FFFFFF`) circular medallion** (`border-2 border-[#2A1155]`), `CodingCat.dev` wordmark, desktop nav links (`lg:flex`), and right-side utility controls (`Search`, `Ask Agent`, `ThemeToggle`, `#nav-drawer-toggle`).
   - Do not include a `"Get Started"` CTA button in `#site-header`. Keep `focus:bg-[#86EFAC]` on skip-to-content link.
   - Tapping `#nav-drawer-toggle` opens the dot-grid `#nav-drawer` with tactile offset-shadow pillar cards (`Courses`, `Podcasts`, `Blog`, `Topics`, `Tier List` w/ Royal Purple `.cc-ink-loop` + tilted Mint `NEW` rubber stamp, `Sponsors`) and a bottom Royal Purple CTA button (`Start Free Course`). Ensure `a[href="/courses"]` and `a[href="/topics"]` remain unique inside `#nav-drawer` for Playwright tests.
3. **Hero, Homepage & `#39` Newsletter Tear-Off (`AnimatedHero.astro`, `NewsletterTearOff.astro`)**:
   - Zero yellow callout pills: swap old yellow pills/notes to translucent Mint Washi-Tape (`.cc-washi-mint`), Soft Lavender cards (`.cc-lavender-callout`), Royal Purple ink loops (`.cc-ink-loop`), or Coral double underlines (`.cc-double-underline`).
   - `NewsletterTearOff.astro` splits Warm Chalkboard paper via dashed scissors perforation between `"One Architecture Diagram Every Tuesday"` + Buttondown subscribe on the left and a tilted printable `"CHEAT SHEET #42: EDGE RAG"` card on the right.
4. **Code Blocks & Callouts (`PtCode.astro`, `PtBlockquote.astro`)**:
   - Warm Plum-Charcoal `#1D1528` file header (zero macOS red/yellow/green dots), tilted Mint `COPIED` stamp (zero `🐾`), `.cc-code-line-highlight` translucent Mint row + `+` gutter on `highlightedLines`, and `.cc-lavender-callout` / `.cc-rubber-stamp-coral` callouts.
5. **Torn-Paper Dark Footer & `#40` 404 Page (`Footer.astro`, `404.astro`)**:
   - `Footer.astro` transitions via a jagged SVG torn-paper seam into **Warm Plum-Charcoal (`#1D1528`)**, featuring the large pure-white circular AJ medallion, Mint `"Built on Astro 7 & Cloudflare"` badge, clean sitemap columns, and compact newsletter signup.
   - `404.astro` pairs confused AJ mascot with tilted Coral `"EDGE MISS"` rubber stamp (`"404: Route Not Found on the Edge"`).
6. **Chalkboard Tier List (`TierList.astro` & `PtTable.astro`)**:
   - Renders `S` (Royal Purple `#7C3AED`), `A` (Mint `#86EFAC`), `B` (Soft Lavender `#DDD6FE`), `C` (Chalk Lavender `#EDE9FE`), and `D` (Warm Coral `#FCA5A5`) rows with a peeking `<AjMascot pose="code-peek" />` and Soft Lavender comment card (zero yellow, zero `🐾`).
