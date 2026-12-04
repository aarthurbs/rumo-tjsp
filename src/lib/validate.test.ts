import { describe, expect, it } from 'vitest';
import { PLAN_TEMPLATES } from '../data/templates';
import type { PlanTemplate } from './types';
import {
  isIntInRange,
  isRecord,
  parseCount,
  validateDate,
  validateErrorEntry,
  validateEssay,
  validateExamSettings,
  validateMock,
  validatePlanTemplate,
  validateSessionLog,
} from './validate';

describe('isRecord', () => {
  it('accepts plain objects only', () => {
    expect(isRecord({ a: 1 })).toBe(true);
    expect(isRecord([])).toBe(false);
    expect(isRecord(null)).toBe(false);
    expect(isRecord('x')).toBe(false);
  });
});

describe('validateExamSettings', () => {
  const ok = { examDate: '2027-03-14', circunscricaoRedacoes: 300, blockIIISplit: { atualidades: 4, matematica: 4, informatica: 9, rl: 7 } };
  it('accepts valid settings, with or without the circunscrição number', () => {
    expect(validateExamSettings(ok)).toEqual([]);
    expect(validateExamSettings({ ...ok, circunscricaoRedacoes: null })).toEqual([]);
  });
  it('rejects a missing date and a non-positive circunscrição number', () => {
    expect(validateExamSettings({ ...ok, examDate: '' })).toEqual(['Informe a data.']);
    expect(validateExamSettings({ ...ok, circunscricaoRedacoes: 0 })).toHaveLength(1);
  });
  it('requires the Bloco III areas to be whole numbers adding up to 24', () => {
    expect(validateExamSettings({ ...ok, blockIIISplit: { ...ok.blockIIISplit, rl: 8 } })).toEqual([
      'Bloco III: as áreas devem somar 24 questões.',
    ]);
    expect(validateExamSettings({ ...ok, blockIIISplit: { ...ok.blockIIISplit, rl: Number.NaN } })).toEqual([
      'Bloco III: cada área vai de 0 a 24 questões.',
    ]);
  });
});

describe('validatePlanTemplate', () => {
  const [fase1, fase2] = PLAN_TEMPLATES;
  const withItem = (t: PlanTemplate, minutes: number, label: string): PlanTemplate => ({
    ...t,
    week: { ...t.week, 7: [[{ kind: 'revisao', minutes, label }]] },
  });
  it('accepts the default phases', () => {
    expect(PLAN_TEMPLATES.flatMap((t) => validatePlanTemplate(t, PLAN_TEMPLATES))).toEqual([]);
  });
  it('rejects missing, reversed or overlapping periods', () => {
    expect(validatePlanTemplate({ ...fase1, end: '' }, PLAN_TEMPLATES)).toEqual(['Informe o início e o fim da fase.']);
    expect(validatePlanTemplate({ ...fase1, end: '2026-11-30' }, PLAN_TEMPLATES)).toEqual(['O início da fase deve vir antes do fim.']);
    expect(validatePlanTemplate({ ...fase1, end: fase2.start }, PLAN_TEMPLATES)).toEqual(['O período se sobrepõe ao de outra fase.']);
  });
  it('requires 1–600 minutes and a description for every session', () => {
    expect(validatePlanTemplate(withItem(fase1, 0, 'Revisão'), PLAN_TEMPLATES)).toEqual(['Cada sessão deve ter de 1 a 600 minutos.']);
    expect(validatePlanTemplate(withItem(fase1, 30, '  '), PLAN_TEMPLATES)).toEqual(['Toda sessão precisa de uma descrição.']);
  });
});

describe('isIntInRange', () => {
  it('accepts only integers inside the range', () => {
    expect(isIntInRange(5, 0, 10)).toBe(true);
    expect(isIntInRange(0, 0, 10)).toBe(true);
    expect(isIntInRange(5.5, 0, 10)).toBe(false);
    expect(isIntInRange(-1, 0, 10)).toBe(false);
    expect(isIntInRange(Number.NaN, 0, 10)).toBe(false);
  });
});

describe('validateSessionLog', () => {
  it('accepts a valid log', () => {
    expect(validateSessionLog({ minutes: 90, questionsDone: 20, questionsCorrect: 15 })).toEqual([]);
    expect(validateSessionLog({ minutes: 30, questionsDone: 0, questionsCorrect: 0 })).toEqual([]);
  });
  it('requires minutes > 0', () => {
    expect(validateSessionLog({ minutes: 0, questionsDone: 0, questionsCorrect: 0 })).toHaveLength(1);
  });
  it('rejects more correct answers than questions', () => {
    expect(validateSessionLog({ minutes: 60, questionsDone: 10, questionsCorrect: 11 })).toEqual([
      'Acertos não podem passar do total de questões.',
    ]);
  });
  it('rejects negative counts', () => {
    expect(validateSessionLog({ minutes: 60, questionsDone: -1, questionsCorrect: 0 }).length).toBeGreaterThan(0);
  });
});

describe('validateMock', () => {
  const ok = { portugues: 10, direito: 20, gerais: 15, durationMinutes: 300 };
  it('accepts a valid mock, with or without essay score', () => {
    expect(validateMock(ok)).toEqual([]);
    expect(validateMock({ ...ok, essayScore: 30 })).toEqual([]);
  });
  it('rejects out-of-range values', () => {
    expect(validateMock({ ...ok, portugues: 17 })).toHaveLength(1);
    expect(validateMock({ ...ok, direito: 31 })).toHaveLength(1);
    expect(validateMock({ ...ok, gerais: 25 })).toHaveLength(1);
    expect(validateMock({ ...ok, durationMinutes: 0 })).toHaveLength(1);
    expect(validateMock({ ...ok, essayScore: 41 })).toHaveLength(1);
  });
});

describe('validateEssay', () => {
  const ok = { theme: 'Tema', lines: 25, scores: { tema: 8, estrutura: 8, lingua: 7, coesao: 7 } };
  it('accepts a valid essay', () => {
    expect(validateEssay(ok)).toEqual([]);
  });
  it('rejects empty theme, zero lines and criteria above 10', () => {
    expect(validateEssay({ ...ok, theme: '  ' })).toHaveLength(1);
    expect(validateEssay({ ...ok, lines: 0 })).toHaveLength(1);
    expect(validateEssay({ ...ok, scores: { ...ok.scores, coesao: 11 } })).toHaveLength(1);
  });
});

describe('validateErrorEntry', () => {
  it('accepts an entry with the required fields', () => {
    expect(validateErrorEntry({ subjectId: 'penal', wrong: 'Questão 12', why: 'Li rápido demais', rule: 'Regra anotada' })).toEqual([]);
  });
  it('requires subject, what, why and rule', () => {
    expect(validateErrorEntry({ subjectId: '', wrong: ' ', why: '', rule: '' })).toHaveLength(4);
  });
});

describe('parseCount', () => {
  it('reads numbers and turns empty or invalid text into NaN', () => {
    expect(parseCount('12')).toBe(12);
    expect(parseCount(' 3 ')).toBe(3);
    expect(parseCount('')).toBeNaN();
    expect(parseCount('abc')).toBeNaN();
  });
});

describe('validateDate', () => {
  it('requires a yyyy-MM-dd day', () => {
    expect(validateDate('2026-12-04')).toEqual([]);
    expect(validateDate('')).toEqual(['Informe a data.']);
  });
});
