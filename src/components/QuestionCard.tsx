import React from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  HelpCircle,
  XCircle,
} from 'lucide-react';
import { Question, UserAnswerState } from '../types/fractions';
import { formatExpectedAnswer, isAnswerFilled } from '../utils/grading';
import { VisualRenderer } from './FractionVisuals';
import { Frac, MathText } from './MathText';

interface QuestionCardProps {
  index: number;
  question: Question;
  answer: UserAnswerState;
  showHint: boolean;
  showSolution: boolean;
  onUpdateAnswer: (patch: Partial<UserAnswerState>) => void;
  onCheck: () => void;
  onToggleHint: () => void;
  onToggleSolution: () => void;
}

export const QuestionCard: React.FC<QuestionCardProps> = ({
  index,
  question,
  answer,
  showHint,
  showSolution,
  onUpdateAnswer,
  onCheck,
  onToggleHint,
  onToggleSolution,
}) => {
  const filled = isAnswerFilled(question, answer);

  const inputBase =
    'bg-[var(--bg-surface)] text-[var(--text-primary)] border border-[var(--border-strong)] rounded-md focus:outline-none focus:ring-2 focus:ring-[var(--accent)] focus:border-[var(--accent)] placeholder:text-[var(--text-muted)]';

  const renderInput = () => {
    switch (question.type) {
      case 'mcq':
        return (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-w-xl">
            {question.options.map((opt) => {
              const selected = answer.mcq === opt.id;
              const isCorrectOption = answer.checked && opt.id === question.correctOptionId;
              const isWrongSelected = answer.checked && selected && opt.id !== question.correctOptionId;

              let styleClass =
                'bg-[var(--bg-surface)] border-[var(--border-main)] text-[var(--text-primary)] hover:border-[var(--border-strong)]';
              if (isCorrectOption) {
                styleClass = 'bg-[var(--ok-bg)] border-[var(--ok-border)] text-[var(--ok-text)]';
              } else if (isWrongSelected) {
                styleClass = 'bg-[var(--err-bg)] border-[var(--err-border)] text-[var(--err-text)]';
              } else if (selected) {
                styleClass =
                  'bg-[var(--accent-soft)] border-[var(--accent)] text-[var(--accent-soft-text)]';
              }

              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() =>
                    onUpdateAnswer({ mcq: opt.id, checked: false, isCorrect: undefined })
                  }
                  className={`flex items-center justify-between gap-3 px-4 py-3 text-left text-sm font-medium rounded-lg border transition-colors cursor-pointer min-h-[48px] ${styleClass}`}
                >
                  <span className="flex items-center gap-2.5">
                    <span className="font-mono text-xs uppercase opacity-70">
                      {opt.id}.
                    </span>
                    <MathText text={opt.label} />
                  </span>
                  {isCorrectOption && (
                    <CheckCircle2 className="w-4 h-4 text-[var(--ok-text)] shrink-0" />
                  )}
                  {isWrongSelected && (
                    <XCircle className="w-4 h-4 text-[var(--err-text)] shrink-0" />
                  )}
                </button>
              );
            })}
          </div>
        );

      case 'fraction':
        return (
          <div className="flex items-center gap-3 flex-wrap">
            <div className="inline-flex flex-col items-center gap-1.5 bg-[var(--bg-subtle)] border border-[var(--border-main)] rounded-lg px-4 py-3">
              <input
                type="text"
                inputMode="numeric"
                aria-label="Numérateur"
                placeholder="?"
                value={answer.num ?? ''}
                onChange={(e) =>
                  onUpdateAnswer({ num: e.target.value, checked: false, isCorrect: undefined })
                }
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && filled) onCheck();
                }}
                className={`w-16 h-10 text-center font-mono tabular-nums text-base font-semibold ${inputBase}`}
              />
              <div className="w-18 h-[2px] bg-[var(--text-primary)] rounded-full" />
              <input
                type="text"
                inputMode="numeric"
                aria-label="Dénominateur"
                placeholder="?"
                value={answer.den ?? ''}
                onChange={(e) =>
                  onUpdateAnswer({ den: e.target.value, checked: false, isCorrect: undefined })
                }
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && filled) onCheck();
                }}
                className={`w-16 h-10 text-center font-mono tabular-nums text-base font-semibold ${inputBase}`}
              />
            </div>
            {question.unitSuffix && (
              <span className="text-sm font-medium text-[var(--text-secondary)]">
                {question.unitSuffix}
              </span>
            )}
            <span className="text-xs text-[var(--text-muted)]">
              {question.requireExactDen
                ? '(numérateur en haut, dénominateur en bas)'
                : '(toute fraction équivalente est acceptée)'}
            </span>
          </div>
        );

      case 'mixed':
        return (
          <div className="flex items-center gap-3 flex-wrap">
            <div className="inline-flex items-center gap-2.5 bg-[var(--bg-subtle)] border border-[var(--border-main)] rounded-lg px-4 py-3">
              <div className="flex flex-col items-center">
                <span className="text-[11px] text-[var(--text-muted)] mb-1">Entier</span>
                <input
                  type="text"
                  inputMode="numeric"
                  aria-label="Partie entière"
                  placeholder="?"
                  value={answer.whole ?? ''}
                  onChange={(e) =>
                    onUpdateAnswer({ whole: e.target.value, checked: false, isCorrect: undefined })
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && filled) onCheck();
                  }}
                  className={`w-14 h-10 text-center font-mono tabular-nums text-base font-semibold ${inputBase}`}
                />
              </div>
              <span className="text-xl font-semibold text-[var(--text-muted)] mt-4">+</span>
              <div className="inline-flex flex-col items-center gap-1.5">
                <input
                  type="text"
                  inputMode="numeric"
                  aria-label="Numérateur"
                  placeholder="?"
                  value={answer.num ?? ''}
                  onChange={(e) =>
                    onUpdateAnswer({ num: e.target.value, checked: false, isCorrect: undefined })
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && filled) onCheck();
                  }}
                  className={`w-14 h-9 text-center font-mono tabular-nums text-base font-semibold ${inputBase}`}
                />
                <div className="w-16 h-[2px] bg-[var(--text-primary)] rounded-full" />
                <input
                  type="text"
                  inputMode="numeric"
                  aria-label="Dénominateur"
                  placeholder="?"
                  value={answer.den ?? ''}
                  onChange={(e) =>
                    onUpdateAnswer({ den: e.target.value, checked: false, isCorrect: undefined })
                  }
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' && filled) onCheck();
                  }}
                  className={`w-14 h-9 text-center font-mono tabular-nums text-base font-semibold ${inputBase}`}
                />
              </div>
            </div>
            <span className="text-xs text-[var(--text-muted)]">
              (la fraction doit être strictement inférieure à 1)
            </span>
          </div>
        );

      case 'number':
        return (
          <div className="flex items-center gap-2.5 flex-wrap">
            {question.labelPrefix && (
              <span className="text-sm font-medium text-[var(--text-secondary)]">
                {question.labelPrefix}
              </span>
            )}
            <input
              type="text"
              inputMode="decimal"
              aria-label="Réponse numérique"
              placeholder={question.placeholder ?? 'Réponse'}
              value={answer.value ?? ''}
              onChange={(e) =>
                onUpdateAnswer({ value: e.target.value, checked: false, isCorrect: undefined })
              }
              onKeyDown={(e) => {
                if (e.key === 'Enter' && filled) onCheck();
              }}
              className={`w-32 h-11 px-3 font-mono tabular-nums text-base font-semibold rounded-lg ${inputBase}`}
            />
            {question.unitSuffix && (
              <span className="text-sm font-medium text-[var(--text-secondary)]">
                {question.unitSuffix}
              </span>
            )}
          </div>
        );

      case 'compare':
        return (
          <div className="inline-flex items-center gap-4 flex-wrap bg-[var(--bg-subtle)] border border-[var(--border-main)] rounded-lg px-5 py-3">
            <Frac
              num={question.leftFrac.num}
              den={question.leftFrac.den}
              size="lg"
              className="text-[var(--text-primary)]"
            />
            <div className="flex items-center gap-1.5">
              {(['<', '=', '>'] as const).map((sign) => {
                const selected = answer.sign === sign;
                return (
                  <button
                    key={sign}
                    type="button"
                    onClick={() =>
                      onUpdateAnswer({ sign, checked: false, isCorrect: undefined })
                    }
                    className={`w-11 h-11 font-mono text-lg font-bold rounded-lg border transition-colors cursor-pointer ${
                      selected
                        ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                        : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-strong)] hover:border-[var(--accent)]'
                    }`}
                    aria-label={
                      sign === '<' ? 'inférieur à' : sign === '=' ? 'égal à' : 'supérieur à'
                    }
                  >
                    {sign}
                  </button>
                );
              })}
            </div>
            <Frac
              num={question.rightFrac.num}
              den={question.rightFrac.den}
              size="lg"
              className="text-[var(--text-primary)]"
            />
          </div>
        );

      case 'framing':
        return (
          <div className="inline-flex items-center gap-3 flex-wrap bg-[var(--bg-subtle)] border border-[var(--border-main)] rounded-lg px-4 py-3">
            <input
              type="text"
              inputMode="numeric"
              aria-label="Entier inférieur"
              placeholder="?"
              value={answer.low ?? ''}
              onChange={(e) =>
                onUpdateAnswer({ low: e.target.value, checked: false, isCorrect: undefined })
              }
              onKeyDown={(e) => {
                if (e.key === 'Enter' && filled) onCheck();
              }}
              className={`w-16 h-10 text-center font-mono tabular-nums text-base font-semibold ${inputBase}`}
            />
            <span className="font-mono text-lg font-semibold text-[var(--text-muted)]">&lt;</span>
            <Frac
              num={question.fraction.num}
              den={question.fraction.den}
              size="lg"
              className="text-[var(--accent)]"
            />
            <span className="font-mono text-lg font-semibold text-[var(--text-muted)]">&lt;</span>
            <input
              type="text"
              inputMode="numeric"
              aria-label="Entier supérieur"
              placeholder="?"
              value={answer.high ?? ''}
              onChange={(e) =>
                onUpdateAnswer({ high: e.target.value, checked: false, isCorrect: undefined })
              }
              onKeyDown={(e) => {
                if (e.key === 'Enter' && filled) onCheck();
              }}
              className={`w-16 h-10 text-center font-mono tabular-nums text-base font-semibold ${inputBase}`}
            />
          </div>
        );
    }
  };

  return (
    <article className="bg-[var(--bg-surface)] border border-[var(--border-main)] rounded-xl p-5 md:p-6">
      <div className="flex items-start justify-between gap-4">
        <div className="space-y-1.5 flex-1">
          <div className="flex items-center gap-2 text-xs text-[var(--text-muted)]">
            <span className="font-mono tabular-nums font-medium text-[var(--text-secondary)]">
              Question {index + 1} / 5
            </span>
            {answer.checked && (
              <>
                <span aria-hidden="true">·</span>
                {answer.isCorrect ? (
                  <span className="inline-flex items-center gap-1 font-semibold text-[var(--ok-text)]">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Exact
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 font-semibold text-[var(--err-text)]">
                    <XCircle className="w-3.5 h-3.5" />
                    À revoir
                  </span>
                )}
              </>
            )}
          </div>
          <p className="text-[15px] md:text-base font-medium text-[var(--text-primary)] leading-relaxed">
            <MathText text={question.prompt} />
          </p>
        </div>
      </div>

      {question.visual && (
        <div className="my-5 flex justify-center bg-[var(--bg-subtle)] rounded-lg p-4 overflow-x-auto">
          <VisualRenderer spec={question.visual} />
        </div>
      )}

      <div className="mt-4">{renderInput()}</div>

      {/* Controls row */}
      <div className="mt-5 pt-4 border-t border-[var(--border-subtle)] flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={onCheck}
          disabled={!filled}
          className={`px-4 py-2 text-sm font-medium rounded-lg transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
            filled
              ? 'bg-[var(--accent)] text-white hover:bg-[var(--accent-hover)]'
              : 'bg-[var(--bg-subtle)] text-[var(--text-muted)] cursor-not-allowed'
          }`}
        >
          Vérifier
        </button>

        <button
          type="button"
          onClick={onToggleHint}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
        >
          <HelpCircle className="w-4 h-4" />
          {showHint ? 'Masquer l’indice' : 'Indice'}
        </button>

        <button
          type="button"
          onClick={onToggleSolution}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-sm font-medium text-[var(--accent)] hover:opacity-80 transition-opacity whitespace-nowrap shrink-0 cursor-pointer ml-auto"
        >
          {showSolution ? (
            <>
              Masquer le corrigé
              <ChevronUp className="w-4 h-4" />
            </>
          ) : (
            <>
              Corrigé détaillé
              <ChevronDown className="w-4 h-4" />
            </>
          )}
        </button>
      </div>

      {/* Hint callout */}
      {showHint && (
        <div className="mt-4 bg-[var(--hint-bg)] rounded-lg px-4 py-3 text-sm text-[var(--hint-text)]">
          <strong className="font-semibold">Indice :</strong>{' '}
          <MathText text={question.hint} />
        </div>
      )}

      {/* Detailed Solution */}
      {showSolution && (
        <div className="mt-4 bg-[var(--bg-subtle)] border border-[var(--border-main)] rounded-lg p-4 md:p-5 space-y-3">
          <div className="flex flex-wrap items-baseline justify-between gap-2 pb-2 border-b border-[var(--border-main)]">
            <h4 className="text-sm font-semibold text-[var(--text-primary)]">
              <MathText text={question.solutionTitle} />
            </h4>
            <span className="text-xs text-[var(--text-secondary)]">
              Réponse attendue :{' '}
              <strong className="text-[var(--text-primary)] font-semibold">
                <MathText text={formatExpectedAnswer(question)} fracSize="sm" />
              </strong>
            </span>
          </div>
          <ol className="space-y-1.5 text-sm text-[var(--text-secondary)] list-decimal list-inside leading-relaxed">
            {question.solutionSteps.map((step, i) => (
              <li key={i}>
                <MathText text={step} />
              </li>
            ))}
          </ol>
          {question.verbalization && (
            <p className="text-sm italic text-[var(--text-muted)] pt-2 border-t border-[var(--border-main)]">
              Verbalisation : {question.verbalization}
            </p>
          )}
        </div>
      )}
    </article>
  );
};
