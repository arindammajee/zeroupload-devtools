# ZeroUpload

**Developer tools that never leave your browser.**

[![CI](https://github.com/arindammajee/zeroupload-devtools/actions/workflows/ci.yml/badge.svg)](https://github.com/arindammajee/zeroupload-devtools/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-0d5c4d)](LICENSE)
[![Runs in the browser](https://img.shields.io/badge/runs-in%20your%20browser-0d5c4d)](https://arindammajee.com/zeroupload-devtools/)

ZeroUpload is a free, open-source workbench for software engineers, data analysts, and ML researchers. Format a payload, profile a spreadsheet, or estimate a model. There is no account, no upload, and no usage limit.

Until [zeroupload.dev](https://zeroupload.dev) is registered, the live site is [arindammajee.com/zeroupload-devtools](https://arindammajee.com/zeroupload-devtools/). The name, tagline, and social links are in [`src/config/site.ts`](src/config/site.ts). The canonical origin and base path are in [`src/config/deploy.ts`](src/config/deploy.ts).

Built by [Arindam Majee](https://github.com/arindammajee), a software engineer at Amazon AI. This is an independent project.

![ZeroUpload home page](docs/home-light.png)

## Tools

### Dev

JSON formatter, case converter, color converter, Base64, URL encode, URL parser, JWT decoder, hash generator, UUID (v4 and v7), password generator, QR code, lorem ipsum, diff checker, regex tester, word counter, Unix timestamp, cron explainer.

### Data

CSV viewer (sort, filter, column summary), JSON ↔ CSV, SQL on a local CSV, JSON tree viewer, descriptive statistics (with histogram).

### AI / ML

Token counter, VRAM estimator, training memory estimator (full, LoRA, QLoRA), and RAG chunk splitter. All are labeled as estimates. The token count is a heuristic, not a model tokenizer. Memory figures leave out exact activations and allocator noise.

## Privacy

Every tool runs in the tab you already have open. Text you paste and files you open are not sent to a server. There is no account. Nothing you put into a tool is uploaded.

The site counts anonymous page views with [GoatCounter](https://www.goatcounter.com/). The count uses no cookies and no personal data. The script sends the page path only. Query strings, hashes, and tool input are not part of that request. Counting is skipped when the browser sets Do Not Track (`navigator.doNotTrack === '1'`) or Global Privacy Control, and on localhost. The dashboard is [https://zeroupload.goatcounter.com](https://zeroupload.goatcounter.com).

The default code is `zeroupload` (`provider: 'goatcounter'` and `goatcounterCode: 'zeroupload'` in [`src/config/site.ts`](src/config/site.ts)). The page-view endpoint is `https://zeroupload.goatcounter.com/count`. [`astro.config.ts`](astro.config.ts) reads `GOATCOUNTER_CODE` at build time and passes it to [`src/config/analytics.ts`](src/config/analytics.ts). Set another code to use a different GoatCounter site, or set it empty to emit no page-view script and no visitor strip:

```bash
GOATCOUNTER_CODE=othercode npm run build
GOATCOUNTER_CODE= npm run build
```

A strip above the navigation shows the site-wide total when the public counter is on. The page requests `https://<code>.goatcounter.com/counter/TOTAL.json` with no cookies and no page path. The JSON field `count` is a formatted string such as `1,234` (thousands separators included). `count_unique` is that same number, kept for older clients, and this site ignores it. The browser stores the string in `sessionStorage` for 10 minutes. The strip stays out of the layout until a count arrives. A failed request, a non-200 response, or a body without a formatted `count` leaves the strip hidden, so a closed counter does not open a gap.

The public counter is off until you enable it. In GoatCounter, open the site settings and turn on **Allow adding visitor counts on your website**. Until then the endpoint answers 400, 403, or 404. An empty `GOATCOUNTER_CODE` removes the strip from the HTML as well as the page-view script.

`script-src` allows `https://gc.zgo.at`. `connect-src` and `img-src` allow `https://zeroupload.goatcounter.com` (`sendBeacon` uses `connect-src`; count.js falls back to an image; the public total is a GET on that same host). If you change the code, allow `https://<code>.goatcounter.com` in [`src/config/security.ts`](src/config/security.ts) and [`public/_headers`](public/_headers).

The SQL tool is the other request that leaves the browser. The first query downloads [DuckDB-WASM](https://github.com/duckdb/duckdb-wasm) from jsDelivr (about 40 MB). The CSV is not part of that request. Later queries in the same tab reuse the engine. The binary is not in this repository or the static build, because it is larger than a single file Cloudflare Pages will accept. The page says this before you run a query.

## Local development

Node.js 22.23.4 or newer.

```bash
npm install
npm test
npm run dev
```

`npm run dev` and `npm run preview` use the same base path as the live site, so open `http://localhost:4321/zeroupload-devtools/`. `npm run typecheck` runs the Astro checker. `npm run build` typechecks and writes the static site to `dist/`.

## Add a tool

The route, the sitemap entry, and the home-page row all come from one object in [`src/lib/registry.ts`](src/lib/registry.ts). The longer checklist is in [CONTRIBUTING.md](CONTRIBUTING.md).

1. Put pure functions in `src/lib/tools/<name>.ts` and cover them with a Vitest file. Keep browser I/O out of that module.
2. Add `src/components/tools/widgets/<Component>.tsx` with a default export. It is loaded only on its own page.
3. Append an object to the `tools` array: `slug`, `name`, `description`, `keywords`, `audience` (`dev`, `data`, or `ai`), `category` (must belong to that audience), `component` (the file name without `.tsx`), at least three `howTo` steps, and at least three `faqs`. Set `wide: true` for a table or a diff.

`npm test` fails if a component file is missing, a slug is duplicated, or the sitemap drifts. Do not add a new page file.

## Deploy

`npm run build` typechecks and writes `dist/`. There is no server and no paid service.

The canonical origin and the base path come from [`src/config/deploy.ts`](src/config/deploy.ts). Astro’s `site` and `base` read that file. Optional environment variables override one build: `DEPLOY_TARGET` (`pages` or `apex`), or `SITE_URL` (origin only, no path) and `BASE_PATH`. `GOATCOUNTER_CODE` overrides the visitor-count site code. See Privacy.

### GitHub Pages (current)

The user site `arindammajee.github.io` already uses the custom domain `arindammajee.com`, so this project site is served at [https://arindammajee.com/zeroupload-devtools/](https://arindammajee.com/zeroupload-devtools/).

[`.github/workflows/deploy.yml`](.github/workflows/deploy.yml) publishes `dist/` on every push to `main`, and when you run it by hand. In the repository settings, set Pages → Build and deployment → Source to **GitHub Actions**. Do not add a `CNAME` file in this repo. The custom domain belongs to the user site. This project only occupies the `/zeroupload-devtools/` path.

[`.github/workflows/ci.yml`](.github/workflows/ci.yml) installs, typechecks, tests, and builds on pull requests and on pushes to `main`.

Pages are directories (`json-formatter/index.html`). GitHub Pages redirects `/zeroupload-devtools/json-formatter` to the trailing-slash URL and serves that index. Internal links stay extensionless (`trailingSlash: 'never'`). Favicons, icons, `og.png`, the web manifest, lazy chunks, `sitemap.xml`, and `robots.txt` all include the base path. Canonical, Open Graph, Twitter, and JSON-LD URLs use `https://arindammajee.com/zeroupload-devtools/`.

GitHub Pages ignores `public/_headers`. The same Content-Security-Policy is in a `<meta http-equiv="Content-Security-Policy">` tag, without `frame-ancestors` (a meta policy cannot set it). `script-src` allows this site, `https://cdn.jsdelivr.net` (DuckDB-WASM), and `https://gc.zgo.at` (GoatCounter). `worker-src` still allows the DuckDB worker from jsDelivr. `connect-src` allows jsDelivr and `https://zeroupload.goatcounter.com` (the page-view beacon, via `sendBeacon`, and the public visitor total). `img-src` allows that same GoatCounter host for the beacon's image fallback. Keep `public/_headers` for Cloudflare. That copy also sends `frame-ancestors 'none'`. The other headers in that file (`nosniff`, referrer, framing, permissions) have no meta equivalent, so they apply only on Cloudflare.

`public/.nojekyll` is copied into `dist/`. The Actions upload includes hidden files so it is in the artifact. The Actions deploy does not run Jekyll. The file is there so a branch publish would not drop `_astro`.

`npm run preview` serves the build at `http://localhost:4321/zeroupload-devtools/`.

### Move to zeroupload.dev

When the apex domain is ready, change one line in `src/config/deploy.ts`:

```ts
export const DEFAULT_DEPLOY_TARGET: DeployTarget = 'apex';
```

That sets the canonical origin to `https://zeroupload.dev` and the base path to `/`. No other source change is required. You can preview that build without editing the file:

```bash
DEPLOY_TARGET=apex npm run build
```

Then host `dist/` on Cloudflare Pages and attach the apex domain. Update `package.json` `"homepage"` if you want that field to match.

### Cloudflare Pages

This is the intended host for [zeroupload.dev](https://zeroupload.dev), after the one-line switch above.

| Setting | Value |
| --- | --- |
| Build command | `npm run build` |
| Build output directory | `dist` |
| Root directory | `/` |
| Node.js | 22 |
| Custom domain | `zeroupload.dev` |

`public/_headers` is copied to `dist/_headers`. Cloudflare Pages applies those headers: `nosniff`, a strict referrer policy, no framing, and a Content-Security-Policy. The policy allows this site’s own scripts and styles, the DuckDB download from `https://cdn.jsdelivr.net` (script, worker, and connect), the GoatCounter script from `https://gc.zgo.at`, and `https://zeroupload.goatcounter.com` for the page-view beacon and the public visitor total (connect and img). Pasted text is not a destination that policy allows.

Point the apex domain at the Pages project. A `www` hostname, if you add one, should redirect to the apex.

Unknown paths are served from `dist/404.html`. Any other static host can publish the same `dist/` directory. Do not add a serverless function.

## GitHub repository

Paste this into the About box on [github.com/arindammajee/zeroupload-devtools](https://github.com/arindammajee/zeroupload-devtools):

> Free developer, data, and AI tools that run entirely in your browser. Nothing is uploaded.

Suggested topics:

`developer-tools` `static-site` `astro` `typescript` `privacy` `open-source` `json` `csv` `duckdb` `webassembly` `llm` `browser`

This clone keeps Origin as `origin`. GitHub is a second remote named `github`, so a push there does not move Origin:

```bash
git remote add github https://github.com/arindammajee/zeroupload-devtools.git
git push github main
```

Create the GitHub repo empty (no README, license, or gitignore) so `main` can take this history as-is.

## Credits

The line diff uses a Myers implementation adapted from [Toolspace](https://github.com/Anshs-12/toolspace) (MIT, Copyright (c) 2026 anshx12). See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). The copy, layout, and mark are original.

The next batch of tools is sketched in [ROADMAP.md](ROADMAP.md).

## License

[MIT](LICENSE). Copyright (c) 2026 Arindam Majee.
