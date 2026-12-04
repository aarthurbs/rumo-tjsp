import { Trophy } from 'lucide-react';

/** Reminder that the real goal is ranking within the circunscrição, not the minimum score. */
export function RankingCard({ count }: { count: number | null }) {
  return (
    <section aria-labelledby="ranking-title" className="flex items-start gap-3 rounded-card border border-border bg-surface p-4">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-warning/15 text-warning">
        <Trophy size={20} aria-hidden="true" />
      </span>
      <div>
        <h2 id="ranking-title" className="font-semibold">
          A meta é a classificação
        </h2>
        <p className="mt-1 text-sm text-muted">
          {count !== null
            ? `Na sua circunscrição, só ${count.toLocaleString('pt-BR')} redações são corrigidas. Mire entre os primeiros, não no mínimo.`
            : 'Só os primeiros colocados de cada circunscrição têm a redação corrigida. Mire na classificação, não no mínimo.'}
        </p>
      </div>
    </section>
  );
}
