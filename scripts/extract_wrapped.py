#!/usr/bin/env python3
"""Privacy-first, cross-platform AI Wrapped data extractor for Claude Code & Codex logs."""

from __future__ import annotations

import argparse
import datetime
import glob
import json
import os
import re
import sqlite3
import zipfile
from collections import Counter, defaultdict
from pathlib import Path
from typing import Any
from zoneinfo import ZoneInfo

DEFAULT_EXCLUDES = ("therapy", "medical", "passwords", "secrets", "sealed")

MONTH_NAMES = [
    "Jan", "Feb", "Mar", "Apr", "May", "Jun",
    "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
]

SAFE_PROJECT_ALIASES = [
    ("Core App", "Primary Application", "Shipping features and iterating across core workflows."),
    ("Internal Tool", "Developer Tooling", "Building internal automation and productivity scripts."),
    ("Web Project", "Web & Frontend", "Crafting interfaces, pages, and user-facing flows."),
    ("Workspace Ops", "Agent Infrastructure", "Wiring skills, hooks, configs, and orchestration."),
    ("Knowledge Base", "Docs & Writing", "Organizing notes, specs, drafts, and structured docs."),
    ("Data Pipeline", "Data & Automation", "Processing feeds, transforms, and scheduled jobs."),
    ("Voice & Media", "Media Tooling", "Experimenting with audio, realtime, and media workflows."),
    ("CLI Utility", "Command-Line Tool", "Fast terminal utilities and developer ergonomics."),
    ("Design Lab", "UI Prototype", "Exploring visual systems, motion, and layout ideas."),
    ("Side Project", "Experimental Build", "Weekend prototypes and creative exploration."),
]

PROJECT_ACCENTS = [
    "#1ED760", "#8B5CF6", "#F59E0B", "#EC4899", "#06B6D4",
    "#10B981", "#F97316", "#6366F1", "#14B8A6", "#EAB308",
]

MODEL_ACCENTS_CLAUDE = ["#D97706", "#EC4899", "#F59E0B", "#8B5CF6", "#A78BFA", "#38BDF8"]
MODEL_ACCENTS_CODEX = ["#1ED760", "#10B981", "#06B6D4", "#14B8A6", "#22D3EE", "#34D399"]

TECH_ACRONYMS = {
    "API", "APIS", "UI", "UX", "URL", "URLS", "CLI", "SDK", "MCP", "JSON", "YAML", "SQL",
    "CSS", "HTML", "HTTP", "HTTPS", "REST", "SSE", "LLM", "LLMS", "AI", "OS", "VPS",
    "SSH", "DNS", "SSL", "TLS", "NPM", "PNPM", "JSX", "TSX", "TS", "JS", "PY", "DB",
    "PR", "PRS", "CI", "CD", "ENV", "ID", "IDS", "UUID", "PDF", "PNG", "SVG", "MP4",
    "CSV", "MD", "README", "TODO", "FIXME", "NOTE", "IMPORTANT", "CRITICAL", "OK",
    "PT", "LA", "ET", "UTC", "ISO", "GPT", "NLP", "PRD", "MVP", "ICP", "SEO", "CTA",
    "HEAD", "EOF", "UTF", "DOM", "RAM", "CPU", "GPU", "IOS", "MAC", "AM", "PM",
    "Q1", "Q2", "Q3", "Q4", "VS", "DIY", "ASAP", "FYI", "OMG", "WTF", "LOL",
    "RLS", "AUTH", "JWT", "CORS", "CRUD", "AWS", "GCP", "EC2", "SELECT", "FROM", "WHERE",
    "NULL", "TRUE", "FALSE", "AND", "NOT", "FOR", "CREATE", "TABLE", "INSERT", "UPDATE",
    "DELETE", "DEFAULT", "TEXT", "INTEGER", "GET", "POST", "PUT", "PATCH", "OPTIONS",
    "ERROR", "WARN", "INFO", "DEBUG", "CONST", "TYPE", "LOCALHOST", "PROD", "DEV", "STAGING",
    "STDOUT", "STDERR", "STDIN", "ARGS", "KWARGS", "PATH", "HOME", "USER", "ROOT", "BASH",
    "ZSH", "NODE", "NEXT", "VITE", "TAILWIND", "REACT", "CODEX", "CLAUDE", "OPUS", "SONNET",
    "HAIKU", "FABLE", "SOL", "LUNA", "ASTRA", "TERRA", "VERCEL", "DOCKER", "YAML", "TOML",
}

PRAISE_PATTERNS = [
    ("amazing", r"\bamazing\b"),
    ("perfect", r"\bperfect\b"),
    ("fire", r"\bfire\b"),
    ("looks great", r"\blooks?\s+great\b"),
    ("love this", r"\blove\s+(this|it)\b"),
    ("awesome", r"\bawesome\b"),
    ("sick", r"\bsick\b"),
    ("brilliant", r"\bbrilliant\b"),
    ("so good", r"\bso\s+good\b"),
    ("nailed it", r"\bnailed\s+it\b"),
    ("works great", r"\bworks?\s+great\b"),
    ("super clean", r"\b(super|looks|very|so)\s+clean\b"),
]

FRUSTRATION_PATTERNS = [
    ("wrong", "wrong", r"\bwrong\b"),
    ("broken", "broken", r"\bbroken\b"),
    ("why", "why", r"\bwhy\s+(is|are|did|does|the|won'?t|can'?t)\b"),
    ("shit", "sh*t", r"\bshit\b"),
    ("fuck", "f**k", r"\bfuck\b"),
    ("hate", "hate", r"\bhate\b"),
    ("fucking", "f***ing", r"\bfucking\b"),
    ("doesn't work", "doesn't work", r"\bdoesn'?t\s+work\b"),
    ("sucks", "sucks", r"\bsucks?\b"),
    ("stupid", "stupid", r"\bstupid\b"),
    ("not working", "not working", r"\bnot\s+working\b"),
    ("hell", "h*ll", r"\b(what\s+the\s+hell|the\s+hell)\b"),
    ("damn", "d*mn", r"\bdamn\b"),
    ("annoying", "annoying", r"\bannoying\b"),
    ("wtf", "wtf", r"\bwtf\b"),
]

CATEGORY_META: list[tuple[str, str, str]] = [
    ("Building & Shipping", "build", "#1ED760"),
    ("Knowledge & Thinking", "taste", "#EC4899"),
    ("Design & Vibe-Tweaking", "taste", "#8B5CF6"),
    ("Ops & Agent Orchestration", "plumbing", "#06B6D4"),
    ("Learning & Asking Why", "learn", "#F59E0B"),
    ("Debugging & Fixing", "plumbing", "#FF5A36"),
]


def is_skipped(text: str | None, exclude_tokens: tuple[str, ...]) -> bool:
    if not text or not exclude_tokens:
        return False
    low = text.lower()
    return any(tok in low for tok in exclude_tokens)


def format_tokens(n: int) -> str:
    if n >= 1_000_000_000:
        return f"{n / 1_000_000_000:.1f}B"
    if n >= 1_000_000:
        return f"{n / 1_000_000:.1f}M"
    if n >= 1_000:
        return f"{n / 1_000:.1f}K"
    return str(n)


def format_hour(h: int) -> str:
    if h == 0:
        return "12 AM"
    if h < 12:
        return f"{h} AM"
    if h == 12:
        return "12 PM"
    return f"{h - 12} PM"


def format_display_date(d: datetime.date | datetime.datetime) -> str:
    return f"{d.strftime('%B')} {d.day}, {d.year}"


def format_display_time(dt: datetime.datetime) -> str:
    hr12 = (dt.hour % 12) or 12
    ampm = "AM" if dt.hour < 12 else "PM"
    tz_abbr = dt.tzname() or "Local"
    return f"{hr12}:{dt.minute:02d} {ampm} {tz_abbr}"


def format_model_name(model_id: str) -> str:
    """Turn raw model identifiers into clean human-readable display names."""
    if not model_id or model_id == "unknown":
        return "Unknown Model"
    # Strip trailing YYYYMMDD date suffix (e.g. claude-opus-4-5-20251101 -> claude-opus-4-5)
    cleaned = re.sub(r"-\d{8}$", "", model_id.strip())
    low = cleaned.lower()
    if low.startswith("claude-"):
        rest = cleaned[7:]
        rest = re.sub(r"-(\d+)-(\d+)$", r" \1.\2", rest)
        rest = re.sub(r"-(\d+)$", r" \1", rest)
        parts = [p.capitalize() if not re.match(r"^\d", p) else p for p in rest.replace("-", " ").split()]
        return "Claude " + " ".join(parts)
    if low.startswith("gpt-"):
        parts = cleaned.split("-")
        head = "GPT-" + parts[1] if len(parts) > 1 else "GPT"
        tail = " ".join(p.capitalize() for p in parts[2:])
        return f"{head} {tail}".strip()
    if re.match(r"^o\d+", low):
        parts = cleaned.split("-")
        return " ".join([parts[0].lower(), *(p.capitalize() for p in parts[1:])]).strip()
    if low == "codex-auto-review":
        return "Codex Auto Review"
    return " ".join(p.capitalize() for p in re.split(r"[-_]+", cleaned))


def collapse_project(raw_path: str | None, home_dir: Path, git_origin: str | None = None) -> str | None:
    """Collapse git worktrees into parent repo names and drop generic umbrella or temp directories."""
    if not raw_path:
        return None
    p = raw_path.strip().replace("\\", "/").rstrip("/")
    if not p:
        return None

    # Collapse Claude Code / git worktrees
    if "/.claude/worktrees/" in p:
        p = p.split("/.claude/worktrees/")[0]
    if "--claude-worktrees-" in p:
        p = p.split("--claude-worktrees-")[0]

    low = p.lower()
    if any(
        marker in low
        for marker in (
            "/private/var/folders/",
            "/var/folders/",
            "/tmp/",
            "appdata/local/temp",
            "scratch-workspaces",
            "/documents/codex/",
            "/.codex/.chatgpt-projects/",
        )
    ):
        return None

    if git_origin:
        m = re.search(r"/([^/]+?)(?:\.git)?$", git_origin.strip())
        if m:
            repo = m.group(1)
            if repo and not repo.startswith("scratch-"):
                return repo

    home_str = str(home_dir).replace("\\", "/").rstrip("/")
    generic_dirs = {
        "",
        "/",
        home_str,
        f"{home_str}/Developer",
        f"{home_str}/Developer/projects",
        f"{home_str}/Projects",
        f"{home_str}/projects",
        f"{home_str}/Documents",
        f"{home_str}/Desktop",
        f"{home_str}/Code",
        f"{home_str}/code",
        f"{home_str}/src",
        f"{home_str}/workspace",
        "/Users",
        "/home",
    }
    if p in generic_dirs or p.lower() in {g.lower() for g in generic_dirs}:
        return None

    base = p.rsplit("/", 1)[-1]
    if not base or base.startswith("scratch-") or base in (".", ".."):
        return None
    return base


def build_safe_project_map(ranked_keys: list[str]) -> dict[str, tuple[str, str, str, str]]:
    """Map real project names -> (safe_name, category, personal_tagline, safe_tagline)."""
    mapping: dict[str, tuple[str, str, str, str]] = {}
    for idx, pkey in enumerate(ranked_keys):
        alias_safe, cat, safe_tag = SAFE_PROJECT_ALIASES[idx % len(SAFE_PROJECT_ALIASES)]
        if idx >= len(SAFE_PROJECT_ALIASES):
            alias_safe = f"Project {idx + 1:02d}"
        pers_tag = f"Active iterations and builds across {pkey}."
        mapping[pkey] = (alias_safe, cat, pers_tag, safe_tag)
    return mapping


def project_dual(key: str | None, safe_map: dict[str, tuple[str, str, str, str]]) -> dict[str, str]:
    if not key:
        return {"personal": "Workspace", "safe": "Workspace"}
    if key in safe_map:
        return {"personal": key, "safe": safe_map[key][0]}
    return {"personal": key, "safe": "Side Project"}


def classify_prompt(low: str) -> str:
    if re.search(
        r"\b(how\s+does|how\s+do|why\s+does|why\s+did|explain|what\s+is|what\s+are|teach\s+me|walk\s+me\s+through|help\s+me\s+understand|difference\s+between)\b",
        low,
    ):
        return "Learning & Asking Why"
    if re.search(
        r"\b(fix|bug|error|broken|fail|failing|failed|crash|issue|debug|stuck|not\s+working|doesn'?t\s+work|traceback|exception|404|500|typeerror)\b",
        low,
    ):
        return "Debugging & Fixing"
    if re.search(
        r"\b(design|ui|ux|layout|color|font|padding|margin|spacing|animation|style|css|tailwind|looks?|vibe|aesthetic|responsive|mobile|card|hero|typography|visual|align)\b",
        low,
    ):
        return "Design & Vibe-Tweaking"
    if re.search(
        r"\b(deploy|vps|ssh|docker|cron|daemon|webhook|tmux|git|worktree|merge|branch|pr|skill|agent|subagent|server|port|launchd|systemd|vercel|railway|backup|sync|prune)\b",
        low,
    ):
        return "Ops & Agent Orchestration"
    if re.search(
        r"\b(brainstorm|think|strategy|strategize|outline|draft|script|note|obsidian|vault|essay|book|story|idea|plan|prd|spec|review|audit|compare|summarize|analyze)\b",
        low,
    ):
        return "Knowledge & Thinking"
    return "Building & Shipping"


def analyze_prompt_text(
    text: str,
    stats: dict[str, Any],
    dt: datetime.datetime,
    ext: dict[str, Any],
) -> None:
    """Update aggregate quirk & behavioral metrics in memory without storing raw prompt text."""
    clean = text.strip()
    if not clean:
        return
    words = clean.split()
    wc = len(words)
    stats["word_counts"].append(wc)
    if wc > stats["longest_words"]:
        stats["longest_words"] = wc

    q = f"Q{(dt.month - 1) // 3 + 1}"
    stats["q_words"][q].append(wc)
    ext["q_words_all"][q].append(wc)

    # Expressive caps & exclamation marks (strip fenced code blocks; skip huge log dumps for caps)
    prose = re.sub(r"```.*?```", " ", clean, flags=re.DOTALL)
    stats["excl_count"] += prose.count("!")
    if wc <= 300:
        for w in re.findall(r"\b[A-Z]{3,}\b", prose):
            if w not in TECH_ACRONYMS:
                stats["caps_count"] += 1

    low = clean.lower()

    opener_match = re.match(
        r"^(okay,?\s+so|ok,?\s+so|hey,?|wait,?|actually,?|can you|let'?s|please|i want|help me|look at|alright,?)\b",
        low,
    )
    if opener_match:
        norm = re.sub(r"\s+", " ", opener_match.group(1).rstrip(","))
        opener_labels = {
            "okay so": "Okay, so",
            "ok so": "Okay, so",
            "hey": "Hey",
            "wait": "Wait",
            "actually": "Actually",
            "can you": "Can you",
            "lets": "Let's",
            "let's": "Let's",
            "please": "Please",
            "i want": "I want",
            "help me": "Help me",
            "look at": "Look at",
            "alright": "Alright",
        }
        stats["openers"][opener_labels.get(norm, norm.capitalize())] += 1

    if "cloud code" in low:
        stats["cloud_code"] += 1
    stats["um_uh"] += len(re.findall(r"\b(um+|uh+)\b", low))

    if re.search(r"\b(wait|actually|instead|scratch that|never mind|pivot|hold on)\b", low):
        stats["pivot"] += 1
    if re.search(r"\b(asap|urgent|urgently|right now|immediately|quick|quickly|hurry)\b", low):
        stats["urgent"] += 1
    if re.search(r"\b(please|thank you|thanks|appreciate)\b", low):
        stats["polite"] += 1

    has_praise = False
    for label, pat in PRAISE_PATTERNS:
        matches = re.findall(pat, low)
        if matches:
            stats["praise_kw"][label] += len(matches)
            has_praise = True
    if has_praise:
        stats["praise_prompts"] += 1

    has_heat = False
    for label, _safe, pat in FRUSTRATION_PATTERNS:
        matches = re.findall(pat, low)
        if matches:
            stats["frust_kw"][label] += len(matches)
            has_heat = True
    if has_heat:
        stats["annoyed_prompts"] += 1
        ext["heat_hours"][dt.hour] += 1

    stripped = re.sub(r"[^\w\s'-]", "", low).strip()
    toks = stripped.split()
    if len(toks) == 1:
        w = toks[0]
        if len(w) >= 2 and not w.isdigit():
            if w in ("approved", "approve"):
                w = "approve"
            ext["one_word"][w] += 1

    if re.search(r"\b(ship|deploy|push|commit|merge|publish|release|launch|prod|production)\b", low):
        ext["ship_count"] += 1
    if re.search(r"\b(scratch|revert|undo|throw\s+away|start\s+over|never\s+mind|discard|delete\s+this|scrap)\b", low):
        ext["scratch_count"] += 1

    cat = classify_prompt(low)
    ext["categories"][cat][stats["platform"]] += 1

    # Driver vs. Passenger & judgment signals
    is_pushback = bool(re.search(
        r"\b(actually|wait|no,|nope|instead|not quite|don't|do not|wrong|too long|too generic|"
        r"rewrite|try again|make it|change that|fix this|why did you|that's not|stop|keep it|"
        r"shorter|more specific|push back|challenge|don't like|doesn't work|not working)\b",
        low,
    ))
    is_defer = (
        len(words) <= 6
        and not is_pushback
        and bool(re.match(
            r"^(yes|yep|yeah|ok|okay|sounds good|proceed|go ahead|looks good|perfect|ship it|"
            r"do it|thanks|thank you|great|cool|sure|continue|approved|lgtm|nice|agreed|"
            r"go for it|do that)[\s.!?,]*$",
            low.strip(),
        ))
    )
    if is_pushback:
        ext["dp_pushback"] += 1
    elif is_defer:
        ext["dp_defer"] += 1
    if re.search(r"\b(wtf|what the|why did you|why would|why is|why are|wait why|huh\?|seriously\??|no way|stop doing)\b|\?\?+", low):
        ext["dp_wtf_why"] += 1
    if re.search(r"\b(explain|compare|critique|pros and cons|tradeoffs?|trade-offs?|teach me|break down|why does|how does|how do|stress[- ]?test|push back|what am i missing|what do you think|help me think|walk me through)\b", low):
        ext["dp_ask_think"] += 1
    if re.search(r"\b(just pick|you decide|whatever you think|just write it|just do it|surprise me|your call|dealer's choice|pick one for me)\b", low):
        ext["dp_decide_for_me"] += 1


def extract_codex_user_text(item_json_str: str) -> str:
    try:
        j = json.loads(item_json_str)
    except Exception:
        return ""
    content = j.get("content")
    if isinstance(content, str):
        return content
    if isinstance(content, list):
        parts = []
        for c in content:
            if isinstance(c, dict):
                t = c.get("text") or c.get("input_text") or ""
                if isinstance(t, str):
                    parts.append(t)
        return " ".join(parts)
    return ""


def load_export_conversations(export_path: Path) -> list[dict[str, Any]]:
    """Load conversations from a .json file (e.g. conversations.json) or a .zip export archive."""
    if not export_path.exists():
        return []
    convs: list[dict[str, Any]] = []
    if export_path.suffix.lower() == ".zip":
        with zipfile.ZipFile(export_path, "r") as zf:
            names = sorted(
                n for n in zf.namelist()
                if n.lower().endswith(".json") and "conversation" in os.path.basename(n).lower()
            )
            for name in names:
                try:
                    payload = json.loads(zf.read(name).decode("utf-8", errors="replace"))
                    if isinstance(payload, list):
                        convs.extend(x for x in payload if isinstance(x, dict))
                except Exception:
                    continue
    else:
        try:
            payload = json.loads(export_path.read_text(encoding="utf-8", errors="replace"))
            if isinstance(payload, list):
                convs.extend(x for x in payload if isinstance(x, dict))
        except Exception:
            pass
    return convs


def _extract_chatgpt_text(content: Any) -> str:
    if isinstance(content, str):
        return content
    if not isinstance(content, dict):
        return ""
    if isinstance(content.get("text"), str):
        return content["text"]
    parts = content.get("parts")
    if isinstance(parts, list):
        out = []
        for part in parts:
            if isinstance(part, str):
                out.append(part)
            elif isinstance(part, dict) and isinstance(part.get("text"), str):
                out.append(part["text"])
        return " ".join(out)
    return ""


def _extract_claude_web_text(msg: dict[str, Any]) -> str:
    if isinstance(msg.get("text"), str) and msg["text"].strip():
        return msg["text"]
    content = msg.get("content")
    if isinstance(content, str):
        return content
    if isinstance(content, list):
        parts = []
        for item in content:
            if isinstance(item, dict) and isinstance(item.get("text"), str):
                parts.append(item["text"])
        return " ".join(parts)
    return ""


def _build_heat_index(
    claude_q: dict[str, Any],
    codex_q: dict[str, Any],
    claude_prompts: int,
    codex_prompts: int,
    hourly_prompts: list[dict[str, Any]],
    heat_hours: Counter[int],
) -> dict[str, Any]:
    raw_plats = []
    for pname, q, tot, color in (
        ("Claude Code", claude_q, claude_prompts, "#FF5A36"),
        ("Codex", codex_q, codex_prompts, "#00E5A3"),
    ):
        ann = q["annoyed_prompts"]
        pr = q["praise_prompts"]
        ann_pct = round(100 * ann / tot, 1) if tot else 0.0
        pr_pct = round(100 * pr / tot, 1) if tot else 0.0
        ratio = round(pr / max(1, ann), 2) if (ann or pr) else 0.0
        raw_plats.append({
            "platform": pname,
            "annoyedCount": ann,
            "annoyedPct": ann_pct,
            "praiseCount": pr,
            "praisePct": pr_pct,
            "praiseToHeatRatio": ratio,
            "capsCount": q["caps_count"],
            "exclCount": q["excl_count"],
            "accentColor": color,
        })
    raw_plats.sort(key=lambda x: (x["annoyedPct"], x["annoyedCount"]), reverse=True)
    platforms = [{"rank": idx, **p} for idx, p in enumerate(raw_plats, start=1)]

    # Pick peak heat hour by rate among active hours (>= 20 prompts, or max overall)
    min_thresh = 100 if sum(hp["count"] for hp in hourly_prompts) >= 2000 else 10
    best_hr, best_rate, best_cnt, best_tot = 0, -1.0, 0, 0
    for hp in hourly_prompts:
        h, tot_h = hp["hour"], hp["count"]
        if tot_h >= min_thresh and tot_h > 0:
            rate = heat_hours[h] / tot_h
            if rate > best_rate:
                best_rate, best_hr, best_cnt, best_tot = rate, h, heat_hours[h], tot_h
    if best_rate < 0:
        for hp in hourly_prompts:
            h, tot_h = hp["hour"], hp["count"]
            if tot_h > 0 and (heat_hours[h] / tot_h) > best_rate:
                best_rate, best_hr, best_cnt, best_tot = heat_hours[h] / tot_h, h, heat_hours[h], tot_h
    best_rate = max(0.0, best_rate)

    peak_hr_lbl = format_hour(best_hr)
    peak_pct = round(100 * best_rate, 1)
    peak_article = "an" if str(peak_pct).startswith(("8", "11", "18")) else "a"

    cl_excl = claude_q["excl_count"]
    cx_excl = codex_q["excl_count"]
    top_heat, runner_up = platforms[0], platforms[1]
    if cl_excl > 0 and cx_excl > 0:
        excl_mult = round(max(cl_excl, cx_excl) / min(cl_excl, cx_excl), 1)
        excl_headline = f"{cl_excl:,} exclamation marks on Claude Code vs. {cx_excl:,} on Codex ({excl_mult}× split)."
    else:
        excl_headline = f"{cl_excl + cx_excl:,} total exclamation marks across your prompts."

    comb_praise = claude_q["praise_kw"] + codex_q["praise_kw"]
    praise_quotes = [{"word": w, "count": c} for w, c in comb_praise.most_common(6)]

    safe_map = {w: s for w, s, _ in FRUSTRATION_PATTERNS}
    comb_frust = claude_q["frust_kw"] + codex_q["frust_kw"]
    frust_quotes = [
        {"word": w, "safeWord": safe_map.get(w, w), "count": c}
        for w, c in comb_frust.most_common(6)
    ]

    return {
        "eyebrow": "THE HEAT INDEX",
        "headline": f"{top_heat['platform']} caught the most heat across your sessions.",
        "winnerCallout": (
            f"{top_heat['platform']} ran hotter ({top_heat['annoyedPct']}% heated vs. {top_heat['praisePct']}% praise), "
            f"while {runner_up['platform']} logged a {runner_up['praiseToHeatRatio']}× praise-to-heat ratio."
        ),
        "peakHeatHourLabel": peak_hr_lbl,
        "peakHeatNote": f"{peak_hr_lbl} hit {peak_article} {peak_pct}% heat rate ({best_cnt} of {best_tot} prompts).",
        "exclSplitHeadline": excl_headline,
        "platforms": platforms,
        "praiseQuotes": praise_quotes,
        "frustrationQuotes": frust_quotes,
    }


def _build_prompt_evolution(
    claude_q: dict[str, Any],
    codex_q: dict[str, Any],
    q_words_all: defaultdict[str, list[int]],
    rt_sessions: int,
    rt_segments: int,
    categories: defaultdict[str, Counter[str]],
) -> dict[str, Any]:
    # Prefer a single platform if it spans all 4 quarters, else combine across both
    claude_4q = all(len(claude_q["q_words"].get(q, [])) > 0 for q in ("Q1", "Q2", "Q3", "Q4"))
    codex_4q = all(len(codex_q["q_words"].get(q, [])) > 0 for q in ("Q1", "Q2", "Q3", "Q4"))
    if claude_4q:
        src_q = claude_q["q_words"]
        scope_tag = "Claude Code"
    elif codex_4q:
        src_q = codex_q["q_words"]
        scope_tag = "Codex"
    else:
        src_q = q_words_all
        scope_tag = "All Prompts"

    q_meta = [
        ("Q1", f"Jan–Mar ({scope_tag})", "Short CLI commands"),
        ("Q2", f"Apr–Jun ({scope_tag})", "Multi-sentence specs"),
        ("Q3", f"Jul–Sep ({scope_tag})", "Full-context briefs"),
        ("Q4", f"Oct–Dec ({scope_tag})", "Executive delegation"),
    ]
    quarters = []
    for qk, qlbl, qnote in q_meta:
        wcs = src_q.get(qk, [])
        avg_w = round(sum(wcs) / len(wcs), 1) if wcs else 0.0
        quarters.append({
            "quarter": qk,
            "label": qlbl,
            "avgWords": avg_w,
            "prompts": len(wcs),
            "note": qnote,
        })

    non_zero = [q["avgWords"] for q in quarters if q["avgWords"] > 0]
    first_avg = non_zero[0] if non_zero else 1.0
    last_avg = non_zero[-1] if non_zero else 1.0
    growth_mult = round(last_avg / first_avg, 1) if first_avg else 1.0

    taste_count = sum(categories["Knowledge & Thinking"].values()) + sum(categories["Design & Vibe-Tweaking"].values())
    plumbing_count = sum(categories["Debugging & Fixing"].values()) + sum(categories["Ops & Agent Orchestration"].values())
    learning_count = sum(categories["Learning & Asking Why"].values())
    taste_share = round(100 * taste_count / max(1, taste_count + plumbing_count), 1)

    return {
        "eyebrow": "PROMPT EVOLUTION",
        "headline": f"Your prompts shifted {growth_mult}× in depth from {quarters[0]['quarter']} to {quarters[-1]['quarter']}.",
        "growthMultiplier": growth_mult,
        "voiceNote": (
            f"OS dictation blends directly into text prompts (no separate mic tag), "
            f"alongside {rt_sessions} logged Codex Realtime Voice sessions ({rt_segments:,} segments)."
        ),
        "quarters": quarters,
        "tasteCount": taste_count,
        "plumbingCount": plumbing_count,
        "tasteSharePct": taste_share,
        "learningCount": learning_count,
        "learningHeadline": f"{learning_count:,} prompts asked 'why' or 'how'—balancing shipping speed with curiosity.",
    }


def _build_vibe_coder_flex(
    shell_commands: int,
    file_edits: int,
    mcp_calls: int,
    web_searches: int,
    subagents_dispatched: int,
    total_prompts: int,
    ship_count: int,
    scratch_count: int,
    one_word: Counter[str],
) -> dict[str, Any]:
    total_actions = shell_commands + file_edits + mcp_calls + web_searches + subagents_dispatched
    autonomy_ratio = round(total_actions / max(1, total_prompts), 1)
    ship_to_scratch = round(ship_count / max(1, scratch_count), 1)
    approvals = [{"word": w, "count": c} for w, c in one_word.most_common(8)]

    return {
        "eyebrow": "EXECUTIVE DELEGATION",
        "headline": f"Every prompt triggered {autonomy_ratio}× autonomous agent actions downstream.",
        "autonomyRatio": autonomy_ratio,
        "totalActions": total_actions,
        "totalPrompts": total_prompts,
        "autonomySubline": f"{total_actions:,} tool calls, edits, searches & subagents from {total_prompts:,} human prompts.",
        "shipCount": ship_count,
        "scratchCount": scratch_count,
        "shipToScratchRatio": ship_to_scratch,
        "oneWordApprovals": approvals,
    }


def _build_driver_passenger(
    ext: dict[str, Any],
    session_turns: Counter[str],
    total_sessions: int,
) -> dict[str, Any]:
    pushback = int(ext.get("dp_pushback", 0))
    defer = int(ext.get("dp_defer", 0))
    wtf_why = int(ext.get("dp_wtf_why", 0))
    ask_think = int(ext.get("dp_ask_think", 0))
    decide_for_me = int(ext.get("dp_decide_for_me", 0))

    dp_tot = max(1, pushback + defer)
    driver_pct = round(100 * pushback / dp_tot)
    passenger_pct = max(0, 100 - driver_pct)
    pushback_ratio = round(pushback / max(1, defer), 1)
    think_ratio = round(ask_think / max(1, decide_for_me), 1)

    turns_list = sorted(v for v in session_turns.values() if v > 0)
    n_sess = max(1, len(turns_list))
    median_turns = turns_list[len(turns_list) // 2] if turns_list else 1
    avg_turns = round(sum(turns_list) / n_sess, 1) if turns_list else 1.0
    max_turns = turns_list[-1] if turns_list else 1
    quick_cnt = sum(1 for v in turns_list if v <= 2)
    working_cnt = sum(1 for v in turns_list if 3 <= v <= 9)
    quick_pct = round(100 * quick_cnt / n_sess)
    working_pct = round(100 * working_cnt / n_sess)
    deep_pct = max(0, 100 - quick_pct - working_pct)

    headline = (
        f"You kept your hands on the wheel {driver_pct}% of the time."
        if driver_pct >= 60
        else f"You rode shotgun {passenger_pct}% of the time—and steered {driver_pct}%."
    )
    verdict = (
        f'You pushed back {pushback_ratio}× more than you rubber-stamped, and asked AI to explain or compare {think_ratio}× more than "just pick."'
        if driver_pct >= 60
        else f"Averaging {avg_turns} turns per session with {wtf_why:,} reality checks across {total_sessions:,} sessions."
    )
    return {
        "eyebrow": "DRIVER VS. PASSENGER",
        "headline": headline,
        "driverPct": driver_pct,
        "passengerPct": passenger_pct,
        "pushbackCount": pushback,
        "deferCount": defer,
        "pushbackRatio": pushback_ratio,
        "wtfWhyCount": wtf_why,
        "askThinkCount": ask_think,
        "decideForMeCount": decide_for_me,
        "thinkRatio": think_ratio,
        "medianTurns": median_turns,
        "avgTurns": avg_turns,
        "maxTurns": max_turns,
        "quickHitPct": quick_pct,
        "workingPct": working_pct,
        "deepPct": deep_pct,
        "verdict": verdict,
    }


def _build_build_overview(
    proj_prompts_total: Counter[str],
    proj_sessions: defaultdict[str, set[str]],
    proj_days: defaultdict[str, set[str]],
    safe_proj_map: dict[str, tuple[str, str, str, str]],
    custom_skills: int,
    plans_written: int,
    subagents_dispatched: int,
) -> dict[str, Any]:
    total_projects = len(proj_prompts_total)
    # Classify projects heuristically by active-day span & prompt depth
    shipped_items: list[dict[str, Any]] = []
    graveyard_items: list[dict[str, Any]] = []
    multi_day_count = 0
    one_day_sprints = 0

    for pkey, pcnt in proj_prompts_total.most_common():
        days_n = len(proj_days.get(pkey, set()))
        sess_n = len(proj_sessions.get(pkey, set()))
        safe_name, _cat, _ptag, _stag = safe_proj_map[pkey]
        if days_n >= 4 or pcnt >= 80:
            multi_day_count += 1
            if len(shipped_items) < 6:
                shipped_items.append({
                    "name": {"personal": pkey, "safe": safe_name},
                    "status": "live",
                    "note": {
                        "personal": f"{pcnt:,} prompts · {days_n} active days",
                        "safe": f"{pcnt:,} prompts · {days_n} active days",
                    },
                })
        else:
            one_day_sprints += 1
            if len(graveyard_items) < 6:
                is_evolved = days_n >= 2 or sess_n >= 3
                graveyard_items.append({
                    "name": {"personal": pkey, "safe": safe_name},
                    "status": "evolved" if is_evolved else "rip",
                    "note": {
                        "personal": f"{pcnt:,} prompts · {days_n}d sprint",
                        "safe": f"{pcnt:,} prompts · {days_n}d sprint",
                    },
                })

    if not graveyard_items and len(shipped_items) > 3:
        tail = shipped_items[3:]
        shipped_items = shipped_items[:3]
        for item in tail:
            graveyard_items.append({**item, "status": "evolved"})

    return {
        "totalCount": total_projects,
        "totalLabel": "REPOS & EXPERIMENTS",
        "subtitle": "Across sustained builds, multi-day prototypes, skills, and short sprints.",
        "leftBadge": "Sustained Builds",
        "rightBadge": "Sprints / RIP",
        "leftReceiptTitle": "SUSTAINED & ACTIVE BUILDS",
        "rightReceiptTitle": "SHORT SPRINTS & ARCHIVED EXPERIMENTS",
        "footerLeft": "Receipts → Builds for full ledger",
        "byTheNumbers": [
            {"label": "Total Repos", "count": total_projects, "sublabel": "Collapsed worktrees", "accentColor": "#1DB954"},
            {"label": "Sustained", "count": multi_day_count, "sublabel": "4+ active days", "accentColor": "#A855F7"},
            {"label": "Custom Skills", "count": custom_skills, "sublabel": f"{plans_written:,} plans written", "accentColor": "#F59E0B"},
            {"label": "Quick Sprints", "count": one_day_sprints, "sublabel": f"{subagents_dispatched:,} subagents", "accentColor": "#F037A5"},
        ],
        "shipped": shipped_items,
        "graveyard": graveyard_items,
        "subprojectHighlights": [],
    }


def _build_extra_receipts(
    proj_sids_seen: set[str],
    claude_session_edits: Counter[str],
    codex_sessions: set[str],
    codex_session_edits: Counter[str],
    claude_q: dict[str, Any],
    codex_q: dict[str, Any],
    categories: defaultdict[str, Counter[str]],
    total_prompts: int,
) -> dict[str, Any]:
    cl_rd = sum(1 for sid in proj_sids_seen if claude_session_edits[sid] == 0)
    cl_sy = sum(1 for sid in proj_sids_seen if claude_session_edits[sid] >= 1)
    cx_rd = sum(1 for tid in codex_sessions if codex_session_edits[tid] == 0)
    cx_sy = sum(1 for tid in codex_sessions if codex_session_edits[tid] >= 1)
    rd_tot = cl_rd + cx_rd
    sy_tot = cl_sy + cx_sy
    tot_logged = max(1, rd_tot + sy_tot)

    safe_map = {w: s for w, s, _ in FRUSTRATION_PATTERNS}
    comb_frust = claude_q["frust_kw"] + codex_q["frust_kw"]
    frust_triggers = [
        {"word": w, "safeWord": safe_map.get(w, w), "count": c}
        for w, c in comb_frust.most_common(10)
    ]

    comb_praise = claude_q["praise_kw"] + codex_q["praise_kw"]
    praise_keywords = [{"word": w, "count": c} for w, c in comb_praise.most_common(10)]

    prompt_categories = []
    for cname, cgroup, ccolor in CATEGORY_META:
        cnts = categories[cname]
        cl_c = cnts.get("Claude Code", 0)
        cx_c = cnts.get("Codex", 0)
        tot_c = cl_c + cx_c
        prompt_categories.append({
            "name": cname,
            "count": tot_c,
            "claude": cl_c,
            "codex": cx_c,
            "sharePct": round(100 * tot_c / max(1, total_prompts), 1),
            "group": cgroup,
            "accentColor": ccolor,
        })
    prompt_categories.sort(key=lambda x: x["count"], reverse=True)

    return {
        "rubberDuckVsShipyard": {
            "rubberDuckSessions": rd_tot,
            "rubberDuckPct": round(100 * rd_tot / tot_logged, 1),
            "shipyardSessions": sy_tot,
            "shipyardPct": round(100 * sy_tot / tot_logged, 1),
            "claudeRubberDuck": cl_rd,
            "claudeShipyard": cl_sy,
            "codexRubberDuck": cx_rd,
            "codexShipyard": cx_sy,
            "tagline": f"{sy_tot:,} tool-logged sessions shipped file edits vs. {rd_tot:,} pure thinking & exploration threads.",
        },
        "frustrationTriggers": frust_triggers,
        "praiseKeywords": praise_keywords,
        "promptCategories": prompt_categories,
    }


def make_quirks_bucket(platform_name: str) -> dict[str, Any]:
    return {
        "platform": platform_name,
        "word_counts": [],
        "longest_words": 0,
        "openers": Counter(),
        "cloud_code": 0,
        "um_uh": 0,
        "pivot": 0,
        "urgent": 0,
        "polite": 0,
        "q_words": defaultdict(list),
        "excl_count": 0,
        "caps_count": 0,
        "praise_prompts": 0,
        "annoyed_prompts": 0,
        "praise_kw": Counter(),
        "frust_kw": Counter(),
    }


def parse_args() -> argparse.Namespace:
    default_out = Path(__file__).resolve().parent.parent / "src" / "data" / "wrapped-data.json"
    parser = argparse.ArgumentParser(
        description="Extract a privacy-first AI Wrapped dataset from local Claude Code and Codex logs."
    )
    parser.add_argument("--year", type=int, default=datetime.datetime.now().year, help="Target calendar year (default: current year)")
    parser.add_argument("--name", type=str, default="You", help="Display name for Personal Mode (default: You)")
    parser.add_argument("--safe-name", type=str, default="Builder", help="Display name for Safe-to-Share Mode (default: Builder)")
    parser.add_argument("--tz", type=str, default=None, help="Optional IANA timezone (e.g. America/New_York); default: system local timezone")
    parser.add_argument("--claude-dir", type=Path, default=Path.home() / ".claude", help="Claude Code data directory (default: ~/.claude)")
    parser.add_argument("--codex-dir", type=Path, default=Path.home() / ".codex", help="Codex data directory (default: ~/.codex)")
    parser.add_argument("--chatgpt-export", type=Path, default=None, help="Optional ChatGPT export (.zip or conversations.json)")
    parser.add_argument("--claude-web-export", type=Path, default=None, help="Optional Claude.ai web export (.zip or conversations.json)")
    parser.add_argument("--exclude", type=str, default="", help="Comma-separated privacy exclusion keywords/paths")
    parser.add_argument("--output", type=Path, default=default_out, help="Output JSON path (default: src/data/wrapped-data.json)")
    return parser.parse_args()


def main() -> None:
    args = parse_args()
    year: int = args.year
    tz = ZoneInfo(args.tz) if args.tz else datetime.datetime.now().astimezone().tzinfo
    assert tz is not None

    home_dir = Path.home()
    claude_dir = args.claude_dir.expanduser()
    codex_dir = args.codex_dir.expanduser()
    out_path = args.output.expanduser()

    extra_excludes = [tok.strip().lower() for tok in args.exclude.split(",") if tok.strip()]
    exclude_tokens = tuple(dict.fromkeys([*DEFAULT_EXCLUDES, *extra_excludes]))

    now_local = datetime.datetime.now(tz)
    start_date = datetime.date(year, 1, 1)
    end_date = datetime.date(year, 12, 31) if year < now_local.year else min(now_local.date(), datetime.date(year, 12, 31))
    jan1_dt = datetime.datetime(year, 1, 1, 0, 0, 0, tzinfo=tz)
    end_dt_excl = datetime.datetime.combine(end_date + datetime.timedelta(days=1), datetime.time.min, tzinfo=tz)
    jan1_ms, end_ms_excl = int(jan1_dt.timestamp() * 1000), int(end_dt_excl.timestamp() * 1000)
    jan1_s, end_s_excl = int(jan1_dt.timestamp()), int(end_dt_excl.timestamp())

    daily_claude: Counter[str] = Counter()
    daily_codex: Counter[str] = Counter()
    hourly_claude: Counter[int] = Counter()
    hourly_codex: Counter[int] = Counter()
    weekday_counts: Counter[int] = Counter()

    claude_sessions: set[str] = set()
    codex_sessions: set[str] = set()
    codex_tool_logged_sessions: set[str] = set()

    proj_prompts_total: Counter[str] = Counter()
    proj_prompts_claude: Counter[str] = Counter()
    proj_prompts_codex: Counter[str] = Counter()
    proj_sessions: defaultdict[str, set[str]] = defaultdict(set)
    proj_days: defaultdict[str, set[str]] = defaultdict(set)
    session_turns: Counter[str] = Counter()

    month_proj_counts: defaultdict[str, Counter[str]] = defaultdict(Counter)
    month_model_counts: defaultdict[str, Counter[str]] = defaultdict(Counter)
    day_proj_counts: defaultdict[str, Counter[str]] = defaultdict(Counter)
    day_sessions: defaultdict[str, set[str]] = defaultdict(set)
    day_hours: defaultdict[str, Counter[int]] = defaultdict(Counter)

    claude_models_turns: Counter[str] = Counter()
    claude_models_tokens: Counter[str] = Counter()
    claude_tools: Counter[str] = Counter()
    claude_compactions = 0

    claude_quirks = make_quirks_bucket("Claude Code")
    codex_quirks = make_quirks_bucket("Codex")
    ext_stats: dict[str, Any] = {
        "heat_hours": Counter(),
        "one_word": Counter(),
        "ship_count": 0,
        "scratch_count": 0,
        "categories": defaultdict(Counter),
        "q_words_all": defaultdict(list),
        "dp_pushback": 0,
        "dp_defer": 0,
        "dp_wtf_why": 0,
        "dp_ask_think": 0,
        "dp_decide_for_me": 0,
    }
    claude_session_edits: Counter[str] = Counter()
    codex_session_edits: Counter[str] = Counter()

    earliest_prompt: tuple[int, datetime.datetime, str, str] | None = None
    proj_sids_seen: set[str] = set()
    claude_subagent_files = 0
    data_notes = [
        "Privacy filter applied: excluded paths, threads, and messages were skipped before aggregation.",
        "Git worktrees (--claude-worktrees-* and .claude/worktrees/*) are collapsed into parent repository names.",
    ]

    # 1. Scan Claude Code transcripts (~/.claude/projects/**/*.jsonl)
    claude_projects_dir = claude_dir / "projects"
    if claude_projects_dir.exists():
        claude_files = glob.glob(str(claude_projects_dir / "**" / "*.jsonl"), recursive=True)
        for fp in claude_files:
            if is_skipped(fp, exclude_tokens):
                continue
            norm_fp = fp.replace("\\", "/")
            is_sub = "/subagents/" in norm_fp
            if is_sub:
                claude_subagent_files += 1
            sid = os.path.splitext(os.path.basename(fp))[0]
            file_prompts: list[tuple[datetime.datetime, str | None, str, str]] = []

            with open(fp, "r", errors="replace") as f:
                for line in f:
                    if '"type":"progress"' in line or '"type":"file-history-snapshot"' in line:
                        continue
                    if '"tool_result"' in line and '"type":"user"' in line:
                        continue
                    try:
                        obj = json.loads(line)
                    except Exception:
                        continue

                    typ = obj.get("type")
                    ts = obj.get("timestamp")
                    if not ts or not isinstance(ts, str):
                        continue
                    try:
                        dt = datetime.datetime.fromisoformat(ts.replace("Z", "+00:00")).astimezone(tz)
                    except Exception:
                        continue
                    if not (jan1_dt <= dt < end_dt_excl):
                        continue

                    if typ == "system" and obj.get("subtype") == "compact_boundary":
                        claude_compactions += 1
                        continue

                    if typ == "assistant":
                        msg = obj.get("message", {})
                        model = msg.get("model")
                        usage = msg.get("usage", {})
                        if model and model != "<synthetic>":
                            claude_models_turns[model] += 1
                            tok = (
                                (usage.get("input_tokens") or 0)
                                + (usage.get("output_tokens") or 0)
                                + (usage.get("cache_creation_input_tokens") or 0)
                                + (usage.get("cache_read_input_tokens") or 0)
                            )
                            claude_models_tokens[model] += tok
                            month_model_counts[dt.strftime("%Y-%m")][model] += 1
                        content = msg.get("content")
                        if isinstance(content, list):
                            for c in content:
                                if isinstance(c, dict) and c.get("type") == "tool_use":
                                    tname = c.get("name", "unknown")
                                    claude_tools[tname] += 1
                                    if not is_sub and tname in ("Edit", "Write", "MultiEdit"):
                                        claude_session_edits[sid] += 1
                        continue

                    if typ == "user" and not is_sub:
                        if obj.get("isMeta") or obj.get("isSidechain"):
                            continue
                        msg = obj.get("message", {})
                        content = msg.get("content")
                        if isinstance(content, list) and all(
                            isinstance(c, dict) and c.get("type") == "tool_result" for c in content
                        ):
                            continue
                        if isinstance(content, str):
                            txt = content
                        elif isinstance(content, list):
                            txt = " ".join(
                                c.get("text", "") for c in content if isinstance(c, dict) and c.get("type") == "text"
                            )
                        else:
                            txt = ""
                        cwd_raw = obj.get("cwd") or ""
                        if is_skipped(txt, exclude_tokens) or is_skipped(cwd_raw, exclude_tokens):
                            continue
                        if (
                            txt.startswith("<local-command-stdout>")
                            or txt.startswith("<local-command-caveat>")
                            or txt.startswith("<command-name>")
                            or txt.startswith("[Request interrupted")
                            or txt.startswith("This session is being continued from a previous conversation")
                        ):
                            continue
                        canon_proj = collapse_project(cwd_raw, home_dir)
                        file_prompts.append((dt, canon_proj, txt, cwd_raw))

            if file_prompts:
                proj_sids_seen.add(sid)
                claude_sessions.add(sid)
                for dt, canon_proj, txt, cwd_raw in file_prompts:
                    ts_ms = int(dt.timestamp() * 1000)
                    if earliest_prompt is None or ts_ms < earliest_prompt[0]:
                        earliest_prompt = (ts_ms, dt, "Claude Code", cwd_raw)
                    day = dt.strftime("%Y-%m-%d")
                    mon = dt.strftime("%Y-%m")
                    hr = dt.hour
                    daily_claude[day] += 1
                    hourly_claude[hr] += 1
                    weekday_counts[dt.weekday()] += 1
                    day_sessions[day].add(f"cl:{sid}")
                    session_turns[f"cl:{sid}"] += 1
                    day_hours[day][hr] += 1
                    if canon_proj:
                        proj_prompts_total[canon_proj] += 1
                        proj_prompts_claude[canon_proj] += 1
                        proj_sessions[canon_proj].add(f"cl:{sid}")
                        proj_days[canon_proj].add(day)
                        month_proj_counts[mon][canon_proj] += 1
                        day_proj_counts[day][canon_proj] += 1
                    analyze_prompt_text(txt, claude_quirks, dt, ext_stats)

    # 2. Merge ~/.claude/history.jsonl (deduplicated against project transcript sessionIds)
    hist_path = claude_dir / "history.jsonl"
    if hist_path.exists():
        with open(hist_path, "r", errors="replace") as f:
            for line in f:
                try:
                    obj = json.loads(line)
                except Exception:
                    continue
                proj_raw = obj.get("project") or ""
                disp = obj.get("display") or ""
                if is_skipped(proj_raw, exclude_tokens) or is_skipped(disp, exclude_tokens):
                    continue
                ts = obj.get("timestamp")
                if not ts or not (jan1_ms <= ts < end_ms_excl):
                    continue
                dt = datetime.datetime.fromtimestamp(ts / 1000, tz=tz)
                if earliest_prompt is None or ts < earliest_prompt[0]:
                    earliest_prompt = (ts, dt, "Claude Code", proj_raw)

                sid = obj.get("sessionId") or f"hist:{ts}"
                if sid in proj_sids_seen:
                    continue
                claude_sessions.add(sid)
                day = dt.strftime("%Y-%m-%d")
                mon = dt.strftime("%Y-%m")
                hr = dt.hour
                daily_claude[day] += 1
                hourly_claude[hr] += 1
                weekday_counts[dt.weekday()] += 1
                day_sessions[day].add(f"cl:{sid}")
                session_turns[f"cl:{sid}"] += 1
                day_hours[day][hr] += 1
                canon_proj = collapse_project(proj_raw, home_dir)
                if canon_proj:
                    proj_prompts_total[canon_proj] += 1
                    proj_prompts_claude[canon_proj] += 1
                    proj_sessions[canon_proj].add(f"cl:{sid}")
                    proj_days[canon_proj].add(day)
                    month_proj_counts[mon][canon_proj] += 1
                    day_proj_counts[day][canon_proj] += 1
                analyze_prompt_text(disp, claude_quirks, dt, ext_stats)

    stats_cache_path = claude_dir / "stats-cache.json"
    if stats_cache_path.exists():
        try:
            sc = json.loads(stats_cache_path.read_text())
            for entry in sc.get("dailyModelTokens", []):
                d = entry.get("date", "")
                if d.startswith(f"{year}-"):
                    mon = d[:7]
                    if not month_model_counts[mon]:
                        for m, tok in entry.get("tokensByModel", {}).items():
                            month_model_counts[mon][m] += tok
        except Exception:
            pass

    # 3. Scan Codex SQLite stores read-only (excluding imported external sessions)
    codex_model_tokens: Counter[str] = Counter()
    codex_model_turns: Counter[str] = Counter()
    codex_nicknames: Counter[str] = Counter()
    codex_item_counts: Counter[str] = Counter()
    codex_guardian_checks = 0
    codex_subagents = 0
    codex_turn_hours = 0.0
    rt_sessions = 0
    rt_segments = 0

    state_db = codex_dir / "state_5.sqlite"
    hist_db = codex_dir / "thread_history_1.sqlite"
    if state_db.exists() and hist_db.exists():
        imported_tid_set: set[str] = set()
        ext_imports_path = codex_dir / "external_agent_session_imports.json"
        if ext_imports_path.exists():
            try:
                imported_tid_set = {
                    r["imported_thread_id"]
                    for r in json.loads(ext_imports_path.read_text()).get("records", [])
                    if "imported_thread_id" in r
                }
                if imported_tid_set:
                    data_notes.append(
                        f"Excluded {len(imported_tid_set)} batch-imported external sessions in Codex to prevent double-counting."
                    )
            except Exception:
                pass

        sconn = sqlite3.connect(f"{state_db.resolve().as_uri()}?mode=ro", uri=True)
        hconn = sqlite3.connect(f"{hist_db.resolve().as_uri()}?mode=ro", uri=True)

        codex_threads: dict[str, dict[str, Any]] = {}
        try:
            for row in sconn.execute(
                "SELECT id, created_at, source, model, tokens_used, cwd, title, first_user_message, git_origin_url, agent_nickname FROM threads"
            ).fetchall():
                tid, created_at, src, model, tok, cwd, title, fum, git_orig, nick = row
                if is_skipped(cwd, exclude_tokens) or is_skipped(title, exclude_tokens) or is_skipped(fum, exclude_tokens):
                    continue
                codex_threads[tid] = {
                    "created_at": created_at or 0,
                    "source": src or "",
                    "model": model,
                    "tokens_used": tok or 0,
                    "cwd": cwd,
                    "git": git_orig,
                }
                if jan1_s <= (created_at or 0) < end_s_excl and tid not in imported_tid_set:
                    m_name = model or "unknown"
                    codex_model_tokens[m_name] += tok or 0
                    if src and "guardian" in src:
                        codex_guardian_checks += 1
                    elif src and "thread_spawn" in src:
                        codex_subagents += 1
                        if nick:
                            codex_nicknames[nick] += 1

            for tid, _turn_id in hconn.execute("SELECT thread_id, turn_id FROM thread_turns").fetchall():
                t = codex_threads.get(tid)
                if not t or tid in imported_tid_set:
                    continue
                if jan1_s <= t["created_at"] < end_s_excl:
                    codex_model_turns[t["model"] or "unknown"] += 1

            for tid, ts_ms, item_json in hconn.execute(
                'SELECT thread_id, created_at_ms, item_json FROM thread_items WHERE item_type="userMessage" AND created_at_ms >= ? AND created_at_ms < ?',
                (jan1_ms, end_ms_excl),
            ).fetchall():
                t = codex_threads.get(tid)
                if not t or tid in imported_tid_set or t["source"] not in ("vscode", "cli"):
                    continue
                txt = extract_codex_user_text(item_json)
                if is_skipped(txt, exclude_tokens):
                    continue

                dt = datetime.datetime.fromtimestamp(ts_ms / 1000, tz=tz)
                if earliest_prompt is None or ts_ms < earliest_prompt[0]:
                    earliest_prompt = (ts_ms, dt, "Codex", t["cwd"] or "")

                day = dt.strftime("%Y-%m-%d")
                mon = dt.strftime("%Y-%m")
                hr = dt.hour

                codex_sessions.add(tid)
                codex_tool_logged_sessions.add(tid)
                daily_codex[day] += 1
                hourly_codex[hr] += 1
                weekday_counts[dt.weekday()] += 1
                day_sessions[day].add(f"cx:{tid}")
                session_turns[f"cx:{tid}"] += 1
                day_hours[day][hr] += 1

                if t["model"]:
                    month_model_counts[mon][t["model"]] += 1

                canon_proj = collapse_project(t["cwd"], home_dir, t["git"])
                if canon_proj:
                    proj_prompts_total[canon_proj] += 1
                    proj_prompts_codex[canon_proj] += 1
                    proj_sessions[canon_proj].add(f"cx:{tid}")
                    proj_days[canon_proj].add(day)
                    month_proj_counts[mon][canon_proj] += 1
                    day_proj_counts[day][canon_proj] += 1

                analyze_prompt_text(txt, codex_quirks, dt, ext_stats)

            for itype, tid in hconn.execute(
                "SELECT item_type, thread_id FROM thread_items WHERE created_at_ms >= ? AND created_at_ms < ?",
                (jan1_ms, end_ms_excl),
            ).fetchall():
                if tid not in imported_tid_set and tid in codex_threads:
                    codex_item_counts[itype] += 1
                    if itype == "fileChange":
                        codex_session_edits[tid] += 1

            dur_ms_sum = hconn.execute(
                "SELECT COALESCE(SUM(duration_ms), 0) FROM thread_turns WHERE started_at >= ? AND started_at < ?",
                (jan1_s, end_s_excl),
            ).fetchone()[0]
            codex_turn_hours = round(dur_ms_sum / 3_600_000, 1)

            rt_rows = hconn.execute(
                "SELECT thread_id, item_type FROM thread_realtime_items WHERE created_at_ms >= ? AND created_at_ms < ?",
                (jan1_ms, end_ms_excl),
            ).fetchall()
            rt_sessions = len({r[0] for r in rt_rows})
            rt_segments = sum(1 for r in rt_rows if r[1] == "transcript_segment")
        finally:
            sconn.close()
            hconn.close()

    # 4. Optional ChatGPT web export (--chatgpt-export: .zip or conversations.json)
    if args.chatgpt_export:
        cgpt_path = args.chatgpt_export.expanduser()
        cgpt_convs = load_export_conversations(cgpt_path)
        cgpt_prompts = 0
        cgpt_convs_used: set[str] = set()
        for c_idx, conv in enumerate(cgpt_convs):
            title = conv.get("title") or ""
            if is_skipped(title, exclude_tokens):
                continue
            cid = str(conv.get("conversation_id") or conv.get("id") or f"cgpt:{c_idx}")
            default_model = conv.get("default_model_slug") or ""
            mapping = conv.get("mapping")
            if not isinstance(mapping, dict):
                continue
            for node in mapping.values():
                if not isinstance(node, dict):
                    continue
                msg = node.get("message")
                if not isinstance(msg, dict):
                    continue
                author = msg.get("author") or {}
                role = author.get("role")
                ts_sec = msg.get("create_time") or conv.get("create_time")
                if not ts_sec or not isinstance(ts_sec, (int, float)):
                    continue
                if not (jan1_s <= ts_sec < end_s_excl):
                    continue
                dt = datetime.datetime.fromtimestamp(ts_sec, tz=tz)
                mon = dt.strftime("%Y-%m")
                meta = msg.get("metadata") or {}
                m_slug = meta.get("model_slug") or default_model
                if role == "assistant":
                    if m_slug:
                        codex_model_turns[m_slug] += 1
                        month_model_counts[mon][m_slug] += 1
                    continue
                if role != "user":
                    continue
                txt = _extract_chatgpt_text(msg.get("content"))
                if not txt.strip() or is_skipped(txt, exclude_tokens):
                    continue
                ts_ms = int(ts_sec * 1000)
                if earliest_prompt is None or ts_ms < earliest_prompt[0]:
                    earliest_prompt = (ts_ms, dt, "Codex", "")
                day = dt.strftime("%Y-%m-%d")
                hr = dt.hour
                codex_sessions.add(f"cgpt:{cid}")
                cgpt_convs_used.add(cid)
                cgpt_prompts += 1
                daily_codex[day] += 1
                hourly_codex[hr] += 1
                weekday_counts[dt.weekday()] += 1
                day_sessions[day].add(f"cgpt:{cid}")
                session_turns[f"cgpt:{cid}"] += 1
                day_hours[day][hr] += 1
                if m_slug:
                    month_model_counts[mon][m_slug] += 1
                analyze_prompt_text(txt, codex_quirks, dt, ext_stats)
        if cgpt_prompts > 0:
            data_notes.append(
                f"Included {cgpt_prompts:,} prompts across {len(cgpt_convs_used):,} conversations from ChatGPT web export (note: web exports omit token counts)."
            )

    # 5. Optional Claude.ai web export (--claude-web-export: .zip or conversations.json)
    if args.claude_web_export:
        cweb_path = args.claude_web_export.expanduser()
        cweb_convs = load_export_conversations(cweb_path)
        cweb_prompts = 0
        cweb_convs_used: set[str] = set()
        for c_idx, conv in enumerate(cweb_convs):
            title = conv.get("name") or conv.get("title") or ""
            if is_skipped(title, exclude_tokens):
                continue
            cid = str(conv.get("uuid") or conv.get("id") or f"cweb:{c_idx}")
            default_model = conv.get("model") or "claude-sonnet-4"
            msgs = conv.get("chat_messages")
            if not isinstance(msgs, list):
                continue
            for m_obj in msgs:
                if not isinstance(m_obj, dict):
                    continue
                sender = (m_obj.get("sender") or m_obj.get("role") or "").lower()
                ts_raw = m_obj.get("created_at") or conv.get("created_at")
                if not ts_raw or not isinstance(ts_raw, str):
                    continue
                try:
                    dt = datetime.datetime.fromisoformat(ts_raw.replace("Z", "+00:00")).astimezone(tz)
                except Exception:
                    continue
                if not (jan1_dt <= dt < end_dt_excl):
                    continue
                mon = dt.strftime("%Y-%m")
                m_slug = m_obj.get("model") or default_model
                if sender in ("assistant", "claude"):
                    if m_slug:
                        claude_models_turns[m_slug] += 1
                        month_model_counts[mon][m_slug] += 1
                    continue
                if sender not in ("human", "user"):
                    continue
                txt = _extract_claude_web_text(m_obj)
                if not txt.strip() or is_skipped(txt, exclude_tokens):
                    continue
                ts_ms = int(dt.timestamp() * 1000)
                if earliest_prompt is None or ts_ms < earliest_prompt[0]:
                    earliest_prompt = (ts_ms, dt, "Claude Code", "")
                day = dt.strftime("%Y-%m-%d")
                hr = dt.hour
                claude_sessions.add(f"cweb:{cid}")
                cweb_convs_used.add(cid)
                cweb_prompts += 1
                daily_claude[day] += 1
                hourly_claude[hr] += 1
                weekday_counts[dt.weekday()] += 1
                day_sessions[day].add(f"cweb:{cid}")
                session_turns[f"cweb:{cid}"] += 1
                day_hours[day][hr] += 1
                if m_slug:
                    month_model_counts[mon][m_slug] += 1
                analyze_prompt_text(txt, claude_quirks, dt, ext_stats)
        if cweb_prompts > 0:
            data_notes.append(
                f"Included {cweb_prompts:,} prompts across {len(cweb_convs_used):,} conversations from Claude.ai web export (note: web exports omit token counts)."
            )

    # Aggregate totals
    claude_prompts = sum(daily_claude.values())
    codex_prompts = sum(daily_codex.values())
    total_prompts = claude_prompts + codex_prompts
    claude_tokens = sum(claude_models_tokens.values())
    codex_tokens = sum(codex_model_tokens.values())
    total_tokens = claude_tokens + codex_tokens
    total_sessions = len(claude_sessions) + len(codex_sessions)

    all_words = claude_quirks["word_counts"] + codex_quirks["word_counts"]
    total_words = sum(all_words)
    novels_eq = round(total_words / 80_000, 1)
    avg_prompt_words = round(total_words / len(all_words), 1) if all_words else 0.0
    longest_prompt_words = max(claude_quirks["longest_words"], codex_quirks["longest_words"])

    # Daily activity & streaks
    daily_activity = []
    cur = start_date
    while cur <= end_date:
        ds = cur.isoformat()
        c_cnt = daily_claude[ds]
        x_cnt = daily_codex[ds]
        daily_activity.append({"date": ds, "count": c_cnt + x_cnt, "claude": c_cnt, "codex": x_cnt})
        cur += datetime.timedelta(days=1)

    active_days = sum(1 for d in daily_activity if d["count"] > 0)
    total_days_elapsed = len(daily_activity)

    best_len, best_start, best_end = 0, "", ""
    run_len, run_start = 0, ""
    for d in daily_activity:
        if d["count"] > 0:
            if run_len == 0:
                run_start = d["date"]
            run_len += 1
            if run_len >= best_len:
                best_len, best_start, best_end = run_len, run_start, d["date"]
        else:
            run_len = 0

    is_still_active = bool(daily_activity and daily_activity[-1]["count"] > 0)
    estimated_hours = round((total_prompts * 2.2) / 60 + codex_turn_hours)

    # Top Models
    all_models: list[tuple[str, str, int, int]] = []
    seen_claude_m = set(claude_models_tokens.keys()) | set(claude_models_turns.keys())
    for m in seen_claude_m:
        tok, turns = claude_models_tokens[m], claude_models_turns[m]
        if m != "unknown" and (tok > 0 or turns > 0):
            all_models.append((m, "Claude Code", turns, tok))
    seen_codex_m = set(codex_model_tokens.keys()) | set(codex_model_turns.keys())
    for m in seen_codex_m:
        tok, turns = codex_model_tokens[m], codex_model_turns[m]
        if m != "unknown" and (tok > 0 or turns > 0):
            all_models.append((m, "Codex", turns, tok))
    all_models.sort(key=lambda x: (x[3], x[2]), reverse=True)
    total_model_turns = sum(x[2] for x in all_models)

    top_models = []
    cl_idx, cx_idx = 0, 0
    for idx, (m, plat, turns, tok) in enumerate(all_models[:8], start=1):
        if plat == "Claude Code":
            color = MODEL_ACCENTS_CLAUDE[cl_idx % len(MODEL_ACCENTS_CLAUDE)]
            cl_idx += 1
        else:
            color = MODEL_ACCENTS_CODEX[cx_idx % len(MODEL_ACCENTS_CODEX)]
            cx_idx += 1
        share = round(tok * 100 / total_tokens, 1) if total_tokens else (round(turns * 100 / total_model_turns, 1) if total_model_turns else 0.0)
        top_models.append({
            "rank": idx,
            "name": m,
            "displayName": format_model_name(m),
            "platform": plat,
            "turns": turns,
            "tokens": tok,
            "tokensFormatted": format_tokens(tok),
            "sharePct": share,
            "accentColor": color,
        })

    if not top_models:
        top_models = [{
            "rank": 1,
            "name": "no-model-logs",
            "displayName": "No Model Logs Found",
            "platform": "Claude Code" if claude_prompts >= codex_prompts else "Codex",
            "turns": 0,
            "tokens": 0,
            "tokensFormatted": "0",
            "sharePct": 0.0,
            "accentColor": "#D97706",
        }]

    top_model_obj = top_models[0]

    # Top Projects & safe aliases
    ranked_project_keys = [k for k, _ in proj_prompts_total.most_common()]
    safe_proj_map = build_safe_project_map(ranked_project_keys)

    top_projects = []
    for idx, (pkey, pcnt) in enumerate(proj_prompts_total.most_common(10), start=1):
        c_cnt = proj_prompts_claude[pkey]
        x_cnt = proj_prompts_codex[pkey]
        if c_cnt > 0 and x_cnt > 0 and min(c_cnt, x_cnt) / pcnt >= 0.15:
            prim = "Both"
        elif c_cnt >= x_cnt:
            prim = "Claude Code"
        else:
            prim = "Codex"
        safe_name, cat, ptag, stag = safe_proj_map[pkey]
        top_projects.append({
            "rank": idx,
            "name": {"personal": pkey, "safe": safe_name},
            "category": cat,
            "prompts": pcnt,
            "sessions": len(proj_sessions[pkey]),
            "primaryPlatform": prim,
            "tagline": {"personal": ptag, "safe": stag},
            "accentColor": PROJECT_ACCENTS[(idx - 1) % len(PROJECT_ACCENTS)],
        })

    # Monthly Sprint & Monthly Receipts
    sprint_months = []
    monthly_receipts = []
    claude_won_months = 0
    codex_won_months = 0

    for m_idx, mon_lbl in enumerate(MONTH_NAMES, start=1):
        mon_key = f"{year}-{m_idx:02d}"
        m_cl = sum(cnt for d, cnt in daily_claude.items() if d.startswith(mon_key))
        m_cx = sum(cnt for d, cnt in daily_codex.items() if d.startswith(mon_key))
        m_tot = m_cl + m_cx
        winner = "Claude Code" if m_cl > m_cx else ("Codex" if m_cx > m_cl else "Tie")
        if winner == "Claude Code":
            claude_won_months += 1
        elif winner == "Codex":
            codex_won_months += 1

        top_p_key = month_proj_counts[mon_key].most_common(1)[0][0] if month_proj_counts[mon_key] else None
        top_m_raw = month_model_counts[mon_key].most_common(1)[0][0] if month_model_counts[mon_key] else top_model_obj["name"]

        sprint_months.append({
            "month": mon_key,
            "label": mon_lbl,
            "claude": m_cl,
            "codex": m_cx,
            "total": m_tot,
            "winner": winner,
        })
        monthly_receipts.append({
            "month": mon_key,
            "label": mon_lbl,
            "claudePrompts": m_cl,
            "codexPrompts": m_cx,
            "totalPrompts": m_tot,
            "topProject": project_dual(top_p_key, safe_proj_map),
            "topModel": format_model_name(top_m_raw),
        })

    # Annotate peak months dynamically
    if any(m["total"] > 0 for m in sprint_months):
        peak_m = max(sprint_months, key=lambda m: m["total"])
        peak_m["callout"] = f"Peak volume ({peak_m['total']:,})"

    # Agent Army stats
    claude_mcp = sum(v for k, v in claude_tools.items() if k.startswith("mcp__"))
    claude_shell = claude_tools.get("Bash", 0)
    claude_edits = claude_tools.get("Edit", 0) + claude_tools.get("Write", 0) + claude_tools.get("MultiEdit", 0)
    claude_web = claude_tools.get("WebSearch", 0)
    claude_skills_cnt = (
        len([x for x in (claude_dir / "skills").iterdir() if not x.name.startswith(".")])
        if (claude_dir / "skills").exists()
        else 0
    )
    codex_skills_cnt = (
        len([x for x in (codex_dir / "skills").iterdir() if not x.name.startswith(".")])
        if (codex_dir / "skills").exists()
        else 0
    )
    plans_cnt = len(list((claude_dir / "plans").glob("*.md"))) if (claude_dir / "plans").exists() else 0
    gen_imgs = (
        len([x for x in (codex_dir / "generated_images").iterdir() if not x.name.startswith(".")])
        if (codex_dir / "generated_images").exists()
        else 0
    )

    shell_commands = claude_shell + codex_item_counts.get("commandExecution", 0)
    file_edits = claude_edits + codex_item_counts.get("fileChange", 0)
    mcp_calls = claude_mcp + codex_item_counts.get("mcpToolCall", 0)
    context_compactions = claude_compactions + codex_item_counts.get("contextCompaction", 0)
    web_searches = claude_web + codex_item_counts.get("webSearch", 0)
    images_generated = max(gen_imgs, codex_item_counts.get("imageGeneration", 0))
    subagents_dispatched = claude_subagent_files + codex_subagents

    # Peak Hours & Weekdays
    hourly_prompts = [
        {"hour": h, "label": format_hour(h), "count": hourly_claude[h] + hourly_codex[h], "claude": hourly_claude[h], "codex": hourly_codex[h]}
        for h in range(24)
    ]
    peak_h_obj = max(hourly_prompts, key=lambda x: x["count"])
    morning_peak_obj = max(hourly_prompts[6:13], key=lambda x: x["count"])
    second_wind_obj = max(hourly_prompts[18:24], key=lambda x: x["count"])
    night_owl_prompts = sum(hourly_prompts[h]["count"] for h in (22, 23, 0, 1, 2, 3))

    day_names = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
    weekdays = [{"day": day_names[i], "count": weekday_counts[i]} for i in range(7)]
    busiest_wd = max(weekdays, key=lambda x: x["count"])
    quietest_wd = min(weekdays, key=lambda x: x["count"])
    busiest_mult = round(busiest_wd["count"] / quietest_wd["count"], 1) if quietest_wd["count"] else 1.0

    # Quirks
    comb_openers = claude_quirks["openers"] + codex_quirks["openers"]
    top_opener_phrase, top_opener_count = comb_openers.most_common(1)[0] if comb_openers else ("Hey", 0)
    cloud_code_count = claude_quirks["cloud_code"] + codex_quirks["cloud_code"]
    um_uh_count = claude_quirks["um_uh"] + codex_quirks["um_uh"]

    pivot_count = claude_quirks["pivot"] + codex_quirks["pivot"]
    pivot_pct = round(pivot_count * 100 / total_prompts, 1) if total_prompts else 0.0
    claude_urgent_pct = round(claude_quirks["urgent"] * 100 / claude_prompts, 1) if claude_prompts else 0.0
    codex_urgent_pct = round(codex_quirks["urgent"] * 100 / codex_prompts, 1) if codex_prompts else 0.0
    if claude_urgent_pct and codex_urgent_pct:
        urgency_ratio = round(max(claude_urgent_pct, codex_urgent_pct) / min(claude_urgent_pct, codex_urgent_pct), 1)
    else:
        urgency_ratio = 1.0

    polite_count = claude_quirks["polite"] + codex_quirks["polite"]
    claude_polite_pct = round(claude_quirks["polite"] * 100 / claude_prompts, 1) if claude_prompts else 0.0
    codex_polite_pct = round(codex_quirks["polite"] * 100 / codex_prompts, 1) if codex_prompts else 0.0
    nicer_to = "Codex" if codex_polite_pct > claude_polite_pct else "Claude Code"

    # Wildest single day
    if daily_activity:
        wildest_day_obj = max(
            daily_activity,
            key=lambda d: (d["count"], 1 if (d["claude"] > 0 and d["codex"] > 0) else 0, d["date"]),
        )
    else:
        wildest_day_obj = {"date": start_date.isoformat(), "count": 0, "claude": 0, "codex": 0}
    w_date = wildest_day_obj["date"]
    w_dt = datetime.date.fromisoformat(w_date)
    w_top_proj = day_proj_counts[w_date].most_common(1)[0][0] if day_proj_counts[w_date] else None
    w_peak_hr = day_hours[w_date].most_common(1)[0][0] if day_hours[w_date] else peak_h_obj["hour"]

    # First prompt
    if earliest_prompt is not None:
        _, fp_dt, fp_plat, fp_proj_raw = earliest_prompt
        collapsed_fp = collapse_project(fp_proj_raw, home_dir)
        fp_proj_dual = (
            project_dual(collapsed_fp, safe_proj_map)
            if collapsed_fp
            else {"personal": "~ (Home Workspace)", "safe": "Home Workspace"}
        )
    else:
        fp_dt = jan1_dt
        fp_plat = "Claude Code" if claude_prompts >= codex_prompts else "Codex"
        fp_proj_dual = {"personal": "Workspace", "safe": "Workspace"}

    # Quiz options from actual models (padded safely if fewer than 4 models)
    quiz_options = []
    for idx, m in enumerate(top_models[:4]):
        callout = (
            f"{m['tokensFormatted']} tokens ({m['sharePct']}%)"
            if m["tokens"] > 0
            else f"{m['turns']:,} turns ({m['sharePct']}%)"
        )
        quiz_options.append({
            "id": re.sub(r"[^a-z0-9]+", "-", m["name"].lower()).strip("-") or f"model-{idx}",
            "label": m["displayName"],
            "sublabel": f"{m['platform']} · {m['turns']:,} turns",
            "isCorrect": idx == 0,
            "statCallout": callout,
            "accentColor": m["accentColor"],
        })
    fallback_labels = ["Claude Opus", "Claude Sonnet", "GPT Codex", "Claude Haiku"]
    while len(quiz_options) < 4:
        i = len(quiz_options)
        quiz_options.append({
            "id": f"other-{i}",
            "label": fallback_labels[i],
            "sublabel": "Alternate model tier",
            "isCorrect": False,
            "statCallout": "0 tokens",
            "accentColor": "#64748B",
        })

    top_platform_name = "Claude Code" if claude_prompts >= codex_prompts else "Codex"
    if claude_prompts > 0 and codex_prompts > 0:
        sprint_headline = f"Claude Code took {claude_won_months} months. Codex took {codex_won_months} months."
        plot_title = "Dual-Platform Momentum"
        plot_sub = "Tracking how your workflow split between Claude Code and Codex month by month."
    else:
        sprint_headline = f"{top_platform_name} carried all {active_days} active days in {year}."
        plot_title = f"All-In on {top_platform_name}"
        plot_sub = f"100% of your logged {year} prompts ran through {top_platform_name}."

    owner_personal = args.name.strip() or "You"
    owner_safe = args.safe_name.strip() or "Builder"

    data: dict[str, Any] = {
        "meta": {
            "year": year,
            "generatedAt": datetime.datetime.now(tz).isoformat(),
            "dateRange": {"start": start_date.isoformat(), "end": end_date.isoformat()},
            "ownerName": {"personal": owner_personal, "safe": owner_safe},
            "platforms": [
                {
                    "name": "Claude Code",
                    "color": "#D97706",
                    "prompts": claude_prompts,
                    "sessions": len(claude_sessions),
                    "tokens": claude_tokens,
                    "sharePct": round(claude_prompts * 100 / total_prompts, 1) if total_prompts else 0.0,
                },
                {
                    "name": "Codex",
                    "color": "#1ED760",
                    "prompts": codex_prompts,
                    "sessions": len(codex_sessions),
                    "tokens": codex_tokens,
                    "sharePct": round(codex_prompts * 100 / total_prompts, 1) if total_prompts else 0.0,
                },
            ],
            "dataNotes": data_notes,
        },
        "card01_intro": {
            "year": year,
            "eyebrow": f"{year} AI WRAPPED",
            "headline": "You didn't just use AI this year. You built with a fleet.",
            "subline": f"{total_prompts:,} human prompts across Claude Code & Codex · {format_tokens(total_tokens)} tokens burned.",
        },
        "card02_firstPrompt": {
            "date": fp_dt.strftime("%Y-%m-%d"),
            "displayDate": format_display_date(fp_dt),
            "time": format_display_time(fp_dt),
            "platform": fp_plat,
            "project": fp_proj_dual,
            "theme": {
                "personal": "First session kickoff of the year",
                "safe": "Opening workspace session & environment setup",
            },
            "footnote": f"Your first logged prompt of {year} opened on {fp_plat}.",
        },
        "card03_scale": {
            "totalTokens": total_tokens,
            "totalTokensFormatted": format_tokens(total_tokens),
            "claudeTokensFormatted": format_tokens(claude_tokens),
            "codexTokensFormatted": format_tokens(codex_tokens),
            "totalPrompts": total_prompts,
            "claudePrompts": claude_prompts,
            "codexPrompts": codex_prompts,
            "totalSessions": total_sessions,
            "totalWords": total_words,
            "novelsEquivalent": novels_eq,
            "activeDays": active_days,
            "estimatedHours": estimated_hours,
            "codexTurnHours": codex_turn_hours,
        },
        "card04_streak": {
            "longestStreakDays": best_len,
            "streakStart": best_start,
            "streakEnd": best_end,
            "isStillActive": is_still_active,
            "activeDaysTotal": active_days,
            "totalDaysElapsed": total_days_elapsed,
            "dailyActivity": daily_activity,
        },
        "card05_quiz": {
            "eyebrow": "POP QUIZ",
            "question": f"Which model carried the heaviest load in your {year} stack?",
            "options": quiz_options,
            "winnerHeadline": f"{top_model_obj['displayName']} took the crown.",
            "winnerBody": (
                f"It processed {top_model_obj['tokensFormatted']} tokens across {top_model_obj['turns']:,} turns—{top_model_obj['sharePct']}% of your logged compute."
                if top_model_obj["tokens"] > 0
                else f"It handled {top_model_obj['turns']:,} turns—{top_model_obj['sharePct']}% of your logged model replies."
            ),
        },
        "card06_topModels": {
            "eyebrow": "YOUR TOP MODELS",
            "headline": (
                f"You cycled through {len(all_models)} models—and pushed {top_model_obj['displayName']} to {top_model_obj['tokensFormatted']}."
                if top_model_obj["tokens"] > 0
                else f"You cycled through {len(all_models)} models—led by {top_model_obj['displayName']} ({top_model_obj['turns']:,} turns)."
            ),
            "models": top_models,
        },
        "card07_platformSprint": {
            "eyebrow": f"THE {year} SPRINT",
            "headline": sprint_headline,
            "plotTwistTitle": plot_title,
            "plotTwistSubtitle": plot_sub,
            "months": sprint_months,
        },
        "card08_topProjects": {
            "eyebrow": "WHAT YOU BUILT",
            "headline": f"{len(proj_prompts_total)} named projects, collapsed across every worktree.",
            "projects": top_projects,
            "buildOverview": _build_build_overview(
                proj_prompts_total,
                proj_sessions,
                proj_days,
                safe_proj_map,
                claude_skills_cnt + codex_skills_cnt,
                plans_cnt + codex_item_counts.get("plan", 0),
                subagents_dispatched,
            ),
        },
        "card09_agentArmy": {
            "eyebrow": "BEHIND THE SCENES",
            "headline": f"Your {total_prompts:,} prompts triggered {shell_commands:,} shell commands and {subagents_dispatched:,} subagents.",
            "shellCommands": shell_commands,
            "fileEdits": file_edits,
            "mcpCalls": mcp_calls,
            "contextCompactions": context_compactions,
            "customSkills": claude_skills_cnt + codex_skills_cnt,
            "plansWritten": plans_cnt + codex_item_counts.get("plan", 0),
            "subagentsDispatched": subagents_dispatched,
            "claudeSubagents": claude_subagent_files,
            "codexSubagents": codex_subagents,
            "guardianChecks": codex_guardian_checks,
            "webSearches": web_searches,
            "imagesGenerated": images_generated,
            "celebritySquad": [{"name": n, "count": c} for n, c in codex_nicknames.most_common(12)],
        },
        "card10_peakHours": {
            "eyebrow": "YOUR AI CLOCK",
            "headline": f"Peak flow hit at {peak_h_obj['label']}—plus an evening second wind.",
            "hourlyPrompts": hourly_prompts,
            "peakHour": peak_h_obj["hour"],
            "peakHourLabel": peak_h_obj["label"],
            "peakHourCount": peak_h_obj["count"],
            "morningPeakLabel": morning_peak_obj["label"],
            "secondWindLabel": second_wind_obj["label"],
            "nightOwlPrompts": night_owl_prompts,
            "weekdays": weekdays,
            "busiestWeekday": busiest_wd["day"],
            "quietestWeekday": quietest_wd["day"],
            "busiestMultiplier": busiest_mult,
            "listeningPlace": {
                "title": "The Midnight Terminal",
                "subtitle": f"{night_owl_prompts:,} prompts fired between 10 PM and 3 AM.",
                "vibeTag": f"{busiest_wd['day']} ran {busiest_mult}× hotter than {quietest_wd['day']}",
            },
        },
        "card11_quirks": {
            "eyebrow": "PROMPT DNA",
            "headline": "How you actually talk to machines when nobody's editing.",
            "topOpener": {
                "phrase": top_opener_phrase,
                "count": top_opener_count,
                "detail": f"Your signature conversational ramp-up—used {top_opener_count:,} times to kick off a thought.",
            },
            "voiceDna": {
                "cloudCodeCount": cloud_code_count,
                "realtimeSessions": rt_sessions,
                "realtimeSegments": rt_segments,
                "umUhCount": um_uh_count,
                "headline": f"{rt_segments:,} realtime voice segments + {cloud_code_count} dictation 'Cloud Code' slips.",
            },
            "pivotIndex": {
                "pivotCount": pivot_count,
                "pivotPct": pivot_pct,
                "urgencyRatio": urgency_ratio,
                "claudeUrgentPct": claude_urgent_pct,
                "codexUrgentPct": codex_urgent_pct,
            },
            "politeness": {
                "politeCount": polite_count,
                "claudePolitePct": claude_polite_pct,
                "codexPolitePct": codex_polite_pct,
                "nicerTo": nicer_to,
            },
            "longestPromptWords": longest_prompt_words,
            "avgPromptWords": avg_prompt_words,
        },
        "card12_wildestDay": {
            "eyebrow": "YOUR WILDEST SINGLE DAY",
            "date": w_date,
            "displayDate": format_display_date(w_dt),
            "dayOfWeek": w_dt.strftime("%A"),
            "totalPrompts": wildest_day_obj["count"],
            "claudePrompts": wildest_day_obj["claude"],
            "codexPrompts": wildest_day_obj["codex"],
            "sessions": len(day_sessions[w_date]),
            "headline": {
                "personal": f"{wildest_day_obj['count']} prompts in one {w_dt.strftime('%A')} marathon.",
                "safe": f"{wildest_day_obj['count']} prompts across {len(day_sessions[w_date])} active sessions.",
            },
            "subheadline": {
                "personal": f"Peaked at {format_hour(w_peak_hr)} across {len(day_sessions[w_date])} sessions.",
                "safe": f"High-concurrency sprint peaking at {format_hour(w_peak_hr)}.",
            },
            "topProject": project_dual(w_top_proj, safe_proj_map),
            "peakHourLabel": format_hour(w_peak_hr),
        },
        "card13_archetypeBook": {
            "archetype": {
                "eyebrow": f"YOUR {year} AI ARCHETYPE",
                "title": "The Multi-Agent Conductor",
                "badge": "TOP 0.1% POWER BUILDER" if active_days >= 150 else "DEDICATED BUILDER",
                "description": (
                    f"You orchestrated parallel worktrees across {top_platform_name}, "
                    f"dispatched {subagents_dispatched:,} subagents, and sustained "
                    f"a {best_len}-day unbroken build streak."
                ),
                "receipts": [
                    f"{best_len}-day longest streak ({best_start} → {best_end})",
                    f"{shell_commands:,} shell commands · {file_edits:,} file edits",
                    f"{codex_guardian_checks:,} guardian checks · {context_compactions:,} compactions",
                    f"{novels_eq} novels' worth of prompts ({total_words:,} words)",
                ],
            },
            "book": {
                "title": {
                    "personal": f"{top_opener_phrase}: {best_len} Unbroken Days of Building with AI",
                    "safe": f"The Orchestrator's Log: {best_len} Days in Production",
                },
                "subtitle": {
                    "personal": f"{total_prompts:,} prompts, parallel worktrees, and late-night terminals",
                    "safe": f"{total_prompts:,} prompts across {total_sessions:,} sessions and {len(all_models)} models",
                },
                "authorLine": {
                    "personal": f"By {owner_personal} · Co-authored with {top_model_obj['displayName']}",
                    "safe": f"By {owner_safe} · Co-authored with Claude Code & Codex",
                },
                "spineTag": f"{year} EDITION",
                "blurb": {
                    "personal": (
                        f"Starting in {fp_dt.strftime('%B')}, this field guide traces a year of turning "
                        f"ideas into shipped code—spanning {format_tokens(total_tokens)} tokens, "
                        f"a {wildest_day_obj['count']}-prompt peak day, and {len(proj_prompts_total)} projects."
                    ),
                    "safe": (
                        f"A 12-month engineering chronicle spanning {active_days} active days, "
                        f"{format_tokens(total_tokens)} tokens, and {subagents_dispatched:,} subagents "
                        f"across production apps, tooling, and agent infrastructure."
                    ),
                },
                "chapterTitles": {
                    "personal": [
                        f"Ch. 1: {format_display_time(fp_dt)} Kickoff (Jan–Mar)",
                        "Ch. 2: Parallel Worktrees & Velocity (Apr–Jun)",
                        f"Ch. 3: The {wildest_day_obj['count']}-Prompt Marathon (Jul–Aug)",
                        "Ch. 4: Multi-Model Convergence (Sep–Oct)",
                        "Ch. 5: Autonomous Agent Loops (Nov–Dec)",
                    ],
                    "safe": [
                        "Ch. 1: Cold Start & Foundations (Jan–Mar)",
                        "Ch. 2: Parallel Worktrees at Scale (Apr–Jun)",
                        "Ch. 3: Peak Velocity & System Builds (Jul–Aug)",
                        "Ch. 4: Dual-Platform Convergence (Sep–Oct)",
                        "Ch. 5: Multi-Agent Autonomy (Nov–Dec)",
                    ],
                },
            },
        },
        "card14_summary": {
            "topPlatform": top_platform_name,
            "topModel": top_model_obj["displayName"],
            "totalTokensFormatted": format_tokens(total_tokens),
            "totalPromptsFormatted": f"{total_prompts:,}",
            "totalWordsFormatted": f"{total_words:,}",
            "streakLabel": f"{best_len} days",
            "archetypeTitle": "The Multi-Agent Conductor",
            "peakHourLabel": peak_h_obj["label"],
            "topProjects": {
                "personal": [p["name"]["personal"] for p in top_projects[:5]],
                "safe": [p["name"]["safe"] for p in top_projects[:5]],
            },
            "monthlyReceipts": monthly_receipts,
        },
        "card_heatIndex": _build_heat_index(
            claude_quirks, codex_quirks, claude_prompts, codex_prompts, hourly_prompts, ext_stats["heat_hours"]
        ),
        "card_promptEvolution": _build_prompt_evolution(
            claude_quirks, codex_quirks, ext_stats["q_words_all"], rt_sessions, rt_segments, ext_stats["categories"]
        ),
        "card_vibeCoderFlex": _build_vibe_coder_flex(
            shell_commands, file_edits, mcp_calls, web_searches, subagents_dispatched,
            total_prompts, ext_stats["ship_count"], ext_stats["scratch_count"], ext_stats["one_word"],
        ),
        "card_driverPassenger": _build_driver_passenger(ext_stats, session_turns, total_sessions),
        "extraReceipts": _build_extra_receipts(
            proj_sids_seen, claude_session_edits, codex_tool_logged_sessions, codex_session_edits,
            claude_quirks, codex_quirks, ext_stats["categories"], total_prompts,
        ),
    }

    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(data, indent=2) + "\n", encoding="utf-8")
    print(f"Wrote {out_path} ({out_path.stat().st_size:,} bytes)")
    print(f"Totals: {total_prompts:,} prompts (Claude={claude_prompts:,}, Codex={codex_prompts:,}) | {format_tokens(total_tokens)} tokens")


if __name__ == "__main__":
    main()
