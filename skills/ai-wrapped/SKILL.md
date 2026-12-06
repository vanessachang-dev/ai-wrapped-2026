---
name: ai-wrapped
description: Generate a Spotify Wrapped-style 17-card interactive year-in-review from local Claude Code and Codex logs with audio, Reel auto-play, Story PNG sharing, and Safe-to-Share privacy controls. Use when the user asks to create their AI Wrapped, year-in-review, coding stats recap, or Spotify Wrapped for AI interactions.
---

# AI Wrapped

Build a 100% local, privacy-first, 17-card Spotify Wrapped experience from a user's Claude Code (`~/.claude`) and Codex (`~/.codex`) interaction history.

## Privacy Guardrails

- Process all logs locally. Raw transcripts must never be copied into `src/` or published bundles.
- Before extracting, ask the user for any sensitive folders, topics, or repos to exclude (pass via `--exclude`).
- Always show a concise **Data Review Gate** (totals, top projects, Personal vs. Safe aliases) before publishing any public URL.
- For public sharing, always run `npm run build:public`, which physically strips `personal` strings and masks profanity into `dist-public/`.

## Workflow

1. **Confirm Scope**: Ask the user which sources to scan (Claude Code, Codex, or both), target year (default: current year), display name, and any folders/projects to exclude.
2. **Extract Local Stats**: Run the bundled privacy-first extractor from the repo root:
   ```bash
   python3 scripts/extract_wrapped.py \
     --year 2026 \
     --name "Your Name" \
     --safe-name "Builder" \
     --exclude "therapy,private-client"
   ```
   This writes a gitignored `src/data/wrapped-data.json` containing only aggregate stats and sanitized highlights.
3. **Review Gate**: Summarize headline stats and Top 5 project `personal` ↔ `safe` mappings for user approval; edit `src/data/wrapped-data.json` if the user wants custom project aliases or book title tweaks.
4. **Build & Preview**:
   ```bash
   npm install
   npm run dev
   ```
   Verify the 17-card 9:16 experience locally (including Personal ↔ Safe toggle, Quiz, Platform Sprint, 3D Book flip, and 3-tab Receipts drawer).
5. **Share & Export**:
   - **Stories**: Tap **Share Story** on any card (or pick a colorway on Card 17) to export clean chrome-free 9:16 PNGs via the native Share Sheet / download.
   - **Reels**: Open `?reel=1` (or click **Reel**) for clean ~60s auto-play screen recording.
   - **Public Web Deploy**: Run `npm run build:public` and publish `dist-public/` (never `dist/`) to any static host (`here.now`, Vercel, Netlify, Cloudflare Pages).
