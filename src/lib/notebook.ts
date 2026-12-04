import { isDue, newLeitnerState } from './leitner';
import type { Day, ErrorEntry, Subject } from './types';

/** Fields the user types for an error-notebook entry. */
export type ErrorInput = Pick<ErrorEntry, 'subjectId' | 'topic' | 'wrong' | 'why' | 'rule' | 'source'>;

/** Trims the text; empty optional fields become undefined, which also clears them on update. */
export function cleanErrorInput(input: ErrorInput): ErrorInput {
  return {
    subjectId: input.subjectId,
    topic: input.topic?.trim() || undefined,
    wrong: input.wrong.trim(),
    why: input.why.trim(),
    rule: input.rule.trim(),
    source: input.source?.trim() || undefined,
  };
}

export const newErrorEntry = (input: ErrorInput, today: Day): ErrorEntry => ({
  ...cleanErrorInput(input),
  createdAt: today,
  ...newLeitnerState(today),
});

const byCreation = (a: ErrorEntry, b: ErrorEntry): number =>
  a.createdAt.localeCompare(b.createdAt) || (a.id ?? 0) - (b.id ?? 0);

/** Entries due today, longest-waiting first. */
export function dueQueue(entries: ErrorEntry[], today: Day): ErrorEntry[] {
  return entries
    .filter((e) => isDue(e, today))
    .sort((a, b) => a.nextReviewAt.localeCompare(b.nextReviewAt) || byCreation(a, b));
}

/** Today's progress: entries reviewed today out of (reviewed today + still due). */
export function reviewProgress(entries: ErrorEntry[], today: Day): { done: number; total: number } {
  const done = entries.filter((e) => e.lastReviewedAt === today).length;
  return { done, total: done + entries.filter((e) => isDue(e, today)).length };
}

export interface NotebookThread {
  subject: Subject;
  count: number;
  due: number;
  last?: ErrorEntry;
}

/** Subjects as chats: those with entries first (latest entry first), then the rest in the given order. */
export function notebookThreads(subjects: Subject[], entries: ErrorEntry[], today: Day): NotebookThread[] {
  const threads = subjects.map((subject) => {
    const own = entries.filter((e) => e.subjectId === subject.id).sort(byCreation);
    return { subject, count: own.length, due: own.filter((e) => isDue(e, today)).length, last: own.at(-1) };
  });
  return threads.sort((a, b) =>
    a.last && b.last ? byCreation(b.last, a.last) : Number(Boolean(b.last)) - Number(Boolean(a.last)),
  );
}

/** Entries grouped by creation day, oldest first (chat order). */
export function groupByDay(entries: ErrorEntry[]): { day: Day; entries: ErrorEntry[] }[] {
  const groups: { day: Day; entries: ErrorEntry[] }[] = [];
  for (const e of [...entries].sort(byCreation)) {
    const last = groups.at(-1);
    if (last?.day === e.createdAt) last.entries.push(e);
    else groups.push({ day: e.createdAt, entries: [e] });
  }
  return groups;
}
