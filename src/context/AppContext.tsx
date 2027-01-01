import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import {
  BADGE_DEFINITIONS,
  computeBadgeProgress,
  computeStreaks,
  formatLocalDateIso,
  getLevelInfo,
} from '../engine/scoring';
import { playMilestoneSound } from '../engine/sound';
import {
  deleteResultById,
  getBadges,
  getBestCombo,
  getBookmarkedItems,
  getCategoryBestWpm,
  getDailyChallengeDates,
  getKeyStats,
  getMasteredItems,
  getPersonalBests,
  getQuizStats,
  getResults,
  getSettings,
  getStreakDates,
  getTestsByCategory,
  getXp,
  recordQuizCompletion,
  resetAllData,
  saveCompletedTest,
  saveSettings,
  toggleBookmarkItem,
} from '../engine/storage';
import type {
  BadgeProgress,
  BigramStatsMap,
  KeyStatsMap,
  LevelInfo,
  PersonalBestEntry,
  QuizStats,
  TestResult,
  ThemeMode,
  ToastItem,
  UserSettings,
} from '../engine/types';

interface AppContextValue {
  settings: UserSettings;
  updateSettings: (partial: Partial<UserSettings>) => void;
  cycleTheme: () => void;
  results: TestResult[];
  keyStats: KeyStatsMap;
  currentStreak: number;
  longestStreak: number;
  streakDates: string[];
  levelInfo: LevelInfo;
  badges: string[];
  badgeProgressList: BadgeProgress[];
  personalBests: Record<string, PersonalBestEntry>;
  masteredItems: string[];
  bookmarkedItems: string[];
  toggleBookmark: (itemId: string) => void;
  quizStats: QuizStats;
  recordQuizResult: (
    correctCount: number,
    totalCount: number
  ) => { xpEarned: number; newlyUnlockedBadges: string[]; leveledUpTo: { level: number; title: string } | null };
  dailyChallengeDates: string[];
  isDailyChallengeDoneToday: boolean;
  bestCombo: number;
  testsByCategory: Record<string, number>;
  categoryBestWpm: Record<string, number>;
  lastResult: TestResult | null;
  setLastResult: (res: TestResult | null) => void;
  recordTestResult: (result: TestResult, bigramDeltas?: BigramStatsMap) => TestResult;
  deleteResult: (id: string) => void;
  refreshFromStorage: () => void;
  wipeAllData: () => void;
  isArenaFocused: boolean;
  setIsArenaFocused: (focused: boolean) => void;
  isFocusMode: boolean;
  setIsFocusMode: (active: boolean) => void;
  isShortcutsOpen: boolean;
  setIsShortcutsOpen: (open: boolean) => void;
  activeToasts: ToastItem[];
  pushToast: (toast: Omit<ToastItem, 'id'>) => void;
  dismissToast: (id: string) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

function applyThemeToDOM(theme: ThemeMode, reduceMotion: boolean): void {
  if (typeof document === 'undefined') return;
  const isDark =
    theme === 'dark' ||
    (theme === 'system' &&
      window.matchMedia &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

  const root = document.documentElement;
  if (isDark) {
    root.classList.add('dark');
  } else {
    root.classList.remove('dark');
  }

  if (reduceMotion) {
    root.classList.add('reduce-motion');
  } else {
    root.classList.remove('reduce-motion');
  }

  const metaTheme = document.getElementById('meta-theme-color');
  if (metaTheme) {
    metaTheme.setAttribute('content', isDark ? '#14110D' : '#F2EDE4');
  }
}

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettingsState] = useState<UserSettings>(() => getSettings());
  const [results, setResults] = useState<TestResult[]>(() => getResults());
  const [keyStats, setKeyStats] = useState<KeyStatsMap>(() => getKeyStats());
  const [streakDates, setStreakDates] = useState<string[]>(() => getStreakDates());
  const [xp, setXp] = useState<number>(() => getXp());
  const [badges, setBadges] = useState<string[]>(() => getBadges());
  const [personalBests, setPersonalBests] = useState<Record<string, PersonalBestEntry>>(() =>
    getPersonalBests()
  );
  const [masteredItems, setMasteredItems] = useState<string[]>(() => getMasteredItems());
  const [bookmarkedItems, setBookmarkedItems] = useState<string[]>(() => getBookmarkedItems());
  const [quizStats, setQuizStats] = useState<QuizStats>(() => getQuizStats());
  const [dailyChallengeDates, setDailyChallengeDates] = useState<string[]>(() =>
    getDailyChallengeDates()
  );
  const [bestCombo, setBestCombo] = useState<number>(() => getBestCombo());
  const [testsByCategory, setTestsByCategory] = useState<Record<string, number>>(() =>
    getTestsByCategory()
  );
  const [categoryBestWpm, setCategoryBestWpm] = useState<Record<string, number>>(() =>
    getCategoryBestWpm()
  );

  const [lastResult, setLastResult] = useState<TestResult | null>(() => {
    const initial = getResults();
    return initial.length > 0 ? initial[0] : null;
  });

  const [isArenaFocused, setIsArenaFocused] = useState(false);
  const [isFocusMode, setIsFocusMode] = useState(false);
  const [isShortcutsOpen, setIsShortcutsOpen] = useState(false);
  const [activeToasts, setActiveToasts] = useState<ToastItem[]>([]);
  const toastTimersRef = useRef<Map<string, number>>(new Map());

  const dismissToast = useCallback((id: string) => {
    const timer = toastTimersRef.current.get(id);
    if (timer !== undefined) {
      window.clearTimeout(timer);
      toastTimersRef.current.delete(id);
    }
    setActiveToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastItem, 'id'>) => {
      const id = `toast_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
      const item: ToastItem = { ...toast, id };
      setActiveToasts((prev) => [...prev.slice(-3), item]);
      const timer = window.setTimeout(() => {
        dismissToast(id);
      }, 4800);
      toastTimersRef.current.set(id, timer);
    },
    [dismissToast]
  );

  useEffect(() => {
    const timers = toastTimersRef.current;
    return () => {
      timers.forEach((t) => window.clearTimeout(t));
      timers.clear();
    };
  }, []);

  const refreshFromStorage = useCallback(() => {
    const s = getSettings();
    const r = getResults();
    setSettingsState(s);
    setResults(r);
    setKeyStats(getKeyStats());
    setStreakDates(getStreakDates());
    setXp(getXp());
    setBadges(getBadges());
    setPersonalBests(getPersonalBests());
    setMasteredItems(getMasteredItems());
    setBookmarkedItems(getBookmarkedItems());
    setQuizStats(getQuizStats());
    setDailyChallengeDates(getDailyChallengeDates());
    setBestCombo(getBestCombo());
    setTestsByCategory(getTestsByCategory());
    setCategoryBestWpm(getCategoryBestWpm());
    if (r.length > 0) {
      setLastResult(r[0]);
    }
    applyThemeToDOM(s.theme, s.reduceMotion);
  }, []);

  useEffect(() => {
    applyThemeToDOM(settings.theme, settings.reduceMotion);
    if (settings.theme === 'system' && typeof window !== 'undefined' && window.matchMedia) {
      const mq = window.matchMedia('(prefers-color-scheme: dark)');
      const handler = () => applyThemeToDOM('system', settings.reduceMotion);
      mq.addEventListener('change', handler);
      return () => mq.removeEventListener('change', handler);
    }
    return undefined;
  }, [settings.theme, settings.reduceMotion]);

  const updateSettings = useCallback((partial: Partial<UserSettings>) => {
    const next = saveSettings(partial);
    setSettingsState(next);
    applyThemeToDOM(next.theme, next.reduceMotion);
  }, []);

  const cycleTheme = useCallback(() => {
    const order: ThemeMode[] = ['light', 'dark', 'system'];
    const nextTheme = order[(order.indexOf(settings.theme) + 1) % order.length];
    updateSettings({ theme: nextTheme });
  }, [settings.theme, updateSettings]);

  const toggleBookmark = useCallback((itemId: string) => {
    setBookmarkedItems(toggleBookmarkItem(itemId));
  }, []);

  const recordQuizResult = useCallback(
    (correctCount: number, totalCount: number) => {
      const outcome = recordQuizCompletion(correctCount, totalCount);
      setQuizStats(outcome.quizStats);
      setXp(getXp());
      setBadges(getBadges());

      if (outcome.xpEarned > 0) {
        if (settings.soundEnabled) {
          playMilestoneSound(settings.soundVolume, 'quiz-ok');
        }
        pushToast({
          kind: 'quiz',
          title: `+${outcome.xpEarned} XP earned`,
          subtitle: `${correctCount} / ${totalCount} recall questions correct`,
          glyph: `${correctCount}/${totalCount}`,
        });
      }

      if (outcome.newlyUnlockedBadges.length > 0) {
        if (settings.soundEnabled) {
          playMilestoneSound(settings.soundVolume, 'badge');
        }
        for (const badgeId of outcome.newlyUnlockedBadges) {
          const def = BADGE_DEFINITIONS.find((b) => b.id === badgeId);
          if (def) {
            pushToast({
              kind: 'badge',
              title: def.name,
              subtitle: def.requirement,
              glyph: def.glyph,
            });
          }
        }
      }

      return {
        xpEarned: outcome.xpEarned,
        newlyUnlockedBadges: outcome.newlyUnlockedBadges,
        leveledUpTo: outcome.leveledUpTo,
      };
    },
    [pushToast, settings.soundEnabled, settings.soundVolume]
  );

  const recordTestResult = useCallback(
    (result: TestResult, bigramDeltas?: BigramStatsMap): TestResult => {
      const enriched = saveCompletedTest(result, bigramDeltas);
      setLastResult(enriched);
      setResults(getResults());
      setKeyStats(getKeyStats());
      setStreakDates(getStreakDates());
      setXp(getXp());
      setBadges(getBadges());
      setPersonalBests(getPersonalBests());
      setMasteredItems(getMasteredItems());
      setDailyChallengeDates(getDailyChallengeDates());
      setBestCombo(getBestCombo());
      setTestsByCategory(getTestsByCategory());
      setCategoryBestWpm(getCategoryBestWpm());

      if (enriched.dailyChallengeCompleted) {
        pushToast({
          kind: 'daily',
          title: 'Daily Mission Complete!',
          subtitle: `+${enriched.dailyChallengeBonusXp ?? 75} bonus XP awarded`,
          glyph: 'DM',
        });
      }

      if (enriched.newlyMasteredItemIds && enriched.newlyMasteredItemIds.length > 0) {
        const count = enriched.newlyMasteredItemIds.length;
        pushToast({
          kind: 'mastery',
          title: `${count} new concept${count === 1 ? '' : 's'} mastered`,
          subtitle: `+${count * 5} mastery bonus XP`,
          glyph: `+${count}`,
        });
      }

      if (enriched.newlyUnlockedBadges && enriched.newlyUnlockedBadges.length > 0) {
        if (settings.soundEnabled) {
          playMilestoneSound(settings.soundVolume, 'badge');
        }
        enriched.newlyUnlockedBadges.slice(0, 2).forEach((badgeId) => {
          const def = BADGE_DEFINITIONS.find((b) => b.id === badgeId);
          if (def) {
            pushToast({
              kind: 'badge',
              title: def.name,
              subtitle: def.requirement,
              glyph: def.glyph,
            });
          }
        });
      }

      return enriched;
    },
    [pushToast, settings.soundEnabled, settings.soundVolume]
  );

  const deleteResult = useCallback((id: string) => {
    const updated = deleteResultById(id);
    setResults(updated);
  }, []);

  const wipeAllData = useCallback(() => {
    resetAllData();
    const freshSettings = getSettings();
    setSettingsState(freshSettings);
    setResults([]);
    setKeyStats({});
    setStreakDates([]);
    setXp(0);
    setBadges([]);
    setPersonalBests({});
    setMasteredItems([]);
    setBookmarkedItems([]);
    setQuizStats(getQuizStats());
    setDailyChallengeDates([]);
    setBestCombo(0);
    setTestsByCategory({});
    setCategoryBestWpm({});
    setLastResult(null);
    applyThemeToDOM(freshSettings.theme, freshSettings.reduceMotion);
  }, []);

  const { currentStreak, longestStreak } = computeStreaks(streakDates);
  const levelInfo = getLevelInfo(xp);
  const todayIso = formatLocalDateIso(Date.now());
  const isDailyChallengeDoneToday = dailyChallengeDates.includes(todayIso);

  const bestWpm = useMemo(() => {
    let max = 0;
    for (const r of results) {
      if (r.accuracy >= 95 && r.netWpm > max) max = r.netWpm;
    }
    return max;
  }, [results]);

  const badgeProgressList = useMemo(
    () =>
      computeBadgeProgress(badges, {
        totalTests: results.length,
        currentStreak,
        longestStreak,
        bestWpm,
        bestCombo,
        masteredItemIds: masteredItems,
        dailyChallengeDates,
        testsByCategory,
        categoryBestWpm,
        quizStats,
      }),
    [
      badges,
      results.length,
      currentStreak,
      longestStreak,
      bestWpm,
      bestCombo,
      masteredItems,
      dailyChallengeDates,
      testsByCategory,
      categoryBestWpm,
      quizStats,
    ]
  );

  return (
    <AppContext.Provider
      value={{
        settings,
        updateSettings,
        cycleTheme,
        results,
        keyStats,
        currentStreak,
        longestStreak,
        streakDates,
        levelInfo,
        badges,
        badgeProgressList,
        personalBests,
        masteredItems,
        bookmarkedItems,
        toggleBookmark,
        quizStats,
        recordQuizResult,
        dailyChallengeDates,
        isDailyChallengeDoneToday,
        bestCombo,
        testsByCategory,
        categoryBestWpm,
        lastResult,
        setLastResult,
        recordTestResult,
        deleteResult,
        refreshFromStorage,
        wipeAllData,
        isArenaFocused,
        setIsArenaFocused,
        isFocusMode,
        setIsFocusMode,
        isShortcutsOpen,
        setIsShortcutsOpen,
        activeToasts,
        pushToast,
        dismissToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within AppProvider');
  }
  return ctx;
}
