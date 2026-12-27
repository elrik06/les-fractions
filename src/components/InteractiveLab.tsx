import React, { useMemo, useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { LevelId } from '../types/fractions';
import {
  EquivalentBars,
  FractionBar,
  FractionDisk,
  FractionNumberLine,
  QuantityBarModel,
} from './FractionVisuals';
import { Frac } from './MathText';

const DEN_NAMES: Record<number, { sing: string; plur: string }> = {
  2: { sing: 'demi', plur: 'demis' },
  3: { sing: 'tiers', plur: 'tiers' },
  4: { sing: 'quart', plur: 'quarts' },
  5: { sing: 'cinquième', plur: 'cinquièmes' },
  6: { sing: 'sixième', plur: 'sixièmes' },
  8: { sing: 'huitième', plur: 'huitièmes' },
  10: { sing: 'dixième', plur: 'dixièmes' },
  12: { sing: 'douzième', plur: 'douzièmes' },
};

const NUM_WORDS: Record<number, string> = {
  0: 'zéro',
  1: 'un',
  2: 'deux',
  3: 'trois',
  4: 'quatre',
  5: 'cinq',
  6: 'six',
  7: 'sept',
  8: 'huit',
  9: 'neuf',
  10: 'dix',
  11: 'onze',
  12: 'douze',
};

function verbalizeFraction(num: number, den: number): string {
  const nWord = NUM_WORDS[num] ?? String(num);
  const dInfo = DEN_NAMES[den];
  if (!dInfo) return `${nWord} sur ${den}`;
  return `${nWord} ${num <= 1 ? dInfo.sing : dInfo.plur}`;
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

const CE1_DENS = [2, 3, 4, 5, 6, 8, 10];
const CE2_DENS = [2, 3, 4, 5, 6, 8, 10, 12];
const CM1_DENS = [2, 3, 4, 5, 6, 8, 10];

interface QuantityPreset {
  id: string;
  label: string;
  total: number;
  unit: string;
  den: number;
  defaultNum: number;
}

const CM2_PRESETS: QuantityPreset[] = [
  { id: 'oeufs', label: '12 œufs (tiers)', total: 12, unit: 'œufs', den: 3, defaultNum: 2 },
  { id: 'euros', label: '12 € (quarts)', total: 12, unit: '€', den: 4, defaultNum: 3 },
  { id: 'sable', label: '60 kg de sable (cinquièmes)', total: 60, unit: 'kg', den: 5, defaultNum: 2 },
  { id: 'distance', label: '100 m (quarts)', total: 100, unit: 'm', den: 4, defaultNum: 3 },
  { id: 'farine', label: '500 g de farine (dixièmes)', total: 500, unit: 'g', den: 10, defaultNum: 3 },
];

export const InteractiveLab: React.FC<{ level: LevelId }> = ({ level }) => {
  const [ce1Den, setCe1Den] = useState(8);
  const [ce1Num, setCe1Num] = useState(3);
  const [ce1Shape, setCe1Shape] = useState<'bar' | 'disk'>('bar');

  const [ce2Den, setCe2Den] = useState(4);
  const [ce2Num, setCe2Num] = useState(3);

  const [cm1Den, setCm1Den] = useState(4);
  const [cm1Num, setCm1Num] = useState(7);

  const [cm2PresetId, setCm2PresetId] = useState('sable');
  const [cm2Num, setCm2Num] = useState(2);

  const cm2Preset = useMemo(
    () => CM2_PRESETS.find((p) => p.id === cm2PresetId) ?? CM2_PRESETS[2],
    [cm2PresetId]
  );

  const chipClass = (active: boolean) =>
    `min-w-[40px] h-10 px-2.5 text-sm font-mono tabular-nums font-medium rounded-lg border transition-colors cursor-pointer ${
      active
        ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
        : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-main)] hover:border-[var(--border-strong)]'
    }`;

  if (level === 'ce1') {
    const safeNum = Math.min(ce1Num, ce1Den);
    const comp = ce1Den - safeNum;
    const sumPreview = Array.from({ length: Math.min(safeNum, 5) })
      .map(() => `1/${ce1Den}`)
      .join(' + ');

    return (
      <section className="bg-[var(--bg-surface)] border border-[var(--border-main)] rounded-xl p-5 md:p-7">
        <div className="flex flex-wrap items-baseline justify-between gap-4 pb-5 border-b border-[var(--border-subtle)]">
          <div>
            <h3 className="font-display text-xl font-semibold text-[var(--text-primary)]">
              Atelier interactif : partager un tout
            </h3>
            <p className="text-sm text-[var(--text-secondary)] mt-1">
              Fais varier le numérateur et le dénominateur pour observer le partage, la lecture et le complément à 1.
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 bg-[var(--bg-segmented)] rounded-lg">
            <button
              type="button"
              onClick={() => setCe1Shape('bar')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                ce1Shape === 'bar'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Bande
            </button>
            <button
              type="button"
              onClick={() => setCe1Shape('disk')}
              className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                ce1Shape === 'disk'
                  ? 'bg-[var(--bg-surface)] text-[var(--text-primary)] shadow-xs'
                  : 'text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
              }`}
            >
              Disque
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 items-center">
          <div className="lg:col-span-7 flex flex-col items-center justify-center bg-[var(--bg-subtle)] rounded-lg border border-[var(--border-subtle)] p-6 min-h-[200px]">
            {ce1Shape === 'bar' ? (
              <FractionBar
                num={safeNum}
                den={ce1Den}
                secondNum={comp}
                label={`Parts prises (${safeNum}/${ce1Den})`}
                secondLabel={comp > 0 ? `Reste (${comp}/${ce1Den})` : undefined}
              />
            ) : (
              <FractionDisk num={safeNum} den={ce1Den} secondNum={comp} />
            )}
            <div className="mt-5 text-center">
              <div className="inline-flex items-center gap-2 text-2xl font-semibold text-[var(--accent)] font-mono tabular-nums">
                <Frac num={safeNum} den={ce1Den} size="lg" />
                <span className="text-[var(--text-muted)] font-normal text-lg">→</span>
                <span className="font-sans text-lg font-semibold text-[var(--text-primary)] capitalize">
                  {verbalizeFraction(safeNum, ce1Den)}
                </span>
              </div>
              <p className="text-sm text-[var(--text-secondary)] mt-2 font-mono tabular-nums">
                {safeNum <= 5 ? `${sumPreview}` : `${safeNum} fois 1/${ce1Den}`}
                {comp > 0 ? `  ·  Complément à 1 : ${comp}/${ce1Den}` : '  ·  Le tout entier (= 1)'}
              </p>
            </div>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-[var(--text-primary)]">
                  Dénominateur (parts égales)
                </label>
                <span className="font-mono tabular-nums text-sm font-semibold text-[var(--accent)]">
                  {ce1Den}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {CE1_DENS.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => {
                      setCe1Den(d);
                      if (ce1Num > d) setCe1Num(d);
                    }}
                    className={chipClass(ce1Den === d)}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="ce1-num-slider" className="text-sm font-medium text-[var(--text-primary)]">
                  Numérateur (parts coloriées)
                </label>
                <span className="font-mono tabular-nums text-sm font-semibold text-[var(--accent)]">
                  {safeNum} / {ce1Den}
                </span>
              </div>
              <input
                id="ce1-num-slider"
                type="range"
                min={1}
                max={ce1Den}
                value={safeNum}
                onChange={(e) => setCe1Num(Number(e.target.value))}
                className="w-full fraction-slider"
              />
            </div>

            <div className="flex items-center justify-between pt-2 border-t border-[var(--border-subtle)] gap-3">
              <p className="text-xs text-[var(--text-secondary)]">
                {safeNum === ce1Den
                  ? 'Toutes les parts sont prises : la fraction vaut exactement 1.'
                  : `Il manque ${comp} part${comp > 1 ? 's' : ''} pour reconstituer le tout entier.`}
              </p>
              <button
                type="button"
                onClick={() => {
                  setCe1Den(8);
                  setCe1Num(3);
                  setCe1Shape('bar');
                }}
                className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] whitespace-nowrap shrink-0 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                Réinitialiser
              </button>
            </div>
          </div>
        </div>
      </section>
    );
  }

  if (level === 'ce2') {
    const safeNum = Math.min(ce2Num, ce2Den);
    const divisor = gcd(safeNum, ce2Den);
    const simpN = safeNum / divisor;
    const simpD = ce2Den / divisor;
    const hasDoubled = ce2Den <= 6;
    const eqN = hasDoubled ? safeNum * 2 : simpN;
    const eqD = hasDoubled ? ce2Den * 2 : simpD;

    return (
      <section className="bg-[var(--bg-surface)] border border-[var(--border-main)] rounded-xl p-5 md:p-7">
        <div className="flex flex-wrap items-baseline justify-between gap-4 pb-5 border-b border-[var(--border-subtle)]">
          <div>
            <h3 className="font-display text-xl font-semibold text-[var(--text-primary)]">
              Atelier interactif : règle graduée et égalités
            </h3>
            <p className="text-sm text-[var(--text-secondary)] mt-1">
              Observe la position d’une fraction sur la règle graduée et son écriture équivalente.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setCe2Den(4);
              setCe2Num(3);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Réinitialiser
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 items-center">
          <div className="lg:col-span-7 space-y-5 bg-[var(--bg-subtle)] rounded-lg border border-[var(--border-subtle)] p-5">
            <FractionNumberLine
              max={1}
              divisions={ce2Den}
              showSubLabels={ce2Den <= 10}
              segmentTo={safeNum}
              points={[{ num: safeNum, label: 'M' }]}
            />
            <div className="pt-2 border-t border-[var(--border-main)]">
              <p className="text-xs text-[var(--text-muted)] mb-2">
                Comparaison visuelle de deux fractions égales :
              </p>
              <EquivalentBars num1={safeNum} den1={ce2Den} num2={eqN} den2={eqD} />
            </div>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <div className="flex items-center gap-3 text-xl font-semibold text-[var(--text-primary)]">
              <Frac num={safeNum} den={ce2Den} size="lg" className="text-[var(--svg-primary)]" />
              <span className="text-[var(--text-muted)]">=</span>
              <Frac num={eqN} den={eqD} size="lg" className="text-[var(--svg-secondary)]" />
              <span className="text-xs font-normal text-[var(--text-muted)]">
                {hasDoubled ? '(parts 2× plus petites)' : '(écriture simplifiée)'}
              </span>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-[var(--text-primary)]">
                  Graduations par unité
                </label>
                <span className="font-mono tabular-nums text-sm font-semibold text-[var(--accent)]">
                  {ce2Den}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {CE2_DENS.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => {
                      setCe2Den(d);
                      if (ce2Num > d) setCe2Num(d);
                    }}
                    className={chipClass(ce2Den === d)}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="ce2-num-slider" className="text-sm font-medium text-[var(--text-primary)]">
                  Position du point M
                </label>
                <span className="font-mono tabular-nums text-sm font-semibold text-[var(--accent)]">
                  {safeNum} / {ce2Den}
                </span>
              </div>
              <input
                id="ce2-num-slider"
                type="range"
                min={0}
                max={ce2Den}
                value={safeNum}
                onChange={(e) => setCe2Num(Number(e.target.value))}
                className="w-full fraction-slider"
              />
            </div>

            <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
              {hasDoubled
                ? `En coupant chaque part en 2, on obtient des ${DEN_NAMES[eqD]?.plur ?? `${eqD}èmes`} et on prend deux fois plus de parts (${eqN}).`
                : `En regroupant les parts par ${divisor}, on obtient la même longueur avec ${eqN}/${eqD}.`}
            </p>
          </div>
        </div>
      </section>
    );
  }

  if (level === 'cm1') {
    const maxUnits = 3;
    const maxNum = cm1Den * maxUnits;
    const safeNum = Math.min(cm1Num, maxNum);
    const whole = Math.floor(safeNum / cm1Den);
    const rem = safeNum % cm1Den;
    const low = whole;
    const high = rem === 0 ? whole : whole + 1;

    return (
      <section className="bg-[var(--bg-surface)] border border-[var(--border-main)] rounded-xl p-5 md:p-7">
        <div className="flex flex-wrap items-baseline justify-between gap-4 pb-5 border-b border-[var(--border-subtle)]">
          <div>
            <h3 className="font-display text-xl font-semibold text-[var(--text-primary)]">
              Atelier interactif : demi-droite graduée au-delà de 1
            </h3>
            <p className="text-sm text-[var(--text-secondary)] mt-1">
              Déplace le point A pour voir la décomposition en entier + fraction et l’encadrement entre deux entiers consécutifs.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              setCm1Den(4);
              setCm1Num(7);
            }}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Réinitialiser
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 items-center">
          <div className="lg:col-span-7 space-y-5 bg-[var(--bg-subtle)] rounded-lg border border-[var(--border-subtle)] p-5">
            <FractionNumberLine
              max={maxUnits}
              divisions={cm1Den}
              segmentTo={safeNum}
              points={[{ num: safeNum, label: 'A' }]}
            />
            <div className="pt-2 border-t border-[var(--border-main)] flex justify-center">
              <FractionBar num={safeNum} den={cm1Den} showUnitLabel />
            </div>
          </div>

          <div className="lg:col-span-5 space-y-5">
            <div className="space-y-2 pb-4 border-b border-[var(--border-subtle)]">
              <div className="flex items-center gap-2.5 text-2xl font-semibold text-[var(--text-primary)] font-mono tabular-nums">
                <Frac num={safeNum} den={cm1Den} size="lg" className="text-[var(--accent)]" />
                <span className="text-[var(--text-muted)]">=</span>
                {rem === 0 ? (
                  <span>{whole}</span>
                ) : (
                  <span className="inline-flex items-center gap-1.5">
                    <span>{whole}</span>
                    <span className="text-[var(--text-muted)]">+</span>
                    <Frac num={rem} den={cm1Den} size="md" />
                  </span>
                )}
              </div>
              <p className="text-sm text-[var(--text-secondary)] font-mono tabular-nums">
                Produit : {safeNum} × 1/{cm1Den}
                {rem === 0
                  ? `  ·  Entier exact : ${whole}`
                  : `  ·  Encadrement : ${low} < ${safeNum}/${cm1Den} < ${high}`}
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium text-[var(--text-primary)]">
                  Dénominateur
                </label>
                <span className="font-mono tabular-nums text-sm font-semibold text-[var(--accent)]">
                  {cm1Den}
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {CM1_DENS.map((d) => (
                  <button
                    key={d}
                    type="button"
                    onClick={() => {
                      setCm1Den(d);
                      setCm1Num(Math.min(cm1Num, d * maxUnits));
                    }}
                    className={chipClass(cm1Den === d)}
                  >
                    {d}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-2">
                <label htmlFor="cm1-num-slider" className="text-sm font-medium text-[var(--text-primary)]">
                  Numérateur (position de A)
                </label>
                <span className="font-mono tabular-nums text-sm font-semibold text-[var(--accent)]">
                  {safeNum} / {cm1Den}
                </span>
              </div>
              <input
                id="cm1-num-slider"
                type="range"
                min={1}
                max={maxNum}
                value={safeNum}
                onChange={(e) => setCm1Num(Number(e.target.value))}
                className="w-full fraction-slider"
              />
            </div>
          </div>
        </div>
      </section>
    );
  }

  const safeNum = Math.min(cm2Num, cm2Preset.den);
  const onePart = cm2Preset.total / cm2Preset.den;
  const result = onePart * safeNum;

  return (
    <section className="bg-[var(--bg-surface)] border border-[var(--border-main)] rounded-xl p-5 md:p-7">
      <div className="flex flex-wrap items-baseline justify-between gap-4 pb-5 border-b border-[var(--border-subtle)]">
        <div>
          <h3 className="font-display text-xl font-semibold text-[var(--text-primary)]">
            Atelier interactif : fraction d’une quantité
          </h3>
          <p className="text-sm text-[var(--text-secondary)] mt-1">
            Choisis une grandeur et une fraction pour visualiser le partage en parts égales puis le calcul du produit.
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setCm2PresetId('sable');
            setCm2Num(2);
          }}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--text-secondary)] hover:text-[var(--text-primary)] whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Réinitialiser
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pt-6 items-center">
        <div className="lg:col-span-7 flex flex-col items-center justify-center bg-[var(--bg-subtle)] rounded-lg border border-[var(--border-subtle)] p-6 min-h-[200px]">
          <QuantityBarModel
            totalLabel={`${cm2Preset.total} ${cm2Preset.unit}`}
            den={cm2Preset.den}
            num={safeNum}
            partLabel={cm2Preset.den <= 6 ? String(onePart) : undefined}
            askLabel={`${result} ${cm2Preset.unit}`}
          />
          <div className="mt-4 text-center space-y-1">
            <div className="inline-flex items-center gap-2 text-lg font-semibold text-[var(--text-primary)]">
              <Frac num={safeNum} den={cm2Preset.den} className="text-[var(--accent)]" />
              <span>
                de {cm2Preset.total} {cm2Preset.unit} ={' '}
                <span className="font-mono tabular-nums text-[var(--accent)]">
                  {result} {cm2Preset.unit}
                </span>
              </span>
            </div>
            <p className="text-sm text-[var(--text-secondary)] font-mono tabular-nums">
              Étape 1 : {cm2Preset.total} ÷ {cm2Preset.den} = {onePart} {cm2Preset.unit}  ·  Étape 2 : {safeNum} × {onePart} = {result} {cm2Preset.unit}
            </p>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-5">
          <div>
            <p className="text-sm font-medium text-[var(--text-primary)] mb-2">
              Situation de référence
            </p>
            <div className="flex flex-wrap gap-1.5">
              {CM2_PRESETS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => {
                    setCm2PresetId(p.id);
                    setCm2Num(p.defaultNum);
                  }}
                  className={`px-3 py-2 text-xs font-medium rounded-lg border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    cm2PresetId === p.id
                      ? 'bg-[var(--accent)] text-white border-[var(--accent)]'
                      : 'bg-[var(--bg-surface)] text-[var(--text-primary)] border-[var(--border-main)] hover:border-[var(--border-strong)]'
                  }`}
                >
                  {p.label}
                </button>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-2">
              <label htmlFor="cm2-num-slider" className="text-sm font-medium text-[var(--text-primary)]">
                Nombre de parts prises (numérateur)
              </label>
              <span className="font-mono tabular-nums text-sm font-semibold text-[var(--accent)]">
                {safeNum} / {cm2Preset.den}
              </span>
            </div>
            <input
              id="cm2-num-slider"
              type="range"
              min={1}
              max={cm2Preset.den}
              value={safeNum}
              onChange={(e) => setCm2Num(Number(e.target.value))}
              className="w-full fraction-slider"
            />
          </div>

          <p className="text-sm text-[var(--text-secondary)] leading-relaxed">
            Comme {cm2Preset.total} = {cm2Preset.den} × {onePart}, chaque part vaut {onePart} {cm2Preset.unit}. En prenant {safeNum} part{safeNum > 1 ? 's' : ''}, on obtient {result} {cm2Preset.unit}.
          </p>
        </div>
      </div>
    </section>
  );
};
