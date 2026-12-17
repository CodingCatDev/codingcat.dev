# CodingCat.dev YouTube Thumbnails & Social Master Covers (`2027` Spec)

> **Direction Lock**: Torn Warm Chalkboard Paper (`#FAF9FC` dot grid) left + DSLR portrait of leaner `-40 lbs` Alex (single face max, closed-mouth confident smile) against crisp alternating purple/charcoal ribbed acoustic foam on the right, using **strictly the Layered Non-Yellow Kit** (zero yellow pills or highlighters).

Every cover is generated at `1920x1080` (`16:9`) and framed so the center `1200x630` (`1.91:1`) crop serves as the social `og:image` / `twitter:image` across `codingcat.dev`, X, LinkedIn, daily.dev, and Dev.to without clipping headlines, logos, or eyes.

## 1. Composition & Safe-Zone Matrix

| Rule | Standard | Reason |
| :--- | :--- | :--- |
| **Max 3 Focal Elements** | 1. Display Headline (`2` to `4` words) with Warm Coral double underline or Purple ink loop / 2. Hero Card + Mint stamp or Mint Washi-Tape pill / 3. Single `-40 lbs` Alex portrait | Mobile YouTube shrinks thumbs to `~160px`; complex UML grids turn to noise |
| **Zero Yellow Highlighters** | Emphasize keywords with Royal Purple (`#7C3AED`) ink loops, Coral (`#F87171`) double underlines, translucent Mint Washi-Tape (`#86EFAC`), or tilted Mint/Coral rubber stamps | Preserves cohesive Warm Chalkboard + Purple + Mint + Coral editorial palette |
| **Crisp Generated Studio Foam** | Always attach `assets/acoustic-foam-wall-ref.jpg` as the studio wall backdrop | Eliminates grainy webcam photo artifacts across thumbnails and video bumpers |
| **Torn-Paper Divider** | Vertical jagged fibrous paper tear separating left Chalkboard Paper (`#FAF9FC` + dot grid) from right foam studio | Ties directly to `codingcat-2027-default.jpg`, Podcast Rip Intro, Mid-Roll, and Outro |
| **Dual Safe Zones** | Center text, medallions, partner mark, and Alex's eyes inside center `1200x630`; keep bottom-right `320x120px` clear | Prevents YouTube duration timestamp collisions AND X/LinkedIn social crop cuts |
| **Official Brand Marks** | `assets/AJHeadphones.png` on a large **pure-white circular medallion** (`#FFFFFF`, never purple behind AJ); `assets/logos/sanity-logos/` monochrome zig-zag + serif `Sanity` | Zero hallucinated icons, zero legacy red square `S`, zero paw emojis (`🐾`) |

## 2. Cover Workflows & Variants

- **Primary Cover (YouTube + `og:image`)**: Torn Warm Chalkboard Paper + Crisp Generated Foam (`1920x1080` with `1200x630` center safety).
- **Variant B (Full-Bleed Studio Foam Reaction)**: Single `-40 lbs` Alex portrait (`mind_blown`, `skeptical`, or `celebrate`) over full crisp `acoustic-foam-wall-ref.jpg`, diagonal Warm Chalkboard (`#FAF9FC`) Torn-Paper strip stamped with bold `#2A1155` words + Mint rubber stamp (`ZERO YELLOW`).
- **Variant C (Chalkboard Split Comparison Card)**: Torn Warm Chalkboard card over studio foam with tilted Mint Washi-Tape / Coral rubber stamp (`$4,200 CLOUD BILL`) + single reacting Alex portrait.
- **Sanity Media Library Publishing Lock**: Upload approved covers strictly to Sanity Media Library (`mlttp0BZbCpV`) via `scripts/lib/media-library-upload.mjs`, populating both `asset` and `media` (`globalDocumentReference`) across `production` and `dev`.
