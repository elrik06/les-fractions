import React, { useState } from 'react';
import { BookOpenCheck, CheckCheck, ChevronLeft, ChevronRight, RotateCcw } from 'lucide-react';
import { Lesson, UserAnswerState } from '../types/fractions';
import { checkQuestionAnswer, isAnswerFilled } from '../utils/grading';
import { MathText } from './MathText';
import { QuestionCard } from './QuestionCard';

interface ExercisesViewProps {
  lesson: Lesson;
  answers: Record<string, UserAnswerState>;
  activeExerciseIndex: number;
  onSelectExercise: (index: number) => void;
  onUpdateAnswer: (questionId: string, patch: Partial<UserAnswerState>) => void;
  onCheckMany: (updates: Record<string, UserAnswerState>) => void;
  onResetExercise: (questionIds: string[]) => void;
  onOpenSolutions: () => void;
}

export const ExercisesView: React.FC<ExercisesViewProps> = ({
  lesson,
  answers,
  activeExerciseIndex,
  onSelectExercise,
  onUpdateAnswer,
  onCheckMany,
  onResetExercise,
  onOpenSolutions,
}) => {
  const [hintsOpen, setHintsOpen] = useState<Record<string, boolean>>({});
  const [solutionsOpen, setSolutionsOpen] = useState<Record<string, boolean>>({});

  const exercise = lesson.exercises[activeExerciseIndex] ?? lesson.exercises[0];

  const getExScore = (exIdx: number) => {
    const ex = lesson.exercises[exIdx];
    const correct = ex.questions.filter((q) => answers[q.id]?.checked && answers[q.id]?.isCorrect).length;
    return { correct, total: ex.questions.length };
  };

  const handleCheckAll = () => {
    const updates: Record<string, UserAnswerState> = {};
    exercise.questions.forEach((q) => {
      const current = answers[q.id] ?? {};
      if (isAnswerFilled(q, current)) {
        updates[q.id] = {
          ...current,
          checked: true,
          isCorrect: checkQuestionAnswer(q, current),
        };
      }
    });
    onCheckMany(updates);
  };

  const handleShowAllSolutions = () => {
    const allShown = exercise.questions.every((q) => solutionsOpen[q.id]);
    const next: Record<string, boolean> = { ...solutionsOpen };
    exercise.questions.forEach((q) => {
      next[q.id] = !allShown;
    });
    setSolutionsOpen(next);
  };

  const handleReset = () => {
    const ids = exercise.questions.map((q) => q.id);
    onResetExercise(ids);
    const nextHints = { ...hintsOpen };
    const nextSols = { ...solutionsOpen };
    ids.forEach((id) => {
      delete nextHints[id];
      delete nextSols[id];
    });
    setHintsOpen(nextHints);
    setSolutionsOpen(nextSols);
  };

  const activeScore = getExScore(activeExerciseIndex);
  const allSolutionsShown = exercise.questions.every((q) => solutionsOpen[q.id]);

  return (
    <div className="space-y-8">
      {/* Exercise switcher strip */}
      <nav aria-label="Liste des exercices" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-2.5">
        {lesson.exercises.map((ex, idx) => {
          const active = idx === activeExerciseIndex;
          const score = getExScore(idx);
          return (
            <button
              key={ex.id}
              type="button"
              onClick={() => onSelectExercise(idx)}
              className={`text-left rounded-xl border p-3.5 transition-colors cursor-pointer ${
                active
                  ? 'bg-[var(--accent)] border-[var(--accent)] text-white'
                  : 'bg-[var(--bg-surface)] border-[var(--border-main)] text-[var(--text-primary)] hover:border-[var(--border-strong)]'
              }`}
            >
              <div className="flex items-center justify-between gap-2 text-xs mb-1">
                <span className={active ? 'text-white/80 font-medium' : 'text-[var(--text-muted)] font-medium'}>
                  Exercice {ex.number}
                </span>
                <span
                  className={`font-mono tabular-nums font-semibold ${
                    active
                      ? 'text-white'
                      : score.correct === score.total
                        ? 'text-[var(--ok-text)]'
                        : 'text-[var(--text-secondary)]'
                  }`}
                >
                  {score.correct}/{score.total}
                </span>
              </div>
              <p className={`text-sm font-semibold line-clamp-2 leading-snug ${active ? 'text-white' : 'text-[var(--text-primary)]'}`}>
                {ex.title}
              </p>
            </button>
          );
        })}
      </nav>

      {/* Active Exercise Header */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-5 border-b border-[var(--border-main)]">
        <div className="space-y-1.5 max-w-2xl">
          <p className="text-xs font-medium text-[var(--text-muted)]">
            Exercice {exercise.number} sur 5 ·{' '}
            <MathText text={exercise.skill} fracSize="sm" /> ·{' '}
            <span className="font-mono tabular-nums text-[var(--text-primary)]">
              {activeScore.correct}/{activeScore.total} réussies
            </span>
          </p>
          <h2 className="font-display text-2xl md:text-3xl font-semibold text-[var(--text-primary)]">
            {exercise.title}
          </h2>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">{exercise.instructions}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={handleCheckAll}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[var(--btn-dark-text)] bg-[var(--btn-dark-bg)] rounded-lg hover:bg-[var(--btn-dark-hover)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <CheckCheck className="w-4 h-4" />
            Tout vérifier
          </button>
          <button
            type="button"
            onClick={handleShowAllSolutions}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium text-[var(--accent)] bg-[var(--bg-surface)] border border-[var(--border-main)] rounded-lg hover:border-[var(--accent)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BookOpenCheck className="w-4 h-4" />
            {allSolutionsShown ? 'Masquer corrigés' : 'Voir les 5 corrigés'}
          </button>
          <button
            type="button"
            onClick={handleReset}
            className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Réinitialiser
          </button>
        </div>
      </div>

      {/* The 5 Questions */}
      <div className="space-y-4">
        {exercise.questions.map((q, qIdx) => {
          const current = answers[q.id] ?? {};
          return (
            <QuestionCard
              key={q.id}
              index={qIdx}
              question={q}
              answer={current}
              showHint={Boolean(hintsOpen[q.id])}
              showSolution={Boolean(solutionsOpen[q.id])}
              onUpdateAnswer={(patch) => onUpdateAnswer(q.id, patch)}
              onCheck={() => {
                const ok = checkQuestionAnswer(q, current);
                onUpdateAnswer(q.id, { checked: true, isCorrect: ok });
                if (!ok) {
                  setHintsOpen((prev) => ({ ...prev, [q.id]: true }));
                }
              }}
              onToggleHint={() =>
                setHintsOpen((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
              }
              onToggleSolution={() =>
                setSolutionsOpen((prev) => ({ ...prev, [q.id]: !prev[q.id] }))
              }
            />
          );
        })}
      </div>

      {/* Bottom exercise navigation */}
      <div className="flex flex-wrap items-center justify-between gap-4 pt-6 border-t border-[var(--border-main)]">
        <button
          type="button"
          onClick={() => onSelectExercise(Math.max(0, activeExerciseIndex - 1))}
          disabled={activeExerciseIndex === 0}
          className={`inline-flex items-center gap-1.5 px-4 py-2.5 text-sm font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 ${
            activeExerciseIndex === 0
              ? 'border-[var(--border-main)] text-[var(--text-muted)] cursor-not-allowed'
              : 'border-[var(--border-strong)] bg-[var(--bg-surface)] text-[var(--text-primary)] hover:bg-[var(--bg-subtle)] cursor-pointer'
          }`}
        >
          <ChevronLeft className="w-4 h-4" />
          Exercice précédent
        </button>

        {activeExerciseIndex < lesson.exercises.length - 1 ? (
          <button
            type="button"
            onClick={() => {
              onSelectExercise(activeExerciseIndex + 1);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-medium rounded-lg bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Exercice suivant ({activeExerciseIndex + 2}/5)
            <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            type="button"
            onClick={onOpenSolutions}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 text-sm font-medium rounded-lg bg-[var(--btn-dark-bg)] text-[var(--btn-dark-text)] hover:bg-[var(--btn-dark-hover)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <BookOpenCheck className="w-4 h-4" />
            Consulter tous les corrigés détaillés
          </button>
        )}
      </div>
    </div>
  );
};
