import { useMemo, useState } from 'react';
import { formatJson } from '../../../lib/tools/json';
import { Alert, Checkbox, CopyButton, Segmented, SelectField, TextAreaField, buttonGhost } from '../ui';

const sample = `{
  "team": "bench",
  "ok": true,
  "counts": [3, 1, 2],
  "owner": { "role": "maintainer", "name": "A. River" }
}`;

export default function JsonFormatter() {
  const [input, setInput] = useState(sample);
  const [mode, setMode] = useState<'pretty' | 'mini'>('pretty');
  const [indent, setIndent] = useState<'2' | '4'>('2');
  const [sortKeys, setSortKeys] = useState(false);
  const result = useMemo(
    () => formatJson(input, { mode, indent: indent === '4' ? 4 : 2, sortKeys }),
    [input, mode, indent, sortKeys],
  );

  return (
    <div className="grid gap-3">
      <div className="flex flex-wrap items-end gap-2">
        <Segmented
          label="JSON output"
          value={mode}
          onChange={setMode}
          options={[
            { value: 'pretty', label: 'Pretty' },
            { value: 'mini', label: 'Minify' },
          ]}
        />
        {mode === 'pretty' ? (
          <SelectField
            label="Indent"
            value={indent}
            onChange={(value) => setIndent(value === '4' ? '4' : '2')}
            options={[
              { value: '2', label: '2 spaces' },
              { value: '4', label: '4 spaces' },
            ]}
          />
        ) : null}
        <Checkbox label="Sort keys" checked={sortKeys} onChange={setSortKeys} />
        <button type="button" className={buttonGhost} onClick={() => setInput(sample)}>
          Load example
        </button>
      </div>
      <div className="grid items-start gap-3 lg:grid-cols-2">
        <TextAreaField label="JSON" value={input} onChange={setInput} rows={16} />
        {result.ok ? (
          <div className="grid gap-1.5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="text-sm font-semibold">Result</h2>
              <CopyButton text={result.output} />
            </div>
            <textarea className="min-h-80 w-full rounded-lg border border-line bg-raised px-3 py-2 font-mono text-sm leading-relaxed" readOnly value={result.output} aria-label="Formatted JSON" />
          </div>
        ) : (
          <Alert>
            {result.line ? `Line ${result.line}, column ${result.column}. ` : ''}
            {result.error}
          </Alert>
        )}
      </div>
    </div>
  );
}
