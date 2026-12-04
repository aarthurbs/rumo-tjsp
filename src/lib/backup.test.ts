import { describe, expect, it } from 'vitest';
import { BACKUP_TABLES, makeBackup, parseBackup, type BackupData } from './backup';

const data: BackupData = {
  subjects: [{ id: 'penal', name: 'Direito Penal', block: 'II', color: '#B39CFF' }],
  topics: [{ id: 1, subjectId: 'penal', name: 'Tópico A', status: 'estudado', order: 0 }],
  planTemplates: [],
  sessions: [
    { id: 1, date: '2026-12-04', subjectId: 'penal', kind: 'teoria', minutes: 60, questionsDone: 10, questionsCorrect: 8 },
  ],
  errors: [],
  essays: [],
  mockExams: [],
  settings: [
    {
      id: 'app',
      examDate: '2027-03-14',
      blockIIISplit: { atualidades: 4, matematica: 4, informatica: 9, rl: 7 },
      circunscricaoRedacoes: null,
      theme: 'dark',
      suggestedMinimumDays: [],
      minimumModeDays: [],
    },
  ],
};

describe('makeBackup', () => {
  it('stamps the app, the version and the export time', () => {
    const backup = makeBackup(data, new Date('2026-12-04T12:00:00Z'));
    expect(backup).toEqual({ app: 'rumo-tjsp', version: 1, exportedAt: '2026-12-04T12:00:00.000Z', data });
  });
});

describe('parseBackup', () => {
  const backup = makeBackup(data, new Date('2026-12-04T12:00:00Z'));

  it('reads back what makeBackup wrote', () => {
    expect(parseBackup(JSON.stringify(backup))).toEqual({ backup });
  });

  it('lists every table', () => {
    expect([...BACKUP_TABLES].sort()).toEqual(Object.keys(data).sort());
  });

  it('rejects files that are not a backup of this app', () => {
    expect(parseBackup('não é json')).toHaveProperty('error');
    expect(parseBackup(JSON.stringify({ subjects: [] }))).toHaveProperty('error');
    expect(parseBackup(JSON.stringify({ ...backup, app: 'outro' }))).toHaveProperty('error');
    expect(parseBackup(JSON.stringify({ ...backup, exportedAt: 'ontem' }))).toHaveProperty('error');
    expect(parseBackup(JSON.stringify({ ...backup, version: 2 }))).toEqual({ error: 'Esta versão de backup não é suportada.' });
  });

  it('rejects a backup with a missing table or no settings row', () => {
    expect(parseBackup(JSON.stringify({ ...backup, data: { ...data, sessions: undefined } }))).toHaveProperty('error');
    expect(parseBackup(JSON.stringify({ ...backup, data: { ...data, errors: [1, 2] } }))).toHaveProperty('error');
    expect(parseBackup(JSON.stringify({ ...backup, data: { ...data, settings: [] } }))).toHaveProperty('error');
  });
});
