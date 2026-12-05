import { useMemo, useState } from 'react';
import { decodeJwt, sampleToken, type ExpiryStatus } from '../../../lib/tools/jwt';
import { Alert, TextAreaField, buttonGhost } from '../ui';

const future = sampleToken({ sub: 'demo', name: 'A. River', iat: 1710000000, exp: 1893456000 });
const expired = sampleToken({ sub: 'old', exp: 1600000000 });

export default function JwtDecoder() {
  const [token, setToken] = useState(future);
  const result = useMemo(() => decodeJwt(token), [token]);
  return (
    <div className="grid gap-4">
      <div className="flex flex-wrap gap-2">
        <button type="button" className={buttonGhost} onClick={() => setToken(future)}>
          Load a sample
        </button>
        <button type="button" className={buttonGhost} onClick={() => setToken(expired)}>
          Load an expired token
        </button>
      </div>
      <TextAreaField label="Token" value={token} onChange={setToken} hint="The signature is not verified." rows={5} />
      {result.ok ? (
        <div className="grid gap-4">
          <Expiry status={result.expiry} />
          <Block title="Header" text={result.headerText} />
          <Block title="Payload" text={result.payloadText} />
          {result.times.length > 0 ? (
            <ul className="grid gap-1 text-sm">
              {result.times.map((time) => (
                <li key={time.name}>
                  <span className="font-semibold">{time.name}</span> · {time.iso}
                </li>
              ))}
            </ul>
          ) : null}
          <p className="text-sm text-muted">
            Signature segment: <code className="font-mono">{result.signature || '(empty)'}</code>
          </p>
        </div>
      ) : (
        <Alert>{result.error}</Alert>
      )}
    </div>
  );
}

function Block({ title, text }: { title: string; text: string }) {
  return (
    <div className="grid gap-1.5">
      <h2 className="text-sm font-semibold">{title}</h2>
      <pre className="overflow-x-auto rounded-lg border border-line bg-raised p-3 font-mono text-sm">{text}</pre>
    </div>
  );
}

function Expiry({ status }: { status: ExpiryStatus }) {
  if (status.kind === 'valid') return <Alert tone="ok">Expires {status.iso}. This only checks the clock, not the signature.</Alert>;
  if (status.kind === 'expired') return <Alert>Expired {status.iso}.</Alert>;
  if (status.kind === 'not-yet') return <Alert tone="warn">Not valid until {status.iso} (nbf).</Alert>;
  if (status.kind === 'none') return <Alert tone="warn">{status.detail}</Alert>;
  return null;
}
