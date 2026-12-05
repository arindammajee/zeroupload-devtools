import { useEffect, useMemo, useState } from 'react';
import { qrPngDataUrl, qrSvg, wifiPayload, type QrLevel } from '../../../lib/tools/qr';
import { Alert, Checkbox, Segmented, SelectField, buttonGhost, inputClass } from '../ui';

type Mode = 'text' | 'url' | 'wifi';

export default function QrCodeTool() {
  const [mode, setMode] = useState<Mode>('url');
  const [text, setText] = useState('https://devtools.example');
  const [ssid, setSsid] = useState('Bench');
  const [password, setPassword] = useState('correct horse');
  const [encryption, setEncryption] = useState<'WPA' | 'WEP' | 'nopass'>('WPA');
  const [hidden, setHidden] = useState(false);
  const [level, setLevel] = useState<QrLevel>('M');
  const [svg, setSvg] = useState('');
  const [png, setPng] = useState('');
  const [error, setError] = useState<string | null>(null);

  const payload = useMemo(() => {
    if (mode === 'wifi') return wifiPayload({ ssid, password, encryption, hidden });
    return text;
  }, [encryption, hidden, mode, password, ssid, text]);

  useEffect(() => {
    let cancel = false;
    if (!payload) {
      setError('Enter something to encode.');
      setSvg('');
      return;
    }
    Promise.all([qrSvg(payload, level), qrPngDataUrl(payload, level)])
      .then(([nextSvg, nextPng]) => {
        if (cancel) return;
        setSvg(nextSvg);
        setPng(nextPng);
        setError(null);
      })
      .catch(() => {
        if (!cancel) setError('Could not draw that code.');
      });
    return () => {
      cancel = true;
    };
  }, [level, payload]);

  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap items-end gap-3">
        <Segmented
          label="QR contents"
          value={mode}
          onChange={setMode}
          options={[
            { value: 'url', label: 'URL' },
            { value: 'text', label: 'Text' },
            { value: 'wifi', label: 'Wi-Fi' },
          ]}
        />
        <SelectField
          label="Error correction"
          value={level}
          onChange={(value) => setLevel(value as QrLevel)}
          options={[
            { value: 'L', label: 'L' },
            { value: 'M', label: 'M' },
            { value: 'Q', label: 'Q' },
            { value: 'H', label: 'H' },
          ]}
        />
      </div>
      {mode === 'wifi' ? (
        <div className="grid gap-3 sm:grid-cols-2">
          <Field id="ssid" label="Network name" value={ssid} onChange={setSsid} />
          <Field id="wifi-password" label="Password" value={password} onChange={setPassword} />
          <SelectField
            label="Security"
            value={encryption}
            onChange={(value) => setEncryption(value as 'WPA' | 'WEP' | 'nopass')}
            options={[
              { value: 'WPA', label: 'WPA/WPA2' },
              { value: 'WEP', label: 'WEP' },
              { value: 'nopass', label: 'None' },
            ]}
          />
          <Checkbox label="Hidden network" checked={hidden} onChange={setHidden} />
        </div>
      ) : (
        <Field id="qr-text" label={mode === 'url' ? 'URL' : 'Text'} value={text} onChange={setText} />
      )}
      <p className="text-sm text-muted break-all">Payload: {payload}</p>
      {error ? <Alert>{error}</Alert> : null}
      {svg ? (
        <div className="grid gap-3">
          <div className="w-fit rounded-lg border border-line bg-white p-3" dangerouslySetInnerHTML={{ __html: svg }} />
          <div className="flex flex-wrap gap-2">
            <a className={buttonGhost} href={png} download="qr.png">
              Download PNG
            </a>
            <a className={buttonGhost} href={`data:image/svg+xml,${encodeURIComponent(svg)}`} download="qr.svg">
              Download SVG
            </a>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function Field({ id, label, value, onChange }: { id: string; label: string; value: string; onChange: (value: string) => void }) {
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      <input id={id} className={inputClass} value={value} onChange={(event) => onChange(event.target.value)} />
    </div>
  );
}
