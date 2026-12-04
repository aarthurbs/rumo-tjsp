import { Flame } from 'lucide-react';
import { ProgressBar } from '../ProgressBar';
import { formatMinutes } from '../../lib/format';

export function DailyGoalCard({ planned, done, streak }: { planned: number; done: number; streak: number }) {
  const complete = planned > 0 && done >= planned;
  return (
    <section aria-labelledby="goal-title" className="rounded-card border border-border bg-surface p-4">
      <div className="flex items-baseline justify-between gap-3">
        <h2 id="goal-title" className="font-semibold">
          Meta do dia
        </h2>
        <p className="text-sm tabular-nums text-muted">
          {planned > 0 ? `${formatMinutes(done)} de ${formatMinutes(planned)}` : 'Sem meta hoje'}
        </p>
      </div>
      {planned > 0 && (
        <div className="mt-3">
          <ProgressBar
            value={done / planned}
            label="Progresso da meta do dia"
            color={complete ? 'rgb(var(--c-success))' : undefined}
          />
        </div>
      )}
      {complete && <p className="mt-2 text-sm font-medium text-success">Meta cumprida. Bom trabalho!</p>}
      <p className="mt-3 flex items-center gap-2 text-sm">
        <Flame size={18} className="shrink-0 text-warning" aria-hidden="true" />
        {streak > 0 ? (
          <span>
            <strong className="tabular-nums">{streak}</strong> {streak === 1 ? 'dia seguido' : 'dias seguidos'}
          </span>
        ) : (
          <span className="text-muted">Cumpra a meta de um dia para começar uma sequência.</span>
        )}
      </p>
    </section>
  );
}
