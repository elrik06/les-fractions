import React from 'react';
import { ArrowRight } from 'lucide-react';
import { Lesson } from '../types/fractions';
import { VisualRenderer } from './FractionVisuals';
import { InteractiveLab } from './InteractiveLab';
import { MathText } from './MathText';

interface LessonViewProps {
  lesson: Lesson;
  onStartExercises: () => void;
}

export const LessonView: React.FC<LessonViewProps> = ({ lesson, onStartExercises }) => {
  return (
    <div className="space-y-10">
      {/* Objectives */}
      <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-8 border-b border-[var(--border-main)]">
        <div className="lg:col-span-4 space-y-2">
          <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
            Objectifs du niveau
          </h2>
          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            {lesson.denominatorScope}
          </p>
        </div>
        <div className="lg:col-span-8">
          <ul className="space-y-2.5 text-[15px] text-[var(--text-primary)] leading-relaxed">
            {lesson.objectives.map((obj, idx) => (
              <li key={idx} className="flex items-start gap-3">
                <span className="font-mono tabular-nums text-xs font-semibold text-[var(--accent)] mt-1 shrink-0">
                  0{idx + 1}.
                </span>
                <span>
                  <MathText text={obj} />
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Interactive Simulation Lab */}
      <InteractiveLab level={lesson.id} />

      {/* Core Lesson Sections */}
      <div className="space-y-10">
        {lesson.sections.map((section) => (
          <section
            key={section.id}
            className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-10 border-b border-[var(--border-main)]"
          >
            <div className="lg:col-span-5 space-y-4">
              <h2 className="font-display text-2xl font-semibold text-[var(--text-primary)]">
                {section.title}
              </h2>
              <p className="text-[15px] leading-relaxed text-[var(--text-primary)] bg-[var(--bg-surface)] border border-[var(--border-main)] rounded-xl p-4">
                <MathText text={section.keyRule} />
              </p>
              <ul className="space-y-2.5 text-sm text-[var(--text-secondary)] leading-relaxed">
                {section.bullets.map((b, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="text-[var(--text-muted)] mt-0.5 shrink-0">—</span>
                    <span>
                      <MathText text={b} />
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-7 space-y-4">
              {section.examples?.map((ex, i) => (
                <figure
                  key={i}
                  className="bg-[var(--bg-surface)] border border-[var(--border-main)] rounded-xl p-5 space-y-4"
                >
                  {ex.visual && (
                    <div className="flex justify-center bg-[var(--bg-subtle)] rounded-lg p-4 overflow-x-auto">
                      <VisualRenderer spec={ex.visual} />
                    </div>
                  )}
                  <figcaption className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2 pt-1">
                    <span className="text-sm text-[var(--text-secondary)]">
                      <MathText text={ex.caption} />
                    </span>
                    <span className="text-sm font-mono tabular-nums font-medium text-[var(--accent)] shrink-0">
                      <MathText text={ex.math} fracSize="sm" />
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
          </section>
        ))}
      </div>

      {/* Transition CTA to exercises */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[var(--bg-surface)] border border-[var(--border-main)] rounded-xl p-6">
        <div className="space-y-1">
          <h3 className="font-display text-xl font-semibold text-[var(--text-primary)]">
            Prêt à t’entraîner sur le {lesson.levelLabel} ?
          </h3>
          <p className="text-sm text-[var(--text-secondary)]">
            5 exercices progressifs de 5 questions chacun (25 questions), avec indices et corrigés détaillés.
          </p>
        </div>
        <button
          type="button"
          onClick={onStartExercises}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium text-white bg-[var(--accent)] rounded-lg hover:bg-[var(--accent-hover)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          Faire les 5 exercices
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
