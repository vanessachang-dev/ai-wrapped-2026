---
name: ai-wrapped
description: Generate a Spotify Wrapped-style 17-card interactive year-in-review (with regular and Roast Mode toggle) from ChatGPT, Claude.ai web exports, Claude Code, or Codex logs—either via zero-code browser drag-and-drop or local Python extraction. Use when the user asks to create their AI Wrapped, roast their AI usage, or build a Spotify Wrapped for AI interactions.
---

# AI Wrapped

Build a 100% local, privacy-first, 17-card Spotify Wrapped experience from **ChatGPT**, **Claude.ai**, **Claude Code**, or **Codex** history—with a 1-tap **🔥 Roast Mode** toggle built right in.

## Privacy Guardrails

- Process all chats 100% locally (either client-side in the browser or via local Python). Never upload raw transcripts.
- Always confirm exclusion keywords (`--exclude` or the in-app exclusion box) before generating.
- Never guess sensitive or medical traits from raw chat logs. Only weave personal quirks into Roast Mode when the user explicitly opts in.
- Always run `npm run build:public` before deploying a personal Wrapped publicly so `personal` fields and uncensored triggers are stripped from `dist-public/`.

## Workflows

### Path A — Non-Coder / ChatGPT & Claude.ai Web Users (Zero Terminal)
Direct the user to open the app (`npm run dev` or the hosted generator URL), drop their `.zip` or `conversations.json` from ChatGPT (`Settings → Data Controls → Export Data`) or Claude.ai (`Settings → Privacy → Export Data`), optionally select `"Roast Me About..."` chips, and click **Generate My AI Wrapped**.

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
2. Show a concise **Data Review Gate** (headline stats + Top 5 `personal` ↔ `safe` project aliases).
3. **Optional Custom Roast Mode**: Ask if the user wants a custom roast persona/voice and any opt-in personal quirks to weave in. Pitch 3 short sample cards grounded strictly in their verified `wrapped-data.json` for approval before updating `src/data/roastEngine.ts`.
4. Launch with `npm install && npm run dev`, and share via **Share Story** PNGs, **🔥 Roast Mode** (`?roast=1`), or **Reel Mode** (`?reel=1`).
