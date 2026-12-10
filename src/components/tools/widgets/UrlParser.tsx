import { useMemo, useState } from 'react';
import { buildUrl, parseUrl, type QueryParam } from '../../../lib/tools/urlParser';
import { Alert, CopyButton, buttonGhost, buttonPrimary, inputClass } from '../ui';

const SAMPLE_URL = 'https://api.example.com:8443/v2/search?q=browser+tools&tag=dev&tag=local&page=1#results';

export default function UrlParser() {
  const [raw, setRaw] = useState(SAMPLE_URL);
  const parsed = useMemo(() => parseUrl(raw), [raw]);

  function updatePart(patch: Partial<{ protocol: string; hostname: string; port: string; pathname: string; hash: string; params: QueryParam[] }>) {
    if (!parsed.ok) return;
    const next = {
      protocol: patch.protocol ?? parsed.parsed.protocol,
      username: parsed.parsed.username,
      password: parsed.parsed.password,
      hostname: patch.hostname ?? parsed.parsed.hostname,
      port: patch.port ?? parsed.parsed.port,
      pathname: patch.pathname ?? parsed.parsed.pathname,
      hash: patch.hash ?? parsed.parsed.hash,
      params: patch.params ?? parsed.parsed.params,
    };
    const built = buildUrl(next);
    if (built.ok) setRaw(built.href);
  }

  function updateParam(index: number, field: 'key' | 'value', nextVal: string) {
    if (!parsed.ok) return;
    const params = parsed.parsed.params.map((p, i) => (i === index ? { ...p, [field]: nextVal } : p));
    updatePart({ params });
  }

  function removeParam(index: number) {
    if (!parsed.ok) return;
    const params = parsed.parsed.params.filter((_, i) => i !== index);
    updatePart({ params });
  }

  function addParam() {
    if (!parsed.ok) return;
    updatePart({ params: [...parsed.parsed.params, { key: 'key', value: 'value' }] });
  }

  return (
    <div className="grid gap-5">
      <div className="grid gap-1.5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="url-parser-input" className="text-sm font-semibold">
            URL
          </label>
          <div className="flex gap-2">
            <CopyButton text={raw} label="Copy URL" />
            <button type="button" className={buttonGhost} onClick={() => setRaw(SAMPLE_URL)}>
              Sample
            </button>
          </div>
        </div>
        <input
          id="url-parser-input"
          className={`${inputClass} font-mono text-sm`}
          value={raw}
          onChange={(event) => setRaw(event.target.value)}
          placeholder="https://example.com/path?key=value"
          spellCheck={false}
        />
      </div>

      {!parsed.ok ? (
        <Alert>{parsed.error}</Alert>
      ) : (
        <div className="grid gap-5">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="grid gap-1.5">
              <label htmlFor="url-protocol" className="text-sm font-semibold">Protocol</label>
              <input
                id="url-protocol"
                className={`${inputClass} font-mono text-sm`}
                value={parsed.parsed.protocol}
                onChange={(e) => updatePart({ protocol: e.target.value })}
              />
            </div>
            <div className="grid gap-1.5">
              <label htmlFor="url-host" className="text-sm font-semibold">Hostname</label>
              <input
                id="url-host"
                className={`${inputClass} font-mono text-sm`}
                value={parsed.parsed.hostname}
                onChange={(e) => updatePart({ hostname: e.target.value })}
              />
            </div>
            <div className="grid gap-1.5">
              <label htmlFor="url-port" className="text-sm font-semibold">Port</label>
              <input
                id="url-port"
                className={`${inputClass} font-mono text-sm`}
                value={parsed.parsed.port}
                placeholder="(default)"
                onChange={(e) => updatePart({ port: e.target.value })}
              />
            </div>
            <div className="grid gap-1.5">
              <label htmlFor="url-path" className="text-sm font-semibold">Pathname</label>
              <input
                id="url-path"
                className={`${inputClass} font-mono text-sm`}
                value={parsed.parsed.pathname}
                onChange={(e) => updatePart({ pathname: e.target.value })}
              />
            </div>
            <div className="grid gap-1.5 sm:col-span-2">
              <label htmlFor="url-hash" className="text-sm font-semibold">Hash / fragment</label>
              <input
                id="url-hash"
                className={`${inputClass} font-mono text-sm`}
                value={parsed.parsed.hash}
                placeholder="#section"
                onChange={(e) => updatePart({ hash: e.target.value })}
              />
            </div>
          </div>

          <div className="grid gap-3 border-t border-line pt-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-serif text-xl">
                Query parameters ({parsed.parsed.params.length})
              </h2>
              <button type="button" className={buttonPrimary} onClick={addParam}>
                Add parameter
              </button>
            </div>
            {parsed.parsed.params.length === 0 ? (
              <p className="text-sm text-muted">No query parameters. Click “Add parameter” to append one.</p>
            ) : (
              <div className="grid gap-2">
                {parsed.parsed.params.map((param, index) => (
                  <div key={`${index}-${param.key}`} className="grid gap-2 sm:grid-cols-[1fr_1.5fr_auto]">
                    <input
                      aria-label={`Parameter ${index + 1} key`}
                      className={`${inputClass} font-mono text-sm`}
                      value={param.key}
                      onChange={(e) => updateParam(index, 'key', e.target.value)}
                    />
                    <input
                      aria-label={`Parameter ${index + 1} value`}
                      className={`${inputClass} font-mono text-sm`}
                      value={param.value}
                      onChange={(e) => updateParam(index, 'value', e.target.value)}
                    />
                    <button type="button" className={buttonGhost} onClick={() => removeParam(index)}>
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
