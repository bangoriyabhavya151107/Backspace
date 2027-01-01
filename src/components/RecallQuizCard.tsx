import React, { useMemo, useState } from 'react';
import { Award, Brain, CheckCircle2, Lightbulb, RefreshCw, XCircle } from 'lucide-react';
import {
  buildRecallQuiz,
  getLevelLabel,
  type ContentItem,
} from '../data/content';
import { QUIZ_XP_PER_CORRECT } from '../engine/scoring';
import { useApp } from '../context/AppContext';

interface RecallQuizCardProps {
  items: ContentItem[];
  title?: string;
  subtitle?: string;
  maxQuestions?: number;
  seedOffset?: number;
  onReset?: () => void;
}

export const RecallQuizCard: React.FC<RecallQuizCardProps> = ({
  items,
  title = 'Quick Recall Quiz',
  subtitle = 'Test your memory of the commands you just practiced and earn bonus XP.',
  maxQuestions = 3,
  seedOffset = 0,
  onReset,
}) => {
  const { recordQuizResult } = useApp();
  const [round, setRound] = useState(0);

  const questions = useMemo(
    () => buildRecallQuiz(items, maxQuestions, seedOffset + round * 131),
    [items, maxQuestions, seedOffset, round]
  );

  const [currentIdx, setCurrentIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<string | null>(null);
  const [correctCount, setCorrectCount] = useState(0);
  const [finished, setFinished] = useState(false);
  const [earnedXp, setEarnedXp] = useState(0);

  if (questions.length === 0) return null;

  const current = questions[currentIdx];
  const isAnswered = selectedOption !== null;
  const isCorrect = selectedOption === current.correctOption;

  const handleSelect = (option: string) => {
    if (isAnswered) return;
    setSelectedOption(option);
    if (option === current.correctOption) {
      setCorrectCount((c) => c + 1);
    }
  };

  const handleNext = () => {
    if (currentIdx + 1 >= questions.length) {
      const finalCorrect = correctCount;
      setFinished(true);
      const outcome = recordQuizResult(finalCorrect, questions.length);
      setEarnedXp(outcome.xpEarned);
    } else {
      setCurrentIdx((i) => i + 1);
      setSelectedOption(null);
    }
  };

  const handleRestart = () => {
    setRound((r) => r + 1);
    setCurrentIdx(0);
    setSelectedOption(null);
    setCorrectCount(0);
    setFinished(false);
    setEarnedXp(0);
    onReset?.();
  };

  return (
    <section className="paper-card p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--line)] pb-4">
        <div>
          <span className="mono-label text-[var(--accent-ink)] flex items-center gap-1.5">
            <Brain className="w-3.5 h-3.5" />
            <span>ACTIVE RECALL · +{QUIZ_XP_PER_CORRECT} XP / ANSWER</span>
          </span>
          <h2 className="h3-display mt-1">{title}</h2>
          <p className="text-sm text-[var(--text-muted)] mt-0.5">{subtitle}</p>
        </div>

        {!finished && (
          <span className="keycap px-3 py-1 text-xs tabular-nums">
            Q {currentIdx + 1} / {questions.length}
          </span>
        )}
      </div>

      {finished ? (
        <div className="py-6 text-center space-y-4">
          <div className="keycap-accent w-16 h-16 mx-auto text-xl font-display font-extrabold">
            {correctCount}/{questions.length}
          </div>
          <div>
            <h3 className="h3-display">
              {correctCount === questions.length
                ? 'Perfect Recall!'
                : correctCount >= Math.ceil(questions.length / 2)
                ? 'Solid Retention!'
                : 'Good Warmup — Try Again!'}
            </h3>
            <p className="text-sm text-[var(--text-muted)] mt-1">
              You earned{' '}
              <strong className="text-[var(--accent-ink)]">+{earnedXp} XP</strong>{' '}
              {correctCount === questions.length && (
                <span className="inline-flex items-center gap-1 text-[var(--ink)] font-medium ml-1">
                  <Award className="w-3.5 h-3.5 text-[var(--accent-ink)]" />
                  Quiz Ace unlocked!
                </span>
              )}
            </p>
          </div>
          <button
            type="button"
            onClick={handleRestart}
            className="keycap px-4 py-2 text-xs font-semibold"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>New Quiz Round</span>
          </button>
        </div>
      ) : (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            <span className="keycap px-2 py-0.5 text-[10px] uppercase">
              {current.category}
            </span>
            <span className="keycap px-2 py-0.5 text-[10px] uppercase">
              {getLevelLabel(current.level)}
            </span>
          </div>

          <p className="text-base font-medium text-[var(--ink)] leading-relaxed">
            {current.prompt}
          </p>

          {current.codeSnippet && (
            <div className="p-4 rounded-[6px] border border-[var(--line)] bg-[var(--paper)] font-mono-code text-sm sm:text-base text-[var(--ink)] overflow-x-auto">
              {current.codeSnippet}
            </div>
          )}

          <div className="grid grid-cols-1 gap-2.5">
            {current.options.map((opt, idx) => {
              const isChosen = selectedOption === opt;
              const isAnswer = opt === current.correctOption;

              let stateClasses =
                'border-[var(--line)] bg-[var(--paper)] text-[var(--ink)] hover:border-[var(--ink)]';
              if (isAnswered) {
                if (isAnswer) {
                  stateClasses =
                    'border-[var(--success)] bg-[var(--success)]/10 text-[var(--ink)]';
                } else if (isChosen && !isAnswer) {
                  stateClasses =
                    'border-[var(--error)] bg-[var(--error)]/10 text-[var(--ink)]';
                } else {
                  stateClasses =
                    'border-[var(--line)] bg-[var(--paper)] text-[var(--text-muted)] opacity-60';
                }
              }

              return (
                <button
                  key={`${current.id}-opt-${idx}`}
                  type="button"
                  disabled={isAnswered}
                  onClick={() => handleSelect(opt)}
                  className={`w-full text-left p-3.5 rounded-[6px] border transition-colors flex items-start gap-3 ${
                    current.codeSnippet ? 'text-sm' : 'font-mono-code text-xs sm:text-sm'
                  } ${stateClasses}`}
                >
                  <span className="keycap px-1.5 py-0.5 text-[11px] shrink-0">
                    {String.fromCharCode(65 + idx)}
                  </span>
                  <span className="flex-1 break-words">{opt}</span>
                  {isAnswered && isAnswer && (
                    <CheckCircle2 className="w-4 h-4 text-[var(--success)] shrink-0 mt-0.5" />
                  )}
                  {isAnswered && isChosen && !isAnswer && (
                    <XCircle className="w-4 h-4 text-[var(--error)] shrink-0 mt-0.5" />
                  )}
                </button>
              );
            })}
          </div>

          {isAnswered && (
            <div className="p-4 rounded-[6px] border border-[var(--line)] bg-[var(--card)] space-y-2">
              <div className="text-xs font-mono-code font-semibold">
                {isCorrect ? (
                  <span className="text-[var(--success)]">
                    Correct! +{QUIZ_XP_PER_CORRECT} XP
                  </span>
                ) : (
                  <span className="text-[var(--error)]">Not quite — review below:</span>
                )}
              </div>
              <p className="text-sm text-[var(--ink)]">{current.explanation}</p>
              <div className="flex items-start gap-2 text-xs text-[var(--text-muted)]">
                <Lightbulb className="w-3.5 h-3.5 text-[var(--gold)] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[var(--ink)]">Pro tip:</strong> {current.tip}
                </span>
              </div>
              <div className="pt-2 flex justify-end">
                <button
                  type="button"
                  onClick={handleNext}
                  className="keycap-accent px-5 py-2 text-xs uppercase tracking-wider"
                >
                  {currentIdx + 1 >= questions.length ? 'Finish Quiz' : 'Next Question →'}
                </button>
              </div>
            </div>
          )}
        </div>
      )}
    </section>
  );
};
