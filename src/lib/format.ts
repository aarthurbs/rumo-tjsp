import { format } from 'date-fns';
import { ptBR } from 'date-fns/locale';
import { daysBetween, parseDay } from './dates';
import type { Day } from './types';

const pad = (n: number): string => String(n).padStart(2, '0');

/** 45 → "45 min", 60 → "1h", 90 → "1h30", 185 → "3h05". */
export function formatMinutes(total: number): string {
  const m = Math.round(total);
  if (m < 60) return `${m} min`;
  const rest = m % 60;
  return rest === 0 ? `${Math.floor(m / 60)}h` : `${Math.floor(m / 60)}h${pad(rest)}`;
}

/** Timer display: "05:09", or "1:05:09" from one hour on. */
export function formatClock(ms: number): string {
  const total = Math.floor(ms / 1000);
  const h = Math.floor(total / 3600);
  const mmss = `${pad(Math.floor((total % 3600) / 60))}:${pad(total % 60)}`;
  return h > 0 ? `${h}:${mmss}` : mmss;
}

const RELATIVE_DAY: Record<number, string> = { [-1]: 'Amanhã', 0: 'Hoje', 1: 'Ontem' };

/** Chat date separator: "Hoje", "Ontem", "Amanhã" or "3 de dezembro" (with the year when it differs). */
export function formatDayLabel(day: Day, today: Day): string {
  const pattern = day.slice(0, 4) === today.slice(0, 4) ? "d 'de' MMMM" : "d 'de' MMMM 'de' yyyy";
  return RELATIVE_DAY[daysBetween(day, today)] ?? format(parseDay(day), pattern, { locale: ptBR });
}

/** Compact list date: "Hoje", "Ontem" or "03/12". */
export function formatDayShort(day: Day, today: Day): string {
  return RELATIVE_DAY[daysBetween(day, today)] ?? format(parseDay(day), 'dd/MM');
}

/** Count with the right noun form: (1, 'tópico', 'tópicos') → "1 tópico", 2 → "2 tópicos". */
export const formatCount = (n: number, one: string, many: string): string =>
  `${n.toLocaleString('pt-BR')} ${n === 1 ? one : many}`;

/** pt-BR decimal with fixed digits: 6.857 → "6,86". */
export const formatDecimal = (n: number, digits = 2): string =>
  n.toLocaleString('pt-BR', { minimumFractionDigits: digits, maximumFractionDigits: digits });
