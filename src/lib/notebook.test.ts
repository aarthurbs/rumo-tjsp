import { describe, expect, it } from 'vitest';
import { cleanErrorInput, dueQueue, groupByDay, newErrorEntry, notebookThreads, reviewProgress } from './notebook';
import type { ErrorEntry, Subject } from './types';

const entry = (id: number, over: Partial<ErrorEntry> = {}): ErrorEntry => ({
  id,
  subjectId: 'penal',
  wrong: `Erro ${id}`,
  why: 'Motivo',
  rule: 'Regra',
  createdAt: '2026-12-01',
  box: 0,
  nextReviewAt: '2026-12-02',
  reviewCount: 0,
  mastered: false,
  ...over,
});

describe('cleanErrorInput', () => {
  it('trims text and turns empty optional fields into undefined', () => {
    expect(
      cleanErrorInput({ subjectId: 'penal', topic: '  ', wrong: ' a ', why: 'b ', rule: ' c', source: ' Simulado 1 ' }),
    ).toStrictEqual({ subjectId: 'penal', topic: undefined, wrong: 'a', why: 'b', rule: 'c', source: 'Simulado 1' });
  });
});

describe('newErrorEntry', () => {
  it('starts in the first Leitner box, due tomorrow', () => {
    expect(newErrorEntry({ subjectId: 'penal', wrong: 'a', why: 'b', rule: 'c' }, '2026-12-07')).toMatchObject({
      subjectId: 'penal',
      wrong: 'a',
      createdAt: '2026-12-07',
      box: 0,
      nextReviewAt: '2026-12-08',
      reviewCount: 0,
      mastered: false,
    });
  });
});

describe('dueQueue', () => {
  it('keeps due, not mastered entries, longest-waiting first', () => {
    const entries = [
      entry(1, { nextReviewAt: '2026-12-07' }),
      entry(2, { nextReviewAt: '2026-12-05' }),
      entry(3, { nextReviewAt: '2026-12-08' }),
      entry(4, { nextReviewAt: '2026-12-01', mastered: true }),
    ];
    expect(dueQueue(entries, '2026-12-07').map((e) => e.id)).toEqual([2, 1]);
  });
});

describe('reviewProgress', () => {
  it('counts entries reviewed today against today’s total', () => {
    const entries = [
      entry(1, { nextReviewAt: '2026-12-07' }),
      entry(2, { nextReviewAt: '2026-12-08', lastReviewedAt: '2026-12-07' }),
      entry(3, { nextReviewAt: '2026-12-10', lastReviewedAt: '2026-12-07' }),
      entry(4, { nextReviewAt: '2026-12-20', lastReviewedAt: '2026-12-06' }),
    ];
    expect(reviewProgress(entries, '2026-12-07')).toEqual({ done: 2, total: 3 });
  });
});

describe('notebookThreads', () => {
  const subjects: Subject[] = [
    { id: 'penal', name: 'Direito Penal', block: 'II', color: '#B39CFF' },
    { id: 'portugues', name: 'Língua Portuguesa', block: 'I', color: '#FF7A59' },
    { id: 'rl', name: 'Raciocínio Lógico', block: 'III', color: '#3BA4FF' },
  ];

  it('lists subjects with entries first, latest entry first, with due counts', () => {
    const entries = [
      entry(1, { subjectId: 'penal', createdAt: '2026-12-01', nextReviewAt: '2026-12-02' }),
      entry(2, { subjectId: 'rl', createdAt: '2026-12-05', nextReviewAt: '2026-12-09' }),
      entry(3, { subjectId: 'penal', createdAt: '2026-12-03', nextReviewAt: '2026-12-04' }),
    ];
    const threads = notebookThreads(subjects, entries, '2026-12-07');
    expect(threads.map((t) => [t.subject.id, t.count, t.due, t.last?.id])).toEqual([
      ['rl', 1, 0, 2],
      ['penal', 2, 2, 3],
      ['portugues', 0, 0, undefined],
    ]);
  });
});

describe('groupByDay', () => {
  it('groups entries by creation day in chat order', () => {
    const groups = groupByDay([entry(3, { createdAt: '2026-12-03' }), entry(1), entry(2)]);
    expect(groups.map((g) => [g.day, g.entries.map((e) => e.id)])).toEqual([
      ['2026-12-01', [1, 2]],
      ['2026-12-03', [3]],
    ]);
  });
});
