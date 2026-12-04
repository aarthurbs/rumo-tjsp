import { useState, type FormEvent } from 'react';
import { Field } from '../components/Field';
import { FormScreen } from '../components/FormScreen';
import { updateSettings, useSettings } from '../db/store';
import { useGoBack } from '../hooks/useGoBack';
import { EXAM_RULES } from '../lib/exam';
import type { BlockIIISplit, Settings } from '../lib/types';
import { parseCount, validateExamSettings } from '../lib/validate';

type OnChange = (e: { target: { value: string } }) => void;
const NUMBER = { type: 'number', inputMode: 'numeric', min: 0 } as const;
const AREAS: { key: keyof BlockIIISplit; label: string }[] = [
  { key: 'atualidades', label: 'Atualidades' },
  { key: 'matematica', label: 'Matemática' },
  { key: 'informatica', label: 'Informática' },
  { key: 'rl', label: 'Raciocínio Lógico' },
];

/** Exam date, the number of essays graded in the circunscrição and the Bloco III split. */
export function AjustesProva() {
  const goBack = useGoBack('/edital');
  const settings = useSettings();
  if (!settings) return null;
  return <ExamSettingsForm settings={settings} onDone={goBack} />;
}

function ExamSettingsForm({ settings, onDone }: { settings: Settings; onDone: () => void }) {
  const split = settings.blockIIISplit;
  const [draft, setDraft] = useState({
    examDate: settings.examDate,
    redacoes: settings.circunscricaoRedacoes === null ? '' : String(settings.circunscricaoRedacoes),
    atualidades: String(split.atualidades),
    matematica: String(split.matematica),
    informatica: String(split.informatica),
    rl: String(split.rl),
  });
  const [errors, setErrors] = useState<string[]>([]);
  // Typing clears the previous errors; saving checks again.
  const set =
    (key: keyof typeof draft): OnChange =>
    (e) => {
      setDraft({ ...draft, [key]: e.target.value });
      setErrors([]);
    };

  const values = {
    examDate: draft.examDate,
    circunscricaoRedacoes: draft.redacoes.trim() === '' ? null : parseCount(draft.redacoes),
    blockIIISplit: {
      atualidades: parseCount(draft.atualidades),
      matematica: parseCount(draft.matematica),
      informatica: parseCount(draft.informatica),
      rl: parseCount(draft.rl),
    },
  };
  const target = EXAM_RULES.gerais.questions;
  const sum = Object.values(values.blockIIISplit).reduce((acc, n) => acc + (Number.isFinite(n) ? n : 0), 0);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const found = validateExamSettings(values);
    setErrors(found);
    if (found.length > 0) return;
    await updateSettings(values);
    onDone();
  };

  return (
    <FormScreen title="Prova e metas" onBack={onDone}>
      <form onSubmit={(e) => void submit(e)} noValidate className="mt-4 flex flex-1 flex-col gap-5">
        <Field
          id="st-date"
          label="Data da prova"
          hint="As datas das fases do plano ficam em Planos semanais."
          type="date"
          value={draft.examDate}
          onChange={set('examDate')}
        />
        <Field
          id="st-redacoes"
          label="Redações corrigidas na minha circunscrição"
          hint="Só os mais bem classificados de cada circunscrição têm a redação corrigida. Deixe em branco se ainda não souber."
          {...NUMBER}
          min={1}
          value={draft.redacoes}
          onChange={set('redacoes')}
        />
        <fieldset>
          <legend className="text-sm font-medium">Bloco III – questões por área</legend>
          <p className="mt-0.5 text-xs text-muted">A divisão padrão é a da última prova. Ajuste quando sair o novo edital.</p>
          <div className="mt-2 grid grid-cols-2 gap-3">
            {AREAS.map((a) => (
              <Field key={a.key} id={`st-${a.key}`} label={a.label} {...NUMBER} max={target} value={draft[a.key]} onChange={set(a.key)} />
            ))}
          </div>
          <p aria-live="polite" className={`mt-2 text-sm tabular-nums ${sum === target ? 'text-muted' : 'text-warning'}`}>
            Total: {sum} de {target} questões
          </p>
        </fieldset>
        {errors.length > 0 && (
          <ul role="alert" className="space-y-1 text-sm text-danger">
            {errors.map((message) => (
              <li key={message}>{message}</li>
            ))}
          </ul>
        )}
        <div className="mt-auto flex flex-col gap-2 pt-4">
          <button type="submit" className="min-h-[48px] rounded-full bg-text font-semibold text-bg">
            Salvar ajustes
          </button>
          <button type="button" onClick={onDone} className="min-h-[44px] rounded-full border border-border font-semibold">
            Cancelar
          </button>
        </div>
      </form>
    </FormScreen>
  );
}
