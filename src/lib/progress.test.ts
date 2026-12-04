import { describe, expect, it } from 'vitest';
import { PLAN_TEMPLATES } from '../data/templates';
import { accuracyByWeek, weekStarts, weekSummary } from './progress';
import type { StudySession } from './types';

const session = (date: string, minutes: number, subjectId?: string, done = 0, correct = 0): StudySession => ({
  date,
  minutes,
  subjectId,
  kind: 'teoria',
  questionsDone: done,
  questionsCorrect: correct,
});

describe('weekSummary', () => {
  it('sums the week against the plan and counts the days whose goal was met', () => {
    // Fase 1, week of 2026-12-07: 180 min planned Mon–Sat; "Modo mínimo" on Wednesday (30 min).
    const sessions = [
      session('2026-12-07', 180, 'proc_civil', 20, 15),
      session('2026-12-08', 100, 'proc_penal', 10, 5),
      session('2026-12-09', 30),
      session('2026-12-13', 60, 'penal'),
      session('2026-12-14', 180, 'proc_civil'),
    ];
    expect(weekSummary(sessions, PLAN_TEMPLATES, ['2026-12-09'], '2026-12-07')).toEqual({
      plannedMinutes: 930,
      minutes: 370,
      questionsDone: 30,
      questionsCorrect: 20,
      goalDays: 2,
      plannedDays: 6,
    });
  });

  it('has nothing planned before the plan starts', () => {
    expect(weekSummary([], PLAN_TEMPLATES, [], '2026-11-23')).toMatchObject({ plannedMinutes: 0, plannedDays: 0, goalDays: 0 });
  });
});

describe('weekStarts', () => {
  it('lists the Mondays between two days', () => {
    expect(weekStarts('2026-12-03', '2026-12-16')).toEqual(['2026-11-30', '2026-12-07', '2026-12-14']);
    expect(weekStarts('2026-12-10', '2026-12-01')).toEqual([]);
  });
});

describe('accuracyByWeek', () => {
  it('computes accuracy per subject and week, skipping sessions without questions or subject', () => {
    const sessions = [
      session('2026-12-01', 60, 'penal', 10, 7),
      session('2026-12-03', 60, 'penal', 10, 9),
      session('2026-12-02', 60, 'portugues', 0, 0),
      session('2026-12-02', 60, undefined, 20, 10),
      session('2026-12-08', 60, 'portugues', 4, 3),
    ];
    expect(accuracyByWeek(sessions, ['2026-11-30', '2026-12-07'])).toEqual([
      { week: '2026-11-30', accuracy: { penal: 80 } },
      { week: '2026-12-07', accuracy: { portugues: 75 } },
    ]);
  });
});
