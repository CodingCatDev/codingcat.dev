# CodingCat.dev Story Editing Playbook (Calibrated to Alex Patterson's Real Edits)

Reverse-engineered word-for-word from Alex Patterson's manual DaVinci Resolve edit (`jamesq.mp3`, trimming `15.2` minutes across `18` edits in the first `37.5` minutes) and paired with the 2027 Option A2 Torn-Paper broadcast format.

## Alex Patterson's 9 Edit Rules

| # | Rule Name | Category Key | What to Cut (`mode: "hard_cut"`) | Real Example Pattern |
| :--- | :--- | :--- | :--- | :--- |
| **1** | **Backstage Purge** | `backstage` | Everything before the host's real intro line (`main_start_sec`): mic checks, camera switch stutters, conference chit-chat, run-of-show prep, screen tests | `"mic check... going to turn camera from 4k to 1080... have we been recording?"` |
| **2** | **No Post-Intro Chit-Chat** | `warm_up` | Warm-up pleasantries right after the 5-second intro (`"how was your conference"`, `"crazy to say"`). Jump straight into the guest's first technical thesis | Intro line -> cut warm-up recap -> jump straight to technical origin/announcement |
| **3** | **Word-Hunting & Stumble Cuts** | `word_hunting` | Any stall where a speaker forgets a term, repeats false starts, or circles searching for a name | `"what's it called, I can't remember"` or stuttering alias retries |
| **4** | **Trim Host Wind-Ups** | `host_windup` | Verbose host transitions, throat-clearing, compliment preambles, and multi-sentence question warm-ups before the core question | `"not to keep going on that because what I really want to dive into next is..."` |
| **5** | **Zero Meta-Teasing** | `meta_tease` | Promises about what you will talk about later instead of talking about it now | `"we'll talk a little bit about that later..."` |
| **6** | **Guest-First Discipline** | `host_monologue` | Long host side-anecdotes (`>30s`) that pull momentum away from the guest's core architecture or demo | Cutting a 60s host digression to keep focus on guest insights |
| **7** | **Tangent & Detour Trimming** | `tangent` | Off-topic nostalgia detours, circular brainstorming, or repetitive restatements | Side tangent about unrelated parties or personal tool anecdotes |
| **8** | **Zero Demo Setup Friction** | `demo_friction` | Login delays, wrong AWS/cloud region switches, window hunting, screen-share stop/restart delays | `"oops wrong region"`, `"let me stop sharing and bring this up"`, `"I should have logged in"` |
| **9** | **Single-Shot Questions, Zero Fluff & Clean Sign-Off** | `fluff` / `meta_break` / `post_show` | Multi-attempt questions, explicit `"we can cut this"` meta-breaks, and post-show upload instructions (`main_end_sec`) | `"we can cut this or not"`, `"open the upload tab, local recording"` |

## Cut Mode Guidelines

- **`hard_cut` (Default for all 9 categories):** Non-destructively ripple-deleted during FCPXML assembly and NVENC render. DaVinci Resolve preserves full ISO clip bounds so Alex can roll any cut edge outward anytime.
- **`review_marker`:** Use sparingly for borderline 15 to 45s beats that stay intact but get a Resolve `[REVIEW TRIM <dur>s]` timeline marker.

## Tight 15 to 20s Cold Open Formula (`--cold-open` default)

- Select **1 or 2 crisp clips** totaling **`15` to `20` seconds** (strict maximum `25s`).
- **Open a curiosity gap or sharp architectural take** directly from the guest/conversation with zero broken demos or filler starts (`um/uh/that/it all`).
- **Snaps to spoken word bounds**: `snap_range_to_words(..., pad_in=0.10, pad_out=0.14)`.
- Leads directly into **Beat 2: Per-Episode Torn-Paper Title Card (`3.2s` 4K)** that physically rips vertically open with **paper-rip SFX** over **crisp studio-generated purple/charcoal ribbed acoustic foam** (`acoustic-foam-wall-ref.jpg`) straight into the show!

## Story-Timed Mid-Roll Slot (`30%` to `45%` Window)

- Set `pickups.midroll_insert_sec` inside a **natural topic break strictly between `30%` and `45%`** of kept episode runtime (never inside backstage talk, mid-sentence, or inside a `hard_cut`).
- Preceded by **`cc_a2_midroll_in_4k.mp4`** (`1.5s` Torn-Paper `QUICK BREAK / PARTNER SPOTLIGHT` over crisp generated foam + paper-rip SFX) and followed by **`cc_a2_midroll_out_4k.mp4`** (`1.5s` Torn-Paper `BACK TO THE SHOW` stinger) whenever `raw/sponsor-midroll.mp4`, `raw/alex-midroll.mp4`, or an evergreen spot is present.
- When no custom ad spot is dropped yet, `ccpod` places a clean `[MIDROLL SLOT]` Resolve marker AND exports the exact kept-timeline **DAI Ad Timestamp (`MM:SS`)** in `out/packaging-kit.md`.

## Chapters, 4K Diagrams, Shorts & Option A2 Cover Handoff

1. **Chapters (`6` to `9` per episode):** Title-cased headings anchored on kept transitions (never raw lowercase whispers).
2. **4K Option A2 Diagrams (`3` per episode):** Visualize specific technical concepts explained at that exact timestamp (`comparison`, `pipeline`, or `layered_stack`), `<= 42` chars per node.
3. **Viral Shorts (`3` per episode, `35` to `65s`):** Self-contained Hook -> Tension -> Payoff clips with 3 to 6 word uppercase hooks.
4. **Thumbnail (`codingcat-brand-studio`):** Always generate the Episode's Option A2 Torn-Paper + Crisp Generated Acoustic Foam thumbnail (`1920x1080` w/ `1200x630` center-safe zone) using Alex's `-40 lbs` likeness (`alex-2027-likeness-sheet.jpg`) and official partner marks.
