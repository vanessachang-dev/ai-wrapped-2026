import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import confetti from 'canvas-confetti';
import { HelpCircle, Trophy, TrendingUp, FolderGit2, CheckCircle2, XCircle } from 'lucide-react';
import { PrivacyMode, WrappedData, WrappedVibe } from '../../types/wrapped';
import { buildRoastDeck } from '../../utils/roastCopy';
import { EyebrowPill, pickText } from '../StickerBadge';

const SPRING = { type: 'spring' as const, stiffness: 250, damping: 23 };

interface ActTwoProps {
  data: WrappedData;
  mode: PrivacyMode;
  vibe?: WrappedVibe;
  paused?: boolean;
  reelMode?: boolean;
  onQuizAnswered?: (correct: boolean) => void;
  onTapSfx?: () => void;
}

/* ============================================================================
 * CARD 05 — INTERACTIVE TOP COMPANION QUIZ (2025/26 SPOTIFY SIGNATURE)
 * ========================================================================== */
export const Card05Quiz: React.FC<ActTwoProps> = ({ data, mode, vibe = 'classic', reelMode, onQuizAnswered }) => {
  const q = data.card05_quiz;
  const isRoast = vibe === 'roast';
  const roast = isRoast ? buildRoastDeck(data, mode).card04_quiz : null;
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
          {isRoast ? roast!.eyebrow : q.eyebrow}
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
          {isRoast ? roast!.question : q.question}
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
                {selectedOption?.isCorrect
                  ? isRoast
                    ? roast!.correctBanner
                    : 'NAILED IT · INSTINCT CHECK PASSED'
                  : isRoast
                    ? roast!.wrongBanner
                    : 'PLOT TWIST · NOT QUITE'}
              </div>
              <div className="mt-0.5 font-display text-[15px] font-extrabold leading-tight">
                {q.winnerHeadline}
              </div>
              <p className="mt-1 text-[11px] leading-snug text-white/75">
                {isRoast ? roast!.winnerBody : q.winnerBody}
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
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="font-display text-[23px] font-extrabold leading-[1.04] tracking-[-0.03em]"
        >
          {m.headline}
        </motion.h2>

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
export const Card07PlatformSprint: React.FC<ActTwoProps> = ({ data, mode, vibe = 'classic', paused, reelMode, onTapSfx }) => {
  const sp = data.card07_platformSprint;
  const isRoast = vibe === 'roast';
  const roast = isRoast ? buildRoastDeck(data, mode).card05_sprint : null;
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
        <EyebrowPill
          bg={isRoast ? 'rgba(255, 59, 0, 0.25)' : 'rgba(0, 229, 163, 0.18)'}
          color={isRoast ? '#FFE600' : '#00E5A3'}
        >
          <TrendingUp className="h-3.5 w-3.5" />
          {isRoast ? roast!.eyebrow : sp.eyebrow}
        </EyebrowPill>
        <span className="rounded-full bg-white/15 px-3 py-1 font-mono-tabular text-xs font-extrabold text-[#D9FF00]">
          {current.label.toUpperCase()} {data.meta.year}
        </span>
      </motion.div>

      <div className="my-auto">
        <motion.h2
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-display text-[22px] font-extrabold leading-[1.04] tracking-[-0.03em]"
        >
          {isRoast ? roast!.headline : sp.headline}
        </motion.h2>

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
            {isRoast ? roast!.twistTitle : current.callout || sp.plotTwistTitle}
          </div>
          <p className="mt-0.5 text-[11.5px] leading-snug text-white/85">
            {isRoast ? roast!.twistBody : sp.plotTwistSubtitle}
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
 * CARD 08 — TOP OBSESSIONS / PROJECTS (2025 VISUAL MIXTAPE PAPER ZINE)
 * ========================================================================== */
export const Card08TopProjects: React.FC<ActTwoProps> = ({ data, mode, vibe = 'classic' }) => {
  const p = data.card08_topProjects;
  const isRoast = vibe === 'roast';
  const roast = isRoast ? buildRoastDeck(data, mode).card06_projects : null;

  return (
    <div className="relative flex h-full w-full flex-col justify-between px-5 pt-14 pb-16 text-[#121212]">
      <motion.div initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }}>
        <EyebrowPill bg="#121212" color={isRoast ? '#FFE600' : '#F6EFE2'}>
          <FolderGit2 className={`h-3.5 w-3.5 ${isRoast ? 'text-[#FF3B00]' : 'text-[#1DB954]'}`} />
          {isRoast ? roast!.eyebrow : p.eyebrow}
        </EyebrowPill>
      </motion.div>

      <div className="my-auto">
        <motion.h2
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-display text-[25px] font-extrabold leading-[1.0] tracking-[-0.03em]"
        >
          {isRoast ? roast!.headline : p.headline}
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

      <div className="flex items-center justify-between text-[11px] font-bold uppercase tracking-[0.12em] text-[#121212]/65">
        <span className="truncate">{isRoast ? roast!.footer : 'Worktrees & threads grouped cleanly'}</span>
        <span className="shrink-0 ml-2">{mode === 'safe' ? 'Safe Mode' : 'Personal'}</span>
      </div>
    </div>
  );
};
