import React, { useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload,
  ShieldCheck,
  Sparkles,
  FileArchive,
  ChevronDown,
  ChevronUp,
  Play,
  X,
  AlertCircle,
  Lock,
  Flame,
} from 'lucide-react';
import { WrappedData } from '../types/wrapped';
import { parseExportFiles } from '../utils/parseWebExports';
import { ROAST_TRAIT_OPTIONS, RoastTraitId } from '../data/roastEngine';

interface ImportModalProps {
  open: boolean;
  hasCustomData: boolean;
  onClose: () => void;
  onLoaded: (
    data: WrappedData,
    summary: {
      sources: string[];
      prompts: number;
      roastTraits: RoastTraitId[];
      customQuirk: string;
      startInRoast: boolean;
    }
  ) => void;
  onTryDemo: (startInRoast?: boolean) => void;
}

/**
 * Zero-code, 100% in-browser drag-and-drop Wrapped generator for non-coders
 * using ChatGPT or Claude.ai web exports (.zip or conversations.json).
 */
export const ImportModal: React.FC<ImportModalProps> = ({
  open,
  hasCustomData,
  onClose,
  onLoaded,
  onTryDemo,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [ownerName, setOwnerName] = useState('');
  const [year, setYear] = useState<number | 'all'>(2026);
  const [excludeText, setExcludeText] = useState('therapy, medical, password');
  const [selectedTraits, setSelectedTraits] = useState<RoastTraitId[]>([]);
  const [customQuirk, setCustomQuirk] = useState('');
  const [startInRoast, setStartInRoast] = useState(false);
  const [showHowTo, setShowHowTo] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const toggleTrait = (id: RoastTraitId) => {
    setSelectedTraits((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const addFiles = (incoming: FileList | File[]) => {
    const arr = Array.from(incoming).filter(
      (f) => f.name.toLowerCase().endsWith('.zip') || f.name.toLowerCase().endsWith('.json')
    );
    if (arr.length === 0) {
      setError('Please drop a .zip export or conversations.json file from ChatGPT or Claude.');
      return;
    }
    setError(null);
    setSelectedFiles((prev) => {
      const map = new Map(prev.map((f) => [f.name + f.size, f]));
      for (const f of arr) map.set(f.name + f.size, f);
      return Array.from(map.values());
    });
  };

  const handleGenerate = async () => {
    if (selectedFiles.length === 0 || loading) return;
    setLoading(true);
    setError(null);
    try {
      const excludeKeywords = excludeText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);
      const cleanName = ownerName.trim() || 'You';
      const result = await parseExportFiles(selectedFiles, {
        ownerName: cleanName,
        safeName: cleanName === 'You' ? 'Builder' : cleanName.slice(0, 1).toUpperCase(),
        year,
        excludeKeywords,
      });
      if (result.parsedPrompts === 0) {
        setError(
          `No prompts found for ${year === 'all' ? 'any year' : year}. Try switching Year to "All Time" or check that the file is a ChatGPT or Claude export.`
        );
        return;
      }
      onLoaded(result.data, {
        sources: result.detectedSources,
        prompts: result.parsedPrompts,
        roastTraits: selectedTraits,
        customQuirk: customQuirk.trim(),
        startInRoast,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not parse export file.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onPointerDown={(e) => e.stopPropagation()}
          onPointerUp={(e) => e.stopPropagation()}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/82 p-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 12 }}
            transition={{ type: 'spring', stiffness: 280, damping: 26 }}
            className="relative max-h-[92vh] w-full max-w-[440px] overflow-y-auto rounded-[28px] border border-white/15 bg-[#121218] p-5 text-white shadow-[0_32px_90px_rgba(0,0,0,0.85)]"
          >
            {/* Close button if user already has data or demo */}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close generator"
              className="absolute right-4 top-4 flex h-8 w-8 items-center justify-center rounded-full bg-white/10 text-white/75 hover:bg-white/20 hover:text-white"
            >
              <X className="h-4 w-4" />
            </button>

            {/* Header */}
            <div className="inline-flex items-center gap-1.5 rounded-full bg-[#D9FF00]/15 px-3 py-1 text-[10.5px] font-extrabold uppercase tracking-[0.15em] text-[#D9FF00]">
              <Sparkles className="h-3 w-3" />
              No-Code Generator
            </div>

            <h2 className="mt-2.5 font-display text-[28px] font-extrabold leading-[0.95] tracking-[-0.04em]">
              Make Your Own AI Wrapped
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-white/75">
              Drop your <strong>ChatGPT</strong> or <strong>Claude.ai</strong> data export (or both!) to build your 17-card Spotify Wrapped in seconds.
            </p>

            {/* 100% Local Privacy Trust Pill */}
            <div className="mt-3 flex items-center gap-2 rounded-xl border border-[#1DB954]/30 bg-[#1DB954]/10 px-3 py-2 text-[11px] font-semibold text-[#9AF5B9]">
              <Lock className="h-3.5 w-3.5 shrink-0 text-[#1DB954]" />
              <span>
                <strong>100% private:</strong> Runs entirely inside your browser tab. Your chats are never uploaded anywhere.
              </span>
            </div>

            {/* Drag & Drop Zone */}
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                addFiles(e.dataTransfer.files);
              }}
              onClick={() => fileInputRef.current?.click()}
              className={`mt-4 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-4 py-6 text-center transition ${
                dragging
                  ? 'border-[#D9FF00] bg-[#D9FF00]/12'
                  : 'border-white/20 bg-white/[0.04] hover:border-[#1DB954] hover:bg-white/[0.07]'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                multiple
                accept=".zip,.json,application/zip,application/json"
                className="hidden"
                onChange={(e) => {
                  if (e.target.files) addFiles(e.target.files);
                  e.target.value = '';
                }}
              />
              <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#D9FF00] text-[#111]">
                <Upload className="h-5 w-5" />
              </div>
              <div className="mt-2.5 font-grotesk text-sm font-extrabold text-white">
                Drop your <span className="text-[#D9FF00]">.zip</span> or{' '}
                <span className="text-[#1DB954]">conversations.json</span>
              </div>
              <div className="mt-0.5 text-[11px] text-white/55">
                Supports ChatGPT &amp; Claude.ai exports · Click to browse
              </div>
            </div>

            {/* Selected Files List */}
            {selectedFiles.length > 0 && (
              <div className="mt-2.5 space-y-1.5">
                {selectedFiles.map((f) => (
                  <div
                    key={f.name + f.size}
                    className="flex items-center justify-between rounded-xl border border-white/12 bg-white/[0.06] px-3 py-2 text-xs"
                  >
                    <span className="flex min-w-0 items-center gap-2 font-semibold text-white">
                      <FileArchive className="h-3.5 w-3.5 shrink-0 text-[#D9FF00]" />
                      <span className="truncate">{f.name}</span>
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedFiles((prev) =>
                          prev.filter((x) => x.name + x.size !== f.name + f.size)
                        )
                      }
                      className="ml-2 text-white/50 hover:text-white"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            {/* Quick Options */}
            <div className="mt-4 grid grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-white/60">
                  Your Name (optional)
                </label>
                <input
                  type="text"
                  value={ownerName}
                  onChange={(e) => setOwnerName(e.target.value)}
                  placeholder="e.g. Maya"
                  className="mt-1 w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs font-semibold text-white placeholder:text-white/35 focus:border-[#D9FF00] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[10px] font-extrabold uppercase tracking-wider text-white/60">
                  Timeframe
                </label>
                <select
                  value={String(year)}
                  onChange={(e) =>
                    setYear(e.target.value === 'all' ? 'all' : Number(e.target.value))
                  }
                  className="mt-1 w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs font-semibold text-white focus:border-[#D9FF00] focus:outline-none"
                >
                  <option value="2026">2026</option>
                  <option value="2025">2025</option>
                  <option value="all">All Time</option>
                </select>
              </div>
            </div>

            <div className="mt-2.5">
              <label className="flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-white/60">
                <ShieldCheck className="h-3 w-3 text-[#1DB954]" />
                Skip chats containing (comma-separated)
              </label>
              <input
                type="text"
                value={excludeText}
                onChange={(e) => setExcludeText(e.target.value)}
                className="mt-1 w-full rounded-xl border border-white/15 bg-black/40 px-3 py-2 text-xs font-semibold text-white placeholder:text-white/35 focus:border-[#D9FF00] focus:outline-none"
              />
            </div>

            {/* Optional Opt-In Roast Context Chips */}
            <div className="mt-3 rounded-2xl border border-[#FF4632]/25 bg-[#FF4632]/[0.07] p-3">
              <div className="flex items-center justify-between">
                <span className="flex items-center gap-1 text-[10px] font-extrabold uppercase tracking-wider text-[#FF8A7A]">
                  <Flame className="h-3 w-3 text-[#FF4632]" />
                  Optional: Roast Me About...
                </span>
                <label className="flex cursor-pointer items-center gap-1.5 text-[10px] font-bold text-white/80">
                  <input
                    type="checkbox"
                    checked={startInRoast}
                    onChange={(e) => setStartInRoast(e.target.checked)}
                    className="accent-[#FF3B30]"
                  />
                  Start in Roast Mode
                </label>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {ROAST_TRAIT_OPTIONS.map((t) => {
                  const active = selectedTraits.includes(t.id);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      onClick={() => toggleTrait(t.id)}
                      className={`rounded-full px-2.5 py-1 text-[10px] font-extrabold transition ${
                        active
                          ? 'bg-[#FF3B30] text-white'
                          : 'border border-white/15 bg-black/35 text-white/75 hover:border-white/35'
                      }`}
                    >
                      {t.label}
                    </button>
                  );
                })}
              </div>
              <input
                type="text"
                value={customQuirk}
                onChange={(e) => setCustomQuirk(e.target.value)}
                placeholder="Optional custom quirk (e.g. '40 open tabs')"
                className="mt-2 w-full rounded-xl border border-white/12 bg-black/40 px-2.5 py-1.5 text-[11px] font-semibold text-white placeholder:text-white/35 focus:border-[#FF5A36] focus:outline-none"
              />
            </div>

            {/* Expandable 30-Second Export Guide */}
            <button
              type="button"
              onClick={() => setShowHowTo((s) => !s)}
              className="mt-3 flex w-full items-center justify-between rounded-xl bg-white/[0.05] px-3 py-2 text-[11px] font-bold text-white/80 hover:bg-white/[0.09]"
            >
              <span>How do I export my ChatGPT or Claude chats? (30 sec)</span>
              {showHowTo ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>
            {showHowTo && (
              <div className="mt-1.5 space-y-2 rounded-xl border border-white/10 bg-black/35 p-3 text-[11px] leading-relaxed text-white/75">
                <div>
                  <strong className="text-[#10A37F]">ChatGPT:</strong> Open ChatGPT → Profile icon →{' '}
                  <strong>Settings → Data Controls → Export Data</strong>. Download the `.zip` from your email and drop it right here!
                </div>
                <div>
                  <strong className="text-[#F59B23]">Claude.ai:</strong> Open Claude → Profile icon →{' '}
                  <strong>Settings → Privacy → Export Data</strong>. Download the `.zip` from your email and drop it here!
                </div>
                <div className="text-[10px] text-white/50">
                  Using Claude Code or Codex in the terminal? Run{' '}
                  <code className="text-white/75">python3 scripts/extract_wrapped.py</code> locally.
                </div>
              </div>
            )}

            {/* Error Banner */}
            {error && (
              <div className="mt-3 flex items-start gap-2 rounded-xl border border-[#FF4632]/40 bg-[#FF4632]/15 px-3 py-2 text-[11px] font-semibold text-[#FFB3AA]">
                <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#FF4632]" />
                <span>{error}</span>
              </div>
            )}

            {/* Primary CTA Buttons */}
            <div className="mt-4 space-y-2">
              <button
                type="button"
                disabled={selectedFiles.length === 0 || loading}
                onClick={handleGenerate}
                className="flex w-full items-center justify-center gap-2 rounded-full bg-[#D9FF00] px-5 py-3 text-xs font-extrabold uppercase tracking-wider text-black transition hover:brightness-105 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40"
              >
                <Sparkles className="h-4 w-4" />
                {loading ? 'Analyzing Your Year Locally...' : 'Generate My AI Wrapped'}
              </button>

              <button
                type="button"
                onClick={() => onTryDemo(startInRoast)}
                className="flex w-full items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/[0.06] px-5 py-2.5 text-[11px] font-extrabold uppercase tracking-wider text-white/85 transition hover:bg-white/[0.12]"
              >
                <Play className="h-3.5 w-3.5 text-[#1DB954]" />
                {hasCustomData ? 'Back to My Wrapped' : 'Watch Interactive Demo First'}
              </button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
