import React from 'react';

interface FracProps {
  num: string | number;
  den: string | number;
  className?: string;
  size?: 'sm' | 'md' | 'lg';
}

/** Vertical mathematical fraction with horizontal vinculum bar */
export const Frac: React.FC<FracProps> = ({ num, den, className = '', size = 'md' }) => {
  const sizeStyles =
    size === 'sm'
      ? 'text-[0.82em] leading-[1.05] px-0.5'
      : size === 'lg'
        ? 'text-[1.15em] leading-[1.08] px-1'
        : 'text-[0.9em] leading-[1.06] px-0.5';

  return (
    <span
      className={`inline-flex flex-col items-center justify-center align-middle font-mono tabular-nums mx-[0.12em] -my-[0.25em] ${sizeStyles} ${className}`}
      aria-label={`${num} sur ${den}`}
    >
      <span className="border-b-[1.4px] border-current px-[0.22em] pb-[0.06em] font-medium">
        {num}
      </span>
      <span className="px-[0.22em] pt-[0.08em] font-medium">{den}</span>
    </span>
  );
};

interface MathTextProps {
  text: string;
  className?: string;
  fracSize?: 'sm' | 'md' | 'lg';
}

/**
 * Renders prose containing inline mathematical tokens:
 *  - [[3/4]] renders vertical fraction 3/4
 *  - [[?/8]] renders vertical fraction ?/8
 *  - [[1+3/4]] renders "1 + " followed by vertical fraction 3/4
 *  - [[**bold**]] renders strong emphasis
 */
export const MathText: React.FC<MathTextProps> = ({
  text,
  className = '',
  fracSize = 'md',
}) => {
  const regex = /(\[\[[^\]]+\]\]|\*\*[^*]+\*\*)/g;
  const parts = text.split(regex);

  return (
    <span className={className}>
      {parts.map((part, idx) => {
        if (part.startsWith('**') && part.endsWith('**')) {
          return (
            <strong key={idx} className="font-semibold text-[var(--text-primary)]">
              {part.slice(2, -2)}
            </strong>
          );
        }
        if (part.startsWith('[[') && part.endsWith(']]')) {
          const inner = part.slice(2, -2).trim();
          // Handle mixed expression like "1+3/4" or "2 + 1/3"
          const mixedMatch = inner.match(/^(\d+|\?)\s*([+-])\s*([^/]+)\/(.+)$/);
          if (mixedMatch) {
            return (
              <span key={idx} className="inline-flex items-center whitespace-nowrap font-mono tabular-nums">
                <span>{mixedMatch[1]}</span>
                <span className="mx-1">{mixedMatch[2] === '-' ? '−' : '+'}</span>
                <Frac num={mixedMatch[3].trim()} den={mixedMatch[4].trim()} size={fracSize} />
              </span>
            );
          }
          // Handle simple fraction like "3/4" or "?/8" or "21/?"
          const fracMatch = inner.match(/^([^/]+)\/(.+)$/);
          if (fracMatch) {
            return (
              <Frac
                key={idx}
                num={fracMatch[1].trim()}
                den={fracMatch[2].trim()}
                size={fracSize}
              />
            );
          }
          return (
            <span key={idx} className="font-mono tabular-nums font-medium">
              {inner}
            </span>
          );
        }
        return <React.Fragment key={idx}>{part}</React.Fragment>;
      })}
    </span>
  );
};
