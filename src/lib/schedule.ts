import { isTheme } from './themes';

export interface ThemeSchedule {
  on: boolean;
  night: string;
  dayFrom: number;
  nightFrom: number;
}

export const DEFAULT_SCHEDULE: ThemeSchedule = {
  on: false,
  night: 'dark',
  dayFrom: 7 * 60,
  nightFrom: 19 * 60,
};

const DAY_MINUTES = 24 * 60;

function minute(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isInteger(value) && value >= 0 && value < DAY_MINUTES
    ? value
    : fallback;
}

export function cleanSchedule(saved: unknown): ThemeSchedule {
  const raw = (saved ?? {}) as Partial<Record<keyof ThemeSchedule, unknown>>;
  return {
    on: raw.on === true,
    night: isTheme(raw.night) && raw.night !== 'system' ? raw.night : DEFAULT_SCHEDULE.night,
    dayFrom: minute(raw.dayFrom, DEFAULT_SCHEDULE.dayFrom),
    nightFrom: minute(raw.nightFrom, DEFAULT_SCHEDULE.nightFrom),
  };
}

export function minutesOfDay(date: Date): number {
  return date.getHours() * 60 + date.getMinutes();
}

export function isNight(schedule: ThemeSchedule, minutes: number): boolean {
  const { dayFrom, nightFrom } = schedule;
  if (dayFrom === nightFrom) return false;
  if (dayFrom < nightFrom) return minutes < dayFrom || minutes >= nightFrom;
  return minutes >= nightFrom && minutes < dayFrom;
}

export function msUntilSwitch(schedule: ThemeSchedule, date: Date): number {
  const minutes = minutesOfDay(date);
  const sinceMinute = date.getSeconds() * 1000 + date.getMilliseconds();
  const waits = [schedule.dayFrom, schedule.nightFrom].map((at) => {
    const diff = (at - minutes + DAY_MINUTES) % DAY_MINUTES;
    return (diff === 0 ? DAY_MINUTES : diff) * 60_000 - sinceMinute;
  });
  return Math.max(1000, Math.min(...waits));
}

export function timeValue(minutes: number): string {
  const h = String(Math.floor(minutes / 60)).padStart(2, '0');
  const m = String(minutes % 60).padStart(2, '0');
  return `${h}:${m}`;
}

export function parseTime(value: string): number | null {
  const match = /^(\d{1,2}):(\d{2})/.exec(value);
  if (!match) return null;
  const h = Number(match[1]);
  const m = Number(match[2]);
  return h < 24 && m < 60 ? h * 60 + m : null;
}

export type AfterSend = 'conversation' | 'stay' | 'sent';

export function isAfterSend(value: unknown): value is AfterSend {
  return value === 'conversation' || value === 'stay' || value === 'sent';
}
