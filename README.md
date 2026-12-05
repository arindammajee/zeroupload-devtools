# DevTools

A free, open-source workbench for software engineers, data analysts, and ML researchers. Every tool runs in the browser. There is no account, no upload, and no usage limit.

The name, tagline, canonical URL, and social links are placeholders. Change them in [`src/config/site.ts`](src/config/site.ts).

Built by Arindam Majee, a software engineer at Amazon AI. This is an independent project.

## Run it locally

Node.js 22.23.4 or newer.

```bash
npm install
npm test
npm run dev
```

The dev server prints a local URL. `npm run build` typechecks and writes a static site to `dist/`. `npm run preview` serves that folder.

## What is in the box

| Audience | Tools |
| --- | --- |
| Dev | JSON formatter, case converter, color converter, Base64, URL encode, JWT decoder, hash generator, UUID, password, QR code, lorem ipsum, diff, regex tester, word counter, Unix timestamp |
| Data | CSV viewer, JSON ↔ CSV, SQL on a local CSV |
| AI / ML | Token counter, VRAM estimator |

The SQL tool is the one exception to “no network.” The first query downloads DuckDB-WASM from jsDelivr (about 40 MB). The CSV is not part of that request, and later queries in the same tab stay local. The binary is not in the site build because it is larger than a single file Cloudflare Pages will accept. See the SQL page for the same note.

Token counts and VRAM figures are estimates. The pages say so.

## Add a tool

Adding a tool is three files and one registry object. The route, the sitemap, and the home-page listing come from the registry.

1. Put pure functions in `src/lib/tools/<name>.ts` and cover them from `src/lib/tools/core.test.ts` or a new `*.test.ts`. Keep I/O out of this file so the tests stay in Node.
2. Add `src/components/tools/widgets/<Component>.tsx` with a default export. The widget is loaded only on its own page.
3. Append an object to the `tools` array in `src/lib/registry.ts`:
   - `slug` — the URL, such as `cron-explainer`
   - `name`, `description`, `keywords`
   - `audience` — `dev`, `data`, or `ai`
   - `category` — one of the ids in `categories`, and that category’s audience must match
   - `component` — the widget file name without `.tsx`
   - `howTo` — at least three steps
   - `faqs` — at least three questions, which are also emitted as FAQPage JSON-LD
   - `wide` — optional, for tools that need a wide table

`npm test` checks that every `component` file exists, that slugs are unique, and that the sitemap lists every tool. `npm run build` fails on type errors.

If the tool needs a new category, add it to `categories` in the same file. Do not create a new page file.

## Deploy as static files

`npm run build` writes `dist/`. Upload that directory. No server, no environment variables, and no adapter.

- **Cloudflare Pages.** Build command `npm run build`, output directory `dist`. The 404 page is `dist/404.html`.
- **Vercel.** Framework preset Astro, or the same build command and output directory. Do not add a serverless function.
- **GitHub Pages.** Build with `base` in `src/config/site.ts` set to `/<repository>/` for a project site, and set `url` to the public origin. Publish the `dist/` directory.

Set `url` to the real origin before you deploy so canonical links, Open Graph tags, the sitemap, and `robots.txt` use it. Leave `base` as `/` on a root domain.

This repo does not deploy itself and does not call a paid service.

## Privacy

Tool logic is client-side. The site does not include an analytics script. The only request a tool makes is the optional DuckDB download described above.

## Credits

The line diff uses a Myers implementation adapted from [Toolspace](https://github.com/Anshs-12/toolspace) (MIT, Copyright (c) 2026 anshx12). Details are in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md). The copy, layout, and visual design of this site are original.

Ideas for the next batch are in [ROADMAP.md](ROADMAP.md).

## License

[MIT](LICENSE). Copyright (c) 2026 Arindam Majee.
