import { describe, expect, it } from 'vitest';
import { evaluateEssay, evaluateMock } from './exam';

describe('evaluateMock', () => {
  it('passes exactly at the minimums', () => {
    expect(evaluateMock({ portugues: 8, direito: 15, gerais: 12 })).toEqual({
      total: 35,
      score: 5,
      passPortugues: true,
      passDireito: true,
      passTotal: true,
      passed: true,
    });
  });

  it('fails on each eliminatory rule', () => {
    expect(evaluateMock({ portugues: 7, direito: 30, gerais: 24 })).toMatchObject({ passPortugues: false, passed: false });
    expect(evaluateMock({ portugues: 16, direito: 14, gerais: 24 })).toMatchObject({ passDireito: false, passed: false });
    expect(evaluateMock({ portugues: 8, direito: 15, gerais: 11 })).toMatchObject({ total: 34, passTotal: false, passed: false });
  });

  it('scores on a 0–10 scale', () => {
    expect(evaluateMock({ portugues: 16, direito: 30, gerais: 24 }).score).toBe(10);
    expect(evaluateMock({ portugues: 12, direito: 22, gerais: 16 }).score).toBe(7.14);
  });
});

describe('evaluateEssay', () => {
  const full = { tema: 10, estrutura: 10, lingua: 10, coesao: 10 };

  it('passes a full essay with no warnings', () => {
    expect(evaluateEssay(25, full)).toEqual({ total: 40, passed: true, warnings: [] });
  });

  it('warns below the minimum of 24', () => {
    const r = evaluateEssay(25, { tema: 6, estrutura: 6, lingua: 5, coesao: 6 });
    expect(r).toMatchObject({ total: 23, passed: false });
    expect(r.warnings).toHaveLength(1);
  });

  it('warns on 20 lines or fewer, and again on 15 or fewer', () => {
    expect(evaluateEssay(20, full).warnings).toHaveLength(1);
    expect(evaluateEssay(15, full).warnings).toHaveLength(2);
  });
});
