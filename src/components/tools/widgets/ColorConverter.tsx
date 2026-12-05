import { useMemo, useState } from 'react';
import { contrastGrades, contrastRatio, formatHex, formatHsl, formatRgb, parseColor } from '../../../lib/tools/color';
import { Alert, CopyButton, inputClass } from '../ui';

export default function ColorConverter() {
  const [first, setFirst] = useState('#0d5c4d');
  const [second, setSecond] = useState('#f3efe6');
  const left = useMemo(() => parseColor(first), [first]);
  const right = useMemo(() => parseColor(second), [second]);
  const ratio = left && right ? contrastRatio(left, right) : null;
  const grades = ratio == null ? null : contrastGrades(ratio);

  return (
    <div className="grid gap-6">
      <ColorField id="color-a" label="Color" value={first} onChange={setFirst} />
      {left ? <Swatch color={left} hex={formatHex(left)} rgb={formatRgb(left)} hsl={formatHsl(left)} /> : <Alert>Use HEX, rgb(), or hsl().</Alert>}
      <ColorField id="color-b" label="Second color, for contrast" value={second} onChange={setSecond} />
      {ratio != null && grades ? (
        <div className="grid gap-2 rounded-lg border border-line bg-raised p-4">
          <p className="font-serif text-3xl">{ratio.toFixed(2)} : 1</p>
          <ul className="grid gap-1 text-sm">
            <li>Normal text AA (4.5): {grades.normalAA ? 'passes' : 'fails'}</li>
            <li>Normal text AAA (7): {grades.normalAAA ? 'passes' : 'fails'}</li>
            <li>Large text AA (3): {grades.largeAA ? 'passes' : 'fails'}</li>
            <li>Large text AAA (4.5): {grades.largeAAA ? 'passes' : 'fails'}</li>
          </ul>
          <p className="text-sm text-muted">Alpha is ignored. The ratio uses the opaque colors.</p>
        </div>
      ) : (
        <Alert>The second color is not a HEX, rgb(), or hsl() value.</Alert>
      )}
    </div>
  );
}

function ColorField({ id, label, value, onChange }: { id: string; label: string; value: string; onChange: (value: string) => void }) {
  return (
    <div className="grid gap-1.5">
      <label htmlFor={id} className="text-sm font-semibold">
        {label}
      </label>
      <input id={id} className={`${inputClass} font-mono`} value={value} onChange={(event) => onChange(event.target.value)} spellCheck={false} />
    </div>
  );
}

function Swatch({ color, hex, rgb, hsl }: { color: { r: number; g: number; b: number; a: number }; hex: string; rgb: string; hsl: string }) {
  return (
    <div className="grid gap-3 sm:grid-cols-[6rem_1fr] sm:items-center">
      <div
        className="h-24 rounded-lg border border-line"
        style={{ background: `rgba(${color.r}, ${color.g}, ${color.b}, ${color.a})` }}
        role="img"
        aria-label={`Swatch of ${hex}`}
      />
      <ul className="grid gap-2">
        {[hex, rgb, hsl].map((value) => (
          <li key={value} className="flex items-center justify-between gap-3">
            <code className="font-mono text-sm">{value}</code>
            <CopyButton text={value} />
          </li>
        ))}
      </ul>
    </div>
  );
}
