import { useState, type FormEvent } from 'react';
import { Field } from '../components/Field';
import { FormScreen } from '../components/FormScreen';
import { MockResultChips } from '../components/progress/MockResultChips';
import { addMockExam } from '../db/store';
import { useGoBack } from '../hooks/useGoBack';
import { toDay } from '../lib/dates';
import { evaluateMock } from '../lib/exam';
import { formatDecimal } from '../lib/format';
import type { MockExam } from '../lib/types';
import { parseCount, validateDate, validateMock } from '../lib/validate';

type OnChange = (e: { target: { value: string } }) => void;
const NUMBER = { type: 'number', inputMode: 'numeric', min: 0 } as const;

/** Log a mock exam: correct answers per block, optional essay score and duration. */
export function NovoSimulado() {
  const goBack = useGoBack('/progresso');
  const [draft, setDraft] = useState({
    date: toDay(new Date()),
    portugues: '',
    direito: '',
    gerais: '',
    essayScore: '',
    durationMinutes: '',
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
    portugues: parseCount(draft.portugues),
    direito: parseCount(draft.direito),
    gerais: parseCount(draft.gerais),
  };
  const mock: MockExam = {
    date: draft.date,
    ...scores,
    durationMinutes: parseCount(draft.durationMinutes),
    ...(draft.essayScore.trim() ? { essayScore: parseCount(draft.essayScore) } : {}),
  };
  // Live preview once the three blocks hold whole numbers; saving still checks every range.
  const preview = Object.values(scores).every((n) => Number.isInteger(n) && n >= 0) ? evaluateMock(scores) : null;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const found = [...validateDate(draft.date), ...validateMock(mock)];
    setErrors(found);
    if (found.length > 0) return;
    await addMockExam(mock);
    goBack();
  };

  return (
    <FormScreen title="Registrar simulado" onBack={goBack}>
      <form onSubmit={(e) => void submit(e)} noValidate className="mt-4 flex flex-1 flex-col gap-4">
        <Field id="mk-date" label="Data" type="date" value={draft.date} onChange={set('date')} />
        <fieldset>
          <legend className="text-sm font-medium">Acertos por bloco</legend>
          <div className="mt-1 grid grid-cols-3 gap-3">
            <Field id="mk-pt" label="Português" hint="de 0 a 16" {...NUMBER} max={16} value={draft.portugues} onChange={set('portugues')} />
            <Field id="mk-dir" label="Direito" hint="de 0 a 30" {...NUMBER} max={30} value={draft.direito} onChange={set('direito')} />
            <Field id="mk-ger" label="Gerais" hint="de 0 a 24" {...NUMBER} max={24} value={draft.gerais} onChange={set('gerais')} />
          </div>
        </fieldset>
        <div className="grid grid-cols-2 gap-3">
          <Field id="mk-dur" label="Duração (min)" {...NUMBER} value={draft.durationMinutes} onChange={set('durationMinutes')} />
          <Field
            id="mk-essay"
            label="Redação (opcional)"
            hint="de 0 a 40"
            {...NUMBER}
            max={40}
            value={draft.essayScore}
            onChange={set('essayScore')}
          />
        </div>
        {preview && (
          <div aria-live="polite" className="rounded-card border border-border bg-surface p-4">
            <p className="text-sm">
              <span className="text-muted">Nota </span>
              <strong className="tabular-nums">{formatDecimal(preview.score)}</strong>
              <span className="text-muted"> · {preview.total}/70 acertos</span>
            </p>
            <div className="mt-2">
              <MockResultChips scores={scores} result={preview} />
            </div>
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
            Salvar simulado
          </button>
          <button type="button" onClick={goBack} className="min-h-[44px] rounded-full border border-border font-semibold">
            Cancelar
          </button>
        </div>
      </form>
    </FormScreen>
  );
}
