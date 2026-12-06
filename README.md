# AI Wrapped 2026

A Spotify Wrapped-style **17-card interactive year-in-review** for **ChatGPT**, **Claude.ai**, **Claude Code**, and **Codex**.

**No coding required** for ChatGPT & Claude.ai users—just drop your data export `.zip` or `conversations.json` right into the browser. Everything runs **100% locally in your browser tab**; your chats are never uploaded anywhere.

---

## Option A: Zero-Code Web Generator (ChatGPT & Claude.ai — No Terminal Needed!)

1. **Export your chats (30 seconds):**
   - **ChatGPT:** Profile icon → **Settings → Data Controls → Export Data** → download the `.zip` from your email.
   - **Claude.ai:** Profile icon → **Settings → Privacy → Export Data** → download the `.zip` from your email.
2. **Open the AI Wrapped Generator** (live web link, or run `npm install && npm run dev` locally).
3. **Drag & drop** your `.zip` or `conversations.json` (one or both!) → pick your name, year, and any private words to skip → click **Generate My AI Wrapped**.
4. **Share like Spotify:**
   - **Stories:** Tap **Share Story** on any card (or pick from 4 colorways on Card 17) to export clean chrome-free 9:16 PNGs via your phone's Share Sheet.
   - **Reels:** Click **Reel** (or add `?reel=1` to the URL) for a clean ~60-second auto-play vertical run ready to screen-record.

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

## What's Inside (17 Cards + 3-Tab Thermal Receipts)

- **Spotify Wrapped 2025/2026 Aesthetic:** Audio-reactive topographic contours, risograph grain, bold colorways, kinetic odometers, and 118 BPM beat-synced Web Audio groove.
- **12-Card Tight Cut (~38s Reel) + Built-in 🔥 Roasted Edition (`?vibe=roast`):**
  1. **Title Drop** · 2. **The Scale** · 3. **Unbroken Streak** · 4. **Top Companion Quiz** · 5. **Platform Sprint** · 6. **Top 5 Projects/Themes** · 7. **Agent Army & Firepower** · 8. **24h Peak Clock** · 9. **The Heat Index** (Praise vs. Frustration pull-quotes) · 10. **Evolution × Vibe-Coder Flex** (Q1→Q4 depth climb, AI Leverage, Ship Bias, 1-Word Commands, Learning Curve) · 11. **Archetype + Flippable 3D Book** · 12. **4-Colorway Share Card**.
- **Classic ↔ 🔥 Roasted Switcher:** Flip live between Classic Spotify Wrapped and an unhinged comedy Roast Edition (`?vibe=roast` or `?vibe=roast&reel=1`)—full savage comedian energy in Personal Mode and sharp PG-13 snark in Safe-to-Share Mode.
- **3-Tab Receipts Drawer:** Monthly ledger, **Rubber Duck vs. Shipyard + Deep Cuts Archive** (First Prompt, Top 5 Models, Wildest Day, Voice DNA), and full **Frustration/Praise Triggers & 6 Prompt Categories**.
- **Privacy First:** Run `npm run build:public` before publishing your own Wrapped online—it physically strips all `personal` strings and masks profanity into `dist-public/` while keeping your local `wrapped-data.json` untouched and gitignored.

## License

MIT
