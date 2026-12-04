import { useNavigate } from 'react-router-dom';
import { SubjectCard } from '../components/SubjectCard';
import { startSession, useSessions, useSubjects } from '../db/store';
import { freeSessionItem } from '../lib/plan';
import { accuracy, summarizeWeek } from '../lib/stats';
import type { Subject } from '../lib/types';

export function Estudar() {
  const subjects = useSubjects();
  const sessions = useSessions();
  const navigate = useNavigate();
  if (!subjects || !sessions) return null;

  // ponytail: summarizeWeek over every session with no plan = all-time totals per subject.
  const totals = summarizeWeek(sessions, []);

  const start = async (subject: Subject) => {
    await startSession(freeSessionItem(subject.id));
    navigate('/sessao');
  };

  return (
    <section>
      <h1 className="text-2xl font-bold">Estudar</h1>
      <p className="mt-1 text-sm text-muted">Toque numa matéria para ver os tópicos, ou no play para começar uma sessão livre.</p>
      <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-6">
        {subjects.map((s) => {
          const t = totals[s.id];
          return (
            <li key={s.id}>
              <SubjectCard
                subject={s}
                minutes={t?.minutes ?? 0}
                accuracy={t ? accuracy(t.questionsDone, t.questionsCorrect) : null}
                onPlay={() => void start(s)}
              />
            </li>
          );
        })}
      </ul>
    </section>
  );
}
