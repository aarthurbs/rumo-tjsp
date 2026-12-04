import { Leaf } from 'lucide-react';

interface Props {
  on: boolean;
  suggested: boolean;
  onToggle: () => void;
}

export function MinimumModeCard({ on, suggested, onToggle }: Props) {
  return (
    <section aria-labelledby="minimum-title" className="rounded-card border border-border bg-surface p-4">
      <div className="flex items-start gap-3">
        <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-success/15 text-success">
          <Leaf size={20} aria-hidden="true" />
        </span>
        <div>
          <h2 id="minimum-title" className="font-semibold">
            {on ? 'Modo mínimo ativo' : 'Dia puxado?'}
          </h2>
          <p className="mt-1 text-sm text-muted">
            {on
              ? 'O plano de hoje é 30 min de questões de Direito. Isso já mantém sua sequência.'
              : 'O Modo mínimo troca o plano de hoje por 30 min de questões de Direito e mantém sua sequência.'}
          </p>
          {suggested && !on && <p className="mt-2 text-xs font-semibold text-success">Sugerido para hoje</p>}
        </div>
      </div>
      <button
        type="button"
        onClick={onToggle}
        className="mt-4 min-h-[44px] w-full rounded-full border border-border bg-surface-2 px-4 text-sm font-semibold"
      >
        {on ? 'Voltar ao plano completo' : 'Ativar Modo mínimo'}
      </button>
    </section>
  );
}
