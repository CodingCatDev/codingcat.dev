# YouTube 100K Growth Metrics & Diagnostic Triggers (`youtube-100k-metrics.md`)

Data sources: `/home/alex/codingcat-social-agent/performance-insights.md`, `/home/alex/codingcat-social-agent/optimize-youtube-100k-funnel.mjs`, Plushcap MCP (`get_youtube_leaderboard`), and daily.dev MCP (`getSquadsByIdAnalytics`).

---

## 1. Quarterly Milestone Scorecard (`62.5K -> 100,000+` in 2027)

| Metric | Baseline (Dec 2026) | Q1 2027 | Q2 2027 | Q3 2027 | Q4 2027 Target |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Total Subscribers** | `62,500` | `68,000` | `78,000` | `90,000` | **`100,000+`** |
| **Net Monthly Sub Growth** | `-64` (`+40` / `-104`) | `+1,800/mo` | `+3,300/mo` | `+4,000/mo` | **`+3,500+/mo`** |
| **Average View Duration (AVD)** | `53s` | `2m 30s+` | `3m 30s+` | `4m 00s+` | **`4m 30s+`** |
| **Average View Percentage (AVP)** | `13.18%` | `30%+` | `38%+` | `42%+` | **`45%+`** |
| **Longform CTR (First 48h)** | Uninstrumented | `5.0%+` | `5.8%+` | `6.2%+` | **`6.5%+`** |
| **Flagship Cadence (`public`)** | Irregular / mixed | `1/wk` + `3` Shorts | `2/wk` + `4` Shorts | `2/wk` + `5` Shorts | **`2/wk` + `5` Shorts** |

---

## 2. Diagnostic Triggers (What the Marketing Strategist Recommends Automatically)

| Observed Signal | Root Cause Diagnosis | Immediate Action Recommended to Alex |
| :--- | :--- | :--- |
| **48h CTR `< 4.5%`** | Thumbnail text too dense, weak curiosity gap, or title repeats thumbnail words | Swap in Thumbnail Variant B/C from Brand Designer + sharpen title tension |
| **30s Intro Retention `< 60%`** | Slow preamble, greetings, or buried demo payoff | Trim intro in Resolve / YouTube Editor; re-cut with proof-first `0` to `5s` hook |
| **Net Subs Negative After Upload** | Off-niche topic, batch sub-lesson leak, or synthetic voice fatigue | Audit upload privacy (`unlisted` + `notifySubscribers=false` for lessons) & double down on tight Google/Cloudflare wedge |
| **High Views, Low Subs (`< 0.5%` sub conv)** | Missing mid-video value frame or weak playlist bridge | Run `optimize-youtube-100k-funnel.mjs` check: ensure pinned `?sub_confirmation=1` + next-video playlist link |
| **Plushcap Competitor Outlier (`>3x` median views)** | Emerging Google AI / Cloudflare pain point spiking across X & YouTube | Fast-track to Monday Intelligence Brief as top Priority Flagship Build |
