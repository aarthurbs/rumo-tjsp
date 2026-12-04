import Dexie, { type EntityTable } from 'dexie';
import type {
  ErrorEntry,
  Essay,
  MockExam,
  PlanTemplate,
  Settings,
  StudySession,
  Subject,
  Topic,
} from '../lib/types';
import { seedData } from './seed';

export const db = new Dexie('rumo-tjsp') as Dexie & {
  subjects: EntityTable<Subject, 'id'>;
  topics: EntityTable<Topic, 'id'>;
  planTemplates: EntityTable<PlanTemplate, 'id'>;
  sessions: EntityTable<StudySession, 'id'>;
  errors: EntityTable<ErrorEntry, 'id'>;
  essays: EntityTable<Essay, 'id'>;
  mockExams: EntityTable<MockExam, 'id'>;
  settings: EntityTable<Settings, 'id'>;
};

db.version(1).stores({
  subjects: 'id, block',
  topics: '++id, subjectId',
  planTemplates: 'id',
  sessions: '++id, date, subjectId',
  errors: '++id, subjectId, nextReviewAt',
  essays: '++id, date',
  mockExams: '++id, date',
  settings: 'id',
});

// Runs once, when the database is first created on this device.
db.on('populate', async (tx) => {
  const data = seedData();
  await Promise.all([
    tx.table('subjects').bulkAdd(data.subjects),
    tx.table('topics').bulkAdd(data.topics),
    tx.table('planTemplates').bulkAdd(data.planTemplates),
    tx.table('settings').add(data.settings),
  ]);
});
