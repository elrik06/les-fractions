/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { BookOpen, Contrast, FileText, Moon, Sun } from 'lucide-react';
import { ExercisesView } from './components/ExercisesView';
import { LessonView } from './components/LessonView';
import { SolutionsView } from './components/SolutionsView';
import { LESSONS, LESSON_MAP } from './data/lessons';
import { LevelId, UserAnswerState } from './types/fractions';

type ViewMode = 'lesson' | 'exercises' | 'solutions';
type ThemeMode = 'light' | 'gray' | 'dark';

const STORAGE_KEY = 'cahier-des-fractions-progress-v1';
const THEME_KEY = 'cahier-des-fractions-theme';
const PDF_URL = './assets/aistudio/les-fractionsv2pdf-111831_03708bd4.pdf';

function loadProgress(): Record<string, UserAnswerState> {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function loadTheme(): ThemeMode {
  try {
    const raw = window.localStorage.getItem(THEME_KEY);
    if (raw === 'gray' || raw === 'dark' || raw === 'light') return raw;
    return 'light';
  } catch {
    return 'light';
  }
}

export default function App() {
  const [activeLevel, setActiveLevel] = useState<LevelId>('ce1');
  const [viewMode, setViewMode] = useState<ViewMode>('lesson');
  const [theme, setTheme] = useState<ThemeMode>(() => loadTheme());
  const [activeExerciseByLevel, setActiveExerciseByLevel] = useState<Record<LevelId, number>>({
    ce1: 0,
    ce2: 0,
    cm1: 0,
    cm2: 0,
  });
  const [answers, setAnswers] = useState<Record<string, UserAnswerState>>(() => loadProgress());

  useEffect(() => {
    const root = document.documentElement;
    root.classList.remove('theme-gray', 'theme-dark');
    if (theme === 'gray') root.classList.add('theme-gray');
    if (theme === 'dark') root.classList.add('theme-dark');
    try {
      window.localStorage.setItem(THEME_KEY, theme);
    } catch {
      // Ignore storage errors
    }
  }, [theme]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(answers));
    } catch {
      // Ignore storage quota errors in restricted sandboxes
    }
  }, [answers]);

  const lesson = LESSON_MAP[activeLevel];

  const levelStats = useMemo(() => {
    const allIds = lesson.exercises.flatMap((ex) => ex.questions.map((q) => q.id));
    const solved = allIds.filter((id) => answers[id]?.checked && answers[id]?.isCorrect).length;
    return { solved, total: allIds.length, pct: allIds.length ? Math.round((solved / allIds.length) * 100) : 0 };
  }, [lesson, answers]);

  const totalGlobalStats = useMemo(() => {
    const allIds = LESSONS.flatMap((l) => l.exercises.flatMap((ex) => ex.questions.map((q) => q.id)));
    const solved = allIds.filter((id) => answers[id]?.checked && answers[id]?.isCorrect).length;
    return { solved, total: allIds.length };
  }, [answers]);

  const handleSelectLevel = (level: LevelId) => {
    setActiveLevel(level);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleUpdateAnswer = (questionId: string, patch: Partial<UserAnswerState>) => {
    setAnswers((prev) => ({
      ...prev,
      [questionId]: {
        ...(prev[questionId] ?? {}),
        ...patch,
      },
    }));
  };

  const handleCheckMany = (updates: Record<string, UserAnswerState>) => {
    setAnswers((prev) => ({ ...prev, ...updates }));
  };

  const handleResetExercise = (questionIds: string[]) => {
    setAnswers((prev) => {
      const next = { ...prev };
      questionIds.forEach((id) => {
        delete next[id];
      });
      return next;
    });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[var(--bg-canvas)] text-[var(--text-primary)]">
      {/* Top Bar Contract: strictly 3 zones separated by gap-8 */}
      <header className="sticky top-0 z-30 bg-[var(--bg-header)] backdrop-blur-sm border-b border-[var(--border-main)]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single-line display wordmark */}
          <button
            type="button"
            onClick={() => {
              setViewMode('lesson');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="font-display text-lg sm:text-xl font-semibold tracking-tight text-[var(--text-primary)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Cahier des Fractions
          </button>

          {/* Zone 2: 4 clean single-line navigation links */}
          <nav aria-label="Niveaux scolaires" className="hidden md:flex items-center gap-7">
            {LESSONS.map((l) => {
              const isActive = l.id === activeLevel;
              return (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => handleSelectLevel(l.id)}
                  className={`py-1 text-sm font-medium transition-colors border-b-2 whitespace-nowrap shrink-0 cursor-pointer ${
                    isActive
                      ? 'text-[var(--accent)] border-[var(--accent)]'
                      : 'text-[var(--text-secondary)] border-transparent hover:text-[var(--text-primary)]'
                  }`}
                >
                  {l.levelLabel}
                </button>
              );
            })}
          </nav>

          {/* Zone 3: 1 primary action */}
          <button
            type="button"
            onClick={() => {
              setViewMode('exercises');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="px-4 py-2 text-sm font-medium text-white bg-[var(--accent)] rounded-lg hover:bg-[var(--accent-hover)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Exercices
          </button>
        </div>
      </header>

      <main className="flex-1 max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 md:py-12 space-y-8">
        {/* Mobile level switcher */}
        <div className="no-print flex md:hidden items-center gap-1 p-1 bg-[var(--bg-segmented)] rounded-lg">
          {LESSONS.map((l) => {
            const active = l.id === activeLevel;
            return (
              <button
                key={l.id}
                type="button"
                onClick={() => handleSelectLevel(l.id)}
                className={`flex-1 py-2 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[var(--bg-surface)] text-[var(--accent)] shadow-xs'
                    : 'text-[var(--text-secondary)]'
                }`}
              >
                {l.levelLabel}
              </button>
            );
          })}
        </div>

        {/* Lesson Editorial Header */}
        <section className="space-y-6 pb-8 border-b border-[var(--border-main)]">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
            <div className="space-y-2.5 max-w-3xl">
              <p className="text-xs font-medium text-[var(--text-muted)]">
                Leçon {lesson.code} · {lesson.levelLabel} · {lesson.cycleLabel} · {lesson.boReference} · {lesson.pdfPages}
              </p>
              <h1 className="font-display text-3xl sm:text-4xl lg:text-[2.65rem] font-semibold leading-[1.12] tracking-tight text-[var(--text-primary)]">
                {lesson.title}
              </h1>
              <p className="text-[15px] md:text-base text-[var(--text-secondary)] leading-relaxed max-w-2xl">
                {lesson.subtitle}
              </p>
            </div>

            {/* Quiet tabular progress readout */}
            <div className="lg:w-64 shrink-0 space-y-2">
              <div className="flex items-baseline justify-between text-xs">
                <span className="text-[var(--text-muted)] font-medium">
                  Progression {lesson.levelLabel}
                </span>
                <span className="font-mono tabular-nums font-semibold text-[var(--text-primary)]">
                  {levelStats.solved} / {levelStats.total}
                </span>
              </div>
              <div className="h-1.5 w-full bg-[var(--bg-segmented)] rounded-full overflow-hidden">
                <div
                  className="h-full bg-[var(--accent)] rounded-full transition-all duration-300"
                  style={{ width: `${levelStats.pct}%` }}
                />
              </div>
              <p className="text-[11px] text-[var(--text-muted)] font-mono tabular-nums">
                Total du cahier : {totalGlobalStats.solved} / {totalGlobalStats.total} questions
              </p>
            </div>
          </div>

          {/* Interactive View Mode & Theme Toolbar */}
          <div className="no-print flex flex-wrap items-center justify-between gap-4">
            <div
              role="tablist"
              aria-label="Sections de la leçon"
              className="inline-flex items-center gap-1 p-1 bg-[var(--bg-segmented)] rounded-lg"
            >
              {(
                [
                  { id: 'lesson', label: 'Leçon illustrée' },
                  { id: 'exercises', label: 'Exercices (25)' },
                  { id: 'solutions', label: 'Corrigés détaillés' },
                ] as const
              ).map((tab) => {
                const active = viewMode === tab.id;
                return (
                  <button
                    key={tab.id}
                    role="tab"
                    type="button"
                    aria-selected={active}
                    onClick={() => setViewMode(tab.id)}
                    className={`px-3.5 sm:px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                        : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-4">
              {/* Theme Switcher: Clair | Gris | Sombre */}
              <div
                role="radiogroup"
                aria-label="Thème d’affichage"
                className="inline-flex items-center gap-1 p-1 bg-[var(--bg-segmented)] rounded-lg"
              >
                {(
                  [
                    { id: 'light', label: 'Clair', Icon: Sun },
                    { id: 'gray', label: 'Gris', Icon: Contrast },
                    { id: 'dark', label: 'Sombre', Icon: Moon },
                  ] as const
                ).map(({ id, label, Icon }) => {
                  const active = theme === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => setTheme(id)}
                      className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                          : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                      }`}
                    >
                      <Icon className="w-3.5 h-3.5" />
                      {label}
                    </button>
                  );
                })}
              </div>

              <a
                href={PDF_URL}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--accent)] transition-colors whitespace-nowrap shrink-0"
              >
                <FileText className="w-3.5 h-3.5" />
                PDF source
              </a>
            </div>
          </div>
        </section>

        {/* Main Content Area */}
        {viewMode === 'lesson' && (
          <LessonView
            lesson={lesson}
            onStartExercises={() => {
              setViewMode('exercises');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {viewMode === 'exercises' && (
          <ExercisesView
            lesson={lesson}
            answers={answers}
            activeExerciseIndex={activeExerciseByLevel[activeLevel]}
            onSelectExercise={(idx) =>
              setActiveExerciseByLevel((prev) => ({ ...prev, [activeLevel]: idx }))
            }
            onUpdateAnswer={handleUpdateAnswer}
            onCheckMany={handleCheckMany}
            onResetExercise={handleResetExercise}
            onOpenSolutions={() => {
              setViewMode('solutions');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {viewMode === 'solutions' && <SolutionsView lesson={lesson} />}
      </main>

      {/* Quiet Editorial Footer */}
      <footer className="no-print border-t border-[var(--border-main)] bg-[var(--bg-surface)] mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[var(--text-muted)]">
          <div className="flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-[var(--text-muted)] shrink-0" />
            <span>
              4 leçons (CE1 au CM2) · 20 exercices · 100 questions avec corrigés détaillés
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span>Programmes 2024–2025</span>
            <span aria-hidden="true">·</span>
            <a
              href={PDF_URL}
              target="_blank"
              rel="noreferrer"
              className="hover:text-[var(--text-primary)] underline underline-offset-2"
            >
              Document de référence (PDF)
            </a>
          </div>
        </div>
      </footer>
    </div>
  );
}
