import { useState } from 'react';
import { generateUuids } from '../../../lib/tools/uuid';
import { CopyButton, NumberField, Segmented, buttonPrimary } from '../ui';

export default function UuidGenerator() {
  const [version, setVersion] = useState<'v4' | 'v7'>('v4');
  const [count, setCount] = useState(5);
  const [ids, setIds] = useState(() => generateUuids('v4', 5));
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-end gap-3">
        <Segmented
          label="UUID version"
          value={version}
          onChange={setVersion}
          options={[
            { value: 'v4', label: 'Version 4' },
            { value: 'v7', label: 'Version 7' },
          ]}
        />
        <NumberField label="How many" value={count} min={1} max={100} onChange={setCount} />
        <button type="button" className={buttonPrimary} onClick={() => setIds(generateUuids(version, count))}>
          Generate
        </button>
        <CopyButton text={ids.join('\n')} label="Copy all" />
      </div>
      <ul className="grid gap-2">
        {ids.map((id) => (
          <li key={id} className="flex items-center justify-between gap-3 rounded-lg border border-line bg-raised px-3 py-2">
            <code className="font-mono text-sm break-all">{id}</code>
            <CopyButton text={id} />
          </li>
        ))}
      </ul>
    </div>
  );
}
