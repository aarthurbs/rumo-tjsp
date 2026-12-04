import { ChevronDown, Trash2 } from 'lucide-react';
import { Field, INPUT } from '../Field';
import { KIND_NAME, colorFor, coverGradient, iconFor, itemSubtitle, itemTitle } from '../display';
import { formatMinutes } from '../../lib/format';
import type { PlanItem, SessionKind, Subject } from '../../lib/types';
import { parseCount } from '../../lib/validate';

const KINDS = Object.keys(KIND_NAME) as SessionKind[];

interface Props {
  id: string;
  item: PlanItem;
  subjects: Subject[];
  open: boolean;
  onToggle: () => void;
  onChange: (item: PlanItem) => void;
  onRemove: () => void;
}

/** One planned session: a summary row that opens its fields (subject, kind, minutes, description). */
export function PlanItemEditor({ id, item, subjects, open, onToggle, onChange, onRemove }: Props) {
  const subject = subjects.find((s) => s.id === item.subjectId);
  const Icon = iconFor(item);
  const setSubject = (subjectId: string) => {
    const { kind, minutes, label } = item;
    onChange(subjectId ? { kind, minutes, label, subjectId } : { kind, minutes, label });
  };

  return (
    <div className="rounded-card border border-border bg-surface">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        aria-controls={`${id}-fields`}
        className="flex min-h-[56px] w-full items-center gap-3 px-3 py-2 text-left"
      >
        <span
          aria-hidden="true"
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full"
          style={{ background: coverGradient(colorFor(subject)) }}
        >
          <Icon size={16} className="text-black/45" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium">{itemTitle(item, subject) || 'Nova sessão'}</span>
          <span className="block truncate text-xs text-muted">{itemSubtitle(item, subject) || 'Sem descrição'}</span>
        </span>
        <span className="shrink-0 text-sm tabular-nums text-muted">
          {Number.isFinite(item.minutes) ? formatMinutes(item.minutes) : '—'}
        </span>
        <ChevronDown size={18} className={`shrink-0 text-muted transition-transform ${open ? 'rotate-180' : ''}`} aria-hidden="true" />
      </button>
      {open && (
        <div id={`${id}-fields`} className="grid grid-cols-2 gap-3 border-t border-border p-3">
          <div className="col-span-2">
            <label htmlFor={`${id}-subject`} className="text-sm font-medium">
              Matéria
            </label>
            <select id={`${id}-subject`} value={item.subjectId ?? ''} onChange={(e) => setSubject(e.target.value)} className={INPUT}>
              <option value="">Sem matéria (revisão, mistas, simulado)</option>
              {subjects.map((s) => (
                <option key={s.id} value={s.id}>
                  {s.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor={`${id}-kind`} className="text-sm font-medium">
              Tipo
            </label>
            <select
              id={`${id}-kind`}
              value={item.kind}
              onChange={(e) => onChange({ ...item, kind: e.target.value as SessionKind })}
              className={INPUT}
            >
              {KINDS.map((k) => (
                <option key={k} value={k}>
                  {KIND_NAME[k]}
                </option>
              ))}
            </select>
          </div>
          <Field
            id={`${id}-minutes`}
            label="Minutos"
            type="number"
            inputMode="numeric"
            min={1}
            max={600}
            value={Number.isFinite(item.minutes) ? item.minutes : ''}
            onChange={(e) => onChange({ ...item, minutes: parseCount(e.target.value) })}
          />
          <div className="col-span-2">
            <Field id={`${id}-label`} label="Descrição" value={item.label} onChange={(e) => onChange({ ...item, label: e.target.value })} />
          </div>
          <button
            type="button"
            onClick={onRemove}
            className="col-span-2 flex min-h-[44px] items-center justify-center gap-2 rounded-full border border-border text-sm font-semibold text-danger"
          >
            <Trash2 size={16} aria-hidden="true" />
            Remover sessão
          </button>
        </div>
      )}
    </div>
  );
}
