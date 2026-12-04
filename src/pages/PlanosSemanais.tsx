import { RotateCcw } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { FormScreen } from '../components/FormScreen';
import { Segmented } from '../components/Segmented';
import { WeekEditor } from '../components/plans/WeekEditor';
import { PLAN_TEMPLATES } from '../data/templates';
import { saveTemplates, useSubjects, useTemplates } from '../db/store';
import { useGoBack } from '../hooks/useGoBack';
import { toDay } from '../lib/dates';
import { phaseFor } from '../lib/plan';
import type { PlanTemplate, Subject } from '../lib/types';
import { validatePlanTemplate } from '../lib/validate';

/** Edits the weekly plan of each phase; the three phases are checked and saved together. */
export function PlanosSemanais() {
  const goBack = useGoBack('/edital');
  const templates = useTemplates();
  const subjects = useSubjects();
  if (!templates || !subjects) return null;
  const sorted = [...templates].sort((a, b) => a.start.localeCompare(b.start));
  return <PlansForm templates={sorted} subjects={subjects} onDone={goBack} />;
}

function PlansForm({ templates, subjects, onDone }: { templates: PlanTemplate[]; subjects: Subject[]; onDone: () => void }) {
  const [drafts, setDrafts] = useState(templates);
  const [phaseId, setPhaseId] = useState(() => (phaseFor(toDay(new Date()), templates) ?? templates[0]).id);
  const [errors, setErrors] = useState<string[]>([]);
  const current = drafts.find((d) => d.id === phaseId) ?? drafts[0];
  const defaults = PLAN_TEMPLATES.find((t) => t.id === current.id);

  const change = (next: PlanTemplate) => {
    setDrafts(drafts.map((d) => (d.id === next.id ? next : d)));
    setErrors([]);
  };

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const found = drafts.flatMap((d) => validatePlanTemplate(d, drafts).map((m) => `${d.name}: ${m}`));
    setErrors(found);
    if (found.length > 0) return;
    await saveTemplates(drafts);
    onDone();
  };

  return (
    <FormScreen title="Planos semanais" onBack={onDone}>
      <form onSubmit={(e) => void submit(e)} noValidate className="mt-4 flex flex-1 flex-col gap-4">
        <Segmented
          label="Fase"
          options={drafts.map((d) => ({ value: d.id, label: d.name.split(' – ')[0] }))}
          value={current.id}
          onChange={setPhaseId}
        />
        <p className="font-semibold">{current.name}</p>
        <WeekEditor key={current.id} template={current} subjects={subjects} onChange={change} />
        {defaults && (
          <button
            type="button"
            onClick={() => change(defaults)}
            className="flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-border text-sm font-semibold"
          >
            <RotateCcw size={16} aria-hidden="true" />
            Restaurar o plano padrão desta fase
          </button>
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
            Salvar planos
          </button>
          <button type="button" onClick={onDone} className="min-h-[44px] rounded-full border border-border font-semibold">
            Cancelar
          </button>
        </div>
      </form>
    </FormScreen>
  );
}
