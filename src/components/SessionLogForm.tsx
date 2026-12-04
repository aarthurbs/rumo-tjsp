import { useState, type FormEvent } from 'react';
import { validateSessionLog, type SessionLogInput } from '../lib/validate';

interface Props {
  defaultMinutes: number;
  onSave: (log: SessionLogInput & { notes: string }) => Promise<void>;
  onBack: () => void;
  onDiscard: () => void;
}

export function SessionLogForm({ defaultMinutes, onSave, onBack, onDiscard }: Props) {
  const [minutes, setMinutes] = useState(String(defaultMinutes));
  const [done, setDone] = useState('0');
  const [correct, setCorrect] = useState('0');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<string[]>([]);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const log = { minutes: Number(minutes), questionsDone: Number(done), questionsCorrect: Number(correct) };
    const found = validateSessionLog(log);
    setErrors(found);
    if (found.length === 0) await onSave({ ...log, notes });
  };

  return (
    <form onSubmit={(e) => void submit(e)} noValidate className="mt-6 flex flex-1 flex-col gap-4">
      <h1 className="text-xl font-bold">Como foi a sessão?</h1>
      <NumberField id="log-minutes" label="Minutos estudados" value={minutes} onChange={setMinutes} />
      <div className="grid grid-cols-2 gap-3">
        <NumberField id="log-done" label="Questões feitas" value={done} onChange={setDone} />
        <NumberField id="log-correct" label="Acertos" value={correct} onChange={setCorrect} />
      </div>
      <div>
        <label htmlFor="log-notes" className="text-sm font-medium">
          Notas (opcional)
        </label>
        <textarea
          id="log-notes"
          rows={3}
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          className="mt-1 w-full rounded-xl border border-border bg-surface-2 px-3 py-2 text-base"
        />
      </div>
      {errors.length > 0 && (
        <ul role="alert" className="space-y-1 text-sm text-danger">
          {errors.map((message) => (
            <li key={message}>{message}</li>
          ))}
        </ul>
      )}
      <div className="mt-auto flex flex-col gap-2 pt-4">
        <button type="submit" className="min-h-[48px] rounded-full bg-text font-semibold text-bg">
          Salvar sessão
        </button>
        <button type="button" onClick={onBack} className="min-h-[44px] rounded-full border border-border font-semibold">
          Voltar ao cronômetro
        </button>
        <button type="button" onClick={onDiscard} className="min-h-[44px] rounded-full font-semibold text-danger">
          Descartar sessão
        </button>
      </div>
    </form>
  );
}

function NumberField(props: { id: string; label: string; value: string; onChange: (value: string) => void }) {
  return (
    <div>
      <label htmlFor={props.id} className="text-sm font-medium">
        {props.label}
      </label>
      <input
        id={props.id}
        type="number"
        inputMode="numeric"
        min={0}
        value={props.value}
        onChange={(e) => props.onChange(e.target.value)}
        className="mt-1 min-h-[44px] w-full rounded-xl border border-border bg-surface-2 px-3 text-base tabular-nums"
      />
    </div>
  );
}
