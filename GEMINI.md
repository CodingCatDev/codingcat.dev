# CodingCat.dev Monorepo Always-On Skills & Editorial Rules (`GEMINI.md`)

Always follow [`AGENTS.md`](./AGENTS.md) and [`DESIGN.md`](./DESIGN.md).

Every interactive session, subagent, and script in this repository (`codingcat.dev`) MUST follow these live CodingCat.dev skills:

- @[alex-voice-and-copy](/home/alex/.gemini/config/skills/alex-voice-and-copy/SKILL.md)
- @[alex-writing-style](/home/alex/.gemini/config/skills/alex-voice-and-copy/references/writing-style.md)
- @[alex-deep-dive-series](/home/alex/.gemini/config/skills/alex-voice-and-copy/references/deep-dive-explainer-series.md)
- @[codingcat-design-system](/home/alex/.gemini/config/skills/codingcat-design-system/SKILL.md)
- @[codingcat-media-studio](/home/alex/.gemini/config/skills/codingcat-media-studio/SKILL.md)
- @[codingcat-diagrams](/home/alex/.gemini/config/skills/codingcat-media-studio/references/excalidraw-diagrams.md)
- @[codingcat-video-walkthrough-studio](/home/alex/.gemini/config/skills/codingcat-video-walkthrough-studio/SKILL.md)

## Key Rules

1. **Canonical Content Pillars**:
   - **Courses** (`/courses` -> `/course/[slug]`), made of **Lessons** (`Explore Courses →`, `Start Course →`).
   - **Podcasts** (`/podcasts` -> `/podcast/[slug]`), made of **Episodes** (`Watch Podcasts`, `Watch Episode →`).
   - **Blog** (`/blog` -> `/post/[slug]`), made of **Blog Posts** (`Read Blog`, `Read Post →`).
   - **Diagrams**: Never write the brand word `"Excalidraw"` in user-facing UI copy, badges, or captions; call them **Diagrams**, **Visual Diagrams**, or **Architecture Diagrams**. Never invent synonyms like `"Teardowns"`, `"Blueprints"`, `"Curriculum"`, `"Units"`, or `"Skill Trees"`.
2. **Zero Em-Dashes**: Never use the em-dash character anywhere in prose, UI copy, markdown, or code comments.
3. **Always Use Tables for Comparisons**: Render Markdown or HTML tables whenever comparing two or more items.
4. **Header & Mobile Drawer**: Never add a `"Get Started"` button to `#site-header`. Keep the mobile header clean with `Search`, `Ask Agent`, `ThemeToggle`, and the 3-line menu toggle (`#nav-drawer-toggle`).
5. **YouTube Upload Privacy Lock (`unlisted` + `notifySubscribers=false`)**: Never upload short course overviews, lesson videos, or automated walkthroughs to YouTube (`@codingcatdev`) as `public` or with subscriber notifications enabled. Always set `status.privacyStatus: "unlisted"` and pass `notifySubscribers=false` in the upload URL.
6. **Sanity Media Library Uploads & Syndication Image URLs**: Never upload post, podcast, or diagram images directly to the dataset endpoint (`/assets/images/${dataset}`). Always upload via Sanity Media Library (`mlttp0BZbCpV`) using `scripts/lib/media-library-upload.mjs` (linking to `production` and `dev` and saving `media` `globalDocumentReference`). In syndication and URL builders, only use Media Library CDN when `source.media._ref` is present; otherwise fall back to the dataset CDN so Dev.to never caches 404 `"image no longer exists"` placeholders.
