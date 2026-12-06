---
name: ai-wrapped
description: Generate a Spotify Wrapped-style 17-card interactive year-in-review from ChatGPT, Claude.ai web exports, Claude Code, or Codex logs—either via zero-code browser drag-and-drop or local Python extraction. Use when the user asks to create their AI Wrapped, year-in-review, or Spotify Wrapped for AI interactions.
---

# AI Wrapped

Build a 100% local, privacy-first, 17-card Spotify Wrapped experience from **ChatGPT**, **Claude.ai**, **Claude Code**, or **Codex** history.

## Privacy Guardrails

- Process all chats 100% locally (either client-side in the browser or via local Python). Never upload raw transcripts.
- Always confirm exclusion keywords (`--exclude` or the in-app exclusion box) before generating.
- Always run `npm run build:public` before deploying a personal Wrapped publicly so `personal` fields and uncensored triggers are stripped from `dist-public/`.

## Workflows

### Path A — Non-Coder / ChatGPT & Claude.ai Web Users (Zero Terminal)
Direct the user to open the app (`npm run dev` or the hosted generator URL) and drag-and-drop their `.zip` or `conversations.json` export from ChatGPT (`Settings → Data Controls → Export Data`) or Claude.ai (`Settings → Privacy → Export Data`). Everything parses client-side in seconds.

### Path B — Terminal / Claude Code / Codex / Mixed Sources
1. Run the local extractor:
   ```bash
   python3 scripts/extract_wrapped.py \
     --year 2026 \
     --name "Your Name" \
     --safe-name "Builder" \
     --exclude "therapy,private-client"
   ```
   Optionally include web exports with `--chatgpt-export <path>` and/or `--claude-web-export <path>`.
2. Show the user a concise **Data Review Gate** (headline stats + Top 5 `personal` ↔ `safe` project aliases).
3. Launch with `npm install && npm run dev`, and share via **Share Story** PNGs or **Reel Mode** (`?reel=1`).
