import { Pause, Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import { colorFor, coverGradient, iconFor, itemTitle } from './display';
import { pauseSession, resumeSession } from '../db/store';
import { useNow } from '../hooks/useNow';
import { formatClock } from '../lib/format';
import { elapsedMs } from '../lib/timer';
import type { ActiveSession, Subject } from '../lib/types';

/** Persistent bar above the tab bar while a session runs. */
export function MiniPlayer({ active, subject }: { active: ActiveSession; subject?: Subject }) {
  const running = active.runningSince !== null;
  const now = useNow(running);
  const Icon = iconFor(active.item);
  const title = itemTitle(active.item, subject);
  const clock = formatClock(elapsedMs(active, now));

  return (
    <div className="fixed inset-x-0 bottom-[calc(57px+env(safe-area-inset-bottom))] z-20 px-3 pb-2">
      <div className="mx-auto flex max-w-[406px] items-center gap-2 rounded-card border border-border bg-surface-2 p-2 shadow-lg">
        <Link
          to="/sessao"
          aria-label={`Abrir sessão em andamento: ${title}`}
          className="flex min-h-[44px] min-w-0 flex-1 items-center gap-3 rounded-xl"
        >
          <span
            className="grid h-11 w-11 shrink-0 place-items-center rounded-xl"
            style={{ background: coverGradient(colorFor(subject)) }}
          >
            <Icon size={20} className="text-black/40" aria-hidden="true" />
          </span>
          <span className="min-w-0">
            <span className="block truncate text-sm font-semibold">{title}</span>
            <span className="block text-xs tabular-nums text-muted">{running ? clock : `Pausada · ${clock}`}</span>
          </span>
        </Link>
        <button
          type="button"
          onClick={() => void (running ? pauseSession() : resumeSession())}
          aria-label={running ? 'Pausar sessão' : 'Continuar sessão'}
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-text text-bg"
        >
          {running ? <Pause size={18} fill="currentColor" /> : <Play size={18} fill="currentColor" />}
        </button>
      </div>
    </div>
  );
}
