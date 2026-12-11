import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Flame, Sparkles, TrendingUp, GraduationCap, Zap, Rocket, Quote, Compass, MessageSquare } from 'lucide-react';
import { PrivacyMode, WrappedData } from '../../types/wrapped';
import { CountUp } from '../CountUp';
import { EyebrowPill } from '../StickerBadge';

const SPRING = { type: 'spring' as const, stiffness: 250, damping: 23 };
const TABLE_FLIP_GIF = 'https://media.giphy.com/media/s0FsE5TsEF8g8/giphy.gif';

interface DirectorCutProps {
  data: WrappedData;
  mode: PrivacyMode;
  roastMode?: boolean;
}

/* ============================================================================
 * CARD 11 — THE HEAT INDEX (WHO TOOK THE MOST HEAT + PULL-QUOTE KEYWORDS)
 * ========================================================================== */
export const Card11HeatIndex: React.FC<DirectorCutProps> = ({ data, mode, roastMode }) => {
  const h = data.card_heatIndex;
  const [gifFailed, setGifFailed] = useState(false);

  return (
    <div className="relative flex h-full w-full flex-col justify-between px-5 pt-14 pb-16 text-white">
      {/* Animated Fire Blaze Glow in Roast Mode */}
      {roastMode && (
        <div className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-44 overflow-hidden">
          <motion.div
            animate={{ opacity: [0.42, 0.72, 0.48], scaleY: [0.96, 1.08, 0.98] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: 'easeInOut' }}
            style={{
              originY: 1,
              background:
                'radial-gradient(ellipse at 50% 100%, rgba(255, 88, 25, 0.75) 0%, rgba(255, 38, 0, 0.36) 45%, transparent 75%)',
            }}
            className="h-full w-full"
          />
          {['!', '!', '!', '🔥', '!'].map((ch, idx) => (
            <motion.span
              key={idx}
              initial={{ y: 30, opacity: 0 }}
              animate={{ y: [-6, -54, -90], opacity: [0, 0.85, 0] }}
              transition={{
                duration: 2.1 + idx * 0.25,
                repeat: Infinity,
                delay: idx * 0.38,
                ease: 'easeOut',
              }}
              style={{ left: `${14 + idx * 18}%` }}
              className="absolute bottom-6 font-display text-lg font-extrabold text-[#FFE047]/80"
            >
              {ch}
            </motion.span>
          ))}
        </div>
      )}

      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="relative z-10 flex items-center justify-between"
      >
        <EyebrowPill bg="rgba(255, 70, 50, 0.24)" color="#FF8A7A">
          <Flame className="h-3.5 w-3.5" />
          {h.eyebrow}
        </EyebrowPill>
        <span className="rounded-full bg-[#FFE047] px-2.5 py-0.5 font-mono-tabular text-[10px] font-extrabold uppercase text-[#111]">
          PEAK HEAT: {h.peakHeatHourLabel}
        </span>
      </motion.div>

      <div className="relative z-10 my-auto">
        <motion.h2
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className={`font-display ${
            roastMode ? 'text-[22px] leading-[1.0]' : 'text-[25px] leading-[1.0]'
          } font-extrabold tracking-[-0.03em]`}
        >
          {h.headline}
        </motion.h2>

        {/* Ranked Heat Scoreboard */}
        <div className={`${roastMode ? 'mt-2.5 space-y-1.5' : 'mt-3.5 space-y-2'}`}>
          {h.platforms.map((p, idx) => (
            <motion.div
              key={p.platform}
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.16 + idx * 0.1, ...SPRING }}
              className={`rounded-2xl border px-3.5 ${roastMode ? 'py-2' : 'py-2.5'} backdrop-blur-md ${
                idx === 0
                  ? 'border-[#FF5A36]/60 bg-[#FF5A36]/18'
                  : 'border-white/15 bg-black/35'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <span
                    className="flex h-7 w-7 items-center justify-center rounded-lg font-display text-sm font-extrabold text-[#111]"
                    style={{ backgroundColor: idx === 0 ? '#FFE047' : '#00E5A3' }}
                  >
                    #{p.rank}
                  </span>
                  <div>
                    <div className="font-grotesk text-[14.5px] font-extrabold leading-tight">
                      {p.platform}
                    </div>
                    <div className="font-mono-tabular text-[10px] text-white/70">
                      {p.annoyedCount} heated · {p.praiseCount} praise · {p.exclCount.toLocaleString()} !
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <div
                    className="font-grotesk text-[20px] font-extrabold leading-none tabular-nums"
                    style={{ color: idx === 0 ? '#FFE047' : '#00E5A3' }}
                  >
                    {p.annoyedPct}%
                  </div>
                  <div className="mt-0.5 text-[9px] font-bold uppercase text-white/55">
                    heat rate
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Editorial Pull-Quote Keyword Cards: Praise vs. Frustration */}
        <div className={`${roastMode ? 'mt-2.5' : 'mt-3.5'} grid grid-cols-2 gap-2.5`}>
          {/* Praise Pull-Quotes */}
          <motion.div
            initial={{ opacity: 0, y: 18, rotate: -2 }}
            animate={{ opacity: 1, y: 0, rotate: -1 }}
            transition={{ delay: 0.42, ...SPRING }}
            className={`rounded-2xl border-2 border-[#121212] bg-[#D9FF00] ${
              roastMode ? 'p-2.5' : 'p-3'
            } text-[#121212] zine-shadow-sm`}
          >
            <div className="flex items-center justify-between text-[9.5px] font-extrabold uppercase tracking-[0.13em]">
              <span className="flex items-center gap-1">
                <Quote className="h-3 w-3" /> High Praise
              </span>
              <Sparkles className="h-3 w-3" />
            </div>
            <div className="mt-1.5 space-y-0.5">
              {h.praiseQuotes.slice(0, roastMode ? 3 : 4).map((kw) => (
                <div key={kw.word} className="flex items-baseline justify-between gap-1">
                  <span className="truncate font-grotesk text-[12.5px] font-extrabold italic leading-tight">
                    “{kw.word}”
                  </span>
                  <span className="shrink-0 font-mono-tabular text-[10px] font-extrabold opacity-70">
                    {kw.count}×
                  </span>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Frustration Pull-Quotes */}
          <motion.div
            initial={{ opacity: 0, y: 18, rotate: 2 }}
            animate={{ opacity: 1, y: 0, rotate: 1 }}
            transition={{ delay: 0.54, ...SPRING }}
            className={`rounded-2xl border-2 border-[#121212] bg-[#FFF4EB] ${
              roastMode ? 'p-2.5' : 'p-3'
            } text-[#121212] zine-shadow-sm`}
          >
            <div className="flex items-center justify-between text-[9.5px] font-extrabold uppercase tracking-[0.13em] text-[#D92D20]">
              <span className="flex items-center gap-1">
                <Quote className="h-3 w-3" /> Peak Heat
              </span>
              <span>{mode === 'safe' ? 'PG' : 'RAW'}</span>
            </div>
            <div className="mt-1.5 space-y-0.5">
              {h.frustrationQuotes.slice(0, roastMode ? 3 : 4).map((kw) => {
                const label = mode === 'safe' && kw.safeWord ? kw.safeWord : kw.word;
                return (
                  <div key={kw.word} className="flex items-baseline justify-between gap-1">
                    <span className="truncate font-grotesk text-[12.5px] font-extrabold italic leading-tight">
                      “{label}”
                    </span>
                    <span className="shrink-0 font-mono-tabular text-[10px] font-extrabold text-[#D92D20]">
                      {kw.count}×
                    </span>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>

        {/* Roast Mode: Real Housewives Table-Flip Polaroid Sticker + ! Energy Callout */}
        {roastMode ? (
          <motion.div
            initial={{ opacity: 0, y: 14, rotate: -1 }}
            animate={{ opacity: 1, y: 0, rotate: -0.5 }}
            transition={{ delay: 0.65, ...SPRING }}
            className="mt-2.5 flex items-center gap-2.5 rounded-2xl border-2 border-[#FFE047]/70 bg-black/55 p-2 backdrop-blur-md"
          >
            <div className="relative h-[64px] w-[92px] shrink-0 overflow-hidden rounded-xl border-2 border-[#FFE047] bg-[#1F070B]">
              {!gifFailed ? (
                <img
                  src={TABLE_FLIP_GIF}
                  alt="Real Housewives table flip"
                  onError={() => setGifFailed(true)}
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center bg-gradient-to-br from-[#FF4632] to-[#7A0916] px-1 text-center">
                  <span className="font-mono-tabular text-[10px] font-extrabold text-[#FFE047]">
                    (╯°□°)╯︵ ┻━┻
                  </span>
                  <span className="mt-0.5 text-[8px] font-extrabold uppercase text-white">
                    11 PM FLIP
                  </span>
                </div>
              )}
            </div>
            <div className="min-w-0 text-[10.5px] font-semibold leading-snug text-white/90">
              <span className="font-extrabold text-[#FFE047]">🔥 ! Energy:</span>{' '}
              {h.exclSplitHeadline}
            </div>
          </motion.div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.68 }}
            className="mt-3 rounded-xl border border-white/15 bg-black/40 px-3.5 py-2 text-[11px] font-semibold leading-snug text-white/85"
          >
            <span className="font-extrabold text-[#FFE047]">! Energy:</span> {h.exclSplitHeadline}
          </motion.div>
        )}
      </div>

      <div className="relative z-10 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-white/60">
        Full frustration &amp; praise ledger inside Receipts
      </div>
    </div>
  );
};

/* ============================================================================
 * CARD 12 — EVOLUTION OF A PROMPT (Q1->Q4 ARC + TASTE VS PLUMBING + LEARNING)
 * ========================================================================== */
export const Card12PromptEvolution: React.FC<DirectorCutProps> = ({ data }) => {
  const e = data.card_promptEvolution;
  const maxW = Math.max(1, ...e.quarters.map((q) => q.avgWords));
  const plumbingPct = Math.max(0, Math.round((100 - e.tasteSharePct) * 10) / 10);

  return (
    <div className="relative flex h-full w-full flex-col justify-between px-5 pt-14 pb-16 text-white">
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <EyebrowPill bg="rgba(0, 229, 255, 0.18)" color="#00E5FF">
          <TrendingUp className="h-3.5 w-3.5" />
          {e.eyebrow}
        </EyebrowPill>
        <span className="rounded-full bg-[#D9FF00] px-2.5 py-0.5 font-mono-tabular text-[10px] font-extrabold text-[#111]">
          {e.growthMultiplier}× DEEPER
        </span>
      </motion.div>

      <div className="my-auto">
        <motion.h2
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-display text-[25px] font-extrabold leading-[1.0] tracking-[-0.03em]"
        >
          {e.headline}
        </motion.h2>

        {/* Q1 -> Q4 Escalating Prompt Depth Chart */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.18 }}
          className="mt-3.5 rounded-2xl border border-white/15 bg-black/35 p-3.5 backdrop-blur-md"
        >
          <div className="mb-2.5 flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.13em] text-white/65">
            <span>Avg Words / Prompt (Q1 → Q4)</span>
            <span className="text-[#D9FF00]">{data.meta.platforms[0]?.name ?? 'Primary AI'} Arc</span>
          </div>

          <div className="grid grid-cols-4 gap-2 items-end h-[118px]">
            {e.quarters.map((q, idx) => {
              const barPct = Math.max(14, Math.round((q.avgWords / maxW) * 100));
              const isPeak = idx === e.quarters.length - 1;
              return (
                <div key={q.quarter} className="flex h-full flex-col items-center justify-end gap-1">
                  <span
                    className={`font-mono-tabular text-[11px] font-extrabold ${
                      isPeak ? 'text-[#D9FF00]' : 'text-white/90'
                    }`}
                  >
                    {Math.round(q.avgWords)}w
                  </span>
                  <div className="flex h-[78px] w-full items-end">
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${barPct}%` }}
                      transition={{ delay: 0.25 + idx * 0.12, duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
                      className="w-full rounded-t-xl"
                      style={{
                        background: isPeak
                          ? 'linear-gradient(180deg, #D9FF00 0%, #1DB954 100%)'
                          : 'linear-gradient(180deg, #00E5FF 0%, #2563EB 100%)',
                      }}
                    />
                  </div>
                  <span className="font-mono-tabular text-[10px] font-extrabold text-white/75">
                    {q.quarter}
                  </span>
                </div>
              );
            })}
          </div>

          <p className="mt-2 border-t border-white/10 pt-2 text-[10px] leading-snug text-white/65">
            {e.voiceNote}
          </p>
        </motion.div>

        {/* Taste vs. Plumbing Ratio */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className="mt-3 rounded-2xl border border-white/15 bg-black/35 p-3.5 backdrop-blur-md"
        >
          <div className="flex items-center justify-between text-[10px] font-extrabold uppercase tracking-[0.12em]">
            <span className="text-[#D9FF00]">Taste &amp; Ideas ({e.tasteSharePct}%)</span>
            <span className="text-[#FF80CC]">Plumbing &amp; Ops ({plumbingPct}%)</span>
          </div>
          <div className="mt-1.5 flex h-3.5 w-full overflow-hidden rounded-full bg-white/10">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${e.tasteSharePct}%` }}
              transition={{ delay: 0.55, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="h-full bg-gradient-to-r from-[#D9FF00] to-[#00E5A3]"
            />
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${plumbingPct}%` }}
              transition={{ delay: 0.62, duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="h-full bg-gradient-to-r from-[#F037A5] to-[#7C3AED]"
            />
          </div>
          <div className="mt-1.5 flex items-center justify-between font-mono-tabular text-[10px] text-white/70">
            <span>Knowledge + Design: {e.tasteCount.toLocaleString()}</span>
            <span>Debug + Ops: {e.plumbingCount.toLocaleString()}</span>
          </div>
        </motion.div>

        {/* Learning Curve Callout */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.65, ...SPRING }}
          className="mt-3 flex items-center gap-3 rounded-2xl bg-[#121212] p-3 text-white zine-shadow-light"
        >
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#00E5FF] text-[#111]">
            <GraduationCap className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="font-mono-tabular text-[11px] font-extrabold text-[#00E5FF]">
              {e.learningCount.toLocaleString()} “WAIT, HOW DOES THAT WORK?” PROMPTS
            </div>
            <p className="text-[11px] leading-snug text-white/80">
              {e.learningHeadline}
            </p>
          </div>
        </motion.div>
      </div>

      <div className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-white/55">
        See all 6 prompt categories inside Receipts
      </div>
    </div>
  );
};

/* ============================================================================
 * CARD 13 — THE VIBE-CODER FLEX (AI LEVERAGE + SHIP VS SCRATCH + 1-WORD BOSS)
 * ========================================================================== */
export const Card13VibeCoderFlex: React.FC<DirectorCutProps> = ({ data }) => {
  const v = data.card_vibeCoderFlex;
  const totalDecisions = Math.max(1, v.shipCount + v.scratchCount);
  const shipPct = Math.round((v.shipCount / totalDecisions) * 100);

  return (
    <div className="relative flex h-full w-full flex-col justify-between px-5 pt-14 pb-16 text-white">
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <EyebrowPill bg="rgba(217, 255, 0, 0.18)" color="#D9FF00">
          <Zap className="h-3.5 w-3.5" />
          {v.eyebrow}
        </EyebrowPill>
        <span className="rounded-full bg-[#FF49B4] px-2.5 py-0.5 font-mono-tabular text-[10px] font-extrabold uppercase text-white">
          LET AI DRIVE
        </span>
      </motion.div>

      <div className="my-auto">
        {/* Hero Leverage Multiplier */}
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.14, ...SPRING }}
          className="flex items-baseline gap-2.5"
        >
          <span className="font-display text-[62px] font-extrabold leading-[0.86] text-[#D9FF00]">
            <CountUp end={v.autonomyRatio} decimals={1} duration={1300} suffix="×" />
          </span>
          <div className="min-w-0 leading-tight">
            <div className="font-grotesk text-[19px] font-extrabold uppercase tracking-tight text-white">
              LEVERAGE
            </div>
            <div className="font-mono-tabular text-[10px] font-bold text-[#00E5FF]">
              ACTIONS PER PROMPT
            </div>
          </div>
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.28 }}
          className="mt-2 text-[12.5px] font-semibold leading-snug text-white/85"
        >
          {v.autonomySubline}
        </motion.p>

        {/* Ship It vs. Scratch That Bar */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, ...SPRING }}
          className="mt-4 rounded-2xl border border-white/15 bg-black/38 p-3.5 backdrop-blur-md"
        >
          <div className="flex items-center justify-between">
            <span className="flex items-center gap-1.5 text-[10.5px] font-extrabold uppercase tracking-[0.12em] text-[#1DB954]">
              <Rocket className="h-3.5 w-3.5" />
              Ship It vs. Scratch That
            </span>
            <span className="rounded-md bg-[#1DB954] px-2 py-0.5 font-mono-tabular text-[11px] font-extrabold text-black">
              {v.shipToScratchRatio}× SHIP BIAS
            </span>
          </div>
          <div className="mt-2 flex h-3.5 w-full overflow-hidden rounded-full bg-white/10">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${shipPct}%` }}
              transition={{ delay: 0.5, duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
              className="h-full bg-gradient-to-r from-[#1DB954] to-[#D9FF00]"
            />
            <div className="h-full flex-1 bg-[#FF4632]" />
          </div>
          <div className="mt-1.5 flex items-center justify-between font-mono-tabular text-[10.5px] font-bold">
            <span className="text-[#D9FF00]">Ship / Approve: {v.shipCount.toLocaleString()}</span>
            <span className="text-[#FF8A7A]">Revert / Undo: {v.scratchCount.toLocaleString()}</span>
          </div>
        </motion.div>

        {/* 1-Word Executive Approvals Sticker Wall */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.58, ...SPRING }}
          className="mt-3.5 rounded-2xl border-2 border-[#121212] bg-[#FAF4E8] p-3.5 text-[#121212] zine-shadow"
        >
          <div className="flex items-center justify-between text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#5B2EFF]">
            <span>1-Word Executive Commands</span>
            <span className="font-mono-tabular text-[#121212]/60">TOP REPLIES</span>
          </div>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {v.oneWordApprovals.slice(0, 7).map((cmd, idx) => (
              <motion.span
                key={cmd.word}
                initial={{ opacity: 0, scale: 0.8 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.66 + idx * 0.05, ...SPRING }}
                className={`inline-flex items-center gap-1 rounded-xl border-2 border-[#121212] px-2.5 py-1 font-grotesk text-[12px] font-extrabold uppercase ${
                  idx === 0
                    ? 'bg-[#D9FF00] text-[#121212]'
                    : idx === 1
                      ? 'bg-[#121212] text-[#D9FF00]'
                      : idx === 2
                        ? 'bg-[#FF49B4] text-white'
                        : 'bg-white text-[#121212]'
                }`}
              >
                {cmd.word}
                <span className="font-mono-tabular text-[10px] opacity-75">
                  {cmd.count}×
                </span>
              </motion.span>
            ))}
          </div>
        </motion.div>
      </div>

      <div className="text-[10.5px] font-semibold uppercase tracking-[0.12em] text-white/55">
        You set direction · the fleet executed {v.totalActions.toLocaleString()} steps
      </div>
    </div>
  );
};

/* ============================================================================
 * CARD 08 — DRIVER VS. PASSENGER (PUSHBACK, JUDGMENT & TURNS TO ANSWER)
 * ========================================================================== */
export const Card08DriverPassenger: React.FC<DirectorCutProps> = ({ data, roastMode }) => {
  const dp = data.card_driverPassenger;
  if (!dp) {
    return <Card13VibeCoderFlex data={data} mode="personal" roastMode={roastMode} />;
  }

  return (
    <div className="relative flex h-full w-full flex-col justify-between px-5 pt-14 pb-16 text-white">
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between gap-2"
      >
        <EyebrowPill
          bg={roastMode ? 'rgba(255, 73, 180, 0.25)' : 'rgba(217, 255, 0, 0.18)'}
          color={roastMode ? '#FF80CC' : '#D9FF00'}
        >
          <Compass className="h-3.5 w-3.5" />
          {dp.eyebrow}
        </EyebrowPill>
        <span className="shrink-0 rounded-full bg-[#D9FF00] px-2.5 py-0.5 font-mono-tabular text-[10px] font-extrabold text-[#111]">
          {dp.pushbackRatio}× PUSHBACK
        </span>
      </motion.div>

      <div className="my-auto space-y-2.5">
        <motion.h2
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-display text-[23px] font-extrabold leading-[1.03] tracking-[-0.03em]"
        >
          {dp.headline}
        </motion.h2>

        {/* Driver vs. Passenger Main Split Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.12, ...SPRING }}
          className="rounded-2xl border border-white/15 bg-black/35 p-3.5 backdrop-blur-md"
        >
          <div className="flex items-end justify-between">
            <div>
              <div className="font-mono-tabular text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-[#D9FF00]">
                DRIVER (STEERING &amp; PUSHBACK)
              </div>
              <div className="font-display text-[36px] font-extrabold leading-none text-[#D9FF00]">
                <CountUp end={dp.driverPct} suffix="%" />
              </div>
            </div>
            <div className="text-right">
              <div className="font-mono-tabular text-[9.5px] font-extrabold uppercase tracking-[0.14em] text-[#FF80CC]">
                PASSENGER
              </div>
              <div className="font-display text-[26px] font-extrabold leading-none text-[#FF80CC]">
                {dp.passengerPct}%
              </div>
            </div>
          </div>

          {/* Dual Progress Bar */}
          <div className="mt-2.5 flex h-3.5 w-full overflow-hidden rounded-full bg-white/10">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.max(8, dp.driverPct)}%` }}
              transition={{ delay: 0.24, duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
              className="h-full bg-gradient-to-r from-[#D9FF00] to-[#1DB954]"
            />
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${Math.max(5, dp.passengerPct)}%` }}
              transition={{ delay: 0.32, duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
              className="h-full bg-gradient-to-r from-[#FF49B4] to-[#FF6B57]"
            />
          </div>

          <div className="mt-2 flex items-center justify-between font-mono-tabular text-[10px] text-white/70">
            <span>{dp.pushbackCount.toLocaleString()} steers &amp; pushbacks</span>
            <span>{dp.deferCount.toLocaleString()} “proceed / yes”</span>
          </div>
        </motion.div>

        {/* Two Judgment Signal Pills: WTF/Why + Ask-to-Think vs Decide-for-Me */}
        <div className="grid grid-cols-2 gap-2">
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.32, ...SPRING }}
            className="rounded-2xl border border-[#FF49B4]/35 bg-[#FF49B4]/12 px-3 py-2.5"
          >
            <div className="font-mono-tabular text-[9px] font-extrabold uppercase tracking-[0.13em] text-[#FF80CC]">
              WTF? / WHY? CHECKS
            </div>
            <div className="mt-0.5 font-display text-[26px] font-extrabold leading-none text-white">
              {dp.wtfWhyCount.toLocaleString()}
            </div>
            <div className="mt-1 text-[10px] font-semibold leading-tight text-white/75">
              Times you stopped AI to challenge it
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.38, ...SPRING }}
            className="rounded-2xl border border-[#00E5A3]/35 bg-[#00E5A3]/12 px-3 py-2.5"
          >
            <div className="font-mono-tabular text-[9px] font-extrabold uppercase tracking-[0.13em] text-[#00E5A3]">
              THINK PARTNER RATIO
            </div>
            <div className="mt-0.5 font-display text-[26px] font-extrabold leading-none text-white">
              {dp.thinkRatio}×
            </div>
            <div className="mt-1 text-[10px] font-semibold leading-tight text-white/75">
              {dp.askThinkCount.toLocaleString()} “explain/compare” vs {dp.decideForMeCount} “just pick”
            </div>
          </motion.div>
        </div>

        {/* Turns to Answer Strip */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.48, ...SPRING }}
          className="rounded-2xl border-2 border-[#121212] bg-[#FAF4E8] p-3 text-[#121212] zine-shadow-sm"
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1 font-mono-tabular text-[9.5px] font-extrabold uppercase tracking-[0.12em] text-[#5B2EFF]">
              <MessageSquare className="h-3 w-3" /> Turns to Answer
            </span>
            <span className="font-mono-tabular text-[11px] font-extrabold text-[#121212]">
              {dp.medianTurns} median · {dp.maxTurns} max
            </span>
          </div>

          <div className="mt-2 flex h-2.5 w-full overflow-hidden rounded-full border border-[#121212]/25 bg-black/10">
            <div style={{ width: `${dp.quickHitPct}%` }} className="h-full bg-[#1DB954]" />
            <div style={{ width: `${dp.workingPct}%` }} className="h-full bg-[#5B2EFF]" />
            <div style={{ width: `${dp.deepPct}%` }} className="h-full bg-[#FF49B4]" />
          </div>

          <div className="mt-1.5 flex items-center justify-between font-mono-tabular text-[9.5px] font-bold text-[#121212]/75">
            <span>Quick 1–2: {dp.quickHitPct}%</span>
            <span>Working 3–9: {dp.workingPct}%</span>
            <span>Deep 10+: {dp.deepPct}%</span>
          </div>
        </motion.div>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.58 }}
          className="text-[11px] font-semibold leading-snug text-white/85"
        >
          {dp.verdict}
        </motion.p>
      </div>

      <div className="text-[10px] font-semibold uppercase tracking-[0.12em] text-white/55">
        In-chat steering ratio · real judgment also happens off-screen
      </div>
    </div>
  );
};
