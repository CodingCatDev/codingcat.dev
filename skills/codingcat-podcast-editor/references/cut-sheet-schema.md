# Editorial Cut Sheet JSON Schema (`out/editorial-cut-sheet.json`)

Write this JSON file into `<episode_dir>/out/editorial-cut-sheet.json` and run:

```bash
/home/alex/codingcat-podcast-studio/.venv/bin/ccpod apply-plan "<episode_dir>" "<episode_dir>/out/editorial-cut-sheet.json"
/home/alex/codingcat-podcast-studio/.venv/bin/ccpod audit-edit "<episode_dir>"
/home/alex/codingcat-podcast-studio/.venv/bin/ccpod resolve-build "<episode_dir>"
/home/alex/codingcat-podcast-studio/.venv/bin/ccpod render "<episode_dir>" --workers 4
```

## Schema Contract

```json
{
  "ai_source": "editorial-skill",
  "edit_profile": "alex_aggressive",
  "opener": {
    "cold_open_start": 1639.7,
    "cold_open_end": 1658.2,
    "cold_open_quote": "Clean complete sentence quote from the transcript.",
    "cold_open_clips": [
      {
        "start": 1639.7,
        "end": 1658.2,
        "quote": "Clean complete sentence quote from the transcript."
      }
    ],
    "alex_hook_script": "Short 10 to 15s direct-to-camera framing script for Alex.",
    "main_start_sec": 825.0,
    "main_end_sec": 3330.0,
    "main_start_reason": "Starts cleanly on Alex's opening intro after backstage prep."
  },
  "pickups": {
    "midroll_insert_sec": 1765.0,
    "midroll_script": "Short 15s mid-roll sponsor bridge placed between 30% and 45% of kept runtime."
  },
  "editorial_cuts": [
    {
      "start": 890.0,
      "end": 925.0,
      "category": "warm_up",
      "mode": "hard_cut",
      "reason": "Rule 2: Cut post-intro warm-up chit-chat to jump straight into technical thesis.",
      "quote": "first ~10 words of cut"
    }
  ],
  "chapters": [
    {
      "start": 825.0,
      "title": "Intro & Episode Core Architecture",
      "summary": "1 concise sentence describing this topic.",
      "has_code_demo": false
    }
  ],
  "diagrams": [
    {
      "id": "diagram_01_comparison",
      "start": 1020.0,
      "end": 1027.0,
      "topology": "comparison",
      "title": "Specific Comparison From Transcript",
      "subtitle": "Concise subtitle grounded in episode discussion",
      "left_label": "PREVIOUS APPROACH",
      "right_label": "NEW ARCHITECTURE",
      "nodes": [
        "Left node 1",
        "Left node 2",
        "Left node 3",
        "Right node 1",
        "Right node 2",
        "Right node 3"
      ]
    }
  ],
  "mentioned_tools": [
    {
      "id": "tool_01_slug",
      "start": 1410.0,
      "end": 1415.0,
      "tag": "MENTIONED TOOL",
      "title": "Tool Name",
      "subtitle": "codingcat.dev/topics"
    }
  ],
  "shorts": [
    {
      "id": "short_01",
      "title": "Punchy Vertical Short Title",
      "hook_caption": "3 TO 6 WORD HOOK",
      "start": 1190.0,
      "end": 1245.0,
      "layout": "split_vertical",
      "why_it_works": "Hook -> Tension -> Payoff rationale."
    }
  ],
  "packaging": {
    "core_promise": "One-sentence developer promise for the episode.",
    "title_options": ["Title 1 (<65 chars)", "Title 2", "Title 3"],
    "thumbnail_concepts": ["Option A2 Torn-Paper concept 1", "Concept 2", "Concept 3"],
    "thumbnail_prompt": "Option A2 Torn-Paper + Crisp Generated Acoustic Foam + -40 lbs Alex cover prompt.",
    "youtube_description": "Ready-to-paste YouTube description with clean chapters and codingcat.dev links.",
    "pinned_comment": "Engaging developer question for comments.",
    "sanity_show_notes_md": "Full Markdown show notes with a Markdown comparison table and zero em-dashes.",
    "tags": ["Tag1", "Tag2", "CodingCat.dev"]
  }
}
```
