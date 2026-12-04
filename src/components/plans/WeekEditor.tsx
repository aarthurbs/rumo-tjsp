import { Plus } from 'lucide-react';
import { useState } from 'react';
import { Field } from '../Field';
import { PlanItemEditor } from './PlanItemEditor';
import { formatMinutes } from '../../lib/format';
import { plannedMinutes } from '../../lib/plan';
import type { IsoWeekday, PlanItem, PlanTemplate, Subject } from '../../lib/types';

const WEEKDAYS: [IsoWeekday, string][] = [
  [1, 'Segunda-feira'],
  [2, 'Terça-feira'],
  [3, 'Quarta-feira'],
  [4, 'Quinta-feira'],
  [5, 'Sexta-feira'],
  [6, 'Sábado'],
  [7, 'Domingo'],
];
const NEW_ITEM: PlanItem = { kind: 'teoria', minutes: 30, label: '' };
const replaceAt = <T,>(list: T[], index: number, value: T): T[] => list.map((x, i) => (i === index ? value : x));
const weekLetter = (variant: number): string => String.fromCharCode(65 + variant);
// Minutes still being typed (empty field) are left out of the day total.
const total = (items: PlanItem[]): string =>
  items.length === 0 ? 'Descanso' : formatMinutes(plannedMinutes(items.filter((i) => Number.isFinite(i.minutes))));

interface Props {
  template: PlanTemplate;
  subjects: Subject[];
  onChange: (template: PlanTemplate) => void;
}

/** Period and weekday sessions of one phase. Days with several variants alternate week by week. */
export function WeekEditor({ template, subjects, onChange }: Props) {
  const [open, setOpen] = useState<string | null>(null);
  const setDay = (day: IsoWeekday, variants: PlanItem[][]) => onChange({ ...template, week: { ...template.week, [day]: variants } });

  return (
    <div className="space-y-6">
      <fieldset>
        <legend className="text-sm font-medium">Período da fase</legend>
        <div className="mt-1 grid grid-cols-2 gap-3">
          <Field id="pl-start" label="Início" type="date" value={template.start} onChange={(e) => onChange({ ...template, start: e.target.value })} />
          <Field id="pl-end" label="Fim" type="date" value={template.end} onChange={(e) => onChange({ ...template, end: e.target.value })} />
        </div>
      </fieldset>
      {WEEKDAYS.map(([day, name]) => {
        // A rest day ([]) is edited as one empty variant; it stays [] until a session is added.
        const variants = template.week[day].length > 0 ? template.week[day] : [[]];
        const single = variants.length === 1;
        return (
          <section key={day} aria-labelledby={`pl-day-${day}`}>
            <div className="flex items-baseline justify-between gap-3">
              <h2 id={`pl-day-${day}`} className="font-semibold">
                {name}
              </h2>
              {single && <span className="text-sm tabular-nums text-muted">{total(variants[0])}</span>}
            </div>
            {!single && <p className="text-xs text-muted">Alterna a cada semana, começando pela semana A no início da fase.</p>}
            {variants.map((items, v) => (
              <div key={v} className="mt-2">
                {!single && (
                  <p className="mb-1 text-xs font-semibold text-muted">
                    Semana {weekLetter(v)} · {total(items)}
                  </p>
                )}
                {items.length > 0 && (
                  <ul className="space-y-2">
                    {items.map((item, k) => {
                      const id = `pl-${day}-${v}-${k}`;
                      return (
                        <li key={id}>
                          <PlanItemEditor
                            id={id}
                            item={item}
                            subjects={subjects}
                            open={open === id}
                            onToggle={() => setOpen(open === id ? null : id)}
                            onChange={(next) => setDay(day, replaceAt(variants, v, replaceAt(items, k, next)))}
                            onRemove={() => {
                              setOpen(null);
                              setDay(day, replaceAt(variants, v, items.filter((_, j) => j !== k)));
                            }}
                          />
                        </li>
                      );
                    })}
                  </ul>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setDay(day, replaceAt(variants, v, [...items, NEW_ITEM]));
                    setOpen(`pl-${day}-${v}-${items.length}`);
                  }}
                  className="mt-1 flex min-h-[44px] items-center gap-2 text-sm font-semibold text-primary"
                >
                  <Plus size={18} aria-hidden="true" />
                  {single ? 'Adicionar sessão' : `Adicionar sessão na semana ${weekLetter(v)}`}
                </button>
              </div>
            ))}
          </section>
        );
      })}
    </div>
  );
}
