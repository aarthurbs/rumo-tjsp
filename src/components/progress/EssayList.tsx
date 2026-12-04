import { AlertTriangle, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { evaluateEssay } from '../../lib/exam';
import { formatDayLabel } from '../../lib/format';
import type { Day, Essay } from '../../lib/types';

/** Logged essays, newest first, with the total score and the line-count warnings. */
export function EssayList({ essays, today }: { essays: Essay[]; today: Day }) {
  return (
    <section aria-labelledby="essays-title" className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h2 id="essays-title" className="text-lg font-semibold">
          Redações
        </h2>
        <Link
          to="/progresso/redacao"
          aria-label="Registrar redação"
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-border bg-surface px-4 text-sm font-semibold"
        >
          <Plus size={16} aria-hidden="true" /> Registrar
        </Link>
      </div>
      {essays.length === 0 ? (
        <p className="rounded-card border border-border bg-surface p-4 text-sm text-muted">
          Nenhuma redação registrada ainda. Depois de escrever, dê aqui sua nota por critério.
        </p>
      ) : (
        <ul className="space-y-3">
          {essays.map((e) => {
            const { total, passed, warnings } = evaluateEssay(e.lines, e.scores);
            return (
              <li key={e.id} className="rounded-card border border-border bg-surface p-4">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="min-w-0 truncate font-semibold">{e.theme}</p>
                  <p className="shrink-0 text-sm">
                    <strong className={`tabular-nums ${passed ? '' : 'text-danger'}`}>{total}</strong>
                    <span className="text-muted">/40</span>
                  </p>
                </div>
                <p className="mt-0.5 text-xs text-muted">
                  {formatDayLabel(e.date, today)} · {e.lines} linhas
                </p>
                <p className="mt-2 text-xs text-muted">
                  Tema {e.scores.tema} · Estrutura {e.scores.estrutura} · Língua {e.scores.lingua} · Coesão {e.scores.coesao}
                </p>
                {warnings.length > 0 && (
                  <ul className="mt-2 space-y-1">
                    {warnings.map((w) => (
                      <li key={w} className="flex gap-1.5 text-xs text-warning">
                        <AlertTriangle size={14} className="mt-px shrink-0" aria-hidden="true" />
                        {w}
                      </li>
                    ))}
                  </ul>
                )}
                {e.notes && <p className="mt-2 text-sm">{e.notes}</p>}
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
