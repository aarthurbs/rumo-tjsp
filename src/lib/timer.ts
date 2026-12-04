import { toDay } from './dates';
import type { ActiveSession, PlanItem, StudySession } from './types';
import type { SessionLogInput } from './validate';

export const startTimer = (item: PlanItem, now: number): ActiveSession => ({
  item,
  startedAt: now,
  runningSince: now,
  accumulatedMs: 0,
});

export const pauseTimer = (s: ActiveSession, now: number): ActiveSession =>
  s.runningSince === null
    ? s
    : { ...s, runningSince: null, accumulatedMs: s.accumulatedMs + Math.max(0, now - s.runningSince) };

export const resumeTimer = (s: ActiveSession, now: number): ActiveSession =>
  s.runningSince === null ? { ...s, runningSince: now } : s;

/** Derived from stored timestamps only, so it survives navigation and reloads. */
export const elapsedMs = (s: ActiveSession, now: number): number =>
  s.accumulatedMs + (s.runningSince === null ? 0 : Math.max(0, now - s.runningSince));

/** Whole minutes to prefill the log form; at least 1 so a short session can still be saved. */
export const elapsedMinutes = (s: ActiveSession, now: number): number =>
  Math.max(1, Math.round(elapsedMs(s, now) / 60_000));

/** The session record to store; dated on the day the timer started. */
export function sessionFromTimer(s: ActiveSession, log: SessionLogInput & { notes?: string }): StudySession {
  const notes = log.notes?.trim();
  return {
    date: toDay(new Date(s.startedAt)),
    subjectId: s.item.subjectId,
    kind: s.item.kind,
    label: s.item.label,
    minutes: log.minutes,
    questionsDone: log.questionsDone,
    questionsCorrect: log.questionsCorrect,
    ...(notes ? { notes } : {}),
  };
}
