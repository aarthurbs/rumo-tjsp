import { Send } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { addError } from '../../db/store';
import { validateErrorEntry } from '../../lib/validate';

const EMPTY = { wrong: '', why: '', rule: '', topic: '', source: '' };
type Draft = typeof EMPTY;
type OnChange = (e: { target: { value: string } }) => void;

/** Messaging-style composer: start typing what went wrong and the other fields open above the bar. */
export function QuickAddBar({ subjectId }: { subjectId: string }) {
  const [draft, setDraft] = useState<Draft>(EMPTY);
  const [errors, setErrors] = useState<string[]>([]);
  const expanded = Object.values(draft).some((v) => v !== '');
  const field = (key: keyof Draft): { value: string; onChange: OnChange } => ({
    value: draft[key],
    onChange: (e) => setDraft({ ...draft, [key]: e.target.value }),
  });
  const reset = () => {
    setDraft(EMPTY);
    setErrors([]);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const input = { subjectId, ...draft };
    const found = validateErrorEntry(input);
    setErrors(found);
    if (found.length > 0) return;
    await addError(input);
    reset();
  };

  return (
    <form
      onSubmit={(e) => void submit(e)}
      noValidate
      aria-label="Anotar novo erro"
      className="border-t border-border bg-surface px-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] pt-2"
    >
      {expanded && (
        <div className="grid gap-2 pb-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-muted">Nova anotação</span>
            <button type="button" onClick={reset} className="min-h-[44px] px-2 text-xs font-semibold text-muted">
              Limpar
            </button>
          </div>
          <LabeledInput id="qa-why" label="Por que errei" {...field('why')} />
          <LabeledInput id="qa-rule" label="Regra correta" {...field('rule')} />
          <div className="grid grid-cols-2 gap-2">
            <LabeledInput id="qa-topic" label="Tópico (opcional)" {...field('topic')} />
            <LabeledInput id="qa-source" label="Fonte (opcional)" {...field('source')} />
          </div>
        </div>
      )}
      {errors.length > 0 && (
        <ul role="alert" className="pb-2 text-xs text-danger">
          {errors.map((message) => (
            <li key={message}>{message}</li>
          ))}
        </ul>
      )}
      <div className="flex items-center gap-2 pt-1">
        <label htmlFor="qa-wrong" className="sr-only">
          O que errei
        </label>
        <input
          id="qa-wrong"
          placeholder="O que você errou?"
          autoComplete="off"
          {...field('wrong')}
          className="min-h-[44px] min-w-0 flex-1 rounded-full border border-border bg-surface-2 px-4 text-base"
        />
        <button
          type="submit"
          aria-label="Salvar no caderno"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-text text-bg"
        >
          <Send size={19} aria-hidden="true" />
        </button>
      </div>
    </form>
  );
}

function LabeledInput(props: { id: string; label: string; value: string; onChange: OnChange }) {
  return (
    <div>
      <label htmlFor={props.id} className="text-[11px] font-medium text-muted">
        {props.label}
      </label>
      <input
        id={props.id}
        value={props.value}
        onChange={props.onChange}
        autoComplete="off"
        className="mt-0.5 min-h-[44px] w-full rounded-xl border border-border bg-surface-2 px-3 text-base"
      />
    </div>
  );
}
