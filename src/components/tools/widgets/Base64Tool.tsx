import { useMemo, useState } from 'react';
import { decodeToBytes, decodeUtf8, encodeBytes, encodeUtf8 } from '../../../lib/tools/base64';
import { FILE_BYTE_LIMIT } from '../../../lib/tools/hash';
import { Alert, Checkbox, CopyButton, FileField, Segmented, TextAreaField, buttonGhost, downloadBlob } from '../ui';

export default function Base64Tool() {
  const [input, setInput] = useState('héllo');
  const [direction, setDirection] = useState<'encode' | 'decode'>('encode');
  const [urlSafe, setUrlSafe] = useState(false);
  const [fileNote, setFileNote] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [download, setDownload] = useState<Blob | null>(null);
  const [fileOutput, setFileOutput] = useState<string | null>(null);

  const textResult = useMemo(() => {
    if (fileOutput !== null) return { ok: true as const, output: fileOutput };
    try {
      const output = direction === 'encode' ? encodeUtf8(input, urlSafe) : decodeUtf8(input, urlSafe);
      return { ok: true as const, output };
    } catch (caught) {
      return { ok: false as const, error: caught instanceof Error ? caught.message : 'Could not convert that text.' };
    }
  }, [direction, fileOutput, input, urlSafe]);

  function onText(value: string) {
    setInput(value);
    setFileOutput(null);
    setDownload(null);
    setFileNote(null);
    setError(null);
  }

  async function onFile(file: File) {
    setDownload(null);
    if (file.size > FILE_BYTE_LIMIT) {
      setError('That file is over 32 MB. Pick a smaller one so the tab stays responsive.');
      return;
    }
    const bytes = new Uint8Array(await file.arrayBuffer());
    setError(null);
    if (direction === 'encode') {
      const encoded = encodeBytes(bytes, urlSafe);
      setDownload(new Blob([encoded], { type: 'text/plain' }));
      setFileOutput(encoded.length > 4000 ? `${encoded.slice(0, 4000)}\n… truncated in the box. Download the full text.` : encoded);
      setFileNote(`${file.name} · ${file.size.toLocaleString()} bytes encoded locally.`);
      return;
    }
    try {
      const decoded = decodeToBytes(new TextDecoder().decode(bytes), urlSafe);
      const copy = new Uint8Array(decoded.byteLength);
      copy.set(decoded);
      setDownload(new Blob([copy]));
      setFileNote(`${file.name} decoded locally. Download the bytes.`);
      try {
        const preview = new TextDecoder('utf-8', { fatal: true }).decode(decoded);
        setFileOutput(preview.length > 4000 ? `${preview.slice(0, 4000)}\n…` : preview);
      } catch {
        setFileOutput(`Decoded ${decoded.length.toLocaleString()} bytes. They are not UTF-8 text, so use Download.`);
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Could not decode that file.');
    }
  }

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <Segmented
          label="Direction"
          value={direction}
          onChange={setDirection}
          options={[
            { value: 'encode', label: 'Encode' },
            { value: 'decode', label: 'Decode' },
          ]}
        />
        <Checkbox label="URL-safe" checked={urlSafe} onChange={setUrlSafe} />
      </div>
      <FileField label="Or open a local file" onFile={onFile} />
      {fileNote ? <p className="text-sm text-muted">{fileNote}</p> : null}
      <TextAreaField label={direction === 'encode' ? 'Text' : 'Base64'} value={input} onChange={onText} rows={8} />
      {error ? <Alert>{error}</Alert> : null}
      {textResult.ok ? (
        <div className="grid gap-2">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-sm font-semibold">Result</h2>
            <div className="flex gap-2">
              <CopyButton text={textResult.output} />
              {download ? (
                <button type="button" className={buttonGhost} onClick={() => downloadBlob(direction === 'encode' ? 'encoded.txt' : 'decoded.bin', download)}>
                  Download
                </button>
              ) : null}
            </div>
          </div>
          <textarea className="min-h-28 w-full rounded-lg border border-line bg-raised px-3 py-2 font-mono text-sm" readOnly value={textResult.output} aria-label="Base64 result" />
        </div>
      ) : (
        <Alert>{textResult.error}</Alert>
      )}
    </div>
  );
}
