import { AlertTriangle } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Field } from '../components/Field';
import { FormScreen } from '../components/FormScreen';
import { addEssay } from '../db/store';
import { useGoBack } from '../hooks/useGoBack';
import { toDay } from '../lib/dates';
import { EXAM_RULES, evaluateEssay } from '../lib/exam';
import type { Essay } from '../lib/types';
import { parseCount, validateDate, validateEssay } from '../lib/validate';

type OnChange = (e: { target: { value: string } }) => void;
const NUMBER = { type: 'number', inputMode: 'numeric', min: 0 } as const;

const CRITERIA = [
  { key: 'tema', label: 'Tema', hint: undefined },
  { key: 'estrutura', label: 'Estrutura', hint: 'gênero e coerência' },
  { key: 'lingua', label: 'Língua', hint: 'norma-padrão' },
  { key: 'coesao', label: 'Coesão', hint: undefined },
] as const;

/** Log an essay: theme, line count, a 0–10 self-score per criterion and notes. */
export function NovaRedacao() {
  const goBack = useGoBack('/progresso');
  const [draft, setDraft] = useState({
    date: toDay(new Date()),
    theme: '',
    lines: '',
    tema: '',
    estrutura: '',
    lingua: '',
    coesao: '',
    notes: '',
  });
  const [errors, setErrors] = useState<string[]>([]);
  // Typing clears the previous errors; saving checks again.
  const set =
    (key: keyof typeof draft): OnChange =>
    (e) => {
      setDraft({ ...draft, [key]: e.target.value });
      setErrors([]);
    };

  const scores = {
    tema: parseCount(draft.tema),
    estrutura: parseCount(draft.estrutura),
    lingua: parseCount(draft.lingua),
    coesao: parseCount(draft.coesao),
  };
  const lines = parseCount(draft.lines);
  const essay: Essay = {
    date: draft.date,
    theme: draft.theme.trim(),
    lines,
    scores,
    ...(draft.notes.trim() ? { notes: draft.notes.trim() } : {}),
  };
  // Live total and warnings once every number is filled in; saving still checks every range.
  const ready = [lines, ...Object.values(scores)].every((n) => Number.isInteger(n) && n >= 0);
  const preview = ready ? evaluateEssay(lines, scores) : null;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const found = [...validateDate(draft.date), ...validateEssay(essay)];
    setErrors(found);
    if (found.length > 0) return;
    await addEssay(essay);
    goBack();
  };

  return (
    <FormScreen title="Registrar redação" onBack={goBack}>
      <form onSubmit={(e) => void submit(e)} noValidate className="mt-4 flex flex-1 flex-col gap-4">
        <div className="grid grid-cols-2 gap-3">
          <Field id="rd-date" label="Data" type="date" value={draft.date} onChange={set('date')} />
          <Field id="rd-lines" label="Linhas escritas" {...NUMBER} value={draft.lines} onChange={set('lines')} />
        </div>
        <Field id="rd-theme" label="Tema da proposta" value={draft.theme} onChange={set('theme')} />
        <fieldset>
          <legend className="text-sm font-medium">Nota por critério (0 a 10)</legend>
          <div className="mt-1 grid grid-cols-2 gap-3">
            {CRITERIA.map((c) => (
              <Field
                key={c.key}
                id={`rd-${c.key}`}
                label={c.label}
                hint={c.hint}
                {...NUMBER}
                max={10}
                value={draft[c.key]}
                onChange={set(c.key)}
              />
            ))}
          </div>
        </fieldset>
        <div>
          <label htmlFor="rd-notes" className="text-sm font-medium">
            Notas (opcional)
          </label>
          <textarea
            id="rd-notes"
            rows={3}
            value={draft.notes}
            onChange={set('notes')}
            className="mt-1 w-full rounded-xl border border-border bg-surface-2 px-3 py-2 text-base"
          />
        </div>
        {preview && (
          <div aria-live="polite" className="rounded-card border border-border bg-surface p-4">
            <p className="text-sm">
              <span className="text-muted">Total </span>
              <strong className={`tabular-nums ${preview.passed ? '' : 'text-danger'}`}>{preview.total}</strong>
              <span className="text-muted">
                /{EXAM_RULES.essay.max} · mínimo {EXAM_RULES.essay.min}
              </span>
            </p>
            {preview.warnings.length > 0 ? (
              <ul className="mt-2 space-y-1">
                {preview.warnings.map((w) => (
                  <li key={w} className="flex gap-1.5 text-xs text-warning">
                    <AlertTriangle size={14} className="mt-px shrink-0" aria-hidden="true" />
                    {w}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-1 text-sm text-success">Nenhum alerta.</p>
            )}
          </div>
        )}
        {errors.length > 0 && (
          <ul role="alert" className="space-y-1 text-sm text-danger">
            {errors.map((message) => (
              <li key={message}>{message}</li>
            ))}
          </ul>
        )}
        <div className="mt-auto flex flex-col gap-2 pt-4">
          <button type="submit" className="min-h-[48px] rounded-full bg-text font-semibold text-bg">
            Salvar redação
          </button>
          <button type="button" onClick={goBack} className="min-h-[44px] rounded-full border border-border font-semibold">
            Cancelar
          </button>
        </div>
      </form>
    </FormScreen>
  );
}
