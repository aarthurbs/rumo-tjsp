import { Check, ChevronDown, ChevronUp, Pencil, X, type LucideIcon } from 'lucide-react';

interface Props {
  onCorrect: () => void;
  onWrong: () => void;
  onEdit: () => void;
  /** Omitted when there is no card in that direction. */
  onPrev?: () => void;
  onNext?: () => void;
}

/** Right-side action column of the review feed; the arrows mirror the swipe gestures. */
export function ReviewActions({ onCorrect, onWrong, onEdit, onPrev, onNext }: Props) {
  return (
    <div className="absolute bottom-6 right-2 z-10 flex flex-col items-center gap-3">
      <Action label="Acertei" icon={Check} tone="bg-success text-bg" onClick={onCorrect} />
      <Action label="Errei" icon={X} tone="bg-danger text-bg" onClick={onWrong} />
      <Action label="Editar" icon={Pencil} tone="border border-border bg-surface-2 text-text" onClick={onEdit} />
      <div className="mt-1 flex flex-col gap-2">
        <Nav label="Erro anterior" icon={ChevronUp} onClick={onPrev} />
        <Nav label="Próximo erro" icon={ChevronDown} onClick={onNext} />
      </div>
    </div>
  );
}

function Action(props: { label: string; icon: LucideIcon; tone: string; onClick: () => void }) {
  const Icon = props.icon;
  return (
    <button type="button" onClick={props.onClick} className="flex w-16 flex-col items-center gap-1 text-[11px] font-semibold">
      <span className={`grid h-12 w-12 place-items-center rounded-full shadow-lg ${props.tone}`}>
        <Icon size={22} strokeWidth={2.5} aria-hidden="true" />
      </span>
      {props.label}
    </button>
  );
}

function Nav(props: { label: string; icon: LucideIcon; onClick?: () => void }) {
  const Icon = props.icon;
  return (
    <button
      type="button"
      onClick={props.onClick}
      disabled={!props.onClick}
      aria-label={props.label}
      className="grid h-11 w-11 place-items-center rounded-full border border-border bg-surface/80 disabled:opacity-40"
    >
      <Icon size={20} aria-hidden="true" />
    </button>
  );
}
