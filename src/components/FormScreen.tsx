import { ChevronLeft } from 'lucide-react';
import type { ReactNode } from 'react';

/** Full-screen layout for the log forms: back button, title and content. */
export function FormScreen({ title, onBack, children }: { title: string; onBack: () => void; children: ReactNode }) {
  return (
    <div className="mx-auto flex min-h-dvh max-w-[430px] flex-col px-4 pb-[calc(1.5rem+env(safe-area-inset-bottom))] pt-3">
      <header className="flex items-center gap-1">
        <button
          type="button"
          onClick={onBack}
          aria-label="Voltar"
          className="-ml-3 grid h-11 w-11 place-items-center rounded-full"
        >
          <ChevronLeft size={26} aria-hidden="true" />
        </button>
        <h1 className="text-xl font-bold">{title}</h1>
      </header>
      {children}
    </div>
  );
}
