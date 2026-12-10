import vm from 'node:vm';
import { describe, expect, it } from 'vitest';
import { absoluteUrl } from '../lib/paths';
import {
  goatcounterBootstrap,
  goatcounterEndpoint,
  goatcounterScript,
  goatcounterTotalUrl,
  goatcounterScriptSrc,
  goatcounterSettings,
  resolveAnalytics,
} from './analytics';
import { siteConfig } from './site';

interface Visit {
  href: string;
  canonical?: string | null;
  doNotTrack?: string | null;
  globalPrivacyControl?: boolean;
  hostname?: string;
  referrer?: string;
  script?: boolean;
}

function loadVisit(visit: Visit) {
  const page = new URL(visit.href);
  const timers: Array<() => void> = [];
  let scheduled = 0;
  const listeners: Record<string, Array<() => void>> = {};
  const scriptEl = {
    addEventListener(event: string, fn: () => void) {
      listeners[event] = listeners[event] ?? [];
      listeners[event].push(fn);
    },
  };
  const sandbox = {
    URL,
    navigator: {
      doNotTrack: visit.doNotTrack ?? null,
      globalPrivacyControl: visit.globalPrivacyControl === true,
    },
    location: {
      href: visit.href,
      hostname: visit.hostname ?? page.hostname,
      pathname: page.pathname,
      search: page.search,
      hash: page.hash,
    },
    document: {
      referrer: visit.referrer ?? '',
      querySelector(selector: string) {
        if (selector === 'script[data-goatcounter]') return visit.script ? scriptEl : null;
        if (selector !== 'link[rel="canonical"][href]' || !visit.canonical) return null;
        return { href: visit.canonical };
      },
    },
    setTimeout(fn: () => void) {
      scheduled += 1;
      timers.push(fn);
      return scheduled;
    },
    window: undefined as unknown,
  };
  sandbox.window = sandbox;
  vm.createContext(sandbox);
  vm.runInContext(goatcounterBootstrap, sandbox);
  const goatcounter = (sandbox as { goatcounter?: {
    path: () => string | null;
    referrer: (value?: string) => string;
    get_data?: (vars?: unknown) => { q?: string; p?: string };
    count?: () => void;
    __zuArmed?: boolean;
  } }).goatcounter;
  if (!goatcounter) throw new Error('bootstrap did not set window.goatcounter');
  return {
    goatcounter,
    timers,
    scheduled,
    fireLoad() {
      for (const fn of listeners.load ?? []) fn();
    },
  };
}

describe('resolveAnalytics', () => {
  it('uses the site config code and GoatCounter endpoint by default', () => {
    expect(siteConfig.analytics).toEqual({ provider: 'goatcounter', goatcounterCode: 'zeroupload' });
    const config = resolveAnalytics({});
    expect(config).toEqual({ provider: 'goatcounter', goatcounterCode: 'zeroupload' });
    const script = goatcounterScript({});
    expect(script).toMatchObject({
      src: goatcounterScriptSrc,
      endpoint: 'https://zeroupload.goatcounter.com/count',
      settings: goatcounterSettings,
    });
    expect(script?.code).toBe('zeroupload');
    expect(script?.src).toBe('//gc.zgo.at/count.js');
    expect(goatcounterEndpoint('zeroupload')).toBe('https://zeroupload.goatcounter.com/count');
    expect(goatcounterTotalUrl(config.goatcounterCode)).toBe('https://zeroupload.goatcounter.com/counter/TOTAL.json');
    expect(goatcounterTotalUrl('Other-Code')).toBe('https://other-code.goatcounter.com/counter/TOTAL.json');
    expect(goatcounterTotalUrl('')).toBeNull();
    expect(goatcounterTotalUrl('https://evil.example/count')).toBeNull();
    expect(JSON.parse(goatcounterSettings)).toEqual({ no_onload: true, no_events: true });
    expect(goatcounterSettings).not.toContain('allow_local');
  });

  it('lets GOATCOUNTER_CODE override the site code', () => {
    expect(resolveAnalytics({ GOATCOUNTER_CODE: 'Other-Code' })).toEqual({
      provider: 'goatcounter',
      goatcounterCode: 'other-code',
    });
    expect(goatcounterScript({ GOATCOUNTER_CODE: 'other-code' })?.endpoint).toBe(
      'https://other-code.goatcounter.com/count',
    );
  });

  it('emits no script when the code is empty', () => {
    expect(resolveAnalytics({ GOATCOUNTER_CODE: '' }).goatcounterCode).toBe('');
    expect(resolveAnalytics({ GOATCOUNTER_CODE: '   ' }).goatcounterCode).toBe('');
    expect(goatcounterScript({ GOATCOUNTER_CODE: '' })).toBeNull();
    expect(goatcounterScript({ GOATCOUNTER_CODE: '  ' })).toBeNull();
  });

  it('rejects a code that is not a GoatCounter site code', () => {
    expect(() => resolveAnalytics({ GOATCOUNTER_CODE: 'https://evil.example/count' })).toThrow(/GOATCOUNTER_CODE/);
    expect(() => resolveAnalytics({ GOATCOUNTER_CODE: '../zeroupload' })).toThrow(/GOATCOUNTER_CODE/);
  });
});

describe('goatcounter bootstrap', () => {
  it('counts the canonical path once, including the GitHub Pages base, without query or hash', () => {
    const canonical = absoluteUrl('/json-formatter');
    expect(canonical).toBe('https://arindammajee.com/zeroupload-devtools/json-formatter');
    const visit = loadVisit({
      href: 'https://arindammajee.com/zeroupload-devtools/json-formatter/?payload=secret#section',
      canonical,
      referrer: 'https://news.example/story?utm=1#top',
    });
    expect(visit.goatcounter.path()).toBe('/zeroupload-devtools/json-formatter');
    expect(visit.goatcounter.path()).not.toBe('/json-formatter');
    expect(visit.goatcounter.path()?.match(/zeroupload-devtools/g)).toEqual(['zeroupload-devtools']);
    expect(visit.goatcounter.referrer()).toBe('https://news.example/story');
    expect(visit.goatcounter.referrer('https://other.example/from?q=1#h')).toBe('https://other.example/from');

    const www = loadVisit({
      href: 'https://arindammajee.com/zeroupload-devtools/json-formatter?q=1#h',
      canonical: 'https://www.arindammajee.com/zeroupload-devtools/json-formatter?q=1#h',
    });
    expect(www.goatcounter.path()).toBe('/zeroupload-devtools/json-formatter');
  });

  it('keeps the home page under the base and the apex site at the root', () => {
    const home = loadVisit({
      href: 'https://arindammajee.com/zeroupload-devtools/?q=secret#tools',
      canonical: absoluteUrl('/'),
    });
    expect(home.goatcounter.path()).toBe('/zeroupload-devtools/');

    const apex = loadVisit({
      href: 'https://zeroupload.dev/json-formatter?input=paste#hash',
      canonical: 'https://zeroupload.dev/json-formatter',
    });
    expect(apex.goatcounter.path()).toBe('/json-formatter');
  });

  it('uses location.pathname when the canonical host does not match, still without query or hash', () => {
    const visit = loadVisit({
      href: 'https://arindammajee.com/zeroupload-devtools/json-formatter?input=paste#hash',
      canonical: 'https://example.com/elsewhere?input=paste#hash',
    });
    expect(visit.goatcounter.path()).toBe('/zeroupload-devtools/json-formatter');
  });

  it('does not prepend the base onto a path that already has it', () => {
    expect(goatcounterBootstrap).not.toContain('zeroupload-devtools');
    const visit = loadVisit({
      href: 'https://arindammajee.com/zeroupload-devtools/json-formatter',
    });
    expect(visit.goatcounter.path()).toBe('/zeroupload-devtools/json-formatter');
  });

  it('skips Do Not Track, Global Privacy Control, and localhost', () => {
    const dnt = loadVisit({
      href: 'https://arindammajee.com/zeroupload-devtools/json-formatter',
      canonical: absoluteUrl('/json-formatter'),
      doNotTrack: '1',
    });
    expect(dnt.goatcounter.path()).toBeNull();
    expect(dnt.scheduled).toBe(0);

    const gpc = loadVisit({
      href: 'https://arindammajee.com/zeroupload-devtools/',
      canonical: absoluteUrl('/'),
      globalPrivacyControl: true,
    });
    expect(gpc.goatcounter.path()).toBeNull();
    expect(gpc.scheduled).toBe(0);

    for (const hostname of ['localhost', 'LocalHost', '127.0.0.1', '::1', '[::1]', '0.0.0.0']) {
      const local = loadVisit({
        href: 'http://localhost:4321/zeroupload-devtools/json-formatter?input=secret#hash',
        hostname,
        canonical: absoluteUrl('/json-formatter'),
      });
      expect(local.goatcounter.path()).toBeNull();
      expect(local.scheduled).toBe(0);
    }
  });

  it('still counts when Do Not Track is off and the host only contains the word localhost', () => {
    const visit = loadVisit({
      href: 'https://notlocalhost.example/zeroupload-devtools/json-formatter?q=1#h',
      hostname: 'notlocalhost.example',
      canonical: 'https://notlocalhost.example/zeroupload-devtools/json-formatter',
      doNotTrack: '0',
    });
    expect(visit.goatcounter.path()).toBe('/zeroupload-devtools/json-formatter');
    expect(visit.scheduled).toBe(1);
  });

  it('clears the query string count.js would copy into q', () => {
    const visit = loadVisit({
      href: 'https://arindammajee.com/zeroupload-devtools/json-formatter?payload=secret#hash',
      canonical: absoluteUrl('/json-formatter'),
      script: true,
    });
    const seen: Array<{ q?: string; p?: string }> = [];
    const read = () => ({
      p: '/zeroupload-devtools/json-formatter?payload=secret',
      q: '?payload=secret',
    });
    visit.goatcounter.get_data = read;
    visit.goatcounter.count = () => {
      const current = visit.goatcounter.get_data;
      if (!current) throw new Error('get_data missing');
      seen.push(current());
    };
    visit.fireLoad();
    expect(seen).toEqual([{ p: '/zeroupload-devtools/json-formatter?payload=secret', q: '' }]);
    expect(visit.goatcounter.__zuArmed).toBe(true);
    visit.fireLoad();
    expect(seen).toHaveLength(1);
  });
});
