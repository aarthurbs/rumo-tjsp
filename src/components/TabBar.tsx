import { NavLink } from 'react-router-dom';
import { BarChart3, BookOpen, CalendarCheck, Layers, ListChecks, type LucideIcon } from 'lucide-react';

const tabs: { to: string; label: string; icon: LucideIcon }[] = [
  { to: '/', label: 'Hoje', icon: CalendarCheck },
  { to: '/estudar', label: 'Estudar', icon: BookOpen },
  { to: '/revisao', label: 'Revisão', icon: Layers },
  { to: '/progresso', label: 'Progresso', icon: BarChart3 },
  { to: '/edital', label: 'Edital', icon: ListChecks },
];

export function TabBar() {
  return (
    <nav
      aria-label="Navegação principal"
      className="fixed inset-x-0 bottom-0 z-20 border-t border-border bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur"
    >
      <ul className="mx-auto grid max-w-[430px] grid-cols-5">
        {tabs.map(({ to, label, icon: Icon }) => (
          <li key={to}>
            <NavLink
              to={to}
              end={to === '/'}
              className={({ isActive }) =>
                `flex min-h-[56px] flex-col items-center justify-center gap-1 text-[11px] transition-colors ${
                  isActive ? 'font-semibold text-text' : 'font-medium text-muted hover:text-text'
                }`
              }
            >
              {({ isActive }) => (
                <>
                  {/* Only the icon takes the accent: primary text this small is below AA contrast on the bar. */}
                  <Icon size={22} className={isActive ? 'text-primary' : undefined} aria-hidden="true" />
                  {label}
                </>
              )}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
