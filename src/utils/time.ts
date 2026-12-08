export const EVENT_REPORTING_MS = Date.parse('2027-02-05T09:00:00+05:30');
export const EVENT_START_MS = Date.parse('2027-02-05T10:00:00+05:30');
export const EVENT_END_MS = Date.parse('2027-02-06T10:00:00+05:30');
export const REGISTRATION_CLOSE_MS = Date.parse('2027-02-01T19:30:00+05:30');

export type EventPhase = 'COUNTDOWN' | 'LIVE' | 'ENDED';

export interface CountdownState {
  phase: EventPhase;
  days: string;
  hours: string;
  minutes: string;
  seconds: string;
}

function pad2(n: number): string {
  return String(Math.max(0, Math.floor(n))).padStart(2, '0');
}

export function getCountdownState(nowMs = Date.now()): CountdownState {
  if (nowMs >= EVENT_END_MS) {
    return {
      phase: 'ENDED',
      days: '00',
      hours: '00',
      minutes: '00',
      seconds: '00',
    };
  }

  if (nowMs >= EVENT_START_MS) {
    const diff = EVENT_END_MS - nowMs;
    const totalSeconds = Math.floor(diff / 1000);
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    const seconds = totalSeconds % 60;
    return {
      phase: 'LIVE',
      days: '00',
      hours: pad2(hours),
      minutes: pad2(minutes),
      seconds: pad2(seconds),
    };
  }

  const diff = EVENT_START_MS - nowMs;
  const totalSeconds = Math.floor(diff / 1000);
  const days = Math.floor(totalSeconds / 86400);
  const hours = Math.floor((totalSeconds % 86400) / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return {
    phase: 'COUNTDOWN',
    days: pad2(days),
    hours: pad2(hours),
    minutes: pad2(minutes),
    seconds: pad2(seconds),
  };
}

export function isRegistrationClosedClient(nowMs = Date.now()): boolean {
  return nowMs > REGISTRATION_CLOSE_MS;
}

export function getCurrentISTMinutesSinceEventReporting(nowMs = Date.now()): number | null {
  if (nowMs < EVENT_REPORTING_MS || nowMs > EVENT_END_MS) return null;
  return Math.floor((nowMs - EVENT_REPORTING_MS) / 60000);
}
