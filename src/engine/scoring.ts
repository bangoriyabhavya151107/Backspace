import {
  getAllBankLines,
  getAllContentItems,
  type StandardCategorySlug,
} from '../data/content';
import type {
  BadgeDefinition,
  BadgeProgress,
  CharacterCounts,
  DeveloperTitle,
  EngagementStats,
  KeyStatsMap,
  KeystrokeEvent,
  LevelInfo,
  PerSecondSample,
  RankedKeyStat,
  TestResult,
} from './types';

export const DAILY_CHALLENGE_BONUS_XP = 75;
export const QUIZ_XP_PER_CORRECT = 15;
export const MASTERY_ACCURACY_THRESHOLD = 95;

export const BADGE_DEFINITIONS: BadgeDefinition[] = [
  // Consistency & Volume
  {
    id: 'first-test',
    name: 'First Test',
    requirement: 'Complete your first practice test.',
    glyph: '01',
    category: 'consistency',
    tier: 'bronze',
    target: 1,
    unit: 'tests',
  },
  {
    id: '10-tests',
    name: '10 Tests',
    requirement: 'Complete 10 practice tests.',
    glyph: '10',
    category: 'consistency',
    tier: 'bronze',
    target: 10,
    unit: 'tests',
  },
  {
    id: '100-tests',
    name: '100 Tests',
    requirement: 'Complete 100 practice tests.',
    glyph: '100',
    category: 'consistency',
    tier: 'gold',
    target: 100,
    unit: 'tests',
  },
  {
    id: '7-day-streak',
    name: '7-Day Streak',
    requirement: 'Practice 7 consecutive days (30s+ test per day).',
    glyph: '7d',
    category: 'consistency',
    tier: 'silver',
    target: 7,
    unit: 'days',
  },
  {
    id: '30-day-streak',
    name: '30-Day Streak',
    requirement: 'Practice 30 consecutive days (30s+ test per day).',
    glyph: '30d',
    category: 'consistency',
    tier: 'gold',
    target: 30,
    unit: 'days',
  },
  {
    id: 'marathoner',
    name: 'Marathoner',
    requirement: 'Complete a full 300-second test.',
    glyph: '300s',
    category: 'consistency',
    tier: 'silver',
    target: 1,
  },
  {
    id: 'night-owl',
    name: 'Night Owl',
    requirement: 'Complete a test between 00:00 and 04:00 local time.',
    glyph: '02:00',
    category: 'consistency',
    tier: 'bronze',
    target: 1,
  },

  // Speed & Accuracy
  {
    id: '50-wpm',
    name: '50 WPM',
    requirement: 'Reach 50+ WPM with at least 95% accuracy.',
    glyph: '50w',
    category: 'speed',
    tier: 'bronze',
    target: 50,
    unit: 'WPM',
  },
  {
    id: '80-wpm',
    name: '80 WPM',
    requirement: 'Reach 80+ WPM with at least 95% accuracy.',
    glyph: '80w',
    category: 'speed',
    tier: 'silver',
    target: 80,
    unit: 'WPM',
  },
  {
    id: '100-wpm',
    name: 'Century Typist',
    requirement: 'Reach 100+ WPM with at least 95% accuracy.',
    glyph: '100w',
    category: 'speed',
    tier: 'gold',
    target: 100,
    unit: 'WPM',
  },
  {
    id: 'flawless',
    name: 'Flawless',
    requirement: 'Finish a test of 30s or longer with 100% accuracy.',
    glyph: '100%',
    category: 'speed',
    tier: 'gold',
    target: 1,
  },
  {
    id: 'combo-50',
    name: 'Clean Flow',
    requirement: 'Hit 50 consecutive correct keystrokes in one test.',
    glyph: '50x',
    category: 'speed',
    tier: 'bronze',
    target: 50,
    unit: 'streak',
  },
  {
    id: 'combo-100',
    name: 'Zero Backspace',
    requirement: 'Hit 100 consecutive correct keystrokes in one test.',
    glyph: '100x',
    category: 'speed',
    tier: 'silver',
    target: 100,
    unit: 'streak',
  },

  // Domain Mastery
  {
    id: 'git-specialist',
    name: 'Git Specialist',
    requirement: 'Complete 5 Git tests or reach 60+ WPM with 95%+ accuracy in Git.',
    glyph: 'git',
    category: 'domain',
    tier: 'silver',
    target: 5,
    unit: 'tests',
  },
  {
    id: 'shell-tamer',
    name: 'Shell Tamer',
    requirement: 'Complete 5 Terminal tests or reach 55+ WPM with 95%+ accuracy.',
    glyph: '$sh',
    category: 'domain',
    tier: 'silver',
    target: 5,
    unit: 'tests',
  },
  {
    id: 'docker-captain',
    name: 'Docker Captain',
    requirement: 'Complete 5 Docker tests or reach 55+ WPM with 95%+ accuracy.',
    glyph: 'dkr',
    category: 'domain',
    tier: 'silver',
    target: 5,
    unit: 'tests',
  },
  {
    id: 'sql-architect',
    name: 'SQL Architect',
    requirement: 'Complete 5 SQL tests or reach 50+ WPM with 95%+ accuracy.',
    glyph: 'SQL',
    category: 'domain',
    tier: 'silver',
    target: 5,
    unit: 'tests',
  },
  {
    id: 'code-smith',
    name: 'Code Smith',
    requirement: 'Complete 5 Code tests or reach 55+ WPM with 95%+ accuracy.',
    glyph: '{ }',
    category: 'domain',
    tier: 'silver',
    target: 5,
    unit: 'tests',
  },
  {
    id: 'prompt-engineer',
    name: 'Prompt Engineer',
    requirement: 'Complete 5 AI Prompts tests or reach 60+ WPM with 95%+ accuracy.',
    glyph: '>AI',
    category: 'domain',
    tier: 'silver',
    target: 5,
    unit: 'tests',
  },
  {
    id: 'symbol-slayer',
    name: 'Symbol Slayer',
    requirement: 'Score 40+ WPM with 95%+ accuracy in Symbols mode.',
    glyph: '{!=}',
    category: 'domain',
    tier: 'gold',
    target: 40,
    unit: 'WPM',
  },
  {
    id: 'polyglot',
    name: 'Full-Stack Polyglot',
    requirement: 'Complete at least one test across all 7 developer categories.',
    glyph: '7/7',
    category: 'domain',
    tier: 'gold',
    target: 7,
    unit: 'tracks',
  },

  // Learning & Recall
  {
    id: 'first-lesson',
    name: 'Quick Learner',
    requirement: 'Master your first command at 95%+ accuracy.',
    glyph: 'L+1',
    category: 'learning',
    tier: 'bronze',
    target: 1,
    unit: 'items',
  },
  {
    id: 'librarian',
    name: 'Command Collector',
    requirement: 'Master 25 unique commands, queries, or patterns.',
    glyph: '25+',
    category: 'learning',
    tier: 'silver',
    target: 25,
    unit: 'items',
  },
  {
    id: 'master-scholar',
    name: 'Systems Scholar',
    requirement: 'Master 75 unique commands across Beginner to Advanced.',
    glyph: '75+',
    category: 'learning',
    tier: 'gold',
    target: 75,
    unit: 'items',
  },
  {
    id: 'quiz-ace',
    name: 'Quiz Ace',
    requirement: 'Score 100% on a Recall Quiz in Learn Hub or after a test.',
    glyph: 'Q★',
    category: 'learning',
    tier: 'silver',
    target: 1,
  },
  {
    id: 'daily-finisher',
    name: 'Mission Complete',
    requirement: 'Complete your first Daily Mission challenge.',
    glyph: 'DM',
    category: 'learning',
    tier: 'bronze',
    target: 1,
  },
];

export const LADDER_TIERS: Array<{
  title: DeveloperTitle;
  levels: string;
  targetWpm: number;
  targetAccuracy: number;
  badgeLabel: string;
  description: string;
}> = [
  {
    title: 'Intern',
    levels: 'Levels 1–2',
    targetWpm: 30,
    targetAccuracy: 90,
    badgeLabel: 'L1',
    description: 'Finding home row on brackets, flags, and pipes.',
  },
  {
    title: 'Junior',
    levels: 'Levels 3–4',
    targetWpm: 45,
    targetAccuracy: 93,
    badgeLabel: 'L3',
    description: 'Clean git workflows and standard shell flags without looking down.',
  },
  {
    title: 'Mid',
    levels: 'Levels 5–7',
    targetWpm: 60,
    targetAccuracy: 95,
    badgeLabel: 'L5',
    description: 'Smooth arrow functions, SQL joins, and chained CLI commands.',
  },
  {
    title: 'Senior',
    levels: 'Levels 8–11',
    targetWpm: 75,
    targetAccuracy: 96,
    badgeLabel: 'L8',
    description: 'High-density symbol chains, rebases, and regex without hesitation.',
  },
  {
    title: 'Staff',
    levels: 'Levels 12–17',
    targetWpm: 90,
    targetAccuracy: 97,
    badgeLabel: 'L12',
    description: 'Effortless command-line fluency across every stack and tool.',
  },
  {
    title: 'Principal',
    levels: 'Level 18+',
    targetWpm: 105,
    targetAccuracy: 98,
    badgeLabel: 'L18',
    description: 'Zero wasted keystrokes. You hit Backspace almost never.',
  },
];

export function calculateBackspaceScore(netWpm: number, accuracy: number): number {
  const accRatio = Math.max(0, Math.min(1, accuracy / 100));
  return Math.round(netWpm * accRatio * accRatio);
}

export function calculateComboBonusXp(maxCombo: number): number {
  if (maxCombo >= 100) return 25;
  if (maxCombo >= 50) return 10;
  if (maxCombo >= 25) return 5;
  return 0;
}

export function calculateConsistency(samples: PerSecondSample[]): number {
  if (samples.length < 2) return 100;
  const values = samples.map((s) => s.netWpm);
  const mean = values.reduce((acc, v) => acc + v, 0) / values.length;
  if (mean <= 0) return 0;
  const variance =
    values.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / values.length;
  const stdDev = Math.sqrt(variance);
  const cv = (stdDev / mean) * 100;
  return Math.round(Math.max(0, Math.min(100, 100 - cv)));
}

export function computeCharacterCounts(
  targetLines: string[],
  typedLines: string[],
  activeLineIndex: number
): CharacterCounts {
  let correct = 0;
  let incorrect = 0;
  let extra = 0;
  let missed = 0;

  for (let i = 0; i <= activeLineIndex && i < targetLines.length; i++) {
    const target = targetLines[i];
    const typed = typedLines[i] ?? '';
    const isCommitted = i < activeLineIndex;

    const minLen = Math.min(target.length, typed.length);
    for (let c = 0; c < minLen; c++) {
      if (typed[c] === target[c]) {
        correct++;
      } else {
        incorrect++;
      }
    }

    if (typed.length > target.length) {
      extra += typed.length - target.length;
    }

    if (isCommitted) {
      if (typed.length < target.length) {
        missed += target.length - typed.length;
      }
      // Pressing Enter to commit a completed line counts as 1 correct character
      if (typed.length >= target.length) {
        correct += 1;
      }
    }
  }

  return { correct, incorrect, extra, missed };
}

export function calculateLiveMetrics(
  targetLines: string[],
  typedLines: string[],
  activeLineIndex: number,
  keystrokes: KeystrokeEvent[],
  elapsedMs: number
): {
  netWpm: number;
  rawWpm: number;
  accuracy: number;
  correctChars: number;
  errors: number;
} {
  const minutes = Math.max(elapsedMs / 60000, 1 / 600); // guard against divide-by-zero in first 100ms
  const counts = computeCharacterCounts(targetLines, typedLines, activeLineIndex);
  const totalKeystrokes = keystrokes.length;
  const correctKeystrokes = keystrokes.filter((k) => k.correct).length;
  const errorKeystrokes = totalKeystrokes - correctKeystrokes;

  if (totalKeystrokes === 0 || elapsedMs <= 0) {
    return {
      netWpm: 0,
      rawWpm: 0,
      accuracy: 100,
      correctChars: 0,
      errors: 0,
    };
  }

  const netWpm = Math.round(counts.correct / 5 / minutes);
  const rawWpm = Math.round(totalKeystrokes / 5 / minutes);
  const accuracy = Math.round((correctKeystrokes / totalKeystrokes) * 100);

  return {
    netWpm: Math.max(0, netWpm),
    rawWpm: Math.max(0, rawWpm),
    accuracy: Math.max(0, Math.min(100, accuracy)),
    correctChars: counts.correct,
    errors: errorKeystrokes,
  };
}

export function getTitleForLevel(level: number): DeveloperTitle {
  if (level <= 2) return 'Intern';
  if (level <= 4) return 'Junior';
  if (level <= 7) return 'Mid';
  if (level <= 11) return 'Senior';
  if (level <= 17) return 'Staff';
  return 'Principal';
}

export function getLevelInfo(xp: number): LevelInfo {
  const safeXp = Math.max(0, Math.floor(xp));
  // Level = floor(sqrt(XP / 50)) + 1
  const level = Math.floor(Math.sqrt(safeXp / 50)) + 1;
  const title = getTitleForLevel(level);
  const currentLevelMinXp = Math.pow(level - 1, 2) * 50;
  const nextLevelMinXp = Math.pow(level, 2) * 50;
  const span = Math.max(1, nextLevelMinXp - currentLevelMinXp);
  const progressPercent = Math.min(
    100,
    Math.max(0, Math.round(((safeXp - currentLevelMinXp) / span) * 100))
  );

  return {
    level,
    title,
    xp: safeXp,
    currentLevelMinXp,
    nextLevelMinXp,
    progressPercent,
  };
}

export function calculateXpForTest(backspaceScore: number, maxCombo = 0): number {
  return Math.round(backspaceScore / 2) + 10 + calculateComboBonusXp(maxCombo);
}

export function formatLocalDateIso(timestamp: number): string {
  const d = new Date(timestamp);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function computeStreaks(
  streakDates: string[],
  todayIso: string = formatLocalDateIso(Date.now())
): { currentStreak: number; longestStreak: number } {
  if (streakDates.length === 0) {
    return { currentStreak: 0, longestStreak: 0 };
  }

  const uniqueSorted = Array.from(new Set(streakDates)).sort();

  const toDayNumber = (iso: string): number => {
    const [y, m, d] = iso.split('-').map(Number);
    return Math.floor(Date.UTC(y, m - 1, d) / 86400000);
  };

  const dayNums = uniqueSorted.map(toDayNumber);
  let longest = 1;
  let currentRun = 1;

  for (let i = 1; i < dayNums.length; i++) {
    if (dayNums[i] === dayNums[i - 1] + 1) {
      currentRun++;
      if (currentRun > longest) longest = currentRun;
    } else if (dayNums[i] !== dayNums[i - 1]) {
      currentRun = 1;
    }
  }

  const todayNum = toDayNumber(todayIso);
  const lastDayNum = dayNums[dayNums.length - 1];

  // Streak is active if the user practiced today or yesterday
  if (todayNum - lastDayNum > 1) {
    return { currentStreak: 0, longestStreak: longest };
  }

  let activeStreak = 1;
  for (let i = dayNums.length - 1; i > 0; i--) {
    if (dayNums[i] === dayNums[i - 1] + 1) {
      activeStreak++;
    } else {
      break;
    }
  }

  return { currentStreak: activeStreak, longestStreak: Math.max(longest, activeStreak) };
}

export function rankSlowKeys(
  keyStats: KeyStatsMap,
  minSamples = 8,
  limit = 10
): RankedKeyStat[] {
  const list: RankedKeyStat[] = [];
  for (const [key, entry] of Object.entries(keyStats)) {
    if (key === '\n' || key === ' ') continue;
    if (entry.count >= minSamples) {
      const avgLatencyMs = Math.round(entry.totalLatencyMs / entry.count);
      const errorRate = Math.round((entry.errors / entry.count) * 100);
      list.push({
        key,
        count: entry.count,
        avgLatencyMs,
        errorRate,
        errors: entry.errors,
      });
    }
  }
  return list.sort((a, b) => b.avgLatencyMs - a.avgLatencyMs).slice(0, limit);
}

export function rankErrorKeys(
  keyStats: KeyStatsMap,
  minSamples = 8,
  limit = 10
): RankedKeyStat[] {
  const list: RankedKeyStat[] = [];
  for (const [key, entry] of Object.entries(keyStats)) {
    if (key === '\n' || key === ' ') continue;
    if (entry.count >= minSamples && entry.errors > 0) {
      const avgLatencyMs = Math.round(entry.totalLatencyMs / entry.count);
      const errorRate = Math.round((entry.errors / entry.count) * 100);
      list.push({
        key,
        count: entry.count,
        avgLatencyMs,
        errorRate,
        errors: entry.errors,
      });
    }
  }
  return list
    .sort((a, b) => b.errorRate - a.errorRate || b.errors - a.errors)
    .slice(0, limit);
}

export function buildAdaptiveLines(
  keyStats: KeyStatsMap,
  focusKeys?: string[]
): string[] {
  const allLines = getAllBankLines();
  const entries = Object.entries(keyStats).filter(
    ([k, v]) => k !== '\n' && k !== ' ' && v.count >= 3
  );

  let maxLat = 1;
  let maxErrRate = 0.01;
  const charWeights: Record<string, number> = {};

  for (const [, v] of entries) {
    const avgLat = v.totalLatencyMs / v.count;
    const errRate = v.errors / v.count;
    if (avgLat > maxLat) maxLat = avgLat;
    if (errRate > maxErrRate) maxErrRate = errRate;
  }

  for (const [k, v] of entries) {
    const normSlow = (v.totalLatencyMs / v.count) / maxLat;
    const normErr = (v.errors / v.count) / maxErrRate;
    charWeights[k] = normSlow + normErr * 1.25;
  }

  if (focusKeys && focusKeys.length > 0) {
    for (const fk of focusKeys) {
      charWeights[fk] = (charWeights[fk] ?? 1) + 3.5;
    }
  }

  const scored = allLines.map((line) => {
    let score = 0;
    for (const ch of line) {
      score += charWeights[ch] ?? 0.05;
    }
    return { line, score: score / Math.max(10, line.length) };
  });

  scored.sort((a, b) => b.score - a.score);

  const topCount = Math.max(8, Math.floor(scored.length * 0.35));
  const highScoring = scored.slice(0, topCount).map((s) => s.line);
  const generalPool = scored.slice(topCount).map((s) => s.line);

  // Mix 80% high-scoring lines + 20% general lines so practice is not repetitive
  const mixed: string[] = [];
  const shuffledHigh = shuffleArray(highScoring);
  const shuffledGen = shuffleArray(generalPool);

  let genIdx = 0;
  for (let i = 0; i < shuffledHigh.length; i++) {
    mixed.push(shuffledHigh[i]);
    if ((i + 1) % 4 === 0 && genIdx < shuffledGen.length) {
      mixed.push(shuffledGen[genIdx++]);
    }
  }

  return mixed.length > 0 ? mixed : shuffleArray(allLines);
}

export function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    const tmp = copy[i];
    copy[i] = copy[j];
    copy[j] = tmp;
  }
  return copy;
}

const STANDARD_CATEGORIES: StandardCategorySlug[] = [
  'git',
  'terminal',
  'docker',
  'sql',
  'code',
  'prompts',
  'symbols',
];

export function evaluateBadges(
  latestResult: TestResult | null,
  allResultsCount: number,
  currentStreak: number,
  longestStreak: number,
  existingBadges: string[],
  engagement?: Partial<EngagementStats>
): string[] {
  const unlocked = new Set(existingBadges);
  const newlyUnlocked: string[] = [];

  const grant = (id: string) => {
    if (!unlocked.has(id)) {
      unlocked.add(id);
      newlyUnlocked.push(id);
    }
  };

  if (allResultsCount >= 1) grant('first-test');
  if (allResultsCount >= 10) grant('10-tests');
  if (allResultsCount >= 100) grant('100-tests');

  const maxStreak = Math.max(currentStreak, longestStreak);
  if (maxStreak >= 7) grant('7-day-streak');
  if (maxStreak >= 30) grant('30-day-streak');

  if (latestResult) {
    if (latestResult.netWpm >= 50 && latestResult.accuracy >= 95) {
      grant('50-wpm');
    }
    if (latestResult.netWpm >= 80 && latestResult.accuracy >= 95) {
      grant('80-wpm');
    }
    if (latestResult.netWpm >= 100 && latestResult.accuracy >= 95) {
      grant('100-wpm');
    }
    if (latestResult.accuracy === 100 && latestResult.elapsedSeconds >= 30) {
      grant('flawless');
    }
    if ((latestResult.maxCombo ?? 0) >= 50) {
      grant('combo-50');
    }
    if ((latestResult.maxCombo ?? 0) >= 100) {
      grant('combo-100');
    }
    if (
      latestResult.category === 'symbols' &&
      latestResult.netWpm >= 40 &&
      latestResult.accuracy >= 95
    ) {
      grant('symbol-slayer');
    }
    if (latestResult.duration === 300 && latestResult.elapsedSeconds >= 295) {
      grant('marathoner');
    }

    const localHour = new Date(latestResult.timestamp).getHours();
    if (localHour >= 0 && localHour < 4) {
      grant('night-owl');
    }

    if (latestResult.dailyChallengeCompleted) {
      grant('daily-finisher');
    }
  }

  // Engagement-driven badges (domain mastery, combos, learning, quizzes)
  if (engagement) {
    const tbc = engagement.testsByCategory ?? {};
    const cbw = engagement.categoryBestWpm ?? {};
    const masteredCount = engagement.masteredItemIds?.length ?? 0;

    if ((engagement.bestCombo ?? 0) >= 50) grant('combo-50');
    if ((engagement.bestCombo ?? 0) >= 100) grant('combo-100');

    if ((tbc.git ?? 0) >= 5 || (cbw.git ?? 0) >= 60) grant('git-specialist');
    if ((tbc.terminal ?? 0) >= 5 || (cbw.terminal ?? 0) >= 55) grant('shell-tamer');
    if ((tbc.docker ?? 0) >= 5 || (cbw.docker ?? 0) >= 55) grant('docker-captain');
    if ((tbc.sql ?? 0) >= 5 || (cbw.sql ?? 0) >= 50) grant('sql-architect');
    if ((tbc.code ?? 0) >= 5 || (cbw.code ?? 0) >= 55) grant('code-smith');
    if ((tbc.prompts ?? 0) >= 5 || (cbw.prompts ?? 0) >= 60) grant('prompt-engineer');

    const completedCategories = STANDARD_CATEGORIES.filter((c) => (tbc[c] ?? 0) >= 1).length;
    if (completedCategories >= 7) grant('polyglot');

    if (masteredCount >= 1) grant('first-lesson');
    if (masteredCount >= 25) grant('librarian');
    if (masteredCount >= 75) grant('master-scholar');

    if ((engagement.quizStats?.perfectQuizzes ?? 0) >= 1) grant('quiz-ace');
    if ((engagement.dailyChallengeDates?.length ?? 0) >= 1) grant('daily-finisher');
  }

  return newlyUnlocked;
}

export function computeBadgeProgress(
  earnedIds: string[],
  stats: EngagementStats
): BadgeProgress[] {
  const earnedSet = new Set(earnedIds);
  const maxStreak = Math.max(stats.currentStreak, stats.longestStreak);
  const masteredCount = stats.masteredItemIds.length;
  const completedDomains = STANDARD_CATEGORIES.filter(
    (c) => (stats.testsByCategory[c] ?? 0) >= 1
  ).length;

  return BADGE_DEFINITIONS.map((badge) => {
    const unlocked = earnedSet.has(badge.id);
    let current = unlocked ? badge.target : 0;

    if (!unlocked) {
      switch (badge.id) {
        case 'first-test':
        case '10-tests':
        case '100-tests':
          current = stats.totalTests;
          break;
        case '7-day-streak':
        case '30-day-streak':
          current = maxStreak;
          break;
        case '50-wpm':
        case '80-wpm':
        case '100-wpm':
          current = stats.bestWpm;
          break;
        case 'combo-50':
        case 'combo-100':
          current = stats.bestCombo;
          break;
        case 'git-specialist':
          current = stats.testsByCategory.git ?? 0;
          break;
        case 'shell-tamer':
          current = stats.testsByCategory.terminal ?? 0;
          break;
        case 'docker-captain':
          current = stats.testsByCategory.docker ?? 0;
          break;
        case 'sql-architect':
          current = stats.testsByCategory.sql ?? 0;
          break;
        case 'code-smith':
          current = stats.testsByCategory.code ?? 0;
          break;
        case 'prompt-engineer':
          current = stats.testsByCategory.prompts ?? 0;
          break;
        case 'symbol-slayer':
          current = stats.categoryBestWpm.symbols ?? 0;
          break;
        case 'polyglot':
          current = completedDomains;
          break;
        case 'first-lesson':
        case 'librarian':
        case 'master-scholar':
          current = masteredCount;
          break;
        case 'quiz-ace':
          current = stats.quizStats.perfectQuizzes;
          break;
        case 'daily-finisher':
          current = stats.dailyChallengeDates.length;
          break;
        default:
          current = 0;
      }
    }

    const clamped = Math.min(badge.target, Math.max(0, current));
    const percent = unlocked
      ? 100
      : Math.min(99, Math.round((clamped / Math.max(1, badge.target)) * 100));

    return {
      badge,
      current: clamped,
      target: badge.target,
      percent,
      unlocked,
    };
  });
}

export interface CategoryMasterySummary {
  category: StandardCategorySlug;
  total: number;
  mastered: number;
  percent: number;
}

export function computeMasterySummary(masteredIds: string[]): {
  totalItems: number;
  totalMastered: number;
  overallPercent: number;
  byCategory: CategoryMasterySummary[];
} {
  const allItems = getAllContentItems();
  const masteredSet = new Set(masteredIds);

  const byCategory: CategoryMasterySummary[] = STANDARD_CATEGORIES.map((category) => {
    const items = allItems.filter((i) => i.category === category);
    const mastered = items.filter((i) => masteredSet.has(i.id)).length;
    return {
      category,
      total: items.length,
      mastered,
      percent: items.length > 0 ? Math.round((mastered / items.length) * 100) : 0,
    };
  });

  const totalItems = allItems.length;
  const totalMastered = allItems.filter((i) => masteredSet.has(i.id)).length;

  return {
    totalItems,
    totalMastered,
    overallPercent: totalItems > 0 ? Math.round((totalMastered / totalItems) * 100) : 0,
    byCategory,
  };
}
