import { describe, expect, it, vi } from 'vitest';
import { goatcounterTotalUrl, resolveAnalytics, visitorBannerUrl } from '../config/analytics';
import {
  formatVisitorCount,
  isPublicVisitorCounterUrl,
  loadVisitorCount,
  parseVisitorCount,
  visitorCountCacheKey,
  visitorCountCacheTtlMs,
  visitorCountRequest,
  type VisitorCacheStore,
  type VisitorCountResponse,
} from './visitors';

function memoryCache(): VisitorCacheStore & { map: Map<string, string> } {
  const map = new Map<string, string>();
  return {
    map,
    get(key) {
      return map.get(key) ?? null;
    },
    set(key, value) {
      map.set(key, value);
    },
  };
}

function jsonResponse(status: number, body: unknown): VisitorCountResponse {
  return {
    status,
    json: async () => body,
  };
}

describe('visitor counter URL', () => {
  it('derives the public total from the analytics site code', () => {
    const config = resolveAnalytics({});
    expect(config.goatcounterCode).toBe('zeroupload');
    expect(goatcounterTotalUrl(config.goatcounterCode)).toBe('https://zeroupload.goatcounter.com/counter/TOTAL.json');
    expect(visitorBannerUrl({})).toBe('https://zeroupload.goatcounter.com/counter/TOTAL.json');
    expect(visitorBannerUrl({ GOATCOUNTER_CODE: 'Other-Code' })).toBe(
      'https://other-code.goatcounter.com/counter/TOTAL.json',
    );
    expect(isPublicVisitorCounterUrl(visitorBannerUrl({}) ?? '')).toBe(true);
  });

  it('omits the banner when analytics is disabled or the code is not a site code', () => {
    expect(visitorBannerUrl({ GOATCOUNTER_CODE: '' })).toBeNull();
    expect(visitorBannerUrl({ GOATCOUNTER_CODE: '   ' })).toBeNull();
    expect(goatcounterTotalUrl('')).toBeNull();
    expect(goatcounterTotalUrl('../zeroupload')).toBeNull();
    expect(goatcounterTotalUrl('https://evil.example/counter/TOTAL.json')).toBeNull();
    expect(isPublicVisitorCounterUrl('http://zeroupload.goatcounter.com/counter/TOTAL.json')).toBe(false);
    expect(isPublicVisitorCounterUrl('https://zeroupload.goatcounter.com/counter/total.json')).toBe(false);
    expect(isPublicVisitorCounterUrl('https://zeroupload.goatcounter.com/counter/TOTAL.json?x=1')).toBe(false);
    expect(isPublicVisitorCounterUrl('https://user:pass@zeroupload.goatcounter.com/counter/TOTAL.json')).toBe(false);
    expect(isPublicVisitorCounterUrl('https://evil.example/counter/TOTAL.json')).toBe(false);
  });
});

describe('formatVisitorCount', () => {
  it('keeps GoatCounter’s formatted count and describes a site-wide total', () => {
    expect(formatVisitorCount('1,234')).toEqual({
      count: '1,234',
      text: '1,234 visits so far · Nothing leaves your browser',
    });
    expect(formatVisitorCount('12,345').text).toBe('12,345 visits so far · Nothing leaves your browser');
    expect(formatVisitorCount('1')).toEqual({
      count: '1',
      text: '1 visit so far · Nothing leaves your browser',
    });
    expect(formatVisitorCount('0').text).toBe('0 visits so far · Nothing leaves your browser');
    expect(formatVisitorCount('1.234').text).toBe('1.234 visits so far · Nothing leaves your browser');
  });
});

describe('parseVisitorCount', () => {
  it('reads the count string and ignores count_unique', () => {
    expect(parseVisitorCount({ count: '1,234', count_unique: '9' })).toBe('1,234');
    expect(parseVisitorCount({ count: ' 12,345 ' })).toBe('12,345');
    expect(parseVisitorCount({ count_unique: '1,234' })).toBeNull();
    expect(parseVisitorCount({ count: 1234 })).toBeNull();
    expect(parseVisitorCount({ count: '' })).toBeNull();
    expect(parseVisitorCount({ count: '<script>' })).toBeNull();
    expect(parseVisitorCount({ count: '12.5' })).toBeNull();
    expect(parseVisitorCount(null)).toBeNull();
    expect(parseVisitorCount('1,234')).toBeNull();
  });
});

describe('loadVisitorCount', () => {
  const url = 'https://zeroupload.goatcounter.com/counter/TOTAL.json';
  const now = 1_700_000_000_000;

  it('fetches with no credentials and formats a 200 body', async () => {
    const cache = memoryCache();
    const fetchImpl = vi.fn(async () => jsonResponse(200, { count: '12,345', count_unique: '12,345' }));
    const display = await loadVisitorCount({ url, now, cache, fetchImpl });
    expect(display).toEqual({
      count: '12,345',
      text: '12,345 visits so far · Nothing leaves your browser',
    });
    expect(fetchImpl).toHaveBeenCalledOnce();
    expect(fetchImpl).toHaveBeenCalledWith(url, visitorCountRequest);
    expect(visitorCountRequest.credentials).toBe('omit');
    expect(cache.map.get(visitorCountCacheKey(url))).toBe(JSON.stringify({ count: '12,345', storedAt: now }));
  });

  it('hides the banner on 400, 403, 404, other non-200 responses, and network or JSON failures', async () => {
    for (const status of [400, 403, 404, 204, 401, 429, 500]) {
      const cache = memoryCache();
      const fetchImpl = vi.fn(async () => jsonResponse(status, { error: 'nope', count: '9' }));
      expect(await loadVisitorCount({ url, now, cache, fetchImpl })).toBeNull();
      expect(cache.map.size).toBe(0);
    }

    const thrown = vi.fn(async () => {
      throw new Error('network down');
    });
    expect(await loadVisitorCount({ url, now, fetchImpl: thrown })).toBeNull();

    const badJson = vi.fn(
      async (): Promise<VisitorCountResponse> => ({
        status: 200,
        json: async () => {
          throw new SyntaxError('not json');
        },
      }),
    );
    expect(await loadVisitorCount({ url, now, fetchImpl: badJson })).toBeNull();
    expect(await loadVisitorCount({ url, now, fetchImpl: vi.fn(async () => jsonResponse(200, { count: 12 })) })).toBeNull();
    expect(await loadVisitorCount({ url: null, fetchImpl: vi.fn() })).toBeNull();
    expect(await loadVisitorCount({ url: 'https://evil.example/counter/TOTAL.json', fetchImpl: vi.fn() })).toBeNull();
  });

  it('reuses a session cache for 10 minutes and refetches when it is stale or broken', async () => {
    expect(visitorCountCacheTtlMs).toBe(10 * 60 * 1000);
    const cache = memoryCache();
    const key = visitorCountCacheKey(url);
    cache.set(key, JSON.stringify({ count: '8,888', storedAt: now - visitorCountCacheTtlMs + 1 }));
    const fresh = vi.fn();
    expect(await loadVisitorCount({ url, now, cache, fetchImpl: fresh })).toEqual({
      count: '8,888',
      text: '8,888 visits so far · Nothing leaves your browser',
    });
    expect(fresh).not.toHaveBeenCalled();

    cache.set(key, JSON.stringify({ count: '8,888', storedAt: now - visitorCountCacheTtlMs }));
    const stale = vi.fn(async () => jsonResponse(200, { count: '9,000', count_unique: '9,000' }));
    expect((await loadVisitorCount({ url, now, cache, fetchImpl: stale }))?.count).toBe('9,000');
    expect(stale).toHaveBeenCalledOnce();

    cache.set(key, '{');
    const broken = vi.fn(async () => jsonResponse(200, { count: '3' }));
    expect((await loadVisitorCount({ url, now, cache, fetchImpl: broken }))?.text).toBe(
      '3 visits so far · Nothing leaves your browser',
    );

    cache.set(key, JSON.stringify({ count: '4', storedAt: now + 1 }));
    const future = vi.fn(async () => jsonResponse(404, {}));
    expect(await loadVisitorCount({ url, now, cache, fetchImpl: future })).toBeNull();
    expect(future).toHaveBeenCalledOnce();
  });

  it('still shows a count when session storage throws', async () => {
    const cache: VisitorCacheStore = {
      get() {
        throw new Error('blocked');
      },
      set() {
        throw new Error('quota');
      },
    };
    const fetchImpl = vi.fn(async () => jsonResponse(200, { count: '42' }));
    expect(await loadVisitorCount({ url, now, cache, fetchImpl })).toEqual({
      count: '42',
      text: '42 visits so far · Nothing leaves your browser',
    });
  });
});
