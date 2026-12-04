import type { PlanItem, StudySession } from './types';

/** Bucket for sessions/plan items without a subject (mixed questions, error notebook). */
export const OTHER_KEY = 'outros';

/** Accuracy in whole percent, or null when no questions were done. */
export const accuracy = (done: number, correct: number): number | null =>
  done > 0 ? Math.round((correct / done) * 100) : null;

export interface SubjectWeek {
  plannedMinutes: number;
  minutes: number;
  questionsDone: number;
  questionsCorrect: number;
}

/** Aggregates one week: `sessions` of that week and the plan of each of its days. */
export function summarizeWeek(sessions: StudySession[], dailyPlans: PlanItem[][]): Record<string, SubjectWeek> {
  const out: Record<string, SubjectWeek> = {};
  const row = (key: string) => (out[key] ??= { plannedMinutes: 0, minutes: 0, questionsDone: 0, questionsCorrect: 0 });
  for (const item of dailyPlans.flat()) row(item.subjectId ?? OTHER_KEY).plannedMinutes += item.minutes;
  for (const s of sessions) {
    const r = row(s.subjectId ?? OTHER_KEY);
    r.minutes += s.minutes;
    r.questionsDone += s.questionsDone;
    r.questionsCorrect += s.questionsCorrect;
  }
  return out;
}

/** Minutes and questions summed over the given sessions. */
export function sessionTotals(sessions: StudySession[]): { minutes: number; questionsDone: number; questionsCorrect: number } {
  return sessions.reduce(
    (t, s) => ({
      minutes: t.minutes + s.minutes,
      questionsDone: t.questionsDone + s.questionsDone,
      questionsCorrect: t.questionsCorrect + s.questionsCorrect,
    }),
    { minutes: 0, questionsDone: 0, questionsCorrect: 0 },
  );
}

/** Subjects whose accuracy is `gap`+ points below the average of the other subjects. */
export function lowAccuracySubjects(accBySubject: Record<string, number>, gap = 10): string[] {
  const ids = Object.keys(accBySubject);
  if (ids.length < 2) return [];
  const total = ids.reduce((sum, id) => sum + accBySubject[id], 0);
  return ids.filter((id) => accBySubject[id] <= (total - accBySubject[id]) / (ids.length - 1) - gap);
}
