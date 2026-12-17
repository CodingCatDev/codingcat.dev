# 2027 Torn-Paper Broadcast Motion & Video Kit Spec (`torn-paper-motion-spec.md`)

Unified 4K (`3840x2160` @ `30fps`) and `1080p` Remotion motion system implemented by `/home/alex/codingcat-podcast-studio/src/ccpod/brand_kit.py` and `/home/alex/codingcat.dev/tools/video-studio/src/brand-2027/` across DaVinci Resolve Studio (`resolve/*.drp` / `.fcpxml`) and RTX 5090 NVENC renders (`out/*.mp4`).

---

## 1. Visual Signature Across Every Broadcast Beat

Every bumper, mid-roll transition, end-screen, Cleo-paced Short, and podcast layout obeys **four synchronized brand pillars** (strictly zero yellow highlighters and zero synthetic AI voices on YouTube):
1. **Crisp Generated Alternating Purple/Charcoal Ribbed Acoustic Foam (`cc_a2_acoustic_foam_4k.jpg`)**: Studio-generated alternating vertical-ribbed Royal Purple and horizontal-ribbed Charcoal wedge tiles behind torn edges. Zero grainy webcam wall photos.
2. **Torn Warm Chalkboard Paper (`#FAF9FC` + `#D8B4FE` Dot Grid) & Warm Plum-Charcoal (`#1D1528`)**: Fibrous white deckle tear casting a soft directional drop shadow onto the acoustic foam beneath, topped with crisp `Plus Jakarta Sans ExtraBold` (`#2A1155`), **Soft Lavender (`#EDE9FE`), Mint Washi-Tape/Rubber-Stamp (`#86EFAC` / `#166534`), and Warm Coral (`#FCA5A5` / `#991B1B`) pills** (strictly zero yellow!), plus a large **pure white circular AJ medallion** (`AJHeadphones.png`).
3. **2D Motion Graphics First + Real Voice Only**: Explain complex mechanics with snappy `1.8s` to `3.5s` Remotion `brand-2027` motion clips (Stepped Paper Timelines, Magic-Move Diffs w/ Mint `+` gutters, Latency Bar Races, Isometric Stacks w/ Mint tape) paired exclusively with real-camera Alex narration.
4. **Physical Paper-Rip Sound Design (`cc_a2_paper_rip_sfx.wav`)**: Layered high-frequency fibrous tear noise + jagged snap transients + subtle studio low-end thump timed precisely to the center paper tear!

---

## 2. Exact Broadcast Beat Specifications

| Beat | Asset / Generator | Duration | Visual & Audio Choreography |
| :--- | :--- | :--- | :--- |
| **Beat 1: Tight Cold Open** | `cold_open_clips` (`--cold-open` default) | `15` to `20s` | 1 or 2 crisp complete-sentence highlights over continuous `4px` (`8px` @ 4K) `#7C3AED` 2-up hairline + `-14dB` subtle ambient pulse bed |
| **Beat 2: Per-Episode Torn-Paper Rip Intro** | `episode_intro_rip_4k.mp4` (`render_episode_torn_paper_intro_4k`) | `3.2s` | **`0.00-1.85s`**: Full Torn Chalkboard Title Sheet stamped with THAT episode's title (`Plus Jakarta Sans`), Soft Lavender `PODCAST EPISODE` pill, Mint `WITH <GUEST>` stamp pill, and pure-white AJ medallion framed by torn margins over crisp acoustic foam. **`1.85-2.58s`**: Center jagged vertical paper rip zips top-to-bottom as both halves pull apart (`±2.5°` tilt) with **physical paper-rip SFX**. |
| **Beat 3: Optional Direct-to-Camera Hook** | `raw/alex-hook.mp4` (if dropped) or `1.0s` sonic riser | `0` to `45s` | Direct-to-camera framing pickup (`4s` Host lower-third pop-in on `V5`) -> `1.0s` riser into Episode Body |
| **Beat 4: Story-Edited Body + Mid-Roll + Motion B-Roll** | Ripple-edited ISO tracks + `midroll_in` / `midroll_out` + `diagrams/` + `brand-2027` Remotion clips | Episode length | **`4px` `#7C3AED` 2-up hairline**, **100% Full-Screen Solo Cuts**, **Bottom-Right Rounded Corner PiP**, `7s` 4K Layered-Kit Diagrams (`V4`), `5s` `MENTIONED TOOL` upper-right cards (`V5`). At **`30%` to `45%`**: `1.5s` Torn-Paper `QUICK BREAK / PARTNER SPOTLIGHT` stinger (`cc_a2_midroll_in_4k.mp4`) -> Mid-Roll -> `1.5s` Torn-Paper `BACK TO THE SHOW` stinger (`cc_a2_midroll_out_4k.mp4`) |
| **Beat 5: Optional Outro Bridge + Torn-Paper End-Screen** | `raw/alex-outro.mp4` + `cc_a2_outro_endscreen_4k.mp4` | `12.0s` | `KEEP BUILDING ON CODINGCAT.DEV`, pure-white AJ medallion, Mint `NEXT EPISODE` & Royal Purple `AI + CLOUDFLARE PLAYLIST` 16:9 YouTube End-Card containers, white `SUBSCRIBE` medallion, Soft Lavender `CODINGCAT.DEV/COURSES` pill over crisp acoustic foam flanks |
