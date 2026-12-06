import React from 'react';
import { motion } from 'framer-motion';
import { Zap, TrendingUp, Rocket, GraduationCap, Flame } from 'lucide-react';
import { PrivacyMode, WrappedData, WrappedVibe } from '../../types/wrapped';
import { buildRoastDeck } from '../../utils/roastCopy';
import { CountUp } from '../CountUp';
import { EyebrowPill } from '../StickerBadge';

const SPRING = { type: 'spring' as const, stiffness: 250, damping: 23 };

interface PowerFlexProps {
  data: WrappedData;
  mode: PrivacyMode;
  vibe: WrappedVibe;
}

/**
 * CARD 10 (12-Card Tight Cut) — PROMPT EVOLUTION + VIBE-CODER FLEX
 * Merges Q1->Q4 prompt depth climb, AI Drive Leverage, Ship vs. Scratch,
 * 1-Word Executive Commands, Taste vs. Plumbing, and Learning Curve into one
 * razor-sharp, zero-overflow Spotify Wrapped card.
 */
export const Card10PowerFlex: React.FC<PowerFlexProps> = ({ data, mode, vibe }) => {
  const e = data.card_promptEvolution;
  const v = data.card_vibeCoderFlex;
  const isRoast = vibe === 'roast';
  const roast = isRoast ? buildRoastDeck(data, mode).card10_powerFlex : null;

  const maxW = Math.max(1, ...e.quarters.map((q) => q.avgWords));
  const totalDecisions = Math.max(1, v.shipCount + v.scratchCount);
  const shipPct = Math.round((v.shipCount / totalDecisions) * 100);

  return (
    <div className="relative flex h-full w-full flex-col justify-between px-5 pt-14 pb-16 text-white">
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <EyebrowPill
          bg={isRoast ? 'rgba(255, 59, 0, 0.25)' : 'rgba(217, 255, 0, 0.18)'}
          color={isRoast ? '#FFE600' : '#D9FF00'}
        >
          {isRoast ? <Flame className="h-3.5 w-3.5" /> : <Zap className="h-3.5 w-3.5" />}
          {isRoast ? roast!.eyebrow : 'EVOLUTION × LEVERAGE'}
        </EyebrowPill>
        <span
          className={`rounded-full px-2.5 py-0.5 font-mono-tabular text-[10px] font-extrabold uppercase ${
            isRoast ? 'bg-[#FFE600] text-[#111]' : 'bg-[#00E5FF] text-[#111]'
          }`}
        >
          {e.growthMultiplier}× DEEPER
        </span>
      </motion.div>

      <div className="my-auto">
        {/* Top Hero: Leverage + Headline */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex items-center justify-between gap-2"
        >
          <div className="flex items-baseline gap-2">
            <span
              className="font-display text-[50px] font-extrabold leading-[0.86]"
              style={{ color: isRoast ? '#FFE600' : '#D9FF00' }}
            >
              <CountUp end={v.autonomyRatio} decimals={1} duration={1150} suffix="×" />
            </span>
            <div className="leading-tight">
              <div className="font-grotesk text-[14px] font-extrabold uppercase tracking-tight text-white">
                AI LEVERAGE
              </div>
              <div className="font-mono-tabular text-[9.5px] font-bold text-[#00E5FF]">
                ACTIONS / PROMPT
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-white/15 bg-black/35 px-2.5 py-1.5 text-right">
            <div className="font-mono-tabular text-[9px] font-bold uppercase text-white/60">
              Taste vs Plumb
            </div>
            <div className="font-grotesk text-[14px] font-extrabold text-[#D9FF00]">
              {e.tasteSharePct}% Taste
            </div>
          </div>
        </motion.div>

        {isRoast && (
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.14 }}
            className="mt-2 text-[12px] font-bold leading-snug text-[#FFE6B8]"
          >
            {roast!.headline}
          </motion.p>
        )}

        {/* Compact Q1 -> Q4 Prompt Depth Spark-Bars */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="mt-3 rounded-2xl border border-white/15 bg-black/35 px-3.5 py-2.5 backdrop-blur-md"
        >
          <div className="mb-1.5 flex items-center justify-between text-[9.5px] font-extrabold uppercase tracking-[0.12em] text-white/65">
            <span className="flex items-center gap-1">
              <TrendingUp className="h-3 w-3 text-[#00E5FF]" />
              Prompt Depth (Q1 → Q4)
            </span>
            <span className="font-mono-tabular text-[#D9FF00]">
              {Math.round(e.quarters[0]?.avgWords ?? 0)}w → {Math.round(e.quarters[e.quarters.length - 1]?.avgWords ?? 0)}w
            </span>
          </div>

          <div className="grid grid-cols-4 gap-2 items-end h-[64px]">
            {e.quarters.map((q, idx) => {
              const pct = Math.max(16, Math.round((q.avgWords / maxW) * 100));
              const isPeak = idx === e.quarters.length - 1;
              return (
                <div key={q.quarter} className="flex h-full flex-col items-center justify-end gap-0.5">
                  <div className="flex h-[44px] w-full items-end">
                    <motion.div
                      initial={{ height: 0 }}
                      animate={{ height: `${pct}%` }}
                      transition={{ delay: 0.25 + idx * 0.1, duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
                      className="w-full rounded-t-lg"
                      style={{
                        background: isPeak
                          ? isRoast
                            ? 'linear-gradient(180deg, #FFE600 0%, #FF3B00 100%)'
                            : 'linear-gradient(180deg, #D9FF00 0%, #1DB954 100%)'
                          : 'linear-gradient(180deg, #00E5FF 0%, #3B82F6 100%)',
                      }}
                    />
                  </div>
                  <span className="font-mono-tabular text-[9px] font-extrabold text-white/70">
                    {q.quarter} · {Math.round(q.avgWords)}w
                  </span>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Ship Bias + Learning Curve Row */}
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.36 }}
          className="mt-2.5 grid grid-cols-2 gap-2"
        >
          <div className="rounded-xl border border-white/15 bg-black/38 p-2.5">
            <div className="flex items-center justify-between text-[9px] font-extrabold uppercase text-[#1DB954]">
              <span className="flex items-center gap-1">
                <Rocket className="h-3 w-3" /> Ship Bias
              </span>
              <span className="font-mono-tabular">{v.shipToScratchRatio}×</span>
            </div>
            <div className="mt-1.5 flex h-2 w-full overflow-hidden rounded-full bg-white/10">
              <div style={{ width: `${shipPct}%` }} className="bg-[#1DB954]" />
              <div className="flex-1 bg-[#FF4632]" />
            </div>
            <div className="mt-1 font-mono-tabular text-[9.5px] text-white/70">
              {v.shipCount.toLocaleString()} ship · {v.scratchCount} undo
            </div>
          </div>

          <div className="rounded-xl border border-white/15 bg-black/38 p-2.5">
            <div className="flex items-center gap-1 text-[9px] font-extrabold uppercase text-[#00E5FF]">
              <GraduationCap className="h-3 w-3" /> Learning Curve
            </div>
            <div className="mt-1 font-grotesk text-[18px] font-extrabold leading-none text-white">
              {e.learningCount.toLocaleString()}
            </div>
            <div className="mt-0.5 text-[9.5px] text-white/65">
              “why / how does” prompts
            </div>
          </div>
        </motion.div>

        {/* 1-Word Executive Commands Sticker Wall */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5, ...SPRING }}
          className="mt-2.5 rounded-2xl border-2 border-[#121212] bg-[#FAF4E8] p-3 text-[#121212] zine-shadow-sm"
        >
          <div className="flex items-center justify-between text-[9.5px] font-extrabold uppercase tracking-[0.13em] text-[#5B2EFF]">
            <span>{isRoast ? 'Royal 1-Word Decrees' : '1-Word Executive Commands'}</span>
            <span className="font-mono-tabular text-[#121212]/60">TOP REPLIES</span>
          </div>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {v.oneWordApprovals.slice(0, 6).map((cmd, idx) => (
              <span
                key={cmd.word}
                className={`inline-flex items-center gap-1 rounded-lg border-2 border-[#121212] px-2 py-0.5 font-grotesk text-[11px] font-extrabold uppercase ${
                  idx === 0
                    ? isRoast
                      ? 'bg-[#FF3B00] text-white'
                      : 'bg-[#D9FF00] text-[#121212]'
                    : idx === 1
                      ? 'bg-[#121212] text-[#FFE600]'
                      : 'bg-white text-[#121212]'
                }`}
              >
                {cmd.word}
                <span className="font-mono-tabular text-[9.5px] opacity-75">
                  {cmd.count}×
                </span>
              </span>
            ))}
          </div>
        </motion.div>
      </div>

      <div className="text-[10px] font-semibold leading-snug text-white/65">
        {isRoast ? roast!.voiceJab : `${e.voiceNote.slice(0, 92)}…`}
      </div>
    </div>
  );
};
