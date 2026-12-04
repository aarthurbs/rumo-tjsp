import { Check, CheckCheck, Clock } from 'lucide-react';
import { reviewMark } from '../../lib/leitner';
import type { ErrorEntry } from '../../lib/types';

const MARK = {
  none: { icon: Clock, label: 'Ainda não revisado', tone: 'text-muted' },
  once: { icon: Check, label: 'Revisado 1 vez', tone: 'text-muted' },
  many: { icon: CheckCheck, label: 'Revisado 2 vezes ou mais', tone: 'text-muted' },
  mastered: { icon: CheckCheck, label: 'Dominado', tone: 'text-success' },
} as const;

/** One notebook entry as a chat bubble; tapping opens it for editing. */
export function ErrorBubble({ entry, onOpen }: { entry: ErrorEntry; onOpen: () => void }) {
  const mark = MARK[reviewMark(entry)];
  const Icon = mark.icon;
  return (
    <button
      type="button"
      onClick={onOpen}
      className="block w-full rounded-2xl rounded-br-md bg-primary/20 px-3.5 py-2.5 text-left ring-1 ring-inset ring-primary/30"
    >
      {entry.topic && (
        <span className="block text-[11px] font-semibold uppercase tracking-wide text-muted">{entry.topic}</span>
      )}
      <span className="block font-semibold leading-snug">{entry.wrong}</span>
      <span className="mt-1.5 block text-sm">
        <span className="text-muted">Por quê: </span>
        {entry.why}
      </span>
      <span className="mt-1 block text-sm">
        <span className="text-muted">Regra: </span>
        {entry.rule}
      </span>
      {entry.source && <span className="mt-1 block text-xs text-muted">Fonte: {entry.source}</span>}
      <span className={`mt-1 flex justify-end ${mark.tone}`}>
        <Icon size={15} aria-hidden="true" />
        <span className="sr-only">{mark.label}. Toque para editar.</span>
      </span>
    </button>
  );
}
