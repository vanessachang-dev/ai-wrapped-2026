import React, { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Award,
  BookOpen,
  Flame,
  Share2,
  Receipt,
  RotateCw,
  ShieldCheck,
  User,
  Check,
  Sparkles,
} from 'lucide-react';
import { PrivacyMode, ShareColorwayId, WrappedData, WrappedVibe } from '../../types/wrapped';
import { buildRoastDeck } from '../../utils/roastCopy';
import { EyebrowPill, pickText } from '../StickerBadge';
import { exportElementAsPng } from '../../utils/exportPng';

const SPRING = { type: 'spring' as const, stiffness: 240, damping: 22 };

interface Card13Props {
  data: WrappedData;
  mode: PrivacyMode;
  vibe?: WrappedVibe;
  reelMode?: boolean;
  onTapSfx?: () => void;
}

/* ============================================================================
 * CARD 13 — AI ARCHETYPE + YOUR YEAR AS A BOOK (2026 SIGNATURE 3D COVER)
 * ========================================================================== */
export const Card13ArchetypeBook: React.FC<Card13Props> = ({ data, mode, vibe = 'classic', reelMode, onTapSfx }) => {
  const { archetype, book } = data.card13_archetypeBook;
  const isRoast = vibe === 'roast';
  const roast = isRoast ? buildRoastDeck(data, mode).card11_archetypeBook : null;
  const [flipped, setFlipped] = useState(false);

  useEffect(() => {
    if (!reelMode) return;
    const id = window.setTimeout(() => setFlipped(true), 2000);
    return () => window.clearTimeout(id);
  }, [reelMode]);

  const chapters = isRoast
    ? roast!.chapters
    : mode === 'safe'
      ? book.chapterTitles.safe
      : book.chapterTitles.personal;

  const displayReceipts = isRoast ? roast!.receipts : archetype.receipts;

  return (
    <div className="relative flex h-full w-full flex-col justify-between px-6 pt-16 pb-20 text-white">
      <motion.div
        initial={{ opacity: 0, y: -12 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <EyebrowPill
          bg={isRoast ? 'rgba(255, 59, 0, 0.28)' : 'rgba(217, 255, 0, 0.16)'}
          color={isRoast ? '#FFE600' : '#D9FF00'}
        >
          {isRoast ? <Flame className="h-3.5 w-3.5" /> : <Award className="h-3.5 w-3.5" />}
          {isRoast ? roast!.archetypeEyebrow : archetype.eyebrow}
        </EyebrowPill>
        <span className="rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white/85">
          {isRoast ? roast!.archetypeBadge : archetype.badge}
        </span>
      </motion.div>

      <div className="my-auto">
        {/* Archetype Banner */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.12 }}
        >
          <h2
            className="font-display text-[28px] font-extrabold leading-[0.94] tracking-[-0.04em]"
            style={{ color: isRoast ? '#FFE600' : '#D9FF00' }}
          >
            {isRoast ? roast!.archetypeTitle : archetype.title}
          </h2>
          <p className="mt-1.5 text-xs leading-snug text-white/80">
            {isRoast ? roast!.archetypeDesc : archetype.description}
          </p>
          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {displayReceipts.map((r) => (
              <span
                key={r}
                className="rounded-full border border-white/15 bg-white/10 px-2.5 py-0.5 text-[10px] font-bold text-white/90"
              >
                {r}
              </span>
            ))}
          </div>
        </motion.div>

        {/* 3D Interactive Foil-Stamped Hardcover Book */}
        <motion.div
          initial={{ opacity: 0, y: 28, scale: 0.92 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.35, ...SPRING }}
          data-interactive="true"
          onPointerDown={(e) => e.stopPropagation()}
          onPointerUp={(e) => e.stopPropagation()}
          className="book-stage mt-5"
        >
          <div
            role="button"
            tabIndex={0}
            data-interactive="true"
            onPointerDown={(e) => e.stopPropagation()}
            onPointerUp={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              setFlipped((f) => !f);
              onTapSfx?.();
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                e.stopPropagation();
                setFlipped((f) => !f);
                onTapSfx?.();
              }
            }}
            className="book-3d relative mx-auto w-full max-w-[282px] cursor-pointer"
            style={{
              transform: flipped ? 'rotateY(180deg)' : 'rotateY(-8deg) rotateX(3deg)',
            }}
          >
            {/* FRONT COVER */}
            <div
              className="relative overflow-hidden rounded-r-2xl rounded-l-md border border-white/25 bg-[#1B1330] p-5 shadow-[12px_18px_36px_rgba(0,0,0,0.65)]"
              style={{ backfaceVisibility: 'hidden' }}
            >
              {/* Book spine groove */}
              <div className="pointer-events-none absolute inset-y-0 left-0 w-3.5 bg-gradient-to-r from-black/60 via-white/15 to-transparent" />
              {/* Foil top accent bar */}
              <div className="foil-gradient mb-3 h-1.5 w-full rounded-full" />

              <div className="pl-2">
                <div className="flex items-center justify-between text-[9.5px] font-extrabold uppercase tracking-[0.18em] text-[#D9FF00]">
                  <span>YOUR YEAR AS A BOOK</span>
                  <BookOpen className="h-3.5 w-3.5" />
                </div>

                <h3 className="mt-3 font-display text-[21px] font-extrabold leading-[1.0] text-white">
                  {isRoast ? roast!.bookTitle : pickText(book.title, mode)}
                </h3>
                <p className="mt-2 text-[11px] font-medium leading-snug text-white/75">
                  {isRoast ? roast!.bookSubtitle : pickText(book.subtitle, mode)}
                </p>

                <div className="mt-4 flex items-center justify-between border-t border-white/15 pt-3">
                  <span className="font-mono-tabular text-[10px] font-bold uppercase tracking-wider text-white/70">
                    {pickText(book.authorLine, mode)}
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[9.5px] font-bold text-[#D9FF00]">
                    <RotateCw className="h-2.5 w-2.5" /> Flip
                  </span>
                </div>
              </div>
            </div>

            {/* BACK COVER (Chapters + Blurb) */}
            <div
              className="absolute inset-0 overflow-hidden rounded-l-2xl rounded-r-md border border-white/25 bg-[#120C22] p-4 shadow-[12px_18px_36px_rgba(0,0,0,0.65)]"
              style={{
                backfaceVisibility: 'hidden',
                transform: 'rotateY(180deg)',
              }}
            >
              <div className="flex items-center justify-between text-[9.5px] font-extrabold uppercase tracking-[0.16em] text-[#F037A5]">
                <span>{book.spineTag}</span>
                <span className="inline-flex items-center gap-1 text-white/60">
                  <RotateCw className="h-2.5 w-2.5" /> Front
                </span>
              </div>
              <p className="mt-2 text-[11px] leading-snug text-white/80">
                {isRoast ? roast!.bookBlurb : pickText(book.blurb, mode)}
              </p>
              <div className="mt-2.5 space-y-1 border-t border-white/15 pt-2">
                {chapters.slice(0, 4).map((ch, idx) => (
                  <div key={ch} className="truncate font-mono-tabular text-[10px] text-white/75">
                    <span className="text-[#D9FF00]">0{idx + 1}.</span> {ch}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </motion.div>
      </div>

      <div className="text-center text-[11px] font-semibold uppercase tracking-[0.14em] text-white/55">
        Tap the hardcover to flip for chapters
      </div>
    </div>
  );
};

/* ============================================================================
 * CARD 14 — FINAL SUMMARY SHARE CARD + COLORWAYS + PNG EXPORT + RECEIPTS
 * ========================================================================== */
interface ColorwayTheme {
  id: ShareColorwayId;
  label: string;
  swatch: string;
  cardBg: string;
  text: string;
  muted: string;
  accent: string;
  accentText: string;
  panelBg: string;
  border: string;
}

const COLORWAYS: ColorwayTheme[] = [
  {
    id: 'spotify-neon',
    label: 'Spotify Neon',
    swatch: '#1DB954',
    cardBg: 'linear-gradient(155deg, #0E0E12 0%, #102A1B 58%, #0C0C0F 100%)',
    text: '#FFFFFF',
    muted: 'rgba(255,255,255,0.68)',
    accent: '#D9FF00',
    accentText: '#111111',
    panelBg: 'rgba(255,255,255,0.08)',
    border: 'rgba(217,255,0,0.35)',
  },
  {
    id: 'mixtape-amber',
    label: 'Mixtape Amber',
    swatch: '#F59B23',
    cardBg: 'linear-gradient(155deg, #F59B23 0%, #FF6B2C 60%, #FF4632 100%)',
    text: '#121212',
    muted: 'rgba(18,18,18,0.72)',
    accent: '#121212',
    accentText: '#FFF7E8',
    panelBg: 'rgba(255,247,232,0.52)',
    border: '#121212',
  },
  {
    id: 'electric-violet',
    label: 'Electric Violet',
    swatch: '#5B2EFF',
    cardBg: 'linear-gradient(155deg, #3D17D6 0%, #7C22CE 55%, #E02E92 100%)',
    text: '#FFFFFF',
    muted: 'rgba(255,255,255,0.75)',
    accent: '#FFE047',
    accentText: '#121212',
    panelBg: 'rgba(18,10,36,0.38)',
    border: 'rgba(255,224,71,0.45)',
  },
  {
    id: 'risograph-noir',
    label: 'Riso Paper',
    swatch: '#F5EFE4',
    cardBg: 'linear-gradient(155deg, #F6EFE2 0%, #EDE1CD 100%)',
    text: '#121212',
    muted: 'rgba(18,18,18,0.65)',
    accent: '#E62E2D',
    accentText: '#FFFFFF',
    panelBg: 'rgba(255,255,255,0.8)',
    border: '#121212',
  },
];

interface Card14Props {
  data: WrappedData;
  mode: PrivacyMode;
  vibe?: WrappedVibe;
  publicSafeOnly?: boolean;
  reelMode?: boolean;
  onToggleMode: () => void;
  onToggleVibe?: () => void;
  onOpenReceipts: () => void;
  onShutterSfx?: () => void;
  onTapSfx?: () => void;
}

export const Card14Summary: React.FC<Card14Props> = ({
  data,
  mode,
  vibe = 'classic',
  publicSafeOnly,
  reelMode,
  onToggleMode,
  onToggleVibe,
  onOpenReceipts,
  onShutterSfx,
  onTapSfx,
}) => {
  const s = data.card14_summary;
  const isRoast = vibe === 'roast';
  const roast = isRoast ? buildRoastDeck(data, mode).card12_summary : null;
  const [colorwayId, setColorwayId] = useState<ShareColorwayId>(
    isRoast ? 'mixtape-amber' : 'spotify-neon'
  );
  const [exporting, setExporting] = useState(false);
  const [exportedLabel, setExportedLabel] = useState<string | null>(null);
  const shareRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    setColorwayId(isRoast ? 'mixtape-amber' : 'spotify-neon');
  }, [isRoast]);

  const theme = COLORWAYS.find((c) => c.id === colorwayId) || COLORWAYS[0];
  const topProjects = mode === 'safe' ? s.topProjects.safe : s.topProjects.personal;

  const handleExport = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!shareRef.current || exporting) return;
    setExporting(true);
    onShutterSfx?.();
    try {
      const result = await exportElementAsPng(
        shareRef.current,
        `${vibe}-${mode}-${colorwayId}`,
        {
          preferNativeShare: true,
          shareTitle: isRoast ? 'My 2026 AI Roasted' : 'My 2026 AI Wrapped',
        }
      );
      setExportedLabel(result === 'shared' ? 'Shared!' : 'Saved PNG');
      window.setTimeout(() => setExportedLabel(null), 2400);
    } catch (err) {
      console.error('PNG export failed:', err);
    } finally {
      setExporting(false);
    }
  };

  return (
    <div
      onClick={(e) => e.stopPropagation()}
      className="relative flex h-full w-full flex-col justify-between px-5 pt-14 pb-5 text-white"
    >
      {/* Exportable 9:16 Summary Card */}
      <motion.div
        ref={shareRef}
        initial={{ opacity: 0, scale: 0.92 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={SPRING}
        style={{
          background: theme.cardBg,
          color: theme.text,
          borderColor: theme.border,
        }}
        className="relative flex flex-1 flex-col justify-between overflow-hidden rounded-[26px] border-2 p-4 shadow-2xl"
      >
        {/* Subtle decorative contour circles inside exported PNG */}
        <svg
          className="pointer-events-none absolute -right-12 -top-12 h-52 w-52 opacity-15"
          viewBox="0 0 200 200"
        >
          {[32, 54, 76, 96].map((r) => (
            <circle
              key={r}
              cx="100"
              cy="100"
              r={r}
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
            />
          ))}
        </svg>

        {/* Top header */}
        <div className="relative z-10 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.18em]" style={{ color: theme.muted }}>
              {isRoast ? <Flame className="h-3 w-3" /> : <Sparkles className="h-3 w-3" />}
              {pickText(data.meta.ownerName, mode)}
            </div>
            <h2 className="mt-0.5 font-display text-[28px] font-extrabold leading-[0.88] tracking-[-0.04em]">
              {isRoast ? roast!.headerTitle : `${data.meta.year} AI WRAPPED`}
            </h2>
          </div>
          <span
            style={{ backgroundColor: theme.accent, color: theme.accentText }}
            className="rounded-lg px-2 py-1 font-mono-tabular text-[10px] font-extrabold uppercase"
          >
            {isRoast ? roast!.badgeLabel : s.streakLabel}
          </span>
        </div>

        {/* Hero Metrics Row */}
        <div className="relative z-10 my-3 grid grid-cols-3 gap-2">
          {[
            { label: 'Tokens', val: s.totalTokensFormatted },
            { label: 'Prompts', val: s.totalPromptsFormatted },
            { label: 'Peak Hour', val: s.peakHourLabel },
          ].map((m) => (
            <div
              key={m.label}
              style={{ backgroundColor: theme.panelBg }}
              className="rounded-xl px-2 py-2 backdrop-blur-sm"
            >
              <div className="text-[8.5px] font-extrabold uppercase tracking-[0.11em]" style={{ color: theme.muted }}>
                {m.label}
              </div>
              <div className="mt-0.5 font-grotesk text-[19px] font-extrabold leading-none tracking-[-0.03em] tabular-nums">
                {m.val}
              </div>
            </div>
          ))}
        </div>

        {/* Top Model + Top Projects Split */}
        <div className="relative z-10 grid grid-cols-2 gap-2.5">
          <div style={{ backgroundColor: theme.panelBg }} className="rounded-xl p-3">
            <div className="text-[9px] font-extrabold uppercase tracking-[0.13em]" style={{ color: theme.muted }}>
              Top Platform
            </div>
            <div className="mt-0.5 font-grotesk text-[15px] font-extrabold leading-tight">
              {s.topPlatform}
            </div>
            <div className="mt-2.5 text-[9px] font-extrabold uppercase tracking-[0.13em]" style={{ color: theme.muted }}>
              #1 Model
            </div>
            <div className="mt-0.5 font-grotesk text-[13px] font-extrabold leading-tight">
              {s.topModel}
            </div>
            <div className="mt-2.5 text-[9px] font-extrabold uppercase tracking-[0.13em]" style={{ color: theme.muted }}>
              Archetype
            </div>
            <div className="mt-0.5 text-[11.5px] font-extrabold leading-tight">
              {isRoast ? roast!.archetypeTitle : s.archetypeTitle}
            </div>
          </div>

          <div style={{ backgroundColor: theme.panelBg }} className="rounded-xl p-3">
            <div className="text-[9px] font-extrabold uppercase tracking-[0.13em]" style={{ color: theme.muted }}>
              Top Projects
            </div>
            <ol className="mt-1.5 space-y-1.5">
              {topProjects.slice(0, 5).map((proj, i) => (
                <li key={proj} className="flex items-center gap-1.5 text-[11px] font-bold leading-tight">
                  <span
                    style={{ backgroundColor: theme.accent, color: theme.accentText }}
                    className="flex h-4 w-4 shrink-0 items-center justify-center rounded font-mono-tabular text-[9px] font-extrabold"
                  >
                    {i + 1}
                  </span>
                  <span className="truncate">{proj}</span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* Bottom Wrapped Watermark */}
        <div className="relative z-10 mt-3 flex items-center justify-between border-t border-current/15 pt-2.5 text-[9.5px] font-extrabold uppercase tracking-[0.14em]" style={{ color: theme.muted }}>
          <span>{data.meta.platforms.map((p) => p.name.toUpperCase()).join(' × ')}</span>
          <span className="font-mono-tabular">{s.totalWordsFormatted} WORDS</span>
        </div>
      </motion.div>

      {/* Interactive Controls Bar (excluded from PNG capture & Reel Mode!) */}
      {!reelMode && (
      <div data-no-export="true" className="mt-3 space-y-2.5">
        <div className="flex items-center justify-between gap-2">
          {/* 4 Colorway Swatches */}
          <div className="flex items-center gap-1.5">
            {COLORWAYS.map((c) => (
              <button
                key={c.id}
                type="button"
                title={c.label}
                onClick={() => {
                  setColorwayId(c.id);
                  onTapSfx?.();
                }}
                className={`h-7 w-7 rounded-full border-2 transition ${
                  colorwayId === c.id
                    ? 'scale-110 border-white ring-2 ring-white/40'
                    : 'border-white/25 opacity-75 hover:opacity-100'
                }`}
                style={{ backgroundColor: c.swatch }}
              />
            ))}
          </div>

          <div className="flex items-center gap-1.5">
            {onToggleVibe && (
              <button
                type="button"
                onClick={() => {
                  onToggleVibe();
                  onTapSfx?.();
                }}
                className={`flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[10.5px] font-extrabold uppercase tracking-wider transition ${
                  isRoast
                    ? 'bg-[#FF3B00] text-white'
                    : 'bg-white/15 text-white hover:bg-white/25'
                }`}
              >
                <Flame className="h-3 w-3" /> {isRoast ? 'Roasted' : 'Roast Me'}
              </button>
            )}

            {/* Personal vs Safe-to-Share Toggle (hidden on public safe-only builds) */}
            {!publicSafeOnly && (
              <button
                type="button"
                onClick={() => {
                  onToggleMode();
                  onTapSfx?.();
                }}
                className={`flex items-center gap-1 rounded-full px-2.5 py-1.5 text-[10.5px] font-extrabold uppercase tracking-wider transition ${
                  mode === 'safe'
                    ? 'bg-[#1DB954] text-black'
                    : 'bg-white/15 text-white hover:bg-white/25'
                }`}
              >
                {mode === 'safe' ? (
                  <>
                    <ShieldCheck className="h-3.5 w-3.5" /> Safe
                  </>
                ) : (
                  <>
                    <User className="h-3.5 w-3.5" /> Personal
                  </>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={handleExport}
            disabled={exporting}
            className="flex items-center justify-center gap-1.5 rounded-full bg-[#D9FF00] px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider text-black transition hover:brightness-105 active:scale-95 disabled:opacity-60"
          >
            {exportedLabel ? (
              <>
                <Check className="h-4 w-4" /> {exportedLabel}
              </>
            ) : (
              <>
                <Share2 className="h-4 w-4" /> {exporting ? 'Preparing...' : 'Share Story'}
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => {
              onTapSfx?.();
              onOpenReceipts();
            }}
            className="flex items-center justify-center gap-1.5 rounded-full border border-white/25 bg-white/12 px-4 py-2.5 text-xs font-extrabold uppercase tracking-wider text-white transition hover:bg-white/20 active:scale-95"
          >
            <Receipt className="h-4 w-4 text-[#D9FF00]" /> Receipts
          </button>
        </div>
      </div>
      )}
    </div>
  );
};
