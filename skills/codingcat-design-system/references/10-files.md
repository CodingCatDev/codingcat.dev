# 10. Files & Templates: Tokens, Theme CSS & Schemas

This module documents the machine-readable token files and content templates in the repository.

## 1. W3C Design Tokens (`tokens/tokens.json`)
Located at `tokens/tokens.json`, structured according to the W3C Design Tokens Community Group format (`$value`, `$type`, `$description`).

| Top-Level Group | Key Paths | Description |
| :--- | :--- | :--- |
| `color.light.bg` | `chalk` (`#FAF9FC`), `canvas` (`#F5F3FB`), `paper` (`#FFFFFF`), `deep` (`#2A1155`) | Light Warm Chalkboard paper surfaces |
| `color.dark.bg` | `plumDark` (`#1D1528`), `surface` (`#281E36`), `card` (`#332645`), `deep` (`#140E1C`) | Dark Warm Plum-Charcoal surfaces (zero cyber-slate `#0B1326`) |
| `color.light.accent` | `washiMint` (`#86EFAC`), `stampMintBg` (`#DCFCE7`), `inkCoral` (`#F87171`), `coralBg` (`#FEE2E2`) | Layered Non-Yellow Emphasis Kit accents |
| `color.dark.brand` | `violet` (`#7C3AED`), `violetLip` (`#4C1D95`), `candy` (`#C084FC`) | Primary interactive buttons & borders |
| `typography.fontFamily` | `display` (`Plus Jakarta Sans`), `sans` (`Inter`), `mono` (`JetBrains Mono` code/endpoints/shortcuts only), `hand` (`Virgil` diagrams only) | Canonical 4-font system |
| `radius` | `handBorder`, `handBorderRect`, `xl`, `2xl`, `3xl`, `full` | Hand-sketched corner radius scale |
| `shadow` | `sketchLight`, `sketchDark`, `tactileBtnDark`, `glowPurple` | Hard-offset chalkboard elevation tokens |

## 2. Tailwind CSS v4 Theme Variables (`tokens/theme.css`)
Located at `tokens/theme.css`, exporting `:root` and `.dark` CSS variables (`--cc-bg-primary`, `--cc-surface`, `--cc-card`, `--cc-purple-primary`, `--cc-washi-mint`, `--cc-ink-coral`, `--cc-coral-bg`, `--cc-stamp-mint-bg`, `--cc-shadow-card`, `--cc-glow-purple`).
