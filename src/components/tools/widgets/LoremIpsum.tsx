import { useMemo, useState } from 'react';
import { generateLorem, type LoremUnit } from '../../../lib/tools/lorem';
import { CopyButton, NumberField, Segmented, buttonPrimary } from '../ui';

export default function LoremIpsum() {
  const [unit, setUnit] = useState<LoremUnit>('paragraphs');
  const [count, setCount] = useState(3);
  const [seed, setSeed] = useState(0);
  const output = useMemo(() => generateLorem(unit, count), [unit, count, seed]);
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-end gap-3">
        <Segmented
          label="Unit"
          value={unit}
          onChange={setUnit}
          options={[
            { value: 'paragraphs', label: 'Paragraphs' },
            { value: 'sentences', label: 'Sentences' },
            { value: 'words', label: 'Words' },
          ]}
        />
        <NumberField label="Count" value={count} min={1} max={unit === 'words' ? 500 : 100} onChange={setCount} />
        <button type="button" className={buttonPrimary} onClick={() => setSeed((value) => value + 1)}>
          Generate again
        </button>
        <CopyButton text={output} />
      </div>
      <textarea className="min-h-48 w-full rounded-lg border border-line bg-raised px-3 py-2 text-sm leading-relaxed" readOnly value={output} aria-label="Generated lorem ipsum" />
    </div>
  );
}
