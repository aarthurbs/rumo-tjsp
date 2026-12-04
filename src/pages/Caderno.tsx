import { ChevronLeft } from 'lucide-react';
import { Link } from 'react-router-dom';
import { SubjectAvatar } from '../components/SubjectAvatar';
import { useErrors, useSubjects } from '../db/store';
import { toDay } from '../lib/dates';
import { formatDayShort } from '../lib/format';
import { notebookThreads } from '../lib/notebook';

/** The error notebook as a list of subject "chats". */
export function Caderno() {
  const subjects = useSubjects();
  const entries = useErrors();
  if (!subjects || !entries) return null;
  const today = toDay(new Date());

  return (
    <section>
      <header className="flex items-center gap-1">
        <Link to="/revisao" aria-label="Voltar para a revisão" className="-ml-3 grid h-11 w-11 place-items-center rounded-full">
          <ChevronLeft size={26} aria-hidden="true" />
        </Link>
        <h1 className="text-2xl font-bold">Caderno de erros</h1>
      </header>
      <ul className="mt-3 divide-y divide-border">
        {notebookThreads(subjects, entries, today).map(({ subject, last, due }) => (
          <li key={subject.id}>
            <Link to={`/revisao/caderno/${subject.id}`} className="flex min-h-[68px] items-center gap-3 py-2.5">
              <SubjectAvatar subject={subject} />
              <span className="min-w-0 flex-1">
                <span className="flex items-baseline justify-between gap-2">
                  <span className="truncate font-semibold">{subject.name}</span>
                  {last && <span className="shrink-0 text-xs text-muted">{formatDayShort(last.createdAt, today)}</span>}
                </span>
                <span className="mt-0.5 flex items-center justify-between gap-2">
                  <span className="truncate text-sm text-muted">{last ? last.wrong : 'Nenhum erro anotado'}</span>
                  {due > 0 && (
                    <span className="grid h-5 min-w-[20px] shrink-0 place-items-center rounded-full bg-warning px-1.5 text-[11px] font-bold text-bg">
                      {due}
                      <span className="sr-only"> para revisar</span>
                    </span>
                  )}
                </span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}
