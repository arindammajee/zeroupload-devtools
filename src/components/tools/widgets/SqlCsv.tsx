import { useMemo, useState } from 'react';
import { asTable, parseCsv, suggestQueries } from '../../../lib/tools/csv';
import { FILE_BYTE_LIMIT } from '../../../lib/tools/hash';
import type { SqlQueryResult } from '../../../lib/tools/sqlEngine';
import { Alert, FileField, TextAreaField, buttonGhost, buttonPrimary } from '../ui';

const sample = `city,visits,channel
Lisbon,120,organic
Pune,80,direct
Austin,95,organic
Nairobi,60,email`;

export default function SqlCsv() {
  const [csv, setCsv] = useState(sample);
  const [sql, setSql] = useState('SELECT channel, COUNT(*) AS n, SUM(visits) AS visits\nFROM data\nGROUP BY 1\nORDER BY visits DESC;');
  const [status, setStatus] = useState<'idle' | 'loading' | 'done' | 'error'>('idle');
  const [message, setMessage] = useState<string | null>(null);
  const [result, setResult] = useState<SqlQueryResult | null>(null);
  const headers = useMemo(() => asTable(parseCsv(csv), true).headers, [csv]);
  const suggestions = useMemo(() => suggestQueries(headers), [headers]);

  async function onFile(file: File) {
    if (file.size > 5 * 1024 * 1024) {
      setStatus('error');
      setMessage('Keep the CSV under 5 MB so the query stays comfortable in this tab.');
      return;
    }
    if (file.size > FILE_BYTE_LIMIT) return;
    setCsv(await file.text());
  }

  async function run() {
    setStatus('loading');
    setMessage('Downloading the query engine if this tab does not have it yet, then running locally.');
    setResult(null);
    try {
      const engine = await import('../../../lib/tools/sqlEngine');
      const next = await engine.queryCsv(csv, sql);
      setResult(next);
      setStatus('done');
      setMessage(null);
    } catch (error) {
      setStatus('error');
      setMessage(error instanceof Error ? error.message : 'The query failed.');
    }
  }

  return (
    <div className="grid gap-3">
      <Alert tone="warn">
        The first query downloads DuckDB-WASM from jsDelivr (about 40 MB). Your CSV is not part of that request. After that, the query runs in this tab.
      </Alert>
      <FileField label="Open a local CSV" accept=".csv,text/csv,text/plain" onFile={onFile} />
      <div className="flex flex-wrap gap-2">
        {suggestions.map((suggestion) => (
          <button key={suggestion.label} type="button" className={buttonGhost} onClick={() => setSql(suggestion.sql)}>
            {suggestion.label}
          </button>
        ))}
      </div>
      <div className="grid items-start gap-3 lg:grid-cols-2">
        <div className="grid gap-2">
          <TextAreaField label="CSV" value={csv} onChange={setCsv} rows={8} />
          {headers.length > 0 ? (
            <p className="text-sm text-muted">
              Columns in <code className="font-mono">data</code>: {headers.join(', ')}
            </p>
          ) : null}
        </div>
        <TextAreaField label="SQL" value={sql} onChange={setSql} rows={8} hint="Query the table named data." />
      </div>
      <div>
        <button type="button" className={buttonPrimary} onClick={run} disabled={status === 'loading'}>
          {status === 'loading' ? 'Running…' : 'Run query'}
        </button>
      </div>
      {message && status === 'error' ? <Alert>{message}</Alert> : null}
      {message && status === 'loading' ? <p className="text-sm text-muted">{message}</p> : null}
      {result ? (
        <div className="grid gap-2">
          <p className="text-sm text-muted">
            {result.total.toLocaleString()} row{result.total === 1 ? '' : 's'}
            {result.truncated ? ' · showing the first 500' : ''}.
          </p>
          <div className="overflow-x-auto rounded-lg border border-line">
            <table className="w-full border-collapse text-sm">
              <caption className="sr-only">Query result</caption>
              <thead className="bg-raised">
                <tr>
                  {result.columns.map((column) => (
                    <th key={column} className="border-b border-line px-3 py-2 text-left font-semibold">
                      {column}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {result.rows.length === 0 ? (
                  <tr>
                    <td className="px-3 py-4 text-muted" colSpan={Math.max(1, result.columns.length)}>
                      The query returned no rows.
                    </td>
                  </tr>
                ) : (
                  result.rows.map((row, index) => (
                    <tr key={index} className="border-t border-line">
                      {row.map((cell, cellIndex) => (
                        <td key={cellIndex} className="px-3 py-2 align-top whitespace-pre-wrap">
                          {cell}
                        </td>
                      ))}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : null}
    </div>
  );
}
