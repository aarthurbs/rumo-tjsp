import { describe, expect, it } from 'vitest';
import { elapsedMinutes, elapsedMs, pauseTimer, resumeTimer, sessionFromTimer, startTimer } from './timer';
import type { ActiveSession } from './types';

const item = { kind: 'teoria' as const, minutes: 90, label: 'Teoria + questões', subjectId: 'penal' };
const t0 = new Date(2026, 11, 7, 9, 0).getTime();
const MIN = 60_000;

describe('timer', () => {
  it('counts only running time across pause and resume', () => {
    let s = startTimer(item, t0);
    expect(elapsedMs(s, t0 + 10 * MIN)).toBe(10 * MIN);
    s = pauseTimer(s, t0 + 10 * MIN);
    expect(elapsedMs(s, t0 + 60 * MIN)).toBe(10 * MIN);
    s = resumeTimer(s, t0 + 60 * MIN);
    expect(elapsedMs(s, t0 + 65 * MIN)).toBe(15 * MIN);
  });

  it('ignores a repeated pause or resume', () => {
    const running = startTimer(item, t0);
    expect(resumeTimer(running, t0 + MIN)).toBe(running);
    const paused = pauseTimer(running, t0 + MIN);
    expect(pauseTimer(paused, t0 + 2 * MIN)).toBe(paused);
  });

  it('survives a reload: elapsed time comes from the stored timestamps', () => {
    const stored = JSON.parse(JSON.stringify(startTimer(item, t0))) as ActiveSession;
    expect(elapsedMs(stored, t0 + 25 * MIN)).toBe(25 * MIN);
  });

  it('rounds to whole minutes for the log form, at least 1', () => {
    const s = startTimer(item, t0);
    expect(elapsedMinutes(s, t0 + 20_000)).toBe(1);
    expect(elapsedMinutes(s, t0 + 44.6 * MIN)).toBe(45);
  });

  it('builds the session record dated on the start day, dropping blank notes', () => {
    const s = startTimer(item, new Date(2026, 11, 7, 23, 50).getTime());
    expect(sessionFromTimer(s, { minutes: 40, questionsDone: 10, questionsCorrect: 7, notes: '  ' })).toEqual({
      date: '2026-12-07',
      subjectId: 'penal',
      kind: 'teoria',
      label: 'Teoria + questões',
      minutes: 40,
      questionsDone: 10,
      questionsCorrect: 7,
    });
    expect(sessionFromTimer(s, { minutes: 40, questionsDone: 0, questionsCorrect: 0, notes: 'Revisar prazos' }).notes).toBe(
      'Revisar prazos',
    );
  });
});
