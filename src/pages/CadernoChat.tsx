import { ChevronLeft } from 'lucide-react';
import { useEffect, useRef } from 'react';
import { Link, Navigate, useNavigate, useParams } from 'react-router-dom';
import { SubjectAvatar } from '../components/SubjectAvatar';
import { ErrorBubble } from '../components/notebook/ErrorBubble';
import { QuickAddBar } from '../components/notebook/QuickAddBar';
import { useErrors, useSubjects } from '../db/store';
import { toDay } from '../lib/dates';
import { formatDayLabel } from '../lib/format';
import { isDue } from '../lib/leitner';
import { groupByDay } from '../lib/notebook';

/** One subject's notebook as a chat: bubbles grouped by date and a quick-add bar. */
export function CadernoChat() {
  const { subjectId } = useParams();
  const subjects = useSubjects();
  const entries = useErrors();
  const navigate = useNavigate();
  const endRef = useRef<HTMLDivElement>(null);
  const own = entries?.filter((e) => e.subjectId === subjectId);
  const count = own?.length ?? 0;

  // Keep the newest entry in view, like a chat.
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: 'end' });
  }, [count]);

  if (!subjects || !own) return null;
  const subject = subjects.find((s) => s.id === subjectId);
  if (!subject) return <Navigate to="/revisao/caderno" replace />;
  const today = toDay(new Date());
  const due = own.filter((e) => isDue(e, today)).length;

  return (
    <div className="mx-auto flex h-dvh max-w-[430px] flex-col">
      <header className="flex items-center gap-2 border-b border-border bg-surface px-2 py-2">
        <Link to="/revisao/caderno" aria-label="Voltar para o caderno" className="grid h-11 w-11 shrink-0 place-items-center rounded-full">
          <ChevronLeft size={26} aria-hidden="true" />
        </Link>
        <SubjectAvatar subject={subject} size={40} />
        <div className="min-w-0">
          <h1 className="truncate font-semibold">{subject.name}</h1>
          <p className="text-xs text-muted">
            {count} {count === 1 ? 'anotação' : 'anotações'} · {due} para revisar
          </p>
        </div>
      </header>
      <div className="flex-1 overflow-y-auto px-3 pb-3">
        {count === 0 ? (
          <p className="mx-auto mt-12 max-w-[260px] text-center text-sm text-muted">
            Nenhum erro anotado nesta matéria. Use a barra abaixo para registrar o primeiro.
          </p>
        ) : (
          groupByDay(own).map(({ day, entries: dayEntries }) => (
            <section key={day} aria-label={formatDayLabel(day, today)}>
              <p className="my-3 text-center">
                <span className="rounded-full bg-surface-2 px-3 py-1 text-xs text-muted">{formatDayLabel(day, today)}</span>
              </p>
              <ul className="flex flex-col items-end gap-2">
                {dayEntries.map((e) => (
                  <li key={e.id} className="max-w-[85%]">
                    <ErrorBubble entry={e} onOpen={() => navigate(`/revisao/erro/${e.id}`)} />
                  </li>
                ))}
              </ul>
            </section>
          ))
        )}
        <div ref={endRef} />
      </div>
      <QuickAddBar subjectId={subject.id} />
    </div>
  );
}
