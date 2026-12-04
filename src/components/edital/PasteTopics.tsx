import { useState, type FormEvent } from 'react';
import { INPUT } from '../Field';
import { replaceTopics } from '../../db/store';
import { formatCount } from '../../lib/format';
import { mergeTopics, parseTopicLines } from '../../lib/syllabus';
import type { Subject, Topic } from '../../lib/types';

interface Props {
  subjects: Subject[];
  topics: Topic[];
  initialSubject: string;
}

/** Paste one topic per line for a subject; the box starts with the subject's saved list. */
export function PasteTopics({ subjects, topics, initialSubject }: Props) {
  const [subjectId, setSubjectId] = useState(initialSubject);
  // null = not edited: the box shows the saved list and follows it (after a save or a file import).
  const [draft, setDraft] = useState<string | null>(null);
  const [savedName, setSavedName] = useState<string | null>(null);

  const current = topics.filter((t) => t.subjectId === subjectId);
  const text = draft ?? current.map((t) => t.name).join('\n');
  const names = parseTopicLines(text);
  const { added, removed } = mergeTopics(subjectId, current, names);
  const unchanged = names.length === current.length && names.every((n, i) => n === current[i].name);
  const summary = unchanged
    ? formatCount(names.length, 'tópico salvo', 'tópicos salvos')
    : [
        formatCount(names.length, 'tópico', 'tópicos'),
        added > 0 ? formatCount(added, 'novo', 'novos') : '',
        removed > 0 ? formatCount(removed, 'removido', 'removidos') : '',
      ]
        .filter(Boolean)
        .join(' · ');

  const save = async (e: FormEvent) => {
    e.preventDefault();
    await replaceTopics({ [subjectId]: names });
    setDraft(null);
    setSavedName(subjects.find((s) => s.id === subjectId)?.name ?? null);
  };

  return (
    <form onSubmit={(e) => void save(e)} aria-labelledby="paste-title" className="mt-6 space-y-3">
      <h2 id="paste-title" className="text-lg font-bold">
        Colar tópicos
      </h2>
      <div>
        <label htmlFor="pt-subject" className="text-sm font-medium">
          Matéria
        </label>
        <select
          id="pt-subject"
          value={subjectId}
          onChange={(e) => {
            setSubjectId(e.target.value);
            setDraft(null);
            setSavedName(null);
          }}
          className={INPUT}
        >
          {subjects.map((s) => (
            <option key={s.id} value={s.id}>
              {s.name}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="pt-text" className="text-sm font-medium">
          Tópicos, um por linha
        </label>
        <textarea
          id="pt-text"
          rows={10}
          value={text}
          onChange={(e) => {
            setDraft(e.target.value);
            setSavedName(null);
          }}
          aria-describedby="pt-summary"
          className={INPUT}
        />
        <p id="pt-summary" className="mt-1 text-xs text-muted">
          {summary}
        </p>
      </div>
      <button type="submit" disabled={unchanged} className="min-h-[48px] w-full rounded-full bg-text font-semibold text-bg disabled:opacity-40">
        Salvar tópicos
      </button>
      <div aria-live="polite">{savedName && <p className="text-sm text-success">Tópicos de {savedName} salvos.</p>}</div>
    </form>
  );
}
