import React from 'react';
import { motion } from 'framer-motion';
import { Flame, Sparkles, Terminal, Disc3, BookOpen, Volume2 } from 'lucide-react';
import { PrivacyMode, WrappedData, WrappedVibe } from '../../types/wrapped';
import { buildRoastDeck } from '../../utils/roastCopy';
import { CountUp } from '../CountUp';
import { EyebrowPill, pickText } from '../StickerBadge';

const SPRING = { type: 'spring' as const, stiffness: 260, damping: 24 };

interface CardProps {
  data: WrappedData;
  mode: PrivacyMode;
  vibe?: WrappedVibe;
  onStartAudio?: () => void;
  audioStarted?: boolean;
}

/* ============================================================================
 * CARD 01 — TITLE DROP
 * ========================================================================== */
export const Card01Intro: React.FC<CardProps> = ({ data, mode, vibe = 'classic', onStartAudio, audioStarted }) => {
  const { card01_intro, meta } = data;
  const isRoast = vibe === 'roast';
  const roast = isRoast ? buildRoastDeck(data, mode).card01 : null;
  const words = isRoast ? roast!.words : [String(meta.year), 'AI', 'WRAPPED'];

  return (
    <div className="relative flex h-full w-full flex-col justify-between px-6 pt-16 pb-20 text-white">
      <motion.div
        initial={{ opacity: 0, y: -14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1, duration: 0.45 }}
        className="flex items-center justify-between"
      >
        <EyebrowPill
          bg={isRoast ? 'rgba(255, 59, 0, 0.25)' : 'rgba(217, 255, 0, 0.16)'}
          color={isRoast ? '#FFE600' : '#D9FF00'}
        >
          {isRoast ? <Flame className="h-3 w-3" /> : <Sparkles className="h-3 w-3" />}
          {isRoast ? roast!.eyebrow : card01_intro.eyebrow}
        </EyebrowPill>
        <span className="font-mono-tabular text-[11px] font-semibold tracking-wider text-white/60">
          JAN – DEC {meta.year}
        </span>
      </motion.div>

      {/* Stacked kinetic poster headline */}
      <div className="my-auto flex flex-col items-start">
        <motion.div
          initial={{ opacity: 0, scale: 0.82, rotate: -4 }}
          animate={{ opacity: 1, scale: 1, rotate: -2 }}
          transition={{ delay: 0.18, ...SPRING }}
          className={`inline-block rounded-xl px-3.5 py-1.5 text-xs font-extrabold uppercase tracking-[0.18em] zine-shadow-sm ${
            isRoast ? 'bg-[#FF3B00] text-white' : 'bg-[#D9FF00] text-[#111]'
          }`}
        >
          {meta.dateRange.start} → {meta.dateRange.end}
        </motion.div>

        <div className="mt-4 space-y-0.5">
          {words.map((word, idx) => (
            <motion.h1
              key={word}
              initial={{ opacity: 0, y: 42, skewY: 4 }}
              animate={{ opacity: 1, y: 0, skewY: 0 }}
              transition={{ delay: 0.28 + idx * 0.12, duration: 0.55, ease: [0.16, 1, 0.3, 1] }}
              className={`font-display ${
                idx === 2 ? 'text-[38px] sm:text-[40px]' : 'text-[52px] sm:text-[56px]'
              } font-extrabold uppercase leading-[0.88] tracking-[-0.04em] ${
                idx === 1
                  ? isRoast
                    ? 'text-[#FF3B00]'
                    : 'text-[#1DB954]'
                  : idx === 2
                    ? isRoast
                      ? 'text-[#FFE600]'
                      : 'text-[#D9FF00]'
                    : 'text-white'
              }`}
            >
              {word}
            </motion.h1>
          ))}
        </div>

        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.68, duration: 0.45 }}
          className="mt-5 max-w-[295px] text-[14.5px] font-medium leading-snug text-white/85"
        >
          {isRoast ? roast!.subline : card01_intro.subline}
        </motion.p>

        {/* Platform Split Pills */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.82, ...SPRING }}
          className="mt-6 flex flex-wrap gap-2"
        >
          {meta.platforms.map((p) => (
            <div
              key={p.name}
              className="flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 backdrop-blur-md"
            >
              <span
                className="h-2.5 w-2.5 rounded-full"
                style={{ backgroundColor: p.color }}
              />
              <span className="text-xs font-bold tracking-tight text-white">
                {p.name}
              </span>
              <span className="font-mono-tabular text-[11px] font-semibold text-white/65">
                {p.sharePct}%
              </span>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Bottom cue */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.0 }}
        className="flex items-center justify-between"
      >
        <div className="flex items-end gap-1 h-5">
          {[0.4, 0.9, 0.6, 1, 0.5, 0.8, 0.45].map((h, i) => (
            <motion.span
              key={i}
              animate={{ scaleY: [h, 1, h * 0.5, 0.95, h] }}
              transition={{
                duration: 1.05,
                repeat: Infinity,
                delay: i * 0.1,
                ease: 'easeInOut',
              }}
              style={{ originY: 1 }}
              className="h-full w-1 rounded-full bg-[#1DB954]"
            />
          ))}
        </div>
        {!audioStarted && onStartAudio ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onStartAudio();
            }}
            className="flex items-center gap-1.5 rounded-full bg-[#1DB954] px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-wider text-black transition hover:scale-105 active:scale-95"
          >
            <Volume2 className="h-3.5 w-3.5" />
            Sound On
          </button>
        ) : (
          <span className="text-[11px] font-semibold uppercase tracking-[0.16em] text-white/50">
            Tap right to play →
          </span>
        )}
      </motion.div>
    </div>
  );
};

/* ============================================================================
 * CARD 02 — INTRO TRACK (FIRST PROMPT OF 2026)
 * ========================================================================== */
export const Card02FirstPrompt: React.FC<CardProps> = ({ data, mode }) => {
  const c = data.card02_firstPrompt;
  return (
    <div className="relative flex h-full w-full flex-col justify-between px-6 pt-16 pb-20 text-[#121212]">
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <EyebrowPill bg="#121212" color="#F59B23">
          <Disc3 className="h-3.5 w-3.5 animate-spin" style={{ animationDuration: '5s' }} />
          Intro Track · 2026
        </EyebrowPill>
      </motion.div>

      <div className="my-auto">
        <motion.h2
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
          className="font-display text-[38px] font-extrabold leading-[0.95] tracking-[-0.04em]"
        >
          Every big year starts with one prompt.
        </motion.h2>

        {/* Physical Cassette / Label Sticker */}
        <motion.div
          initial={{ opacity: 0, y: 36, rotate: -6, scale: 0.9 }}
          animate={{ opacity: 1, y: 0, rotate: -2, scale: 1 }}
          transition={{ delay: 0.4, ...SPRING }}
          className="relative mt-7 rounded-2xl border-2 border-[#121212] bg-[#FFF7E8] p-5 zine-shadow"
        >
          {/* Decorative tape strip */}
          <div className="tape-strip absolute -top-3 left-1/2 h-6 w-24 -translate-x-1/2 -rotate-2" />

          <div className="flex items-center justify-between border-b-2 border-dashed border-[#121212]/20 pb-3">
            <span className="font-mono-tabular text-[11px] font-bold uppercase tracking-widest text-[#121212]/65">
              SIDE A · TRACK 01
            </span>
            <span className="rounded-md bg-[#121212] px-2 py-0.5 font-mono-tabular text-[11px] font-bold text-[#F59B23]">
              {c.platform}
            </span>
          </div>

          <div className="mt-4">
            <div className="font-display text-[30px] font-extrabold leading-none text-[#121212]">
              {c.displayDate}
            </div>
            <div className="mt-1 font-mono-tabular text-sm font-bold text-[#D94A1E]">
              {c.time}
            </div>
          </div>

          <div className="mt-4 rounded-xl bg-[#121212] p-3.5 text-[#FFF7E8]">
            <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.14em] text-[#F59B23]">
              <Terminal className="h-3 w-3" />
              First Workspace
            </div>
            <div className="mt-1 font-grotesk text-lg font-bold leading-tight">
              {pickText(c.project, mode)}
            </div>
            <p className="mt-1 text-xs leading-relaxed text-white/75">
              {pickText(c.theme, mode)}
            </p>
          </div>
        </motion.div>
      </div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.75 }}
        className="text-xs font-bold leading-snug text-[#121212]/75"
      >
        {c.footnote}
      </motion.p>
    </div>
  );
};

/* ============================================================================
 * CARD 03 — TOTAL SCALE (MINUTES LISTENED EQUIVALENT)
 * ========================================================================== */
export const Card03Scale: React.FC<CardProps> = ({ data, mode, vibe = 'classic' }) => {
  const s = data.card03_scale;
  const billions = s.totalTokens / 1e9;
  const isRoast = vibe === 'roast';
  const roast = isRoast ? buildRoastDeck(data, mode).card02_scale : null;
  const p1 = data.meta.platforms[0];
  const p2 = data.meta.platforms[1];
  const p1Name = p1?.name ?? 'Primary AI';
  const p2Name = p2?.name;
  return (
    <div className="relative flex h-full w-full flex-col justify-between px-6 pt-16 pb-20 text-white">
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.08 }}
      >
        <EyebrowPill
          bg={isRoast ? 'rgba(255, 230, 0, 0.2)' : 'rgba(255,255,255,0.18)'}
          color={isRoast ? '#FFE600' : '#FFFFFF'}
        >
          {isRoast ? roast!.eyebrow : 'The Scale of Your Year'}
        </EyebrowPill>
      </motion.div>

      <div className="my-auto">
        <motion.p
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.16 }}
          className="text-sm font-bold uppercase tracking-[0.14em] text-[#FFD8F0]"
        >
          {isRoast ? roast!.kicker : 'Tokens Processed Together'}
        </motion.p>

        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.24, ...SPRING }}
          className="mt-1 font-display text-[76px] font-extrabold leading-[0.88] tracking-[-0.05em] text-white"
        >
          <CountUp end={billions >= 0.1 ? billions : s.totalTokens / 1e6} decimals={1} duration={1550} suffix={billions >= 0.1 ? 'B' : 'M'} />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className="mt-2 flex items-center gap-2 font-mono-tabular text-xs font-semibold text-white/80"
        >
          <span>{p1Name} {s.claudeTokensFormatted}</span>
          {p2Name && s.codexPrompts > 0 && (
            <>
              <span className="opacity-40">•</span>
              <span>{p2Name} {s.codexTokensFormatted}</span>
            </>
          )}
        </motion.div>

        {/* Stat Grid */}
        <div className="mt-6 grid grid-cols-2 gap-2.5">
          {[
            { label: 'Human Prompts', val: s.totalPrompts, accent: '#D9FF00' },
            { label: 'Sessions', val: s.totalSessions, accent: '#00F0FF' },
            { label: 'Active Days', val: s.activeDays, accent: '#FFE047' },
            { label: 'Est. Hours', val: s.estimatedHours, suffix: 'h', accent: '#FF9BD2' },
          ].map((item, i) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 20, scale: 0.94 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              transition={{ delay: 0.45 + i * 0.08, ...SPRING }}
              className="rounded-2xl border border-white/15 bg-black/28 p-3.5 backdrop-blur-md"
            >
              <div className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/65">
                {item.label}
              </div>
              <div
                className="mt-1 font-display text-[28px] font-extrabold leading-none"
                style={{ color: item.accent }}
              >
                <CountUp end={item.val} delay={420 + i * 100} duration={1200} suffix={item.suffix || ''} />
              </div>
            </motion.div>
          ))}
        </div>

        {/* Novels comparison punchline */}
        <motion.div
          initial={{ opacity: 0, y: 22, rotate: 1.5 }}
          animate={{ opacity: 1, y: 0, rotate: -1 }}
          transition={{ delay: 0.85, ...SPRING }}
          className="mt-4 flex items-center gap-3 rounded-2xl bg-[#121212] p-3.5 text-white zine-shadow-light"
        >
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#D9FF00] text-[#111]">
            <BookOpen className="h-5 w-5" />
          </div>
          <div>
            <div className="font-mono-tabular text-xs font-bold text-[#D9FF00]">
              {s.totalWords.toLocaleString()} WORDS WRITTEN BY YOU
            </div>
            <div className="text-xs font-medium text-white/85">
              {isRoast ? (
                roast!.novelsPunchline
              ) : (
                <>
                  That’s roughly <strong className="text-white">{s.novelsEquivalent} full-length novels</strong> typed &amp; dictated to AI.
                </>
              )}
            </div>
          </div>
        </motion.div>
      </div>

      <div className="text-[11px] font-semibold uppercase tracking-[0.14em] text-white/60">
        {isRoast ? (
          roast!.footer
        ) : (
          <>
            {s.claudePrompts.toLocaleString()} {p1Name}
            {p2Name && s.codexPrompts > 0 ? ` · ${s.codexPrompts.toLocaleString()} ${p2Name}` : ''}
          </>
        )}
      </div>
    </div>
  );
};

/* ============================================================================
 * CARD 04 — UNBROKEN STREAK
 * ========================================================================== */
export const Card04Streak: React.FC<CardProps> = ({ data, mode, vibe = 'classic' }) => {
  const st = data.card04_streak;
  const isRoast = vibe === 'roast';
  const roast = isRoast ? buildRoastDeck(data, mode).card03_streak : null;
  const maxDay = Math.max(1, ...st.dailyActivity.map((d) => d.count));

  // Sample down cleanly into a crisp 18-column x 19-row equalizer grid (or exact days)
  const days = st.dailyActivity;

  const cellColor = (count: number) => {
    if (count === 0) return 'rgba(255, 255, 255, 0.08)';
    const ratio = count / maxDay;
    if (isRoast) {
      if (ratio > 0.45) return '#FFE600';
      if (ratio > 0.18) return '#FF3B00';
      return '#8B1E12';
    }
    if (ratio > 0.45) return '#D9FF00';
    if (ratio > 0.18) return '#1DB954';
    return '#0E7B38';
  };

  return (
    <div className="relative flex h-full w-full flex-col justify-between px-6 pt-16 pb-20 text-white">
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <EyebrowPill
          bg={isRoast ? 'rgba(255,59,0,0.28)' : 'rgba(217,255,0,0.16)'}
          color={isRoast ? '#FFE600' : '#D9FF00'}
        >
          <Flame className={`h-3.5 w-3.5 ${isRoast ? 'fill-[#FF3B00] text-[#FFE600]' : 'fill-[#D9FF00] text-[#D9FF00]'}`} />
          {isRoast ? roast!.eyebrow : 'Unbroken Momentum'}
        </EyebrowPill>
        {st.isStillActive && (
          <span className={`flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wider text-black ${isRoast ? 'bg-[#FFE600]' : 'bg-[#1DB954]'}`}>
            <span className="h-1.5 w-1.5 rounded-full bg-black animate-ping" />
            {isRoast ? 'Send Help' : 'Still Live'}
          </span>
        )}
      </motion.div>

      <div className="my-auto">
        <motion.div
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.15, ...SPRING }}
          className="flex items-baseline gap-2.5"
        >
          <span className={`font-display text-[84px] font-extrabold leading-[0.84] ${isRoast ? 'text-[#FFE600]' : 'text-[#D9FF00]'}`}>
            <CountUp end={st.longestStreakDays} duration={1400} />
          </span>
          <span className="font-display text-[28px] font-extrabold uppercase text-white">
            DAYS
          </span>
        </motion.div>

        <motion.p
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.32 }}
          className="mt-2 text-[14px] font-semibold leading-snug text-white/90"
        >
          {isRoast ? (
            roast!.subline
          ) : (
            <>
              Not a single day off from{' '}
              <span className="text-[#D9FF00]">{st.streakStart}</span> to{' '}
              <span className="text-[#D9FF00]">{st.streakEnd}</span>.
            </>
          )}
        </motion.p>

        {/* Real 2026 Activity Heatmap Matrix */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.45 }}
          className="mt-6 rounded-2xl border border-white/12 bg-black/40 p-3.5 backdrop-blur-md"
        >
          <div className="mb-2 flex items-center justify-between text-[10px] font-bold uppercase tracking-[0.14em] text-white/55">
            <span>2026 Daily Pulse</span>
            <span className="font-mono-tabular text-[#1DB954]">
              {st.activeDaysTotal} / {st.totalDaysElapsed} days active
            </span>
          </div>
          <div
            className="grid gap-[3px]"
            style={{ gridTemplateColumns: 'repeat(21, minmax(0, 1fr))' }}
          >
            {days.map((d, idx) => (
              <motion.div
                key={d.date}
                initial={{ opacity: 0, scale: 0.3 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{
                  delay: 0.48 + (idx / Math.max(1, days.length)) * 0.75,
                  duration: 0.22,
                }}
                title={`${d.date}: ${d.count} prompts`}
                className="aspect-square rounded-[2.5px]"
                style={{ backgroundColor: cellColor(d.count) }}
              />
            ))}
          </div>
          <div className="mt-2.5 flex items-center justify-between text-[10px] font-mono-tabular text-white/45">
            <span>JAN</span>
            <span>APR</span>
            <span>JUL</span>
            <span>OCT</span>
            <span className="font-bold text-[#D9FF00]">DEC</span>
          </div>
        </motion.div>
      </div>

      <motion.p
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 0.9 }}
        className="text-xs font-medium text-white/75"
      >
        {isRoast
          ? roast!.footer
          : 'Even during your quieter weeks, the streak never dropped once.'}
      </motion.p>
    </div>
  );
};
