export interface DualText {
  personal: string;
  safe: string;
}

export interface PlatformShare {
  name: string;
  color: string;
  prompts: number;
  sessions: number;
  tokens: number;
  sharePct: number;
}

export interface DailyActivity {
  date: string; // YYYY-MM-DD
  count: number;
  claude: number;
  codex: number;
}

export interface QuizOption {
  id: string;
  label: string;
  sublabel: string;
  isCorrect: boolean;
  statCallout: string;
  accentColor: string;
}

export interface TopModel {
  rank: number;
  name: string;
  displayName: string;
  platform: string;
  turns: number;
  tokens: number;
  tokensFormatted: string;
  sharePct: number;
  accentColor: string;
}

export interface SprintMonth {
  month: string; // YYYY-MM
  label: string; // Jan, Feb...
  claude: number;
  codex: number;
  total: number;
  winner: string;
  callout?: string;
}

export interface TopProject {
  rank: number;
  name: DualText;
  category: string;
  prompts: number;
  sessions: number;
  primaryPlatform: string;
  tagline: DualText;
  accentColor: string;
}

export interface BuildStatBucket {
  label: string;
  count: number;
  sublabel: string;
  accentColor: string;
}

export interface BuildOutcomeItem {
  name: DualText;
  status: 'live' | 'shipped' | 'evolved' | 'rip';
  statusLabel?: string;
  note: DualText;
}

export interface BuildOverview {
  totalCount: number;
  totalLabel: string;
  subtitle: string;
  leftBadge?: string;
  rightBadge?: string;
  leftReceiptTitle?: string;
  rightReceiptTitle?: string;
  footerLeft?: string;
  byTheNumbers: BuildStatBucket[];
  shipped: BuildOutcomeItem[];
  graveyard: BuildOutcomeItem[];
  subprojectHighlights: {
    group: string;
    items: DualText[];
  }[];
}

export interface DriverPassengerData {
  eyebrow: string;
  headline: string;
  driverPct: number;
  passengerPct: number;
  pushbackCount: number;
  deferCount: number;
  pushbackRatio: number;
  wtfWhyCount: number;
  askThinkCount: number;
  decideForMeCount: number;
  thinkRatio: number;
  medianTurns: number;
  avgTurns: number;
  maxTurns: number;
  quickHitPct: number;
  workingPct: number;
  deepPct: number;
  verdict: string;
}

export interface HourStat {
  hour: number; // 0-23
  label: string; // 12 AM, 1 AM...
  count: number;
  claude: number;
  codex: number;
}

export interface WeekdayStat {
  day: string;
  count: number;
}

export interface MonthlyReceipt {
  month: string;
  label: string;
  claudePrompts: number;
  codexPrompts: number;
  totalPrompts: number;
  topProject: DualText;
  topModel: string;
}

export interface HeatPlatformRank {
  rank: number;
  platform: string;
  annoyedCount: number;
  annoyedPct: number;
  praiseCount: number;
  praisePct: number;
  praiseToHeatRatio: number;
  capsCount: number;
  exclCount: number;
  accentColor: string;
}

export interface KeywordCount {
  word: string;
  safeWord?: string;
  count: number;
}

export interface QuarterEvolution {
  quarter: 'Q1' | 'Q2' | 'Q3' | 'Q4';
  label: string;
  avgWords: number;
  prompts: number;
  note: string;
}

export interface PromptCategoryStat {
  name: string;
  count: number;
  claude: number;
  codex: number;
  sharePct: number;
  group: 'taste' | 'plumbing' | 'build' | 'learn';
  accentColor: string;
}

export interface RubberDuckReceipt {
  rubberDuckSessions: number;
  rubberDuckPct: number;
  shipyardSessions: number;
  shipyardPct: number;
  claudeRubberDuck: number;
  claudeShipyard: number;
  codexRubberDuck: number;
  codexShipyard: number;
  tagline: string;
}

export interface WrappedData {
  meta: {
    year: number;
    generatedAt: string;
    dateRange: { start: string; end: string };
    ownerName: DualText;
    platforms: PlatformShare[];
    dataNotes: string[];
  };
  card01_intro: {
    year: number;
    eyebrow: string;
    headline: string;
    subline: string;
  };
  card02_firstPrompt: {
    date: string;
    displayDate: string;
    time: string;
    platform: string;
    project: DualText;
    theme: DualText;
    footnote: string;
  };
  card03_scale: {
    totalTokens: number;
    totalTokensFormatted: string;
    claudeTokensFormatted: string;
    codexTokensFormatted: string;
    totalPrompts: number;
    claudePrompts: number;
    codexPrompts: number;
    totalSessions: number;
    totalWords: number;
    novelsEquivalent: number;
    activeDays: number;
    estimatedHours: number;
    codexTurnHours: number;
  };
  card04_streak: {
    longestStreakDays: number;
    streakStart: string;
    streakEnd: string;
    isStillActive: boolean;
    activeDaysTotal: number;
    totalDaysElapsed: number;
    dailyActivity: DailyActivity[];
  };
  card05_quiz: {
    eyebrow: string;
    question: string;
    options: QuizOption[];
    winnerHeadline: string;
    winnerBody: string;
  };
  card06_topModels: {
    eyebrow: string;
    headline: string;
    models: TopModel[];
  };
  card07_platformSprint: {
    eyebrow: string;
    headline: string;
    plotTwistTitle: string;
    plotTwistSubtitle: string;
    months: SprintMonth[];
  };
  card08_topProjects: {
    eyebrow: string;
    headline: string;
    projects: TopProject[];
    buildOverview?: BuildOverview;
  };
  card09_agentArmy: {
    eyebrow: string;
    headline: string;
    shellCommands: number;
    fileEdits: number;
    mcpCalls: number;
    contextCompactions: number;
    customSkills: number;
    plansWritten: number;
    subagentsDispatched: number;
    claudeSubagents: number;
    codexSubagents: number;
    guardianChecks: number;
    webSearches: number;
    imagesGenerated: number;
    celebritySquad: { name: string; count: number }[];
  };
  card10_peakHours: {
    eyebrow: string;
    headline: string;
    hourlyPrompts: HourStat[];
    peakHour: number;
    peakHourLabel: string;
    peakHourCount: number;
    morningPeakLabel: string;
    secondWindLabel: string;
    nightOwlPrompts: number;
    weekdays: WeekdayStat[];
    busiestWeekday: string;
    quietestWeekday: string;
    busiestMultiplier: number;
    listeningPlace: {
      title: string;
      subtitle: string;
      vibeTag: string;
    };
  };
  card11_quirks: {
    eyebrow: string;
    headline: string;
    topOpener: {
      phrase: string;
      count: number;
      detail: string;
    };
    voiceDna: {
      cloudCodeCount: number;
      realtimeSessions: number;
      realtimeSegments: number;
      umUhCount: number;
      headline: string;
    };
    pivotIndex: {
      pivotCount: number;
      pivotPct: number;
      urgencyRatio: number;
      claudeUrgentPct: number;
      codexUrgentPct: number;
    };
    politeness: {
      politeCount: number;
      claudePolitePct: number;
      codexPolitePct: number;
      nicerTo: string;
    };
    longestPromptWords: number;
    avgPromptWords: number;
  };
  card12_wildestDay: {
    eyebrow: string;
    date: string;
    displayDate: string;
    dayOfWeek: string;
    totalPrompts: number;
    claudePrompts: number;
    codexPrompts: number;
    sessions: number;
    headline: DualText;
    subheadline: DualText;
    topProject: DualText;
    peakHourLabel: string;
  };
  card13_archetypeBook: {
    archetype: {
      eyebrow: string;
      title: string;
      badge: string;
      description: string;
      receipts: string[];
    };
    book: {
      title: DualText;
      subtitle: DualText;
      authorLine: DualText;
      spineTag: string;
      blurb: DualText;
      chapterTitles: {
        personal: string[];
        safe: string[];
      };
    };
  };
  card14_summary: {
    topPlatform: string;
    topModel: string;
    totalTokensFormatted: string;
    totalPromptsFormatted: string;
    totalWordsFormatted: string;
    streakLabel: string;
    archetypeTitle: string;
    peakHourLabel: string;
    topProjects: {
      personal: string[];
      safe: string[];
    };
    monthlyReceipts: MonthlyReceipt[];
  };
  card_heatIndex: {
    eyebrow: string;
    headline: string;
    winnerCallout: string;
    peakHeatHourLabel: string;
    peakHeatNote: string;
    exclSplitHeadline: string;
    platforms: HeatPlatformRank[];
    praiseQuotes: KeywordCount[];
    frustrationQuotes: KeywordCount[];
  };
  card_promptEvolution: {
    eyebrow: string;
    headline: string;
    growthMultiplier: number;
    voiceNote: string;
    quarters: QuarterEvolution[];
    tasteCount: number;
    plumbingCount: number;
    tasteSharePct: number;
    learningCount: number;
    learningHeadline: string;
  };
  card_vibeCoderFlex: {
    eyebrow: string;
    headline: string;
    autonomyRatio: number;
    totalActions: number;
    totalPrompts: number;
    autonomySubline: string;
    shipCount: number;
    scratchCount: number;
    shipToScratchRatio: number;
    oneWordApprovals: { word: string; count: number }[];
  };
  card_driverPassenger?: DriverPassengerData;
  extraReceipts: {
    rubberDuckVsShipyard: RubberDuckReceipt;
    frustrationTriggers: KeywordCount[];
    praiseKeywords: KeywordCount[];
    promptCategories: PromptCategoryStat[];
  };
}

export type PrivacyMode = 'personal' | 'safe';

export type ShareColorwayId = 'spotify-neon' | 'mixtape-amber' | 'electric-violet' | 'risograph-noir';
