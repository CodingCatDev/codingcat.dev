# 09. Assets: Canonical AJ Mascot, Crisp Studio Foam & 2027 Likeness Sheet

All canonical visual assets live in `/home/alex/codingcat.dev/assets/` (mirrored to `skills/codingcat-brand-studio/assets/` and synced via `scripts/sync-local-antigravity.sh`).

## Canonical Asset Manifest

| Asset ID | Repository Path | Format & Style | Primary Usage |
| :--- | :--- | :--- | :--- |
| `aj_headphones` | `assets/AJHeadphones.png` | 2D flat vector head emblem (transparent background) | Pure-white circular brand medallions (`Header.astro`, `Footer.astro`, Torn-Paper bumpers, YouTube thumbs) |
| `aj_2d_bipedal` | `assets/AJ-2D-Bipedal.jpg` | 2D upright bipedal AJ | Empty states, stickers, slide decks, and 2D mascot prompts |
| `aj_3d_headphones_*` | `assets/AJ-3D-Headphones-{Front,Left,Right}.jpg` & `assets/aj-3d-mascot.glb` | 3D stylized vinyl-toy renders & GLB rig | 3D showcases and bumper graphics |
| `acoustic_foam_wall` | `assets/alex-studio/acoustic-foam-wall-ref.jpg` | **Crisp studio-generated** alternating vertical-ribbed Royal Purple & horizontal-ribbed Charcoal checkered acoustic foam wall | **Universal studio backdrop lock** across all video bumpers, intros, mid-rolls, outros, and thumbnails (never noisy webcam walls) |
| `alex_2027_likeness` | `assets/alex-likeness/alex-2027-likeness-sheet.jpg` & `alex-2027-ref-01..08.jpg` | Curated `-40 lbs` 2027 identity portraits (6-up turnaround sheet + 8 crisp highlight shots) | **Multimodal likeness references ONLY** for brand-new scene-integrated photography across `16` poses (never static cutout stickers with neon halos) |
| `sanity_official_logos` | `assets/logos/sanity-logos/` (`Sanity-Full_logo`, `Sanity-Symbol`, `Sanity-Logotype`) | Official Sanity brand marks (`black_on_white`, `white_on_black`, SVG/PNG) | **Strictly required** for any Sanity mention (`monochrome zig-zag + serif Sanity`). Never draw legacy red square `S` |
| `firebase_official_logos` | `assets/logos/firebase-brand-assets/` | Official Firebase lockups & product icons | Covers and Diagrams referencing Firebase |
| `aws_amplify_logo` | `assets/logos/Amplify.svg` & `assets/logos/Amplify.png` | Official AWS Amplify logo | Covers and Diagrams referencing AWS Amplify |
| `tag_vendor_svgs` | `apps/site/public/logos/tags/*.svg` | Light & dark vendor SVGs (Google, Chrome, Gemini, Cloudflare, Astro, WebMCP) | Partner cards, badges, and Diagrams |

## Strict Physical Likeness Lock (`@alex.patterson` 2027 `-40 lbs`)
When generating new photography of Alex Patterson via `image-generator`, Google Flow, or Gemini App, enforce every trait:
1. **Identity**: Mid-40s Caucasian man reflecting his **leaner `-40 lbs` 2027 build, sharper jawline, and trimmer cheeks**, short styled light-brown hair, blue-gray/blue-green eyes, trimmed salt-and-pepper beard.
2. **Zero Glasses & Zero Rings**: Alex wears **NO glasses** and **strictly ZERO rings on any finger** of either hand.
3. **Wardrobe & Watch**: Fitted matte-black crew-neck t-shirt with official `AJHeadphones.png` centered on chest (zero extra sleeve logos). Sleek round black Google Pixel Watch on his **left wrist only** (bare right wrist).
4. **Crisp Generated Foam & Zero Halos**: Light naturally against `assets/alex-studio/acoustic-foam-wall-ref.jpg`. Never paste cutout stickers or draw glowing purple outlines.

## Strict Anatomical Rules for AJ the Cat
1. **Upright Bipedal Posture**: Matte black fur (`#0B0B0E`), dark charcoal-gray oval belly patch (`#2D2D30`), large bright green eyes with vertical pupils, pink triangular nose, three white whiskers per cheek.
2. **Over-Ear Headphones & Collar**: Charcoal over-ear headphones covering his cat ears (`"CodingCat.dev Podcast"` headband), Royal Purple (`#7C3AED`) & Soft Lavender (`#B4A7D6`) earcups, Soft Lavender collar with hexagonal `"AJ"` tag.
3. **No Paw Emojis (`🐾`)**: Never pair `🐾` with `codingcat.dev`; always use `AJHeadphones.png` or `<AjAnimatedMascot />`.
