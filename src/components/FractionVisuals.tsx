import React from 'react';
import { VisualSpec } from '../types/fractions';

const PRIMARY_FILL = 'var(--svg-primary)';
const PRIMARY_FILL_SOFT = 'var(--svg-primary-soft)';
const SECONDARY_FILL = 'var(--svg-secondary)';
const SECONDARY_FILL_SOFT = 'var(--svg-secondary-soft)';
const INK = 'var(--svg-ink)';
const GRID = 'var(--svg-grid)';
const MUTED = 'var(--svg-muted)';
const CELL_BG = 'var(--svg-cell)';
const LABEL_ON_FILL = 'var(--svg-label-on-fill)';

interface FractionBarProps {
  num: number;
  den: number;
  secondNum?: number;
  label?: string;
  secondLabel?: string;
  showUnitLabel?: boolean;
  showTicks?: boolean;
}

export const FractionBar: React.FC<FractionBarProps> = ({
  num,
  den,
  secondNum = 0,
  label,
  secondLabel,
  showUnitLabel = true,
  showTicks = false,
}) => {
  const totalShaded = num + secondNum;
  const units = Math.max(1, Math.ceil(totalShaded / den));
  const barWidth = units === 1 ? 380 : units === 2 ? 220 : units === 3 ? 160 : 128;
  const gap = 16;
  const startX = 16;
  const totalW = startX * 2 + units * barWidth + (units - 1) * gap;
  const barY = showUnitLabel ? 30 : 14;
  const barH = 44;
  const totalH = barY + barH + (showTicks ? 28 : 16) + (label || secondLabel ? 18 : 0);

  return (
    <svg
      viewBox={`0 0 ${totalW} ${totalH}`}
      className="w-full max-w-[560px] h-auto select-none"
      role="img"
      aria-label={`Bande fractionnée : ${num}/${den}${secondNum ? ` plus ${secondNum}/${den}` : ''}`}
    >
      <defs>
        <pattern
          id="hatch-amber"
          patternUnits="userSpaceOnUse"
          width="6"
          height="6"
          patternTransform="rotate(45)"
        >
          <rect width="6" height="6" fill={SECONDARY_FILL_SOFT} />
          <line x1="0" y1="0" x2="0" y2="6" stroke={SECONDARY_FILL} strokeWidth="1.6" strokeOpacity="0.65" />
        </pattern>
      </defs>

      {Array.from({ length: units }).map((_, u) => {
        const ux = startX + u * (barWidth + gap);
        const partW = barWidth / den;

        return (
          <g key={u}>
            {showUnitLabel && (
              <g>
                <line x1={ux} y1={16} x2={ux + barWidth} y2={16} stroke={MUTED} strokeWidth="1.1" />
                <line x1={ux} y1={12} x2={ux} y2={20} stroke={MUTED} strokeWidth="1.1" />
                <line x1={ux + barWidth} y1={12} x2={ux + barWidth} y2={20} stroke={MUTED} strokeWidth="1.1" />
                <text
                  x={ux + barWidth / 2}
                  y={12}
                  textAnchor="middle"
                  fontSize="11"
                  fill={MUTED}
                  fontFamily="IBM Plex Mono, monospace"
                >
                  1 unité
                </text>
              </g>
            )}

            {Array.from({ length: den }).map((__, i) => {
              const globalIdx = u * den + i;
              const isPrimary = globalIdx < num;
              const isSecondary = !isPrimary && globalIdx < num + secondNum;

              return (
                <rect
                  key={i}
                  x={ux + i * partW}
                  y={barY}
                  width={partW}
                  height={barH}
                  fill={
                    isPrimary
                      ? PRIMARY_FILL_SOFT
                      : isSecondary
                        ? 'url(#hatch-amber)'
                        : CELL_BG
                  }
                  stroke={isPrimary ? PRIMARY_FILL : isSecondary ? SECONDARY_FILL : GRID}
                  strokeWidth="1.2"
                />
              );
            })}

            <rect
              x={ux}
              y={barY}
              width={barWidth}
              height={barH}
              fill="none"
              stroke={INK}
              strokeWidth="1.6"
              rx="1"
            />

            {showTicks &&
              Array.from({ length: den + 1 }).map((__, i) => (
                <text
                  key={i}
                  x={ux + i * partW}
                  y={barY + barH + 16}
                  textAnchor="middle"
                  fontSize="10"
                  fill={MUTED}
                  fontFamily="IBM Plex Mono, monospace"
                >
                  {u * den + i === 0 ? '0' : `${u * den + i}/${den}`}
                </text>
              ))}
          </g>
        );
      })}

      {(label || secondLabel) && (
        <g transform={`translate(${startX}, ${totalH - 6})`}>
          {label && (
            <g>
              <rect x="0" y="-10" width="12" height="10" fill={PRIMARY_FILL_SOFT} stroke={PRIMARY_FILL} strokeWidth="1.2" />
              <text x="18" y="-1" fontSize="11" fill={INK} fontFamily="Plus Jakarta Sans, sans-serif">
                {label}
              </text>
            </g>
          )}
          {secondLabel && (
            <g transform="translate(170, 0)">
              <rect x="0" y="-10" width="12" height="10" fill="url(#hatch-amber)" stroke={SECONDARY_FILL} strokeWidth="1.2" />
              <text x="18" y="-1" fontSize="11" fill={INK} fontFamily="Plus Jakarta Sans, sans-serif">
                {secondLabel}
              </text>
            </g>
          )}
        </g>
      )}
    </svg>
  );
};

interface FractionDiskProps {
  num: number;
  den: number;
  secondNum?: number;
  showLabel?: boolean;
}

export const FractionDisk: React.FC<FractionDiskProps> = ({
  num,
  den,
  secondNum = 0,
  showLabel = false,
}) => {
  const totalShaded = num + secondNum;
  const disks = Math.max(1, Math.ceil(totalShaded / den));
  const r = disks === 1 ? 56 : disks === 2 ? 46 : 38;
  const gap = 22;
  const totalW = 32 + disks * (2 * r) + (disks - 1) * gap;
  const totalH = 2 * r + (showLabel ? 36 : 22);
  const cy = r + 11;

  const sectorPath = (cx: number, cyVal: number, rad: number, startAngle: number, endAngle: number) => {
    if (endAngle - startAngle >= Math.PI * 2 - 0.0001) {
      return `M ${cx - rad} ${cyVal} A ${rad} ${rad} 0 1 0 ${cx + rad} ${cyVal} A ${rad} ${rad} 0 1 0 ${cx - rad} ${cyVal} Z`;
    }
    const x1 = cx + rad * Math.cos(startAngle);
    const y1 = cyVal + rad * Math.sin(startAngle);
    const x2 = cx + rad * Math.cos(endAngle);
    const y2 = cyVal + rad * Math.sin(endAngle);
    const largeArc = endAngle - startAngle > Math.PI ? 1 : 0;
    return `M ${cx} ${cyVal} L ${x1} ${y1} A ${rad} ${rad} 0 ${largeArc} 1 ${x2} ${y2} Z`;
  };

  return (
    <svg
      viewBox={`0 0 ${totalW} ${totalH}`}
      className="w-auto max-w-full max-h-[160px] h-auto select-none mx-auto"
      role="img"
      aria-label={`Disque fractionné : ${num}/${den}`}
    >
      {Array.from({ length: disks }).map((_, d) => {
        const cx = 16 + r + d * (2 * r + gap);
        return (
          <g key={d}>
            {Array.from({ length: den }).map((__, i) => {
              const globalIdx = d * den + i;
              const isPrimary = globalIdx < num;
              const isSecondary = !isPrimary && globalIdx < num + secondNum;
              const startA = -Math.PI / 2 + (i * 2 * Math.PI) / den;
              const endA = -Math.PI / 2 + ((i + 1) * 2 * Math.PI) / den;
              return (
                <path
                  key={i}
                  d={sectorPath(cx, cy, r, startA, endA)}
                  fill={isPrimary ? PRIMARY_FILL_SOFT : isSecondary ? SECONDARY_FILL_SOFT : CELL_BG}
                  stroke={isPrimary ? PRIMARY_FILL : isSecondary ? SECONDARY_FILL : GRID}
                  strokeWidth="1.2"
                />
              );
            })}
            <circle cx={cx} cy={cy} r={r} fill="none" stroke={INK} strokeWidth="1.6" />
          </g>
        );
      })}
      {showLabel && (
        <text
          x={totalW / 2}
          y={totalH - 6}
          textAnchor="middle"
          fontSize="12"
          fill={MUTED}
          fontFamily="IBM Plex Mono, monospace"
        >
          {num}/{den}
        </text>
      )}
    </svg>
  );
};

interface FractionNumberLineProps {
  max: number;
  divisions: number;
  labelEveryUnit?: boolean;
  showSubLabels?: boolean;
  points?: Array<{ num: number; label: string; highlight?: boolean }>;
  segmentTo?: number;
}

export const FractionNumberLine: React.FC<FractionNumberLineProps> = ({
  max,
  divisions,
  labelEveryUnit = true,
  showSubLabels = false,
  points = [],
  segmentTo,
}) => {
  const width = 580;
  const padX = 28;
  const usable = width - padX * 2;
  const axisY = 48;
  const totalTicks = max * divisions;
  const tickStep = usable / totalTicks;

  return (
    <svg
      viewBox={`0 0 ${width} ${showSubLabels ? 96 : 82}`}
      className="w-full max-w-[600px] h-auto select-none"
      role="img"
      aria-label={`Demi-droite graduée de 0 à ${max} partagée en ${divisions} parts par unité`}
    >
      {/* Optional highlighted segment */}
      {typeof segmentTo === 'number' && segmentTo > 0 && (
        <line
          x1={padX}
          y1={axisY}
          x2={padX + Math.min(segmentTo, totalTicks) * tickStep}
          y2={axisY}
          stroke={PRIMARY_FILL}
          strokeWidth="6"
          strokeLinecap="round"
          strokeOpacity="0.28"
        />
      )}

      {/* Main axis with arrow */}
      <line x1={padX} y1={axisY} x2={width - 10} y2={axisY} stroke={INK} strokeWidth="1.6" />
      <polygon points={`${width - 12},${axisY - 4} ${width - 3},${axisY} ${width - 12},${axisY + 4}`} fill={INK} />

      {/* Ticks */}
      {Array.from({ length: totalTicks + 1 }).map((_, idx) => {
        const x = padX + idx * tickStep;
        const isUnit = idx % divisions === 0;
        const unitVal = idx / divisions;

        return (
          <g key={idx}>
            <line
              x1={x}
              y1={axisY - (isUnit ? 11 : 6)}
              x2={x}
              y2={axisY + (isUnit ? 11 : 6)}
              stroke={isUnit ? INK : MUTED}
              strokeWidth={isUnit ? 1.8 : 1.1}
            />
            {isUnit && labelEveryUnit && (
              <text
                x={x}
                y={axisY + 27}
                textAnchor="middle"
                fontSize="13"
                fontWeight="600"
                fill={INK}
                fontFamily="IBM Plex Mono, monospace"
              >
                {unitVal}
              </text>
            )}
            {!isUnit && showSubLabels && totalTicks <= 16 && (
              <text
                x={x}
                y={axisY + 27}
                textAnchor="middle"
                fontSize="10"
                fill={MUTED}
                fontFamily="IBM Plex Mono, monospace"
              >
                {idx}/{divisions}
              </text>
            )}
          </g>
        );
      })}

      {/* Marked Points */}
      {points.map((pt, i) => {
        const x = padX + pt.num * tickStep;
        const fill = pt.highlight ? SECONDARY_FILL : PRIMARY_FILL;
        return (
          <g key={i}>
            <circle cx={x} cy={axisY} r="5.5" fill={fill} stroke={CELL_BG} strokeWidth="2" />
            <rect
              x={x - 12}
              y={10}
              width="24"
              height="20"
              rx="4"
              fill={fill}
            />
            <text
              x={x}
              y={24}
              textAnchor="middle"
              fontSize="12"
              fontWeight="600"
              fill={LABEL_ON_FILL}
              fontFamily="IBM Plex Mono, monospace"
            >
              {pt.label}
            </text>
            <line x1={x} y1={30} x2={x} y2={axisY - 6} stroke={fill} strokeWidth="1.2" strokeDasharray="2 2" />
          </g>
        );
      })}
    </svg>
  );
};

export const EquivalentBars: React.FC<{
  num1: number;
  den1: number;
  num2: number;
  den2: number;
}> = ({ num1, den1, num2, den2 }) => {
  const maxUnits = Math.max(1, Math.ceil(num1 / den1), Math.ceil(num2 / den2));
  const barW = maxUnits === 1 ? 360 : 400;
  const startX = 64;
  const unitW = barW / maxUnits;

  const drawRow = (y: number, num: number, den: number, fill: string, stroke: string) => {
    const partW = unitW / den;
    return (
      <g>
        <text
          x={startX - 12}
          y={y + 22}
          textAnchor="end"
          fontSize="13"
          fontWeight="600"
          fill={INK}
          fontFamily="IBM Plex Mono, monospace"
        >
          {num}/{den}
        </text>
        {Array.from({ length: maxUnits * den }).map((_, i) => (
          <rect
            key={i}
            x={startX + i * partW}
            y={y}
            width={partW}
            height="34"
            fill={i < num ? fill : CELL_BG}
            stroke={i < num ? stroke : GRID}
            strokeWidth="1.1"
          />
        ))}
        {Array.from({ length: maxUnits }).map((_, u) => (
          <rect
            key={u}
            x={startX + u * unitW}
            y={y}
            width={unitW}
            height="34"
            fill="none"
            stroke={INK}
            strokeWidth="1.5"
          />
        ))}
      </g>
    );
  };

  return (
    <svg
      viewBox={`0 0 ${startX + barW + 24} 112`}
      className="w-full max-w-[520px] h-auto select-none"
      role="img"
      aria-label={`Comparaison entre ${num1}/${den1} et ${num2}/${den2}`}
    >
      {drawRow(16, num1, den1, PRIMARY_FILL_SOFT, PRIMARY_FILL)}
      {drawRow(66, num2, den2, SECONDARY_FILL_SOFT, SECONDARY_FILL)}
      {/* Alignment markers */}
      <line
        x1={startX + (num1 / den1) * unitW}
        y1={12}
        x2={startX + (num1 / den1) * unitW}
        y2={106}
        stroke={INK}
        strokeWidth="1.2"
        strokeDasharray="3 3"
      />
      {Math.abs(num1 / den1 - num2 / den2) > 0.0001 && (
        <line
          x1={startX + (num2 / den2) * unitW}
          y1={12}
          x2={startX + (num2 / den2) * unitW}
          y2={106}
          stroke={SECONDARY_FILL}
          strokeWidth="1.2"
          strokeDasharray="3 3"
        />
      )}
    </svg>
  );
};

export const QuantityBarModel: React.FC<{
  totalLabel: string;
  den: number;
  num: number;
  partLabel?: string;
  askLabel?: string;
}> = ({ totalLabel, den, num, partLabel, askLabel }) => {
  const width = 480;
  const startX = 24;
  const barW = width - startX * 2;
  const partW = barW / den;
  const barY = 44;
  const barH = 38;
  const selW = num * partW;

  return (
    <svg
      viewBox={`0 0 ${width} 122`}
      className="w-full max-w-[520px] h-auto select-none"
      role="img"
      aria-label={`Schéma en barre : ${num}/${den} de ${totalLabel}`}
    >
      {/* Top bracket for selected part */}
      <path
        d={`M ${startX + 2} ${barY - 6} Q ${startX + 2} ${barY - 16} ${startX + selW / 2} ${barY - 16} Q ${startX + selW - 2} ${barY - 16} ${startX + selW - 2} ${barY - 6}`}
        fill="none"
        stroke={PRIMARY_FILL}
        strokeWidth="1.5"
      />
      <text
        x={startX + selW / 2}
        y={21}
        textAnchor="middle"
        fontSize="12"
        fontWeight="600"
        fill={PRIMARY_FILL}
        fontFamily="Plus Jakarta Sans, sans-serif"
      >
        {askLabel ?? `? (${num}/${den})`}
      </text>

      {/* Bar segments */}
      {Array.from({ length: den }).map((_, i) => (
        <g key={i}>
          <rect
            x={startX + i * partW}
            y={barY}
            width={partW}
            height={barH}
            fill={i < num ? PRIMARY_FILL_SOFT : CELL_BG}
            stroke={i < num ? PRIMARY_FILL : GRID}
            strokeWidth="1.2"
          />
          {partLabel && (
            <text
              x={startX + i * partW + partW / 2}
              y={barY + 23}
              textAnchor="middle"
              fontSize="11"
              fill={i < num ? PRIMARY_FILL : MUTED}
              fontFamily="IBM Plex Mono, monospace"
            >
              {partLabel}
            </text>
          )}
        </g>
      ))}
      <rect x={startX} y={barY} width={barW} height={barH} fill="none" stroke={INK} strokeWidth="1.6" />

      {/* Bottom bracket for total */}
      <path
        d={`M ${startX + 2} ${barY + barH + 6} Q ${startX + 2} ${barY + barH + 16} ${startX + barW / 2} ${barY + barH + 16} Q ${startX + barW - 2} ${barY + barH + 16} ${startX + barW - 2} ${barY + barH + 6}`}
        fill="none"
        stroke={MUTED}
        strokeWidth="1.3"
      />
      <text
        x={startX + barW / 2}
        y={barY + barH + 31}
        textAnchor="middle"
        fontSize="12"
        fontWeight="600"
        fill={INK}
        fontFamily="Plus Jakarta Sans, sans-serif"
      >
        Total : {totalLabel}
      </text>
    </svg>
  );
};

export const QuarterShapesQuiz: React.FC<{
  labels?: [string, string, string, string];
}> = ({ labels = ['A', 'B', 'C', 'D'] }) => {
  return (
    <svg
      viewBox="0 0 460 112"
      className="w-full max-w-[500px] h-auto select-none"
      role="img"
      aria-label="Quatre figures géométriques A, B, C, D pour identifier un quart"
    >
      {/* Figure A: square split in 4 unequal vertical strips (false quarter) */}
      <g transform="translate(16, 10)">
        <rect x="0" y="0" width="76" height="76" fill={CELL_BG} stroke={INK} strokeWidth="1.5" />
        <rect x="0" y="0" width="12" height="76" fill={PRIMARY_FILL_SOFT} stroke={INK} strokeWidth="1.2" />
        <line x1="28" y1="0" x2="28" y2="76" stroke={INK} strokeWidth="1.2" />
        <line x1="56" y1="0" x2="56" y2="76" stroke={INK} strokeWidth="1.2" />
        <text x="38" y="96" textAnchor="middle" fontSize="13" fontWeight="600" fill={INK} fontFamily="IBM Plex Mono, monospace">
          {labels[0]}
        </text>
      </g>

      {/* Figure B: square split in 4 equal squares (TRUE 1/4) */}
      <g transform="translate(132, 10)">
        <rect x="0" y="0" width="76" height="76" fill={CELL_BG} stroke={INK} strokeWidth="1.5" />
        <rect x="0" y="0" width="38" height="38" fill={PRIMARY_FILL_SOFT} stroke={INK} strokeWidth="1.2" />
        <line x1="38" y1="0" x2="38" y2="76" stroke={INK} strokeWidth="1.2" />
        <line x1="0" y1="38" x2="76" y2="38" stroke={INK} strokeWidth="1.2" />
        <text x="38" y="96" textAnchor="middle" fontSize="13" fontWeight="600" fill={INK} fontFamily="IBM Plex Mono, monospace">
          {labels[1]}
        </text>
      </g>

      {/* Figure C: square with unequal diagonal+middle (false quarter) */}
      <g transform="translate(248, 10)">
        <rect x="0" y="0" width="76" height="76" fill={CELL_BG} stroke={INK} strokeWidth="1.5" />
        <polygon points="0,0 76,0 76,76" fill={CELL_BG} />
        <polygon points="0,0 0,76 38,38" fill={PRIMARY_FILL_SOFT} stroke={INK} strokeWidth="1.2" />
        <line x1="0" y1="0" x2="76" y2="76" stroke={INK} strokeWidth="1.2" />
        <line x1="38" y1="0" x2="38" y2="76" stroke={INK} strokeWidth="1.2" />
        <text x="38" y="96" textAnchor="middle" fontSize="13" fontWeight="600" fill={INK} fontFamily="IBM Plex Mono, monospace">
          {labels[2]}
        </text>
      </g>

      {/* Figure D: disk with 3/4 shaded instead of 1/4 */}
      <g transform="translate(364, 10)">
        <circle cx="38" cy="38" r="38" fill={PRIMARY_FILL_SOFT} stroke={INK} strokeWidth="1.5" />
        <path d="M 38 38 L 38 0 A 38 38 0 0 1 76 38 Z" fill={CELL_BG} stroke={INK} strokeWidth="1.2" />
        <text x="38" y="96" textAnchor="middle" fontSize="13" fontWeight="600" fill={INK} fontFamily="IBM Plex Mono, monospace">
          {labels[3]}
        </text>
      </g>
    </svg>
  );
};

export const HalfShapesIllustration: React.FC = () => (
  <svg
    viewBox="0 0 460 92"
    className="w-full max-w-[500px] h-auto select-none"
    role="img"
    aria-label="Quatre représentations différentes de la fraction un demi d'une feuille"
  >
    {/* Vertical half */}
    <g transform="translate(14, 10)">
      <rect x="0" y="0" width="84" height="58" fill={CELL_BG} stroke={INK} strokeWidth="1.4" />
      <rect x="0" y="0" width="42" height="58" fill={PRIMARY_FILL_SOFT} stroke={INK} strokeWidth="1.2" />
      <text x="42" y="76" textAnchor="middle" fontSize="11" fill={MUTED}>Verticale</text>
    </g>
    {/* Diagonal half */}
    <g transform="translate(128, 10)">
      <rect x="0" y="0" width="84" height="58" fill={CELL_BG} stroke={INK} strokeWidth="1.4" />
      <polygon points="0,0 84,58 0,58" fill={PRIMARY_FILL_SOFT} stroke={INK} strokeWidth="1.2" />
      <text x="42" y="76" textAnchor="middle" fontSize="11" fill={MUTED}>Diagonale</text>
    </g>
    {/* Horizontal half */}
    <g transform="translate(242, 10)">
      <rect x="0" y="0" width="84" height="58" fill={CELL_BG} stroke={INK} strokeWidth="1.4" />
      <rect x="0" y="29" width="84" height="29" fill={PRIMARY_FILL_SOFT} stroke={INK} strokeWidth="1.2" />
      <text x="42" y="76" textAnchor="middle" fontSize="11" fill={MUTED}>Horizontale</text>
    </g>
    {/* Checkerboard half (2 of 4 quarters) */}
    <g transform="translate(356, 10)">
      <rect x="0" y="0" width="84" height="58" fill={CELL_BG} stroke={INK} strokeWidth="1.4" />
      <rect x="0" y="0" width="42" height="29" fill={PRIMARY_FILL_SOFT} stroke={INK} strokeWidth="1.1" />
      <rect x="42" y="29" width="42" height="29" fill={PRIMARY_FILL_SOFT} stroke={INK} strokeWidth="1.1" />
      <line x1="42" y1="0" x2="42" y2="58" stroke={INK} strokeWidth="1.1" />
      <line x1="0" y1="29" x2="84" y2="29" stroke={INK} strokeWidth="1.1" />
      <text x="42" y="76" textAnchor="middle" fontSize="11" fill={MUTED}>En damier</text>
    </g>
  </svg>
);

export const TrianglePerimeterDiagram: React.FC<{
  sideA: string;
  sideB: string;
  sideC: string;
  perimeter: string;
}> = ({ sideA, sideB, sideC, perimeter }) => (
  <svg
    viewBox="0 0 360 150"
    className="w-full max-w-[380px] h-auto select-none mx-auto"
    role="img"
    aria-label={`Triangle de périmètre ${perimeter}`}
  >
    <polygon
      points="55,115 290,115 160,24"
      fill={PRIMARY_FILL_SOFT}
      fillOpacity="0.45"
      stroke={INK}
      strokeWidth="1.8"
    />
    <text x="90" y="64" textAnchor="end" fontSize="12" fontWeight="600" fill={INK} fontFamily="IBM Plex Mono, monospace">
      {sideA}
    </text>
    <text x="234" y="64" textAnchor="start" fontSize="12" fontWeight="600" fill={INK} fontFamily="IBM Plex Mono, monospace">
      {sideB}
    </text>
    <text x="172" y="135" textAnchor="middle" fontSize="12" fontWeight="600" fill={PRIMARY_FILL} fontFamily="IBM Plex Mono, monospace">
      {sideC}
    </text>
    <text x="172" y="88" textAnchor="middle" fontSize="11" fill={MUTED} fontFamily="Plus Jakarta Sans, sans-serif">
      Périmètre = {perimeter}
    </text>
  </svg>
);

export const VisualRenderer: React.FC<{ spec: VisualSpec }> = ({ spec }) => {
  switch (spec.kind) {
    case 'bar':
      return (
        <FractionBar
          num={spec.num}
          den={spec.den}
          secondNum={spec.secondNum}
          label={spec.label}
          secondLabel={spec.secondLabel}
          showUnitLabel={spec.showUnitLabel}
          showTicks={spec.showTicks}
        />
      );
    case 'disk':
      return (
        <FractionDisk
          num={spec.num}
          den={spec.den}
          secondNum={spec.secondNum}
          showLabel={spec.showLabel}
        />
      );
    case 'numberLine':
      return (
        <FractionNumberLine
          max={spec.max}
          divisions={spec.divisions}
          labelEveryUnit={spec.labelEveryUnit}
          showSubLabels={spec.showSubLabels}
          points={spec.points}
          segmentTo={spec.segmentTo}
        />
      );
    case 'equivBars':
      return (
        <EquivalentBars
          num1={spec.num1}
          den1={spec.den1}
          num2={spec.num2}
          den2={spec.den2}
        />
      );
    case 'quantityBar':
      return (
        <QuantityBarModel
          totalLabel={spec.totalLabel}
          den={spec.den}
          num={spec.num}
          partLabel={spec.partLabel}
          askLabel={spec.askLabel}
        />
      );
    case 'quarterShapes':
      return <QuarterShapesQuiz labels={spec.labels} />;
    case 'halfShapes':
      return <HalfShapesIllustration />;
    case 'triangle':
      return (
        <TrianglePerimeterDiagram
          sideA={spec.sideA}
          sideB={spec.sideB}
          sideC={spec.sideC}
          perimeter={spec.perimeter}
        />
      );
  }
};
