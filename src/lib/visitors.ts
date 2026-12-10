/**
 * Public visitor total for the slim banner.
 *
 * GoatCounter's counter API returns `{ count, count_unique }`. `count` is a
 * formatted string such as "1,234". `count_unique` is the same value kept for
 * old clients and is ignored. The owner must enable "Allow adding visitor
 * counts on your website" or the endpoint answers 400, 403, or 404.
 * The page URL comes from `visitorBannerUrl` in `src/config/analytics.ts`.
 */

export const visitorCountCacheTtlMs = 10 * 60 * 1000;

const storagePrefix = 'zu-visitor-total:';

/** Thousands separators GoatCounter may insert. Groups are exactly three digits. */
const formattedCount = /^(?:\d{1,3}(?:[.,\u00a0\u202f ]\d{3})+|\d{1,15})$/;

export interface VisitorCountDisplay {
  count: string;
  text: string;
}

export interface VisitorCacheStore {
  get(key: string): string | null;
  set(key: string, value: string): void;
}

export interface VisitorCountResponse {
  status: number;
  json(): Promise<unknown>;
}

export const visitorCountRequest: RequestInit = {
  method: 'GET',
  credentials: 'omit',
  cache: 'no-store',
  redirect: 'error',
  referrerPolicy: 'no-referrer',
};

export function isPublicVisitorCounterUrl(value: string): boolean {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    return false;
  }
  if (url.protocol !== 'https:' || url.username || url.password || url.port) return false;
  if (url.search !== '' || url.hash !== '') return false;
  if (url.pathname !== '/counter/TOTAL.json') return false;
  return /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.goatcounter\.com$/.test(url.hostname);
}

export function visitorCountCacheKey(url: string): string {
  return `${storagePrefix}${url}`;
}

/** Reads `count` only. A missing, numeric, or non-numeric value hides the banner. */
export function parseVisitorCount(body: unknown): string | null {
  if (!body || typeof body !== 'object') return null;
  const count = (body as { count?: unknown }).count;
  if (typeof count !== 'string') return null;
  const trimmed = count.trim();
  if (!formattedCount.test(trimmed)) return null;
  return trimmed;
}

export function formatVisitorCount(count: string): VisitorCountDisplay {
  const digits = count.replace(/\D/g, '');
  const noun = digits === '1' ? 'visit' : 'visits';
  return {
    count,
    text: `${count} ${noun} so far · Nothing leaves your browser`,
  };
}

interface CacheEntry {
  count?: unknown;
  storedAt?: unknown;
}

function readCache(raw: string | null, now: number): string | null {
  if (!raw) return null;
  let parsed: CacheEntry;
  try {
    parsed = JSON.parse(raw) as CacheEntry;
  } catch {
    return null;
  }
  if (typeof parsed.storedAt !== 'number' || !Number.isFinite(parsed.storedAt)) return null;
  if (parsed.storedAt > now) return null;
  if (now - parsed.storedAt >= visitorCountCacheTtlMs) return null;
  return parseVisitorCount({ count: parsed.count });
}

export interface LoadVisitorCountOptions {
  url: string | null;
  now?: number;
  cache?: VisitorCacheStore;
  fetchImpl?: (url: string, init: RequestInit) => Promise<VisitorCountResponse>;
}

/**
 * Banner copy, or null when the strip should stay hidden.
 * Network errors, non-200 responses, and unexpected JSON all return null and do not throw.
 */
export async function loadVisitorCount(options: LoadVisitorCountOptions): Promise<VisitorCountDisplay | null> {
  const url = options.url;
  if (!url || !isPublicVisitorCounterUrl(url)) return null;
  const now = options.now ?? Date.now();
  const key = visitorCountCacheKey(url);
  if (options.cache) {
    let raw: string | null = null;
    try {
      raw = options.cache.get(key);
    } catch {
      raw = null;
    }
    const cached = readCache(raw, now);
    if (cached) return formatVisitorCount(cached);
  }

  const fetchImpl = options.fetchImpl ?? fetch;
  let response: VisitorCountResponse;
  try {
    response = await fetchImpl(url, visitorCountRequest);
  } catch {
    return null;
  }
  if (response.status !== 200) return null;

  let body: unknown;
  try {
    body = await response.json();
  } catch {
    return null;
  }
  const count = parseVisitorCount(body);
  if (!count) return null;

  if (options.cache) {
    try {
      options.cache.set(key, JSON.stringify({ count, storedAt: now }));
    } catch {
      // Storage can be disabled. The strip still shows this response.
    }
  }
  return formatVisitorCount(count);
}
