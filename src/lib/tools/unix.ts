export type TimeUnit = 'auto' | 's' | 'ms';

const MS_THRESHOLD = 1e11;

export function detectUnit(value: number): 's' | 'ms' {
  return Math.abs(value) >= MS_THRESHOLD ? 'ms' : 's';
}

export function toEpochMs(raw: string, unit: TimeUnit): { ok: true; ms: number } | { ok: false; error: string } {
  const trimmed = raw.trim();
  if (!trimmed) return { ok: false, error: 'Enter a timestamp.' };
  if (!/^[+-]?\d+(\.\d+)?$/.test(trimmed)) return { ok: false, error: 'Use a plain number of seconds or milliseconds.' };
  const value = Number(trimmed);
  if (!Number.isFinite(value)) return { ok: false, error: 'That number is out of range.' };
  const resolved = unit === 'auto' ? detectUnit(value) : unit;
  const ms = resolved === 'ms' ? value : value * 1000;
  if (Math.abs(ms) > 8.64e15) return { ok: false, error: 'That instant is outside the range JavaScript can format.' };
  return { ok: true, ms };
}

export interface InstantParts {
  ms: number;
  seconds: number;
  isoUtc: string;
  local: string;
  relative: string;
}

export function describeInstant(ms: number, now = Date.now()): InstantParts {
  const date = new Date(ms);
  return {
    ms,
    seconds: Math.trunc(ms / 1000),
    isoUtc: date.toISOString(),
    local: new Intl.DateTimeFormat(undefined, {
      dateStyle: 'full',
      timeStyle: 'long',
    }).format(date),
    relative: relativePhrase(ms, now),
  };
}

export function relativePhrase(ms: number, now = Date.now()): string {
  const delta = ms - now;
  const abs = Math.abs(delta);
  const units: [string, number][] = [
    ['year', 365.25 * 864e5],
    ['month', 30.44 * 864e5],
    ['day', 864e5],
    ['hour', 36e5],
    ['minute', 6e4],
    ['second', 1000],
  ];
  for (const [name, size] of units) {
    if (abs >= size || name === 'second') {
      const count = Math.round(abs / size);
      const label = count === 1 ? name : `${name}s`;
      if (count === 0) return 'just now';
      return delta >= 0 ? `in ${count} ${label}` : `${count} ${label} ago`;
    }
  }
  return 'just now';
}

export interface DateParts {
  year: number;
  month: number;
  day: number;
  hour: number;
  minute: number;
  second: number;
}

export function partsToEpochMs(parts: DateParts, asUtc: boolean): number {
  if (asUtc) {
    return Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second);
  }
  return new Date(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second).getTime();
}
