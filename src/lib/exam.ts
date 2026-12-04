import type { EssayScores, MockScores } from './types';

/** Fixed by the edital (VUNESP). Bloco III split is editable in Settings, not here. */
export const EXAM_RULES = {
  totalQuestions: 70,
  portugues: { questions: 16, min: 8 },
  direito: { questions: 30, min: 15 },
  gerais: { questions: 24 },
  minTotal: 35,
  essay: { max: 40, min: 24, criterionMax: 10 },
} as const;

export interface MockResult {
  total: number;
  /** 0–10 scale, two decimals. */
  score: number;
  passPortugues: boolean;
  passDireito: boolean;
  passTotal: boolean;
  passed: boolean;
}

export function evaluateMock(m: MockScores): MockResult {
  const total = m.portugues + m.direito + m.gerais;
  const passPortugues = m.portugues >= EXAM_RULES.portugues.min;
  const passDireito = m.direito >= EXAM_RULES.direito.min;
  const passTotal = total >= EXAM_RULES.minTotal;
  return {
    total,
    score: Math.round((total / EXAM_RULES.totalQuestions) * 1000) / 100,
    passPortugues,
    passDireito,
    passTotal,
    passed: passPortugues && passDireito && passTotal,
  };
}

export interface EssayResult {
  total: number;
  passed: boolean;
  warnings: string[];
}

export function evaluateEssay(lines: number, s: EssayScores): EssayResult {
  const total = s.tema + s.estrutura + s.lingua + s.coesao;
  const warnings: string[] = [];
  if (total < EXAM_RULES.essay.min) warnings.push(`Nota abaixo do mínimo de ${EXAM_RULES.essay.min} pontos.`);
  if (lines <= 20) warnings.push('Com 20 linhas ou menos, Língua e Coesão não alcançam a nota máxima.');
  if (lines <= 15) warnings.push('Com 15 linhas ou menos, a redação perde pontos.');
  return { total, passed: total >= EXAM_RULES.essay.min, warnings };
}
