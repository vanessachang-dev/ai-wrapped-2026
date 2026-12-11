import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { HelpCircle, Trophy, TrendingUp, FolderGit2, CheckCircle2, XCircle, Rocket, Skull } from 'lucide-react';
import { PrivacyMode, WrappedData } from '../../types/wrapped';
import { EyebrowPill, pickText } from '../StickerBadge';
import { CompanyHeartBadge } from '../CompanyHeartBadge';

const SPRING = { type: 'spring' as const, stiffness: 250, damping: 23 };

interface ActTwoProps {
  data: WrappedData;
  mode: PrivacyMode;
  roastMode?: boolean;
  paused?: boolean;
  reelMode?: boolean;
  onQuizAnswered?: (correct: boolean) => void;
  onTapSfx?: () => void;
}

/* ============================================================================
 * CARD 05 — INTERACTIVE TOP COMPANION QUIZ (2025/26 SPOTIFY SIGNATURE)
 * ========================================================================== */
export const Card05Quiz: React.FC<ActTwoProps> = ({ data, reelMode, onQuizAnswered }) => {
  const q = data.card05_quiz;
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const selectedOption = q.options.find((o) => o.id === selectedId);
  const answered = selectedId !== null;

  useEffect(() => {
    if (!reelMode || answered) return;
    const winner = q.options.find((o) => o.isCorrect);
    if (!winner) return;
    const id = window.setTimeout(() => {
      setSelectedId(winner.id);
      onQuizAnswered?.(true);
      try {
        confetti({
          particleCount: 55,
          spread: 68,
          origin: { y: 0.58 },
          colors: ['#D9FF00', '#1DB954', '#FFE047', '#F037A5'],
        });
      } catch {
        // ignore
      }
    }, 1350);
    return () => window.clearTimeout(id);
  }, [reelMode, answered, q.options, onQuizAnswered]);

  const handlePick = (e: React.MouseEvent, id: string, isCorrect: boolean) => {
    e.stopPropagation();
    if (answered) return;
    setSelectedId(id);
    onQuizAnswered?.(isCorrect);
    if (isCorrect) {
      try {
        confetti({
          particleCount: 55,
          spread: 68,
          origin: { y: 0.58 },
          colors: ['#D9FF00', '#1DB954', '#FFE047', '#F037A5'],
        });
      } catch {
        // ignore if canvas unavailable
      }
    }
  };

  return (
    <div className="relative flex h-full w-full flex-col justify-between px-5 pt-14 pb-16 text-white">
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <EyebrowPill bg="rgba(255, 224, 71, 0.2)" color="#FFE047">
          <HelpCircle className="h-3.5 w-3.5" />
          {q.eyebrow}
        </EyebrowPill>
        {!answered && (
          <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white/85">
            Tap to guess
          </span>
        )}
      </motion.div>

      <div className="my-auto">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12, duration: 0.45 }}
          className="font-display text-[25px] font-extrabold leading-[1.0] tracking-[-0.03em]"
        >
          {q.question}
        </motion.h2>

        <div className={`mt-3.5 ${answered ? 'space-y-1.5' : 'space-y-2'}`}>
          {q.options.map((opt, idx) => {
            const isPicked = selectedId === opt.id;
            const revealCorrect = answered && opt.isCorrect;
            const revealWrong = answered && isPicked && !opt.isCorrect;

            return (
              <motion.button
                key={opt.id}
                type="button"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.22 + idx * 0.08, ...SPRING }}
                onClick={(e) => handlePick(e, opt.id, opt.isCorrect)}
                className={`group relative flex w-full items-center justify-between rounded-2xl border-2 px-3.5 ${
                  answered ? 'py-2' : 'py-3'
                } text-left transition-all ${
                  revealCorrect
                    ? 'border-[#D9FF00] bg-[#D9FF00] text-[#111]'
                    : revealWrong
                      ? 'border-white/25 bg-black/55 text-white/75'
                      : answered
                        ? 'border-white/10 bg-black/25 text-white/45'
                        : 'border-white/20 bg-black/35 text-white hover:border-[#FFE047] hover:bg-black/50 active:scale-[0.98]'
                }`}
              >
                <div>
                  <div className="font-grotesk text-[14.5px] font-extrabold leading-tight">
                    {opt.label}
                  </div>
                  <div
                    className={`mt-0.5 text-[10.5px] font-semibold ${
                      revealCorrect ? 'text-black/75' : 'text-white/60'
                    }`}
                  >
                    {answered ? opt.statCallout : opt.sublabel}
                  </div>
                </div>
                <div className="ml-2 shrink-0">
                  {revealCorrect ? (
                    <CheckCircle2 className="h-5 w-5 text-[#111]" />
                  ) : revealWrong ? (
                    <XCircle className="h-5 w-5 text-[#FF6B6B]" />
                  ) : (
                    <span
                      className="inline-block h-3.5 w-3.5 rounded-full border-2 border-white/40"
                      style={{ backgroundColor: answered ? 'transparent' : opt.accentColor }}
                    />
                  )}
                </div>
              </motion.button>
            );
          })}
        </div>

        <AnimatePresence>
          {answered && (
            <motion.div
              initial={{ opacity: 0, y: 14, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={SPRING}
              className="mt-3 rounded-2xl bg-[#121212] p-3 text-white zine-shadow-light"
            >
              <div className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#FFE047]">
                {selectedOption?.isCorrect ? 'NAILED IT · INSTINCT CHECK PASSED' : 'PLOT TWIST · NOT QUITE'}
              </div>
              <div className="mt-0.5 font-display text-[15px] font-extrabold leading-tight">
                {q.winnerHeadline}
              </div>
              <p className="mt-1 text-[11px] leading-snug text-white/75">
                {q.winnerBody}
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="text-[10.5px] font-semibold uppercase tracking-[0.13em] text-white/65">
        {answered ? 'Tap right to see your full Top 5 →' : 'Progress paused until you pick'}
      </div>
    </div>
  );
};

/* ============================================================================
 * CARD 06 — YOUR TOP 5 MODELS (CLASSIC SPOTIFY RANKED SPINE)
 * ========================================================================== */
export const Card06TopModels: React.FC<ActTwoProps> = ({ data }) => {
  const m = data.card06_topModels;
  const maxTokens = Math.max(1, ...m.models.map((x) => x.tokens));

  return (
    <div className="relative flex h-full w-full flex-col justify-between px-5 pt-14 pb-16 text-white">
      <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}>
        <EyebrowPill bg="rgba(29, 185, 84, 0.2)" color="#1DB954">
          <Trophy className="h-3.5 w-3.5" />
          {m.eyebrow}
        </EyebrowPill>
      </motion.div>

      <div className="my-auto">
        <div className="flex items-center justify-between gap-3">
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="min-w-0 flex-1 font-display text-[22px] font-extrabold leading-[1.04] tracking-[-0.03em]"
          >
            {m.headline}
          </motion.h2>
          <CompanyHeartBadge
            platformName={m.models[0]?.platform ?? data.meta.platforms[0]?.name ?? 'Claude Code'}
            size={54}
          />
        </div>

        <div className="mt-4 space-y-2">
          {m.models.slice(0, 5).map((item, i) => {
            const pct = Math.max(14, Math.round((item.tokens / maxTokens) * 100));
            return (
              <motion.div
                key={item.name}
                initial={{ opacity: 0, x: -34 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.22 + i * 0.09, ...SPRING }}
                className="relative overflow-hidden rounded-2xl border border-white/10 bg-white/[0.06] px-3 py-2.5 backdrop-blur-md"
              >
                {/* Proportional background fill */}
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${pct}%` }}
                  transition={{ delay: 0.36 + i * 0.09, duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
                  className="pointer-events-none absolute inset-y-0 left-0 opacity-20"
                  style={{ backgroundColor: item.accentColor }}
                />

                <div className="relative flex items-center gap-3">
                  <div
                    className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl font-display text-base font-extrabold text-[#111]"
                    style={{ backgroundColor: item.accentColor }}
                  >
                    {item.rank}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate font-grotesk text-[15px] font-extrabold text-white">
                        {item.displayName}
                      </span>
                    </div>
                    <div className="mt-0.5 flex items-center gap-1.5 text-[10.5px] font-semibold text-white/65">
                      <span>{item.platform}</span>
                      <span className="opacity-40">•</span>
                      <span className="font-mono-tabular">
                        {item.turns.toLocaleString()} {item.platform === 'Codex' ? 'turns' : 'turns'}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <div
                      className="font-mono-tabular text-sm font-extrabold"
                      style={{ color: item.accentColor }}
                    >
                      {item.tokensFormatted}
                    </div>
                    <div className="font-mono-tabular text-[10px] text-white/50">
                      {item.sharePct}%
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>

      <div className="text-[10.5px] font-semibold uppercase tracking-[0.13em] text-white/50">
        Ranked by total 2026 tokens across both harnesses
      </div>
    </div>
  );
};

/* ============================================================================
 * CARD 07 — THE 2026 PLATFORM SPRINT (ANIMATED MONTH-BY-MONTH RACE)
 * ========================================================================== */
export const Card07PlatformSprint: React.FC<ActTwoProps> = ({ data, paused, reelMode, onTapSfx }) => {
  const sp = data.card07_platformSprint;
  const months = sp.months;
  const [activeIdx, setActiveIdx] = useState(0);
  const [autoRunning, setAutoRunning] = useState(true);

  useEffect(() => {
    if (!autoRunning || paused) return;
    if (activeIdx >= months.length - 1) return;
    const id = window.setTimeout(() => {
      setActiveIdx((i) => Math.min(months.length - 1, i + 1));
    }, reelMode ? 245 : 520);
    return () => window.clearTimeout(id);
  }, [activeIdx, autoRunning, paused, reelMode, months.length]);

  const p1Name = data.meta.platforms[0]?.name ?? 'Claude Code';
  const p2Name = data.meta.platforms[1]?.name ?? 'Codex';
  const hasTwoPlatforms = data.meta.platforms.length > 1 && months.some((m) => m.codex > 0);
  const current = months[activeIdx] || months[0];
  const maxMonthVal = Math.max(1, ...months.map((m) => Math.max(m.claude, m.codex)));
  const claudePct = Math.max(6, Math.round((current.claude / maxMonthVal) * 100));
  const codexPct = Math.max(6, Math.round((current.codex / maxMonthVal) * 100));

  // Build SVG path for mini timeline sparklines
  const chartW = 300;
  const chartH = 60;
  const stepX = chartW / Math.max(1, months.length - 1);
  const toY = (v: number) => chartH - 8 - (v / maxMonthVal) * (chartH - 16);

  const claudePath = months
    .slice(0, activeIdx + 1)
    .map((m, i) => `${i === 0 ? 'M' : 'L'} ${i * stepX} ${toY(m.claude)}`)
    .join(' ');
  const codexPath = months
    .slice(0, activeIdx + 1)
    .map((m, i) => `${i === 0 ? 'M' : 'L'} ${i * stepX} ${toY(m.codex)}`)
    .join(' ');

  return (
    <div className="relative flex h-full w-full flex-col justify-between px-5 pt-14 pb-16 text-white">
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <EyebrowPill bg="rgba(0, 229, 163, 0.18)" color="#00E5A3">
          <TrendingUp className="h-3.5 w-3.5" />
          {sp.eyebrow}
        </EyebrowPill>
        <span className="rounded-full bg-white/15 px-3 py-1 font-mono-tabular text-xs font-extrabold text-[#D9FF00]">
          {current.label.toUpperCase()} 2026
        </span>
      </motion.div>

      <div className="my-auto">
        <div className="flex items-center justify-between gap-3">
          <motion.h2
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            className="min-w-0 flex-1 font-display text-[21px] font-extrabold leading-[1.04] tracking-[-0.03em]"
          >
            {sp.headline}
          </motion.h2>
          <CompanyHeartBadge
            platformName={
              current.winner && current.winner !== 'Tie'
                ? current.winner
                : p1Name
            }
            size={54}
          />
        </div>

        {/* Live Racing Bars */}
        <div className="mt-3.5 space-y-3 rounded-2xl border border-white/15 bg-black/35 p-3.5 backdrop-blur-md">
          {/* Primary platform lane */}
          <div>
            <div className="mb-1 flex items-center justify-between text-xs font-bold">
              <span className="flex items-center gap-2 text-[#FF7A45]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#FF6B2C]" />
                {p1Name}
                {current.winner === p1Name && (
                  <span className="rounded bg-[#FF6B2C] px-1.5 py-0.5 text-[9px] font-extrabold uppercase text-black">
                    #1
                  </span>
                )}
              </span>
              <span className="font-mono-tabular text-white">
                {current.claude.toLocaleString()} prompts
              </span>
            </div>
            <div className="h-3.5 w-full overflow-hidden rounded-full bg-white/10">
              <motion.div
                animate={{ width: `${claudePct}%` }}
                transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                className="h-full rounded-full bg-gradient-to-r from-[#FF4632] to-[#FF9B3D]"
              />
            </div>
          </div>

          {/* Secondary platform lane (only if 2nd platform present) */}
          {hasTwoPlatforms && (
          <div>
            <div className="mb-1 flex items-center justify-between text-xs font-bold">
              <span className="flex items-center gap-2 text-[#00E5A3]">
                <span className="h-2.5 w-2.5 rounded-full bg-[#00E5A3]" />
                {p2Name}
                {current.winner === p2Name && (
                  <span className="rounded bg-[#00E5A3] px-1.5 py-0.5 text-[9px] font-extrabold uppercase text-black">
                    #1
                  </span>
                )}
              </span>
              <span className="font-mono-tabular text-white">
                {current.codex.toLocaleString()} prompts
              </span>
            </div>
            <div className="h-3.5 w-full overflow-hidden rounded-full bg-white/10">
              <motion.div
                animate={{ width: `${codexPct}%` }}
                transition={{ duration: 0.42, ease: [0.16, 1, 0.3, 1] }}
                className="h-full rounded-full bg-gradient-to-r from-[#00B8FF] to-[#00E5A3]"
              />
            </div>
          </div>
          )}

          {/* Ribbon Race Sparkline */}
          <div className="pt-1">
            <svg viewBox={`0 0 ${chartW} ${chartH}`} className="h-[60px] w-full overflow-visible">
              <line x1="0" y1={chartH - 8} x2={chartW} y2={chartH - 8} stroke="rgba(255,255,255,0.12)" strokeWidth="1" />
              {claudePath && (
                <path d={claudePath} fill="none" stroke="#FF6B2C" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              )}
              {codexPath && (
                <path d={codexPath} fill="none" stroke="#00E5A3" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              )}
              <circle cx={activeIdx * stepX} cy={toY(current.claude)} r="4.5" fill="#FF6B2C" stroke="#fff" strokeWidth="1.5" />
              <circle cx={activeIdx * stepX} cy={toY(current.codex)} r="4.5" fill="#00E5A3" stroke="#fff" strokeWidth="1.5" />
            </svg>
          </div>

          {/* Interactive Month Scrubber */}
          <div className="flex items-center justify-between gap-0.5">
            {months.map((m, i) => (
              <button
                key={m.month}
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setAutoRunning(false);
                  setActiveIdx(i);
                  onTapSfx?.();
                }}
                className={`rounded-md px-1 py-0.5 font-mono-tabular text-[9px] font-bold uppercase transition ${
                  i === activeIdx
                    ? 'bg-[#D9FF00] text-black scale-110'
                    : i < activeIdx
                      ? 'text-white/80 hover:bg-white/10'
                      : 'text-white/35 hover:bg-white/10'
                }`}
              >
                {m.label.slice(0, 1)}
              </button>
            ))}
          </div>
        </div>

        {/* Plot Twist Banner */}
        <motion.div
          key={current.callout || sp.plotTwistTitle}
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="mt-3 rounded-2xl border border-[#D9FF00]/30 bg-[#D9FF00]/12 px-3.5 py-2.5"
        >
          <div className="text-[10.5px] font-extrabold uppercase tracking-[0.14em] text-[#D9FF00]">
            {current.callout || sp.plotTwistTitle}
          </div>
          <p className="mt-0.5 text-[11.5px] leading-snug text-white/85">
            {sp.plotTwistSubtitle}
          </p>
        </motion.div>
      </div>

      <div className="text-[10.5px] font-semibold uppercase tracking-[0.13em] text-white/50">
        Tap any month initial above to scrub the race
      </div>
    </div>
  );
};

/* ============================================================================
 * CARD 07 — WHAT YOU BUILT / RECURRING OBSESSIONS VS. GRAVEYARD / RABBIT HOLES
 * ========================================================================== */
export const Card08TopProjects: React.FC<ActTwoProps> = ({ data, mode, roastMode }) => {
  const p = data.card08_topProjects;
  const overview = p.buildOverview;

  if (!overview) {
    return (
      <div className="relative flex h-full w-full flex-col justify-between px-5 pt-14 pb-16 text-[#121212]">
        <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}>
          <EyebrowPill bg="#121212" color="#F6EFE2">
            <FolderGit2 className="h-3.5 w-3.5 text-[#1DB954]" />
            {p.eyebrow}
          </EyebrowPill>
        </motion.div>

        <div className="my-auto">
          <motion.h2
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            className="font-display text-[26px] font-extrabold leading-[1.0] tracking-[-0.03em]"
          >
            {p.headline}
          </motion.h2>

          <div className="mt-4 space-y-2">
            {p.projects.slice(0, 5).map((proj, idx) => {
              const tilt = idx % 2 === 0 ? -0.7 : 0.7;
              return (
                <motion.div
                  key={proj.rank}
                  initial={{ opacity: 0, y: 24, rotate: tilt * 3 }}
                  animate={{ opacity: 1, y: 0, rotate: tilt }}
                  transition={{ delay: 0.18 + idx * 0.08, ...SPRING }}
                  className="flex items-center gap-3 rounded-2xl border-2 border-[#121212] bg-white px-3 py-2.5 zine-shadow-sm"
                >
                  <div
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border-2 border-[#121212] font-display text-base font-extrabold text-[#121212]"
                    style={{ backgroundColor: proj.accentColor }}
                  >
                    0{proj.rank}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="truncate font-grotesk text-[15px] font-extrabold text-[#121212]">
                        {pickText(proj.name, mode)}
                      </span>
                    </div>
                    <div className="truncate text-[11px] font-semibold text-[#121212]/65">
                      {pickText(proj.tagline, mode)}
                    </div>
                  </div>
                  <div className="shrink-0 text-right">
                    <div className="font-mono-tabular text-sm font-extrabold text-[#121212]">
                      {proj.prompts.toLocaleString()}
                    </div>
                    <div className="rounded bg-[#121212] px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
                      {proj.primaryPlatform}
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.12em] text-[#121212]/60">
          <span>Git worktrees collapsed into repos</span>
          <span>{mode === 'safe' ? 'Safe Aliases On' : 'Personal Mode'}</span>
        </div>
      </div>
    );
  }

  const leftBadge = overview.leftBadge ?? 'Live & Shipped';
  const rightBadge = overview.rightBadge ?? 'Evolved / RIP';

  return (
    <div className="relative flex h-full w-full flex-col justify-between px-4 pt-14 pb-16 text-[#121212]">
      <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}>
        <EyebrowPill bg={roastMode ? '#FF3B30' : '#121212'} color="#FAF4E8">
          <FolderGit2 className={`h-3.5 w-3.5 ${roastMode ? 'text-white' : 'text-[#1DB954]'}`} />
          {p.eyebrow}
        </EyebrowPill>
      </motion.div>

      <div className="my-auto space-y-2.5">
        {/* Hero Total Builds Banner */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={SPRING}
          className="rounded-2xl border-2 border-[#121212] bg-[#121212] px-3.5 py-2.5 text-[#FAF4E8] zine-shadow-sm"
        >
          <div className="flex items-baseline gap-2.5">
            <span className="font-display text-[42px] font-extrabold leading-none tracking-[-0.04em] text-[#D9FF00]">
              {overview.totalCount.toLocaleString()}
            </span>
            <div className="min-w-0">
              <div className="font-mono-tabular text-[10px] font-extrabold uppercase tracking-[0.15em] text-[#1DB954]">
                {overview.totalLabel}
              </div>
              <div className="mt-0.5 text-[11px] font-semibold leading-tight text-white/85">
                {overview.subtitle}
              </div>
            </div>
          </div>
        </motion.div>

        {/* By The Numbers — 2x2 Breakdown Grid */}
        <div className="grid grid-cols-2 gap-1.5">
          {overview.byTheNumbers.slice(0, 4).map((bucket, idx) => (
            <motion.div
              key={bucket.label}
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 + idx * 0.05, ...SPRING }}
              className="flex items-center gap-2 rounded-xl border-2 border-[#121212] bg-white px-2.5 py-2 zine-shadow-sm"
            >
              <div
                className="flex h-8 min-w-8 shrink-0 items-center justify-center rounded-lg border-[1.5px] border-[#121212] px-1 font-grotesk text-[12.5px] font-extrabold tracking-tight text-[#121212]"
                style={{ backgroundColor: bucket.accentColor }}
              >
                {bucket.count >= 1000 ? `${(bucket.count / 1000).toFixed(1)}k` : bucket.count}
              </div>
              <div className="min-w-0">
                <div className="truncate font-grotesk text-[11.5px] font-extrabold leading-tight text-[#121212]">
                  {bucket.label}
                </div>
                <div className="truncate text-[9.5px] font-semibold text-[#121212]/60">
                  {bucket.sublabel}
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        {/* Two-Column Split: Live & Shipped vs. Evolved / RIP (or Obsessions vs. 1-Day Rabbit Holes) */}
        <div className="grid grid-cols-2 gap-2">
          <motion.div
            initial={{ opacity: 0, x: -12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.28, ...SPRING }}
            className="rounded-2xl border-2 border-[#121212] bg-white p-2.5 zine-shadow-sm"
          >
            <div className="mb-1.5 inline-flex max-w-full items-center gap-1 rounded-md bg-[#1DB954] px-1.5 py-0.5 font-mono-tabular text-[8.5px] font-extrabold uppercase tracking-wider text-[#121212]">
              <Rocket className="h-2.5 w-2.5 shrink-0" />
              <span className="truncate">{leftBadge}</span>
            </div>
            <div className="space-y-1.5">
              {overview.shipped.slice(0, 6).map((item, idx) => (
                <div key={`${item.name.safe}-${idx}`} className="leading-tight">
                  <div className="truncate font-grotesk text-[11px] font-extrabold text-[#121212]">
                    {pickText(item.name, mode)}
                  </div>
                  <div className="truncate text-[9.5px] font-semibold text-[#0B6E3B]">
                    {pickText(item.note, mode)}
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 12 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.34, ...SPRING }}
            className="rounded-2xl border-2 border-[#121212] bg-[#FAF0E6] p-2.5 zine-shadow-sm"
          >
            <div className="mb-1.5 inline-flex max-w-full items-center gap-1 rounded-md bg-[#121212] px-1.5 py-0.5 font-mono-tabular text-[8.5px] font-extrabold uppercase tracking-wider text-[#FF6B57]">
              <Skull className="h-2.5 w-2.5 shrink-0" />
              <span className="truncate">{rightBadge}</span>
            </div>
            <div className="space-y-1.5">
              {overview.graveyard.slice(0, 6).map((item, idx) => {
                const badgeText =
                  item.statusLabel ?? (item.status === 'evolved' ? 'EVOLVED' : 'RIP');
                return (
                  <div key={`${item.name.safe}-${idx}`} className="leading-tight">
                    <div className="flex items-center gap-1">
                      <span className="truncate font-grotesk text-[11px] font-extrabold text-[#121212]">
                        {pickText(item.name, mode)}
                      </span>
                      <span
                        className={`shrink-0 rounded px-1 py-[1px] font-mono-tabular text-[7.5px] font-extrabold uppercase ${
                          item.status === 'evolved'
                            ? 'bg-[#5B2EFF]/15 text-[#5B2EFF]'
                            : 'bg-[#FF3B30]/15 text-[#C81E1E]'
                        }`}
                      >
                        {badgeText}
                      </span>
                    </div>
                    <div className="truncate text-[9.5px] font-semibold text-[#121212]/60">
                      {pickText(item.note, mode)}
                    </div>
                  </div>
                );
              })}
            </div>
          </motion.div>
        </div>
      </div>

      <div className="flex items-center justify-between gap-2 text-[9.5px] font-bold uppercase tracking-[0.1em] text-[#121212]/60">
        <span className="truncate">{overview.footerLeft ?? 'Receipts → Builds for full ledger'}</span>
        <span className="shrink-0">{mode === 'safe' ? 'Safe Mode' : 'Personal'}</span>
      </div>
    </div>
  );
};
