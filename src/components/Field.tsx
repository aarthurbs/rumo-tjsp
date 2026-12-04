import type { InputHTMLAttributes } from 'react';

/** Shared look of text inputs, selects and textareas in the forms. */
export const INPUT = 'mt-1 min-h-[44px] w-full rounded-xl border border-border bg-surface-2 px-3 py-2 text-base';

type Props = { id: string; label: string; hint?: string } & Omit<InputHTMLAttributes<HTMLInputElement>, 'id' | 'className'>;

/** Labeled input with an optional hint, used by the full-screen forms. */
export function Field({ id, label, hint, ...input }: Props) {
  return (
    <div>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <input
        id={id}
        {...input}
        aria-describedby={hint ? `${id}-hint` : undefined}
        className={`${INPUT} tabular-nums`}
      />
      {hint && (
        <p id={`${id}-hint`} className="mt-1 text-xs text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}
