import { describe, expect, it } from 'vitest';
import { PLAN_TEMPLATES } from '../data/templates';
import { addDaysTo } from './dates';
import {
  MINIMUM_MODE_PLAN,
  freeSessionItem,
  itemDoneMinutes,
  nextPhase,
  phaseFor,
  planFor,
  plannedMinutes,
  toggleDay,
} from './plan';

const plan = (day: string, minimumDays: string[] = []) => planFor(day, PLAN_TEMPLATES, minimumDays);

describe('freeSessionItem', () => {
  it('is a theory session of the subject, or an essay session for Redação', () => {
    expect(freeSessionItem('penal')).toEqual({ kind: 'teoria', minutes: 0, label: 'Sessão livre', subjectId: 'penal' });
    expect(freeSessionItem('redacao').kind).toBe('redacao');
  });
});

describe('phaseFor', () => {
  it.each([
    ['2026-11-30', undefined],
    ['2026-12-01', 'fase1'],
    ['2027-01-10', 'fase1'],
    ['2027-01-11', 'fase2'],
    ['2027-02-21', 'fase2'],
    ['2027-02-22', 'fase3'],
    ['2027-03-14', 'fase3'],
    ['2027-03-15', undefined],
  ])('%s -> %s', (day, id) => {
    expect(phaseFor(day, PLAN_TEMPLATES)?.id).toBe(id);
  });
});

describe('planFor', () => {
  it('is empty outside the phases and on Sundays', () => {
    expect(plan('2026-11-30')).toEqual([]);
    expect(plan('2026-12-06')).toEqual([]);
    expect(plan('2027-03-14')).toEqual([]);
  });

  it('alternates Constitucional and Administrativo on Thursdays', () => {
    expect(plan('2026-12-03')[0].subjectId).toBe('constitucional');
    expect(plan('2026-12-10')[0].subjectId).toBe('administrativo');
    expect(plan('2026-12-17')[0].subjectId).toBe('constitucional');
  });

  it('plans 3 hours Monday to Saturday in Fase 1', () => {
    for (let i = 0; i < 6; i++) expect(plannedMinutes(plan(addDaysTo('2026-12-07', i)))).toBe(180);
  });

  it('switches Direito and Português to questions in Fase 2, keeping other subjects', () => {
    expect(plan('2027-01-11')[0]).toMatchObject({ subjectId: 'proc_civil', kind: 'questoes' });
    expect(plan('2027-01-11')[1]).toMatchObject({ subjectId: 'portugues', kind: 'questoes' });
    expect(plan('2027-01-14')[1]).toMatchObject({ subjectId: 'informatica', kind: 'teoria' });
  });

  it('alternates essay Saturday and partial mock Saturday in Fase 2', () => {
    expect(plan('2027-01-16')[0].kind).toBe('redacao');
    expect(plan('2027-01-23')).toEqual([{ kind: 'simulado', minutes: 210, label: 'Simulado parcial' }]);
    expect(plan('2027-01-30')[0].kind).toBe('redacao');
  });

  it('covers each Direito sub-area twice on Mon–Thu of Fase 3', () => {
    const counts: Record<string, number> = {};
    for (let week = 0; week < 3; week++) {
      for (let d = 0; d < 4; d++) {
        const id = plan(addDaysTo('2027-02-22', week * 7 + d))[0].subjectId ?? '';
        counts[id] = (counts[id] ?? 0) + 1;
      }
    }
    expect(counts).toEqual({ proc_civil: 2, proc_penal: 2, penal: 2, constitucional: 2, administrativo: 2, normas: 2 });
  });

  it('schedules the full mock on Fase 3 Saturdays', () => {
    expect(plan('2027-03-13')).toMatchObject([{ kind: 'simulado', minutes: 300 }]);
  });

  it('replaces the day with "Modo mínimo" when turned on', () => {
    expect(plan('2026-12-24', ['2026-12-24'])).toBe(MINIMUM_MODE_PLAN);
    expect(plannedMinutes(MINIMUM_MODE_PLAN)).toBe(30);
  });
});

describe('nextPhase', () => {
  it('finds the next phase to start', () => {
    expect(nextPhase('2026-11-30', PLAN_TEMPLATES)?.id).toBe('fase1');
    expect(nextPhase('2026-12-15', PLAN_TEMPLATES)?.id).toBe('fase2');
    expect(nextPhase('2027-03-01', PLAN_TEMPLATES)).toBeUndefined();
  });
});

describe('toggleDay', () => {
  it('adds a missing day and removes a present one', () => {
    expect(toggleDay([], '2026-12-24')).toEqual(['2026-12-24']);
    expect(toggleDay(['2026-12-24', '2026-12-25'], '2026-12-24')).toEqual(['2026-12-25']);
  });
});

describe('itemDoneMinutes', () => {
  const session = (minutes: number, subjectId: string | undefined, label: string) => ({
    date: '2026-12-07',
    kind: 'teoria' as const,
    minutes,
    questionsDone: 0,
    questionsCorrect: 0,
    subjectId,
    label,
  });
  const sessions = [
    session(40, 'proc_civil', 'Teoria + questões'),
    session(30, 'proc_civil', 'Sessão livre'),
    session(20, undefined, 'Caderno de erros'),
    session(15, 'portugues', 'Teoria + questões'),
  ];

  it('matches by subject, including free sessions', () => {
    expect(itemDoneMinutes({ kind: 'teoria', minutes: 90, label: 'Teoria + questões', subjectId: 'proc_civil' }, sessions)).toBe(70);
  });
  it('matches items without a subject by label', () => {
    expect(itemDoneMinutes({ kind: 'revisao', minutes: 30, label: 'Caderno de erros' }, sessions)).toBe(20);
    expect(itemDoneMinutes({ kind: 'questoes', minutes: 120, label: 'Questões mistas (Direito + Português)' }, sessions)).toBe(0);
  });
});
