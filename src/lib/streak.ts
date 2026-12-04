import { addDaysTo } from './dates';
import { planFor, plannedMinutes } from './plan';
import type { Day, PlanTemplate, StudySession } from './types';

export type DayStatus = 'done' | 'missed' | 'rest';

/** A day counts when its planned minutes (normal plan or "Modo mínimo") are completed. */
export function dayStatus(plannedMinutes: number, doneMinutes: number): DayStatus {
  if (plannedMinutes <= 0) return 'rest';
  return doneMinutes >= plannedMinutes ? 'done' : 'missed';
}

/**
 * Consecutive completed days ending today. An unfinished today does not break the streak
 * (the day is still open); rest days neither count nor break it.
 */
export function computeStreak(today: Day, firstDay: Day, statusOf: (day: Day) => DayStatus): number {
  let streak = 0;
  for (let day = today; day >= firstDay; day = addDaysTo(day, -1)) {
    const status = statusOf(day);
    if (status === 'done') streak++;
    else if (status === 'missed' && day !== today) break;
  }
  return streak;
}

/** Streak from stored data: each day's planned minutes vs. the minutes logged that day. */
export function streakFor(today: Day, templates: PlanTemplate[], minimumModeDays: Day[], sessions: StudySession[]): number {
  const done: Record<Day, number> = {};
  for (const s of sessions) done[s.date] = (done[s.date] ?? 0) + s.minutes;
  const firstDay = templates.reduce((min, t) => (t.start < min ? t.start : min), today);
  return computeStreak(today, firstDay, (day) =>
    dayStatus(plannedMinutes(planFor(day, templates, minimumModeDays)), done[day] ?? 0),
  );
}
