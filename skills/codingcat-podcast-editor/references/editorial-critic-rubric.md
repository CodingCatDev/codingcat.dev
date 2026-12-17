# 10-Point Editorial Content Critic Rubric (`ccpod audit-edit`)

Every Podcast Episode MUST pass all **10 hard checks** in `ccpod audit-edit <episode_dir>` before building DaVinci Resolve `.drp` files or rendering Master MP4s.

| # | Check ID | Pass Criteria | Automatic Fail Trigger |
| :--- | :--- | :--- | :--- |
| **1** | `clean_show_boundaries` | `main_start_sec` skips pre-show backstage prep/chit-chat and `main_end_sec` trims post-show upload instructions | Raw backstage phrases (`"mic check"`, `"run of show"`, `"upload tab"`) inside `[main_start_sec, main_end_sec]` |
| **2** | `real_editorial_cuts` | At least 1 valid `hard_cut` inside `[main_start_sec, main_end_sec]` with valid timestamps (`end > start + 1.0`) | Zero `hard_cut` items authored or out-of-bounds cuts |
| **3** | `cold_open_quality` | Total Cold Open duration is `10` to `42s`, zero broken-demo phrases, low filler density, clean opening words | Contains broken-demo chatter or starts with `"um"`, `"uh"`, `"that um"`, `"it all"` |
| **4** | `word_boundary_alignment` | Cold Open clips and Shorts align cleanly to `transcript.words` boundaries | Clip boundary slices through an active spoken word by `>0.22s` |
| **5** | `story_arc_chapters` | At least 5 chapters in clean Title Case, zero raw filler starts | Lowercase fragments or `"Uh/Um/Like/But"` chapter titles |
| **6** | `episode_specific_diagrams` | At least 2 custom 4K Option A2 diagrams grounded directly in transcript topics | Generic boilerplate (`"Old Cloud Pattern vs."`, `"Quantize & Package"`) |
| **7** | `viral_shorts_quality` | At least 3 Shorts (`28` to `75s`) with punchy uppercase hooks and clean starting sentences | Fewer than 3 Shorts or weak `"THAT UM / UH / LIKE"` hooks |
| **8** | `non_heuristic_source` | `plan.ai_source` is `"editorial-skill"`, `"gemini-api"`, or `"gemini-app-ultra"` | `plan.ai_source == "heuristic"` |
| **9** | `overlay_cut_integrity` | Every Diagram, Mentioned Tool, AND `pickups.midroll_insert_sec` sits strictly inside a **kept** segment (`midroll_insert_sec` at `25%` to `55%` of kept body, target `30%` to `45%`) | Diagram/tool orphaned inside a `hard_cut`, or Mid-Roll placed backstage or inside a cut |
| **10** | `brand_and_copy_compliance` | Zero em-dashes (`U+2014`) or en-dashes (`U+2013`), zero `"Excalidraw"` or `"Purrfect"` in titles/show notes, and a Markdown comparison table (`| :---` or `| ---`) in `sanity_show_notes_md` | Any em-dash/en-dash, forbidden legacy word, or missing Markdown table |
