import { EXAM_RULES } from './exam';
import type { BlockIIISplit, EssayScores, MockScores, PlanTemplate } from './types';

/** A plain JSON object (not null, not a list). */
export const isRecord = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

export const isIntInRange = (n: number, min: number, max: number): boolean =>
  Number.isInteger(n) && n >= min && n <= max;

export interface SessionLogInput {
  minutes: number;
  questionsDone: number;
  questionsCorrect: number;
}

export function validateSessionLog(i: SessionLogInput): string[] {
  const errors: string[] = [];
  if (!isIntInRange(i.minutes, 1, 24 * 60)) errors.push('Informe os minutos estudados (maior que zero).');
  if (!isIntInRange(i.questionsDone, 0, 10_000)) errors.push('Questões feitas deve ser um número inteiro.');
  if (!isIntInRange(i.questionsCorrect, 0, 10_000)) errors.push('Acertos deve ser um número inteiro.');
  else if (i.questionsCorrect > i.questionsDone) errors.push('Acertos não podem passar do total de questões.');
  return errors;
}

export function validateMock(m: MockScores & { durationMinutes: number; essayScore?: number }): string[] {
  const errors: string[] = [];
  if (!isIntInRange(m.portugues, 0, EXAM_RULES.portugues.questions)) errors.push('Português: de 0 a 16 acertos.');
  if (!isIntInRange(m.direito, 0, EXAM_RULES.direito.questions)) errors.push('Direito: de 0 a 30 acertos.');
  if (!isIntInRange(m.gerais, 0, EXAM_RULES.gerais.questions)) errors.push('Conhecimentos Gerais: de 0 a 24 acertos.');
  if (!isIntInRange(m.durationMinutes, 1, 24 * 60)) errors.push('Informe a duração em minutos.');
  if (m.essayScore !== undefined && !isIntInRange(m.essayScore, 0, EXAM_RULES.essay.max)) {
    errors.push('Nota da redação: de 0 a 40.');
  }
  return errors;
}

export function validateEssay(e: { theme: string; lines: number; scores: EssayScores }): string[] {
  const errors: string[] = [];
  if (e.theme.trim() === '') errors.push('Informe o tema.');
  if (!isIntInRange(e.lines, 1, 100)) errors.push('Informe o número de linhas.');
  if (Object.values(e.scores).some((v) => !isIntInRange(v, 0, EXAM_RULES.essay.criterionMax))) {
    errors.push('Cada critério vale de 0 a 10.');
  }
  return errors;
}

export function validateErrorEntry(e: { subjectId: string; wrong: string; why: string; rule: string }): string[] {
  const errors: string[] = [];
  if (!e.subjectId) errors.push('Escolha a matéria.');
  if (!e.wrong.trim()) errors.push('Preencha o que você errou.');
  if (!e.why.trim()) errors.push('Preencha por que errou.');
  if (!e.rule.trim()) errors.push('Preencha a regra correta.');
  return errors;
}

/** A number typed in a form field; an empty field becomes NaN so required checks fail. */
export const parseCount = (text: string): number => (text.trim() === '' ? Number.NaN : Number(text));

export const validateDate = (day: string): string[] => (/^\d{4}-\d{2}-\d{2}$/.test(day) ? [] : ['Informe a data.']);

export function validateExamSettings(s: {
  examDate: string;
  circunscricaoRedacoes: number | null;
  blockIIISplit: BlockIIISplit;
}): string[] {
  const errors = validateDate(s.examDate);
  if (s.circunscricaoRedacoes !== null && !isIntInRange(s.circunscricaoRedacoes, 1, 100_000)) {
    errors.push('Redações corrigidas: use um número inteiro maior que zero, ou deixe em branco.');
  }
  const total = EXAM_RULES.gerais.questions;
  const parts = Object.values(s.blockIIISplit);
  if (parts.some((n) => !isIntInRange(n, 0, total))) errors.push(`Bloco III: cada área vai de 0 a ${total} questões.`);
  else if (parts.reduce((sum, n) => sum + n, 0) !== total) errors.push(`Bloco III: as áreas devem somar ${total} questões.`);
  return errors;
}

/** A phase and its weekly plan; `all` holds every phase (this one included) to check overlaps. */
export function validatePlanTemplate(t: PlanTemplate, all: PlanTemplate[]): string[] {
  const errors: string[] = [];
  if (validateDate(t.start).length > 0 || validateDate(t.end).length > 0) errors.push('Informe o início e o fim da fase.');
  else if (t.start > t.end) errors.push('O início da fase deve vir antes do fim.');
  else if (all.some((o) => o.id !== t.id && t.start <= o.end && o.start <= t.end)) {
    errors.push('O período se sobrepõe ao de outra fase.');
  }
  const items = Object.values(t.week).flat(2);
  if (items.some((i) => !isIntInRange(i.minutes, 1, 600))) errors.push('Cada sessão deve ter de 1 a 600 minutos.');
  if (items.some((i) => i.label.trim() === '')) errors.push('Toda sessão precisa de uma descrição.');
  return errors;
}
