import { useMemo, useState } from 'react';
import { CASE_KINDS, convertCase, type CaseKind } from '../../../lib/tools/case';
import { CopyButton, Segmented, TextAreaField } from '../ui';

const labels: Record<CaseKind, string> = {
  upper: 'Upper',
  lower: 'Lower',
  title: 'Title',
  sentence: 'Sentence',
  camel: 'camelCase',
  pascal: 'PascalCase',
  snake: 'snake_case',
  kebab: 'kebab-case',
  constant: 'CONSTANT',
};

export default function CaseConverter() {
  const [input, setInput] = useState('parseURLValue');
  const [kind, setKind] = useState<CaseKind>('snake');
  const output = useMemo(() => convertCase(input, kind), [input, kind]);
  return (
    <div className="grid gap-4">
      <Segmented
        label="Case"
        value={kind}
        onChange={setKind}
        options={CASE_KINDS.map((value) => ({ value, label: labels[value] }))}
      />
      <TextAreaField label="Text" value={input} onChange={setInput} rows={8} />
      <div className="grid gap-2">
        <div className="flex items-center justify-between">
          <h2 className="text-sm font-semibold">Result</h2>
          <CopyButton text={output} />
        </div>
        <textarea className="min-h-28 w-full rounded-lg border border-line bg-raised px-3 py-2 font-mono text-sm" readOnly value={output} aria-label="Converted text" />
      </div>
    </div>
  );
}
