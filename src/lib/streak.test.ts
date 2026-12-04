import { describe, expect, it } from 'vitest';
import { PLAN_TEMPLATES } from '../data/templates';
import { computeStreak, dayStatus, streakFor, type DayStatus } from './streak';

describe('dayStatus', () => {
  it('classifies a day', () => {
    expect(dayStatus(0, 0)).toBe('rest');
    expect(dayStatus(0, 60)).toBe('rest');
    expect(dayStatus(180, 180)).toBe('done');
    expect(dayStatus(180, 100)).toBe('missed');
    expect(dayStatus(30, 45)).toBe('done'); // "Modo mínimo" completed
  });
});

describe('computeStreak', () => {
  const from = (map: Record<string, DayStatus>) => (day: string) => map[day] ?? 'missed';

  it('counts done days, skips rest days, and ignores an unfinished today', () => {
    const statusOf = from({
      '2026-12-05': 'done',
      '2026-12-06': 'rest',
      '2026-12-07': 'done',
      '2026-12-08': 'done',
      '2026-12-09': 'missed',
    });
    expect(computeStreak('2026-12-09', '2026-12-01', statusOf)).toBe(3);
  });

  it('counts today when done', () => {
    expect(computeStreak('2026-12-02', '2026-12-01', from({ '2026-12-01': 'done', '2026-12-02': 'done' }))).toBe(2);
  });

  it('breaks on a missed past day', () => {
    const statusOf = from({ '2026-12-01': 'done', '2026-12-02': 'missed', '2026-12-03': 'done' });
    expect(computeStreak('2026-12-03', '2026-12-01', statusOf)).toBe(1);
  });

  it('does not look before the first day', () => {
    expect(computeStreak('2026-12-01', '2026-12-01', from({ '2026-12-01': 'done', '2026-11-30': 'done' }))).toBe(1);
  });
});

describe('streakFor', () => {
  const session = (date: string, minutes: number) => ({ date, kind: 'teoria' as const, minutes, questionsDone: 0, questionsCorrect: 0 });

  it('derives the streak from the templates and the logged minutes', () => {
    // Fase 1: 180 min planned Mon–Sat; Sunday 2026-12-06 is rest.
    const sessions = ['2026-12-03', '2026-12-04', '2026-12-05', '2026-12-07'].map((d) => session(d, 180));
    expect(streakFor('2026-12-07', PLAN_TEMPLATES, [], sessions)).toBe(4);
  });

  it('keeps the streak when "Modo mínimo" is completed', () => {
    const sessions = [session('2026-12-01', 180), session('2026-12-02', 30)];
    expect(streakFor('2026-12-02', PLAN_TEMPLATES, ['2026-12-02'], sessions)).toBe(2);
    expect(streakFor('2026-12-02', PLAN_TEMPLATES, [], sessions)).toBe(1);
  });

  it('is zero before the plan starts', () => {
    expect(streakFor('2026-11-30', PLAN_TEMPLATES, [], [])).toBe(0);
  });
});
