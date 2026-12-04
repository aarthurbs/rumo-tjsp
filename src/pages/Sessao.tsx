import { motion } from 'framer-motion';
import { ChevronDown, Pause, Play, Square } from 'lucide-react';
import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { ProgressBar } from '../components/ProgressBar';
import { SessionLogForm } from '../components/SessionLogForm';
import { colorFor, coverGradient, iconFor, itemSubtitle, itemTitle } from '../components/display';
import { discardSession, pauseSession, resumeSession, saveSession, useSettings, useSubjects } from '../db/store';
import { useNow } from '../hooks/useNow';
import { formatClock } from '../lib/format';
import { elapsedMinutes, elapsedMs } from '../lib/timer';

/** Full-screen "now playing" timer; switches to the log form on finish. */
export function Sessao() {
  const settings = useSettings();
  const subjects = useSubjects();
  const navigate = useNavigate();
  const [finishing, setFinishing] = useState(false);
  const active = settings?.activeSession ?? null;
  const running = active !== null && active.runningSince !== null;
  const now = useNow(running);

  if (!settings || !subjects) return null;
  // No running session (or it was just saved/discarded): back to Home.
  if (!active) return <Navigate to="/" replace />;

  const subject = subjects.find((s) => s.id === active.item.subjectId);
  const color = colorFor(subject);
  const Icon = iconFor(active.item);
  const elapsed = elapsedMs(active, now);

  const minimize = () => {
    if ((window.history.state as { idx?: number } | null)?.idx) navigate(-1);
    else navigate('/');
  };
  const finish = async () => {
    await pauseSession();
    setFinishing(true);
  };
  const discard = async () => {
    if (window.confirm('Descartar esta sessão? O tempo não será registrado.')) await discardSession();
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      className="mx-auto flex min-h-dvh max-w-[430px] flex-col px-5 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-3"
      style={{ background: `linear-gradient(180deg, color-mix(in srgb, ${color} 30%, rgb(var(--c-bg))) 0%, rgb(var(--c-bg)) 55%)` }}
    >
      <header className="flex items-center justify-between">
        <button type="button" onClick={minimize} aria-label="Minimizar sessão" className="grid h-11 w-11 place-items-center rounded-full">
          <ChevronDown size={26} aria-hidden="true" />
        </button>
        {/* Full text color: muted gray falls below AA on the tinted top of the gradient. */}
        <p className="text-xs font-semibold uppercase tracking-wider">
          {finishing ? 'Registrar sessão' : 'Sessão em andamento'}
        </p>
        <span className="h-11 w-11" aria-hidden="true" />
      </header>

      {finishing ? (
        <SessionLogForm
          defaultMinutes={elapsedMinutes(active, now)}
          onSave={saveSession}
          onBack={() => setFinishing(false)}
          onDiscard={() => void discard()}
        />
      ) : (
        <>
          <div
            className="mx-auto mt-6 grid aspect-square w-full max-w-[280px] place-items-center rounded-[28px] shadow-2xl"
            style={{ background: coverGradient(color) }}
          >
            <Icon size={96} strokeWidth={1.5} className="text-black/35" aria-hidden="true" />
          </div>
          <div className="mt-6">
            <h1 className="text-xl font-bold">{itemTitle(active.item, subject)}</h1>
            <p className="text-muted">{itemSubtitle(active.item, subject)}</p>
          </div>
          <p role="timer" aria-label="Tempo de estudo" className="mt-6 text-center text-6xl font-bold tabular-nums">
            {formatClock(elapsed)}
          </p>
          {active.item.minutes > 0 && (
            <div className="mt-4">
              <ProgressBar value={elapsed / (active.item.minutes * 60_000)} label="Progresso da sessão planejada" color={color} />
              <p className="mt-2 text-right text-xs tabular-nums text-muted">
                {Math.floor(elapsed / 60_000)} de {active.item.minutes} min
              </p>
            </div>
          )}
          <div className="mt-auto flex flex-col items-center gap-4 pt-8">
            <button
              type="button"
              onClick={() => void (running ? pauseSession() : resumeSession())}
              aria-label={running ? 'Pausar' : 'Continuar'}
              className="grid h-[76px] w-[76px] place-items-center rounded-full bg-text text-bg shadow-xl"
            >
              {running ? <Pause size={32} fill="currentColor" /> : <Play size={32} fill="currentColor" className="translate-x-0.5" />}
            </button>
            <button
              type="button"
              onClick={() => void finish()}
              className="flex min-h-[44px] items-center gap-2 rounded-full border border-border bg-surface/80 px-5 text-sm font-semibold"
            >
              <Square size={16} aria-hidden="true" /> Finalizar sessão
            </button>
          </div>
        </>
      )}
    </motion.div>
  );
}
