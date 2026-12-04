import type { ErrorEntry, Essay, MockExam, PlanTemplate, Settings, StudySession, Subject, Topic } from './types';
import { isRecord } from './validate';

const BACKUP_APP = 'rumo-tjsp';
const BACKUP_VERSION = 1;

/** Every Dexie table, all of them saved and restored together. */
export const BACKUP_TABLES = [
  'subjects',
  'topics',
  'planTemplates',
  'sessions',
  'errors',
  'essays',
  'mockExams',
  'settings',
] as const;

export interface BackupData {
  subjects: Subject[];
  topics: Topic[];
  planTemplates: PlanTemplate[];
  sessions: StudySession[];
  errors: ErrorEntry[];
  essays: Essay[];
  mockExams: MockExam[];
  settings: Settings[];
}

export interface Backup {
  app: typeof BACKUP_APP;
  version: typeof BACKUP_VERSION;
  /** ISO timestamp. */
  exportedAt: string;
  data: BackupData;
}

export const makeBackup = (data: BackupData, now: Date): Backup => ({
  app: BACKUP_APP,
  version: BACKUP_VERSION,
  exportedAt: now.toISOString(),
  data,
});

/**
 * Checks a backup file before it may replace the data on this device: the app marker, the version,
 * every table as a list of records and the settings row. Fields inside each record are not checked.
 */
export function parseBackup(text: string): { backup: Backup } | { error: string } {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { error: 'O arquivo não é um JSON válido.' };
  }
  if (!isRecord(raw) || raw.app !== BACKUP_APP || !isRecord(raw.data) || typeof raw.exportedAt !== 'string') {
    return { error: 'Este arquivo não é um backup do Rumo TJSP.' };
  }
  if (Number.isNaN(Date.parse(raw.exportedAt))) return { error: 'Este arquivo não é um backup do Rumo TJSP.' };
  if (raw.version !== BACKUP_VERSION) return { error: 'Esta versão de backup não é suportada.' };
  const data = raw.data;
  const complete = BACKUP_TABLES.every((name) => {
    const rows = data[name];
    return Array.isArray(rows) && rows.every(isRecord);
  });
  const settings = data.settings as Record<string, unknown>[] | undefined;
  if (!complete || !settings?.some((s) => s.id === 'app')) return { error: 'O backup está incompleto ou corrompido.' };
  return { backup: raw as unknown as Backup };
}
