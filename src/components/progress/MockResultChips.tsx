import { Check, X } from 'lucide-react';
import { EXAM_RULES, type MockResult } from '../../lib/exam';
import type { MockScores } from '../../lib/types';

/** One chip per eliminatory rule, green when the minimum was reached. */
export function MockResultChips({ scores, result }: { scores: MockScores; result: MockResult }) {
  const chips = [
    {
      label: `Português ${scores.portugues}/${EXAM_RULES.portugues.questions}`,
      min: EXAM_RULES.portugues.min,
      ok: result.passPortugues,
    },
    { label: `Direito ${scores.direito}/${EXAM_RULES.direito.questions}`, min: EXAM_RULES.direito.min, ok: result.passDireito },
    { label: `Total ${result.total}/${EXAM_RULES.totalQuestions}`, min: EXAM_RULES.minTotal, ok: result.passTotal },
  ];
  return (
    <ul className="flex flex-wrap gap-2">
      {chips.map((c) => (
        <li
          key={c.label}
          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium ${
            c.ok ? 'bg-success/15 text-success' : 'bg-danger/15 text-danger'
          }`}
        >
          {c.ok ? <Check size={13} aria-hidden="true" /> : <X size={13} aria-hidden="true" />}
          {c.label}
          <span className="sr-only">{c.ok ? ', mínimo atingido' : `, abaixo do mínimo de ${c.min}`}</span>
        </li>
      ))}
    </ul>
  );
}
