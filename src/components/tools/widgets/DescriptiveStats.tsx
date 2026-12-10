import { useMemo, useState } from 'react';
import { asTable, parseCsv } from '../../../lib/tools/csv';
import { computeDescriptiveStats, parseNumberSeries } from '../../../lib/tools/stats';
import { Alert, CopyButton, FileField, NumberField, SelectField, Stat, TextAreaField } from '../ui';

const SAMPLE_SERIES = '12.4, 14.1, 15.0, 15.2, 16.8, 17.5, 18.1, 18.4, 19.0, 19.2, 20.5, 21.0, 22.8, 25.4, 31.2';

function fmt(n: number): string {
  if (!Number.isFinite(n)) return '—';
  return Math.abs(n) >= 1000 ? n.toLocaleString(undefined, { maximumFractionDigits: 2 }) : Number(n.toFixed(4)).toString();
}

export default function DescriptiveStats() {
  const [raw, setRaw] = useState(SAMPLE_SERIES);
  const [bins, setBins] = useState(8);
  const [csvColumns, setCsvColumns] = useState<{ name: string; values: string[] }[]>([]);
  const [selectedCol, setSelectedCol] = useState('');

  const parsed = useMemo(() => parseNumberSeries(raw), [raw]);
  const stats = useMemo(() => computeDescriptiveStats(parsed.values, bins), [bins, parsed.values]);

  async function onCsvFile(file: File) {
    const text = await file.text();
    const table = asTable(parseCsv(text), true);
    if (table.rows.length === 0) return;
    const cols = table.headers.map((header, idx) => ({
      name: header || `Column ${idx + 1}`,
      values: table.rows.map((row) => row[idx] ?? '').filter(Boolean),
    }));
    setCsvColumns(cols);
    if (cols[0]) {
      setSelectedCol(cols[0].name);
      setRaw(cols[0].values.join('\n'));
    }
  }

  function pickColumn(name: string) {
    setSelectedCol(name);
    const col = csvColumns.find((c) => c.name === name);
    if (col) setRaw(col.values.join('\n'));
  }

  const summaryJson = stats
    ? JSON.stringify(
        {
          count: stats.count,
          sum: stats.sum,
          mean: stats.mean,
          median: stats.median,
          min: stats.min,
          max: stats.max,
          q1: stats.q1,
          q3: stats.q3,
          iqr: stats.iqr,
          p95: stats.p95,
          p99: stats.p99,
          stdDevSample: stats.stdDevSample,
          stdDevPop: stats.stdDevPop,
        },
        null,
        2,
      )
    : '';

  const maxBinCount = stats ? Math.max(...stats.histogram.map((b) => b.count), 1) : 1;

  return (
    <div className="grid gap-5">
      <div className="grid gap-3 lg:grid-cols-[1.4fr_1fr]">
        <TextAreaField
          label="Numbers (separated by commas, spaces, or newlines)"
          value={raw}
          onChange={setRaw}
          rows={6}
        />
        <div className="grid content-start gap-3">
          <FileField label="Or load a numeric column from a local CSV (stays in this tab)" accept=".csv,.tsv,text/csv" onFile={onCsvFile} />
          {csvColumns.length > 0 ? (
            <SelectField
              label="CSV column"
              value={selectedCol}
              onChange={pickColumn}
              options={csvColumns.map((col) => ({ value: col.name, label: col.name }))}
            />
          ) : null}
          <NumberField label="Histogram bins" value={bins} min={2} max={24} onChange={setBins} />
        </div>
      </div>

      {parsed.ignored > 0 ? (
        <Alert tone="warn">
          Ignored {parsed.ignored} non-numeric {parsed.ignored === 1 ? 'token' : 'tokens'}.
        </Alert>
      ) : null}

      {!stats ? (
        <Alert>Paste at least one finite number to compute statistics.</Alert>
      ) : (
        <div className="grid gap-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="font-serif text-xl">Summary</h2>
            <CopyButton text={summaryJson} label="Copy JSON summary" />
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Stat label="Count" value={String(stats.count)} />
            <Stat label="Mean" value={fmt(stats.mean)} />
            <Stat label="Median" value={fmt(stats.median)} />
            <Stat label="Std dev (sample)" value={fmt(stats.stdDevSample)} />
            <Stat label="Min" value={fmt(stats.min)} />
            <Stat label="Q1 (25%)" value={fmt(stats.q1)} />
            <Stat label="Q3 (75%)" value={fmt(stats.q3)} />
            <Stat label="Max" value={fmt(stats.max)} />
            <Stat label="IQR" value={fmt(stats.iqr)} />
            <Stat label="P95" value={fmt(stats.p95)} />
            <Stat label="P99" value={fmt(stats.p99)} />
            <Stat label="Sum" value={fmt(stats.sum)} />
          </div>

          <div className="grid gap-2 rounded-xl border border-line bg-raised p-4">
            <h3 className="text-sm font-semibold">Histogram</h3>
            <svg
              viewBox="0 0 600 180"
              className="h-44 w-full"
              role="img"
              aria-label={`Histogram across ${stats.histogram.length} bins from ${fmt(stats.min)} to ${fmt(stats.max)}`}
            >
              {stats.histogram.map((bin, idx) => {
                const slot = 560 / stats.histogram.length;
                const barW = Math.max(4, slot - 4);
                const barH = Math.round((bin.count / maxBinCount) * 130);
                const x = 20 + idx * slot + 2;
                const y = 148 - barH;
                return (
                  <g key={`${bin.start}-${idx}`}>
                    <rect x={x} y={y} width={barW} height={barH} rx="3" fill="var(--accent)" opacity="0.88">
                      <title>{`${fmt(bin.start)} – ${fmt(bin.end)}: ${bin.count}`}</title>
                    </rect>
                    {bin.count > 0 ? (
                      <text x={x + barW / 2} y={Math.max(12, y - 4)} textAnchor="middle" fontSize="10" fill="var(--muted)">
                        {bin.count}
                      </text>
                    ) : null}
                  </g>
                );
              })}
              <line x1="20" y1="149" x2="580" y2="149" stroke="var(--line)" strokeWidth="1" />
              <text x="20" y="168" fontSize="11" fill="var(--muted)">{fmt(stats.min)}</text>
              <text x="300" y="168" textAnchor="middle" fontSize="11" fill="var(--muted)">Median {fmt(stats.median)}</text>
              <text x="580" y="168" textAnchor="end" fontSize="11" fill="var(--muted)">{fmt(stats.max)}</text>
            </svg>
          </div>
        </div>
      )}
    </div>
  );
}
