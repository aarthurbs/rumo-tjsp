import { describe, expect, it } from 'vitest';
import { mergeTopics, nextTopicStatus, parseEditalFile, parseTopicLines, syllabusProgress } from './syllabus';
import type { Topic, TopicStatus } from './types';

const topic = (name: string, status: TopicStatus, order: number): Topic => ({
  id: order + 1,
  subjectId: 'penal',
  name,
  status,
  order,
});

describe('nextTopicStatus', () => {
  it('cycles não iniciado → estudado → revisado → não iniciado', () => {
    expect(nextTopicStatus('nao_iniciado')).toBe('estudado');
    expect(nextTopicStatus('estudado')).toBe('revisado');
    expect(nextTopicStatus('revisado')).toBe('nao_iniciado');
  });
});

describe('parseTopicLines', () => {
  it('keeps one trimmed topic per non-blank line, repeated lines included', () => {
    expect(parseTopicLines(' Tópico A \r\n\n   \nTópico B\nTópico B\n')).toEqual(['Tópico A', 'Tópico B', 'Tópico B']);
    expect(parseTopicLines('')).toEqual([]);
  });
});

describe('mergeTopics', () => {
  it('keeps the status of topics that stay, in the new order', () => {
    const existing = [topic('A', 'estudado', 0), topic('B', 'revisado', 1), topic('C', 'nao_iniciado', 2)];
    const result = mergeTopics('penal', existing, ['B', 'D', 'A']);
    expect(result.topics).toEqual([
      { subjectId: 'penal', name: 'B', status: 'revisado', order: 0 },
      { subjectId: 'penal', name: 'D', status: 'nao_iniciado', order: 1 },
      { subjectId: 'penal', name: 'A', status: 'estudado', order: 2 },
    ]);
    expect([result.added, result.removed]).toEqual([1, 1]);
  });

  it('matches repeated names in their order', () => {
    const existing = [topic('Disposições gerais', 'revisado', 0), topic('X', 'nao_iniciado', 1), topic('Disposições gerais', 'estudado', 2)];
    const result = mergeTopics('penal', existing, ['Disposições gerais', 'Disposições gerais', 'Disposições gerais']);
    expect(result.topics.map((t) => t.status)).toEqual(['revisado', 'estudado', 'nao_iniciado']);
    expect([result.added, result.removed]).toEqual([1, 1]);
  });

  it('starts every topic as não iniciado on a first import', () => {
    const result = mergeTopics('penal', [], ['A', 'B']);
    expect(result.topics.every((t) => t.status === 'nao_iniciado')).toBe(true);
    expect([result.added, result.removed]).toEqual([2, 0]);
  });
});

describe('syllabusProgress', () => {
  it('counts studied topics as half and reviewed ones in full', () => {
    const topics = [topic('A', 'estudado', 0), topic('B', 'revisado', 1), topic('C', 'nao_iniciado', 2), topic('D', 'nao_iniciado', 3)];
    expect(syllabusProgress(topics)).toEqual({ total: 4, studied: 1, reviewed: 1, percent: 38 });
  });

  it('has no percent without topics', () => {
    expect(syllabusProgress([])).toEqual({ total: 0, studied: 0, reviewed: 0, percent: null });
  });
});

describe('parseEditalFile', () => {
  const ids = ['penal', 'portugues'];

  it('reads topic lists by subject id, skips empty lists and reports unknown ids', () => {
    const text = JSON.stringify({
      subjects: [
        { id: 'penal', name: 'Direito Penal', block: 'II', color: '#B39CFF', topics: [' Tópico A ', ''] },
        { id: 'portugues', topics: [] },
        { id: 'quimica', topics: ['X'] },
      ],
    });
    expect(parseEditalFile(text, ids)).toEqual({ lists: { penal: ['Tópico A'] }, unknown: ['quimica'] });
  });

  it('rejects invalid JSON and unexpected shapes', () => {
    expect(parseEditalFile('{', ids)).toHaveProperty('error');
    expect(parseEditalFile('[]', ids)).toHaveProperty('error');
    expect(parseEditalFile(JSON.stringify({ subjects: [{ id: 'penal', topics: [1] }] }), ids)).toHaveProperty('error');
    expect(parseEditalFile(JSON.stringify({ subjects: [{ topics: ['A'] }] }), ids)).toHaveProperty('error');
  });
});
