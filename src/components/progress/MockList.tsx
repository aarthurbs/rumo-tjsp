import { Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { MockResultChips } from './MockResultChips';
import { evaluateMock } from '../../lib/exam';
import { formatDayLabel, formatDecimal, formatMinutes } from '../../lib/format';
import type { Day, MockExam } from '../../lib/types';

/** Logged mock exams, newest first, with the eliminatory-rule results and the 0–10 score. */
export function MockList({ mocks, today }: { mocks: MockExam[]; today: Day }) {
  return (
    <section aria-labelledby="mocks-title" className="space-y-3">
      <div className="flex items-center justify-between gap-3">
        <h2 id="mocks-title" className="text-lg font-semibold">
          Simulados
        </h2>
        <Link
          to="/progresso/simulado"
          aria-label="Registrar simulado"
          className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-border bg-surface px-4 text-sm font-semibold"
        >
          <Plus size={16} aria-hidden="true" /> Registrar
        </Link>
      </div>
      {mocks.length === 0 ? (
        <p className="rounded-card border border-border bg-surface p-4 text-sm text-muted">
          Nenhum simulado registrado ainda. Depois de cada prova, anote aqui os acertos por bloco.
        </p>
      ) : (
        <ul className="space-y-3">
          {mocks.map((m) => {
            const result = evaluateMock(m);
            return (
              <li key={m.id} className="rounded-card border border-border bg-surface p-4">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="font-semibold">{formatDayLabel(m.date, today)}</p>
                  <p className="text-sm">
                    <span className="text-muted">Nota </span>
                    <strong className="tabular-nums">{formatDecimal(result.score)}</strong>
                  </p>
                </div>
                <p className="mt-0.5 text-xs text-muted">
                  {formatMinutes(m.durationMinutes)}
                  {m.essayScore !== undefined ? ` · Redação ${m.essayScore}/40` : ''}
                </p>
                <div className="mt-3">
                  <MockResultChips scores={m} result={result} />
                </div>
                <p className={`mt-2 text-sm font-medium ${result.passed ? 'text-success' : 'text-danger'}`}>
                  {result.passed ? 'Passou em todos os mínimos eliminatórios.' : 'Ficou abaixo de algum mínimo eliminatório.'}
                </p>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
