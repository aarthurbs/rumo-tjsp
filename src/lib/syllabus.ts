import type { Topic, TopicStatus } from './types';
import { isRecord } from './validate';

const STATUS_ORDER: TopicStatus[] = ['nao_iniciado', 'estudado', 'revisado'];

/** A tap moves a topic along: não iniciado → estudado → revisado → não iniciado. */
export const nextTopicStatus = (status: TopicStatus): TopicStatus =>
  STATUS_ORDER[(STATUS_ORDER.indexOf(status) + 1) % STATUS_ORDER.length];

/** One topic per line, trimmed; blank lines are dropped and the text is otherwise kept as typed. */
export const parseTopicLines = (text: string): string[] =>
  text
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

/**
 * The new topic list of a subject. Topics already there keep their status, matched by name in
 * order, so a heading the edital repeats keeps the status of each copy.
 */
export function mergeTopics(
  subjectId: string,
  existing: Topic[],
  names: string[],
): { topics: Topic[]; added: number; removed: number } {
  const statuses = new Map<string, TopicStatus[]>();
  for (const t of [...existing].sort((a, b) => a.order - b.order)) {
    statuses.set(t.name, [...(statuses.get(t.name) ?? []), t.status]);
  }
  let added = 0;
  const topics = names.map((name, order): Topic => {
    const status = statuses.get(name)?.shift();
    if (status === undefined) added += 1;
    return { subjectId, name, status: status ?? 'nao_iniciado', order };
  });
  return { topics, added, removed: existing.length - (names.length - added) };
}

export interface SyllabusProgress {
  total: number;
  studied: number;
  reviewed: number;
  /** Whole percent; null when there are no topics yet. */
  percent: number | null;
}

/** A studied topic counts half; a reviewed one counts in full. */
export function syllabusProgress(topics: Topic[]): SyllabusProgress {
  const studied = topics.filter((t) => t.status === 'estudado').length;
  const reviewed = topics.filter((t) => t.status === 'revisado').length;
  const total = topics.length;
  return { total, studied, reviewed, percent: total > 0 ? Math.round(((studied / 2 + reviewed) / total) * 100) : null };
}

export type EditalImport = { lists: Record<string, string[]>; unknown: string[] } | { error: string };

/**
 * Reads a file in the format of src/data/edital.json. Only `id` and `topics` are used; subjects
 * with no topics are skipped, so a partly filled file never erases the others.
 */
export function parseEditalFile(text: string, knownIds: string[]): EditalImport {
  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return { error: 'O arquivo não é um JSON válido.' };
  }
  if (!isRecord(raw) || !Array.isArray(raw.subjects)) return { error: 'Formato inesperado: falta a lista "subjects".' };
  const lists: Record<string, string[]> = {};
  const unknown: string[] = [];
  for (const s of raw.subjects as unknown[]) {
    if (!isRecord(s) || typeof s.id !== 'string' || !Array.isArray(s.topics) || !s.topics.every((t) => typeof t === 'string')) {
      return { error: 'Formato inesperado: cada matéria precisa de um "id" e de uma lista "topics" com textos.' };
    }
    if (!knownIds.includes(s.id)) unknown.push(s.id);
    else {
      const names = parseTopicLines((s.topics as string[]).join('\n'));
      if (names.length > 0) lists[s.id] = names;
    }
  }
  return { lists, unknown };
}
