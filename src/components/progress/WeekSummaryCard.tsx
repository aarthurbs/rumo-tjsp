import { AlertTriangle, ChevronLeft, ChevronRight, type LucideIcon } from 'lucide-react';
import { ProgressBar } from '../ProgressBar';
import { formatMinutes } from '../../lib/format';
import type { WeekSummary } from '../../lib/progress';

interface Props {
  label: string;
  summary: WeekSummary;
  accuracy: number | null;
  lowSubjects: string[];
  /** Omitted when there is no week in that direction. */
  onPrev?: () => void;
  onNext?: () => void;
}

/** "Resumo da semana": hours vs plan, questions, accuracy, goal days and accuracy alerts. */
export function WeekSummaryCard({ label, summary, accuracy, lowSubjects, onPrev, onNext }: Props) {
  return (
    <section aria-labelledby="week-title" className="rounded-card border border-border bg-surface p-4">
      <div className="flex items-center justify-between gap-2">
        <WeekButton label="Semana anterior" icon={ChevronLeft} onClick={onPrev} />
        <div className="text-center">
          <h2 id="week-title" className="font-semibold">
            Resumo da semana
          </h2>
          <p className="text-xs text-muted">{label}</p>
        </div>
        <WeekButton label="Próxima semana" icon={ChevronRight} onClick={onNext} />
      </div>
      <p className="mt-4">
        <span className="text-3xl font-bold tabular-nums">{formatMinutes(summary.minutes)}</span>{' '}
        <span className="text-sm text-muted">
          {summary.plannedMinutes > 0 ? `de ${formatMinutes(summary.plannedMinutes)} planejadas` : 'estudadas (sem plano nesta semana)'}
        </span>
      </p>
      {summary.plannedMinutes > 0 && (
        <div className="mt-2">
          <ProgressBar value={summary.minutes / summary.plannedMinutes} label="Horas estudadas em relação ao plano da semana" />
        </div>
      )}
      <dl className="mt-4 grid grid-cols-3 gap-2 text-center">
        <Stat label="Questões" value={String(summary.questionsDone)} />
        <Stat label="Acerto" value={accuracy === null ? '—' : `${accuracy}%`} />
        <Stat label="Dias com meta" value={`${summary.goalDays}/${summary.plannedDays}`} />
      </dl>
      {lowSubjects.length > 0 && (
        <div role="note" className="mt-4 rounded-xl bg-warning/10 p-3 text-sm">
          <p className="flex items-center gap-1.5 font-semibold text-warning">
            <AlertTriangle size={16} aria-hidden="true" /> Atenção ao acerto
          </p>
          <p className="mt-1">
            {lowSubjects.join(', ')} {lowSubjects.length === 1 ? 'está' : 'estão'} 10 pontos ou mais abaixo da média das
            outras matérias.
          </p>
        </div>
      )}
    </section>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl bg-surface-2 px-2 py-3">
      <dt className="text-[11px] text-muted">{label}</dt>
      <dd className="mt-0.5 text-lg font-bold tabular-nums">{value}</dd>
    </div>
  );
}

function WeekButton({ label, icon: Icon, onClick }: { label: string; icon: LucideIcon; onClick?: () => void }) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={!onClick}
      aria-label={label}
      className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-border disabled:opacity-40"
    >
      <Icon size={20} aria-hidden="true" />
    </button>
  );
}
