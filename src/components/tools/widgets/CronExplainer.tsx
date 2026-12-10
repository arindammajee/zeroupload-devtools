import { useMemo, useState } from 'react';
import { CRON_PRESETS, nextCronRuns, parseCron } from '../../../lib/tools/cron';
import { Alert, CopyButton, NumberField, Segmented, Stat, buttonGhost, inputClass } from '../ui';

export default function CronExplainer() {
  const [expression, setExpression] = useState('0 9 * * 1-5');
  const [count, setCount] = useState(10);
  const [zone, setZone] = useState<'local' | 'utc'>('local');

  const parsed = useMemo(() => parseCron(expression), [expression]);
  const runs = useMemo(() => {
    if (!parsed.ok) return [];
    return nextCronRuns(parsed.schedule, count, new Date(), zone === 'utc');
  }, [count, parsed, zone]);

  const formatter = useMemo(
    () =>
      new Intl.DateTimeFormat(undefined, {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
        timeZone: zone === 'utc' ? 'UTC' : undefined,
        timeZoneName: 'short',
      }),
    [zone],
  );

  const runsText = runs.map((date) => (zone === 'utc' ? date.toISOString() : formatter.format(date))).join('\n');

  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-end gap-3">
        <div className="grid min-w-60 flex-1 gap-1.5">
          <label htmlFor="cron-expr" className="text-sm font-semibold">
            Cron expression (5 fields or macro)
          </label>
          <input
            id="cron-expr"
            className={`${inputClass} font-mono`}
            value={expression}
            onChange={(event) => setExpression(event.target.value)}
            placeholder="0 9 * * 1-5"
            spellCheck={false}
          />
        </div>
        <div className="w-28">
          <NumberField label="Next runs" value={count} min={1} max={25} onChange={setCount} />
        </div>
        <Segmented
          label="Timezone"
          value={zone}
          onChange={setZone}
          options={[
            { value: 'local', label: 'Local' },
            { value: 'utc', label: 'UTC' },
          ]}
        />
      </div>

      <div className="flex flex-wrap gap-2" aria-label="Common schedules">
        {CRON_PRESETS.map((preset) => (
          <button
            key={preset.expression}
            type="button"
            className={buttonGhost}
            onClick={() => setExpression(preset.expression)}
          >
            {preset.label}
          </button>
        ))}
      </div>

      {!parsed.ok ? (
        <Alert>{parsed.error}</Alert>
      ) : (
        <div className="grid gap-4">
          <div className="rounded-xl border border-line bg-raised p-4">
            <p className="text-xs font-semibold tracking-wide text-muted uppercase">Schedule</p>
            <p className="mt-1 font-serif text-xl text-ink">{parsed.schedule.summary}</p>
            {parsed.schedule.normalized !== parsed.schedule.expression ? (
              <p className="mt-1 font-mono text-xs text-muted">Normalized: {parsed.schedule.normalized}</p>
            ) : null}
          </div>

          <div className="grid gap-2 sm:grid-cols-5">
            {Object.values(parsed.schedule.fields).map((field) => (
              <Stat
                key={field.label}
                label={field.label}
                value={field.isWildcard ? '*' : field.raw}
              />
            ))}
          </div>

          <div className="grid gap-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="text-sm font-semibold">Next {runs.length} run times</h2>
              <CopyButton text={runsText} label="Copy schedule" />
            </div>
            {runs.length === 0 ? (
              <Alert tone="warn">No matching dates found within the next 8 years (for example, February 31).</Alert>
            ) : (
              <ol className="divide-y divide-line rounded-xl border border-line bg-raised">
                {runs.map((date, idx) => (
                  <li key={date.getTime()} className="flex flex-wrap items-center justify-between gap-2 px-4 py-2.5 text-sm">
                    <span className="font-mono text-xs text-muted">#{idx + 1}</span>
                    <span className="font-mono text-ink">{formatter.format(date)}</span>
                    <span className="font-mono text-xs text-muted">{date.toISOString()}</span>
                  </li>
                ))}
              </ol>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
