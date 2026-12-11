import type { WrappedData } from '../types/wrapped';

export type RoastTraitId =
  | 'adhd'
  | 'coffee'
  | 'overthinker'
  | 'night_owl'
  | 'perfectionist'
  | 'serial_starter';

export interface RoastTraitOption {
  id: RoastTraitId;
  label: string;
}

export const ROAST_TRAIT_OPTIONS: RoastTraitOption[] = [
  { id: 'adhd', label: 'ADHD brain' },
  { id: 'coffee', label: 'Coffee addict' },
  { id: 'overthinker', label: 'Overthinker' },
  { id: 'night_owl', label: 'Night owl' },
  { id: 'perfectionist', label: 'Perfectionist' },
  { id: 'serial_starter', label: 'Serial starter' },
];

export interface DynamicRoastOptions {
  traits?: RoastTraitId[];
  customQuirk?: string;
}

/**
 * Generates concise, data-grounded Anthony-Marentino-meets-pop-culture Roast copy
 * dynamically from ANY user's real WrappedData (ChatGPT, Claude.ai, Claude Code, Codex)
 * while weaving in any user-selected opt-in roast traits. Zero hardcoded personal stats.
 */
export function applyDynamicRoast(
  base: WrappedData,
  options: DynamicRoastOptions = {}
): WrappedData {
  const traits = new Set(options.traits ?? []);
  const customQuirk = (options.customQuirk ?? '').trim();

  const p1 = base.meta.platforms[0]?.name ?? 'Primary AI';
  const p2 = base.meta.platforms[1]?.name;
  const topModel = base.card06_topModels.models[0];
  const topModelName = topModel?.displayName ?? base.card14_summary.topModel;
  const topModelShare = topModel?.sharePct ?? 50;

  const totalPrompts = base.card03_scale.totalPrompts;
  const novels = base.card03_scale.novelsEquivalent;
  const streak = base.card04_streak.longestStreakDays;
  const heatLeader = base.card_heatIndex.platforms[0];
  const heatSecond = base.card_heatIndex.platforms[1];
  const q1Words = Math.round(base.card_promptEvolution.quarters[0]?.avgWords ?? 20);
  const q4Words = Math.round(
    base.card_promptEvolution.quarters[base.card_promptEvolution.quarters.length - 1]?.avgWords ?? 120
  );
  const topCmd = base.card_vibeCoderFlex.oneWordApprovals[0];
  const topCmdWord = topCmd?.word ?? 'yes';
  const topCmdCount = topCmd?.count ?? 0;
  const pivots = base.card11_quirks.pivotIndex.pivotCount;
  const projectsCount = base.card08_topProjects.projects.length;
  const wildest = base.card12_wildestDay;
  const peakHour = base.card10_peakHours.peakHourLabel;
  const lateNight = base.card10_peakHours.nightOwlPrompts;

  // Opt-in personalized trait lines
  const quirksHeadline = traits.has('adhd')
    ? `${pivots.toLocaleString()} “wait, actually” pivots. Babe, your ADHD is showing.`
    : traits.has('overthinker')
      ? `${pivots.toLocaleString()} mid-sentence plot twists. Overthinking as an Olympic sport.`
      : `${pivots.toLocaleString()} mid-sentence “wait, actually” pivots—and still shipped.`;

  const wildestSub = traits.has('coffee')
    ? `Someone had a fifth cup of coffee 👀 — ${wildest.sessions} sessions open, peaking at ${wildest.peakHourLabel}. Unwell, yet unstoppable.`
    : `Someone forgot to touch grass 👀 — ${wildest.sessions} sessions open, peaking at ${wildest.peakHourLabel}. Unwell, yet unstoppable.`;

  const peakSubtitle = traits.has('night_owl')
    ? `Cortisol peaking at ${peakHour}, ${lateNight.toLocaleString()} late-night prompts—have fun with your shot nervous system.`
    : `${base.card10_peakHours.busiestWeekday} ran ${base.card10_peakHours.busiestMultiplier}× hotter than ${base.card10_peakHours.quietestWeekday}. Even your chaos has a schedule.`;

  const projectsHeadline = traits.has('serial_starter')
    ? `${projectsCount} top obsessions and counting. Commitment issues? Never heard of her.`
    : traits.has('perfectionist')
      ? `${projectsCount} top obsessions—tweaked to death until every pixel obeyed.`
      : `${projectsCount} full-blown fixations. Zero chill.`;

  const isWebThreadsOverview =
    base.card08_topProjects.buildOverview?.rightBadge?.toLowerCase().includes('rabbit') ?? false;
  const roastedBuildOverview = base.card08_topProjects.buildOverview
    ? {
        ...base.card08_topProjects.buildOverview,
        totalLabel: isWebThreadsOverview
          ? 'THREADS & UNFINISHED SPIRALS'
          : 'THINGS STARTED (SOME SURVIVED)',
        subtitle: isWebThreadsOverview
          ? traits.has('serial_starter')
            ? 'Half recurring obsessions, half 1-day rabbit holes you swore would change your life.'
            : 'Recurring obsessions vs. intense 1-day rabbit holes you ghosted by sunrise.'
          : traits.has('serial_starter')
            ? 'Serial starter behavior in 4K. Shipped the hits, quietly buried the rest.'
            : 'Built a small tech company’s worth of experiments—and ran an active graveyard.',
      }
    : undefined;

  const dp = base.card_driverPassenger;
  const roastedDriverPassenger = dp
    ? {
        ...dp,
        eyebrow:
          dp.driverPct >= 65
            ? 'NIGHTMARE CLIENT ENERGY'
            : dp.driverPct < 50
              ? 'NAPPING IN THE BACKSEAT'
              : 'BACKSEAT CO-PILOT',
        headline:
          dp.driverPct >= 65
            ? `${dp.driverPct}% Driver. ${dp.passengerPct}% Passenger. ${dp.wtfWhyCount.toLocaleString()} “wtf / why?” checks.`
            : dp.driverPct < 50
              ? `${dp.passengerPct}% Passenger. Babe, you basically handed AI the aux cord and the wheel.`
              : `${dp.driverPct}% Driver, ${dp.passengerPct}% Passenger—and ${dp.wtfWhyCount.toLocaleString()} side-eyes.`,
        verdict:
          dp.driverPct >= 65
            ? `You pushed back ${dp.pushbackRatio}× more than you rubber-stamped—and asked “explain / compare” ${dp.thinkRatio}× more than “just pick.” Exhausting to work for? Probably. Kept your own brain? Undeniably.`
            : dp.driverPct < 50
              ? `You hit “yes / proceed” ${dp.deferCount.toLocaleString()} times vs. ${dp.pushbackCount.toLocaleString()} pushbacks. Smooth ride—maybe check the mirrors once in a while.`
              : `A ${dp.pushbackRatio}× pushback ratio and ${dp.medianTurns}-turn median sprint. You let AI drive the straights and grabbed the wheel on the turns.`,
      }
    : undefined;

  const heatHeadline =
    heatLeader && heatSecond
      ? `${heatLeader.exclCount.toLocaleString()} exclamation marks at ${heatLeader.platform}. ${heatSecond.exclCount.toLocaleString()} at ${heatSecond.platform}.`
      : `${heatLeader?.exclCount.toLocaleString() ?? 'Plenty of'} exclamation marks and ${heatLeader?.annoyedCount.toLocaleString() ?? 0} heated moments.`;

  const heatCallout =
    heatLeader && heatSecond
      ? `${heatLeader.platform} got the ${base.card_heatIndex.peakHeatHourLabel} table-flip while ${heatSecond.platform} got your customer-service voice. Side-eye.`
      : `${base.card_heatIndex.peakHeatHourLabel} table-flip energy—your AI definitely heard that.`;

  const bookSubtitle = customQuirk
    ? `A memoir of ${totalPrompts.toLocaleString()} prompts, "${customQuirk}," and zero chill.`
    : `A memoir of ${totalPrompts.toLocaleString()} prompts, ${novels} novels, and zero chill.`;

  return {
    ...base,
    meta: {
      ...base.meta,
      ownerName: {
        personal: `${base.meta.ownerName.personal} · Roast Cut`,
        safe: `${base.meta.ownerName.safe} · Roast Cut`,
      },
    },
    card01_intro: {
      ...base.card01_intro,
      eyebrow: `ROAST EDITION · ${base.meta.year}`,
      headline: 'We brought receipts.',
      subline: `${totalPrompts.toLocaleString()} prompts, ${base.card03_scale.totalTokensFormatted} tokens, and zero chill. Buckle up, diva—let’s review the tape.`,
    },
    card02_firstPrompt: {
      ...base.card02_firstPrompt,
      footnote: 'Bombastic side-eye, considering how the rest of the year went.',
    },
    card05_quiz: {
      ...base.card05_quiz,
      eyebrow: 'DELUSION CHECK',
      question: 'Be honest with yourself—which model carried your entire year?',
      winnerHeadline: `${topModelName}. By a landslide.`,
      winnerBody: `${topModelShare}% of your year. You didn’t “use” ${topModelName}, sweetie, you moved in together.`,
    },
    card06_topModels: {
      ...base.card06_topModels,
      eyebrow: 'YOUR ROSTER (SIDE-EYE)',
      headline: 'Models on speed dial like you’re casting a reality show.',
    },
    card07_platformSprint: {
      ...base.card07_platformSprint,
      eyebrow: 'THE PLOT TWIST',
      headline: p2
        ? `${p1} vs. ${p2}—loyalty was clearly optional this year.`
        : `Twelve straight months glued to ${p1}. Zero wandering eye.`,
    },
    card08_topProjects: {
      ...base.card08_topProjects,
      eyebrow: isWebThreadsOverview ? 'OBSESSIONS VS. RABBIT HOLES' : 'SHIPPED VS. GRAVEYARD',
      headline: projectsHeadline,
      ...(roastedBuildOverview ? { buildOverview: roastedBuildOverview } : {}),
    },
    card09_agentArmy: {
      ...base.card09_agentArmy,
      eyebrow: 'THE BOT ENTOURAGE',
      headline: `${base.card09_agentArmy.shellCommands.toLocaleString()} commands & ${base.card09_agentArmy.subagentsDispatched.toLocaleString()} subagents so you didn’t lift a finger.`,
    },
    card10_peakHours: {
      ...base.card10_peakHours,
      eyebrow: 'SHOT NERVOUS SYSTEM',
      listeningPlace: {
        ...base.card10_peakHours.listeningPlace,
        title: `${peakHour} Peak. ${lateNight.toLocaleString()} Late-Night Prompts.`,
        subtitle: peakSubtitle,
      },
    },
    card_heatIndex: {
      ...base.card_heatIndex,
      eyebrow: 'WHO CAUGHT THE SMOKE',
      headline: heatHeadline,
      exclSplitHeadline: heatCallout,
    },
    card_promptEvolution: {
      ...base.card_promptEvolution,
      eyebrow: 'YOUR PROMPTS · MONOLOGUE ERA',
      headline: `Prompts: Q1 was ${q1Words} words. Q4 was ${q4Words >= 140 ? 'one-woman Broadway shows' : `${q4Words}-word essays`}.`,
      learningHeadline:
        'Actually learning the craft instead of blindly copy-pasting. Respect.',
    },
    card_vibeCoderFlex: {
      ...base.card_vibeCoderFlex,
      eyebrow: 'QUEEN ENERGY',
      headline:
        topCmdCount > 0
          ? `${topCmdCount.toLocaleString()} “${topCmdWord}s.” Literally mothering an AI fleet.`
          : `${base.card_vibeCoderFlex.autonomyRatio}× leverage. Zero heavy lifting.`,
      autonomySubline: `It’s giving Queen Charlotte in a chat window—one line from you, ${base.card_vibeCoderFlex.autonomyRatio}× output back. Ate and left no crumbs. No notes.`,
    },
    ...(roastedDriverPassenger ? { card_driverPassenger: roastedDriverPassenger } : {}),
    card11_quirks: {
      ...base.card11_quirks,
      eyebrow: 'CAUGHT IN 4K',
      headline: quirksHeadline,
    },
    card12_wildestDay: {
      ...base.card12_wildestDay,
      eyebrow: 'EXHIBIT A',
      headline: {
        personal: `${wildest.totalPrompts.toLocaleString()} prompts in one ${wildest.dayOfWeek}. Did you even blink?`,
        safe: `${wildest.totalPrompts.toLocaleString()} prompts in one ${wildest.dayOfWeek}. Did you even blink?`,
      },
      subheadline: {
        personal: wildestSub,
        safe: wildestSub,
      },
    },
    card13_archetypeBook: {
      archetype: {
        eyebrow: 'THE OFFICIAL VERDICT',
        title: 'The AI Diva',
        badge: 'TOP 0.1% MENACE',
        description: `${totalPrompts.toLocaleString()} prompts, ${streak} straight days, and ${novels} novels’ worth of words—barking one-word approvals while your AI did the heavy lifting. Chaotic? Deeply. Fire? Undeniably.`,
        receipts: [
          `${streak} straight days (look at you, nerd)`,
          `${novels} novels written to machines`,
          `${base.card_vibeCoderFlex.autonomyRatio}× leverage · ${base.card_vibeCoderFlex.shipToScratchRatio}× ship bias`,
          ...(customQuirk ? [`Self-reported menace: ${customQuirk}`] : []),
        ].slice(0, 4),
      },
      book: {
        ...base.card13_archetypeBook.book,
        title: {
          personal: `“${topCmdWord.charAt(0).toUpperCase() + topCmdWord.slice(1)}.”: ${streak} Days of Bossing Around AI`,
          safe: `“${topCmdWord.charAt(0).toUpperCase() + topCmdWord.slice(1)}.”: ${streak} Days of Bossing Around AI`,
        },
        subtitle: {
          personal: bookSubtitle,
          safe: bookSubtitle,
        },
      },
    },
    card14_summary: {
      ...base.card14_summary,
      archetypeTitle: 'The AI Diva',
    },
  };
}
