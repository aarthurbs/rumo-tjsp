import {
  addDays,
  differenceInCalendarDays,
  differenceInCalendarWeeks,
  format,
  getISODay,
  parseISO,
  startOfISOWeek,
} from 'date-fns';
import type { Day, IsoWeekday } from './types';

export const toDay = (date: Date): Day => format(date, 'yyyy-MM-dd');
export const parseDay = (day: Day): Date => parseISO(day);
export const addDaysTo = (day: Day, n: number): Day => toDay(addDays(parseDay(day), n));
export const isoWeekday = (day: Day): IsoWeekday => getISODay(parseDay(day)) as IsoWeekday;
export const daysBetween = (from: Day, to: Day): number =>
  differenceInCalendarDays(parseDay(to), parseDay(from));
/** Calendar weeks (Monday-based) from `from` to `to`. */
export const weeksBetween = (from: Day, to: Day): number =>
  differenceInCalendarWeeks(parseDay(to), parseDay(from), { weekStartsOn: 1 });
/** Monday of the week containing `day`. */
export const weekStart = (day: Day): Day => toDay(startOfISOWeek(parseDay(day)));
export const weekDays = (start: Day): Day[] => Array.from({ length: 7 }, (_, i) => addDaysTo(start, i));
