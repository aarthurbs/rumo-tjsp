import { Play } from 'lucide-react';
import { Link } from 'react-router-dom';
import { coverGradient, subjectIcon } from './display';
import { formatMinutes } from '../lib/format';
import type { Subject } from '../lib/types';

interface Props {
  subject: Subject;
  minutes: number;
  accuracy: number | null;
  onPlay: () => void;
}

/** A subject shown as a "playlist": gradient cover, hours studied and accuracy. */
export function SubjectCard({ subject, minutes, accuracy, onPlay }: Props) {
  const Icon = subjectIcon(subject.id);
  const stats =
    minutes > 0
      ? `${formatMinutes(minutes)} · ${accuracy === null ? 'sem questões' : `${accuracy}% de acerto`}`
      : 'Nenhuma sessão ainda';

  return (
    <article className="relative">
      <div className="relative aspect-square overflow-hidden rounded-card" style={{ background: coverGradient(subject.color) }}>
        <Icon size={88} strokeWidth={1.5} className="absolute -right-3 -top-2 text-black/25" aria-hidden="true" />
        <button
          type="button"
          onClick={onPlay}
          aria-label={`Iniciar sessão de ${subject.name}`}
          className="absolute bottom-2 right-2 z-10 grid h-11 w-11 place-items-center rounded-full bg-text text-bg shadow-lg"
        >
          <Play size={18} fill="currentColor" aria-hidden="true" />
        </button>
      </div>
      <h2 className="mt-2 line-clamp-2 text-sm font-semibold leading-snug">
        {/* Stretched link: the whole card opens the subject page; the play button sits above it. */}
        <Link to={`/estudar/${subject.id}`} className="after:absolute after:inset-0">
          {subject.name}
        </Link>
      </h2>
      <p className="mt-0.5 text-xs text-muted">{stats}</p>
    </article>
  );
}
