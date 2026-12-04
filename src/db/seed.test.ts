import { describe, expect, it } from 'vitest';
import { addDaysTo } from '../lib/dates';
import { editalToRecords, seedData } from './seed';

describe('seedData', () => {
  const data = seedData();

  it('seeds the 12 subjects with their blocks', () => {
    expect(data.subjects).toHaveLength(12);
    const byBlock = (b: string) => data.subjects.filter((s) => s.block === b).map((s) => s.id);
    expect(byBlock('I')).toEqual(['portugues']);
    expect(byBlock('II')).toEqual(['proc_civil', 'proc_penal', 'penal', 'constitucional', 'administrativo', 'normas']);
    expect(byBlock('III')).toEqual(['rl', 'matematica', 'informatica', 'atualidades']);
    expect(byBlock('essay')).toEqual(['redacao']);
    expect(data.subjects.every((s) => /^#[0-9A-F]{6}$/.test(s.color))).toBe(true);
  });

  it('starts with no topics (filled from the official edital)', () => {
    expect(data.topics).toEqual([]);
  });

  it('seeds default settings', () => {
    expect(data.settings.examDate).toBe('2027-03-14');
    const split = data.settings.blockIIISplit;
    expect(split.atualidades + split.matematica + split.informatica + split.rl).toBe(24);
    expect(data.settings.suggestedMinimumDays).toEqual(['2026-12-24', '2026-12-25', '2026-12-31', '2027-01-01']);
    expect(data.settings.circunscricaoRedacoes).toBeNull();
    expect(data.settings.theme).toBe('dark');
  });

  it('has contiguous phases ending on exam day', () => {
    const [f1, f2, f3] = data.planTemplates;
    expect(addDaysTo(f1.end, 1)).toBe(f2.start);
    expect(addDaysTo(f2.end, 1)).toBe(f3.start);
    expect(f3.end).toBe(data.settings.examDate);
  });

  it('only references existing subjects in templates', () => {
    const ids = new Set(data.subjects.map((s) => s.id));
    const used = data.planTemplates.flatMap((t) => Object.values(t.week).flat(2)).map((i) => i.subjectId);
    expect(used.filter((id) => id !== undefined && !ids.has(id))).toEqual([]);
  });
});

describe('editalToRecords', () => {
  it('turns topic lines into ordered, not-started topics', () => {
    const { topics } = editalToRecords({
      subjects: [{ id: 'penal', name: 'Direito Penal', block: 'II', color: '#B39CFF', topics: ['A', 'B'] }],
    });
    expect(topics).toEqual([
      { subjectId: 'penal', name: 'A', status: 'nao_iniciado', order: 0 },
      { subjectId: 'penal', name: 'B', status: 'nao_iniciado', order: 1 },
    ]);
  });
});
