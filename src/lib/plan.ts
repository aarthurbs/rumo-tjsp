import { isoWeekday, weeksBetween } from './dates';
import type { Day, PlanItem, PlanTemplate, StudySession } from './types';

export const MINIMUM_MODE_PLAN: PlanItem[] = [{ kind: 'questoes', minutes: 30, label: 'Questões de Direito' }];

export function phaseFor(day: Day, templates: PlanTemplate[]): PlanTemplate | undefined {
  return templates.find((t) => t.start <= day && day <= t.end);
}

export function planFor(day: Day, templates: PlanTemplate[], minimumModeDays: Day[]): PlanItem[] {
  if (minimumModeDays.includes(day)) return MINIMUM_MODE_PLAN;
  const phase = phaseFor(day, templates);
  if (!phase) return [];
  const variants = phase.week[isoWeekday(day)];
  if (variants.length === 0) return [];
  return variants[weeksBetween(phase.start, day) % variants.length];
}

export const plannedMinutes = (items: PlanItem[]): number => items.reduce((sum, i) => sum + i.minutes, 0);

/** A session started from a subject rather than from the plan. */
export const freeSessionItem = (subjectId: string): PlanItem => ({
  kind: subjectId === 'redacao' ? 'redacao' : 'teoria',
  minutes: 0,
  label: 'Sessão livre',
  subjectId,
});

export function nextPhase(day: Day, templates: PlanTemplate[]): PlanTemplate | undefined {
  return templates.filter((t) => t.start > day).sort((a, b) => a.start.localeCompare(b.start))[0];
}

export const toggleDay = (days: Day[], day: Day): Day[] =>
  days.includes(day) ? days.filter((d) => d !== day) : [...days, day];

/** Minutes logged toward a planned item: same subject or, for items without one, same label. */
export function itemDoneMinutes(item: PlanItem, daySessions: StudySession[]): number {
  return daySessions
    .filter((s) => (item.subjectId ? s.subjectId === item.subjectId : !s.subjectId && s.label === item.label))
    .reduce((sum, s) => sum + s.minutes, 0);
}
