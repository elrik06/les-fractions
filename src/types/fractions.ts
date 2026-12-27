export type LevelId = 'ce1' | 'ce2' | 'cm1' | 'cm2';

export type VisualSpec =
  | {
      kind: 'bar';
      num: number;
      den: number;
      secondNum?: number;
      label?: string;
      secondLabel?: string;
      showUnitLabel?: boolean;
      showTicks?: boolean;
    }
  | {
      kind: 'disk';
      num: number;
      den: number;
      secondNum?: number;
      showLabel?: boolean;
    }
  | {
      kind: 'numberLine';
      max: number;
      divisions: number;
      labelEveryUnit?: boolean;
      showSubLabels?: boolean;
      points?: Array<{ num: number; label: string; highlight?: boolean }>;
      segmentTo?: number;
    }
  | {
      kind: 'equivBars';
      num1: number;
      den1: number;
      num2: number;
      den2: number;
    }
  | {
      kind: 'quantityBar';
      totalLabel: string;
      den: number;
      num: number;
      partLabel?: string;
      askLabel?: string;
    }
  | {
      kind: 'quarterShapes';
      highlightIndex?: number;
      labels?: [string, string, string, string];
    }
  | {
      kind: 'halfShapes';
    }
  | {
      kind: 'triangle';
      sideA: string;
      sideB: string;
      sideC: string;
      perimeter: string;
    };

export interface McqOption {
  id: string;
  label: string;
}

export type Question =
  | {
      id: string;
      prompt: string;
      type: 'mcq';
      visual?: VisualSpec;
      options: McqOption[];
      correctOptionId: string;
      hint: string;
      solutionTitle: string;
      solutionSteps: string[];
      verbalization?: string;
    }
  | {
      id: string;
      prompt: string;
      type: 'fraction';
      visual?: VisualSpec;
      correctNum: number;
      correctDen: number;
      /** Accept mathematically equivalent fractions (default true). */
      acceptEquivalent?: boolean;
      /** If true, require exact numerator & denominator (e.g. "compléter ?/8 = 1/2" or unsimplified). */
      requireExactDen?: boolean;
      unitSuffix?: string;
      hint: string;
      solutionTitle: string;
      solutionSteps: string[];
      verbalization?: string;
    }
  | {
      id: string;
      prompt: string;
      type: 'mixed';
      visual?: VisualSpec;
      correctWhole: number;
      correctNum: number;
      correctDen: number;
      acceptEquivalent?: boolean;
      hint: string;
      solutionTitle: string;
      solutionSteps: string[];
      verbalization?: string;
    }
  | {
      id: string;
      prompt: string;
      type: 'number';
      visual?: VisualSpec;
      correctValue: number;
      labelPrefix?: string;
      unitSuffix?: string;
      placeholder?: string;
      hint: string;
      solutionTitle: string;
      solutionSteps: string[];
      verbalization?: string;
    }
  | {
      id: string;
      prompt: string;
      type: 'compare';
      visual?: VisualSpec;
      leftFrac: { num: number; den: number; whole?: number };
      rightFrac: { num: number; den: number; whole?: number };
      correctSign: '<' | '=' | '>';
      hint: string;
      solutionTitle: string;
      solutionSteps: string[];
      verbalization?: string;
    }
  | {
      id: string;
      prompt: string;
      type: 'framing';
      visual?: VisualSpec;
      fraction: { num: number; den: number };
      correctLow: number;
      correctHigh: number;
      hint: string;
      solutionTitle: string;
      solutionSteps: string[];
      verbalization?: string;
    };

export interface Exercise {
  id: string;
  number: number;
  title: string;
  skill: string;
  instructions: string;
  questions: Question[];
}

export interface LessonSection {
  id: string;
  title: string;
  keyRule: string;
  bullets: string[];
  examples?: Array<{
    caption: string;
    math: string;
    visual?: VisualSpec;
  }>;
}

export interface Lesson {
  id: LevelId;
  code: string;
  levelLabel: string;
  cycleLabel: string;
  boReference: string;
  pdfPages: string;
  title: string;
  subtitle: string;
  denominatorScope: string;
  objectives: string[];
  sections: LessonSection[];
  exercises: Exercise[];
}

export interface UserAnswerState {
  mcq?: string;
  num?: string;
  den?: string;
  whole?: string;
  value?: string;
  sign?: '<' | '=' | '>';
  low?: string;
  high?: string;
  checked?: boolean;
  isCorrect?: boolean;
}
