import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Receipt, Calendar, Anchor, Flame } from 'lucide-react';
import { PrivacyMode, WrappedData } from '../types/wrapped';
import { pickText } from './StickerBadge';

interface ReceiptsDrawerProps {
  open: boolean;
  onClose: () => void;
  data: WrappedData;
  mode: PrivacyMode;
}

type ReceiptTab = 'monthly' | 'sessions' | 'triggers';

/**
 * Thermal-paper styled "Listening Receipts" drawer (Spotify Wrapped 2026 signature),
 * upgraded with 3 tabs: Monthly Ledger, Rubber Duck vs. Shipyard, and Triggers & Modes.
 */
export const ReceiptsDrawer: React.FC<ReceiptsDrawerProps> = ({
  open,
  onClose,
  data,
  mode,
}) => {
  const [tab, setTab] = useState<ReceiptTab>('monthly');
  const receipts = data.card14_summary.monthlyReceipts;
  const rd = data.extraReceipts.rubberDuckVsShipyard;
  const triggers = data.extraReceipts.frustrationTriggers;
  const praise = data.extraReceipts.praiseKeywords;
  const categories = data.extraReceipts.promptCategories;

  const p1Name = data.meta.platforms[0]?.name ?? 'Primary AI';
  const p2Name = data.meta.platforms[1]?.name;
  const p1Short = p1Name.slice(0, 3).toUpperCase();
  const p2Short = p2Name ? p2Name.slice(0, 3).toUpperCase() : '';
  const ccTotal = Math.max(1, rd.claudeRubberDuck + rd.claudeShipyard);
  const cxTotal = Math.max(1, rd.codexRubberDuck + rd.codexShipyard);
  const ccDuckPct = Math.round((rd.claudeRubberDuck / ccTotal) * 100);
  const cxDuckPct = Math.round((rd.codexRubberDuck / cxTotal) * 100);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onPointerDown={(e) => e.stopPropagation()}
          onPointerUp={(e) => e.stopPropagation()}
          onClick={onClose}
          className="absolute inset-0 z-50 flex items-end bg-black/75 backdrop-blur-sm"
        >
          <motion.div
            initial={{ y: '100%' }}
            animate={{ y: 0 }}
            exit={{ y: '100%' }}
            transition={{ type: 'spring', stiffness: 300, damping: 30 }}
            onClick={(e) => e.stopPropagation()}
            className="flex max-h-[88%] w-full flex-col rounded-t-[28px] border-t-2 border-[#121212] bg-[#FAF4E8] text-[#121212] shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-center justify-between border-b-2 border-dashed border-[#121212]/25 px-5 pt-4 pb-3">
              <div className="flex items-center gap-2">
                <Receipt className="h-5 w-5 text-[#121212]" />
                <div>
                  <h3 className="font-display text-lg font-extrabold leading-none">
                    2026 AI RECEIPTS
                  </h3>
                  <p className="mt-0.5 font-mono-tabular text-[10px] font-bold uppercase text-[#121212]/60">
                    ITEMIZED LEDGER &amp; DEEP CUTS
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                className="flex h-8 w-8 items-center justify-center rounded-full bg-[#121212] text-white hover:scale-105"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* 3-Tab Switcher */}
            <div className="grid grid-cols-3 gap-1.5 border-b border-[#121212]/15 bg-[#EFE6D4] px-4 py-2">
              {[
                { id: 'monthly' as const, label: 'Monthly', icon: Calendar },
                { id: 'sessions' as const, label: 'Duck vs Ship', icon: Anchor },
                { id: 'triggers' as const, label: 'Triggers', icon: Flame },
              ].map((t) => {
                const Icon = t.icon;
                const active = tab === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => setTab(t.id)}
                    className={`flex items-center justify-center gap-1 rounded-xl py-1.5 text-[10.5px] font-extrabold uppercase tracking-wider transition ${
                      active
                        ? 'bg-[#121212] text-[#D9FF00] shadow-sm'
                        : 'text-[#121212]/65 hover:bg-black/5'
                    }`}
                  >
                    <Icon className="h-3 w-3" />
                    {t.label}
                  </button>
                );
              })}
            </div>

            {/* Scrollable Body */}
            <div className="receipts-scroll flex-1 overflow-y-auto px-5 py-3">
              {tab === 'monthly' && (
                <div className="space-y-2.5">
                  {receipts.map((m) => (
                    <div
                      key={m.month}
                      className="rounded-xl border border-[#121212]/15 bg-white/85 px-3.5 py-2.5"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-mono-tabular text-xs font-extrabold uppercase">
                          {m.label} 2026
                        </span>
                        <span className="font-mono-tabular text-xs font-extrabold text-[#121212]">
                          {m.totalPrompts.toLocaleString()} prompts
                        </span>
                      </div>
                      <div className="mt-1 flex items-center justify-between text-[11px] font-semibold text-[#121212]/70">
                        <span className="truncate max-w-[180px]">
                          Top: <strong>{pickText(m.topProject, mode)}</strong>
                        </span>
                        <span className="font-mono-tabular text-[10px]">
                          {p1Short} {m.claudePrompts}
                          {p2Short && m.codexPrompts > 0 ? ` · ${p2Short} ${m.codexPrompts}` : ''}
                        </span>
                      </div>
                      <div className="mt-0.5 font-mono-tabular text-[10px] text-[#121212]/55">
                        Lead model: {m.topModel}
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {tab === 'sessions' && (
                <div className="space-y-3">
                  <div className="rounded-2xl border-2 border-[#121212] bg-white p-3.5">
                    <div className="font-mono-tabular text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#5B2EFF]">
                      RUBBER DUCK VS. SHIPYARD SESSIONS
                    </div>
                    <p className="mt-1 text-xs font-semibold leading-snug text-[#121212]/75">
                      {rd.tagline}
                    </p>

                    <div className="mt-3 grid grid-cols-2 gap-2">
                      <div className="rounded-xl bg-[#FFF4CC] p-3 border border-[#121212]/15">
                        <div className="text-[9.5px] font-extrabold uppercase tracking-wider text-[#9A6700]">
                          Rubber Duck (0 Edits)
                        </div>
                        <div className="mt-1 font-grotesk text-[26px] font-extrabold leading-none text-[#121212]">
                          {rd.rubberDuckPct}%
                        </div>
                        <div className="mt-0.5 font-mono-tabular text-[10.5px] font-bold text-[#121212]/70">
                          {rd.rubberDuckSessions.toLocaleString()} thinking sessions
                        </div>
                      </div>

                      <div className="rounded-xl bg-[#E3FCEF] p-3 border border-[#121212]/15">
                        <div className="text-[9.5px] font-extrabold uppercase tracking-wider text-[#0B6E3B]">
                          Shipyard (≥1 Edit)
                        </div>
                        <div className="mt-1 font-grotesk text-[26px] font-extrabold leading-none text-[#121212]">
                          {rd.shipyardPct}%
                        </div>
                        <div className="mt-0.5 font-mono-tabular text-[10.5px] font-bold text-[#121212]/70">
                          {rd.shipyardSessions.toLocaleString()} building sessions
                        </div>
                      </div>
                    </div>

                    {/* Platform split */}
                    <div className="mt-3.5 space-y-2.5 border-t border-dashed border-[#121212]/20 pt-3">
                      <div>
                        <div className="mb-1 flex justify-between font-mono-tabular text-[10.5px] font-bold">
                          <span>{p1Name}</span>
                          <span>{ccDuckPct}% Think · {100 - ccDuckPct}% Build</span>
                        </div>
                        <div className="flex h-3 overflow-hidden rounded-full border border-[#121212]">
                          <div style={{ width: `${ccDuckPct}%` }} className="bg-[#F59B23]" />
                          <div className="flex-1 bg-[#1DB954]" />
                        </div>
                      </div>
                      {p2Name && rd.codexRubberDuck + rd.codexShipyard > 0 && (
                      <div>
                        <div className="mb-1 flex justify-between font-mono-tabular text-[10.5px] font-bold">
                          <span>{p2Name}</span>
                          <span>{cxDuckPct}% Think · {100 - cxDuckPct}% Build</span>
                        </div>
                        <div className="flex h-3 overflow-hidden rounded-full border border-[#121212]">
                          <div style={{ width: `${cxDuckPct}%` }} className="bg-[#F59B23]" />
                          <div className="flex-1 bg-[#1DB954]" />
                        </div>
                      </div>
                      )}
                    </div>
                  </div>

                  {/* Deep Cuts Archive (stats tucked from the 12-card stage) */}
                  <div className="rounded-2xl border-2 border-[#121212] bg-white p-3.5 space-y-2.5">
                    <div className="font-mono-tabular text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#D92D20]">
                      DEEP CUTS ARCHIVE
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-[11px]">
                      <div className="rounded-xl bg-[#FAF4E8] p-2.5 border border-[#121212]/12">
                        <div className="text-[9px] font-extrabold uppercase text-[#121212]/55">First Prompt</div>
                        <div className="mt-0.5 font-grotesk font-extrabold leading-tight">
                          {data.card02_firstPrompt.displayDate}
                        </div>
                        <div className="font-mono-tabular text-[10px] text-[#121212]/70">
                          {data.card02_firstPrompt.time} · {data.card02_firstPrompt.platform}
                        </div>
                      </div>

                      <div className="rounded-xl bg-[#FAF4E8] p-2.5 border border-[#121212]/12">
                        <div className="text-[9px] font-extrabold uppercase text-[#121212]/55">Wildest Single Day</div>
                        <div className="mt-0.5 font-grotesk font-extrabold leading-tight">
                          {data.card12_wildestDay.displayDate}
                        </div>
                        <div className="font-mono-tabular text-[10px] text-[#D92D20] font-bold">
                          {data.card12_wildestDay.totalPrompts} prompts · {data.card12_wildestDay.sessions} sessions
                        </div>
                      </div>
                    </div>

                    {/* Top 5 Models Compact List */}
                    <div className="border-t border-dashed border-[#121212]/15 pt-2">
                      <div className="text-[9.5px] font-extrabold uppercase tracking-wider text-[#121212]/60 mb-1.5">
                        Top Models
                      </div>
                      <div className="space-y-1">
                        {data.card06_topModels.models.slice(0, 5).map((m) => (
                          <div key={m.name} className="flex items-center justify-between text-[11px] font-bold">
                            <span className="truncate">
                              <span className="mr-1.5 font-mono-tabular text-[10px] text-[#5B2EFF]">#{m.rank}</span>
                              {m.displayName}
                            </span>
                            <span className="font-mono-tabular text-[10.5px] text-[#121212]/70">
                              {m.tokensFormatted} ({m.sharePct}%)
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Voice & Prompt DNA */}
                    <div className="border-t border-dashed border-[#121212]/15 pt-2 text-[11px] font-semibold text-[#121212]/75 space-y-1">
                      <div>
                        <strong>#1 Opener:</strong> “{data.card11_quirks.topOpener.phrase}” ({data.card11_quirks.topOpener.count}×) ·{' '}
                        <strong>Politeness:</strong> {data.card11_quirks.politeness.politeCount}× (nicer to {data.card11_quirks.politeness.nicerTo})
                      </div>
                      {data.card11_quirks.voiceDna.cloudCodeCount > 0 && (
                        <div>
                          <strong>Voice Tell:</strong> {data.card11_quirks.voiceDna.headline}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {tab === 'triggers' && (
                <div className="space-y-3">
                  {/* Top Frustration Triggers */}
                  <div className="rounded-2xl border-2 border-[#121212] bg-white p-3.5">
                    <div className="flex items-center justify-between">
                      <span className="font-mono-tabular text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#D92D20]">
                        TOP FRUSTRATION TRIGGERS
                      </span>
                      <span className="rounded bg-[#121212] px-1.5 py-0.5 font-mono-tabular text-[9px] font-bold text-white">
                        {mode === 'safe' ? 'SAFE MODE' : 'UNCENSORED'}
                      </span>
                    </div>
                    <div className="mt-2.5 grid grid-cols-2 gap-1.5">
                      {triggers.slice(0, 10).map((t, idx) => {
                        const word = mode === 'safe' && t.safeWord ? t.safeWord : t.word;
                        return (
                          <div
                            key={t.word}
                            className="flex items-center justify-between rounded-lg border border-[#121212]/12 bg-[#FFF7F5] px-2.5 py-1.5"
                          >
                            <span className="truncate font-grotesk text-[12px] font-extrabold">
                              <span className="mr-1 font-mono-tabular text-[10px] text-[#D92D20]">
                                {idx + 1}.
                              </span>
                              “{word}”
                            </span>
                            <span className="font-mono-tabular text-[11px] font-extrabold text-[#D92D20]">
                              {t.count}×
                            </span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* Top Praise Keywords */}
                  <div className="rounded-2xl border-2 border-[#121212] bg-white p-3.5">
                    <div className="font-mono-tabular text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#0B6E3B]">
                      TOP PRAISE KEYWORDS
                    </div>
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {praise.slice(0, 10).map((p) => (
                        <span
                          key={p.word}
                          className="inline-flex items-center gap-1 rounded-full border border-[#121212]/15 bg-[#E3FCEF] px-2.5 py-1 text-[11px] font-extrabold text-[#121212]"
                        >
                          “{p.word}”
                          <span className="font-mono-tabular text-[10px] text-[#0B6E3B]">
                            {p.count}×
                          </span>
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* 6 Prompt Categories */}
                  <div className="rounded-2xl border-2 border-[#121212] bg-white p-3.5">
                    <div className="font-mono-tabular text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#5B2EFF]">
                      ALL 6 PROMPT CATEGORIES
                    </div>
                    <div className="mt-2.5 space-y-2">
                      {categories.map((cat) => (
                        <div key={cat.name}>
                          <div className="flex items-center justify-between text-[11px] font-bold">
                            <span>{cat.name}</span>
                            <span className="font-mono-tabular">
                              {cat.count.toLocaleString()} ({cat.sharePct}%)
                            </span>
                          </div>
                          <div className="mt-1 h-2 w-full overflow-hidden rounded-full bg-black/10">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${Math.max(8, Math.min(100, cat.sharePct * 2.5))}%`,
                                backgroundColor: cat.accentColor,
                              }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Receipt Footer */}
              <div className="mt-4 border-t-2 border-dashed border-[#121212]/25 pt-3 pb-4 text-center font-mono-tabular text-[10px] text-[#121212]/65">
                <div>TOTAL TOKENS: {data.card03_scale.totalTokensFormatted}</div>
                <div>STREAK: {data.card04_streak.longestStreakDays} CONSECUTIVE DAYS</div>
                <div className="mt-1 text-[9px] opacity-75">
                  PROCESSED 100% LOCALLY · ZERO CLOUD UPLOADS
                </div>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
