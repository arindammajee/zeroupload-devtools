import { decodeToBytes, encodeUtf8 } from './base64';

export interface JwtTimeClaim {
  name: string;
  seconds: number;
  iso: string;
}

export type ExpiryStatus =
  | { kind: 'empty' }
  | { kind: 'none'; detail: string }
  | { kind: 'not-yet'; nbf: number; iso: string }
  | { kind: 'expired'; exp: number; iso: string }
  | { kind: 'valid'; exp: number; iso: string };

export interface JwtSuccess {
  ok: true;
  headerText: string;
  payloadText: string;
  signature: string;
  times: JwtTimeClaim[];
  expiry: ExpiryStatus;
}

export interface JwtFailure {
  ok: false;
  error: string;
}

const TIME_CLAIMS = ['exp', 'iat', 'nbf'] as const;

export function decodeJwt(token: string, now = Date.now()): JwtSuccess | JwtFailure {
  const trimmed = token.trim();
  if (!trimmed) return { ok: false, error: 'Paste a token to decode it.' };
  const parts = trimmed.split('.');
  if (parts.length < 2 || parts.length > 3) {
    return { ok: false, error: 'A JWT has two dots and three segments: header, payload, and signature.' };
  }
  const [headerPart, payloadPart, signature = ''] = parts;
  let header: unknown;
  let payload: unknown;
  try {
    header = JSON.parse(new TextDecoder().decode(decodeToBytes(headerPart ?? '', true)));
    payload = JSON.parse(new TextDecoder().decode(decodeToBytes(payloadPart ?? '', true)));
  } catch {
    return { ok: false, error: 'The header or payload is not Base64url-encoded JSON.' };
  }
  const times: JwtTimeClaim[] = [];
  if (payload && typeof payload === 'object') {
    const record = payload as Record<string, unknown>;
    for (const name of TIME_CLAIMS) {
      const value = record[name];
      if (typeof value === 'number' && Number.isFinite(value)) {
        times.push({ name, seconds: value, iso: new Date(value * 1000).toISOString() });
      }
    }
  }
  return {
    ok: true,
    headerText: JSON.stringify(header, null, 2),
    payloadText: JSON.stringify(payload, null, 2),
    signature,
    times,
    expiry: expiryStatus(payload, now),
  };
}

function expiryStatus(payload: unknown, now: number): ExpiryStatus {
  if (!payload || typeof payload !== 'object') return { kind: 'none', detail: 'The payload is not an object.' };
  const record = payload as Record<string, unknown>;
  const nbf = record.nbf;
  if (typeof nbf === 'number' && Number.isFinite(nbf) && now < nbf * 1000) {
    return { kind: 'not-yet', nbf, iso: new Date(nbf * 1000).toISOString() };
  }
  const exp = record.exp;
  if (typeof exp !== 'number' || !Number.isFinite(exp)) {
    return { kind: 'none', detail: 'This payload has no numeric exp claim.' };
  }
  const iso = new Date(exp * 1000).toISOString();
  if (now >= exp * 1000) return { kind: 'expired', exp, iso };
  return { kind: 'valid', exp, iso };
}

export function sampleToken(payload: Record<string, unknown>, signature = 'not-verified'): string {
  const header = encodeUtf8(JSON.stringify({ alg: 'HS256', typ: 'JWT' }), true);
  const body = encodeUtf8(JSON.stringify(payload), true);
  return `${header}.${body}.${signature}`;
}
