import { describe, expect, it } from 'vitest';
import { addDaysTo, daysBetween, isoWeekday, parseDay, toDay, weekDays, weekStart, weeksBetween } from './dates';

describe('dates', () => {
  it('round-trips a day through Date', () => {
    expect(toDay(parseDay('2026-12-01'))).toBe('2026-12-01');
  });
  it('adds days across month and year boundaries', () => {
    expect(addDaysTo('2026-12-31', 1)).toBe('2027-01-01');
    expect(addDaysTo('2027-03-01', -1)).toBe('2027-02-28');
  });
  it('returns the ISO weekday', () => {
    expect(isoWeekday('2026-11-30')).toBe(1);
    expect(isoWeekday('2027-03-14')).toBe(7);
  });
  it('counts calendar days (countdown to the exam)', () => {
    expect(daysBetween('2026-11-30', '2027-03-14')).toBe(104);
    expect(daysBetween('2027-03-14', '2027-03-14')).toBe(0);
  });
  it('counts Monday-based calendar weeks', () => {
    expect(weeksBetween('2026-12-01', '2026-12-06')).toBe(0);
    expect(weeksBetween('2026-12-01', '2026-12-07')).toBe(1);
  });
  it('finds the Monday of the week and its 7 days', () => {
    expect(weekStart('2026-12-03')).toBe('2026-11-30');
    expect(weekStart('2026-12-06')).toBe('2026-11-30');
    const days = weekDays('2026-11-30');
    expect(days).toHaveLength(7);
    expect(days[6]).toBe('2026-12-06');
  });
});
