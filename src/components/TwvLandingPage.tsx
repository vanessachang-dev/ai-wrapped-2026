import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  Copy,
  FileArchive,
  Flame,
  Lock,
  Play,
  ShieldCheck,
  Terminal,
  Upload,
  X,
} from 'lucide-react';
import { WrappedData } from '../types/wrapped';
import { parseExportFiles } from '../utils/parseWebExports';
import { ROAST_TRAIT_OPTIONS, RoastTraitId } from '../data/roastEngine';
import heroCollageImg from '../assets/twv/hero-new-year-collage.webp';
import pocketWatchImg from '../assets/twv/pocket-watch.png';
import cardCatalogImg from '../assets/twv/card-catalog.jpg';
import './twv-landing.css';

export interface TwvLandingPageProps {
  hasCustomData: boolean;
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
  onOpenExisting: () => void;
}

type BuildPath = 'nocode' | 'github';

const IDEA_SLIDES = [
  {
    num: '01',
    kicker: 'The mirror',
    headline: 'Your chat history is a mirror of how you actually think.',
    body: 'Every prompt leaves a trail — when you reach for AI, what you obsess over, and how your questions evolve over a year.',
  },
  {
    num: '02',
    kicker: 'Two cuts',
    headline: 'A tame Classic cut — or a spicy Roast Edition.',
    body: 'Start with the clean Spotify-style year in review, or flip Roast Mode on for unhinged shade tailored to your real habits.',
  },
  {
    num: '03',
    kicker: 'Zero upload',
    headline: 'Runs 100% locally. Nothing leaves your machine.',
    body: 'Drop a ChatGPT or Claude export into this tab, or run the open-source CLI locally. Zero accounts, zero server uploads.',
  },
] as const;

/**
 * Think with V — Neo-Utopian Scholastic landing page for vanessachang.com/ai-wrapped-2026.
 * Features an interactive click/swipe Cobalt carousel and a dynamic two-path switcher
 * (No-Code Browser Builder vs. GitHub + Claude Code / Codex) that launches the intact
 * Spotify-esque 17-card 9:16 Wrapped player on Generate / Watch Demo.
 */
export const TwvLandingPage: React.FC<TwvLandingPageProps> = ({
  hasCustomData,
  onLoaded,
  onTryDemo,
  onOpenExisting,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const touchStartX = useRef<number | null>(null);

  const [ideaIndex, setIdeaIndex] = useState(0);
  const [activePath, setActivePath] = useState<BuildPath>('nocode');

  const [dragging, setDragging] = useState(false);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);
  const [ownerName, setOwnerName] = useState('');
  const [year, setYear] = useState<number | 'all'>(2026);
  const [excludeText, setExcludeText] = useState('therapy, medical, password');
  const [selectedTraits, setSelectedTraits] = useState<RoastTraitId[]>([]);
  const [customQuirk, setCustomQuirk] = useState('');
  const [startInRoast, setStartInRoast] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedCli, setCopiedCli] = useState(false);

  const cliSnippet = `git clone https://github.com/vanessachang-dev/ai-wrapped-2026.git
cd ai-wrapped-2026 && npm install
npm run wrapped`;

  const activeSlide = IDEA_SLIDES[ideaIndex];

  const prevSlide = () =>
    setIdeaIndex((i) => (i - 1 + IDEA_SLIDES.length) % IDEA_SLIDES.length);
  const nextSlide = () => setIdeaIndex((i) => (i + 1) % IDEA_SLIDES.length);

  const handleCarouselTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleCarouselTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const dx = endX - touchStartX.current;
    touchStartX.current = null;
    if (dx < -40) nextSlide();
    else if (dx > 40) prevSlide();
  };

  const handleCopyCli = async () => {
    try {
      await navigator.clipboard.writeText(cliSnippet);
      setCopiedCli(true);
      window.setTimeout(() => setCopiedCli(false), 1800);
    } catch {
      const ta = document.createElement('textarea');
      ta.value = cliSnippet;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      setCopiedCli(true);
      window.setTimeout(() => setCopiedCli(false), 1800);
    }
  };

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
      setError('Drop a .zip export or conversations.json file from ChatGPT or Claude.');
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
          `No prompts found for ${
            year === 'all' ? 'any year' : year
          }. Switch Timeframe to "All Time" or check that the file is a ChatGPT or Claude export.`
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
    <div className="twv-page">
      <main className="twv-wrap">
        {/* Top Wordmark */}
        <div className="twv-wordmark">
          <a href="https://vanessachang.com">Vanessa Chang</a>
          <span className="twv-sep" aria-hidden="true">
            ·
          </span>
          <a className="twv-handle" href="https://vanessachang.com/links">
            @thinkwithv
          </a>
        </div>

        {/* Hero */}
        <header className="twv-hero twv-hero--ruled">
          <div className="twv-hero-text">
            <p className="twv-fig-label">From the Think with V field notes</p>
            <h1>
              Make Your Own <em>AI Wrapped</em>
            </h1>
            <p className="twv-subhand">
              Create your own year in review using ChatGPT Work or Claude Cowork — a tame version
              and a spicy version.
            </p>
            <div className="twv-hero-actions">
              <a className="twv-btn-primary" href="#pick-path">
                Build yours now <ArrowRight size={15} />
              </a>
              <button
                type="button"
                className="twv-btn-secondary"
                onClick={() => (hasCustomData ? onOpenExisting() : onTryDemo(startInRoast))}
              >
                <Play size={14} />
                {hasCustomData ? 'Open my Wrapped' : 'Watch interactive demo'}
              </button>
            </div>
          </div>

          <figure className="twv-hero-art twv-hero-art--collage">
            <img
              src={heroCollageImg}
              alt="Mixed-media New Year collage of a halftone champagne coupe layered over a purple celestial dial, gold starburst, and hand-cut paper stars"
            />
          </figure>
        </header>

        {/* Interactive Click/Swipe Cobalt Carousel */}
        <section
          className="twv-idea twv-carousel"
          aria-roledescription="carousel"
          aria-label="How AI Wrapped works"
          onTouchStart={handleCarouselTouchStart}
          onTouchEnd={handleCarouselTouchEnd}
        >
          <div className="twv-carousel-top">
            <div className="twv-carousel-tabs" role="tablist" aria-label="Overview slides">
              {IDEA_SLIDES.map((s, idx) => (
                <button
                  key={s.num}
                  type="button"
                  role="tab"
                  aria-selected={idx === ideaIndex}
                  onClick={() => setIdeaIndex(idx)}
                  className={`twv-carousel-tab ${
                    idx === ideaIndex ? 'twv-carousel-tab--active' : ''
                  }`}
                >
                  {s.num} · {s.kicker}
                </button>
              ))}
            </div>
            <div className="twv-carousel-arrows">
              <button
                type="button"
                onClick={prevSlide}
                aria-label="Previous slide"
                className="twv-carousel-arrow"
              >
                <ArrowLeft size={14} />
              </button>
              <button
                type="button"
                onClick={nextSlide}
                aria-label="Next slide"
                className="twv-carousel-arrow"
              >
                <ArrowRight size={14} />
              </button>
            </div>
          </div>

          <div
            className="twv-carousel-slide"
            role="tabpanel"
            onClick={nextSlide}
            title="Click to see next"
          >
            <h2>{activeSlide.headline}</h2>
            <p>{activeSlide.body}</p>
          </div>

          <div className="twv-carousel-foot">
            <span>
              {activeSlide.num} / 0{IDEA_SLIDES.length}
            </span>
            <button type="button" onClick={nextSlide} className="twv-carousel-next-link">
              {ideaIndex < IDEA_SLIDES.length - 1 ? 'Next →' : 'Start over ↺'}
            </button>
          </div>
        </section>

        {/* Lead-in Headline + Obvious Interactive Path Picker */}
        <section className="twv-path-section" id="pick-path" aria-labelledby="pick-path-heading">
          <p className="twv-lead-headline">
            A year of prompts tells a story. <em>Now you can actually see it.</em>
          </p>

          <div className="twv-path-header">
            <span className="twv-path-step">Step 01</span>
            <h2 id="pick-path-heading">Pick your path</h2>
            <p>Select how you use AI — the steps below update to match your setup.</p>
          </div>

          <div className="twv-path-grid" role="tablist" aria-label="Choose your setup">
            <button
              type="button"
              role="tab"
              aria-selected={activePath === 'nocode'}
              onClick={() => setActivePath('nocode')}
              className={`twv-path-card ${
                activePath === 'nocode' ? 'twv-path-card--selected' : ''
              }`}
            >
              <div className="twv-path-card-top">
                <span className="twv-path-kicker">No code · Browser</span>
                {activePath === 'nocode' && (
                  <span className="twv-path-badge">
                    <Check size={12} /> Selected
                  </span>
                )}
              </div>
              <h3>ChatGPT or Claude web, Work &amp; Cowork</h3>
              <p>
                Download your chat export (<code>.zip</code>) and drop it right here. Zero setup,
                runs 100% locally in this tab.
              </p>
            </button>

            <button
              type="button"
              role="tab"
              aria-selected={activePath === 'github'}
              onClick={() => setActivePath('github')}
              className={`twv-path-card ${
                activePath === 'github' ? 'twv-path-card--selected' : ''
              }`}
            >
              <div className="twv-path-card-top">
                <span className="twv-path-kicker">GitHub + Terminal</span>
                {activePath === 'github' && (
                  <span className="twv-path-badge">
                    <Check size={12} /> Selected
                  </span>
                )}
              </div>
              <h3>Claude Code or Codex users</h3>
              <p>
                Comfortable with GitHub repos? Clone the repo and run one command to pull local
                logs, token totals, subagents &amp; projects.
              </p>
            </button>
          </div>
        </section>

        {/* DYNAMIC WORKSPACE: Only renders the path the user chose */}
        {activePath === 'nocode' ? (
          <div className="twv-path-panel" role="tabpanel" aria-label="No-code browser builder">
            {/* Step 02: Export */}
            <section className="twv-fig" aria-labelledby="export-title">
              <div className="twv-fig-head">
                <div className="twv-fig-title">
                  <span className="twv-fig-number">Step 02</span>
                  <h2 id="export-title">
                    Export your <em>chat history.</em>
                  </h2>
                </div>
                <img className="twv-fig-art" src={pocketWatchImg} alt="" aria-hidden="true" />
              </div>

              <p>
                Request your export from ChatGPT or Claude (~30 seconds), download the{' '}
                <code>.zip</code> from your email, and drop it into Step 03 below.
              </p>

              <div className="twv-notebook">
                <div className="twv-notebook-top">
                  <span>Where to click</span>
                  <span>~30 SECONDS</span>
                </div>
                <ul>
                  <li>
                    <b>ChatGPT</b>
                    <span>
                      Profile icon → <strong>Settings → Data Controls → Export Data</strong>. Grab
                      the <code>.zip</code> from your email.
                    </span>
                  </li>
                  <li>
                    <b>Claude.ai</b>
                    <span>
                      Profile icon → <strong>Settings → Privacy → Export Data</strong>. Grab the{' '}
                      <code>.zip</code> from your email.
                    </span>
                  </li>
                </ul>
              </div>

              <p className="twv-margin-note">
                Margin note: drop both your ChatGPT and Claude zips together — it merges them into
                one combined year.
              </p>
            </section>

            {/* Step 03: Browser Workbench */}
            <section className="twv-fig" id="build-title" aria-labelledby="build-heading">
              <div className="twv-fig-head">
                <div className="twv-fig-title">
                  <span className="twv-fig-number">Step 03</span>
                  <h2 id="build-heading">
                    Build it <em>in your browser.</em>
                  </h2>
                </div>
                <img className="twv-fig-art" src={cardCatalogImg} alt="" aria-hidden="true" />
              </div>

              <div className="twv-workbench">
                <div className="twv-workbench-bar">
                  <span className="twv-window-dots" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                  </span>
                  <span className="twv-local-badge">
                    <Lock size={12} /> 100% browser-local · zero upload
                  </span>
                </div>

                <div className="twv-workbench-body">
                  {/* Drag & Drop Zone */}
                  <div
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        fileInputRef.current?.click();
                      }
                    }}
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
                    className={`twv-dropzone ${dragging ? 'twv-dropzone--dragging' : ''}`}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      accept=".zip,.json,application/zip,application/json"
                      style={{ display: 'none' }}
                      onChange={(e) => {
                        if (e.target.files) addFiles(e.target.files);
                        e.target.value = '';
                      }}
                    />
                    <div className="twv-dropzone-icon" aria-hidden="true">
                      <Upload size={19} />
                    </div>
                    <div className="twv-dropzone-title">
                      Drop your <span>.zip</span> or <span>conversations.json</span>
                    </div>
                    <div className="twv-dropzone-sub">
                      Supports ChatGPT &amp; Claude.ai exports · Click to browse files
                    </div>
                  </div>

                  {/* Selected Files */}
                  {selectedFiles.length > 0 && (
                    <div className="twv-file-list" aria-label="Selected export files">
                      {selectedFiles.map((f) => (
                        <div key={f.name + f.size} className="twv-file-item">
                          <span className="twv-file-name">
                            <FileArchive size={15} color="#1b3fd1" />
                            <span>{f.name}</span>
                          </span>
                          <button
                            type="button"
                            className="twv-file-remove"
                            aria-label={`Remove ${f.name}`}
                            onClick={() =>
                              setSelectedFiles((prev) =>
                                prev.filter((x) => x.name + x.size !== f.name + f.size)
                              )
                            }
                          >
                            <X size={15} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Name & Timeframe */}
                  <div className="twv-field-grid">
                    <div className="twv-field">
                      <label className="twv-label" htmlFor="twv-owner-name">
                        Your name (optional)
                      </label>
                      <input
                        id="twv-owner-name"
                        type="text"
                        value={ownerName}
                        onChange={(e) => setOwnerName(e.target.value)}
                        placeholder="e.g. Maya"
                        className="twv-input"
                      />
                    </div>
                    <div className="twv-field">
                      <label className="twv-label" htmlFor="twv-year">
                        Timeframe
                      </label>
                      <select
                        id="twv-year"
                        value={String(year)}
                        onChange={(e) =>
                          setYear(e.target.value === 'all' ? 'all' : Number(e.target.value))
                        }
                        className="twv-select"
                      >
                        <option value="2026">2026</option>
                        <option value="2025">2025</option>
                        <option value="all">All Time</option>
                      </select>
                    </div>
                  </div>

                  {/* Skip Keywords */}
                  <div className="twv-field">
                    <label className="twv-label" htmlFor="twv-exclude">
                      <ShieldCheck size={13} color="#1b3fd1" />
                      Skip chats containing (comma-separated)
                    </label>
                    <input
                      id="twv-exclude"
                      type="text"
                      value={excludeText}
                      onChange={(e) => setExcludeText(e.target.value)}
                      className="twv-input"
                    />
                  </div>

                  {/* Opt-In Roast Context */}
                  <div className="twv-roast-box">
                    <div className="twv-roast-head">
                      <span className="twv-roast-title">
                        <Flame size={13} /> Optional: Roast me about…
                      </span>
                      <label className="twv-check-label">
                        <input
                          type="checkbox"
                          checked={startInRoast}
                          onChange={(e) => setStartInRoast(e.target.checked)}
                        />
                        Start in spicy Roast Mode
                      </label>
                    </div>
                    <p className="twv-roast-desc">
                      Pick any habits to weave into Roast Mode (you can also toggle tame vs. spicy
                      live inside the deck).
                    </p>
                    <div className="twv-chip-row">
                      {ROAST_TRAIT_OPTIONS.map((t) => {
                        const active = selectedTraits.includes(t.id);
                        return (
                          <button
                            key={t.id}
                            type="button"
                            onClick={() => toggleTrait(t.id)}
                            className={`twv-chip ${active ? 'twv-chip--active' : ''}`}
                          >
                            {t.label}
                          </button>
                        );
                      })}
                    </div>
                    <div className="twv-field">
                      <input
                        type="text"
                        value={customQuirk}
                        onChange={(e) => setCustomQuirk(e.target.value)}
                        placeholder="Optional custom quirk (e.g. '40 open tabs')"
                        aria-label="Optional custom quirk"
                        className="twv-input"
                      />
                    </div>
                  </div>

                  {/* Error Banner */}
                  {error && (
                    <div className="twv-error" role="alert">
                      <AlertCircle size={16} style={{ flexShrink: 0, marginTop: 2 }} />
                      <span>{error}</span>
                    </div>
                  )}

                  {/* Primary CTAs */}
                  <div className="twv-workbench-actions">
                    <button
                      type="button"
                      disabled={selectedFiles.length === 0 || loading}
                      onClick={handleGenerate}
                      className="twv-btn-primary"
                    >
                      {loading ? 'Analyzing your year locally…' : 'Generate my AI Wrapped'}
                      {!loading && <ArrowRight size={15} />}
                    </button>
                    <button
                      type="button"
                      onClick={() => (hasCustomData ? onOpenExisting() : onTryDemo(startInRoast))}
                      className="twv-btn-secondary"
                    >
                      <Play size={14} />
                      {hasCustomData ? 'Return to my Wrapped' : 'Watch demo first'}
                    </button>
                  </div>
                </div>
              </div>
            </section>
          </div>
        ) : (
          <div className="twv-path-panel" role="tabpanel" aria-label="GitHub and terminal setup">
            {/* Step 02 (GitHub + CLI Path) */}
            <section className="twv-fig" id="coder-title" aria-labelledby="coder-heading">
              <div className="twv-fig-head twv-fig-head--plain">
                <div className="twv-fig-title">
                  <span className="twv-fig-number">Step 02</span>
                  <h2 id="coder-heading">
                    Clone &amp; run <em>locally.</em>
                  </h2>
                </div>
              </div>

              <p>
                The open-source extractor reads your on-disk <code>~/.claude/projects/</code> and{' '}
                <code>~/.codex/sessions/</code> logs (and can also merge ChatGPT or Claude web
                exports via flags). It unlocks full token counts, subagent counts, top projects,
                and a safe-to-share static build.
              </p>

              <div className="twv-cli-window">
                <div className="twv-workbench-bar">
                  <span className="twv-window-dots" aria-hidden="true">
                    <i />
                    <i />
                    <i />
                  </span>
                  <span>
                    <Terminal size={12} style={{ display: 'inline', verticalAlign: '-2px' }} />{' '}
                    terminal · runs locally
                  </span>
                  <button type="button" onClick={handleCopyCli} className="twv-copy-btn">
                    {copiedCli ? (
                      <>
                        <Check size={12} /> Copied
                      </>
                    ) : (
                      <>
                        <Copy size={12} /> Copy
                      </>
                    )}
                  </button>
                </div>
                <pre className="twv-cli-pre">
                  <code>{cliSnippet}</code>
                </pre>
              </div>

              <div className="twv-notebook" style={{ marginTop: '1.1rem' }}>
                <div className="twv-notebook-top">
                  <span>Two ways to run it</span>
                  <span>CLAUDE CODE · CODEX</span>
                </div>
                <ul>
                  <li>
                    <b>1 · Terminal</b>
                    <span>
                      Run the 3 lines above — it extracts your local logs into JSON and opens your
                      17-card Wrapped in the browser.
                    </span>
                  </li>
                  <li>
                    <b>2 · Agent skill</b>
                    <span>
                      Drop <code>skills/ai-wrapped/SKILL.md</code> from the repo into Claude Code or
                      Codex and simply say <em>&ldquo;make my 2026 AI Wrapped.&rdquo;</em>
                    </span>
                  </li>
                </ul>
              </div>

              <div className="twv-cli-actions">
                <a
                  className="twv-btn-primary"
                  href="https://github.com/vanessachang-dev/ai-wrapped-2026"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Open GitHub repo ↗
                </a>
                <button
                  type="button"
                  onClick={() => (hasCustomData ? onOpenExisting() : onTryDemo(startInRoast))}
                  className="twv-btn-secondary"
                >
                  <Play size={14} />
                  Preview interactive demo
                </button>
              </div>
            </section>
          </div>
        )}

        {/* Footnote: Privacy, Receipts & Credits */}
        <aside className="twv-footnote" aria-label="Privacy and artwork notes">
          <p>
            <strong>Privacy &amp; receipts:</strong> Everything unpacks in memory using your
            browser&apos;s native ZIP reader (or locally on your machine via the CLI). Nothing is
            uploaded, logged, or stored — closing this tab clears your data. Before screenshotting
            or sharing a card, flip the <strong>Safe</strong> toggle in the top bar to redact names
            and prompt snippets.
          </p>
          <p className="twv-footnote-credit">
            Artwork: New Year mixed-media collage and engravings created for this guide in the Think
            with V style. Open-source code on{' '}
            <a
              href="https://github.com/vanessachang-dev/ai-wrapped-2026"
              target="_blank"
              rel="noopener noreferrer"
            >
              GitHub
            </a>
            .
          </p>
        </aside>

        {/* Optional in-flow Substack Signup (zero email gate) */}
        <section className="twv-signup" aria-labelledby="signup-heading">
          <span className="twv-signup-kicker">Free · the newsletter</span>
          <h3 id="signup-heading">Get the next guide</h3>
          <p>
            Experiments like this one — tools, field notes, and practical ways to think better with
            AI without handing over your own mind. Straight to your inbox, free.
          </p>
          <a
            className="twv-btn-primary"
            href="https://vanessachang.substack.com"
            target="_blank"
            rel="noopener noreferrer"
          >
            Subscribe on Substack ▸
          </a>
        </section>
      </main>

      {/* Footer */}
      <footer className="twv-footer">
        <a className="twv-foot-mark" href="https://vanessachang.com/links">
          Think with <span>V</span>
        </a>
        <nav className="twv-socials" aria-label="Vanessa Chang on the web">
          <a
            href="https://vanessachang.com"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Website"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.6}>
              <circle cx="12" cy="12" r="10" />
              <path d="M2 12h20M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
            </svg>
          </a>
          <a
            href="https://youtube.com/@ThinkWithVanessa"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="YouTube"
          >
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
            </svg>
          </a>
          <a
            href="https://tiktok.com/@thinkwithv"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="TikTok"
          >
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-2.88 2.5 2.89 2.89 0 0 1-2.89-2.89 2.89 2.89 0 0 1 2.89-2.89c.28 0 .54.04.79.1V9.01a6.27 6.27 0 0 0-.79-.05 6.34 6.34 0 0 0-6.34 6.34 6.34 6.34 0 0 0 6.34 6.34 6.34 6.34 0 0 0 6.34-6.34V8.75a8.18 8.18 0 0 0 4.76 1.52V6.84a4.84 4.84 0 0 1-1-.15z" />
            </svg>
          </a>
          <a
            href="https://instagram.com/thinkwithv"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Instagram"
          >
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 1 0 0 12.324 6.162 6.162 0 0 0 0-12.324zM12 16a4 4 0 1 1 0-8 4 4 0 0 1 0 8zm6.406-11.845a1.44 1.44 0 1 0 0 2.881 1.44 1.44 0 0 0 0-2.881z" />
            </svg>
          </a>
          <a
            href="https://www.threads.net/@thinkwithv"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Threads"
          >
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M12.186 24h-.007c-3.581-.024-6.334-1.205-8.184-3.509C2.35 18.44 1.5 15.586 1.472 12.01v-.017c.03-3.579.879-6.43 2.525-8.482C5.845 1.205 8.6.024 12.18 0h.014c2.746.02 5.043.725 6.826 2.098 1.677 1.29 2.858 3.13 3.509 5.467l-2.04.569c-1.104-3.96-3.898-5.984-8.304-6.015-2.91.022-5.11.936-6.54 2.717C4.307 6.504 3.616 8.914 3.59 12c.025 3.086.718 5.496 2.057 7.164 1.43 1.783 3.631 2.698 6.54 2.717 2.623-.02 4.358-.631 5.8-2.045 1.647-1.613 1.618-3.593 1.09-4.798-.31-.71-.873-1.3-1.634-1.75-.192 1.352-.622 2.446-1.284 3.272-.886 1.102-2.14 1.704-3.73 1.79-1.202.065-2.361-.218-3.259-.801-1.063-.689-1.685-1.74-1.752-2.96-.065-1.182.408-2.256 1.332-3.023.88-.731 2.084-1.146 3.476-1.199 1.03-.04 1.992.06 2.862.289-.058-1.18-.494-2.07-1.318-2.614-.87-.575-2.085-.791-3.509-.627l-.239-2.08c1.857-.213 3.51.12 4.769.963 1.248.834 1.974 2.112 2.142 3.748l.009.095c.793.378 1.489.9 2.05 1.553 1.038 1.21 1.585 2.785 1.543 4.437-.056 2.166-1.067 4.079-2.843 5.38C17.773 23.197 15.333 23.98 12.186 24z" />
            </svg>
          </a>
          <a
            href="https://linkedin.com/in/vanessachang"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="LinkedIn"
          >
            <svg viewBox="0 0 24 24" fill="currentColor">
              <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 0 1-2.063-2.065 2.064 2.064 0 1 1 2.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
            </svg>
          </a>
        </nav>
      </footer>
    </div>
  );
};
