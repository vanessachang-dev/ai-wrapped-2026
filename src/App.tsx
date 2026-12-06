import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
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
  Sparkles,
  Upload,
  User,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { isDemoData, wrappedData as initialWrappedData } from './data/loadWrappedData';
import { PrivacyMode, WrappedData, WrappedVibe } from './types/wrapped';
import { wrappedAudio } from './audio/wrappedAudio';
import { exportElementAsPng } from './utils/exportPng';
import { TopographicCanvas } from './components/TopographicCanvas';
import { ReceiptsDrawer } from './components/ReceiptsDrawer';
import { ImportModal } from './components/ImportModal';
import {
  Card01Intro,
  Card03Scale,
  Card04Streak,
} from './components/cards/ActOneCards';
import {
  Card05Quiz,
  Card07PlatformSprint,
  Card08TopProjects,
} from './components/cards/ActTwoCards';
import {
  Card09AgentArmy,
  Card10PeakHours,
} from './components/cards/ActThreeCards';
import { Card11HeatIndex } from './components/cards/DirectorCutCards';
import { Card10PowerFlex } from './components/cards/PowerFlexCard';
import {
  Card13ArchetypeBook,
  Card14Summary,
} from './components/cards/ActFourCards';

interface CardThemeConfig {
  id: string;
  label: string;
  bg: string;
  roastBg: string;
  halo: string;
  roastHalo: string;
  topoPrimary: string;
  topoSecondary: string;
  roastTopoPrimary: string;
  roastTopoSecondary: string;
  topoVariant: 'rings' | 'waves' | 'radial' | 'grid';
  topoOpacity: number;
  lightChrome: boolean;
  durationMs: number;
  halftone?: boolean;
}

/**
 * 12-Card Tight Cut (~38s Reel) — every slide is a high-impact hit,
 * with deep cuts (First Prompt, Top 5 Models, Wildest Day, Rubber Duck,
 * Frustration Triggers & 6 Categories) preserved inside the 3-tab Receipts drawer.
 */
const CARD_THEMES: CardThemeConfig[] = [
  {
    id: 'intro',
    label: 'Title',
    bg: 'radial-gradient(circle at 20% 15%, #163824 0%, #0C0C10 55%, #070709 100%)',
    roastBg: 'radial-gradient(circle at 22% 18%, #540D08 0%, #14080A 58%, #090506 100%)',
    halo: '#1DB954',
    roastHalo: '#FF3B00',
    topoPrimary: '#1DB954',
    topoSecondary: '#D9FF00',
    roastTopoPrimary: '#FF3B00',
    roastTopoSecondary: '#FFE600',
    topoVariant: 'rings',
    topoOpacity: 0.34,
    lightChrome: false,
    durationMs: 6500,
  },
  {
    id: 'scale',
    label: 'The Scale',
    bg: 'linear-gradient(155deg, #4B1CE6 0%, #7C22CE 52%, #E52C95 100%)',
    roastBg: 'linear-gradient(155deg, #B81D00 0%, #6E0A26 55%, #1A060E 100%)',
    halo: '#7C22CE',
    roastHalo: '#FF3B00',
    topoPrimary: '#D9FF00',
    topoSecondary: '#FFFFFF',
    roastTopoPrimary: '#FFE600',
    roastTopoSecondary: '#FF6B35',
    topoVariant: 'rings',
    topoOpacity: 0.24,
    lightChrome: false,
    durationMs: 7500,
  },
  {
    id: 'streak',
    label: 'Streak',
    bg: 'linear-gradient(165deg, #071D11 0%, #0E3F22 58%, #07160D 100%)',
    roastBg: 'linear-gradient(165deg, #240908 0%, #4A110C 55%, #140606 100%)',
    halo: '#1DB954',
    roastHalo: '#FF4632',
    topoPrimary: '#1DB954',
    topoSecondary: '#D9FF00',
    roastTopoPrimary: '#FF3B00',
    roastTopoSecondary: '#FFE600',
    topoVariant: 'grid',
    topoOpacity: 0.22,
    lightChrome: false,
    durationMs: 7500,
  },
  {
    id: 'quiz',
    label: 'Quiz',
    bg: 'linear-gradient(155deg, #E83A28 0%, #B71B5B 55%, #2B0B34 100%)',
    roastBg: 'linear-gradient(155deg, #E62E00 0%, #99002E 55%, #170512 100%)',
    halo: '#FF4632',
    roastHalo: '#FFE600',
    topoPrimary: '#FFE047',
    topoSecondary: '#FFFFFF',
    roastTopoPrimary: '#FFE600',
    roastTopoSecondary: '#FF3B00',
    topoVariant: 'waves',
    topoOpacity: 0.2,
    lightChrome: false,
    durationMs: 8500,
  },
  {
    id: 'platform-sprint',
    label: 'Platform Sprint',
    bg: 'linear-gradient(160deg, #0A163E 0%, #102563 55%, #070E29 100%)',
    roastBg: 'linear-gradient(160deg, #1E0B24 0%, #3E0B24 55%, #120612 100%)',
    halo: '#00E5A3',
    roastHalo: '#FF2E63',
    topoPrimary: '#00E5A3',
    topoSecondary: '#FF6B2C',
    roastTopoPrimary: '#FFE600',
    roastTopoSecondary: '#FF3B00',
    topoVariant: 'waves',
    topoOpacity: 0.24,
    lightChrome: false,
    durationMs: 8500,
  },
  {
    id: 'top-projects',
    label: 'Top Projects',
    bg: 'linear-gradient(160deg, #F7F1E5 0%, #EFE5D1 100%)',
    roastBg: 'linear-gradient(160deg, #F7E8D0 0%, #EED4B0 100%)',
    halo: '#F59B23',
    roastHalo: '#FF3B00',
    topoPrimary: '#121212',
    topoSecondary: '#FF4632',
    roastTopoPrimary: '#D92D20',
    roastTopoSecondary: '#121212',
    topoVariant: 'grid',
    topoOpacity: 0.11,
    lightChrome: true,
    durationMs: 7500,
    halftone: true,
  },
  {
    id: 'agent-army',
    label: 'Agent Army',
    bg: 'linear-gradient(155deg, #D4FA00 0%, #B8EE00 58%, #9DE000 100%)',
    roastBg: 'linear-gradient(155deg, #FFE600 0%, #FFC400 58%, #FF9900 100%)',
    halo: '#D4FA00',
    roastHalo: '#FFE600',
    topoPrimary: '#121212',
    topoSecondary: '#FF2E93',
    roastTopoPrimary: '#121212',
    roastTopoSecondary: '#D92D20',
    topoVariant: 'rings',
    topoOpacity: 0.16,
    lightChrome: true,
    durationMs: 7500,
    halftone: true,
  },
  {
    id: 'peak-hours',
    label: 'Peak Hours',
    bg: 'linear-gradient(165deg, #090E29 0%, #1D1A4B 52%, #592618 100%)',
    roastBg: 'linear-gradient(165deg, #140812 0%, #3A0E16 52%, #6E1A08 100%)',
    halo: '#FF8A2B',
    roastHalo: '#FF3B00',
    topoPrimary: '#FF8A2B',
    topoSecondary: '#7B61FF',
    roastTopoPrimary: '#FFE600',
    roastTopoSecondary: '#FF3B00',
    topoVariant: 'radial',
    topoOpacity: 0.28,
    lightChrome: false,
    durationMs: 7500,
  },
  {
    id: 'heat-index',
    label: 'Heat Index',
    bg: 'linear-gradient(155deg, #3B0812 0%, #240710 55%, #110509 100%)',
    roastBg: 'linear-gradient(155deg, #630808 0%, #2E050B 55%, #0E0406 100%)',
    halo: '#FF4632',
    roastHalo: '#FF2E00',
    topoPrimary: '#FF5A36',
    topoSecondary: '#FFE047',
    roastTopoPrimary: '#FFE600',
    roastTopoSecondary: '#FF3B00',
    topoVariant: 'waves',
    topoOpacity: 0.26,
    lightChrome: false,
    durationMs: 8500,
  },
  {
    id: 'power-flex',
    label: 'Evolution × Flex',
    bg: 'linear-gradient(155deg, #101A4B 0%, #26125C 55%, #0D1029 100%)',
    roastBg: 'linear-gradient(155deg, #2B0D26 0%, #4E0D1B 55%, #13070D 100%)',
    halo: '#00E5FF',
    roastHalo: '#FF3B00',
    topoPrimary: '#00E5FF',
    topoSecondary: '#D9FF00',
    roastTopoPrimary: '#FFE600',
    roastTopoSecondary: '#FF3B00',
    topoVariant: 'grid',
    topoOpacity: 0.22,
    lightChrome: false,
    durationMs: 8500,
  },
  {
    id: 'archetype-book',
    label: 'Archetype & Book',
    bg: 'radial-gradient(circle at 75% 20%, #37166B 0%, #150E29 55%, #0A0714 100%)',
    roastBg: 'radial-gradient(circle at 75% 20%, #6E1010 0%, #1F0911 55%, #0B0507 100%)',
    halo: '#A855F7',
    roastHalo: '#FF3B00',
    topoPrimary: '#D9FF00',
    topoSecondary: '#F037A5',
    roastTopoPrimary: '#FFE600',
    roastTopoSecondary: '#FF3B00',
    topoVariant: 'rings',
    topoOpacity: 0.28,
    lightChrome: false,
    durationMs: 8500,
  },
  {
    id: 'summary',
    label: 'Share Card',
    bg: 'linear-gradient(165deg, #101015 0%, #161822 100%)',
    roastBg: 'linear-gradient(165deg, #1A0A0A 0%, #0E0708 100%)',
    halo: '#1DB954',
    roastHalo: '#FF3B00',
    topoPrimary: '#1DB954',
    topoSecondary: '#D9FF00',
    roastTopoPrimary: '#FF3B00',
    roastTopoSecondary: '#FFE600',
    topoVariant: 'rings',
    topoOpacity: 0.18,
    lightChrome: false,
    durationMs: 999999,
  },
];

const TOTAL_CARDS = CARD_THEMES.length;
const ENV = (import.meta as unknown as { env?: Record<string, string> }).env ?? {};
const PUBLIC_SAFE_ONLY = ENV.VITE_PUBLIC_SAFE_ONLY === 'true';
const DISABLE_IMPORT_MODAL = ENV.VITE_DISABLE_IMPORT_MODAL === 'true';

function getInitialReelMode(): boolean {
  if (typeof window === 'undefined') return false;
  const params = new URLSearchParams(window.location.search);
  return params.get('reel') === '1' || params.get('reel') === 'true';
}

function getInitialVibe(): WrappedVibe {
  if (typeof window === 'undefined') return 'classic';
  const params = new URLSearchParams(window.location.search);
  const v = (params.get('vibe') || params.get('edition') || '').toLowerCase();
  return v === 'roast' || v === 'roasted' ? 'roast' : 'classic';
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
  const [importOpen, setImportOpen] = useState<boolean>(
    !DISABLE_IMPORT_MODAL && isDemoData && !getInitialReelMode()
  );
  const [vibe, setVibe] = useState<WrappedVibe>(getInitialVibe);
  const [cardIndex, setCardIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [progress, setProgress] = useState(0);
  const [isPaused, setIsPaused] = useState(false);
  const [isHolding, setIsHolding] = useState(false);
  const [quizAnswered, setQuizAnswered] = useState(false);
  const [reelMode, setReelMode] = useState<boolean>(getInitialReelMode);
  const [mode, setMode] = useState<PrivacyMode>(PUBLIC_SAFE_ONLY ? 'safe' : 'personal');
  const [receiptsOpen, setReceiptsOpen] = useState(false);
  const [audioStarted, setAudioStarted] = useState(false);
  const [muted, setMuted] = useState(false);
  const [beatPulse, setBeatPulse] = useState(false);
  const [savingCard, setSavingCard] = useState(false);

  const stageRef = useRef<HTMLDivElement | null>(null);
  const holdTimerRef = useRef<number | null>(null);
  const didHoldRef = useRef(false);

  const isRoast = vibe === 'roast';
  const theme = CARD_THEMES[cardIndex];
  const isSummary = cardIndex === TOTAL_CARDS - 1;
  const isQuizWaiting = cardIndex === 3 && !quizAnswered && !reelMode;
  const effectivePaused =
    isPaused || isHolding || receiptsOpen || importOpen || isQuizWaiting || isSummary;

  // Snappy ~38s Reel pacing across 12 cards
  const activeDurationMs = reelMode
    ? cardIndex === 3 || cardIndex === 4
      ? 3600
      : cardIndex === 10
        ? 3900
        : 2950
    : theme.durationMs;

  const ensureAudioStarted = useCallback(() => {
    if (!audioStarted) {
      wrappedAudio.start();
      wrappedAudio.setCardMood(cardIndex);
      setAudioStarted(true);
      setMuted(wrappedAudio.isMuted());
    }
  }, [audioStarted, cardIndex]);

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

  useEffect(() => {
    if (effectivePaused) return;
    const tickMs = 50;
    const step = (tickMs / activeDurationMs) * 100;
    const id = window.setInterval(() => {
      setProgress((prev) => (prev + step >= 100 ? 100 : prev + step));
    }, tickMs);
    return () => window.clearInterval(id);
  }, [effectivePaused, activeDurationMs]);

  useEffect(() => {
    if (progress >= 100 && !effectivePaused && cardIndex < TOTAL_CARDS - 1) {
      goNext();
    }
  }, [progress, effectivePaused, cardIndex, goNext]);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (importOpen) return;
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
      } else if (e.key.toLowerCase() === 'v') {
        setVibe((v) => (v === 'classic' ? 'roast' : 'classic'));
      } else if (e.key.toLowerCase() === 'r') {
        setReceiptsOpen((o) => !o);
      } else if (e.key === 'Escape') {
        setReceiptsOpen(false);
        setReelMode(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [goNext, goPrev, ensureAudioStarted, importOpen]);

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
    if (receiptsOpen || importOpen || isSummary) return;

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
        `${vibe}-card-${String(cardIndex + 1).padStart(2, '0')}-${theme.id}-${mode}`,
        {
          preferNativeShare: true,
          shareTitle: isRoast ? 'My 2026 AI Roasted' : 'My 2026 AI Wrapped',
        }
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
            data={activeData}
            mode={mode}
            vibe={vibe}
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
        return <Card03Scale data={activeData} mode={mode} vibe={vibe} />;
      case 2:
        return <Card04Streak data={activeData} mode={mode} vibe={vibe} />;
      case 3:
        return (
          <Card05Quiz
            data={activeData}
            mode={mode}
            vibe={vibe}
            reelMode={reelMode}
            onQuizAnswered={(correct) => {
              ensureAudioStarted();
              setQuizAnswered(true);
              wrappedAudio.playQuizReveal(correct);
            }}
          />
        );
      case 4:
        return (
          <Card07PlatformSprint
            data={activeData}
            mode={mode}
            vibe={vibe}
            paused={effectivePaused}
            reelMode={reelMode}
            onTapSfx={() => wrappedAudio.playTap()}
          />
        );
      case 5:
        return <Card08TopProjects data={activeData} mode={mode} vibe={vibe} />;
      case 6:
        return <Card09AgentArmy data={activeData} mode={mode} vibe={vibe} />;
      case 7:
        return <Card10PeakHours data={activeData} mode={mode} vibe={vibe} />;
      case 8:
        return <Card11HeatIndex data={activeData} mode={mode} vibe={vibe} />;
      case 9:
        return <Card10PowerFlex data={activeData} mode={mode} vibe={vibe} />;
      case 10:
        return (
          <Card13ArchetypeBook
            data={activeData}
            mode={mode}
            vibe={vibe}
            reelMode={reelMode}
            onTapSfx={() => wrappedAudio.playTap()}
          />
        );
      case 11:
        return (
          <Card14Summary
            data={activeData}
            mode={mode}
            vibe={vibe}
            publicSafeOnly={PUBLIC_SAFE_ONLY}
            reelMode={reelMode}
            onToggleMode={() => {
              if (!PUBLIC_SAFE_ONLY) {
                setMode((m) => (m === 'personal' ? 'safe' : 'personal'));
              }
            }}
            onToggleVibe={() => setVibe((v) => (v === 'classic' ? 'roast' : 'classic'))}
            onOpenReceipts={() => setReceiptsOpen(true)}
            onShutterSfx={() => wrappedAudio.playShutter()}
            onTapSfx={() => wrappedAudio.playTap()}
          />
        );
      default:
        return null;
    }
  };

  const chromeText = theme.lightChrome ? 'text-[#121212]' : 'text-white';
  const chromePill = theme.lightChrome
    ? 'bg-black/10 hover:bg-black/20 text-[#121212]'
    : 'bg-white/14 hover:bg-white/24 text-white';
  const barTrack = theme.lightChrome ? 'bg-black/20' : 'bg-white/25';
  const barFill = theme.lightChrome ? 'bg-[#121212]' : 'bg-white';

  return (
    <div className="relative flex h-full w-full items-center justify-center overflow-hidden bg-[#08080A] px-0 sm:px-6 sm:py-4">
      {/* Ambient dynamic desktop glow */}
      <motion.div
        animate={{
          backgroundColor: isRoast ? theme.roastHalo : theme.halo,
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
          style={{ background: isRoast ? theme.roastBg : theme.bg }}
          className="relative h-full w-full overflow-hidden sm:rounded-[34px] sm:border sm:border-white/15 sm:shadow-[0_32px_90px_rgba(0,0,0,0.85)]"
        >
          {/* Audio-reactive Topographic Canvas */}
          <TopographicCanvas
            strokeColor={isRoast ? theme.roastTopoPrimary : theme.topoPrimary}
            secondaryColor={isRoast ? theme.roastTopoSecondary : theme.topoSecondary}
            paused={effectivePaused}
            getEnergy={() => wrappedAudio.getEnergy()}
            variant={theme.topoVariant}
            opacity={theme.topoOpacity}
          />

          {theme.halftone && (
            <div className="halftone-overlay pointer-events-none absolute inset-0 z-[2] opacity-40" />
          )}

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
              <div className="flex items-center gap-1.5 min-w-0">
                <span className="font-mono-tabular text-[10px] font-extrabold uppercase tracking-[0.14em] opacity-85 truncate">
                  {isRoast ? 'AI ROASTED' : 'AI WRAPPED'} · {String(cardIndex + 1).padStart(2, '0')}/{TOTAL_CARDS}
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
                <div data-no-export="true" className="flex items-center gap-1 shrink-0">
                  {/* Classic <-> Roast Switcher */}
                  <button
                    type="button"
                    title="Switch Classic Wrapped / Roasted Edition (V)"
                    onClick={(e) => {
                      e.stopPropagation();
                      setVibe((v) => (v === 'classic' ? 'roast' : 'classic'));
                      wrappedAudio.playTap();
                    }}
                    className={`flex h-7 items-center gap-1 rounded-full px-2 text-[9.5px] font-extrabold uppercase tracking-wider backdrop-blur-md transition ${
                      isRoast
                        ? 'bg-[#FF3B00] text-white'
                        : chromePill
                    }`}
                  >
                    {isRoast ? (
                      <>
                        <Flame className="h-3 w-3" /> Roast
                      </>
                    ) : (
                      <>
                        <Sparkles className="h-3 w-3" /> Roast
                      </>
                    )}
                  </button>

                  {/* Upload / Make Yours (shown on generator builds) */}
                  {!DISABLE_IMPORT_MODAL && (
                    <button
                      type="button"
                      title="Upload ChatGPT or Claude.ai export"
                      onClick={(e) => {
                        e.stopPropagation();
                        setImportOpen(true);
                      }}
                      className={`flex h-7 items-center gap-1 rounded-full px-2 text-[9.5px] font-extrabold uppercase tracking-wider backdrop-blur-md transition ${
                        !hasCustomData
                          ? 'bg-[#D9FF00] text-black hover:brightness-105'
                          : chromePill
                      }`}
                    >
                      <Upload className="h-3 w-3" /> {hasCustomData ? 'Import' : 'Yours'}
                    </button>
                  )}

                  {/* Reel Auto-Play */}
                  <button
                    type="button"
                    title="Play clean ~38s vertical Reel auto-play"
                    onClick={handleStartReel}
                    className={`flex h-7 w-7 items-center justify-center rounded-full backdrop-blur-md transition ${chromePill}`}
                  >
                    <Film className="h-3.5 w-3.5" />
                  </button>

                  {/* Personal / Safe Toggle */}
                  {!PUBLIC_SAFE_ONLY && (
                    <button
                      type="button"
                      title="Toggle Personal / Safe-to-Share Mode (P)"
                      onClick={(e) => {
                        e.stopPropagation();
                        setMode((m) => (m === 'personal' ? 'safe' : 'personal'));
                        wrappedAudio.playTap();
                      }}
                      className={`flex h-7 w-7 items-center justify-center rounded-full backdrop-blur-md transition ${
                        mode === 'safe' ? 'bg-[#1DB954] text-black' : chromePill
                      }`}
                    >
                      {mode === 'safe' ? <ShieldCheck className="h-3.5 w-3.5" /> : <User className="h-3.5 w-3.5" />}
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
                      className={`flex h-7 w-7 items-center justify-center rounded-full backdrop-blur-md transition ${chromePill}`}
                    >
                      {isPaused ? <Play className="h-3.5 w-3.5" /> : <Pause className="h-3.5 w-3.5" />}
                    </button>
                  )}

                  {/* Audio Mute / Unmute */}
                  <button
                    type="button"
                    aria-label={muted || !audioStarted ? 'Unmute audio' : 'Mute audio'}
                    onClick={handleToggleAudio}
                    className={`flex h-7 w-7 items-center justify-center rounded-full backdrop-blur-md transition ${chromePill}`}
                  >
                    {muted || !audioStarted ? <VolumeX className="h-3.5 w-3.5" /> : <Volume2 className="h-3.5 w-3.5" />}
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Animated Card Stage */}
          <div className="relative z-20 h-full w-full">
            <AnimatePresence mode="wait" custom={direction}>
              <motion.div
                key={`${vibe}-${theme.id}`}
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

          {/* Bottom Share / Receipts Chrome on Cards 1–11 */}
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
            data={activeData}
            mode={mode}
          />
        </div>
      </div>

      {/* Zero-Code Drag-and-Drop Generator Modal */}
      {!DISABLE_IMPORT_MODAL && (
        <ImportModal
          open={importOpen}
          hasCustomData={hasCustomData}
          vibe={vibe}
          onChangeVibe={setVibe}
          onClose={() => setImportOpen(false)}
          onTryDemo={() => setImportOpen(false)}
          onLoaded={(loadedData) => {
            setActiveData(loadedData);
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
      )}

      {/* Desktop Right Nav Arrow */}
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
          <span>·</span>
          <span>V Classic / Roast</span>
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
