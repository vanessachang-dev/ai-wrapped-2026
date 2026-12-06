import { PrivacyMode, WrappedData } from '../types/wrapped';

export interface RoastDeck {
  card01: {
    eyebrow: string;
    words: [string, string, string];
    subline: string;
  };
  card02_scale: {
    eyebrow: string;
    kicker: string;
    novelsPunchline: string;
    footer: string;
  };
  card03_streak: {
    eyebrow: string;
    subline: string;
    footer: string;
  };
  card04_quiz: {
    eyebrow: string;
    question: string;
    correctBanner: string;
    wrongBanner: string;
    winnerBody: string;
  };
  card05_sprint: {
    eyebrow: string;
    headline: string;
    twistTitle: string;
    twistBody: string;
  };
  card06_projects: {
    eyebrow: string;
    headline: string;
    footer: string;
  };
  card07_agentArmy: {
    eyebrow: string;
    headline: string;
    squadTitle: string;
    footer: string;
  };
  card08_peakHours: {
    eyebrow: string;
    title: string;
    subtitle: string;
    vibeTag: string;
  };
  card09_heat: {
    eyebrow: string;
    headline: string;
    exclPunchline: string;
    footer: string;
  };
  card10_powerFlex: {
    eyebrow: string;
    headline: string;
    bossSubtitle: string;
    voiceJab: string;
  };
  card11_archetypeBook: {
    archetypeEyebrow: string;
    archetypeBadge: string;
    archetypeTitle: string;
    archetypeDesc: string;
    receipts: string[];
    bookTitle: string;
    bookSubtitle: string;
    bookBlurb: string;
    chapters: string[];
  };
  card12_summary: {
    headerTitle: string;
    badgeLabel: string;
    archetypeTitle: string;
    footerTag: string;
  };
}

/**
 * Dynamic Comedy Roast Engine: generates savage, data-backed roasts for ANY user's WrappedData.
 * - `personal`: full unhinged comedian energy (raw, ruthless, hilarious)
 * - `safe`: sharp, witty PG-13 snark (safe for Instagram, TikTok, LinkedIn)
 */
export function buildRoastDeck(data: WrappedData, mode: PrivacyMode): RoastDeck {
  const savage = mode === 'personal';
  const p1 = data.meta.platforms[0]?.name ?? 'Primary AI';
  const p2 = data.meta.platforms[1]?.name;
  const s = data.card03_scale;
  const st = data.card04_streak;
  const army = data.card09_agentArmy;
  const peak = data.card10_peakHours;
  const heat = data.card_heatIndex;
  const evo = data.card_promptEvolution;
  const flex = data.card_vibeCoderFlex;
  const quirks = data.card11_quirks;
  const rd = data.extraReceipts.rubberDuckVsShipyard;
  const topModel = data.card06_topModels.models[0]?.displayName ?? data.card14_summary.topModel;
  const topHeatPlat = heat.platforms[0];
  const secondHeatPlat = heat.platforms[1];
  const topCmd = flex.oneWordApprovals[0] ?? { word: 'yes', count: 50 };
  const secondCmd = flex.oneWordApprovals[1] ?? { word: 'proceed', count: 30 };
  const topSquad = army.celebritySquad.slice(0, 2).map((a) => a.name).join(' and ');
  const cloudCount = quirks.voiceDna.cloudCodeCount;
  const owner = mode === 'safe' ? data.meta.ownerName.safe : data.meta.ownerName.personal;

  const hasTwo = Boolean(p2 && secondHeatPlat);
  const exclRatio =
    topHeatPlat && secondHeatPlat && secondHeatPlat.exclCount > 0
      ? Math.round(topHeatPlat.exclCount / secondHeatPlat.exclCount)
      : topHeatPlat?.exclCount ?? 0;

  return {
    card01: {
      eyebrow: savage ? 'CAUTION · RECEIPTS EXPOSED' : 'ROAST EDITION · 2026',
      words: [String(data.meta.year), 'AI', 'ROASTED'],
      subline: savage
        ? `${s.totalPrompts.toLocaleString()} prompts, ${s.totalTokensFormatted} tokens, and zero chill. Sit down—your chat history is testifying.`
        : `${s.totalPrompts.toLocaleString()} prompts, ${s.totalTokensFormatted} tokens, and way too much confidence. Let’s look at the receipts.`,
    },
    card02_scale: {
      eyebrow: savage ? 'WHO HURT YOUR GPU' : 'THE DAMAGE REPORT',
      kicker: 'Compute You Personally Set On Fire',
      novelsPunchline: savage
        ? `That’s ${s.novelsEquivalent} novels typed to a robot instead of texting your friends back.`
        : `That’s ${s.novelsEquivalent} full novels written to an AI. Your unread texts are still waiting.`,
      footer: savage
        ? `${s.totalSessions.toLocaleString()} sessions · Your laptop fan deserves hazard pay`
        : `${s.totalSessions.toLocaleString()} sessions · An entire data center knows your name`,
    },
    card03_streak: {
      eyebrow: savage ? 'TOUCH GRASS ALERT' : 'ZERO DAYS OFF',
      subline: savage
        ? `${st.longestStreakDays} straight days (${st.streakStart} → ${st.streakEnd}). Not even a weekend could pry that terminal out of your hands.`
        : `${st.longestStreakDays} consecutive days (${st.streakStart} → ${st.streakEnd}). Rest? Never heard of it.`,
      footer:
        rd.rubberDuckSessions > 50
          ? savage
            ? `Plus ${rd.rubberDuckSessions.toLocaleString()} “Rubber Duck” sessions with zero files edited. Expensive therapist much?`
            : `Includes ${rd.rubberDuckSessions.toLocaleString()} zero-edit thinking sessions. Basically an on-call sounding board.`
          : 'Consistency or mild dependency? We’ll let the jury decide.',
    },
    card04_quiz: {
      eyebrow: savage ? 'DON’T LIE TO YOURSELF' : 'BE HONEST QUIZ',
      question: savage
        ? 'Which model actually carried your entire personality this year?'
        : 'Which AI model quietly did 90% of the heavy lifting for you?',
      correctBanner: savage ? 'AT LEAST YOU’RE SELF-AWARE' : 'CALLED IT · ZERO SURPRISE',
      wrongBanner: savage ? 'DELUSIONAL · CHECK THE RECEIPTS' : 'DENIAL IS A RIVER',
      winnerBody: savage
        ? `${topModel} didn’t just help you—it basically co-signed your lease this year.`
        : `${topModel} carried your workflow on its back all year without asking for equity.`,
    },
    card05_sprint: {
      eyebrow: savage ? 'LOYALTY? NEVER HEARD OF HER' : 'THE SITUATIONSHIP ARC',
      headline: hasTwo
        ? savage
          ? `You played ${p1} and ${p2} against each other all year like a toxic situationship.`
          : `You bounced between ${p1} and ${p2} all year whenever one annoyed you.`
        : savage
          ? `Pure ${p1} codependency for 12 straight months.`
          : `Twelve uninterrupted months of ${p1} hyperfixation.`,
      twistTitle: hasTwo ? 'THE PLOT TWIST BETRAYAL' : 'PEAK HYPERFIXATION',
      twistBody: hasTwo
        ? savage
          ? `The second ${p2} looked shiny, you packed your bags and left ${p1} on read.`
          : `Mid-year loyalty shift: when ${p2} surged, you didn’t even look back.`
        : `Every month you swore you’d slow down, and then opened 40 more tabs.`,
    },
    card06_projects: {
      eyebrow: savage ? 'CHRONIC SIDE-QUEST SYNDROME' : 'YOUR OBSESSIONS',
      headline: savage
        ? 'Top 5 obsessions you swore would “only take a weekend.”'
        : 'The 5 projects that consumed your entire calendar.',
      footer: savage
        ? 'Be honest: how many of these have a finished README?'
        : 'Git worktrees collapsed so it looks slightly less chaotic',
    },
    card07_agentArmy: {
      eyebrow: savage ? 'DIGITAL SWEATSHOP REPORT' : 'DELEGATION OVERLORD',
      headline:
        army.subagentsDispatched > 50
          ? savage
            ? `You didn’t write code—you bossed around ${army.subagentsDispatched.toLocaleString()} subagents and ${army.shellCommands.toLocaleString()} shell commands.`
            : `${army.shellCommands.toLocaleString()} shell commands & ${army.subagentsDispatched.toLocaleString()} subagents doing your dirty work.`
          : savage
            ? `${army.shellCommands.toLocaleString()} commands run because you refused to click a button manually.`
            : `${army.shellCommands.toLocaleString()} automated actions—zero interest in doing things the hard way.`,
      squadTitle: topSquad
        ? savage
          ? `Unpaid Interns Led By ${topSquad}`
          : `Most Overworked Subagents: ${topSquad}`
        : 'Most Overworked Subagents',
      footer: savage
        ? `${army.contextCompactions} context compactions survived (your prompts literally gave AI amnesia)`
        : `${army.contextCompactions} context compactions survived · ${army.customSkills} custom skills`,
    },
    card08_peakHours: {
      eyebrow: savage ? 'CIRCADIAN RHYTHM IN SHAMBLES' : 'SLEEP SCHEDULE AUDIT',
      title: savage ? 'Go. To. Sleep.' : 'Your Sleep Schedule Lost',
      subtitle: savage
        ? `${peak.nightOwlPrompts.toLocaleString()} prompts fired between 10 PM and 3 AM. Nothing good happens in a terminal past midnight.`
        : `${peak.nightOwlPrompts.toLocaleString()} late-night prompts between 10 PM and 3 AM—plus a ${peak.peakHourLabel} rush.`,
      vibeTag: savage ? `${peak.busiestWeekday}s = unhinged` : `${peak.busiestWeekday}s ran ${peak.busiestMultiplier}× hotter`,
    },
    card09_heat: {
      eyebrow: savage ? 'EMOTIONAL PUNCHING BAG AWARD' : 'WHO TOOK THE HEAT',
      headline:
        topHeatPlat && secondHeatPlat
          ? savage
            ? `${topHeatPlat.platform} took the beatings (${topHeatPlat.annoyedPct}%) while ${secondHeatPlat.platform} got your polite voice.`
            : `${topHeatPlat.platform} caught ${topHeatPlat.annoyedPct}% heat—clearly your stress-ball platform.`
          : savage
            ? `You lost your cool ${topHeatPlat?.annoyedCount ?? 0} times—mostly at ${heat.peakHeatHourLabel}.`
            : `${topHeatPlat?.annoyedCount ?? 0} heated moments, peaking right at ${heat.peakHeatHourLabel}.`,
      exclPunchline:
        hasTwo && exclRatio >= 3
          ? savage
            ? `${topHeatPlat.exclCount.toLocaleString()} exclamation marks at ${topHeatPlat.platform} vs. ${secondHeatPlat!.exclCount} at ${secondHeatPlat!.platform}. We see who you yell at.`
            : `${topHeatPlat.exclCount.toLocaleString()} “!” at ${topHeatPlat.platform} vs. just ${secondHeatPlat!.exclCount} at ${secondHeatPlat!.platform}.`
          : heat.exclSplitHeadline,
      footer: savage
        ? 'Uncensored rage receipts preserved inside the Receipts drawer'
        : 'Full trigger breakdown tucked neatly inside Receipts',
    },
    card10_powerFlex: {
      eyebrow: savage ? 'MONARCH BEHAVIOR DETECTED' : 'PROMPTING ROAST',
      headline: savage
        ? `Grew ${evo.growthMultiplier}× wordier—then started typing “${topCmd.word.toUpperCase()}” like a Victorian monarch.`
        : `From short notes to ${evo.growthMultiplier}× longer briefs—and ${flex.autonomyRatio}× hands-off leverage.`,
      bossSubtitle: savage
        ? `“${topCmd.word.toUpperCase()}” (${topCmd.count}×) & “${secondCmd.word.toUpperCase()}” (${secondCmd.count}×). Zero typing, pure royal decree.`
        : `Top royal decrees: “${topCmd.word.toUpperCase()}” (${topCmd.count}×) & “${secondCmd.word.toUpperCase()}” (${secondCmd.count}×).`,
      voiceJab:
        cloudCount >= 5
          ? savage
            ? `Still dictated “Cloud Code” ${cloudCount} times. At this point it’s a lifestyle brand.`
            : `Dictated “Cloud Code” ${cloudCount} times—voice-to-text refuses to learn.`
          : savage
            ? `${flex.autonomyRatio}× leverage: you wave your hands, the robots sprint.`
            : `${flex.autonomyRatio}× leverage · ${evo.tasteSharePct}% taste & ideas vs. code plumbing.`,
    },
    card11_archetypeBook: {
      archetypeEyebrow: savage ? 'CLINICAL DIAGNOSIS' : 'YOUR ROAST ARCHETYPE',
      archetypeBadge: savage ? 'CERTIFIED MENACE · TOP 0.1%' : 'CERTIFIED POWER BUILDER',
      archetypeTitle: savage ? 'The 11 PM Prompt Monarch' : 'The Unhinged Orchestrator',
      archetypeDesc: savage
        ? `You treated ${s.totalTokensFormatted} tokens like free breadsticks, yelled at ${topHeatPlat?.platform ?? p1} at ${heat.peakHeatHourLabel}, and approved ${topCmd.count} decrees with one word.`
        : `You burned ${s.totalTokensFormatted} tokens, kept a ${st.longestStreakDays}-day streak alive out of pure stubbornness, and let AI do ${flex.autonomyRatio}× the work.`,
      receipts: [
        `${st.longestStreakDays} days without touching grass`,
        cloudCount >= 5
          ? `Called it “Cloud Code” ${cloudCount} times`
          : `${flex.autonomyRatio}× hands-off AI leverage`,
        `${rd.rubberDuckSessions.toLocaleString()} zero-edit Rubber Duck chats`,
      ],
      bookTitle: savage
        ? cloudCount >= 5
          ? `“Proceed.” (And Other Things I Yelled at Cloud Code at ${heat.peakHeatHourLabel})`
          : `“${topCmd.word.charAt(0).toUpperCase() + topCmd.word.slice(1)}.” — Confessions of a ${heat.peakHeatHourLabel} Menace`
        : `“Okay, So…”: ${st.longestStreakDays} Days of Bossing Around Robots`,
      bookSubtitle: savage
        ? `A true story of ${s.totalPrompts.toLocaleString()} prompts, ${topHeatPlat?.annoyedCount ?? 0} meltdowns, and ${s.novelsEquivalent} accidental novels`
        : `${s.totalPrompts.toLocaleString()} prompts, ${flex.autonomyRatio}× leverage, and zero chill`,
      bookBlurb: savage
        ? `Follow ${owner} through ${s.activeDays} active days of late-night pivots, ${flex.scratchCount} “scratch that” rollbacks, and an emotionally complicated relationship with ${topModel}.`
        : `An unfiltered field report of ${owner}’s ${data.meta.year}: ${s.totalTokensFormatted} tokens, ${evo.tasteSharePct}% taste-driven prompts, and a ${st.longestStreakDays}-day streak that refused to quit.`,
      chapters: savage
        ? [
            `Ch. 1: “Just a Quick Question” (${s.novelsEquivalent} Novels Later)`,
            `Ch. 2: ${topCmd.count} Ways to Type “${topCmd.word.toUpperCase()}”`,
            `Ch. 3: ${heat.peakHeatHourLabel} Meltdowns & ${topHeatPlat?.exclCount.toLocaleString() ?? 0} Exclamation Marks`,
            `Ch. 4: Outsourcing Everything to ${topSquad || 'the Bots'}`,
          ]
        : [
            `Ch. 1: From ${Math.round(evo.quarters[0]?.avgWords ?? 24)} Words to Full Manifestos`,
            `Ch. 2: The ${st.longestStreakDays}-Day Unbroken Spiral`,
            `Ch. 3: ${topHeatPlat?.platform ?? p1} Takes the Heat`,
            `Ch. 4: ${flex.autonomyRatio}× Leverage & Still Shipping`,
          ],
    },
    card12_summary: {
      headerTitle: `${data.meta.year} AI ROASTED`,
      badgeLabel: savage ? 'ROASTED' : 'SNARK CUT',
      archetypeTitle: savage ? 'The 11 PM Prompt Monarch' : 'The Unhinged Orchestrator',
      footerTag: savage ? 'NO ROBOTS WERE HARMED (BARELY)' : 'ROASTED WITH RECEIPTS',
    },
  };
}
