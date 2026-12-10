/**
 * Anonymous page views via GoatCounter.
 *
 * The shared layout emits count.js only when the site code is non-empty.
 * The default lives on `siteConfig.analytics`. `astro.config.ts` reads
 * `GOATCOUNTER_CODE` in Node and injects `__ZU_GOATCOUNTER_CODE__`, because the
 * layout bundle does not see `process.env`. An empty value emits no script.
 *
 * The beacon is the page path only. The browser path already includes the
 * deploy base (`/zeroupload-devtools` on GitHub Pages), so this script does
 * not add or remove that prefix. Query strings and hashes are not sent.
 * Do Not Track, Global Privacy Control, and localhost skip the count.
 */
import { siteConfig } from './site';

declare const __ZU_GOATCOUNTER_CODE__: string | undefined;

const codePattern = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;

export const goatcounterScriptSrc = '//gc.zgo.at/count.js';

/** Page views only. count.js has no JSON setting that drops `location.search`, so the bootstrap clears it. */
export const goatcounterSettings = '{"no_onload":true,"no_events":true}';

export interface AnalyticsConfig {
  provider: 'goatcounter';
  goatcounterCode: string;
}

export interface GoatCounterScript {
  code: string;
  src: typeof goatcounterScriptSrc;
  endpoint: string;
  settings: typeof goatcounterSettings;
  bootstrap: string;
}

export function goatcounterEndpoint(code: string): string {
  return `https://${code}.goatcounter.com/count`;
}

/**
 * Public site-wide total. `TOTAL` is case-sensitive and has no leading slash.
 * GoatCounter answers 400, 403, or 404 until the owner enables visitor counts.
 * An empty or invalid code returns null so the page emits no banner.
 */
export function goatcounterTotalUrl(code: string): string | null {
  const site = code.trim().toLowerCase();
  if (!codePattern.test(site)) return null;
  return `https://${site}.goatcounter.com/counter/TOTAL.json`;
}

export function resolveAnalytics(env: Record<string, string | undefined> = process.env): AnalyticsConfig {
  const raw = env.GOATCOUNTER_CODE;
  const goatcounterCode = (raw === undefined ? siteConfig.analytics.goatcounterCode : raw).trim().toLowerCase();
  if (goatcounterCode !== '' && !codePattern.test(goatcounterCode)) {
    throw new Error(
      `GOATCOUNTER_CODE must be a GoatCounter site code or empty. Received "${goatcounterCode}".`,
    );
  }
  return {
    provider: 'goatcounter',
    goatcounterCode,
  };
}

/**
 * Runs before count.js. Returns null from `path` when the visit should not be
 * counted, which tells count.js to send nothing. `location.search` is copied
 * into `q` by count.js, so `get_data` is wrapped to clear it before `count()`.
 */
export const goatcounterBootstrap = `(function () {
  var nav = navigator || {};
  var host = String(location.hostname || '').toLowerCase();
  var skip =
    nav.doNotTrack === '1' ||
    nav.globalPrivacyControl === true ||
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '::1' ||
    host === '[::1]' ||
    host === '0.0.0.0';

  function pagePath() {
    var pageHref = String(location.href || '');
    var link = document.querySelector('link[rel="canonical"][href]');
    var canonicalHref = link && link.href;
    if (canonicalHref) {
      try {
        var canonical = new URL(canonicalHref, pageHref);
        var page = new URL(pageHref);
        var canonHost = canonical.hostname.replace(/^www\\./, '');
        var pageHost = page.hostname.replace(/^www\\./, '');
        if (canonHost === pageHost) return canonical.pathname || '/';
      } catch (err) {}
    }
    try {
      return new URL(pageHref).pathname || '/';
    } catch (err2) {
      return location.pathname || '/';
    }
  }

  function pageReferrer(value) {
    var raw = value || (document && document.referrer) || '';
    if (!raw) return '';
    try {
      var url = new URL(raw);
      return url.origin + url.pathname;
    } catch (err) {
      return '';
    }
  }

  window.goatcounter = {
    no_onload: true,
    no_events: true,
    path: function () {
      if (skip) return null;
      return pagePath();
    },
    referrer: function (value) {
      return pageReferrer(value);
    },
  };

  if (skip) return;

  var tries = 0;
  function arm() {
    var gc = window.goatcounter;
    if (!gc || typeof gc.get_data !== 'function' || typeof gc.count !== 'function') {
      tries += 1;
      if (tries > 50) return;
      setTimeout(arm, 200);
      return;
    }
    if (gc.__zuArmed) return;
    gc.__zuArmed = true;
    var getData = gc.get_data;
    gc.get_data = function (vars) {
      var data = getData(vars);
      if (data) data.q = '';
      return data;
    };
    gc.count();
  }

  // The count.js tag is the next element, so it is not in the document yet.
  function watch() {
    var tag = document.querySelector('script[data-goatcounter]');
    if (!tag) {
      setTimeout(watch, 0);
      return;
    }
    tag.addEventListener('load', arm);
    arm();
  }
  watch();
})();`;

function buildEnv(env: Record<string, string | undefined> | undefined): Record<string, string | undefined> {
  if (env) return env;
  if (typeof __ZU_GOATCOUNTER_CODE__ === 'string') return { GOATCOUNTER_CODE: __ZU_GOATCOUNTER_CODE__ };
  return {};
}

/** Public-counter URL for the active site code, or null when counting is disabled. */
export function visitorBannerUrl(env?: Record<string, string | undefined>): string | null {
  const counting = goatcounterScript(env);
  if (!counting) return null;
  return goatcounterTotalUrl(counting.code);
}

/** Script attributes for the shared layout, or null when counting is disabled. */
export function goatcounterScript(env?: Record<string, string | undefined>): GoatCounterScript | null {
  const config = resolveAnalytics(buildEnv(env));
  if (config.provider !== 'goatcounter' || config.goatcounterCode === '') return null;
  return {
    code: config.goatcounterCode,
    src: goatcounterScriptSrc,
    endpoint: goatcounterEndpoint(config.goatcounterCode),
    settings: goatcounterSettings,
    bootstrap: goatcounterBootstrap,
  };
}
