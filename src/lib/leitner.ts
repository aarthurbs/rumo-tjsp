import { addDaysTo } from './dates';
import type { Day, LeitnerState } from './types';

export const LEITNER_INTERVALS = [1, 3, 7, 15, 30];

export function newLeitnerState(today: Day): LeitnerState {
  return { box: 0, nextReviewAt: addDaysTo(today, LEITNER_INTERVALS[0]), reviewCount: 0, mastered: false };
}

/** "Acertei" moves to the next interval (mastered after the 30-day one); "Errei" resets to 1 day. */
export function reviewLeitner(state: LeitnerState, correct: boolean, today: Day): LeitnerState {
  const reviewCount = state.reviewCount + 1;
  if (!correct) {
    return { box: 0, nextReviewAt: addDaysTo(today, LEITNER_INTERVALS[0]), reviewCount, mastered: false };
  }
  if (state.box >= LEITNER_INTERVALS.length - 1) {
    return { box: state.box, nextReviewAt: state.nextReviewAt, reviewCount, mastered: true };
  }
  const box = state.box + 1;
  return { box, nextReviewAt: addDaysTo(today, LEITNER_INTERVALS[box]), reviewCount, mastered: false };
}

export const isDue = (state: LeitnerState, today: Day): boolean => !state.mastered && state.nextReviewAt <= today;

export type ReviewMark = 'none' | 'once' | 'many' | 'mastered';

/** Notebook status mark: one check = reviewed once, two = 2+ times, colored two = mastered. */
export function reviewMark(state: LeitnerState): ReviewMark {
  if (state.mastered) return 'mastered';
  if (state.reviewCount >= 2) return 'many';
  return state.reviewCount === 1 ? 'once' : 'none';
}
