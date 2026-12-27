import React from 'react';
import { Printer } from 'lucide-react';
import { Lesson } from '../types/fractions';
import { formatExpectedAnswer } from '../utils/grading';
import { VisualRenderer } from './FractionVisuals';
import { MathText } from './MathText';

export const SolutionsView: React.FC<{ lesson: Lesson }> = ({ lesson }) => {
  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-5 border-b border-[var(--border-main)]">
        <div className="space-y-1">
          <p className="text-xs text-[var(--text-muted)]">
            {lesson.levelLabel} · 5 exercices · 25 corrigés détaillés
          </p>
          <h2 className="font-display text-2xl md:text-3xl font-semibold text-[var(--text-primary)]">
            Corrigés détaillés — {lesson.title}
          </h2>
          <p className="text-sm text-[var(--text-secondary)]">
            Toutes les étapes de raisonnement, les égalités de fractions et les phrases de verbalisation recommandées par le programme.
          </p>
        </div>

        <button
          type="button"
          onClick={() => window.print()}
          className="no-print inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-[var(--btn-dark-text)] bg-[var(--btn-dark-bg)] rounded-lg hover:bg-[var(--btn-dark-hover)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Printer className="w-4 h-4" />
          Imprimer les corrigés
        </button>
      </div>

      <div className="space-y-10">
        {lesson.exercises.map((exercise) => (
          <section key={exercise.id} className="space-y-4">
            <div className="pb-2 border-b border-[var(--border-main)]">
              <h3 className="font-display text-xl font-semibold text-[var(--text-primary)]">
                Exercice {exercise.number}. {exercise.title}
              </h3>
              <p className="text-xs text-[var(--text-muted)] mt-0.5">
                Compétence : <MathText text={exercise.skill} fracSize="sm" />
              </p>
            </div>

            <div className="divide-y divide-[var(--border-main)] bg-[var(--bg-surface)] border border-[var(--border-main)] rounded-xl">
              {exercise.questions.map((q, qIdx) => (
                <article
                  key={q.id}
                  className="p-5 md:p-6 space-y-3 print-break-inside-avoid"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-xs font-mono tabular-nums font-semibold text-[var(--text-muted)]">
                      Question {exercise.number}.{qIdx + 1}
                    </p>
                    <p className="text-xs text-[var(--text-secondary)]">
                      Réponse :{' '}
                      <strong className="text-[var(--ok-text)] font-semibold">
                        <MathText text={formatExpectedAnswer(q)} fracSize="sm" />
                      </strong>
                    </p>
                  </div>

                  <p className="text-[15px] font-medium text-[var(--text-primary)] leading-relaxed">
                    <MathText text={q.prompt} />
                  </p>

                  {q.visual && (
                    <div className="py-2 flex justify-start max-w-md">
                      <VisualRenderer spec={q.visual} />
                    </div>
                  )}

                  <div className="bg-[var(--bg-subtle)] rounded-lg p-4 space-y-2">
                    <p className="text-sm font-semibold text-[var(--text-primary)]">
                      <MathText text={q.solutionTitle} />
                    </p>
                    <ol className="space-y-1 text-sm text-[var(--text-secondary)] list-decimal list-inside leading-relaxed">
                      {q.solutionSteps.map((step, i) => (
                        <li key={i}>
                          <MathText text={step} />
                        </li>
                      ))}
                    </ol>
                    {q.verbalization && (
                      <p className="text-xs italic text-[var(--text-muted)] pt-1.5 border-t border-[var(--border-main)]">
                        Verbalisation : {q.verbalization}
                      </p>
                    )}
                  </div>
                </article>
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
};
