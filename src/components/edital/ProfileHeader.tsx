import { format } from 'date-fns';
import { parseDay } from '../../lib/dates';
import { formatMinutes } from '../../lib/format';
import type { Day } from '../../lib/types';

interface Props {
  /** Syllabus progress over every subject; null before the edital is imported. */
  percent: number | null;
  examDate: Day;
  minutes: number;
  questions: number;
  accuracy: number | null;
}

/** Profile-style header: syllabus progress as the avatar ring, the exam date and lifetime totals. */
export function ProfileHeader({ percent, examDate, minutes, questions, accuracy }: Props) {
  const stats = [
    { label: 'horas totais', value: minutes === 0 ? '0h' : formatMinutes(minutes) },
    { label: 'questões feitas', value: questions.toLocaleString('pt-BR') },
    { label: 'de acerto', value: accuracy === null ? '—' : `${accuracy}%` },
  ];
  return (
    <section aria-labelledby="profile-title" className="rounded-card border border-border bg-surface p-4">
      <div className="flex items-center gap-4">
        <div
          role="img"
          aria-label={percent === null ? 'Conteúdo do edital ainda não importado' : `${percent}% do conteúdo do edital`}
          className="grid h-20 w-20 shrink-0 place-items-center rounded-full"
          style={{ background: `conic-gradient(rgb(var(--c-primary)) ${percent ?? 0}%, rgb(var(--c-surface-2)) 0)` }}
        >
          <span className="flex h-[66px] w-[66px] flex-col items-center justify-center rounded-full bg-surface">
            <span className="text-lg font-bold leading-none tabular-nums">{percent === null ? '—' : `${percent}%`}</span>
            <span className="mt-0.5 text-[11px] text-muted">do edital</span>
          </span>
        </div>
        <div className="min-w-0">
          <h2 id="profile-title" className="text-lg font-bold leading-tight">
            Escrevente Técnico Judiciário
          </h2>
          <p className="mt-1 text-sm text-muted">Prova em {format(parseDay(examDate), 'dd/MM/yyyy')}</p>
        </div>
      </div>
      <dl className="mt-4 grid grid-cols-3 divide-x divide-border text-center">
        {stats.map((s) => (
          <div key={s.label} className="flex flex-col-reverse px-1">
            <dt className="text-xs text-muted">{s.label}</dt>
            <dd className="text-lg font-bold tabular-nums">{s.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
