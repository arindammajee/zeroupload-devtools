import { useMemo, useState } from 'react';
import { describeInstant, partsToEpochMs, toEpochMs, type TimeUnit } from '../../../lib/tools/unix';
import { Alert, CopyButton, Segmented, Stat, buttonGhost, inputClass } from '../ui';

function pad(value: number): string {
  return String(value).padStart(2, '0');
}

export default function UnixTimestamp() {
  const [raw, setRaw] = useState(String(Math.floor(Date.now() / 1000)));
  const [unit, setUnit] = useState<TimeUnit>('auto');
  const [asUtc, setAsUtc] = useState(false);
  const [dateValue, setDateValue] = useState(() => {
    const now = new Date();
    return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}T${pad(now.getHours())}:${pad(now.getMinutes())}`;
  });
  const parsed = useMemo(() => toEpochMs(raw, unit), [raw, unit]);
  const described = parsed.ok ? describeInstant(parsed.ms) : null;

  return (
    <div className="grid gap-6">
      <section className="grid gap-3">
        <div className="flex flex-wrap items-end gap-3">
          <div className="grid min-w-56 flex-1 gap-1.5">
            <label htmlFor="unix-raw" className="text-sm font-semibold">
              Timestamp
            </label>
            <input id="unix-raw" className={inputClass} value={raw} onChange={(event) => setRaw(event.target.value)} inputMode="numeric" />
          </div>
          <Segmented
            label="Unit"
            value={unit}
            onChange={setUnit}
            options={[
              { value: 'auto', label: 'Auto' },
              { value: 's', label: 'Seconds' },
              { value: 'ms', label: 'Milliseconds' },
            ]}
          />
          <button type="button" className={buttonGhost} onClick={() => setRaw(String(Math.floor(Date.now() / 1000)))}>
            Now
          </button>
        </div>
        {described ? (
          <div className="grid gap-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <Stat label="UTC" value={described.isoUtc} />
              <Stat label="Relative" value={described.relative} />
            </div>
            <p className="text-sm text-ink">{described.local}</p>
            <div className="flex flex-wrap gap-2">
              <CopyButton text={String(described.seconds)} label="Copy seconds" />
              <CopyButton text={String(described.ms)} label="Copy milliseconds" />
            </div>
          </div>
        ) : (
          <Alert>{parsed.ok ? '' : parsed.error}</Alert>
        )}
      </section>
      <section className="grid gap-3 border-t border-line pt-4">
        <h2 className="font-serif text-xl">Date to timestamp</h2>
        <div className="flex flex-wrap items-end gap-3">
          <div className="grid gap-1.5">
            <label htmlFor="unix-date" className="text-sm font-semibold">
              Date and time
            </label>
            <input id="unix-date" className={inputClass} type="datetime-local" value={dateValue} onChange={(event) => setDateValue(event.target.value)} />
          </div>
          <Segmented
            label="Interpret the date as"
            value={asUtc ? 'utc' : 'local'}
            onChange={(value) => setAsUtc(value === 'utc')}
            options={[
              { value: 'local', label: 'Local' },
              { value: 'utc', label: 'UTC' },
            ]}
          />
        </div>
        <DateResult value={dateValue} asUtc={asUtc} />
      </section>
    </div>
  );
}

function DateResult({ value, asUtc }: { value: string; asUtc: boolean }) {
  const match = value.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/);
  if (!match) return <Alert>Choose a complete date and time.</Alert>;
  const ms = partsToEpochMs(
    {
      year: Number(match[1]),
      month: Number(match[2]),
      day: Number(match[3]),
      hour: Number(match[4]),
      minute: Number(match[5]),
      second: 0,
    },
    asUtc,
  );
  return (
    <div className="flex flex-wrap items-center gap-3">
      <p className="font-mono text-sm">
        {Math.trunc(ms / 1000)} seconds · {ms} ms
      </p>
      <CopyButton text={String(Math.trunc(ms / 1000))} label="Copy seconds" />
    </div>
  );
}
