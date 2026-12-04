import { ChevronLeft } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Navigate, useNavigate, useParams } from 'react-router-dom';
import { updateError, useErrorEntry, useSubjects } from '../db/store';
import { toDay } from '../lib/dates';
import { formatDayLabel } from '../lib/format';
import { isDue } from '../lib/leitner';
import type { ErrorEntry, Subject } from '../lib/types';
import { validateErrorEntry } from '../lib/validate';

/** Full-screen form to edit one notebook entry (opened from the feed or a chat bubble). */
export function EditarErro() {
  const id = Number(useParams().id);
  const entry = useErrorEntry(id);
  const subjects = useSubjects();
  const navigate = useNavigate();
  if (entry === undefined || !subjects) return null;
  if (entry === null) return <Navigate to="/revisao/caderno" replace />;

  const back = () => {
    if ((window.history.state as { idx?: number } | null)?.idx) navigate(-1);
    else navigate(`/revisao/caderno/${entry.subjectId}`);
  };
  return <EditForm key={entry.id} entry={entry} subjects={subjects} onDone={back} />;
}

const INPUT = 'mt-1 min-h-[44px] w-full rounded-xl border border-border bg-surface-2 px-3 py-2 text-base';
type OnChange = (e: { target: { value: string } }) => void;

function EditForm({ entry, subjects, onDone }: { entry: ErrorEntry; subjects: Subject[]; onDone: () => void }) {
  const [draft, setDraft] = useState({
    subjectId: entry.subjectId,
    topic: entry.topic ?? '',
    wrong: entry.wrong,
    why: entry.why,
    rule: entry.rule,
    source: entry.source ?? '',
  });
  const [errors, setErrors] = useState<string[]>([]);
  const set =
    (key: keyof typeof draft): OnChange =>
    (e) =>
      setDraft({ ...draft, [key]: e.target.value });

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const found = validateErrorEntry(draft);
    setErrors(found);
    if (found.length > 0 || entry.id === undefined) return;
    await updateError(entry.id, draft);
    onDone();
  };

  const today = toDay(new Date());
  const times = `${entry.reviewCount} ${entry.reviewCount === 1 ? 'vez' : 'vezes'}`;
  const status = entry.mastered
    ? `Dominado. Revisado ${times}.`
    : isDue(entry, today)
      ? `Revisado ${times}. Está na revisão de hoje.`
      : `Revisado ${times}. Próxima revisão: ${formatDayLabel(entry.nextReviewAt, today).toLowerCase()}.`;

  return (
    <div className="mx-auto flex min-h-dvh max-w-[430px] flex-col px-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-3">
      <header className="flex items-center gap-1">
        <button type="button" onClick={onDone} aria-label="Voltar" className="-ml-3 grid h-11 w-11 place-items-center rounded-full">
          <ChevronLeft size={26} aria-hidden="true" />
        </button>
        <h1 className="text-xl font-bold">Editar erro</h1>
      </header>
      <p className="mt-1 text-sm text-muted">{status}</p>
      <form onSubmit={(e) => void submit(e)} noValidate className="mt-4 flex flex-1 flex-col gap-4">
        <div>
          <label htmlFor="ed-subject" className="text-sm font-medium">
            Matéria
          </label>
          <select id="ed-subject" value={draft.subjectId} onChange={set('subjectId')} className={INPUT}>
            {subjects.map((s) => (
              <option key={s.id} value={s.id}>
                {s.name}
              </option>
            ))}
          </select>
        </div>
        <Field id="ed-topic" label="Tópico (opcional)" value={draft.topic} onChange={set('topic')} />
        <Field id="ed-wrong" label="O que errei" value={draft.wrong} onChange={set('wrong')} multiline />
        <Field id="ed-why" label="Por que errei" value={draft.why} onChange={set('why')} multiline />
        <Field id="ed-rule" label="Regra correta" value={draft.rule} onChange={set('rule')} multiline />
        <Field id="ed-source" label="Fonte (opcional)" value={draft.source} onChange={set('source')} />
        {errors.length > 0 && (
          <ul role="alert" className="space-y-1 text-sm text-danger">
            {errors.map((message) => (
              <li key={message}>{message}</li>
            ))}
          </ul>
        )}
        <div className="mt-auto flex flex-col gap-2 pt-4">
          <button type="submit" className="min-h-[48px] rounded-full bg-text font-semibold text-bg">
            Salvar alterações
          </button>
          <button type="button" onClick={onDone} className="min-h-[44px] rounded-full border border-border font-semibold">
            Cancelar
          </button>
        </div>
      </form>
    </div>
  );
}

function Field(props: { id: string; label: string; value: string; onChange: OnChange; multiline?: boolean }) {
  return (
    <div>
      <label htmlFor={props.id} className="text-sm font-medium">
        {props.label}
      </label>
      {props.multiline ? (
        <textarea id={props.id} rows={3} value={props.value} onChange={props.onChange} className={INPUT} />
      ) : (
        <input id={props.id} value={props.value} onChange={props.onChange} className={INPUT} />
      )}
    </div>
  );
}
