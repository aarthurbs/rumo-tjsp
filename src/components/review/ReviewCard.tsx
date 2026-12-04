import { Eye } from 'lucide-react';
import { colorFor } from '../display';
import type { ErrorEntry, Subject } from '../../lib/types';

interface Props {
  entry: ErrorEntry;
  subject?: Subject;
  revealed: boolean;
  onToggle: () => void;
}

/** Full-height review card: the front shows what went wrong; tapping reveals the rule. */
export function ReviewCard({ entry, subject, revealed, onToggle }: Props) {
  const color = colorFor(subject);
  return (
    <button
      type="button"
      onClick={onToggle}
      aria-expanded={revealed}
      className="flex h-full w-full flex-col overflow-y-auto rounded-[24px] border border-border p-5 pr-[84px] text-left"
      style={{
        background: `linear-gradient(165deg, color-mix(in srgb, ${color} 40%, rgb(var(--c-surface))) 0%, rgb(var(--c-surface)) 55%)`,
      }}
    >
      <span className="mt-auto flex items-center gap-2 text-sm font-semibold">
        <span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: color }} aria-hidden="true" />
        {subject?.name ?? 'Matéria'}
      </span>
      {/* Full text color: with the rule shown, these labels can reach the tinted top, where muted gray fails AA. */}
      {entry.topic && <span className="mt-1 text-xs">{entry.topic}</span>}
      <span className="mt-5 text-xs font-semibold uppercase tracking-wider">O que errei</span>
      <span className="mt-1 text-2xl font-bold leading-snug">{entry.wrong}</span>
      {revealed ? (
        <span className="mt-5 block rounded-card border border-border bg-bg/70 p-4">
          <span className="block text-xs font-semibold uppercase tracking-wider text-success">Regra correta</span>
          <span className="mt-1 block text-lg font-semibold leading-snug">{entry.rule}</span>
          <span className="mt-3 block text-xs font-semibold uppercase tracking-wider text-muted">Por que errei</span>
          <span className="mt-1 block text-sm">{entry.why}</span>
        </span>
      ) : (
        <span className="mt-5 flex items-center gap-2 text-sm text-muted">
          <Eye size={16} aria-hidden="true" /> Toque para ver a regra correta
        </span>
      )}
      {entry.source && <span className="mt-4 text-xs text-muted">Fonte: {entry.source}</span>}
    </button>
  );
}
