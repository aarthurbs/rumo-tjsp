import { Check, Play } from 'lucide-react';
import { KIND_NAME, colorFor, iconFor, itemSubtitle, itemTitle } from './display';
import type { PlanItem, Subject } from '../lib/types';

const SHORT_NAME: Record<string, string> = {
  proc_civil: 'Proc. Civil',
  proc_penal: 'Proc. Penal',
  penal: 'Penal',
  constitucional: 'Constit.',
  administrativo: 'Administ.',
  normas: 'Normas',
  portugues: 'Português',
  rl: 'Rac. Lógico',
  matematica: 'Matemática',
  informatica: 'Informática',
  atualidades: 'Atualidades',
  redacao: 'Redação',
};

const LABEL_CAPTION: Record<string, string> = {
  'Caderno de erros': 'Erros',
  'Questões de Direito': 'Direito',
  'Questões mistas (Direito + Português)': 'Mistas',
};

const R = 30;
const CIRCUMFERENCE = 2 * Math.PI * R;

interface Props {
  item: PlanItem;
  subject?: Subject;
  doneMinutes: number;
  running: boolean;
  onStart: () => void;
}

export function SessionRing({ item, subject, doneMinutes, running, onStart }: Props) {
  const color = colorFor(subject);
  const Icon = iconFor(item);
  const progress = item.minutes > 0 ? Math.min(1, doneMinutes / item.minutes) : 0;
  const complete = progress >= 1;
  const caption = subject ? (SHORT_NAME[subject.id] ?? subject.name) : (LABEL_CAPTION[item.label] ?? KIND_NAME[item.kind]);
  const status = complete ? 'Feito' : doneMinutes > 0 ? `${doneMinutes}/${item.minutes} min` : `${item.minutes} min`;

  return (
    <button
      type="button"
      onClick={onStart}
      aria-label={`${running ? 'Abrir' : 'Iniciar'}: ${itemTitle(item, subject)}, ${itemSubtitle(item, subject)}. ${status}.`}
      className="flex w-[76px] flex-col items-center gap-1 rounded-card py-1"
    >
      <span className="relative grid h-[68px] w-[68px] place-items-center">
        <svg viewBox="0 0 68 68" className="absolute inset-0 -rotate-90" aria-hidden="true">
          <circle cx="34" cy="34" r={R} fill="none" strokeWidth="5" className="stroke-border" />
          {progress > 0 && (
            <circle
              cx="34"
              cy="34"
              r={R}
              fill="none"
              strokeWidth="5"
              strokeLinecap="round"
              style={{
                stroke: color,
                strokeDasharray: CIRCUMFERENCE,
                strokeDashoffset: CIRCUMFERENCE * (1 - progress),
                transition: 'stroke-dashoffset 600ms ease',
              }}
            />
          )}
        </svg>
        <span className="grid h-[52px] w-[52px] place-items-center rounded-full bg-surface-2">
          <Icon size={22} style={{ color }} aria-hidden="true" />
        </span>
        {complete ? (
          <span className="absolute bottom-0 right-0 grid h-6 w-6 place-items-center rounded-full border-2 border-bg bg-success text-bg">
            <Check size={14} strokeWidth={3} aria-hidden="true" />
          </span>
        ) : running ? (
          <span className="absolute bottom-0 right-0 grid h-6 w-6 place-items-center rounded-full border-2 border-bg bg-text text-bg">
            <Play size={10} fill="currentColor" aria-hidden="true" />
          </span>
        ) : null}
      </span>
      <span className="w-full truncate text-center text-xs font-medium">{caption}</span>
      <span className="text-[11px] tabular-nums text-muted">{status}</span>
    </button>
  );
}
