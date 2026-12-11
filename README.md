# AI Wrapped 2026

A Spotify Wrapped-style **15-card interactive year-in-review** for **ChatGPT**, **Claude.ai**, **Claude Code**, and **Codex**.

**No coding required** for ChatGPT & Claude.ai users—just drop your data export `.zip` or `conversations.json` right into the browser. Everything runs **100% locally in your browser tab**; your chats are never uploaded anywhere.

---

## Option A: Zero-Code Web Generator (ChatGPT & Claude.ai — No Terminal Needed!)

1. **Export your chats (30 seconds):**
   - **ChatGPT:** Profile icon → **Settings → Data Controls → Export Data** → download the `.zip` from your email.
   - **Claude.ai:** Profile icon → **Settings → Privacy → Export Data** → download the `.zip` from your email.
2. **Open the AI Wrapped Generator** (live web link, or run `npm install && npm run dev` locally).
3. **Drag & drop** your `.zip` or `conversations.json` (one or both!) → pick your name, year, optional private words to skip, and optional **"Roast Me About..."** chips → click **Generate My AI Wrapped**.
4. **Toggle Regular vs. 🔥 Roast Mode & Share like Spotify:**
   - **🔥 Roast Mode:** Tap **Roast** in the top bar (or add `?roast=1`) anytime to flip between your classic 15-card Wrapped and a sharp pop-culture Roast cut (complete with Fire Blaze + table-flip reaction on the Heat Index and a dynamic pulsing **Company Heart Badge** on Card 05 & Card 06).
   - **Stories:** Tap **Share Story** on any card (or pick from 4 colorways on Card 15) to export clean chrome-free 9:16 PNGs via your phone's Share Sheet.
   - **Reels:** Click **Reel** (or add `?reel=1` or `?roast=1&reel=1` to the URL) for a clean ~60-second auto-play vertical run ready to screen-record.

---

## Option B: Terminal / Vibe Coders (Claude Code, Codex, or Mixed Exports)

```bash
git clone https://github.com/vanessachang-dev/ai-wrapped-2026.git
cd ai-wrapped-2026
npm install

# Generate from local Claude Code (~/.claude), Codex (~/.codex), and/or web exports:
python3 scripts/extract_wrapped.py \
  --year 2026 \
  --name "Your Name" \
  --safe-name "Builder" \
  --exclude "therapy,private-client"

# Optional: include ChatGPT / Claude.ai web exports alongside local coding logs:
python3 scripts/extract_wrapped.py \
  --chatgpt-export ~/Downloads/chatgpt-export.zip \
  --claude-web-export ~/Downloads/claude-export.zip

npm run dev
```

---

## Option C: Install as an Agent Skill or Antigravity Plugin

- **Cross-Agent Skill (Claude Code, Codex, Antigravity, Cursor):**
  ```bash
  npx skills add vanessachang-dev/ai-wrapped-2026
  ```
  Then ask your agent: *"Generate my 2026 AI Wrapped."*
- **Native Antigravity Plugin:** Includes canonical [plugin.json](plugin.json), [assets/logo.svg](assets/logo.svg), and [skills/ai-wrapped/SKILL.md](skills/ai-wrapped/SKILL.md).

---

## What's Inside (15 Cards + 4-Tab Thermal Receipts)

- **Spotify Wrapped 2025/2026 Aesthetic:** Audio-reactive topographic contours, risograph grain, bold colorways, kinetic odometers, and 118 BPM beat-synced Web Audio groove.
- **15 Bespoke Cards:** Title Drop · Intro Track · Scale & Novels Written · Unbroken Streak Heatmap · Top 5 Models (with pulsing Company Heart Badge) · Monthly Platform Sprint · **What You Built** (By The Numbers + Live & Shipped vs. Evolved / RIP for coders, or **Recurring Obsessions vs. 1-Day Rabbit Holes** for ChatGPT / Claude.ai exports) · **Driver vs. Passenger** (Pushback & Steering vs. Rubber-Stamping, WTF/Why? checks, Think-Partner Ratio, and Turns to Answer) · **Prompt Evolution** (Q1→Q4 arc, Taste vs. Plumbing, Learning Curve) · **The Heat Index** (Praise vs. Frustration pull-quotes) · Prompt DNA · 24h Peak Clock · Wildest Day · AI Archetype + Flippable 3D Book · 4-Colorway Share Card.
- **4-Tab Receipts Drawer:** Monthly ledger, **Builds / Threads** breakdown, **Rubber Duck vs. Shipyard** session split, and full **Frustration/Praise Triggers & 6 Prompt Categories**.
- **Privacy First:** Run `npm run build:public` before publishing your own Wrapped online—it physically strips all `personal` strings and masks profanity into `dist-public/` while keeping your local `wrapped-data.json` untouched and gitignored.

## License

MIT
