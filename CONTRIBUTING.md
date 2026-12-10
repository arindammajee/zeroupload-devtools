# Contributing to ZeroUpload

ZeroUpload is a static site. A change belongs here when it keeps working with no account, no backend, and no upload of the user’s text or files.

## Set up

Node.js 22.23.4 or newer.

```bash
git clone https://github.com/arindammajee/zeroupload-devtools.git
cd zeroupload-devtools
npm install
npm test
npm run dev
```

The dev server uses the same base path as the live site. Open `http://localhost:4321/zeroupload-devtools/`.

Before you open a pull request:

```bash
npm run typecheck
npm test
npm run build
```

`npm run build` writes `dist/` and fails on type errors.

## Add a tool

You do not add a route file. The registry generates the page, the sitemap entry, and the home-page row.

1. **Logic.** Add `src/lib/tools/<name>.ts` with pure functions. Inputs and outputs should be plain data. Do not read `window`, `document`, or the network in this file.
2. **Tests.** Add cases next to the other Vitest files, usually `src/lib/tools/core.test.ts` or `src/lib/tools/<name>.test.ts`. Cover the happy path and one failure (bad input, empty input, a known vector).
3. **Interface.** Add `src/components/tools/widgets/<Component>.tsx` with a default export. Label every control. Offer copy-to-clipboard where the result is text. If the tool opens a file, say on the page that the file stays in the tab.
4. **Registry.** Append one object to `tools` in `src/lib/registry.ts`:
   - `slug`: the URL, such as `cron-explainer`
   - `name`, `description` (one or two sentences, under 180 characters), `keywords`
   - `audience`: `dev`, `data`, or `ai`
   - `category`: an id from `categories` whose `audience` matches
   - `component`: the widget file name without `.tsx`
   - `howTo`: at least three steps that match the labels in the widget
   - `faqs`: at least three questions. These are rendered on the page and emitted as FAQPage JSON-LD, so the visible text and the structured data must say the same thing
   - `wide`: set `true` for a table, a diff, or anything that needs the wide column
5. **New category.** If none of the categories fit, add one object to `categories` in the same file. Keep it under Dev, Data, or AI / ML.
6. **Check.** `npm test` confirms the component file exists, the slug is unique, and the sitemap lists the tool.

The widget is code-split. `ToolHost` loads `./widgets/<Component>.tsx` by that file name, so the `component` field and the file name must match.

## What not to add

- A server route, a database, or another analytics provider. Anonymous page views are GoatCounter, configured in `src/config/site.ts` and `src/config/analytics.ts`.
- A request that sends pasted text, file contents, query strings, or hashes. The GoatCounter beacon is the page path only. The SQL tool’s DuckDB download is the other off-site request: the engine comes from jsDelivr, the table does not.
- Vendor copy, layout, or assets from another tools site. Algorithm ports are fine when `THIRD_PARTY_NOTICES.md` keeps the original copyright and license.

## Pull requests

Use a focused branch. Fill in the pull request template. Say how you checked the change (tests, and the page in a browser if the UI moved).

## Reporting bugs

Use the bug template. If the issue is a security problem, follow [SECURITY.md](SECURITY.md) instead of opening a public issue.
