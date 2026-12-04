import { AlertTriangle } from 'lucide-react';
import { formatMinutes } from '../../lib/format';

export interface SubjectWeekRow {
  id: string;
  name: string;
  color: string;
  planned: number;
  done: number;
  accuracy: number | null;
  low: boolean;
}

/** Hours studied vs planned per subject for the week (horizontal bars), with accuracy. */
export function SubjectWeekList({ rows }: { rows: SubjectWeekRow[] }) {
  const max = Math.max(1, ...rows.map((r) => Math.max(r.planned, r.done)));
  return (
    <section aria-labelledby="hours-title" className="rounded-card border border-border bg-surface p-4">
      <h2 id="hours-title" className="font-semibold">
        Horas por matéria
      </h2>
      <p className="mt-0.5 text-xs text-muted">Barra cinza: planejado · barra colorida: estudado</p>
      {rows.length === 0 ? (
        <p className="mt-3 text-sm text-muted">Nada planejado nem estudado nesta semana.</p>
      ) : (
        <ul className="mt-4 space-y-3">
          {rows.map((r) => (
            <li key={r.id}>
              <div className="flex items-baseline justify-between gap-3 text-sm">
                <span className="min-w-0 truncate">{r.name}</span>
                <span className="shrink-0 tabular-nums text-muted">
                  {r.planned > 0
                    ? `${formatMinutes(r.done)} de ${formatMinutes(r.planned)}`
                    : `${formatMinutes(r.done)} (fora do plano)`}
                </span>
              </div>
              <div className="relative mt-1 h-2.5" aria-hidden="true">
                <div className="absolute inset-y-0 left-0 rounded-full bg-muted/25" style={{ width: `${(r.planned / max) * 100}%` }} />
                <div
                  className="absolute inset-y-0 left-0 rounded-full"
                  style={{ width: `${(r.done / max) * 100}%`, background: r.color }}
                />
              </div>
              {r.accuracy !== null && (
                <p className={`mt-1 flex items-center gap-1 text-xs ${r.low ? 'font-semibold text-warning' : 'text-muted'}`}>
                  {r.low && <AlertTriangle size={13} aria-hidden="true" />}
                  {r.accuracy}% de acerto{r.low ? ' · 10+ pontos abaixo da média' : ''}
                </p>
              )}
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
