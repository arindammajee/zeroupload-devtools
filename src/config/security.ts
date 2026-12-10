/**
 * Cloudflare applies `public/_headers` on zeroupload.dev.
 * GitHub Pages ignores that file, so the layout also emits a meta policy.
 * `frame-ancestors` is omitted there: a meta Content-Security-Policy cannot set it.
 * The jsDelivr host is the DuckDB-WASM download. The CSV never goes to that host.
 * GoatCounter's count.js loads from https://gc.zgo.at (script-src).
 * The page-view beacon is navigator.sendBeacon to https://zeroupload.goatcounter.com (connect-src).
 * The public visitor total is a credential-less GET of /counter/TOTAL.json on that same host.
 * If the beacon is blocked, count.js falls back to a 1px image on that same host (img-src).
 */
export const contentSecurityPolicyHeader =
  "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' blob: https://cdn.jsdelivr.net https://gc.zgo.at; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob: https://zeroupload.goatcounter.com; connect-src 'self' https://cdn.jsdelivr.net https://zeroupload.goatcounter.com; worker-src 'self' blob: https://cdn.jsdelivr.net; child-src 'self' blob: https://cdn.jsdelivr.net";

export const contentSecurityPolicy = contentSecurityPolicyHeader.replace(" frame-ancestors 'none';", '');
