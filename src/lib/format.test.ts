import { describe, expect, it } from 'vitest';
import { formatClock, formatCount, formatDayLabel, formatDayShort, formatDecimal, formatMinutes } from './format';

describe('formatCount', () => {
  it('picks the singular only for one', () => {
    expect(formatCount(1, 'tópico', 'tópicos')).toBe('1 tópico');
    expect(formatCount(0, 'tópico', 'tópicos')).toBe('0 tópicos');
    expect(formatCount(1200, 'sessão', 'sessões')).toBe('1.200 sessões');
  });
});

describe('formatMinutes', () => {
  it.each([
    [0, '0 min'],
    [45, '45 min'],
    [60, '1h'],
    [90, '1h30'],
    [185, '3h05'],
  ])('%i -> %s', (minutes, text) => {
    expect(formatMinutes(minutes)).toBe(text);
  });
});

describe('formatClock', () => {
  it('shows mm:ss, and h:mm:ss from one hour on', () => {
    expect(formatClock(0)).toBe('00:00');
    expect(formatClock(309_000)).toBe('05:09');
    expect(formatClock(3_909_000)).toBe('1:05:09');
  });
});

describe('formatDayLabel', () => {
  it('uses relative words near today and the full date otherwise', () => {
    expect(formatDayLabel('2026-12-07', '2026-12-07')).toBe('Hoje');
    expect(formatDayLabel('2026-12-06', '2026-12-07')).toBe('Ontem');
    expect(formatDayLabel('2026-12-08', '2026-12-07')).toBe('Amanhã');
    expect(formatDayLabel('2026-12-03', '2026-12-07')).toBe('3 de dezembro');
    expect(formatDayLabel('2026-12-03', '2027-01-10')).toBe('3 de dezembro de 2026');
  });
});

describe('formatDayShort', () => {
  it('uses relative words or dd/MM', () => {
    expect(formatDayShort('2026-12-07', '2026-12-07')).toBe('Hoje');
    expect(formatDayShort('2026-12-03', '2026-12-07')).toBe('03/12');
  });
});

describe('formatDecimal', () => {
  it('uses a decimal comma and fixed digits', () => {
    expect(formatDecimal(6.857)).toBe('6,86');
    expect(formatDecimal(10)).toBe('10,00');
  });
});
