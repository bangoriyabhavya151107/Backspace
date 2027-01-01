import { getDailyChallenge } from '../data/content';
import {
  DAILY_CHALLENGE_BONUS_XP,
  QUIZ_XP_PER_CORRECT,
  computeStreaks,
  evaluateBadges,
  formatLocalDateIso,
  getLevelInfo,
} from './scoring';
import type {
  BigramStatsMap,
  KeyStatsMap,
  PersonalBestEntry,
  QuizStats,
  TestResult,
  UserSettings,
} from './types';

export const STORAGE_NAMESPACE = 'backspace:v1:';
export const SCHEMA_VERSION = 2;
export const MAX_SAVED_RESULTS = 500;

interface VersionedEnvelope<T> {
  schemaVersion: number;
  data: T;
}

// In-memory fallback store if localStorage is blocked or throws
const memoryStore = new Map<string, string>();

export const DEFAULT_SETTINGS: UserSettings = {
  theme: 'light',
  fontSize: 28,
  lineSpacing: 'normal',
  caretStyle: 'block',
  keyboardOverlay: false,
  learnPanelEnabled: true,
  soundEnabled: false,
  soundVolume: 60,
  stopOnError: false,
  reduceMotion: false,
  lastCategory: 'git',
  lastDuration: 60,
  lastLevel: 'medium',
  lastLanguage: 'js',
};

export const DEFAULT_QUIZ_STATS: QuizStats = {
  totalQuizzes: 0,
  totalQuestions: 0,
  totalCorrect: 0,
  perfectQuizzes: 0,
};

function readKey<T>(key: string, fallback: T): T {
  const fullKey = `${STORAGE_NAMESPACE}${key}`;
  try {
    const raw =
      typeof window !== 'undefined' && window.localStorage
        ? window.localStorage.getItem(fullKey)
        : memoryStore.get(fullKey) ?? null;
    if (!raw) return fallback;
    const parsed = JSON.parse(raw) as VersionedEnvelope<T> | T;
    if (
      parsed &&
      typeof parsed === 'object' &&
      'schemaVersion' in parsed &&
      'data' in parsed
    ) {
      return (parsed as VersionedEnvelope<T>).data;
    }
    return parsed as T;
  } catch {
    const mem = memoryStore.get(fullKey);
    if (mem) {
      try {
        return (JSON.parse(mem) as VersionedEnvelope<T>).data;
      } catch {
        return fallback;
      }
    }
    return fallback;
  }
}

function writeKey<T>(key: string, data: T): void {
  const fullKey = `${STORAGE_NAMESPACE}${key}`;
  const payload = JSON.stringify({
    schemaVersion: SCHEMA_VERSION,
    data,
  } satisfies VersionedEnvelope<T>);

  memoryStore.set(fullKey, payload);
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(fullKey, payload);
    }
  } catch {
    // Fallback already stored in memoryStore
  }
}

export function getSettings(): UserSettings {
  const saved = readKey<Partial<UserSettings>>('settings', {});
  return { ...DEFAULT_SETTINGS, ...saved };
}

export function saveSettings(partial: Partial<UserSettings>): UserSettings {
  const updated = { ...getSettings(), ...partial };
  writeKey('settings', updated);
  return updated;
}

export function getResults(): TestResult[] {
  return readKey<TestResult[]>('results', []);
}

export function getKeyStats(): KeyStatsMap {
  return readKey<KeyStatsMap>('keyStats', {});
}

export function getBigramStats(): BigramStatsMap {
  return readKey<BigramStatsMap>('bigramStats', {});
}

export function getStreakDates(): string[] {
  return readKey<string[]>('streakDates', []);
}

export function getXp(): number {
  return readKey<number>('xp', 0);
}

export function getBadges(): string[] {
  return readKey<string[]>('badges', []);
}

export function getPersonalBests(): Record<string, PersonalBestEntry> {
  return readKey<Record<string, PersonalBestEntry>>('personalBests', {});
}

export function getMasteredItems(): string[] {
  return readKey<string[]>('masteredItems', []);
}

export function getBookmarkedItems(): string[] {
  return readKey<string[]>('bookmarkedItems', []);
}

export function getQuizStats(): QuizStats {
  const saved = readKey<Partial<QuizStats>>('quizStats', {});
  return { ...DEFAULT_QUIZ_STATS, ...saved };
}

export function getDailyChallengeDates(): string[] {
  return readKey<string[]>('dailyChallengeDates', []);
}

export function getBestCombo(): number {
  return readKey<number>('bestCombo', 0);
}

export function getTestsByCategory(): Record<string, number> {
  return readKey<Record<string, number>>('testsByCategory', {});
}

export function getCategoryBestWpm(): Record<string, number> {
  return readKey<Record<string, number>>('categoryBestWpm', {});
}

export function getNotifyEmail(): string {
  return readKey<string>('notifyEmail', '');
}

export function saveNotifyEmail(email: string): void {
  writeKey('notifyEmail', email);
}

export function toggleBookmarkItem(itemId: string): string[] {
  const current = getBookmarkedItems();
  const next = current.includes(itemId)
    ? current.filter((id) => id !== itemId)
    : [...current, itemId];
  writeKey('bookmarkedItems', next);
  return next;
}

export function recordQuizCompletion(
  correctCount: number,
  totalCount: number
): {
  quizStats: QuizStats;
  xpEarned: number;
  newlyUnlockedBadges: string[];
  leveledUpTo: { level: number; title: string } | null;
} {
  const current = getQuizStats();
  const isPerfect = totalCount > 0 && correctCount === totalCount;
  const updated: QuizStats = {
    totalQuizzes: current.totalQuizzes + 1,
    totalQuestions: current.totalQuestions + totalCount,
    totalCorrect: current.totalCorrect + correctCount,
    perfectQuizzes: current.perfectQuizzes + (isPerfect ? 1 : 0),
  };
  writeKey('quizStats', updated);

  const xpEarned = Math.max(0, correctCount * QUIZ_XP_PER_CORRECT);
  const oldXp = getXp();
  const oldLevel = getLevelInfo(oldXp);
  const newXp = oldXp + xpEarned;
  const newLevel = getLevelInfo(newXp);
  writeKey('xp', newXp);

  const leveledUpTo =
    newLevel.level > oldLevel.level
      ? { level: newLevel.level, title: newLevel.title }
      : null;

  const existingBadges = getBadges();
  const results = getResults();
  const { currentStreak, longestStreak } = computeStreaks(getStreakDates());

  const newlyUnlockedBadges = evaluateBadges(
    null,
    results.length,
    currentStreak,
    longestStreak,
    existingBadges,
    {
      bestCombo: getBestCombo(),
      masteredItemIds: getMasteredItems(),
      dailyChallengeDates: getDailyChallengeDates(),
      testsByCategory: getTestsByCategory(),
      categoryBestWpm: getCategoryBestWpm(),
      quizStats: updated,
    }
  );

  if (newlyUnlockedBadges.length > 0) {
    writeKey('badges', Array.from(new Set([...existingBadges, ...newlyUnlockedBadges])));
  }

  return { quizStats: updated, xpEarned, newlyUnlockedBadges, leveledUpTo };
}

export function saveCompletedTest(
  result: TestResult,
  bigramDeltas: BigramStatsMap = {}
): TestResult {
  const results = getResults();
  const keyStats = getKeyStats();
  const bigramStats = getBigramStats();
  const streakDates = getStreakDates();
  const personalBests = getPersonalBests();
  const masteredItems = getMasteredItems();
  const dailyChallengeDates = getDailyChallengeDates();
  const testsByCategory = { ...getTestsByCategory() };
  const categoryBestWpm = { ...getCategoryBestWpm() };
  const quizStats = getQuizStats();
  const prevBestCombo = getBestCombo();
  const oldXp = getXp();
  const oldLevelInfo = getLevelInfo(oldXp);
  const existingBadges = getBadges();

  // 1. Update per-key stats
  for (const [k, delta] of Object.entries(result.testKeyStats)) {
    if (!keyStats[k]) {
      keyStats[k] = { count: 0, totalLatencyMs: 0, errors: 0 };
    }
    keyStats[k].count += delta.count;
    keyStats[k].totalLatencyMs += delta.totalLatencyMs;
    keyStats[k].errors += delta.errors;
  }

  // 2. Update bigram stats
  for (const [bg, delta] of Object.entries(bigramDeltas)) {
    if (!bigramStats[bg]) {
      bigramStats[bg] = { count: 0, totalLatencyMs: 0, errors: 0 };
    }
    bigramStats[bg].count += delta.count;
    bigramStats[bg].totalLatencyMs += delta.totalLatencyMs;
    bigramStats[bg].errors += delta.errors;
  }

  // 3. Personal best check keyed by "category|time|level"
  const pbKey = `${result.category}|${result.duration}|${result.level}`;
  const prevPb = personalBests[pbKey];
  let isPersonalBest = false;
  let previousBestWpm: number | null = null;
  let previousBestScore: number | null = null;

  if (!prevPb) {
    isPersonalBest = true;
    personalBests[pbKey] = {
      key: pbKey,
      category: result.category,
      duration: result.duration,
      level: result.level,
      bestWpm: result.netWpm,
      bestAccuracy: result.accuracy,
      bestBackspaceScore: result.backspaceScore,
      timestamp: result.timestamp,
    };
  } else if (
    result.backspaceScore > prevPb.bestBackspaceScore ||
    (result.backspaceScore === prevPb.bestBackspaceScore &&
      result.netWpm > prevPb.bestWpm)
  ) {
    isPersonalBest = true;
    previousBestWpm = prevPb.bestWpm;
    previousBestScore = prevPb.bestBackspaceScore;
    personalBests[pbKey] = {
      key: pbKey,
      category: result.category,
      duration: result.duration,
      level: result.level,
      bestWpm: Math.max(result.netWpm, prevPb.bestWpm),
      bestAccuracy:
        result.netWpm >= prevPb.bestWpm ? result.accuracy : prevPb.bestAccuracy,
      bestBackspaceScore: result.backspaceScore,
      timestamp: result.timestamp,
    };
  }

  // 4. Update category counters & best accurate WPM
  testsByCategory[result.category] = (testsByCategory[result.category] ?? 0) + 1;
  if (result.accuracy >= 95 && result.netWpm > (categoryBestWpm[result.category] ?? 0)) {
    categoryBestWpm[result.category] = result.netWpm;
  }

  // 5. Update best combo
  const nextBestCombo = Math.max(prevBestCombo, result.maxCombo ?? 0);

  // 6. Update mastered items from cleanly committed lines
  const masteredSet = new Set(masteredItems);
  const newlyMasteredItemIds: string[] = [];
  if (result.practicedLines) {
    for (const line of result.practicedLines) {
      if (line.mastered && line.itemId && !masteredSet.has(line.itemId)) {
        masteredSet.add(line.itemId);
        newlyMasteredItemIds.push(line.itemId);
      }
    }
  }
  const updatedMasteredItems = Array.from(masteredSet);

  // 7. Daily Challenge completion check
  const challenge = getDailyChallenge(result.dateIso);
  let dailyChallengeCompleted = false;
  let dailyChallengeBonusXp = 0;
  if (
    !dailyChallengeDates.includes(result.dateIso) &&
    result.category === challenge.category &&
    result.level === challenge.level &&
    result.duration >= challenge.duration &&
    result.elapsedSeconds >= challenge.duration - 2 &&
    result.netWpm >= challenge.targetWpm &&
    result.accuracy >= challenge.targetAccuracy
  ) {
    dailyChallengeCompleted = true;
    dailyChallengeBonusXp = DAILY_CHALLENGE_BONUS_XP;
    dailyChallengeDates.push(result.dateIso);
  }

  // 8. Streak dates: a day counts if at least one test of 30 seconds or longer was completed
  if (result.elapsedSeconds >= 28 && result.duration >= 30) {
    if (!streakDates.includes(result.dateIso)) {
      streakDates.push(result.dateIso);
    }
  }

  const { currentStreak, longestStreak } = computeStreaks(
    streakDates,
    formatLocalDateIso(result.timestamp)
  );

  // 9. XP & Level up check (includes mastery + daily challenge bonuses)
  const masteryBonusXp = newlyMasteredItemIds.length * 5;
  const totalXpEarned = result.xpEarned + dailyChallengeBonusXp + masteryBonusXp;
  const newXp = oldXp + totalXpEarned;
  const newLevelInfo = getLevelInfo(newXp);
  const leveledUpTo =
    newLevelInfo.level > oldLevelInfo.level
      ? { level: newLevelInfo.level, title: newLevelInfo.title }
      : null;

  // 10. Badges check across all 26 badges
  const allResultsCount = results.length + 1;
  const enrichedPreBadge: TestResult = {
    ...result,
    xpEarned: totalXpEarned,
    dailyChallengeCompleted,
    dailyChallengeBonusXp,
  };

  const newlyUnlockedBadges = evaluateBadges(
    enrichedPreBadge,
    allResultsCount,
    currentStreak,
    longestStreak,
    existingBadges,
    {
      bestCombo: nextBestCombo,
      masteredItemIds: updatedMasteredItems,
      dailyChallengeDates,
      testsByCategory,
      categoryBestWpm,
      quizStats,
    }
  );
  const updatedBadges = Array.from(
    new Set([...existingBadges, ...newlyUnlockedBadges])
  );

  const enrichedResult: TestResult = {
    ...enrichedPreBadge,
    isPersonalBest,
    previousBestWpm,
    previousBestScore,
    leveledUpTo,
    newlyUnlockedBadges,
    newlyMasteredItemIds,
  };

  const updatedResults = [enrichedResult, ...results].slice(0, MAX_SAVED_RESULTS);

  writeKey('results', updatedResults);
  writeKey('keyStats', keyStats);
  writeKey('bigramStats', bigramStats);
  writeKey('streakDates', streakDates);
  writeKey('personalBests', personalBests);
  writeKey('masteredItems', updatedMasteredItems);
  writeKey('dailyChallengeDates', dailyChallengeDates);
  writeKey('bestCombo', nextBestCombo);
  writeKey('testsByCategory', testsByCategory);
  writeKey('categoryBestWpm', categoryBestWpm);
  writeKey('xp', newXp);
  writeKey('badges', updatedBadges);

  return enrichedResult;
}

export function deleteResultById(id: string): TestResult[] {
  const current = getResults();
  const filtered = current.filter((r) => r.id !== id);
  writeKey('results', filtered);
  return filtered;
}

export interface ExportDataPayload {
  schemaVersion: number;
  exportedAt: string;
  settings: UserSettings;
  results: TestResult[];
  keyStats: KeyStatsMap;
  bigramStats: BigramStatsMap;
  streakDates: string[];
  xp: number;
  badges: string[];
  personalBests: Record<string, PersonalBestEntry>;
  masteredItems?: string[];
  bookmarkedItems?: string[];
  quizStats?: QuizStats;
  dailyChallengeDates?: string[];
  bestCombo?: number;
  testsByCategory?: Record<string, number>;
  categoryBestWpm?: Record<string, number>;
}

export function exportAllData(): string {
  const payload: ExportDataPayload = {
    schemaVersion: SCHEMA_VERSION,
    exportedAt: new Date().toISOString(),
    settings: getSettings(),
    results: getResults(),
    keyStats: getKeyStats(),
    bigramStats: getBigramStats(),
    streakDates: getStreakDates(),
    xp: getXp(),
    badges: getBadges(),
    personalBests: getPersonalBests(),
    masteredItems: getMasteredItems(),
    bookmarkedItems: getBookmarkedItems(),
    quizStats: getQuizStats(),
    dailyChallengeDates: getDailyChallengeDates(),
    bestCombo: getBestCombo(),
    testsByCategory: getTestsByCategory(),
    categoryBestWpm: getCategoryBestWpm(),
  };
  return JSON.stringify(payload, null, 2);
}

export function importAllData(jsonString: string): { ok: boolean; error?: string } {
  try {
    const parsed = JSON.parse(jsonString) as Partial<ExportDataPayload>;
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'Invalid JSON structure.' };
    }
    if (!Array.isArray(parsed.results)) {
      return { ok: false, error: 'Missing results array in backup file.' };
    }

    if (parsed.settings) saveSettings(parsed.settings);
    writeKey('results', parsed.results.slice(0, MAX_SAVED_RESULTS));
    if (parsed.keyStats) writeKey('keyStats', parsed.keyStats);
    if (parsed.bigramStats) writeKey('bigramStats', parsed.bigramStats);
    if (Array.isArray(parsed.streakDates)) writeKey('streakDates', parsed.streakDates);
    if (typeof parsed.xp === 'number') writeKey('xp', parsed.xp);
    if (Array.isArray(parsed.badges)) writeKey('badges', parsed.badges);
    if (parsed.personalBests) writeKey('personalBests', parsed.personalBests);
    if (Array.isArray(parsed.masteredItems)) writeKey('masteredItems', parsed.masteredItems);
    if (Array.isArray(parsed.bookmarkedItems)) writeKey('bookmarkedItems', parsed.bookmarkedItems);
    if (parsed.quizStats) writeKey('quizStats', parsed.quizStats);
    if (Array.isArray(parsed.dailyChallengeDates)) {
      writeKey('dailyChallengeDates', parsed.dailyChallengeDates);
    }
    if (typeof parsed.bestCombo === 'number') writeKey('bestCombo', parsed.bestCombo);
    if (parsed.testsByCategory) writeKey('testsByCategory', parsed.testsByCategory);
    if (parsed.categoryBestWpm) writeKey('categoryBestWpm', parsed.categoryBestWpm);

    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Could not parse JSON file.',
    };
  }
}

export function resetAllData(): void {
  const keys = [
    'settings',
    'results',
    'keyStats',
    'bigramStats',
    'streakDates',
    'xp',
    'badges',
    'personalBests',
    'masteredItems',
    'bookmarkedItems',
    'quizStats',
    'dailyChallengeDates',
    'bestCombo',
    'testsByCategory',
    'categoryBestWpm',
    'notifyEmail',
  ];
  for (const key of keys) {
    const fullKey = `${STORAGE_NAMESPACE}${key}`;
    memoryStore.delete(fullKey);
    try {
      if (typeof window !== 'undefined' && window.localStorage) {
        window.localStorage.removeItem(fullKey);
      }
    } catch {
      // ignore
    }
  }
}

export function getStorageBytesUsed(): number {
  let bytes = 0;
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      for (let i = 0; i < window.localStorage.length; i++) {
        const k = window.localStorage.key(i);
        if (k && k.startsWith(STORAGE_NAMESPACE)) {
          const val = window.localStorage.getItem(k) ?? '';
          bytes += (k.length + val.length) * 2;
        }
      }
      return bytes;
    }
  } catch {
    // fallback
  }
  for (const [k, v] of memoryStore.entries()) {
    bytes += (k.length + v.length) * 2;
  }
  return bytes;
}
