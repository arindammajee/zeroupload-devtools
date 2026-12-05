import { useEffect, useState } from 'react';
import { FILE_BYTE_LIMIT, hashBytes, hashUtf8 } from '../../../lib/tools/hash';
import { Alert, CopyButton, FileField, TextAreaField } from '../ui';

const order = ['MD5', 'SHA-1', 'SHA-256', 'SHA-512'] as const;

export default function HashGenerator() {
  const [input, setInput] = useState('hello');
  const [digests, setDigests] = useState<Record<(typeof order)[number], string> | null>(null);
  const [note, setNote] = useState('Text is hashed as UTF-8.');
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancel = false;
    hashUtf8(input).then((next) => {
      if (!cancel) {
        setDigests(next);
        setNote('Text is hashed as UTF-8.');
        setError(null);
      }
    });
    return () => {
      cancel = true;
    };
  }, [input]);

  async function onFile(file: File) {
    if (file.size > FILE_BYTE_LIMIT) {
      setError('That file is over 32 MB.');
      return;
    }
    const bytes = new Uint8Array(await file.arrayBuffer());
    setDigests(await hashBytes(bytes));
    setNote(`${file.name} · ${file.size.toLocaleString()} bytes, hashed locally.`);
    setError(null);
  }

  return (
    <div className="grid gap-4">
      <TextAreaField label="Text" value={input} onChange={setInput} rows={6} />
      <FileField label="Or open a local file" onFile={onFile} />
      <p className="text-sm text-muted">{note} MD5 and SHA-1 are for checksums, not passwords.</p>
      {error ? <Alert>{error}</Alert> : null}
      <ul className="grid gap-2">
        {order.map((name) => (
          <li key={name} className="grid gap-2 rounded-lg border border-line bg-raised p-3 sm:grid-cols-[7rem_1fr_auto] sm:items-center">
            <span className="text-sm font-semibold">{name}</span>
            <code className="font-mono text-xs break-all">{digests?.[name] ?? '…'}</code>
            <CopyButton text={digests?.[name] ?? ''} />
          </li>
        ))}
      </ul>
    </div>
  );
}
