import { Question, UserAnswerState } from '../types/fractions';

function parseFrenchNumber(raw?: string): number | null {
  if (!raw) return null;
  const cleaned = raw.trim().replace(/\s+/g, '').replace(',', '.');
  if (cleaned === '') return null;
  const val = Number(cleaned);
  return Number.isFinite(val) ? val : null;
}

export function isAnswerFilled(question: Question, ans?: UserAnswerState): boolean {
  if (!ans) return false;
  switch (question.type) {
    case 'mcq':
      return Boolean(ans.mcq);
    case 'fraction':
      return parseFrenchNumber(ans.num) !== null && parseFrenchNumber(ans.den) !== null;
    case 'mixed':
      return (
        parseFrenchNumber(ans.whole) !== null &&
        parseFrenchNumber(ans.num) !== null &&
        parseFrenchNumber(ans.den) !== null
      );
    case 'number':
      return parseFrenchNumber(ans.value) !== null;
    case 'compare':
      return Boolean(ans.sign);
    case 'framing':
      return parseFrenchNumber(ans.low) !== null && parseFrenchNumber(ans.high) !== null;
  }
}

export function checkQuestionAnswer(question: Question, ans?: UserAnswerState): boolean {
  if (!ans) return false;
  switch (question.type) {
    case 'mcq':
      return ans.mcq === question.correctOptionId;

    case 'fraction': {
      const n = parseFrenchNumber(ans.num);
      const d = parseFrenchNumber(ans.den);
      if (n === null || d === null || d === 0 || !Number.isInteger(n) || !Number.isInteger(d)) {
        return false;
      }
      if (question.requireExactDen || question.acceptEquivalent === false) {
        return n === question.correctNum && d === question.correctDen;
      }
      return n * question.correctDen === question.correctNum * d && d > 0;
    }

    case 'mixed': {
      const w = parseFrenchNumber(ans.whole);
      const n = parseFrenchNumber(ans.num);
      const d = parseFrenchNumber(ans.den);
      if (
        w === null ||
        n === null ||
        d === null ||
        d <= 0 ||
        !Number.isInteger(w) ||
        !Number.isInteger(n) ||
        !Number.isInteger(d)
      ) {
        return false;
      }
      // Check fractional part is strictly less than 1 and non-negative
      if (n < 0 || n >= d) return false;
      const expectedTotal = question.correctWhole * question.correctDen + question.correctNum;
      const userTotal = w * d + n;
      return (
        w === question.correctWhole &&
        userTotal * question.correctDen === expectedTotal * d
      );
    }

    case 'number': {
      const v = parseFrenchNumber(ans.value);
      if (v === null) return false;
      return Math.abs(v - question.correctValue) < 1e-6;
    }

    case 'compare':
      return ans.sign === question.correctSign;

    case 'framing': {
      const low = parseFrenchNumber(ans.low);
      const high = parseFrenchNumber(ans.high);
      if (low === null || high === null) return false;
      return low === question.correctLow && high === question.correctHigh;
    }
  }
}

export function formatExpectedAnswer(question: Question): string {
  switch (question.type) {
    case 'mcq': {
      const opt = question.options.find((o) => o.id === question.correctOptionId);
      return opt ? opt.label : '';
    }
    case 'fraction':
      return `[[${question.correctNum}/${question.correctDen}]]${question.unitSuffix ? ` ${question.unitSuffix}` : ''}`;
    case 'mixed':
      return `[[${question.correctWhole}+${question.correctNum}/${question.correctDen}]]`;
    case 'number': {
      const formatted = String(question.correctValue).replace('.', ',');
      return `${formatted}${question.unitSuffix ? ` ${question.unitSuffix}` : ''}`;
    }
    case 'compare':
      return `[[${question.leftFrac.num}/${question.leftFrac.den}]] ${question.correctSign} [[${question.rightFrac.num}/${question.rightFrac.den}]]`;
    case 'framing':
      return `${question.correctLow} < [[${question.fraction.num}/${question.fraction.den}]] < ${question.correctHigh}`;
  }
}
