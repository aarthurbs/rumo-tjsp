import { ChevronLeft, Pencil, Play } from 'lucide-react';
import { Link, Navigate, useLocation, useNavigate, useParams } from 'react-router-dom';
import { ProgressBar } from '../components/ProgressBar';
import { BLOCK_NAME, coverGradient, subjectIcon } from '../components/display';
import { TopicRow } from '../components/edital/TopicRow';
import { setTopicStatus, startSession, useSessions, useSubjects, useTopics } from '../db/store';
import { useGoBack } from '../hooks/useGoBack';
import { formatCount, formatMinutes } from '../lib/format';
import { freeSessionItem } from '../lib/plan';
import { accuracy, sessionTotals } from '../lib/stats';
import { nextTopicStatus, syllabusProgress } from '../lib/syllabus';

/** Subject page, playlist style: cover, stats and the topic "tracklist"; a tap moves a topic's status. */
export function Materia() {
  const { subjectId } = useParams();
  // Opened from Estudar or from Edital: the tab bar and the back fallback follow.
  const parent = useLocation().pathname.startsWith('/edital') ? '/edital' : '/estudar';
  const goBack = useGoBack(parent);
  const navigate = useNavigate();
  const subjects = useSubjects();
  const topics = useTopics();
  const sessions = useSessions();
  if (!subjects || !topics || !sessions) return null;
  const subject = subjects.find((s) => s.id === subjectId);
  if (!subject) return <Navigate to={parent} replace />;

  const list = topics.filter((t) => t.subjectId === subject.id);
  const progress = syllabusProgress(list);
  const totals = sessionTotals(sessions.filter((s) => s.subjectId === subject.id));
  const acc = accuracy(totals.questionsDone, totals.questionsCorrect);
  const Icon = subjectIcon(subject.id);
  const importLink = `/edital/importar?materia=${subject.id}`;

  const start = async () => {
    await startSession(freeSessionItem(subject.id));
    navigate('/sessao');
  };

  return (
    <div>
      <div className="relative -mx-4 -mt-6 h-40 overflow-hidden" style={{ background: coverGradient(subject.color) }}>
        <button
          type="button"
          onClick={goBack}
          aria-label="Voltar"
          className="absolute left-2 top-3 grid h-11 w-11 place-items-center rounded-full bg-bg/60 backdrop-blur"
        >
          <ChevronLeft size={26} aria-hidden="true" />
        </button>
        <Icon size={150} strokeWidth={1.25} className="absolute -bottom-8 -right-4 text-black/25" aria-hidden="true" />
      </div>

      <header className="mt-4 flex items-start gap-3">
        <div className="min-w-0 flex-1">
          <p className="text-xs font-medium text-muted">{BLOCK_NAME[subject.block]}</p>
          <h1 className="mt-0.5 text-2xl font-bold leading-tight">{subject.name}</h1>
          <p className="mt-1 text-sm text-muted">
            {totals.minutes > 0
              ? `${formatMinutes(totals.minutes)} estudadas · ${acc === null ? 'sem questões' : `${acc}% de acerto`}`
              : 'Nenhuma sessão ainda'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => void start()}
          aria-label={`Iniciar sessão livre de ${subject.name}`}
          className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-text text-bg shadow-lg"
        >
          <Play size={22} fill="currentColor" aria-hidden="true" />
        </button>
      </header>

      {list.length === 0 ? (
        <div className="mt-6 rounded-card border border-border bg-surface p-4">
          <p className="text-sm text-muted">
            Nenhum tópico desta matéria ainda. Cole a lista do Anexo VIII do edital para marcar o que já estudou e revisou.
          </p>
          <Link to={importLink} className="mt-3 inline-flex min-h-[44px] items-center rounded-full bg-text px-5 text-sm font-semibold text-bg">
            Importar tópicos
          </Link>
        </div>
      ) : (
        <section aria-labelledby="tracklist-title" className="mt-6">
          <div className="flex items-center justify-between gap-3">
            <h2 id="tracklist-title" className="text-lg font-bold">
              Tópicos
            </h2>
            <Link to={importLink} className="flex min-h-[44px] items-center gap-1.5 text-sm font-semibold text-muted">
              <Pencil size={14} aria-hidden="true" />
              Editar lista
            </Link>
          </div>
          <div className="mt-1 flex justify-between gap-3 text-xs text-muted">
            <span>
              {formatCount(progress.studied, 'estudado', 'estudados')} · {formatCount(progress.reviewed, 'revisado', 'revisados')} ·{' '}
              {formatCount(progress.total, 'tópico', 'tópicos')}
            </span>
            <span className="tabular-nums">{progress.percent}%</span>
          </div>
          <div className="mt-1.5">
            <ProgressBar value={(progress.percent ?? 0) / 100} label={`${subject.name}: ${progress.percent}% do conteúdo`} color={subject.color} />
          </div>
          <ol className="mt-3 divide-y divide-border">
            {list.map((t, i) => (
              <li key={t.id}>
                <TopicRow
                  topic={t}
                  index={i}
                  onCycle={() => {
                    if (t.id !== undefined) void setTopicStatus(t.id, nextTopicStatus(t.status));
                  }}
                />
              </li>
            ))}
          </ol>
          <p className="mt-2 text-xs text-muted">Toque num tópico para mudar o status: não iniciado, estudado, revisado.</p>
        </section>
      )}
    </div>
  );
}
