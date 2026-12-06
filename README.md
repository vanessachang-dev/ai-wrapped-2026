# AI Wrapped

A Spotify Wrapped-style **17-card interactive year-in-review** built from your local **Claude Code** (`~/.claude`) and **Codex** (`~/.codex`) logs.

100% local data processing. Zero raw transcripts uploaded. Built for builders, vibe coders, and AI knowledge workers.

---

## What's Inside (17 Cards + 3-Tab Thermal Receipts)

- **Spotify Wrapped 2025/2026 Hybrid Aesthetic:** Audio-reactive topographic contour canvas, tactile risograph print grain, bold high-contrast colorways, kinetic tabular odometers, and spatial Z-axis transitions.
- **Built-in 118 BPM Beat-Synced Web Audio Groove** + tactile micro-SFX (with 1-tap mute).
- **The 17-Card Roster:**
  1. **Title Drop** · 2. **Intro Track** (first prompt of the year) · 3. **The Scale** (tokens, prompts, novels written) · 4. **Unbroken Streak** (daily equalizer heatmap)
  5. **Interactive Top Companion Quiz** · 6. **Top 5 Models** · 7. **Platform Sprint** (animated month-by-month race) · 8. **Top 5 Projects** (git worktrees collapsed)
  9. **Agent Army & Firepower** (commands, edits, MCP calls, subagent celebrity squad) · 10. **Peak Hours & 24h Radial Clock**
  11. **The Heat Index** (who took the most heat + Praise vs. Frustration pull-quotes) · 12. **Evolution of a Prompt** (Q1→Q4 depth arc, Taste vs. Plumbing, Learning Curve) · 13. **The Vibe-Coder Flex** (AI Drive Leverage ratio, Ship vs. Scratch, 1-Word Executive Commands) · 14. **Prompt DNA & Voice Tells**
  15. **Your Wildest Day** · 16. **AI Archetype + Flippable 3D Hardcover Book** · 17. **Final Share Card** (4 colorways + Native Mobile Story Share + PNG export)
- **3-Tab Thermal Receipts Drawer:** Monthly Jan–Dec ledger, **Rubber Duck vs. Shipyard** session split, and full **Frustration/Praise Triggers & 6 Prompt Categories**.
- **Social Media Ready:**
  - **Stories:** Tap **Share Story** on any card to export clean chrome-free 9:16 PNGs (opens the native Share Sheet on mobile).
  - **Reels:** Click **Reel** (or open `?reel=1`) for clean ~60-second auto-play screen recording with auto-quiz reveal and 3D book flip.
- **Privacy First (`Personal ↔ Safe-to-Share`):** Toggle live locally, or run `npm run build:public` to physically strip all `personal` strings and mask profanity before deploying publicly.

---

## Quick Start (Standalone)

```bash
git clone https://github.com/vanessachang-dev/ai-wrapped-2026.git
cd ai-wrapped-2026
npm install

# Preview immediately with fictional demo data:
npm run dev

# Or generate your own real local Wrapped (writes gitignored src/data/wrapped-data.json):
python3 scripts/extract_wrapped.py --year 2026 --name "Your Name" --safe-name "Builder"
npm run dev
```

### Extractor Options

```bash
python3 scripts/extract_wrapped.py \
  --year 2026 \
  --name "Your Name" \
  --safe-name "Builder" \
  --exclude "therapy,client-secret,private-folder"
```

| Flag | Default | Description |
| :--- | :--- | :--- |
| `--year` | Current year | Target calendar year to analyze |
| `--name` | `You` | Name shown in Personal Mode |
| `--safe-name` | `Builder` | Name shown in Safe-to-Share Mode |
| `--tz` | System local TZ | Optional IANA timezone (e.g. `America/New_York`) |
| `--exclude` | `therapy,medical,passwords,secrets,sealed` | Comma-separated keywords/paths to skip completely |
| `--claude-dir` | `~/.claude` | Custom Claude Code directory |
| `--codex-dir` | `~/.codex` | Custom Codex directory |

---

## Install as an Agent Skill or Antigravity Plugin

This repository ships as a **multi-harness bundle**—one repo works everywhere:

### Option 1: Cross-Agent Skill (Claude Code, Codex, Antigravity, Cursor)
```bash
npx skills add vanessachang-dev/ai-wrapped-2026
```
Then simply ask your agent: *"Generate my 2026 AI Wrapped."*

### Option 2: Native Antigravity Plugin
Install directly from this repo (includes canonical `plugin.json`, `assets/logo.svg`, and `skills/ai-wrapped/SKILL.md`), or copy into `~/.gemini/config/plugins/ai-wrapped/`.

---

## Publishing Safely to the Web

Never deploy `dist/` publicly if you want your project names or uncensored triggers kept private. Instead, run:

```bash
npm run build:public
```

This creates `dist-public/` with every `personal` field physically replaced by its `safe` alias and locks the UI to Safe-to-Share Mode—while keeping your local `src/data/wrapped-data.json` completely intact. Deploy `dist-public/` to `here.now`, Vercel, Netlify, or Cloudflare Pages.

## License

MIT
