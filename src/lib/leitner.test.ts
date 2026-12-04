import { describe, expect, it } from 'vitest';
import { addDaysTo } from './dates';
import { isDue, newLeitnerState, reviewLeitner, reviewMark } from './leitner';

describe('leitner', () => {
  it('schedules a new entry for tomorrow', () => {
    expect(newLeitnerState('2026-12-01')).toEqual({
      box: 0,
      nextReviewAt: '2026-12-02',
      reviewCount: 0,
      mastered: false,
    });
  });

  it('walks 1 → 3 → 7 → 15 → 30 days on correct answers, then masters', () => {
    let state = newLeitnerState('2026-12-01');
    for (const interval of [3, 7, 15, 30]) {
      const today = state.nextReviewAt;
      state = reviewLeitner(state, true, today);
      expect(state.nextReviewAt).toBe(addDaysTo(today, interval));
      expect(state.mastered).toBe(false);
    }
    state = reviewLeitner(state, true, state.nextReviewAt);
    expect(state.mastered).toBe(true);
    expect(state.reviewCount).toBe(5);
  });

  it('resets to 1 day on a wrong answer', () => {
    const state = { box: 3, nextReviewAt: '2026-12-20', reviewCount: 3, mastered: false };
    expect(reviewLeitner(state, false, '2026-12-20')).toEqual({
      box: 0,
      nextReviewAt: '2026-12-21',
      reviewCount: 4,
      mastered: false,
    });
  });

  it('is due only when not mastered and the date has arrived', () => {
    const state = newLeitnerState('2026-12-01');
    expect(isDue(state, '2026-12-01')).toBe(false);
    expect(isDue(state, '2026-12-02')).toBe(true);
    expect(isDue(state, '2026-12-05')).toBe(true);
    expect(isDue({ ...state, mastered: true }, '2026-12-05')).toBe(false);
  });
});

describe('reviewMark', () => {
  it('maps review count and mastery to the status mark', () => {
    const base = { box: 0, nextReviewAt: '2026-12-02', reviewCount: 0, mastered: false };
    expect(reviewMark(base)).toBe('none');
    expect(reviewMark({ ...base, reviewCount: 1 })).toBe('once');
    expect(reviewMark({ ...base, reviewCount: 4 })).toBe('many');
    expect(reviewMark({ ...base, reviewCount: 5, mastered: true })).toBe('mastered');
  });
});
