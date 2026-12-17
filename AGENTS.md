# CodingCat.dev Agent Rules (`AGENTS.md`)

Welcome to **CodingCat.dev** ("Purrfect Web Tutorials"), founded and hosted by **Alex Patterson (`@alex.patterson`)** featuring **AJ the Cat**.

## 1. Non-Negotiable Guardrails

1. **Canonical Content Pillars & Terminology**:
   - **Courses** (`/courses` -> `/course/[slug]`), made of **Lessons** (`Explore Courses ->`, `Start Course ->`).
   - **Podcasts** (`/podcasts` -> `/podcast/[slug]`), made of **Episodes** (`Watch Podcasts`, `Watch Episode ->`).
   - **Blog** (`/blog` -> `/post/[slug]`), made of **Blog Posts** (`Read Blog`, `Read Post ->`).
   - **Diagrams**: Always use **Diagrams**, **Visual Diagrams**, or **Architecture Diagrams** in user-facing UI, badges, headings, filenames, and captions. Never write `"Excalidraw"` in user-facing text, and never invent synonyms like `"Teardowns"`, `"Blueprints"`, `"Curriculum"`, `"Units"`, `"Boss Node"`, or `"Skill Trees"`.
2. **First-Person Plural Ownership**: In conclusions and CTAs, "we" and "our" refer exclusively to Alex Patterson and CodingCat.dev (`@CodingCatDev` on X, LinkedIn, and YouTube), never copied vendor boilerplate.
3. **Sanity Portable Text Formatting**: Preserve leading and trailing spaces around inline `link` spans so linked words never concatenate with adjacent words, and render comparisons using `_type: "table"`.
4. **Never Use Paw Emojis (`🐾`) with `codingcat.dev`**: Always use `assets/AJHeadphones.png` or `<AjMascot />` instead of `🐾` next to `codingcat.dev` or `CodingCat.dev`.
5. **Dynamic Studio Likeness (`-40 lbs`), Crisp Generated Foam & Official Vendor Marks**: Ground Alex Patterson in `assets/alex-likeness/alex-2027-likeness-sheet.jpg` (`-40 lbs` 2027 likeness) and crisp studio-generated alternating purple/charcoal ribbed acoustic foam `assets/alex-studio/acoustic-foam-wall-ref.jpg` (NEVER grainy webcam wall backgrounds) to generate brand-new, scene-integrated photography (NO glasses, ZERO rings on either hand, round black Pixel Watch on left wrist, black AJ t-shirt on chest). Never paste static cutout poses with neon halos, never generate `#000000` graph-paper thumbnails, never draw macOS window dots, and always use official monochrome Sanity zig-zag + serif `Sanity` logos from `assets/logos/sanity-logos/` (never the legacy red square `S`).
6. **Header & Mobile 3-Line Drawer**: Never add a `"Get Started"` CTA inside `#site-header`. Keep the AJ medallion + `CodingCat.dev`, desktop nav (`lg:flex`), right controls (`Search`, `Ask Agent`, `ThemeToggle`), and mobile/tablet (`lg:hidden`) 3-line `#nav-drawer-toggle` opening `#nav-drawer`.
7. **YouTube Upload Privacy Lock**: For short course intros, lessons, and automated walkthroughs on `@codingcatdev`, always set `status.privacyStatus: "unlisted"` and pass `notifySubscribers=false`.
8. **Sanity Media Library Uploads & Syndication URLs**: Never upload post, podcast, course, guest, sponsor, or diagram images to `/assets/images/${dataset}`. Always upload via Sanity Media Library (`mlttp0BZbCpV`) using `scripts/lib/media-library-upload.mjs` or `apps/site/src/lib/sanity/media-library.ts`, link to `production` and `dev`, and store both `asset` (`reference`) and `media` (`globalDocumentReference` with `_ref: "media-library:mlttp0BZbCpV:<assetId>"`, `_weak: true`). In `urlForImage()`, only build a Media Library CDN URL when `source.media._ref` is present; otherwise fall back to the dataset CDN so Dev.to never caches 404 placeholders.

## 2. Monorepo Packages

| Path | Package | Description |
| :--- | :--- | :--- |
| `apps/site` | `@codingcatdev/site` | Astro 7 SSR on Cloudflare Workers (public site) |
| `apps/sanity` | `@codingcatdev/sanity` | Sanity Studio v6 |
| `apps/mcp-server` | `@codingcatdev/mcp-server` | Cloudflare Worker (Hono) serving CodingCat.dev rules & tokens |
| `tokens/`, `skills/` | Design Tokens & Skills | W3C tokens, Tailwind v4 theme, and canonical agent skills |

## 3. On-Demand Skills & Authoring Standards

Active project skills are wired via `.agents/skills.json` (`include_only`) from `skills/` for progressive disclosure. Never inline full skills into `AGENTS.md` via `@[...]` includes.
- **2027 100K Strategy & Plans**: Follow `docs/plans/2027-road-to-100k/2027-100K-ROADMAP.md` when executing brand, site, video, MCP authoring, or crew workflows.

All new CodingCat.dev redesign skills under `skills/<name>/` must follow these hard caps:
- **YAML `description`**: max `220` chars (~55 tokens), trigger-first.
- **Main `SKILL.md`**: max `2,500` chars (~600 tokens, ~80 to 100 lines).
- **Splitting**: put deep specs, token tables, and templates in `references/`, and repeatable procedures in `scripts/`.
- **Active skill-index ceiling**: keep total active `codingcat.dev` skill descriptions at or below `800` tokens (~12 to 14 skills max).
