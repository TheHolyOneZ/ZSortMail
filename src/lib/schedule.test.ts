import { describe, expect, it } from 'vitest';
import {
  cleanSchedule,
  DEFAULT_SCHEDULE,
  isAfterSend,
  isNight,
  minutesOfDay,
  msUntilSwitch,
  parseTime,
  timeValue,
} from './schedule';

const at = (h: number, m = 0, s = 0) => new Date(2026, 11, 4, h, m, s, 0);

describe('theme schedule', () => {
  const day = { ...DEFAULT_SCHEDULE, on: true };

  it('is night before the day starts and after the night starts', () => {
    expect(isNight(day, 6 * 60 + 59)).toBe(true);
    expect(isNight(day, 7 * 60)).toBe(false);
    expect(isNight(day, 12 * 60)).toBe(false);
    expect(isNight(day, 18 * 60 + 59)).toBe(false);
    expect(isNight(day, 19 * 60)).toBe(true);
    expect(isNight(day, 23 * 60 + 59)).toBe(true);
    expect(isNight(day, 0)).toBe(true);
  });

  it('works when the night starts after midnight', () => {
    const late = { ...day, dayFrom: 18 * 60, nightFrom: 2 * 60 };
    expect(isNight(late, 1 * 60)).toBe(false);
    expect(isNight(late, 2 * 60)).toBe(true);
    expect(isNight(late, 17 * 60 + 59)).toBe(true);
    expect(isNight(late, 18 * 60)).toBe(false);
    expect(isNight(late, 23 * 60)).toBe(false);
  });

  it('is never night when both times are the same', () => {
    expect(isNight({ ...day, dayFrom: 600, nightFrom: 600 }, 0)).toBe(false);
  });

  it('waits until the next change, to the second', () => {
    expect(msUntilSwitch(day, at(10))).toBe(9 * 3_600_000);
    expect(msUntilSwitch(day, at(18, 59, 30))).toBe(30_000);
    expect(msUntilSwitch(day, at(19))).toBe(12 * 3_600_000);
    expect(msUntilSwitch(day, at(23, 30))).toBe(7.5 * 3_600_000);
    expect(msUntilSwitch(day, at(6, 59, 59))).toBe(1000);
  });

  it('reads and writes clock times', () => {
    expect(timeValue(7 * 60)).toBe('07:00');
    expect(timeValue(19 * 60 + 5)).toBe('19:05');
    expect(parseTime('07:00')).toBe(420);
    expect(parseTime('23:59')).toBe(1439);
    expect(parseTime('24:00')).toBeNull();
    expect(parseTime('')).toBeNull();
    expect(minutesOfDay(at(8, 15))).toBe(495);
  });

  it('repairs a saved schedule from another version', () => {
    expect(cleanSchedule(undefined)).toEqual(DEFAULT_SCHEDULE);
    expect(cleanSchedule('nonsense')).toEqual(DEFAULT_SCHEDULE);
    expect(cleanSchedule({ on: true, night: 'sepia', dayFrom: 360, nightFrom: 1200 })).toEqual({
      on: true,
      night: 'sepia',
      dayFrom: 360,
      nightFrom: 1200,
    });
    expect(cleanSchedule({ on: 'yes', night: 'nope', dayFrom: -5, nightFrom: 2000 })).toEqual(
      DEFAULT_SCHEDULE,
    );
    expect(cleanSchedule({ night: 'system' }).night).toBe('dark');
    expect(cleanSchedule({ night: 'custom:abc' }).night).toBe('custom:abc');
  });

  it('knows the choices for what happens after sending', () => {
    expect(isAfterSend('conversation')).toBe(true);
    expect(isAfterSend('stay')).toBe(true);
    expect(isAfterSend('sent')).toBe(true);
    expect(isAfterSend('inbox')).toBe(false);
    expect(isAfterSend(undefined)).toBe(false);
  });
});
