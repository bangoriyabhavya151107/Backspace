import React, { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  ArrowRight,
  Bookmark,
  BookOpen,
  Brain,
  Check,
  CheckCircle2,
  Copy,
  Layers,
  Lightbulb,
  Play,
  RotateCcw,
  Search,
} from 'lucide-react';
import {
  CATEGORIES,
  LEVEL_META,
  getAllContentItems,
  getLevelLabel,
  type CodeLanguage,
  type DifficultyLevel,
  type StandardCategorySlug,
} from '../data/content';
import { computeMasterySummary } from '../engine/scoring';
import { RecallQuizCard } from '../components/RecallQuizCard';
import { useApp } from '../context/AppContext';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

type LearnViewMode = 'tracks' | 'flashcards' | 'quiz';
type MasteryFilter = 'all' | 'unmastered' | 'mastered' | 'bookmarked';

const STANDARD_CATEGORIES = CATEGORIES.filter(
  (c) => c.slug !== 'weak-keys'
) as Array<(typeof CATEGORIES)[number] & { slug: StandardCategorySlug }>;

export const LearnPage: React.FC = () => {
  useDocumentMeta(
    'Learn Hub',
    'Structured Beginner to Advanced developer command tracks with explanations, flashcards, quizzes, and one-click typing drills.'
  );

  const [searchParams, setSearchParams] = useSearchParams();
  const { masteredItems, bookmarkedItems, toggleBookmark, quizStats } = useApp();

  const initialCat = searchParams.get('category') as StandardCategorySlug | null;
  const initialLevel = searchParams.get('level') as DifficultyLevel | 'all' | null;

  const [selectedCategory, setSelectedCategory] = useState<StandardCategorySlug>(
    initialCat && STANDARD_CATEGORIES.some((c) => c.slug === initialCat)
      ? initialCat
      : 'git'
  );
  const [selectedLevel, setSelectedLevel] = useState<DifficultyLevel | 'all'>(
    initialLevel === 'easy' || initialLevel === 'medium' || initialLevel === 'hard'
      ? initialLevel
      : 'all'
  );
  const [codeLanguage, setCodeLanguage] = useState<CodeLanguage>('js');
  const [masteryFilter, setMasteryFilter] = useState<MasteryFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<LearnViewMode>('tracks');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Flashcard state
  const [cardIndex, setCardIndex] = useState(0);
  const [cardFlipped, setCardFlipped] = useState(false);

  const masterySummary = useMemo(
    () => computeMasterySummary(masteredItems),
    [masteredItems]
  );

  const allItems = useMemo(() => getAllContentItems(), []);

  const masteredSet = useMemo(() => new Set(masteredItems), [masteredItems]);
  const bookmarkedSet = useMemo(() => new Set(bookmarkedItems), [bookmarkedItems]);

  const handleSelectCategory = (slug: StandardCategorySlug) => {
    setSelectedCategory(slug);
    setCardIndex(0);
    setCardFlipped(false);
    setSearchParams({ category: slug, ...(selectedLevel !== 'all' ? { level: selectedLevel } : {}) }, { replace: true });
  };

  const trackItems = useMemo(() => {
    return allItems.filter((item) => {
      if (item.category !== selectedCategory) return false;
      if (selectedCategory === 'code' && item.language !== codeLanguage) return false;
      if (selectedLevel !== 'all' && item.level !== selectedLevel) return false;
      return true;
    });
  }, [allItems, selectedCategory, selectedLevel, codeLanguage]);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return trackItems.filter((item) => {
      if (masteryFilter === 'mastered' && !masteredSet.has(item.id)) return false;
      if (masteryFilter === 'unmastered' && masteredSet.has(item.id)) return false;
      if (masteryFilter === 'bookmarked' && !bookmarkedSet.has(item.id)) return false;
      if (q) {
        const hay = `${item.title} ${item.text} ${item.explanation} ${item.tip} ${item.tags.join(' ')}`.toLowerCase();
        return hay.includes(q);
      }
      return true;
    });
  }, [trackItems, masteryFilter, masteredSet, bookmarkedSet, searchQuery]);

  const groupedByLevel = useMemo(() => {
    const levels: DifficultyLevel[] = ['easy', 'medium', 'hard'];
    return levels
      .map((lvl) => ({
        level: lvl,
        meta: LEVEL_META[lvl],
        items: filteredItems.filter((i) => i.level === lvl),
      }))
      .filter((group) => group.items.length > 0);
  }, [filteredItems]);

  const activeCategoryMeta =
    STANDARD_CATEGORIES.find((c) => c.slug === selectedCategory) ??
    STANDARD_CATEGORIES[0];

  const handleCopy = (id: string, text: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(text).catch(() => {});
    }
    setCopiedId(id);
    window.setTimeout(() => setCopiedId((prev) => (prev === id ? null : prev)), 1400);
  };

  const activeFlashcard =
    trackItems.length > 0 ? trackItems[cardIndex % trackItems.length] : null;

  return (
    <div className="max-w-[1200px] mx-auto px-4 sm:px-6 py-10 space-y-10">
      {/* Header & Overall Mastery Banner */}
      <section className="flex flex-wrap items-end justify-between gap-6 border-b border-[var(--line)] pb-6">
        <div className="space-y-1.5 max-w-2xl">
          <span className="mono-label text-[var(--accent-ink)] block">
            BEGINNER → ADVANCED CURRICULUM
          </span>
          <h1 className="h2-display">Learn while you type</h1>
          <p className="text-sm sm:text-base text-[var(--text-muted)]">
            Explore {masterySummary.totalItems} annotated commands, queries, code patterns, and prompts. Every line you type cleanly at 95%+ accuracy is automatically marked mastered.
          </p>
        </div>

        <div className="paper-card px-5 py-3.5 min-w-[240px] space-y-2">
          <div className="flex items-center justify-between text-xs font-mono-code">
            <span className="text-[var(--text-muted)]">OVERALL MASTERY</span>
            <span className="font-semibold text-[var(--ink)] tabular-nums">
              {masterySummary.totalMastered} / {masterySummary.totalItems} ({masterySummary.overallPercent}%)
            </span>
          </div>
          <div className="w-full h-2 bg-[var(--paper)] border border-[var(--line)] rounded-[3px] overflow-hidden">
            <div
              className="h-full bg-[var(--accent)] transition-all duration-300"
              style={{ width: `${masterySummary.overallPercent}%` }}
            />
          </div>
          <div className="flex items-center justify-between text-[11px] font-mono-code text-[var(--text-muted)]">
            <span>{bookmarkedItems.length} saved</span>
            <span>{quizStats.totalCorrect}/{quizStats.totalQuestions} quiz pts</span>
          </div>
        </div>
      </section>

      {/* Track Selector Cards (7 Domains) */}
      <section aria-label="Learning tracks" className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {STANDARD_CATEGORIES.map((cat) => {
          const stats = masterySummary.byCategory.find((s) => s.category === cat.slug);
          const active = selectedCategory === cat.slug;
          return (
            <button
              key={cat.slug}
              type="button"
              onClick={() => handleSelectCategory(cat.slug)}
              className={`paper-card p-3.5 text-left transition-colors flex flex-col justify-between gap-2.5 ${
                active
                  ? 'border-[var(--ink)] bg-[var(--card)] ring-1 ring-[var(--accent)]'
                  : 'opacity-85 hover:opacity-100 hover:border-[var(--ink)]'
              }`}
            >
              <div className="flex items-center justify-between gap-1">
                <span
                  className={
                    active
                      ? 'keycap-accent px-2 py-0.5 text-[11px]'
                      : 'keycap px-2 py-0.5 text-[11px]'
                  }
                >
                  {cat.keycapLabel}
                </span>
                <span className="font-mono-code text-[11px] text-[var(--text-muted)] tabular-nums">
                  {stats?.percent ?? 0}%
                </span>
              </div>
              <div>
                <div className="font-display font-bold text-sm text-[var(--ink)]">
                  {cat.name}
                </div>
                <div className="text-[11px] font-mono-code text-[var(--text-muted)] tabular-nums">
                  {stats?.mastered ?? 0}/{stats?.total ?? 0} mastered
                </div>
              </div>
              <div className="w-full h-1.5 bg-[var(--paper)] border border-[var(--line)] rounded-[2px] overflow-hidden">
                <div
                  className="h-full bg-[var(--accent)]"
                  style={{ width: `${stats?.percent ?? 0}%` }}
                />
              </div>
            </button>
          );
        })}
      </section>

      {/* Active Track Hero + Study Mode Switcher */}
      <section className="paper-card p-6 space-y-5">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <div className="flex flex-wrap items-center gap-2">
              <span className="mono-label text-[var(--accent-ink)]">
                ACTIVE TRACK
              </span>
              {selectedCategory === 'code' && (
                <div className="inline-flex items-center gap-1 p-0.5 border border-[var(--line)] rounded-[4px] bg-[var(--paper)] ml-1">
                  <button
                    type="button"
                    onClick={() => {
                      setCodeLanguage('js');
                      setCardIndex(0);
                    }}
                    className={`px-2 py-0.5 text-[11px] font-mono-code rounded-[2px] ${
                      codeLanguage === 'js'
                        ? 'bg-[var(--ink)] text-[var(--paper)] font-semibold'
                        : 'text-[var(--text-muted)]'
                    }`}
                  >
                    JS / TS
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCodeLanguage('python');
                      setCardIndex(0);
                    }}
                    className={`px-2 py-0.5 text-[11px] font-mono-code rounded-[2px] ${
                      codeLanguage === 'python'
                        ? 'bg-[var(--ink)] text-[var(--paper)] font-semibold'
                        : 'text-[var(--text-muted)]'
                    }`}
                  >
                    Python
                  </button>
                </div>
              )}
            </div>
            <h2 className="h3-display">{activeCategoryMeta.name}</h2>
            <p className="text-sm text-[var(--text-muted)]">
              {activeCategoryMeta.description}
            </p>
            <div className="flex flex-wrap gap-x-5 gap-y-1 pt-1 text-xs font-mono-code text-[var(--text-muted)]">
              <span>
                <strong className="text-[var(--ink)]">Beginner:</strong>{' '}
                {activeCategoryMeta.beginnerFocus}
              </span>
              <span>
                <strong className="text-[var(--ink)]">Advanced:</strong>{' '}
                {activeCategoryMeta.advancedFocus}
              </span>
            </div>
          </div>

          <Link
            to={`/practice?category=${selectedCategory}&level=${
              selectedLevel === 'all' ? 'easy' : selectedLevel
            }&time=60`}
            className="keycap-accent px-5 py-2.5 text-xs uppercase tracking-wider shrink-0"
          >
            <Play className="w-3.5 h-3.5" />
            <span>Practice {activeCategoryMeta.name}</span>
          </Link>
        </div>

        {/* Mode Switcher + Level Filter */}
        <div className="pt-4 border-t border-[var(--line)] flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Study mode">
            {[
              { id: 'tracks' as const, label: 'Lessons & Reference', icon: BookOpen },
              { id: 'flashcards' as const, label: 'Flashcards', icon: Layers },
              { id: 'quiz' as const, label: 'Recall Quiz', icon: Brain },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = viewMode === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setViewMode(tab.id)}
                  className={`keycap px-3.5 py-1.5 text-xs font-medium ${
                    active
                      ? 'bg-[var(--ink)] text-[var(--paper)] border-[var(--ink)] font-semibold'
                      : 'text-[var(--text-muted)] hover:text-[var(--ink)]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          {/* Difficulty tier filter */}
          <div
            className="inline-flex items-center gap-1 p-0.5 border border-[var(--line)] rounded-[4px] bg-[var(--paper)]"
            role="group"
            aria-label="Filter by difficulty"
          >
            {(['all', 'easy', 'medium', 'hard'] as const).map((lvl) => (
              <button
                key={lvl}
                type="button"
                onClick={() => {
                  setSelectedLevel(lvl);
                  setCardIndex(0);
                  setCardFlipped(false);
                }}
                className={`px-2.5 py-1 text-xs font-mono-code rounded-[2px] ${
                  selectedLevel === lvl
                    ? 'bg-[var(--ink)] text-[var(--paper)] font-semibold'
                    : 'text-[var(--text-muted)] hover:text-[var(--ink)]'
                }`}
              >
                {lvl === 'all' ? 'All Levels' : getLevelLabel(lvl)}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* VIEW 1: LESSONS & REFERENCE */}
      {viewMode === 'tracks' && (
        <div className="space-y-8">
          {/* Search & Mastery Filters */}
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="relative flex-1 min-w-[220px] max-w-md">
              <Search className="w-4 h-4 text-[var(--text-muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder={`Search ${activeCategoryMeta.name} commands, flags, or tags...`}
                className="w-full pl-9 pr-3 py-2 rounded-[6px] border border-[var(--line)] bg-[var(--card)] text-sm text-[var(--ink)] placeholder:text-[var(--text-muted)]"
                aria-label="Search concepts"
              />
            </div>

            <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Filter by mastery">
              {(
                [
                  { id: 'all', label: 'All' },
                  { id: 'unmastered', label: 'To Learn' },
                  { id: 'mastered', label: 'Mastered' },
                  { id: 'bookmarked', label: 'Saved' },
                ] as Array<{ id: MasteryFilter; label: string }>
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setMasteryFilter(f.id)}
                  className={`keycap px-3 py-1.5 text-xs ${
                    masteryFilter === f.id
                      ? 'border-[var(--accent)] text-[var(--accent-ink)] font-semibold'
                      : 'text-[var(--text-muted)]'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {groupedByLevel.length === 0 ? (
            <div className="paper-card p-10 text-center space-y-3">
              <p className="text-sm text-[var(--text-muted)]">
                No concepts match your current filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setMasteryFilter('all');
                  setSelectedLevel('all');
                }}
                className="keycap px-4 py-2 text-xs font-semibold"
              >
                Clear filters
              </button>
            </div>
          ) : (
            groupedByLevel.map((group) => (
              <section key={group.level} className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-[var(--line)]">
                  <div className="flex items-center gap-3">
                    <span className="keycap-accent px-2.5 py-0.5 text-xs">
                      {group.meta.badge}
                    </span>
                    <div>
                      <h3 className="font-display font-bold text-xl text-[var(--ink)]">
                        {group.meta.label}
                      </h3>
                      <p className="text-xs text-[var(--text-muted)]">
                        {group.meta.description}
                      </p>
                    </div>
                  </div>
                  <Link
                    to={`/practice?category=${selectedCategory}&level=${group.level}&time=60`}
                    className="keycap px-3 py-1.5 text-xs font-medium"
                  >
                    <span>Practice {group.meta.label}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {group.items.map((item) => {
                    const isMastered = masteredSet.has(item.id);
                    const isBookmarked = bookmarkedSet.has(item.id);
                    return (
                      <article
                        key={item.id}
                        className={`paper-card p-5 flex flex-col justify-between gap-4 transition-colors ${
                          isMastered ? 'border-[var(--success)]/70' : ''
                        }`}
                      >
                        <div className="space-y-3">
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="font-mono-code text-[11px] text-[var(--text-muted)]">
                                  #{String(item.order).padStart(2, '0')}
                                </span>
                                <h4 className="font-display font-bold text-base text-[var(--ink)]">
                                  {item.title}
                                </h4>
                                {isMastered && (
                                  <span className="inline-flex items-center gap-1 text-[11px] font-mono-code font-semibold text-[var(--success)]">
                                    <CheckCircle2 className="w-3.5 h-3.5" />
                                    Mastered
                                  </span>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleCopy(item.id, item.text)}
                                aria-label="Copy snippet"
                                title="Copy to clipboard"
                                className="keycap p-1.5 text-[var(--text-muted)] hover:text-[var(--ink)]"
                              >
                                {copiedId === item.id ? (
                                  <Check className="w-3.5 h-3.5 text-[var(--success)]" />
                                ) : (
                                  <Copy className="w-3.5 h-3.5" />
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={() => toggleBookmark(item.id)}
                                aria-label={isBookmarked ? 'Remove bookmark' : 'Bookmark concept'}
                                aria-pressed={isBookmarked}
                                className={`keycap p-1.5 ${
                                  isBookmarked
                                    ? 'border-[var(--accent)] text-[var(--accent-ink)]'
                                    : 'text-[var(--text-muted)] hover:text-[var(--ink)]'
                                }`}
                              >
                                <Bookmark className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </div>

                          <div className="p-3 rounded-[5px] border border-[var(--line)] bg-[var(--paper)] font-mono-code text-xs sm:text-sm text-[var(--ink)] overflow-x-auto whitespace-pre-wrap break-all">
                            {activeCategoryMeta.promptPrefix && (
                              <span className="text-[var(--text-muted)] mr-2 select-none">
                                {activeCategoryMeta.promptPrefix}
                              </span>
                            )}
                            {item.text}
                          </div>

                          <p className="text-sm text-[var(--ink)] leading-relaxed">
                            {item.explanation}
                          </p>

                          <div className="flex items-start gap-2 text-xs text-[var(--text-muted)]">
                            <Lightbulb className="w-3.5 h-3.5 text-[var(--gold)] shrink-0 mt-0.5" />
                            <span>
                              <strong className="text-[var(--ink)]">Pro tip:</strong>{' '}
                              {item.tip}
                            </span>
                          </div>
                        </div>

                        <div className="pt-3 border-t border-[var(--line)] flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap gap-1.5">
                            {item.tags.map((tag) => (
                              <span
                                key={tag}
                                className="px-2 py-0.5 rounded-[3px] border border-[var(--line)] bg-[var(--paper)] text-[10px] font-mono-code text-[var(--text-muted)]"
                              >
                                #{tag}
                              </span>
                            ))}
                          </div>
                          <Link
                            to={`/practice?drillLine=${item.id}&time=60`}
                            className="keycap px-3 py-1 text-xs font-semibold hover:border-[var(--accent)]"
                          >
                            <Play className="w-3 h-3 text-[var(--accent-ink)]" />
                            <span>Drill this line</span>
                          </Link>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </section>
            ))
          )}
        </div>
      )}

      {/* VIEW 2: INTERACTIVE FLASHCARDS */}
      {viewMode === 'flashcards' && activeFlashcard && (
        <section className="max-w-2xl mx-auto space-y-5">
          <div className="flex items-center justify-between text-xs font-mono-code text-[var(--text-muted)]">
            <span>
              Card {(cardIndex % trackItems.length) + 1} of {trackItems.length} ·{' '}
              {getLevelLabel(activeFlashcard.level)}
            </span>
            <span>Click the card to reveal explanation & pro tip</span>
          </div>

          <button
            type="button"
            onClick={() => setCardFlipped((f) => !f)}
            className="w-full paper-card p-8 sm:p-10 text-left min-h-[280px] flex flex-col justify-between gap-6 cursor-pointer hover:border-[var(--ink)] transition-colors"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="mono-label text-[var(--accent-ink)]">
                {cardFlipped ? 'ANSWER & PRO TIP' : 'WHAT DOES THIS DO?'}
              </span>
              <span className="keycap px-2 py-0.5 text-[10px] uppercase">
                {getLevelLabel(activeFlashcard.level)}
              </span>
            </div>

            {!cardFlipped ? (
              <div className="space-y-4">
                <div className="p-4 rounded-[6px] border border-[var(--line)] bg-[var(--paper)] font-mono-code text-base sm:text-lg text-[var(--ink)] break-all">
                  {activeCategoryMeta.promptPrefix && (
                    <span className="text-[var(--text-muted)] mr-2">
                      {activeCategoryMeta.promptPrefix}
                    </span>
                  )}
                  {activeFlashcard.text}
                </div>
                <p className="text-xs font-mono-code text-[var(--text-muted)]">
                  Hint topic: {activeFlashcard.tags.join(' · ')}
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                <h3 className="h3-display">{activeFlashcard.title}</h3>
                <p className="text-sm sm:text-base text-[var(--ink)] leading-relaxed">
                  {activeFlashcard.explanation}
                </p>
                <div className="flex items-start gap-2 text-xs sm:text-sm text-[var(--text-muted)] pt-1">
                  <Lightbulb className="w-4 h-4 text-[var(--gold)] shrink-0 mt-0.5" />
                  <span>
                    <strong className="text-[var(--ink)]">Pro tip:</strong>{' '}
                    {activeFlashcard.tip}
                  </span>
                </div>
              </div>
            )}

            <div className="text-xs font-mono-code text-[var(--text-muted)]">
              {cardFlipped ? 'Click to flip back' : 'Click to reveal answer →'}
            </div>
          </button>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => {
                setCardIndex((i) => (i - 1 + trackItems.length) % trackItems.length);
                setCardFlipped(false);
              }}
              className="keycap px-4 py-2 text-xs font-medium"
            >
              ← Previous
            </button>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setCardFlipped((f) => !f)}
                className="keycap px-4 py-2 text-xs font-medium"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Flip card</span>
              </button>
              <Link
                to={`/practice?drillLine=${activeFlashcard.id}&time=60`}
                className="keycap-accent px-4 py-2 text-xs uppercase tracking-wider"
              >
                <Play className="w-3.5 h-3.5" />
                <span>Type it</span>
              </Link>
            </div>

            <button
              type="button"
              onClick={() => {
                setCardIndex((i) => (i + 1) % trackItems.length);
                setCardFlipped(false);
              }}
              className="keycap px-4 py-2 text-xs font-medium"
            >
              Next →
            </button>
          </div>
        </section>
      )}

      {/* VIEW 3: INTERACTIVE RECALL QUIZ */}
      {viewMode === 'quiz' && (
        <div className="max-w-3xl mx-auto">
          <RecallQuizCard
            items={trackItems}
            title={`${activeCategoryMeta.name} Recall Quiz`}
            subtitle={`5 multiple-choice questions drawn from ${activeCategoryMeta.name} (${
              selectedLevel === 'all' ? 'Beginner to Advanced' : getLevelLabel(selectedLevel)
            }). Score 100% to earn the Quiz Ace badge!`}
            maxQuestions={5}
            seedOffset={selectedCategory.length * 41 + codeLanguage.length * 19}
          />
        </div>
      )}
    </div>
  );
};
