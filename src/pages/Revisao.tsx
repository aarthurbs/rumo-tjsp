import { AnimatePresence, motion, type Variants } from 'framer-motion';
import { CheckCheck, MessagesSquare } from 'lucide-react';
import { useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ProgressBar } from '../components/ProgressBar';
import { ReviewActions } from '../components/review/ReviewActions';
import { ReviewCard } from '../components/review/ReviewCard';
import { reviewError, useErrors, useSettings, useSubjects } from '../db/store';
import { toDay } from '../lib/dates';
import { dueQueue, reviewProgress } from '../lib/notebook';

const SWIPE_DISTANCE = 60;

const slide: Variants = {
  enter: (direction: number) => ({ y: direction > 0 ? '100%' : '-100%', opacity: 0 }),
  center: { y: 0, opacity: 1 },
  exit: (direction: number) => ({ y: direction > 0 ? '-100%' : '100%', opacity: 0 }),
};

/** Short-video style feed of the error cards due today. */
export function Revisao() {
  const entries = useErrors();
  const subjects = useSubjects();
  const settings = useSettings();
  const navigate = useNavigate();
  const [index, setIndex] = useState(0);
  const [direction, setDirection] = useState(1);
  const [revealedId, setRevealedId] = useState<number | null>(null);
  // Swipes are read from raw pointer events (press → release), so they don't depend on animation frames.
  const swipeStart = useRef<number | null>(null);
  const swiped = useRef(false);
  if (!entries || !subjects || !settings) return null;

  const today = toDay(new Date());
  const queue = dueQueue(entries, today);
  const { done, total } = reviewProgress(entries, today);
  // Answered cards leave the queue, so the same index then points at the next card.
  const i = Math.min(index, Math.max(0, queue.length - 1));
  const current = queue.at(i);
  const canPrev = i > 0;
  const canNext = i < queue.length - 1;

  const go = (step: 1 | -1) => {
    setDirection(step);
    setIndex(i + step);
  };
  const answer = async (correct: boolean) => {
    if (!current) return;
    setDirection(1);
    await reviewError(current, correct);
  };

  return (
    <section
      aria-label="Revisão de hoje"
      className={`fixed inset-x-0 top-0 z-10 mx-auto flex max-w-[430px] flex-col bg-bg px-3 pt-5 ${
        settings.activeSession
          ? 'bottom-[calc(128px+env(safe-area-inset-bottom))]'
          : 'bottom-[calc(57px+env(safe-area-inset-bottom))]'
      }`}
    >
      <header className="pb-3">
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-2xl font-bold">Revisão</h1>
            <p className="text-sm text-muted">{total > 0 ? `${done} de ${total} revisados hoje` : 'Nada agendado para hoje'}</p>
          </div>
          <Link
            to="/revisao/caderno"
            className="flex min-h-[44px] items-center gap-2 rounded-full border border-border bg-surface px-4 text-sm font-semibold"
          >
            <MessagesSquare size={18} aria-hidden="true" /> Caderno
          </Link>
        </div>
        {total > 0 && (
          <div className="mt-3">
            <ProgressBar value={done / total} label="Progresso da revisão de hoje" />
          </div>
        )}
      </header>

      <div className="relative min-h-0 flex-1 overflow-hidden pb-3">
        {current ? (
          <>
            <AnimatePresence initial={false} custom={direction}>
              <motion.div
                key={current.id}
                custom={direction}
                variants={slide}
                initial="enter"
                animate="center"
                exit="exit"
                transition={{ duration: 0.25, ease: 'easeOut' }}
                onPointerDown={(e) => {
                  swipeStart.current = e.clientY;
                  swiped.current = false;
                }}
                onPointerUp={(e) => {
                  const dy = e.clientY - (swipeStart.current ?? e.clientY);
                  swipeStart.current = null;
                  if (Math.abs(dy) < SWIPE_DISTANCE) return;
                  swiped.current = true;
                  if (dy < 0 && canNext) go(1);
                  else if (dy > 0 && canPrev) go(-1);
                }}
                className="absolute inset-x-0 bottom-3 top-0 touch-none"
              >
                <ReviewCard
                  entry={current}
                  subject={subjects.find((s) => s.id === current.subjectId)}
                  revealed={revealedId === current.id}
                  onToggle={() => {
                    // A swipe also ends with a click on the card; only a real tap reveals.
                    if (!swiped.current) setRevealedId(revealedId === current.id ? null : (current.id ?? null));
                  }}
                />
              </motion.div>
            </AnimatePresence>
            <ReviewActions
              onCorrect={() => void answer(true)}
              onWrong={() => void answer(false)}
              onEdit={() => navigate(`/revisao/erro/${current.id}`)}
              onPrev={canPrev ? () => go(-1) : undefined}
              onNext={canNext ? () => go(1) : undefined}
            />
          </>
        ) : (
          <EmptyFeed done={done} />
        )}
      </div>
    </section>
  );
}

function EmptyFeed({ done }: { done: number }) {
  return (
    <div className="grid h-full place-items-center rounded-[24px] border border-border bg-surface p-6 text-center">
      <div>
        <CheckCheck size={40} className="mx-auto text-success" aria-hidden="true" />
        <h2 className="mt-3 text-lg font-semibold">{done > 0 ? 'Revisão do dia concluída' : 'Nada para revisar hoje'}</h2>
        <p className="mt-1 text-sm text-muted">
          {done > 0
            ? `Você revisou ${done} ${done === 1 ? 'erro' : 'erros'} hoje.`
            : 'Anote seus erros no caderno: cada um volta aqui no dia certo.'}
        </p>
        <Link
          to="/revisao/caderno"
          className="mt-5 inline-flex min-h-[44px] items-center rounded-full bg-text px-5 font-semibold text-bg"
        >
          Abrir caderno de erros
        </Link>
      </div>
    </div>
  );
}
