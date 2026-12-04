import { addDaysTo, weekDays, weekStart } from './dates';
import { planFor, plannedMinutes } from './plan';
import { accuracy } from './stats';
import { dayStatus } from './streak';
import type { Day, PlanTemplate, StudySession } from './types';

export interface WeekSummary {
  plannedMinutes: number;
  minutes: number;
  questionsDone: number;
  questionsCorrect: number;
  /** Days whose plan (or "Modo mínimo") was completed. */
  goalDays: number;
  /** Days with something planned. */
  plannedDays: number;
}

/** Totals for the week that starts on `start` (a Monday), measured against the plan. */
export function weekSummary(
  sessions: StudySession[],
  templates: PlanTemplate[],
  minimumModeDays: Day[],
  start: Day,
): WeekSummary {
  const summary: WeekSummary = {
    plannedMinutes: 0,
    minutes: 0,
    questionsDone: 0,
    questionsCorrect: 0,
    goalDays: 0,
    plannedDays: 0,
  };
  for (const day of weekDays(start)) {
    const planned = plannedMinutes(planFor(day, templates, minimumModeDays));
    let done = 0;
    for (const s of sessions) {
      if (s.date !== day) continue;
      done += s.minutes;
      summary.questionsDone += s.questionsDone;
      summary.questionsCorrect += s.questionsCorrect;
    }
    summary.plannedMinutes += planned;
    summary.minutes += done;
    if (planned > 0) summary.plannedDays++;
    if (dayStatus(planned, done) === 'done') summary.goalDays++;
  }
  return summary;
}

/** Mondays from the week of `from` to the week of `to`, inclusive. */
export function weekStarts(from: Day, to: Day): Day[] {
  const starts: Day[] = [];
  for (let w = weekStart(from); w <= weekStart(to); w = addDaysTo(w, 7)) starts.push(w);
  return starts;
}

/** Accuracy (%) per subject for each week; subjects without questions that week are left out. */
export function accuracyByWeek(
  sessions: StudySession[],
  starts: Day[],
): { week: Day; accuracy: Record<string, number> }[] {
  return starts.map((week) => {
    const end = addDaysTo(week, 6);
    const totals: Record<string, { done: number; correct: number }> = {};
    for (const s of sessions) {
      if (!s.subjectId || s.date < week || s.date > end) continue;
      const t = (totals[s.subjectId] ??= { done: 0, correct: 0 });
      t.done += s.questionsDone;
      t.correct += s.questionsCorrect;
    }
    const byId: Record<string, number> = {};
    for (const [id, t] of Object.entries(totals)) {
      const value = accuracy(t.done, t.correct);
      if (value !== null) byId[id] = value;
    }
    return { week, accuracy: byId };
  });
}
