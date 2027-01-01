import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildRecallQuiz,
  getAllContentItems,
  getCategoryItems,
  getContentItemById,
  getContentItemByText,
  getDailyChallenge,
  getLevelLabel,
} from '../data/content';
import {
  BADGE_DEFINITIONS,
  calculateBackspaceScore,
  calculateConsistency,
  computeBadgeProgress,
  computeCharacterCounts,
  computeMasterySummary,
  computeStreaks,
  getLevelInfo,
  rankErrorKeys,
  rankSlowKeys,
} from './scoring';
import { TypingEngine } from './typingEngine';
import {
  resetAllData,
  saveCompletedTest,
  getResults,
  getPersonalBests,
  getXp,
  getBadges,
  getMasteredItems,
  getBestCombo,
  toggleBookmarkItem,
  getBookmarkedItems,
  recordQuizCompletion,
  getQuizStats,
  getDailyChallengeDates,
  exportAllData,
  importAllData,
} from './storage';

test('calculateBackspaceScore computes round(netWPM * (accuracy/100)^2)', () => {
  assert.equal(calculateBackspaceScore(80, 100), 80);
  assert.equal(calculateBackspaceScore(100, 90), 81);
  assert.equal(calculateBackspaceScore(60, 50), 15);
});

test('calculateConsistency clamps between 0 and 100', () => {
  const steady = [
    { second: 1, netWpm: 70, rawWpm: 70, errorsInSecond: 0 },
    { second: 2, netWpm: 70, rawWpm: 70, errorsInSecond: 0 },
    { second: 3, netWpm: 70, rawWpm: 70, errorsInSecond: 0 },
  ];
  assert.equal(calculateConsistency(steady), 100);

  const varied = [
    { second: 1, netWpm: 50, rawWpm: 50, errorsInSecond: 0 },
    { second: 2, netWpm: 70, rawWpm: 70, errorsInSecond: 0 },
    { second: 3, netWpm: 60, rawWpm: 60, errorsInSecond: 0 },
  ];
  const cons = calculateConsistency(varied);
  assert.ok(cons > 80 && cons < 100);
});

test('computeCharacterCounts counts committed Enter as 1 correct char', () => {
  const targets = ['git status', 'git add .'];
  const typed = ['git status', 'git a'];
  const counts = computeCharacterCounts(targets, typed, 1);
  // Line 0: 10 chars + 1 Enter = 11; Line 1: 5 chars = 5 => total 16
  assert.equal(counts.correct, 16);
  assert.equal(counts.incorrect, 0);
  assert.equal(counts.extra, 0);
});

test('getLevelInfo computes levels and titles accurately', () => {
  assert.equal(getLevelInfo(0).level, 1);
  assert.equal(getLevelInfo(0).title, 'Intern');
  assert.equal(getLevelInfo(200).level, 3);
  assert.equal(getLevelInfo(200).title, 'Junior');
  assert.equal(getLevelInfo(800).level, 5);
  assert.equal(getLevelInfo(800).title, 'Mid');
});

test('computeStreaks tracks consecutive and longest streaks', () => {
  const dates = ['2026-11-01', '2026-11-02', '2026-11-04', '2026-11-05'];
  const res = computeStreaks(dates, '2026-11-05');
  assert.equal(res.currentStreak, 2);
  assert.equal(res.longestStreak, 2);
});

test('rankSlowKeys and rankErrorKeys enforce minimum 8 samples', () => {
  const stats = {
    '{': { count: 10, totalLatencyMs: 2400, errors: 2 },
    '}': { count: 5, totalLatencyMs: 3000, errors: 4 },
    '|': { count: 8, totalLatencyMs: 1600, errors: 0 },
  };
  const slow = rankSlowKeys(stats, 8, 5);
  assert.equal(slow.length, 2);
  assert.equal(slow[0].key, '{');
  assert.equal(slow[0].avgLatencyMs, 240);

  const errs = rankErrorKeys(stats, 8, 5);
  assert.equal(errs.length, 1);
  assert.equal(errs[0].key, '{');
  assert.equal(errs[0].errorRate, 20);
});

test('Content bank has 276 unique, fully annotated Beginner-to-Advanced items', () => {
  const all = getAllContentItems();
  assert.equal(all.length, 276);

  const ids = new Set<string>();
  const texts = new Set<string>();

  for (const item of all) {
    assert.ok(!ids.has(item.id), `Duplicate id: ${item.id}`);
    ids.add(item.id);
    assert.ok(!texts.has(item.text), `Duplicate text: ${item.text}`);
    texts.add(item.text);
    assert.ok(item.title.trim().length >= 5, `Short title on ${item.id}`);
    assert.ok(item.explanation.trim().length >= 20, `Short explanation on ${item.id}`);
    assert.ok(item.tip.trim().length >= 15, `Short tip on ${item.id}`);
    assert.ok(item.tags.length >= 2, `Missing tags on ${item.id}`);
    assert.equal(getContentItemById(item.id)?.text, item.text);
    assert.equal(getContentItemByText(item.text)?.id, item.id);
  }

  assert.equal(getLevelLabel('easy'), 'Beginner');
  assert.equal(getLevelLabel('medium'), 'Intermediate');
  assert.equal(getLevelLabel('hard'), 'Advanced');
  assert.equal(getCategoryItems('git', 'easy').length, 12);
  assert.equal(getCategoryItems('code', 'hard', 'python').length, 12);
});

test('getDailyChallenge is deterministic per date and buildRecallQuiz produces valid options', () => {
  const c1 = getDailyChallenge('2027-01-01');
  const c2 = getDailyChallenge('2027-01-01');
  assert.deepEqual(c1, c2);
  assert.equal(c1.bonusXp, 75);

  const gitItems = getCategoryItems('git', 'easy');
  const quiz = buildRecallQuiz(gitItems, 3, 42);
  assert.equal(quiz.length, 3);
  for (const q of quiz) {
    assert.equal(q.options.length, 4);
    assert.ok(q.options.includes(q.correctOption));
    assert.equal(new Set(q.options).size, 4);
  }
});

test('BADGE_DEFINITIONS has 26 unique badges and computeBadgeProgress tracks live progress', () => {
  assert.equal(BADGE_DEFINITIONS.length, 26);
  const badgeIds = new Set(BADGE_DEFINITIONS.map((b) => b.id));
  assert.equal(badgeIds.size, 26);

  const progress = computeBadgeProgress(['first-test'], {
    totalTests: 4,
    currentStreak: 3,
    longestStreak: 3,
    bestWpm: 62,
    bestCombo: 40,
    masteredItemIds: ['git-easy-01', 'git-easy-02'],
    dailyChallengeDates: [],
    testsByCategory: { git: 2, terminal: 2 },
    categoryBestWpm: { git: 62 },
    quizStats: { totalQuizzes: 1, totalQuestions: 3, totalCorrect: 2, perfectQuizzes: 0 },
  });

  const first = progress.find((p) => p.badge.id === 'first-test')!;
  assert.equal(first.unlocked, true);
  assert.equal(first.percent, 100);

  const ten = progress.find((p) => p.badge.id === '10-tests')!;
  assert.equal(ten.unlocked, false);
  assert.equal(ten.current, 4);
  assert.equal(ten.percent, 40);

  const summary = computeMasterySummary(['git-easy-01', 'git-easy-02']);
  assert.equal(summary.totalMastered, 2);
  assert.equal(summary.totalItems, 276);
});

test('TypingEngine tracks combos, priority lines, mastery, bookmarks, quizzes, and export/import', () => {
  resetAllData();

  const line = 'git status';
  const engine = new TypingEngine(['git init', 'git add .'], {
    category: 'git',
    duration: 30,
    level: 'easy',
    priorityLines: [line],
  });

  assert.equal(engine.getStatus(), 'ready');
  assert.equal(engine.getSnapshot().activeLineTarget, line);

  let t = 1000;
  for (const ch of line) {
    t += 600;
    engine.handleKeyDown(ch, t);
  }
  assert.equal(engine.getStatus(), 'running');
  assert.equal(engine.getSnapshot(t).currentCombo, 10);

  // Commit line cleanly with Enter
  t += 120;
  const commitRes = engine.handleKeyDown('Enter', t);
  assert.equal(commitRes.lineCommitted, true);
  assert.equal(engine.getSnapshot(t).activeLineIndex, 1);
  assert.equal(engine.getSnapshot(t).maxCombo, 11);

  engine.finish(t + 500);
  const { result, shouldSave } = engine.buildResult(Date.now());
  assert.equal(shouldSave, true);
  assert.equal(result.accuracy, 100);
  assert.equal(result.practicedLines?.[0]?.mastered, true);

  const saved = saveCompletedTest(result);
  assert.equal(saved.isPersonalBest, true);
  assert.equal(getResults().length, 1);
  assert.ok(getXp() > 0);
  assert.ok(getBadges().includes('first-test'));
  assert.ok(getBadges().includes('first-lesson'));
  assert.ok(getMasteredItems().includes('git-easy-01'));
  assert.equal(getBestCombo(), 11);
  assert.ok(getPersonalBests()['git|30|easy']);

  // Bookmarks
  const afterAdd = toggleBookmarkItem('git-easy-01');
  assert.deepEqual(afterAdd, ['git-easy-01']);
  assert.deepEqual(getBookmarkedItems(), ['git-easy-01']);
  toggleBookmarkItem('git-easy-01');
  assert.deepEqual(getBookmarkedItems(), []);

  // Quiz completion unlocks quiz-ace on perfect score
  const quizOutcome = recordQuizCompletion(3, 3);
  assert.equal(quizOutcome.xpEarned, 45);
  assert.equal(getQuizStats().perfectQuizzes, 1);
  assert.ok(getBadges().includes('quiz-ace'));

  // Export & import preserves all new fields
  const backup = exportAllData();
  resetAllData();
  assert.equal(getMasteredItems().length, 0);
  const importRes = importAllData(backup);
  assert.equal(importRes.ok, true);
  assert.ok(getMasteredItems().includes('git-easy-01'));
  assert.equal(getQuizStats().perfectQuizzes, 1);
  assert.equal(getDailyChallengeDates().length, 0);
});
