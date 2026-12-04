import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { parseDay } from '../../lib/dates';
import type { Day } from '../../lib/types';

export function CountdownCard({ days, examDate, phaseLabel }: { days: number; examDate: Day; phaseLabel: string }) {
  return (
    <section aria-label="Contagem regressiva para a prova" className="rounded-card border border-border bg-surface p-4">
      <span className="inline-block rounded-full border border-primary/50 bg-primary/15 px-3 py-1 text-xs font-medium">
        {phaseLabel}
      </span>
      {days > 0 ? (
        <div className="mt-3 flex items-baseline gap-2">
          <p className="text-5xl font-bold leading-none tabular-nums">{days}</p>
          <p className="text-sm text-muted">{days === 1 ? 'dia para a prova' : 'dias para a prova'}</p>
        </div>
      ) : (
        <p className="mt-3 text-xl font-bold">{days === 0 ? 'A prova é hoje!' : 'Prova realizada'}</p>
      )}
      <p className="mt-2 text-sm text-muted">
        Prova em {format(parseDay(examDate), "d 'de' MMMM 'de' yyyy", { locale: ptBR })}
      </p>
    </section>
  );
}
