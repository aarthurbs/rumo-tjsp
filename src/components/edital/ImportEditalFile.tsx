import { useRef, useState, type ChangeEvent } from 'react';
import { replaceTopics } from '../../db/store';
import { formatCount } from '../../lib/format';
import { mergeTopics, parseEditalFile } from '../../lib/syllabus';
import type { Subject, Topic } from '../../lib/types';

type Pending = { lists: Record<string, string[]>; unknown: string[] };
type Message = { ok: boolean; text: string };
const BUTTON = 'min-h-[44px] rounded-full border border-border text-sm font-semibold';

/** Imports topics from a file in the edital.json format, after showing what would change. */
export function ImportEditalFile({ subjects, topics }: { subjects: Subject[]; topics: Topic[] }) {
  const fileInput = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<Pending | null>(null);
  const [message, setMessage] = useState<Message | null>(null);

  const choose = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = ''; // lets the same file be picked again
    if (!file) return;
    const result = parseEditalFile(await file.text(), subjects.map((s) => s.id));
    const empty = !('error' in result) && Object.keys(result.lists).length === 0;
    setPending('error' in result || empty ? null : result);
    setMessage(
      'error' in result
        ? { ok: false, text: result.error }
        : empty
          ? { ok: false, text: 'O arquivo não tem tópicos para importar.' }
          : null,
    );
  };

  const confirm = async () => {
    if (!pending) return;
    await replaceTopics(pending.lists);
    setMessage({ ok: true, text: `Tópicos importados em ${formatCount(Object.keys(pending.lists).length, 'matéria', 'matérias')}.` });
    setPending(null);
  };

  return (
    <section aria-labelledby="file-title" className="mt-10 space-y-3">
      <h2 id="file-title" className="text-lg font-bold">
        Importar arquivo
      </h2>
      <p className="text-sm text-muted">
        Arquivo no mesmo formato de src/data/edital.json: cada matéria com seu &quot;id&quot; e a lista &quot;topics&quot;. Matérias sem
        tópicos no arquivo ficam como estão.
      </p>
      <input ref={fileInput} type="file" accept=".json,application/json" onChange={(e) => void choose(e)} className="hidden" />
      <button type="button" onClick={() => fileInput.current?.click()} className={`${BUTTON} w-full`}>
        Escolher arquivo JSON
      </button>
      <div aria-live="polite">
        {pending && (
          <div className="rounded-card border border-border bg-surface p-4">
            <p className="text-sm font-semibold">Confira antes de importar</p>
            <ul className="mt-2 space-y-1 text-sm">
              {subjects
                .filter((s) => pending.lists[s.id])
                .map((s) => {
                  const names = pending.lists[s.id];
                  const { added, removed } = mergeTopics(s.id, topics.filter((t) => t.subjectId === s.id), names);
                  return (
                    <li key={s.id}>
                      <span className="font-medium">{s.name}:</span> {formatCount(names.length, 'tópico', 'tópicos')} (
                      {formatCount(added, 'novo', 'novos')}, {formatCount(removed, 'removido', 'removidos')})
                    </li>
                  );
                })}
            </ul>
            {pending.unknown.length > 0 && (
              <p className="mt-2 text-xs text-muted">Ignorados, id desconhecido: {pending.unknown.join(', ')}</p>
            )}
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button type="button" onClick={() => setPending(null)} className={BUTTON}>
                Cancelar
              </button>
              <button type="button" onClick={() => void confirm()} className="min-h-[44px] rounded-full bg-text text-sm font-semibold text-bg">
                Importar
              </button>
            </div>
          </div>
        )}
        {message && <p className={`text-sm ${message.ok ? 'text-success' : 'text-danger'}`}>{message.text}</p>}
      </div>
    </section>
  );
}
