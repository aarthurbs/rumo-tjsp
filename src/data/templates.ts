import type { IsoWeekday, PlanItem, PlanTemplate } from '../lib/types';

const study = (subjectId: string, minutes: number): PlanItem => ({
  kind: 'teoria',
  minutes,
  label: 'Teoria + questões',
  subjectId,
});
const errorNotebook = (minutes: number): PlanItem => ({ kind: 'revisao', minutes, label: 'Caderno de erros' });
const mixed = (minutes: number): PlanItem => ({
  kind: 'questoes',
  minutes,
  label: 'Questões mistas (Direito + Português)',
});

const thursdayRest = [study('informatica', 30), study('matematica', 30), errorNotebook(30)];

const phase1Week: Record<IsoWeekday, PlanItem[][]> = {
  1: [[study('proc_civil', 90), study('portugues', 60), errorNotebook(30)]],
  2: [[study('proc_penal', 90), study('rl', 60), errorNotebook(30)]],
  3: [[study('penal', 90), study('portugues', 60), errorNotebook(30)]],
  // Constitucional and Administrativo alternate weeks.
  4: [
    [study('constitucional', 90), ...thursdayRest],
    [study('administrativo', 90), ...thursdayRest],
  ],
  5: [[study('normas', 90), study('portugues', 60), study('atualidades', 30)]],
  6: [[mixed(120), { kind: 'revisao', minutes: 60, label: 'Revisão semanal' }]],
  7: [],
};

// Fase 2: Direito and Português sessions default to questions.
const QUESTION_FOCUS = new Set(['proc_civil', 'proc_penal', 'penal', 'constitucional', 'administrativo', 'normas', 'portugues']);
const toQuestions = (variants: PlanItem[][]): PlanItem[][] =>
  variants.map((items) =>
    items.map((i) =>
      i.subjectId && QUESTION_FOCUS.has(i.subjectId) ? { ...i, kind: 'questoes' as const, label: 'Questões' } : i,
    ),
  );

// Fase 3, Mon–Thu: each Direito sub-area appears twice over the 3 weeks.
const finalStretch = (subjectIds: string[]): PlanItem[][] =>
  subjectIds.map((subjectId) => [
    { kind: 'revisao', minutes: 120, label: 'Lei seca + questões', subjectId },
    errorNotebook(60),
  ]);

export const PLAN_TEMPLATES: PlanTemplate[] = [
  { id: 'fase1', name: 'Fase 1 – Base', start: '2026-12-01', end: '2027-01-10', week: phase1Week },
  {
    id: 'fase2',
    name: 'Fase 2 – Questões',
    start: '2027-01-11',
    end: '2027-02-21',
    week: {
      1: toQuestions(phase1Week[1]),
      2: toQuestions(phase1Week[2]),
      3: toQuestions(phase1Week[3]),
      4: toQuestions(phase1Week[4]),
      5: toQuestions(phase1Week[5]),
      // Partial mock every other Saturday.
      6: [
        [{ kind: 'redacao', minutes: 60, label: 'Redação', subjectId: 'redacao' }, mixed(90), errorNotebook(30)],
        [{ kind: 'simulado', minutes: 210, label: 'Simulado parcial' }],
      ],
      7: [],
    },
  },
  {
    id: 'fase3',
    name: 'Fase 3 – Reta final',
    start: '2027-02-22',
    end: '2027-03-14',
    week: {
      1: finalStretch(['proc_civil', 'administrativo', 'penal']),
      2: finalStretch(['proc_penal', 'normas', 'constitucional']),
      3: finalStretch(['penal', 'proc_civil', 'administrativo']),
      4: finalStretch(['constitucional', 'proc_penal', 'normas']),
      5: [
        [
          { kind: 'revisao', minutes: 60, label: 'Revisão leve', subjectId: 'portugues' },
          { kind: 'revisao', minutes: 30, label: 'Revisão leve', subjectId: 'atualidades' },
        ],
      ],
      6: [[{ kind: 'simulado', minutes: 300, label: 'Simulado completo (70 questões + redação), à tarde' }]],
      7: [],
    },
  },
];
