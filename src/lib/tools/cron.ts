export interface CronField {
  label: string;
  raw: string;
  values: number[];
  min: number;
  max: number;
  isWildcard: boolean;
}

export interface CronSchedule {
  expression: string;
  normalized: string;
  summary: string;
  fields: {
    minute: CronField;
    hour: CronField;
    dayOfMonth: CronField;
    month: CronField;
    dayOfWeek: CronField;
  };
}

export type CronParseResult = { ok: true; schedule: CronSchedule } | { ok: false; error: string };

const MACROS: Record<string, string> = {
  '@yearly': '0 0 1 1 *',
  '@annually': '0 0 1 1 *',
  '@monthly': '0 0 1 * *',
  '@weekly': '0 0 * * 0',
  '@daily': '0 0 * * *',
  '@midnight': '0 0 * * *',
  '@hourly': '0 * * * *',
};

const MONTH_NAMES = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'];
const MONTH_LABELS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const DOW_NAMES = ['SUN', 'MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT'];
const DOW_LABELS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export const CRON_PRESETS = [
  { label: 'Every 5 minutes', expression: '*/5 * * * *' },
  { label: 'Hourly', expression: '0 * * * *' },
  { label: 'Daily at midnight', expression: '0 0 * * *' },
  { label: 'Weekdays 9:00 AM', expression: '0 9 * * 1-5' },
  { label: 'Sundays at 02:30', expression: '30 2 * * 0' },
  { label: '1st of every month', expression: '0 0 1 * *' },
] as const;

function parseTokenValue(token: string, min: number, max: number, names?: string[], allowSevenAsZero = false): number | null {
  const upper = token.toUpperCase();
  if (names) {
    const idx = names.indexOf(upper);
    if (idx !== -1) return min + idx;
  }
  if (!/^\d+$/.test(token)) return null;
  const num = Number(token);
  if (allowSevenAsZero && num === 7) return 0;
  if (num < min || num > max) return null;
  return num;
}

function parseField(
  raw: string,
  label: string,
  min: number,
  max: number,
  names?: string[],
  allowSevenAsZero = false,
): { ok: true; field: CronField } | { ok: false; error: string } {
  const set = new Set<number>();
  const parts = raw.split(',');

  for (const part of parts) {
    if (!part) return { ok: false, error: `${label}: empty list item in "${raw}".` };
    const slashParts = part.split('/');
    if (slashParts.length > 2) return { ok: false, error: `${label}: too many "/" in "${part}".` };

    const [rangePart, stepPart] = slashParts;
    let step = 1;
    if (stepPart !== undefined) {
      if (!/^\d+$/.test(stepPart) || Number(stepPart) <= 0) {
        return { ok: false, error: `${label}: step must be a positive integer in "${part}".` };
      }
      step = Number(stepPart);
    }

    let start = min;
    let end = max;

    if (rangePart === '*') {
      start = min;
      end = max;
    } else if (rangePart.includes('-')) {
      const bounds = rangePart.split('-');
      if (bounds.length !== 2) return { ok: false, error: `${label}: invalid range "${rangePart}".` };
      const a = parseTokenValue(bounds[0], min, max, names, allowSevenAsZero);
      const b = parseTokenValue(bounds[1], min, max, names, allowSevenAsZero);
      if (a === null || b === null) return { ok: false, error: `${label}: out-of-range value in "${rangePart}".` };
      if (a > b) return { ok: false, error: `${label}: range start exceeds end in "${rangePart}".` };
      start = a;
      end = b;
    } else {
      const single = parseTokenValue(rangePart, min, max, names, allowSevenAsZero);
      if (single === null) return { ok: false, error: `${label}: invalid value "${rangePart}" (expected ${min}–${max}).` };
      start = single;
      end = stepPart !== undefined ? max : single;
    }

    for (let v = start; v <= end; v += step) {
      set.add(allowSevenAsZero && v === 7 ? 0 : v);
    }
  }

  const values = [...set].sort((a, b) => a - b);
  return {
    ok: true,
    field: {
      label,
      raw,
      values,
      min,
      max,
      isWildcard: raw === '*',
    },
  };
}

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function formatList(items: string[]): string {
  if (items.length <= 1) return items[0] ?? '';
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(', ')}, and ${items[items.length - 1]}`;
}

function describeSchedule(fields: CronSchedule['fields']): string {
  const { minute, hour, dayOfMonth, month, dayOfWeek } = fields;
  const parts: string[] = [];

  if (minute.isWildcard && hour.isWildcard) {
    parts.push('Every minute');
  } else if (minute.raw.startsWith('*/') && hour.isWildcard) {
    const step = Number(minute.raw.slice(2));
    parts.push(step === 1 ? 'Every minute' : `Every ${step} minutes`);
  } else if (minute.values.length === 1 && hour.isWildcard) {
    parts.push(minute.values[0] === 0 ? 'Every hour on the hour' : `At minute ${minute.values[0]} past every hour`);
  } else if (minute.values.length === 1 && hour.raw.startsWith('*/')) {
    const step = Number(hour.raw.slice(2));
    parts.push(`Every ${step} hours at minute ${pad2(minute.values[0])}`);
  } else if (minute.values.length === 1 && hour.values.length === 1) {
    parts.push(`At ${pad2(hour.values[0])}:${pad2(minute.values[0])}`);
  } else {
    const minText = minute.isWildcard ? 'every minute' : `minute ${formatList(minute.values.map(String))}`;
    const hourText = hour.isWildcard ? 'every hour' : `hour ${formatList(hour.values.map(pad2))}`;
    parts.push(`At ${minText} of ${hourText}`);
  }

  if (!dayOfMonth.isWildcard) {
    parts.push(`on day ${formatList(dayOfMonth.values.map(String))} of the month`);
  }

  if (!month.isWildcard) {
    parts.push(`in ${formatList(month.values.map((m) => MONTH_LABELS[m - 1] ?? String(m)))}`);
  }

  if (!dayOfWeek.isWildcard) {
    const vals = dayOfWeek.values;
    if (vals.length === 5 && vals.join(',') === '1,2,3,4,5') {
      parts.push('Monday through Friday');
    } else if (vals.length === 2 && vals.join(',') === '0,6') {
      parts.push('on weekends');
    } else {
      parts.push(`on ${formatList(vals.map((d) => DOW_LABELS[d] ?? String(d)))}`);
    }
  }

  return `${parts.join(', ')}.`;
}

export function parseCron(input: string): CronParseResult {
  const trimmed = input.trim();
  if (!trimmed) return { ok: false, error: 'Enter a 5-field cron expression or a macro such as @daily.' };

  const macro = MACROS[trimmed.toLowerCase()];
  const normalized = macro ?? trimmed.replace(/\s+/g, ' ');
  const tokens = normalized.split(' ');
  if (tokens.length !== 5) {
    return {
      ok: false,
      error: `Expected 5 fields (minute hour day-of-month month day-of-week), found ${tokens.length}.`,
    };
  }

  const minute = parseField(tokens[0], 'Minute', 0, 59);
  if (!minute.ok) return minute;
  const hour = parseField(tokens[1], 'Hour', 0, 23);
  if (!hour.ok) return hour;
  const dayOfMonth = parseField(tokens[2], 'Day of month', 1, 31);
  if (!dayOfMonth.ok) return dayOfMonth;
  const month = parseField(tokens[3], 'Month', 1, 12, MONTH_NAMES);
  if (!month.ok) return month;
  const dayOfWeek = parseField(tokens[4], 'Day of week', 0, 6, DOW_NAMES, true);
  if (!dayOfWeek.ok) return dayOfWeek;

  const fields = {
    minute: minute.field,
    hour: hour.field,
    dayOfMonth: dayOfMonth.field,
    month: month.field,
    dayOfWeek: dayOfWeek.field,
  };

  return {
    ok: true,
    schedule: {
      expression: trimmed,
      normalized,
      summary: describeSchedule(fields),
      fields,
    },
  };
}

function matchesDay(schedule: CronSchedule, dom: number, dow: number): boolean {
  const { dayOfMonth, dayOfWeek } = schedule.fields;
  const domMatch = dayOfMonth.values.includes(dom);
  const dowMatch = dayOfWeek.values.includes(dow);
  if (dayOfMonth.isWildcard && dayOfWeek.isWildcard) return true;
  if (dayOfMonth.isWildcard) return dowMatch;
  if (dayOfWeek.isWildcard) return domMatch;
  return domMatch || dowMatch;
}

export function nextCronRuns(schedule: CronSchedule, count = 10, from = new Date(), useUtc = false): Date[] {
  const limit = Math.max(1, Math.min(25, Math.floor(count)));
  const results: Date[] = [];
  const cursor = new Date(from.getTime());
  cursor.setSeconds(0, 0);
  cursor.setMinutes(cursor.getMinutes() + 1);

  const monthSet = new Set(schedule.fields.month.values);
  const hourSet = new Set(schedule.fields.hour.values);
  const minuteSet = new Set(schedule.fields.minute.values);

  const maxYear = (useUtc ? cursor.getUTCFullYear() : cursor.getFullYear()) + 8;

  let guard = 0;
  while (results.length < limit && guard < 100_000) {
    guard += 1;
    const year = useUtc ? cursor.getUTCFullYear() : cursor.getFullYear();
    if (year > maxYear) break;

    const month = (useUtc ? cursor.getUTCMonth() : cursor.getMonth()) + 1;
    if (!monthSet.has(month)) {
      if (useUtc) {
        cursor.setUTCMonth(cursor.getUTCMonth() + 1, 1);
        cursor.setUTCHours(0, 0, 0, 0);
      } else {
        cursor.setMonth(cursor.getMonth() + 1, 1);
        cursor.setHours(0, 0, 0, 0);
      }
      continue;
    }

    const dom = useUtc ? cursor.getUTCDate() : cursor.getDate();
    const dow = useUtc ? cursor.getUTCDay() : cursor.getDay();
    if (!matchesDay(schedule, dom, dow)) {
      if (useUtc) {
        cursor.setUTCDate(cursor.getUTCDate() + 1);
        cursor.setUTCHours(0, 0, 0, 0);
      } else {
        cursor.setDate(cursor.getDate() + 1);
        cursor.setHours(0, 0, 0, 0);
      }
      continue;
    }

    const hour = useUtc ? cursor.getUTCHours() : cursor.getHours();
    if (!hourSet.has(hour)) {
      if (useUtc) {
        cursor.setUTCHours(hour + 1, 0, 0, 0);
      } else {
        cursor.setHours(hour + 1, 0, 0, 0);
      }
      continue;
    }

    const minute = useUtc ? cursor.getUTCMinutes() : cursor.getMinutes();
    if (!minuteSet.has(minute)) {
      if (useUtc) {
        cursor.setUTCMinutes(minute + 1, 0, 0);
      } else {
        cursor.setMinutes(minute + 1, 0, 0);
      }
      continue;
    }

    results.push(new Date(cursor.getTime()));
    if (useUtc) {
      cursor.setUTCMinutes(minute + 1, 0, 0);
    } else {
      cursor.setMinutes(minute + 1, 0, 0);
    }
  }

  return results;
}
