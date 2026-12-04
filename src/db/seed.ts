import edital from '../data/edital.json';
import { PLAN_TEMPLATES } from '../data/templates';
import type { PlanTemplate, Settings, Subject, Topic } from '../lib/types';

export interface EditalFile {
  subjects: (Subject & { topics: string[] })[];
}

export function editalToRecords(file: EditalFile): { subjects: Subject[]; topics: Topic[] } {
  return {
    subjects: file.subjects.map(({ id, name, block, color }) => ({ id, name, block, color })),
    topics: file.subjects.flatMap((s) =>
      s.topics.map((name, order) => ({ subjectId: s.id, name, status: 'nao_iniciado' as const, order })),
    ),
  };
}

export const DEFAULT_SETTINGS: Settings = {
  id: 'app',
  examDate: '2027-03-14',
  blockIIISplit: { atualidades: 4, matematica: 4, informatica: 9, rl: 7 },
  circunscricaoRedacoes: null,
  theme: 'dark',
  suggestedMinimumDays: ['2026-12-24', '2026-12-25', '2026-12-31', '2027-01-01'],
  minimumModeDays: [],
};

export function seedData(): { subjects: Subject[]; topics: Topic[]; planTemplates: PlanTemplate[]; settings: Settings } {
  // ponytail: JSON import widens `block` to string; the file is ours and covered by seed.test.ts.
  return { ...editalToRecords(edital as EditalFile), planTemplates: PLAN_TEMPLATES, settings: DEFAULT_SETTINGS };
}
