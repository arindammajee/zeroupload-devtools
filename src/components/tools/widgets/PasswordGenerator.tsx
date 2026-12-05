import { useMemo, useState } from 'react';
import { charsetFor, generatePassword, passwordEntropy, type PasswordOptions } from '../../../lib/tools/password';
import { Alert, Checkbox, CopyButton, NumberField, buttonPrimary } from '../ui';

const initial: PasswordOptions = {
  length: 20,
  lower: true,
  upper: true,
  digits: true,
  symbols: true,
  avoidAmbiguous: true,
};

export default function PasswordGenerator() {
  const [options, setOptions] = useState(initial);
  const [password, setPassword] = useState(() => generatePassword(initial));
  const [error, setError] = useState<string | null>(null);
  const entropy = useMemo(() => {
    try {
      const { charset } = charsetFor(options);
      return passwordEntropy(options.length, charset.length);
    } catch {
      return 0;
    }
  }, [options]);

  function update(patch: Partial<PasswordOptions>) {
    setOptions((current) => ({ ...current, ...patch }));
  }

  return (
    <div className="grid gap-4">
      <NumberField label="Length" value={options.length} min={4} max={128} onChange={(length) => update({ length })} />
      <div className="flex flex-wrap gap-4">
        <Checkbox label="Lowercase" checked={options.lower} onChange={(lower) => update({ lower })} />
        <Checkbox label="Uppercase" checked={options.upper} onChange={(upper) => update({ upper })} />
        <Checkbox label="Digits" checked={options.digits} onChange={(digits) => update({ digits })} />
        <Checkbox label="Symbols" checked={options.symbols} onChange={(symbols) => update({ symbols })} />
        <Checkbox label="Avoid ambiguous characters" checked={options.avoidAmbiguous} onChange={(avoidAmbiguous) => update({ avoidAmbiguous })} />
      </div>
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          className={buttonPrimary}
          onClick={() => {
            try {
              setPassword(generatePassword(options));
              setError(null);
            } catch (caught) {
              setError(caught instanceof Error ? caught.message : 'Could not generate a password.');
            }
          }}
        >
          Generate
        </button>
        <CopyButton text={password} />
      </div>
      {error ? <Alert>{error}</Alert> : null}
      <p className="rounded-lg border border-line bg-raised px-3 py-3 font-mono text-lg break-all" aria-live="polite">
        {password}
      </p>
      <p className="text-sm text-muted">
        About {entropy.toFixed(1)} bits if each character is an independent draw. The password is not stored.
      </p>
    </div>
  );
}
