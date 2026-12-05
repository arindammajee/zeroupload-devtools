import { useMemo, useState } from 'react';
import { asTable, columnStats, filterRows, parseCsv, sortRows } from '../../../lib/tools/csv';
import { FILE_BYTE_LIMIT } from '../../../lib/tools/hash';
import { Alert, Checkbox, FileField, TextAreaField } from '../ui';

const sample = `city,visits,channel
Lisbon,120,organic
Pune,80,direct
Austin,95,organic
Nairobi,60,email`;

export default function CsvViewer() {
  const [input, setInput] = useState(sample);
  const [header, setHeader] = useState(true);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<{ column: number; direction: 'asc' | 'desc' } | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const parsed = useMemo(() => parseCsv(input), [input]);
  const table = useMemo(() => asTable(parsed, header), [header, parsed]);
  const filtered = useMemo(() => filterRows(table.rows, query), [query, table.rows]);
  const shown = useMemo(() => (sort ? sortRows(filtered, sort.column, sort.direction) : filtered), [filtered, sort]);
  const stats = useMemo(() => columnStats(filtered, table.headers), [filtered, table.headers]);
  const visible = shown.slice(0, 500);

  async function onFile(file: File) {
    if (file.size > FILE_BYTE_LIMIT) {
      setFileError('That file is over 32 MB.');
      return;
    }
    setFileError(null);
    setInput(await file.text());
  }

  function onSort(column: number) {
    setSort((current) => {
      if (current?.column === column) return { column, direction: current.direction === 'asc' ? 'desc' : 'asc' };
      return { column, direction: 'asc' };
    });
  }

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-end gap-3">
        <FileField label="Open a local file" accept=".csv,text/csv,text/plain,text/tab-separated-values" onFile={onFile} />
        <Checkbox label="First row is a header" checked={header} onChange={setHeader} />
      </div>
      {fileError ? <Alert>{fileError}</Alert> : null}
      <TextAreaField label="Table text" value={input} onChange={setInput} rows={6} hint="Comma, tab, and semicolon files are detected from the first line." />
      {parsed.truncated ? <Alert tone="warn">Only the first 1.5 million characters are shown.</Alert> : null}
      <div className="grid gap-1.5">
        <label htmlFor="csv-filter" className="text-sm font-semibold">
          Filter rows
        </label>
        <input id="csv-filter" className="w-full rounded-lg border border-line bg-bg px-3 py-2" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Type to keep matching rows" />
      </div>
      <p className="text-sm text-muted">
        {shown.length.toLocaleString()} row{shown.length === 1 ? '' : 's'}
        {shown.length > 500 ? ' · showing the first 500' : ''} · delimiter {parsed.delimiter === '\t' ? 'tab' : parsed.delimiter}
      </p>
      <div className="overflow-x-auto rounded-lg border border-line">
        <table className="w-full border-collapse text-sm">
          <caption className="sr-only">CSV rows</caption>
          <thead className="bg-raised">
            <tr>
              {table.headers.map((name, index) => (
                <th key={`${name}-${index}`} className="border-b border-line px-3 py-2 text-left" aria-sort={sort?.column === index ? (sort.direction === 'asc' ? 'ascending' : 'descending') : 'none'}>
                  <button type="button" className="font-semibold" onClick={() => onSort(index)}>
                    {name}
                    {sort?.column === index ? (sort.direction === 'asc' ? ' ↑' : ' ↓') : ''}
                  </button>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {visible.length === 0 ? (
              <tr>
                <td className="px-3 py-4 text-muted" colSpan={Math.max(1, table.headers.length)}>
                  No rows match that filter.
                </td>
              </tr>
            ) : (
              visible.map((row, rowIndex) => (
                <tr key={rowIndex} className="border-t border-line">
                  {table.headers.map((_, index) => (
                    <td key={index} className="px-3 py-2 align-top whitespace-pre-wrap">
                      {row[index]}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
      <details className="rounded-lg border border-line bg-raised p-3">
        <summary className="cursor-pointer font-semibold">Column summary</summary>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-muted">
                <th className="py-1 pr-3">Column</th>
                <th className="py-1 pr-3">Filled</th>
                <th className="py-1 pr-3">Empty</th>
                <th className="py-1 pr-3">Distinct</th>
                <th className="py-1 pr-3">Min</th>
                <th className="py-1 pr-3">Max</th>
                <th className="py-1">Mean</th>
              </tr>
            </thead>
            <tbody>
              {stats.map((stat) => (
                <tr key={stat.name} className="border-t border-line">
                  <td className="py-1 pr-3">{stat.name}</td>
                  <td className="py-1 pr-3">{stat.filled}</td>
                  <td className="py-1 pr-3">{stat.empty}</td>
                  <td className="py-1 pr-3">{stat.distinct}</td>
                  <td className="py-1 pr-3">{stat.numeric ? stat.min : '—'}</td>
                  <td className="py-1 pr-3">{stat.numeric ? stat.max : '—'}</td>
                  <td className="py-1">{stat.numeric && stat.mean != null ? stat.mean.toFixed(2) : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </div>
  );
}
