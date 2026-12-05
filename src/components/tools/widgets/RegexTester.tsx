import { useMemo, useState } from 'react';
import { testRegex } from '../../../lib/tools/regex';
import { Alert, Checkbox, TextAreaField, inputClass } from '../ui';

const flags = ['g', 'i', 'm', 's', 'u', 'y'] as const;

export default function RegexTester() {
  const [pattern, setPattern] = useState('(?<word>\\w+)-(\\d+)');
  const [text, setText] = useState('id-12 and id-7');
  const [selected, setSelected] = useState<string[]>(['g']);
  const flagText = selected.join('');
  const result = useMemo(() => testRegex(pattern, flagText, text), [pattern, flagText, text]);

  function toggle(flag: string) {
    setSelected((current) => (current.includes(flag) ? current.filter((item) => item !== flag) : [...current, flag]));
  }

  return (
    <div className="grid gap-4">
      <div className="grid gap-1.5">
        <label htmlFor="regex-pattern" className="text-sm font-semibold">
          Pattern
        </label>
        <input id="regex-pattern" className={`${inputClass} font-mono`} value={pattern} onChange={(event) => setPattern(event.target.value)} spellCheck={false} />
      </div>
      <fieldset className="flex flex-wrap gap-4">
        <legend className="sr-only">Flags</legend>
        {flags.map((flag) => (
          <Checkbox key={flag} label={flag} checked={selected.includes(flag)} onChange={() => toggle(flag)} />
        ))}
      </fieldset>
      <TextAreaField label="Sample text" value={text} onChange={setText} rows={6} />
      {result.ok ? (
        <div className="grid gap-3">
          {result.warning ? <Alert tone="warn">{result.warning}</Alert> : null}
          <p className="text-sm text-muted">
            {result.matches.length} match{result.matches.length === 1 ? '' : 'es'}
            {result.truncated ? ' (stopped at 1,000)' : ''}.
          </p>
          <ol className="grid gap-2">
            {result.matches.map((match, index) => (
              <li key={`${match.index}-${index}`} className="rounded-lg border border-line bg-raised p-3 text-sm">
                <p>
                  <span className="font-semibold">Match</span> at {match.index}: <code className="font-mono">{match.match}</code>
                </p>
                {match.groups.length > 0 ? <p className="mt-1 text-muted">Groups: {match.groups.map((group) => JSON.stringify(group)).join(', ')}</p> : null}
                {Object.keys(match.named).length > 0 ? (
                  <p className="mt-1 text-muted">Named: {Object.entries(match.named).map(([key, value]) => `${key}=${value}`).join(', ')}</p>
                ) : null}
              </li>
            ))}
          </ol>
        </div>
      ) : (
        <Alert>{result.error}</Alert>
      )}
    </div>
  );
}
