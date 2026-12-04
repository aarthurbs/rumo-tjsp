import { describe, expect, it } from 'vitest';
import { OTHER_KEY, accuracy, lowAccuracySubjects, sessionTotals, summarizeWeek } from './stats';

describe('sessionTotals', () => {
  it('sums minutes and questions', () => {
    const sessions = [
      { date: '2026-12-01', subjectId: 'penal', kind: 'teoria' as const, minutes: 90, questionsDone: 20, questionsCorrect: 15 },
      { date: '2026-12-02', kind: 'revisao' as const, minutes: 30, questionsDone: 0, questionsCorrect: 0 },
    ];
    expect(sessionTotals(sessions)).toEqual({ minutes: 120, questionsDone: 20, questionsCorrect: 15 });
    expect(sessionTotals([])).toEqual({ minutes: 0, questionsDone: 0, questionsCorrect: 0 });
  });
});

describe('accuracy', () => {
  it('returns whole percent or null', () => {
    expect(accuracy(0, 0)).toBeNull();
    expect(accuracy(10, 7)).toBe(70);
    expect(accuracy(3, 2)).toBe(67);
  });
});

describe('summarizeWeek', () => {
  it('sums planned and done per subject, with a bucket for no subject', () => {
    const plans = [
      [
        { kind: 'teoria' as const, minutes: 90, label: 'x', subjectId: 'proc_civil' },
        { kind: 'revisao' as const, minutes: 30, label: 'Caderno de erros' },
      ],
      [{ kind: 'teoria' as const, minutes: 60, label: 'x', subjectId: 'proc_civil' }],
    ];
    const sessions = [
      { date: '2026-12-07', subjectId: 'proc_civil', kind: 'teoria' as const, minutes: 80, questionsDone: 10, questionsCorrect: 8 },
      { date: '2026-12-08', kind: 'revisao' as const, minutes: 30, questionsDone: 0, questionsCorrect: 0 },
      { date: '2026-12-08', subjectId: 'rl', kind: 'teoria' as const, minutes: 20, questionsDone: 5, questionsCorrect: 5 },
    ];
    expect(summarizeWeek(sessions, plans)).toEqual({
      proc_civil: { plannedMinutes: 150, minutes: 80, questionsDone: 10, questionsCorrect: 8 },
      [OTHER_KEY]: { plannedMinutes: 30, minutes: 30, questionsDone: 0, questionsCorrect: 0 },
      rl: { plannedMinutes: 0, minutes: 20, questionsDone: 5, questionsCorrect: 5 },
    });
  });
});

describe('lowAccuracySubjects', () => {
  it('flags subjects 10+ points below the average of the others', () => {
    expect(lowAccuracySubjects({ a: 80, b: 78, c: 65 })).toEqual(['c']);
    expect(lowAccuracySubjects({ a: 80, b: 70 })).toEqual(['b']);
    expect(lowAccuracySubjects({ a: 80, b: 71 })).toEqual([]);
  });
  it('needs at least two subjects', () => {
    expect(lowAccuracySubjects({ a: 10 })).toEqual([]);
    expect(lowAccuracySubjects({})).toEqual([]);
  });
});
