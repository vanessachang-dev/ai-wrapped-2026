import React from 'react';
import { motion } from 'framer-motion';
import { Cpu, Clock, Mic, Zap, Sparkles, Newspaper } from 'lucide-react';
import { PrivacyMode, WrappedData, WrappedVibe } from '../../types/wrapped';
import { buildRoastDeck } from '../../utils/roastCopy';
import { CountUp } from '../CountUp';
import { EyebrowPill, pickText } from '../StickerBadge';

const SPRING = { type: 'spring' as const, stiffness: 250, damping: 23 };

interface ActThreeProps {
  data: WrappedData;
  mode: PrivacyMode;
  vibe?: WrappedVibe;
}

/* ============================================================================
 * CARD 09 — AGENT ARMY & BUILDER FIREPOWER (BRUTALIST ACID-LIME BENTO)
 * ========================================================================== */
export const Card09AgentArmy: React.FC<ActThreeProps> = ({ data, mode, vibe = 'classic' }) => {
  const a = data.card09_agentArmy;
  const isRoast = vibe === 'roast';
  const roast = isRoast ? buildRoastDeck(data, mode).card07_agentArmy : null;

  const stats = [
    { label: 'Shell Commands', val: a.shellCommands, bg: '#121212', fg: '#D4FA00' },
    { label: 'File Edits', val: a.fileEdits, bg: '#121212', fg: '#FFFFFF' },
    { label: 'MCP Tool Calls', val: a.mcpCalls, bg: '#FF2E93', fg: '#FFFFFF' },
    { label: 'Subagents Spawned', val: a.subagentsDispatched, bg: '#121212', fg: '#00F0FF' },
    { label: 'Compactions Survived', val: a.contextCompactions, bg: '#FFFFFF', fg: '#121212' },
    { label: 'Custom Skills', val: a.customSkills, bg: '#121212', fg: '#FFE047' },
  ];

  return (
    <div className="relative flex h-full w-full flex-col justify-between px-5 pt-14 pb-16 text-[#121212]">
      <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}>
        <EyebrowPill bg="#121212" color={isRoast ? '#FFE600' : '#D4FA00'}>
          <Cpu className="h-3.5 w-3.5" />
          {isRoast ? roast!.eyebrow : a.eyebrow}
        </EyebrowPill>
      </motion.div>

      <div className="my-auto">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-display text-[21px] font-extrabold leading-[1.03] tracking-[-0.03em]"
        >
          {isRoast ? roast!.headline : a.headline}
        </motion.h2>

        <div className="mt-3.5 grid grid-cols-2 gap-2">
          {stats.map((s, idx) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, scale: 0.85, rotate: idx % 2 === 0 ? -2 : 2 }}
              animate={{ opacity: 1, scale: 1, rotate: idx % 2 === 0 ? -0.5 : 0.5 }}
              transition={{ delay: 0.14 + idx * 0.06, ...SPRING }}
              style={{ backgroundColor: s.bg, color: s.fg }}
              className="rounded-2xl border-2 border-[#121212] px-3 py-2.5 zine-shadow-sm"
            >
              <div className="text-[9px] font-extrabold uppercase tracking-[0.12em] opacity-75">
                {s.label}
              </div>
              <div className="mt-1 font-display text-[23px] font-extrabold leading-none">
                <CountUp end={s.val} delay={220 + idx * 70} duration={1100} />
              </div>
            </motion.div>
          ))}
        </div>

        {/* Celebrity Subagent Squad Roll Call */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, ...SPRING }}
          className="mt-3 rounded-2xl border-2 border-[#121212] bg-[#121212] p-3 text-white zine-shadow-sm"
        >
          <div className="flex items-center justify-between text-[9.5px] font-extrabold uppercase tracking-[0.13em] text-[#D4FA00]">
            <span>{isRoast ? roast!.squadTitle : 'Codex Celebrity Subagent Squad'}</span>
            <span className="font-mono-tabular text-white/60">+{a.guardianChecks} guardians</span>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {a.celebritySquad.slice(0, 6).map((agent) => (
              <span
                key={agent.name}
                className="inline-flex items-center gap-1 rounded-full bg-white/12 px-2.5 py-0.5 text-[10.5px] font-bold text-white"
              >
                {agent.name}
                <span className="font-mono-tabular text-[9.5px] text-[#D4FA00]">
                  ×{agent.count}
                </span>
              </span>
            ))}
          </div>
        </motion.div>
      </div>

      <div className="text-[10.5px] font-extrabold uppercase tracking-[0.11em] text-[#121212]/70">
        {isRoast
          ? roast!.footer
          : `${a.plansWritten} plans written · ${a.webSearches.toLocaleString()} web searches · ${a.imagesGenerated} images`}
      </div>
    </div>
  );
};

/* ============================================================================
 * CARD 10 — PEAK HOURS & LISTENING PLACE (24H RADIAL TOPOGRAPHIC DIAL)
 * ========================================================================== */
export const Card10PeakHours: React.FC<ActThreeProps> = ({ data, mode, vibe = 'classic' }) => {
  const p = data.card10_peakHours;
  const isRoast = vibe === 'roast';
  const roast = isRoast ? buildRoastDeck(data, mode).card08_peakHours : null;
  const maxH = Math.max(1, ...p.hourlyPrompts.map((h) => h.count));
  const maxW = Math.max(1, ...p.weekdays.map((w) => w.count));

  // Build 24 radial bars around SVG center (110, 110)
  const cx = 110;
  const cy = 110;
  const innerR = 44;
  const maxBar = 48;

  return (
    <div className="relative flex h-full w-full flex-col justify-between px-6 pt-16 pb-20 text-white">
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <EyebrowPill
          bg={isRoast ? 'rgba(255, 59, 0, 0.25)' : 'rgba(255, 138, 43, 0.22)'}
          color={isRoast ? '#FFE600' : '#FFA552'}
        >
          <Clock className="h-3.5 w-3.5" />
          {isRoast ? roast!.eyebrow : p.eyebrow}
        </EyebrowPill>
        <span className="rounded-full bg-white/12 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider text-white/80">
          {isRoast ? roast!.vibeTag : p.listeningPlace.vibeTag}
        </span>
      </motion.div>

      <div className="my-auto flex flex-col items-center">
        <motion.h2
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full font-display text-[30px] font-extrabold leading-[0.96] tracking-[-0.04em]"
        >
          {isRoast ? roast!.title : p.listeningPlace.title}
        </motion.h2>
        <p className="mt-1.5 w-full text-xs leading-snug text-white/75">
          {isRoast ? roast!.subtitle : p.listeningPlace.subtitle}
        </p>

        {/* 24-Hour Radial Clock SVG */}
        <div className="relative my-3 flex items-center justify-center">
          <svg viewBox="0 0 220 220" className="h-[210px] w-[210px]">
            <circle cx={cx} cy={cy} r={innerR - 4} fill="rgba(255,255,255,0.05)" stroke="rgba(255,255,255,0.14)" strokeWidth="1" />
            <circle cx={cx} cy={cy} r={innerR + maxBar * 0.5} fill="none" stroke="rgba(255,255,255,0.08)" strokeDasharray="3 4" />
            <circle cx={cx} cy={cy} r={innerR + maxBar} fill="none" stroke="rgba(255,255,255,0.08)" />

            {p.hourlyPrompts.map((h, idx) => {
              const angle = (idx / 24) * Math.PI * 2 - Math.PI / 2;
              const len = Math.max(5, (h.count / maxH) * maxBar);
              const x1 = cx + Math.cos(angle) * innerR;
              const y1 = cy + Math.sin(angle) * innerR;
              const x2 = cx + Math.cos(angle) * (innerR + len);
              const y2 = cy + Math.sin(angle) * (innerR + len);
              const isPeak = h.hour === p.peakHour;
              const isNight = h.hour >= 0 && h.hour <= 4;
              const color = isPeak ? '#D9FF00' : isNight ? '#7B61FF' : '#FF8A2B';

              return (
                <motion.line
                  key={h.hour}
                  x1={x1}
                  y1={y1}
                  stroke={color}
                  strokeWidth={isPeak ? 6.5 : 4.5}
                  strokeLinecap="round"
                  initial={{ x2: x1, y2: y1, opacity: 0 }}
                  animate={{ x2, y2, opacity: 1 }}
                  transition={{ delay: 0.2 + idx * 0.028, duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
                />
              );
            })}

            {/* Cardinal clock labels */}
            <text x={cx} y={14} textAnchor="middle" fill="rgba(255,255,255,0.55)" fontSize="9" fontWeight="700">12A</text>
            <text x={208} y={cy + 3} textAnchor="middle" fill="rgba(255,255,255,0.55)" fontSize="9" fontWeight="700">6A</text>
            <text x={cx} y={214} textAnchor="middle" fill="rgba(255,255,255,0.55)" fontSize="9" fontWeight="700">12P</text>
            <text x={14} y={cy + 3} textAnchor="middle" fill="rgba(255,255,255,0.55)" fontSize="9" fontWeight="700">6P</text>

            {/* Center Peak Callout */}
            <text x={cx} y={cy - 3} textAnchor="middle" fill="#D9FF00" fontSize="16" fontWeight="800" fontFamily="Syne, sans-serif">
              {p.peakHourLabel}
            </text>
            <text x={cx} y={cy + 12} textAnchor="middle" fill="rgba(255,255,255,0.7)" fontSize="8" fontWeight="700">
              PEAK HOUR
            </text>
          </svg>
        </div>

        {/* Weekday Rhythm Strip */}
        <div className="w-full rounded-2xl border border-white/12 bg-black/35 p-3 backdrop-blur-md">
          <div className="mb-2 flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.13em]">
            <span className="text-white/65">Weekly Cadence</span>
            <span className="text-[#FFA552]">
              {p.busiestWeekday} is {p.busiestMultiplier}× {p.quietestWeekday}
            </span>
          </div>
          <div className="grid grid-cols-7 gap-1.5 items-end h-12">
            {p.weekdays.map((w, i) => {
              const hPct = Math.max(16, Math.round((w.count / maxW) * 100));
              const isMax = w.day === p.busiestWeekday.slice(0, 3);
              return (
                <div key={w.day} className="flex h-full flex-col items-center justify-end gap-1">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${hPct}%` }}
                    transition={{ delay: 0.45 + i * 0.06, duration: 0.55 }}
                    className="w-full rounded-md"
                    style={{ backgroundColor: isMax ? '#D9FF00' : 'rgba(255,138,43,0.65)' }}
                  />
                  <span className={`font-mono-tabular text-[9px] font-bold ${isMax ? 'text-[#D9FF00]' : 'text-white/55'}`}>
                    {w.day}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between text-[11px] font-semibold text-white/70">
        <span>2nd wind: <strong className="text-white">{p.secondWindLabel}</strong></span>
        <span>Late night (10P–3A): <strong className="text-[#B8A6FF]">{p.nightOwlPrompts.toLocaleString()}</strong></span>
      </div>
    </div>
  );
};

/* ============================================================================
 * CARD 11 — WAIT... IT NOTICED THAT?! (SCRAPBOOK SLAP-ON QUIRKS)
 * ========================================================================== */
export const Card11Quirks: React.FC<ActThreeProps> = ({ data }) => {
  const q = data.card11_quirks;

  return (
    <div className="relative flex h-full w-full flex-col justify-between px-6 pt-16 pb-20 text-white">
      <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}>
        <EyebrowPill bg="#121212" color="#FF80CC">
          <Sparkles className="h-3.5 w-3.5" />
          {q.eyebrow}
        </EyebrowPill>
      </motion.div>

      <div className="my-auto">
        <motion.h2
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-display text-[32px] font-extrabold leading-[0.94] tracking-[-0.04em] text-white"
        >
          {q.headline}
        </motion.h2>

        <div className="mt-4 space-y-2.5">
          {/* Sticker 1: Signature Opener */}
          <motion.div
            initial={{ opacity: 0, scale: 1.18, rotate: -6 }}
            animate={{ opacity: 1, scale: 1, rotate: -1.4 }}
            transition={{ delay: 0.2, ...SPRING }}
            className="rounded-2xl border-2 border-[#121212] bg-[#FFF7E8] p-3.5 text-[#121212] zine-shadow"
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#C41E7A]">
                #1 Signature Opener
              </span>
              <span className="rounded-full bg-[#121212] px-2 py-0.5 font-mono-tabular text-[11px] font-bold text-[#D9FF00]">
                {q.topOpener.count.toLocaleString()}×
              </span>
            </div>
            <div className="mt-1 font-display text-[22px] font-extrabold leading-tight">
              “{q.topOpener.phrase}”
            </div>
            <p className="mt-0.5 text-[11px] font-semibold text-[#121212]/70">
              {q.topOpener.detail}
            </p>
          </motion.div>

          {/* Sticker 2: Voice-to-Text Fingerprint */}
          <motion.div
            initial={{ opacity: 0, scale: 1.18, rotate: 6 }}
            animate={{ opacity: 1, scale: 1, rotate: 1.2 }}
            transition={{ delay: 0.42, ...SPRING }}
            className="rounded-2xl border-2 border-[#121212] bg-[#D9FF00] p-3.5 text-[#121212] zine-shadow"
          >
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-[0.14em]">
                <Mic className="h-3 w-3" />
                Voice-to-Text Tell
              </span>
              <span className="rounded-full bg-[#121212] px-2 py-0.5 font-mono-tabular text-[11px] font-bold text-white">
                {q.voiceDna.cloudCodeCount}× “Cloud Code”
              </span>
            </div>
            <div className="mt-1 font-grotesk text-[14px] font-extrabold leading-snug">
              {q.voiceDna.headline}
            </div>
            <div className="mt-1 font-mono-tabular text-[10.5px] font-bold text-[#121212]/75">
              +{q.voiceDna.realtimeSessions} Realtime Voice sessions ({q.voiceDna.realtimeSegments.toLocaleString()} segments)
            </div>
          </motion.div>

          {/* Sticker 3 & 4 side-by-side */}
          <div className="grid grid-cols-2 gap-2.5">
            <motion.div
              initial={{ opacity: 0, y: 20, rotate: -4 }}
              animate={{ opacity: 1, y: 0, rotate: -1 }}
              transition={{ delay: 0.64, ...SPRING }}
              className="rounded-2xl border-2 border-[#121212] bg-[#121212] p-3 text-white zine-shadow-sm"
            >
              <div className="flex items-center gap-1 text-[9.5px] font-extrabold uppercase tracking-[0.12em] text-[#FF80CC]">
                <Zap className="h-3 w-3" />
                Plot Twists
              </div>
              <div className="mt-1 font-display text-[24px] font-extrabold leading-none text-[#FFE047]">
                {q.pivotIndex.pivotCount.toLocaleString()}
              </div>
              <p className="mt-1 text-[10.5px] leading-snug text-white/75">
                “wait / actually” pivots. <strong>{q.pivotIndex.urgencyRatio}×</strong> more urgent fixes in{' '}
                {q.pivotIndex.codexUrgentPct >= q.pivotIndex.claudeUrgentPct ? 'Codex' : 'Claude Code'}!
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20, rotate: 4 }}
              animate={{ opacity: 1, y: 0, rotate: 1.2 }}
              transition={{ delay: 0.78, ...SPRING }}
              className="rounded-2xl border-2 border-[#121212] bg-[#5B2EFF] p-3 text-white zine-shadow-sm"
            >
              <div className="text-[9.5px] font-extrabold uppercase tracking-[0.12em] text-[#D9FF00]">
                Politeness Split
              </div>
              <div className="mt-1 font-display text-[24px] font-extrabold leading-none">
                {q.politeness.politeCount.toLocaleString()}
              </div>
              <p className="mt-1 text-[10.5px] leading-snug text-white/85">
                “please / thanks” — slightly nicer to <strong>{q.politeness.nicerTo}</strong> ({q.politeness.codexPolitePct}% vs {q.politeness.claudePolitePct}%).
              </p>
            </motion.div>
          </div>
        </div>
      </div>

      <div className="text-[11px] font-bold uppercase tracking-[0.12em] text-white/75">
        Avg prompt: {q.avgPromptWords} words · Longest paste/brief: {q.longestPromptWords.toLocaleString()} words
      </div>
    </div>
  );
};

/* ============================================================================
 * CARD 12 — YOUR WILDEST DAY (ZINE EXTRA! EXTRA! FRONT PAGE)
 * ========================================================================== */
export const Card12WildestDay: React.FC<ActThreeProps> = ({ data, mode }) => {
  const w = data.card12_wildestDay;
  const p1Name = data.meta.platforms[0]?.name ?? 'Primary AI';
  const p2Name = data.meta.platforms[1]?.name;
  const total = Math.max(1, w.claudePrompts + w.codexPrompts);
  const claudePct = Math.round((w.claudePrompts / total) * 100);
  const codexPct = 100 - claudePct;

  return (
    <div className="relative flex h-full w-full flex-col justify-between px-6 pt-16 pb-20 text-[#121212]">
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <EyebrowPill bg="#E62E2D" color="#FFFFFF">
          <Newspaper className="h-3.5 w-3.5" />
          {w.eyebrow}
        </EyebrowPill>
        <span className="font-mono-tabular text-[11px] font-extrabold uppercase tracking-widest text-[#121212]/65">
          ARCHIVE EDITION
        </span>
      </motion.div>

      <div className="my-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.9, rotate: -3 }}
          animate={{ opacity: 1, scale: 1, rotate: -0.8 }}
          transition={{ delay: 0.16, ...SPRING }}
          className="rounded-2xl border-[2.5px] border-[#121212] bg-[#FAF4E8] p-5 zine-shadow"
        >
          <div className="flex items-center justify-between border-b-2 border-[#121212] pb-2">
            <span className="font-mono-tabular text-[10px] font-extrabold uppercase tracking-[0.18em]">
              THE DAILY PROMPT
            </span>
            <span className="font-mono-tabular text-[10px] font-extrabold uppercase text-[#E62E2D]">
              {w.dayOfWeek} · SPECIAL ISSUE
            </span>
          </div>

          <div className="mt-3 font-display text-[36px] font-extrabold leading-[0.9] text-[#E62E2D]">
            {w.displayDate}
          </div>

          <h3 className="mt-2 font-display text-[22px] font-extrabold leading-[1.02] text-[#121212]">
            {pickText(w.headline, mode)}
          </h3>
          <p className="mt-1.5 text-xs font-semibold leading-snug text-[#121212]/75">
            {pickText(w.subheadline, mode)}
          </p>

          {/* Big stat strip */}
          <div className="mt-4 grid grid-cols-3 gap-2 border-y-2 border-dashed border-[#121212]/25 py-3 text-center">
            <div>
              <div className="font-display text-[26px] font-extrabold leading-none text-[#121212]">
                <CountUp end={w.totalPrompts} duration={1100} />
              </div>
              <div className="mt-1 text-[9.5px] font-extrabold uppercase tracking-wider text-[#121212]/60">
                Prompts
              </div>
            </div>
            <div>
              <div className="font-display text-[26px] font-extrabold leading-none text-[#E62E2D]">
                <CountUp end={w.sessions} duration={1100} delay={150} />
              </div>
              <div className="mt-1 text-[9.5px] font-extrabold uppercase tracking-wider text-[#121212]/60">
                Sessions
              </div>
            </div>
            <div>
              <div className="font-display text-[22px] font-extrabold leading-none text-[#121212] pt-0.5">
                {w.peakHourLabel}
              </div>
              <div className="mt-1 text-[9.5px] font-extrabold uppercase tracking-wider text-[#121212]/60">
                Peak Rush
              </div>
            </div>
          </div>

          {/* Platform bar */}
          <div className="mt-3.5">
            <div className="mb-1 flex justify-between font-mono-tabular text-[10px] font-bold">
              <span>{p1Name} ({w.claudePrompts})</span>
              {p2Name && w.codexPrompts > 0 && <span>{p2Name} ({w.codexPrompts})</span>}
            </div>
            <div className="flex h-3 w-full overflow-hidden rounded-full border border-[#121212]">
              <div style={{ width: `${claudePct}%` }} className="bg-[#FF6B2C]" />
              {codexPct > 0 && <div style={{ width: `${codexPct}%` }} className="bg-[#00C896]" />}
            </div>
          </div>

          <div className="mt-3 rounded-xl bg-[#121212] px-3 py-2 text-center text-[11px] font-bold text-[#FAF4E8]">
            Lead Focus: <span className="text-[#D9FF00]">{pickText(w.topProject, mode)}</span>
          </div>
        </motion.div>
      </div>

      <div className="text-[11px] font-extrabold uppercase tracking-[0.12em] text-[#121212]/65">
        Verified single-day human activity record
      </div>
    </div>
  );
};
