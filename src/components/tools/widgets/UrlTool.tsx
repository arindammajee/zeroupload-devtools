import { useMemo, useState } from 'react';
import { decodeUrl, encodeUrl, type UrlMode } from '../../../lib/tools/url';
import { Alert, Checkbox, CopyButton, Segmented, TextAreaField } from '../ui';

export default function UrlTool() {
  const [input, setInput] = useState('a b/c?x=1');
  const [mode, setMode] = useState<UrlMode>('component');
  const [direction, setDirection] = useState<'encode' | 'decode'>('encode');
  const [plusAsSpace, setPlusAsSpace] = useState(true);
  const result = useMemo(
    () => (direction === 'encode' ? encodeUrl(input, mode) : decodeUrl(input, mode, plusAsSpace)),
    [direction, input, mode, plusAsSpace],
  );
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-3">
        <Segmented
          label="Direction"
          value={direction}
          onChange={setDirection}
          options={[
            { value: 'encode', label: 'Encode' },
            { value: 'decode', label: 'Decode' },
          ]}
        />
        <Segmented
          label="Encoding scope"
          value={mode}
          onChange={setMode}
          options={[
            { value: 'component', label: 'Component' },
            { value: 'uri', label: 'Full URI' },
          ]}
        />
        {direction === 'decode' ? <Checkbox label="Treat + as space" checked={plusAsSpace} onChange={setPlusAsSpace} /> : null}
      </div>
      <TextAreaField label="Text" value={input} onChange={setInput} rows={6} />
      {result.ok ? (
        <div className="grid gap-2">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold">Result</h2>
            <CopyButton text={result.output} />
          </div>
          <textarea className="min-h-28 w-full rounded-lg border border-line bg-raised px-3 py-2 font-mono text-sm" readOnly value={result.output} aria-label="URL result" />
        </div>
      ) : (
        <Alert>{result.error}</Alert>
      )}
    </div>
  );
}
