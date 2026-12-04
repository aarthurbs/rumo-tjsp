import { useLiveQuery } from 'dexie-react-hooks';
import edital from '../data/edital.json';
import { BACKUP_TABLES, makeBackup, type Backup } from '../lib/backup';
import { toDay } from '../lib/dates';
import { reviewLeitner } from '../lib/leitner';
import { cleanErrorInput, newErrorEntry, type ErrorInput } from '../lib/notebook';
import { toggleDay } from '../lib/plan';
import { mergeTopics } from '../lib/syllabus';
import { pauseTimer, resumeTimer, sessionFromTimer, startTimer } from '../lib/timer';
import type { Day, ErrorEntry, Essay, MockExam, PlanItem, PlanTemplate, Settings, TopicStatus } from '../lib/types';
import type { SessionLogInput } from '../lib/validate';
import { db } from './db';

export const useSettings = () => useLiveQuery(() => db.settings.get('app'));
const SUBJECT_ORDER = edital.subjects.map((s) => s.id);
/** Subjects in edital order (the table itself returns them sorted by id). */
export const useSubjects = () =>
  useLiveQuery(async () =>
    (await db.subjects.toArray()).sort((a, b) => SUBJECT_ORDER.indexOf(a.id) - SUBJECT_ORDER.indexOf(b.id)),
  );
export const useTemplates = () => useLiveQuery(() => db.planTemplates.toArray());
export const useSessions = () => useLiveQuery(() => db.sessions.toArray());

/** Reads the settings row and applies the returned patch atomically; `null` means no change. */
function patchSettings(change: (s: Settings) => Partial<Settings> | null) {
  return db.transaction('rw', db.settings, async () => {
    const settings = await db.settings.get('app');
    const patch = settings ? change(settings) : null;
    if (patch) await db.settings.update('app', patch);
  });
}

// Starting while a session runs keeps the running one; callers then just open it.
export const startSession = (item: PlanItem) =>
  patchSettings((s) => (s.activeSession ? null : { activeSession: startTimer(item, Date.now()) }));
export const pauseSession = () =>
  patchSettings((s) => (s.activeSession ? { activeSession: pauseTimer(s.activeSession, Date.now()) } : null));
export const resumeSession = () =>
  patchSettings((s) => (s.activeSession ? { activeSession: resumeTimer(s.activeSession, Date.now()) } : null));
export const discardSession = () => patchSettings(() => ({ activeSession: null }));
export const toggleMinimumMode = (day: Day) =>
  patchSettings((s) => ({ minimumModeDays: toggleDay(s.minimumModeDays, day) }));

/** Stores the finished session and clears the timer in one transaction. */
export function saveSession(log: SessionLogInput & { notes: string }) {
  return db.transaction('rw', db.settings, db.sessions, async () => {
    const settings = await db.settings.get('app');
    if (!settings?.activeSession) return;
    await db.sessions.add(sessionFromTimer(settings.activeSession, log));
    await db.settings.update('app', { activeSession: null });
  });
}

export const useErrors = () => useLiveQuery(() => db.errors.toArray());
/** `undefined` while loading, `null` when the entry does not exist. */
export const useErrorEntry = (id: number) =>
  useLiveQuery(async () => (Number.isInteger(id) ? ((await db.errors.get(id)) ?? null) : null), [id]);

export const addError = (input: ErrorInput) => db.errors.add(newErrorEntry(input, toDay(new Date())));
export const updateError = (id: number, input: ErrorInput) => db.errors.update(id, cleanErrorInput(input));

/** "Acertei"/"Errei": moves the entry along the Leitner intervals and stamps today's review. */
export async function reviewError(entry: ErrorEntry, correct: boolean): Promise<void> {
  if (entry.id === undefined) return;
  const today = toDay(new Date());
  await db.errors.update(entry.id, { ...reviewLeitner(entry, correct, today), lastReviewedAt: today });
}

/** Newest first. */
export const useMockExams = () => useLiveQuery(() => db.mockExams.orderBy('date').reverse().toArray());
export const useEssays = () => useLiveQuery(() => db.essays.orderBy('date').reverse().toArray());
export const addMockExam = (mock: MockExam) => db.mockExams.add(mock);
export const addEssay = (essay: Essay) => db.essays.add(essay);

/** Every topic, in edital order. */
export const useTopics = () => useLiveQuery(() => db.topics.toCollection().sortBy('order'));
export const setTopicStatus = (id: number, status: TopicStatus) => db.topics.update(id, { status });

/** Replaces the topic list of each subject in `lists`; topics that stay keep their status. */
export const replaceTopics = (lists: Record<string, string[]>) =>
  db.transaction('rw', db.topics, async () => {
    for (const [subjectId, names] of Object.entries(lists)) {
      const ofSubject = () => db.topics.where('subjectId').equals(subjectId);
      const existing = await ofSubject().toArray();
      await ofSubject().delete();
      await db.topics.bulkAdd(mergeTopics(subjectId, existing, names).topics);
    }
  });

export const updateSettings = (patch: Partial<Settings>) => db.settings.update('app', patch);
export const saveTemplates = (templates: PlanTemplate[]) => db.planTemplates.bulkPut(templates);

/** A snapshot of every table. A running timer stays on this device and is not exported. */
export const exportData = (): Promise<Backup> =>
  db.transaction('r', db.tables, async () => {
    const [subjects, topics, planTemplates, sessions, errors, essays, mockExams, settings] = await Promise.all([
      db.subjects.toArray(),
      db.topics.toArray(),
      db.planTemplates.toArray(),
      db.sessions.toArray(),
      db.errors.toArray(),
      db.essays.toArray(),
      db.mockExams.toArray(),
      db.settings.toArray(),
    ]);
    const data = { subjects, topics, planTemplates, sessions, errors, essays, mockExams };
    return makeBackup({ ...data, settings: settings.map((s) => ({ ...s, activeSession: null })) }, new Date());
  });

/** Replaces all data on this device with the backup's, in one transaction: all or nothing. */
export const importData = ({ data }: Backup) =>
  db.transaction('rw', db.tables, async () => {
    await Promise.all(db.tables.map((table) => table.clear()));
    await Promise.all(BACKUP_TABLES.map((name) => db.table(name).bulkAdd(data[name])));
  });
