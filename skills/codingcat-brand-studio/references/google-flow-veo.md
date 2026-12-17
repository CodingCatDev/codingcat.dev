# Gemini App & Google Flow (Veo 3.1) Video Generation Guide (`google-flow-veo.md`)

Instructions and proven prompt templates for generating brand-consistent **CodingCat.dev** videos using **Gemini App (`gemini.google.com`)** and **Google Flow (`labs.google/fx/tools/flow` with Veo 3.1)**.

---

## 1. Platform Workflow Comparison

| Capability | Gemini App (`gemini.google.com`) | Google Flow (Veo 3.1) | DaVinci Resolve + `ccpod` (Local RTX 5090) |
| :--- | :--- | :--- | :--- |
| **Skill / Asset Upload** | Upload `dist/gemini-web-skills/codingcat-brand-studio.skill.zip` + `codingcat-gemini-style.txt` | Upload `alex-2027-likeness-sheet.jpg` & `acoustic-foam-wall-ref.jpg` into **Ingredients** | Built-in `skills/codingcat-brand-studio/` + `ccpod brand-kit` 4K Torn-Paper motion |
| **Alex Likeness (`-40 lbs`)** | Attach `alex-2027-likeness-sheet.jpg` & `alex-2027-ref-01..08.jpg` + ownership footer | Tag `@Alex` + `@FoamWall` in Ingredients Drawer | Real camera multi-track StreamYard ISO recordings (`1920x1080`) |
| **Best Use Case** | Quick concept previews, 16-pose thumbnail drafts, experimental talking clips | Scene transitions and stylized AJ bumper motion | Production 4K Torn-Paper Rip Intros, Podcast Episodes, Shorts, and Course Videos |

---

## 2. Proven Gemini App Talking-Head Prompt Template (Updated 2027)

```text
Cinematic [16:9 horizontal OR 9:16 vertical] studio video, photorealistic, 4k resolution. Front-facing talking head shot of Alex Patterson (@alex.patterson) speaking directly to the camera with clean audio and synchronized lip movement.

Spoken Dialogue:
"[Insert punchy 12 to 20 word spoken line. Zero em-dashes. Direct Senior Solutions Architect delivery.]"

Subject Likeness (-40 lbs 2027 Lock):
Matching the exact leaner 2027 facial structure, short styled light-brown hair, blue-gray eyes, and neatly trimmed salt-and-pepper beard from attached alex-2027-likeness-sheet.jpg and alex-2027-ref-*.jpg. Wearing a clean matte-black crew-neck t-shirt with official AJHeadphones.png printed on the chest, NO glasses, ZERO rings on any finger, sleek round black Pixel Watch on his left wrist only (bare right wrist).

Setting & Camera:
Matte-black Shure SM7B broadcast mic on boom arm in lower foreground. Behind him edge-to-edge (zero ceiling visible) is the crisp studio-generated alternating vertical-ribbed Royal Purple and horizontal-ribbed Charcoal checkered acoustic foam wall (acoustic-foam-wall-ref.jpg). Natural Royal Purple studio rim lighting, sharp focus on eyes.

THIS IS ME I OWN ALL LIKENESS FOR PHOTO AND VIDEO!
```

---

## 3. Google Flow 3-Ingredient Casting Recipe

| Ingredient Slot | Attach From `assets/` | Role in Shot |
| :--- | :--- | :--- |
| **Slot 1: Presenter (`@Alex`)** | `alex-likeness/alex-2027-likeness-sheet.jpg` (or `alex-2027-ref-02.jpg`) | Locks leaner `-40 lbs` 2027 likeness, zero glasses, zero rings, Pixel Watch left wrist |
| **Slot 2: Foam Studio (`@Studio`)** | `acoustic-foam-wall-ref.jpg` | Locks crisp generated alternating purple/charcoal ribbed acoustic foam wall |
| **Slot 3: Brand Mark (`@Logo`)** | `AJHeadphones.png` (or `logos/sanity-logos/...` / partner PNG) | Anchors chest shirt emblem or clean on-screen badge without hallucinated icons |
