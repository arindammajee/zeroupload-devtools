import { useMemo, useState } from 'react';
import { csvToJson, jsonToCsv } from '../../../lib/tools/csv';
import { Alert, Checkbox, CopyButton, Segmented, TextAreaField } from '../ui';

const sampleJson = `[
  {"city": "Lisbon", "visits": 120},
  {"city": "Pune", "visits": 80, "note": "a, b"}
]`;

export default function JsonCsv() {
  const [direction, setDirection] = useState<'json-csv' | 'csv-json'>('json-csv');
  const [input, setInput] = useState(sampleJson);
  const [header, setHeader] = useState(true);
  const result = useMemo(
    () => (direction === 'json-csv' ? jsonToCsv(input) : csvToJson(input, header)),
    [direction, header, input],
  );
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <Segmented
          label="Conversion"
          value={direction}
          onChange={(value) => {
            setDirection(value);
            setInput(value === 'json-csv' ? sampleJson : 'city,visits\nLisbon,120\n"Pune, west",80\n');
          }}
          options={[
            { value: 'json-csv', label: 'JSON to CSV' },
            { value: 'csv-json', label: 'CSV to JSON' },
          ]}
        />
        {direction === 'csv-json' ? <Checkbox label="First row is a header" checked={header} onChange={setHeader} /> : null}
      </div>
      <TextAreaField label="Source" value={input} onChange={setInput} rows={8} />
      {result.ok ? (
        <div className="grid gap-2">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Result</h2>
            <CopyButton text={result.output} />
          </div>
          <textarea className="min-h-40 w-full rounded-lg border border-line bg-raised px-3 py-2 font-mono text-sm" readOnly value={result.output} aria-label="Converted data" />
        </div>
      ) : (
        <Alert>{result.error}</Alert>
      )}
    </div>
  );
}
