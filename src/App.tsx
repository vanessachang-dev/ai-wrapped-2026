import React, { Suspense, lazy, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Film,
  Flame,
  Pause,
  Play,
  Receipt,
  RotateCcw,
  Share2,
  ShieldCheck,
  Upload,
  User,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { isDemoData, wrappedData as initialWrappedData } from './data/loadWrappedData';
import { applyDynamicRoast, RoastTraitId } from './data/roastEngine';
import { PrivacyMode, WrappedData } from './types/wrapped';
import { wrappedAudio } from './audio/wrappedAudio';
import { exportElementAsPng } from './utils/exportPng';
import { TopographicCanvas } from './components/TopographicCanvas';
import { ReceiptsDrawer } from './components/ReceiptsDrawer';
import { ImportModal } from './components/ImportModal';
import {
  Card01Intro,
  Card02FirstPrompt,
  Card03Scale,
  Card04Streak,
} from './components/cards/ActOneCards';
import {
  Card05Quiz,
  Card06TopModels,
  Card07PlatformSprint,
  Card08TopProjects,
} from './components/cards/ActTwoCards';
import {
  Card09AgentArmy,
  Card10PeakHours,
  Card11Quirks,
  Card12WildestDay,
} from './components/cards/ActThreeCards';
import {
  Card13ArchetypeBook,
  Card14Summary,
} from './components/cards/ActFourCards';
import {
  Card11HeatIndex,
  Card12PromptEvolution,
  Card13VibeCoderFlex,
} from './components/cards/DirectorCutCards';

interface CardThemeConfig {
  id: string;
  label: string;
  bg: string;
  halo: string;
  topoPrimary: string;
  topoSecondary: string;
  topoVariant: 'rings' | 'waves' | 'radial' | 'grid';
  topoOpacity: number;
  lightChrome: boolean; // true = dark icons/bars on light card
  durationMs: number;
  halftone?: boolean;
}

const CARD_THEMES: CardThemeConfig[] = [
  {
    id: 'intro',
    label: 'Title',
    bg: 'radial-gradient(circle at 20% 15%, #163824 0%, #0C0C10 55%, #070709 100%)',
    halo: '#1DB954',
    topoPrimary: '#1DB954',
    topoSecondary: '#D9FF00',
    topoVariant: 'rings',
    topoOpacity: 0.34,
    lightChrome: false,
    durationMs: 7000,
  },
  {
    id: 'first-prompt',
    label: 'Intro Track',
    bg: 'linear-gradient(160deg, #F59B23 0%, #F7B32B 52%, #FF7733 100%)',
    halo: '#F59B23',
    topoPrimary: '#121212',
    topoSecondary: '#FFFFFF',
    topoVariant: 'waves',
    topoOpacity: 0.16,
    lightChrome: true,
    durationMs: 7500,
    halftone: true,
  },
  {
    id: 'scale',
    label: 'The Scale',
    bg: 'linear-gradient(155deg, #4B1CE6 0%, #7C22CE 52%, #E52C95 100%)',
    halo: '#7C22CE',
    topoPrimary: '#D9FF00',
    topoSecondary: '#FFFFFF',
    topoVariant: 'rings',
    topoOpacity: 0.24,
    lightChrome: false,
    durationMs: 8500,
  },
  {
    id: 'streak',
    label: 'Streak',
    bg: 'linear-gradient(165deg, #071D11 0%, #0E3F22 58%, #07160D 100%)',
    halo: '#1DB954',
    topoPrimary: '#1DB954',
    topoSecondary: '#D9FF00',
    topoVariant: 'grid',
    topoOpacity: 0.22,
    lightChrome: false,
    durationMs: 8500,
  },
  {
    id: 'quiz',
    label: 'Quiz',
    bg: 'linear-gradient(155deg, #E83A28 0%, #B71B5B 55%, #2B0B34 100%)',
    halo: '#FF4632',
    topoPrimary: '#FFE047',
    topoSecondary: '#FFFFFF',
    topoVariant: 'waves',
    topoOpacity: 0.2,
    lightChrome: false,
    durationMs: 9000,
  },
  {
    id: 'top-models',
    label: 'Top 5 Models',
    bg: 'linear-gradient(165deg, #151519 0%, #101014 60%, #0A0A0D 100%)',
    halo: '#1DB954',
    topoPrimary: '#1DB954',
    topoSecondary: '#F037A5',
    topoVariant: 'waves',
    topoOpacity: 0.18,
    lightChrome: false,
    durationMs: 8500,
  },
  {
    id: 'platform-sprint',
    label: 'Platform Sprint',
    bg: 'linear-gradient(160deg, #0A163E 0%, #102563 55%, #070E29 100%)',
    halo: '#00E5A3',
    topoPrimary: '#00E5A3',
    topoSecondary: '#FF6B2C',
    topoVariant: 'waves',
    topoOpacity: 0.24,
    lightChrome: false,
    durationMs: 9500,
  },
  {
    id: 'top-projects',
    label: 'Top Projects',
    bg: 'linear-gradient(160deg, #F7F1E5 0%, #EFE5D1 100%)',
    halo: '#F59B23',
    topoPrimary: '#121212',
    topoSecondary: '#FF4632',
    topoVariant: 'grid',
    topoOpacity: 0.11,
    lightChrome: true,
    durationMs: 8500,
    halftone: true,
  },
  {
    id: 'agent-army',
    label: 'Agent Army',
    bg: 'linear-gradient(155deg, #D4FA00 0%, #B8EE00 58%, #9DE000 100%)',
    halo: '#D4FA00',
    topoPrimary: '#121212',
    topoSecondary: '#FF2E93',
    topoVariant: 'rings',
    topoOpacity: 0.16,
    lightChrome: true,
    durationMs: 8500,
    halftone: true,
  },
  {
    id: 'peak-hours',
    label: 'Peak Hours',
    bg: 'linear-gradient(165deg, #090E29 0%, #1D1A4B 52%, #592618 100%)',
    halo: '#FF8A2B',
    topoPrimary: '#FF8A2B',
    topoSecondary: '#7B61FF',
    topoVariant: 'radial',
    topoOpacity: 0.28,
    lightChrome: false,
    durationMs: 8500,
  },
  {
    id: 'heat-index',
    label: 'Heat Index',
    bg: 'linear-gradient(155deg, #3B0812 0%, #240710 55%, #110509 100%)',
    halo: '#FF4632',
    topoPrimary: '#FF5A36',
    topoSecondary: '#FFE047',
    topoVariant: 'waves',
    topoOpacity: 0.24,
    lightChrome: false,
    durationMs: 9000,
  },
  {
    id: 'prompt-evolution',
    label: 'Prompt Evolution',
    bg: 'linear-gradient(160deg, #05262B 0%, #0A2540 52%, #13133D 100%)',
    halo: '#00E5FF',
    topoPrimary: '#00E5FF',
    topoSecondary: '#D9FF00',
    topoVariant: 'rings',
    topoOpacity: 0.24,
    lightChrome: false,
    durationMs: 9000,
  },
  {
    id: 'vibe-coder-flex',
    label: 'Vibe-Coder Flex',
    bg: 'linear-gradient(155deg, #161045 0%, #2B1063 55%, #120929 100%)',
    halo: '#D9FF00',
    topoPrimary: '#D9FF00',
    topoSecondary: '#FF49B4',
    topoVariant: 'grid',
    topoOpacity: 0.2,
    lightChrome: false,
    durationMs: 9000,
  },
  {
    id: 'quirks',
    label: 'Quirks',
    bg: 'linear-gradient(155deg, #E82797 0%, #9E1478 52%, #1D1126 100%)',
    halo: '#F037A5',
    topoPrimary: '#D9FF00',
    topoSecondary: '#FFFFFF',
    topoVariant: 'waves',
    topoOpacity: 0.2,
    lightChrome: false,
    durationMs: 9500,
  },
  {
    id: 'wildest-day',
    label: 'Wildest Day',
    bg: 'linear-gradient(160deg, #F2E9D8 0%, #E7D9BE 100%)',
    halo: '#E62E2D',
    topoPrimary: '#E62E2D',
    topoSecondary: '#121212',
    topoVariant: 'grid',
    topoOpacity: 0.12,
    lightChrome: true,
    durationMs: 8000,
    halftone: true,
  },
  {
    id: 'archetype-book',
    label: 'Archetype & Book',
    bg: 'radial-gradient(circle at 75% 20%, #37166B 0%, #150E29 55%, #0A0714 100%)',
    halo: '#A855F7',
    topoPrimary: '#D9FF00',
    topoSecondary: '#F037A5',
    topoVariant: 'rings',
    topoOpacity: 0.28,
    lightChrome: false,
    durationMs: 9500,
  },
  {
    id: 'summary',
    label: 'Share Card',
    bg: 'linear-gradient(165deg, #101015 0%, #161822 100%)',
    halo: '#1DB954',
    topoPrimary: '#1DB954',
    topoSecondary: '#D9FF00',
    topoVariant: 'rings',
    topoOpacity: 0.18,
    lightChrome: false,
    durationMs: 999999,
  },
];

const TOTAL_CARDS = CARD_THEMES.length;
const PUBLIC_SAFE_ONLY =
  ((import.meta as unknown as { env?: Record<string, string> }).env?.VITE_PUBLIC_SAFE_ONLY ??
    'false') === 'true';
const TWV_BRAND =
  ((import.meta as unknown as { env?: Record<string, string> }).env?.VITE_BRAND ?? '') === 'twv';

const TwvLandingPage = lazy(() =>
  import('./components/TwvLandingPage').then((m) => ({ default: m.TwvLandingPage }))
);

function getInitialReelMode(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('reel') === '1' || params.get('reel') === 'true';
}

function getInitialRoastMode(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('roast') === '1' || params.get('roast') === 'true';
}

const cardVariants = {
  enter: (dir: number) => ({
    opacity: 0,
    scale: dir >= 0 ? 0.92 : 1.07,
    y: dir >= 0 ? 22 : -18,
  }),
  center: {
    opacity: 1,
    scale: 1,
    y: 0,
    transition: {
      duration: 0.44,
      ease: [0.16, 1, 0.3, 1],
    },
  },
  exit: (dir: number) => ({
    opacity: 0,
    scale: dir >= 0 ? 1.06 : 0.93,
    y: dir >= 0 ? -18 : 22,
    transition: {
      duration: 0.28,
      ease: [0.4, 0, 1, 1],
    },
  }),
};

export function App() {
  const [activeData, setActiveData] = useState<WrappedData>(initialWrappedData);
  const [hasCustomData, setHasCustomData] = useState(!isDemoData);
  const [showLanding, setShowLanding] = useState<boolean>(TWV_BRAND && !getInitialReelMode());
  const [importOpen, setImportOpen] = useState<boolean>(
    !TWV_BRAND && isDemoData && !getInitialReelMode()
  );
  const [cardIndex, setCardIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [progress, setProgress] = useState(0); // 0..100
  const [isPaused, setIsPaused] = useState(false);
  const [isHolding, setIsHolding] = useState(false);
  const [quizAnswered, setQuizAnswered] = useState(false);
  const [reelMode, setReelMode] = useState<boolean>(getInitialReelMode);
  const [roastMode, setRoastMode] = useState<boolean>(getInitialRoastMode);
  const [roastTraits, setRoastTraits] = useState<RoastTraitId[]>([]);
  const [roastCustomQuirk, setRoastCustomQuirk] = useState('');
  const [mode, setMode] = useState<PrivacyMode>(PUBLIC_SAFE_ONLY ? 'safe' : 'personal');
  const displayData = useMemo(
    () =>
      roastMode
        ? applyDynamicRoast(activeData, { traits: roastTraits, customQuirk: roastCustomQuirk })
        : activeData,
    [activeData, roastMode, roastTraits, roastCustomQuirk]
  );
  const [receiptsOpen, setReceiptsOpen] = useState(false);
  const [audioStarted, setAudioStarted] = useState(false);
  const [muted, setMuted] = useState(false);
  const [beatPulse, setBeatPulse] = useState(false);
  const [savingCard, setSavingCard] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const holdTimerRef = useRef<number | null>(null);
  const didHoldRef = useRef(false);

  const theme = CARD_THEMES[cardIndex];
  const isSummary = cardIndex === TOTAL_CARDS - 1;
  const isQuizWaiting = cardIndex === 4 && !quizAnswered && !reelMode;
  const effectivePaused =
    isPaused || isHolding || receiptsOpen || importOpen || showLanding || isQuizWaiting || isSummary;
  const activeDurationMs = reelMode
    ? cardIndex === 4 || cardIndex === 6
      ? 3800
      : cardIndex === 15
        ? 4100
        : 3200
    : theme.durationMs;

  const ensureAudioStarted = useCallback(() => {
    if (!audioStarted) {
      wrappedAudio.start();
      wrappedAudio.setCardMood(cardIndex);
      setAudioStarted(true);
      setMuted(wrappedAudio.isMuted());
    }
  }, [audioStarted, cardIndex]);

  // Sync audio mood & beat halo pulse
  useEffect(() => {
    if (audioStarted) {
      wrappedAudio.setCardMood(cardIndex);
    }
  }, [cardIndex, audioStarted]);

  useEffect(() => {
    const unsub = wrappedAudio.onBeat((_beat, intensity) => {
      if (intensity > 0.5) {
        setBeatPulse(true);
        window.setTimeout(() => setBeatPulse(false), 140);
      }
    });
    return unsub;
  }, []);

  const goToCard = useCallback(
    (nextIdx: number) => {
      const clamped = Math.max(0, Math.min(TOTAL_CARDS - 1, nextIdx));
      if (clamped === cardIndex) return;
      ensureAudioStarted();
      setDirection(clamped > cardIndex ? 1 : -1);
      setCardIndex(clamped);
      setProgress(0);
      wrappedAudio.playTransition();
    },
    [cardIndex, ensureAudioStarted]
  );

  const goNext = useCallback(() => {
    if (cardIndex < TOTAL_CARDS - 1) {
      goToCard(cardIndex + 1);
    }
  }, [cardIndex, goToCard]);

  const goPrev = useCallback(() => {
    if (cardIndex > 0) {
      goToCard(cardIndex - 1);
    } else {
      setProgress(0);
    }
  }, [cardIndex, goToCard]);

  // Story auto-advance progress timer
  useEffect(() => {
    if (effectivePaused) return;
    const tickMs = 50;
    const step = (tickMs / activeDurationMs) * 100;
    const id = window.setInterval(() => {
      setProgress((prev) => {
        if (prev + step >= 100) {
          return 100;
        }
        return prev + step;
      });
    }, tickMs);
    return () => window.clearInterval(id);
  }, [effectivePaused, activeDurationMs]);

  useEffect(() => {
    if (progress >= 100 && !effectivePaused && cardIndex < TOTAL_CARDS - 1) {
      goNext();
    }
  }, [progress, effectivePaused, cardIndex, goNext]);

  // Keyboard ergonomics
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (showLanding || importOpen) return;
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goNext();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goPrev();
      } else if (e.key === ' ') {
        e.preventDefault();
        setIsPaused((p) => !p);
      } else if (e.key.toLowerCase() === 'm') {
        ensureAudioStarted();
        wrappedAudio.toggleMute();
        setMuted(wrappedAudio.isMuted());
      } else if (e.key.toLowerCase() === 'p') {
        if (!PUBLIC_SAFE_ONLY) {
          setMode((m) => (m === 'personal' ? 'safe' : 'personal'));
        }
      } else if (e.key.toLowerCase() === 'r') {
        setReceiptsOpen((o) => !o);
      } else if (e.key === 'Escape') {
        setReceiptsOpen(false);
        setReelMode(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goNext, goPrev, ensureAudioStarted, showLanding, importOpen]);

  // Press-and-hold to pause + tap left/right navigation
  const handlePointerDown = () => {
    didHoldRef.current = false;
    holdTimerRef.current = window.setTimeout(() => {
      didHoldRef.current = true;
      setIsHolding(true);
    }, 180);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    if (holdTimerRef.current) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    if (didHoldRef.current) {
      setIsHolding(false);
      return;
    }
    if (receiptsOpen || isSummary) return;

    const target = e.target as HTMLElement;
    if (target.closest('button') || target.closest('[data-interactive="true"]')) {
      return;
    }

    const rect = e.currentTarget.getBoundingClientRect();
    const relX = (e.clientX - rect.left) / rect.width;
    if (relX < 0.32) {
      goPrev();
    } else {
      goNext();
    }
  };

  const handlePointerLeave = () => {
    if (holdTimerRef.current) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    if (isHolding) setIsHolding(false);
  };

  const handleToggleAudio = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!audioStarted) {
      wrappedAudio.start();
      wrappedAudio.setCardMood(cardIndex);
      setAudioStarted(true);
      setMuted(false);
    } else {
      wrappedAudio.toggleMute();
      setMuted(wrappedAudio.isMuted());
    }
  };

  const handleSaveCurrentCard = async (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!stageRef.current || savingCard) return;
    setSavingCard(true);
    wrappedAudio.playShutter();
    try {
      await exportElementAsPng(
        stageRef.current,
        `card-${String(cardIndex + 1).padStart(2, '0')}-${theme.id}-${mode}`,
        { preferNativeShare: true, shareTitle: 'My 2026 AI Wrapped' }
      );
    } catch (err) {
      console.error('Card export failed:', err);
    } finally {
      setSavingCard(false);
    }
  };

  const handleStartReel = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (reelMode) {
      setReelMode(false);
      return;
    }
    setReceiptsOpen(false);
    setQuizAnswered(false);
    setIsPaused(false);
    setDirection(1);
    setCardIndex(0);
    setProgress(0);
    setReelMode(true);
    wrappedAudio.start();
    wrappedAudio.setCardMood(0);
    setAudioStarted(true);
    setMuted(false);
  };

  const renderCard = () => {
    switch (cardIndex) {
      case 0:
        return (
          <Card01Intro
            data={displayData}
            mode={mode}
            roastMode={roastMode}
            audioStarted={audioStarted && !muted}
            onStartAudio={() => {
              wrappedAudio.start();
              wrappedAudio.setCardMood(0);
              setAudioStarted(true);
              setMuted(false);
            }}
          />
        );
      case 1:
        return <Card02FirstPrompt data={displayData} mode={mode} roastMode={roastMode} />;
      case 2:
        return <Card03Scale data={displayData} mode={mode} roastMode={roastMode} />;
      case 3:
        return <Card04Streak data={displayData} mode={mode} roastMode={roastMode} />;
      case 4:
        return (
          <Card05Quiz
            data={displayData}
            mode={mode}
            reelMode={reelMode}
            onQuizAnswered={(correct) => {
              ensureAudioStarted();
              setQuizAnswered(true);
              wrappedAudio.playQuizReveal(correct);
            }}
          />
        );
      case 5:
        return <Card06TopModels data={displayData} mode={mode} />;
      case 6:
        return (
          <Card07PlatformSprint
            data={displayData}
            mode={mode}
            paused={effectivePaused}
            reelMode={reelMode}
            onTapSfx={() => wrappedAudio.playTap()}
          />
        );
      case 7:
        return <Card08TopProjects data={displayData} mode={mode} />;
      case 8:
        return <Card09AgentArmy data={displayData} mode={mode} />;
      case 9:
        return <Card10PeakHours data={displayData} mode={mode} />;
      case 10:
        return <Card11HeatIndex data={displayData} mode={mode} roastMode={roastMode} />;
      case 11:
        return <Card12PromptEvolution data={displayData} mode={mode} />;
      case 12:
        return <Card13VibeCoderFlex data={displayData} mode={mode} />;
      case 13:
        return <Card11Quirks data={displayData} mode={mode} />;
      case 14:
        return <Card12WildestDay data={displayData} mode={mode} />;
      case 15:
        return (
          <Card13ArchetypeBook
            data={displayData}
            mode={mode}
            reelMode={reelMode}
            onTapSfx={() => wrappedAudio.playTap()}
          />
        );
      case 16:
        return (
          <Card14Summary
            data={displayData}
            mode={mode}
            publicSafeOnly={PUBLIC_SAFE_ONLY}
            reelMode={reelMode}
            onToggleMode={() => {
              if (!PUBLIC_SAFE_ONLY) {
                setMode((m) => (m === 'personal' ? 'safe' : 'personal'));
              }
            }}
            onOpenReceipts={() => setReceiptsOpen(true)}
            onShutterSfx={() => wrappedAudio.playShutter()}
            onTapSfx={() => wrappedAudio.playTap()}
          />
        );
      default:
        return null;
    }
  };

  const handleReturnToLanding = useCallback(
    (scrollToWorkbench = false) => {
      setReceiptsOpen(false);
      setReelMode(false);
      if (audioStarted && !wrappedAudio.isMuted()) {
        wrappedAudio.toggleMute();
        setMuted(true);
      }
      setShowLanding(true);
      if (scrollToWorkbench) {
        window.setTimeout(() => {
          document.getElementById('build-title')?.scrollIntoView({ behavior: 'smooth' });
        }, 60);
      } else {
        window.scrollTo({ top: 0 });
      }
    },
    [audioStarted]
  );

  if (TWV_BRAND && showLanding) {
    return (
      <Suspense fallback={<div className="min-h-screen w-full bg-[#f3f4f1]" />}>
        <TwvLandingPage
          hasCustomData={hasCustomData}
          onOpenExisting={() => {
            setShowLanding(false);
            setIsPaused(false);
          }}
          onTryDemo={(startRoast) => {
            if (typeof startRoast === 'boolean') setRoastMode(startRoast);
            setShowLanding(false);
            setIsPaused(false);
          }}
          onLoaded={(loadedData, summary) => {
            setActiveData(loadedData);
            setRoastTraits(summary.roastTraits);
            setRoastCustomQuirk(summary.customQuirk);
            setRoastMode(summary.startInRoast);
            setHasCustomData(true);
            setShowLanding(false);
            setQuizAnswered(false);
            setCardIndex(0);
            setProgress(0);
            setIsPaused(false);
            wrappedAudio.start();
            wrappedAudio.setCardMood(0);
            setAudioStarted(true);
            setMuted(false);
          }}
        />
      </Suspense>
    );
  }

  const chromeText = theme.lightChrome ? 'text-[#121212]' : 'text-white';
  const chromePill = theme.lightChrome
    ? 'bg-black/10 hover:bg-black/20 text-[#121212]'
    : 'bg-white/14 hover:bg-white/24 text-white';
  const barTrack = theme.lightChrome ? 'bg-black/20' : 'bg-white/25';
  const barFill = theme.lightChrome ? 'bg-[#121212]' : 'bg-white';

  return (
    <div
      className={`${
        TWV_BRAND ? 'fixed inset-0 z-40 h-dvh w-screen' : 'relative h-full w-full'
      } flex items-center justify-center overflow-hidden bg-[#08080A] px-0 sm:px-6 sm:py-4`}
    >
      {/* Desktop Back to Guide pill (TWV branded build only) */}
      {TWV_BRAND && !reelMode && (
        <button
          type="button"
          onClick={() => handleReturnToLanding(false)}
          className="fixed left-4 top-4 z-50 hidden items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3.5 py-2 text-xs font-bold tracking-wide text-white/90 backdrop-blur-md transition hover:bg-white/20 md:flex"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to Guide
        </button>
      )}
      {/* Ambient dynamic desktop glow synced to card theme + audio beat */}
      <motion.div
        animate={{
          backgroundColor: theme.halo,
          scale: beatPulse ? 1.07 : 1,
          opacity: beatPulse ? 0.3 : 0.21,
        }}
        transition={{ duration: 0.45 }}
        className="pointer-events-none absolute h-[580px] w-[580px] rounded-full blur-[150px]"
      />

      {/* Desktop Left Nav Arrow */}
      {!reelMode && (
      <button
        type="button"
        onClick={goPrev}
        disabled={cardIndex === 0}
        aria-label="Previous card"
        className="mr-5 hidden h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-white/8 text-white backdrop-blur-md transition hover:scale-105 hover:bg-white/16 disabled:opacity-25 md:flex"
      >
        <ChevronLeft className="h-6 w-6" />
      </button>
      )}

      {/* Main 9:16 Spotify Story Frame */}
      <div className="relative flex h-full w-full max-w-[430px] flex-col items-center justify-center sm:h-[min(92vh,800px)] sm:w-auto sm:aspect-[9/16]">
        <div
          ref={stageRef}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerLeave={handlePointerLeave}
          style={{ background: theme.bg }}
          className="relative h-full w-full overflow-hidden sm:rounded-[34px] sm:border sm:border-white/15 sm:shadow-[0_32px_90px_rgba(0,0,0,0.85)]"
        >
          {/* Audio-reactive Topographic Canvas */}
          <TopographicCanvas
            strokeColor={theme.topoPrimary}
            secondaryColor={theme.topoSecondary}
            paused={effectivePaused}
            getEnergy={() => wrappedAudio.getEnergy()}
            variant={theme.topoVariant}
            opacity={theme.topoOpacity}
          />

          {/* Halftone overlay on Mixtape paper cards */}
          {theme.halftone && (
            <div className="halftone-overlay pointer-events-none absolute inset-0 z-[2] opacity-40" />
          )}

          {/* Tactile Risograph Grain */}
          <div className="riso-grain" />

          {/* Top Segmented Story Progress Bars + Chrome */}
          <div className="absolute inset-x-0 top-0 z-30 px-3.5 pt-3">
            <div className="flex gap-1">
              {CARD_THEMES.map((c, idx) => {
                const width =
                  idx < cardIndex
                    ? '100%'
                    : idx === cardIndex
                      ? isSummary
                        ? '100%'
                        : `${progress}%`
                      : '0%';
                return (
                  <button
                    key={c.id}
                    type="button"
                    aria-label={`Jump to ${c.label}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      goToCard(idx);
                    }}
                    className={`h-[3px] flex-1 overflow-hidden rounded-full ${barTrack}`}
                  >
                    <div
                      className={`progress-fill h-full rounded-full ${barFill}`}
                      style={{ width }}
                    />
                  </button>
                );
              })}
            </div>

            {/* Control Row */}
            <div className={`mt-2.5 flex items-center justify-between gap-1 ${chromeText}`}>
              <div className="flex items-center gap-1 shrink-0">
                {TWV_BRAND && !reelMode && (
                  <button
                    type="button"
                    data-no-export="true"
                    aria-label="Back to guide"
                    title="Back to Think with V guide"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleReturnToLanding(false);
                    }}
                    className={`flex h-6 w-6 items-center justify-center rounded-full backdrop-blur-md transition md:hidden ${chromePill}`}
                  >
                    <ArrowLeft className="h-3.5 w-3.5" />
                  </button>
                )}
                <span className="font-mono-tabular text-[9.5px] sm:text-[10px] font-extrabold uppercase tracking-[0.08em] sm:tracking-[0.12em] opacity-85">
                  {String(cardIndex + 1).padStart(2, '0')}/{TOTAL_CARDS}
                </span>
                {isHolding && (
                  <span data-no-export="true" className="rounded bg-black/40 px-1.5 py-0.5 text-[9px] font-bold uppercase text-white">
                    Paused
                  </span>
                )}
              </div>

              {reelMode ? (
                <button
                  type="button"
                  data-no-export="true"
                  onClick={handleStartReel}
                  title="Exit Reel Mode (Esc)"
                  className="flex h-6 items-center gap-1 rounded-full bg-black/35 px-2 text-[9px] font-extrabold uppercase tracking-wider text-white/75 opacity-40 backdrop-blur-md transition hover:opacity-100"
                >
                  <X className="h-3 w-3" /> Reel
                </button>
              ) : (
              <div data-no-export="true" className="flex items-center gap-0.5 sm:gap-1">
                {/* Roast Mode Toggle */}
                <button
                  type="button"
                  title="Toggle Roast Edition"
                  onClick={(e) => {
                    e.stopPropagation();
                    setRoastMode((r) => !r);
                    wrappedAudio.playTap();
                  }}
                  className={`flex h-6 sm:h-7 items-center gap-0.5 sm:gap-1 rounded-full px-1.5 sm:px-2 text-[9px] sm:text-[9.5px] font-extrabold uppercase tracking-wider backdrop-blur-md transition ${
                    roastMode
                      ? 'bg-[#FF3B30] text-white shadow-[0_0_12px_rgba(255,59,48,0.5)]'
                      : chromePill
                  }`}
                >
                  <Flame className="h-3 w-3" /> Roast
                </button>

                {/* Upload / Make Your Own button */}
                <button
                  type="button"
                  title="Upload ChatGPT or Claude.ai export to generate your own Wrapped"
                  onClick={(e) => {
                    e.stopPropagation();
                    if (TWV_BRAND) {
                      handleReturnToLanding(true);
                    } else {
                      setImportOpen(true);
                    }
                  }}
                  className={`flex h-6 sm:h-7 items-center gap-0.5 sm:gap-1 rounded-full px-1.5 sm:px-2 text-[9px] sm:text-[9.5px] font-extrabold uppercase tracking-wider backdrop-blur-md transition ${
                    !hasCustomData
                      ? 'bg-[#D9FF00] text-black hover:brightness-105'
                      : chromePill
                  }`}
                >
                  <Upload className="h-3 w-3" /> {hasCustomData ? 'Import' : 'Yours'}
                </button>

                {/* Reel Auto-Play Mode */}
                <button
                  type="button"
                  title="Play clean 9:16 Reel auto-play"
                  aria-label="Play Reel auto-play"
                  onClick={handleStartReel}
                  className={`flex h-6 sm:h-7 items-center gap-1 rounded-full px-1.5 sm:px-2 text-[9px] sm:text-[9.5px] font-extrabold uppercase tracking-wider backdrop-blur-md transition ${chromePill}`}
                >
                  <Film className="h-3 w-3" /> <span className="hidden min-[410px]:inline">Reel</span>
                </button>

                {/* Personal vs Safe-to-Share global toggle (hidden on public safe-only builds) */}
                {!PUBLIC_SAFE_ONLY && (
                <button
                  type="button"
                  title="Toggle Personal / Safe-to-Share Mode (P)"
                  onClick={(e) => {
                    e.stopPropagation();
                    setMode((m) => (m === 'personal' ? 'safe' : 'personal'));
                    wrappedAudio.playTap();
                  }}
                  className={`flex h-6 sm:h-7 items-center gap-0.5 sm:gap-1 rounded-full px-1.5 sm:px-2 text-[9px] sm:text-[9.5px] font-extrabold uppercase tracking-wider backdrop-blur-md transition ${
                    mode === 'safe'
                      ? 'bg-[#1DB954] text-black'
                      : chromePill
                  }`}
                >
                  {mode === 'safe' ? (
                    <>
                      <ShieldCheck className="h-3 w-3" /> Safe
                    </>
                  ) : (
                    <>
                      <User className="h-3 w-3" /> Raw
                    </>
                  )}
                </button>
                )}

                {/* Pause / Play */}
                {!isSummary && (
                  <button
                    type="button"
                    aria-label={isPaused ? 'Resume story' : 'Pause story'}
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsPaused((p) => !p);
                    }}
                    className={`flex h-6 w-6 sm:h-7 sm:w-7 items-center justify-center rounded-full backdrop-blur-md transition ${chromePill}`}
                  >
                    {isPaused ? <Play className="h-3 w-3 sm:h-3.5 sm:w-3.5" /> : <Pause className="h-3 w-3 sm:h-3.5 sm:w-3.5" />}
                  </button>
                )}

                {/* Audio Mute / Unmute */}
                <button
                  type="button"
                  aria-label={muted || !audioStarted ? 'Unmute audio' : 'Mute audio'}
                  onClick={handleToggleAudio}
                  className={`flex h-6 w-6 sm:h-7 sm:w-7 items-center justify-center rounded-full backdrop-blur-md transition ${chromePill}`}
                >
                  {muted || !audioStarted ? (
                    <VolumeX className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                  ) : (
                    <Volume2 className="h-3 w-3 sm:h-3.5 sm:w-3.5" />
                  )}
                </button>
              </div>
              )}
            </div>
          </div>

          {/* Animated Card Stage */}
          <div className="relative z-20 h-full w-full">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={theme.id}
                custom={direction}
                variants={cardVariants}
                initial="enter"
                animate="center"
                exit="exit"
                className="h-full w-full"
              >
                {renderCard()}
              </motion.div>
            </AnimatePresence>
          </div>

          {/* Bottom Share / Receipts Chrome on Cards 1–16 (hidden in Reel Mode & PNG exports) */}
          {!isSummary && !reelMode && (
            <div data-no-export="true" className="absolute inset-x-0 bottom-3.5 z-30 flex items-center justify-between px-5">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  setReceiptsOpen(true);
                  wrappedAudio.playTap();
                }}
                className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10.5px] font-extrabold uppercase tracking-wider backdrop-blur-md transition ${chromePill}`}
              >
                <Receipt className="h-3.5 w-3.5" />
                Receipts
              </button>

              <button
                type="button"
                onClick={handleSaveCurrentCard}
                disabled={savingCard}
                className={`flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[10.5px] font-extrabold uppercase tracking-wider backdrop-blur-md transition ${chromePill}`}
              >
                <Share2 className="h-3.5 w-3.5" />
                {savingCard ? 'Preparing...' : 'Share Story'}
              </button>
            </div>
          )}

          {/* Receipts Slide-Up Drawer */}
          <ReceiptsDrawer
            open={receiptsOpen}
            onClose={() => setReceiptsOpen(false)}
            data={displayData}
            mode={mode}
          />
        </div>
      </div>

      {/* Zero-Code Drag-and-Drop Generator Modal */}
      <ImportModal
        open={importOpen}
        hasCustomData={hasCustomData}
        onClose={() => setImportOpen(false)}
        onTryDemo={(startRoast) => {
          if (typeof startRoast === 'boolean') setRoastMode(startRoast);
          setImportOpen(false);
        }}
        onLoaded={(loadedData, summary) => {
          setActiveData(loadedData);
          setRoastTraits(summary.roastTraits);
          setRoastCustomQuirk(summary.customQuirk);
          setRoastMode(summary.startInRoast);
          setHasCustomData(true);
          setImportOpen(false);
          setQuizAnswered(false);
          setCardIndex(0);
          setProgress(0);
          setIsPaused(false);
          wrappedAudio.start();
          wrappedAudio.setCardMood(0);
          setAudioStarted(true);
          setMuted(false);
        }}
      />

      {/* Desktop Right Nav Arrow + Quick Jump Stack */}
      {!reelMode && (
      <div className="ml-5 hidden flex-col items-center gap-4 md:flex">
        <button
          type="button"
          onClick={goNext}
          disabled={isSummary}
          aria-label="Next card"
          className="flex h-12 w-12 items-center justify-center rounded-full border border-white/15 bg-white/8 text-white backdrop-blur-md transition hover:scale-105 hover:bg-white/16 disabled:opacity-25"
        >
          <ChevronRight className="h-6 w-6" />
        </button>

        {isSummary && (
          <button
            type="button"
            onClick={() => {
              setQuizAnswered(false);
              goToCard(0);
            }}
            title="Replay from start"
            className="flex h-10 w-10 items-center justify-center rounded-full border border-white/15 bg-[#D9FF00] text-black transition hover:scale-105"
          >
            <RotateCcw className="h-4 w-4" />
          </button>
        )}
      </div>
      )}

      {/* Subtle Desktop Shortcut Bar */}
      {!reelMode && (
      <div className="pointer-events-none fixed bottom-2.5 left-1/2 hidden -translate-x-1/2 items-center gap-3 rounded-full border border-white/10 bg-black/65 px-4 py-1 font-mono-tabular text-[10px] font-semibold text-white/55 backdrop-blur-md [@media(min-height:840px)]:lg:flex">
        <span>← / → Navigate</span>
        <span>·</span>
        <span>Hold / Space Pause</span>
        {!PUBLIC_SAFE_ONLY && (
          <>
            <span>·</span>
            <span>P Personal / Safe</span>
          </>
        )}
        <span>·</span>
        <span>R Receipts</span>
        <span>·</span>
        <span>M Sound</span>
      </div>
      )}
    </div>
  );
}

export default App;
