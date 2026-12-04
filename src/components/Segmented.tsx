import type { LucideIcon } from 'lucide-react';

interface Props<T extends string> {
  label: string;
  options: readonly { value: T; label: string; icon?: LucideIcon }[];
  value: T;
  onChange: (value: T) => void;
}

/** A row of mutually exclusive pill buttons (theme, phase). */
export function Segmented<T extends string>({ label, options, value, onChange }: Props<T>) {
  return (
    <div role="group" aria-label={label} className="flex gap-1 rounded-full bg-surface-2 p-1">
      {options.map((o) => {
        const Icon = o.icon;
        const on = o.value === value;
        return (
          <button
            key={o.value}
            type="button"
            aria-pressed={on}
            onClick={() => onChange(o.value)}
            className={`flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-full text-sm font-semibold ${
              on ? 'bg-text text-bg' : 'text-muted'
            }`}
          >
            {Icon && <Icon size={16} aria-hidden="true" />}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}
