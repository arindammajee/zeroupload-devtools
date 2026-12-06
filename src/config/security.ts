/**
 * Cloudflare applies `public/_headers` on zeroupload.dev.
 * GitHub Pages ignores that file, so the layout also emits a meta policy.
 * `frame-ancestors` is omitted there: a meta Content-Security-Policy cannot set it.
 * The jsDelivr host is the DuckDB-WASM download. The CSV never goes to that host.
 */
export const contentSecurityPolicyHeader =
  "default-src 'self'; base-uri 'self'; object-src 'none'; frame-ancestors 'none'; form-action 'self'; script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' blob: https://cdn.jsdelivr.net; style-src 'self' 'unsafe-inline'; font-src 'self'; img-src 'self' data: blob:; connect-src 'self' https://cdn.jsdelivr.net; worker-src 'self' blob: https://cdn.jsdelivr.net; child-src 'self' blob: https://cdn.jsdelivr.net";

export const contentSecurityPolicy = contentSecurityPolicyHeader.replace(" frame-ancestors 'none';", '');
