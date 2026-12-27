import { CE1_LESSON } from './ce1';
import { CE2_LESSON } from './ce2';
import { CM1_LESSON } from './cm1';
import { CM2_LESSON } from './cm2';
import { Lesson, LevelId } from '../types/fractions';

export const LESSONS: Lesson[] = [CE1_LESSON, CE2_LESSON, CM1_LESSON, CM2_LESSON];

export const LESSON_MAP: Record<LevelId, Lesson> = {
  ce1: CE1_LESSON,
  ce2: CE2_LESSON,
  cm1: CM1_LESSON,
  cm2: CM2_LESSON,
};
