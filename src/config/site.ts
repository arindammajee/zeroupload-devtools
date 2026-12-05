/**
 * Site-wide settings. Change the name, tagline, URL, and social links here.
 * The theme storage key is also hardcoded in the inline script in
 * `src/layouts/BaseLayout.astro` (it has to run before the page paints).
 */
export const themeStorageKey = 'devtools-theme';

export const siteConfig = {
  name: 'DevTools',
  eyebrow: 'Engineers, analysts, and researchers',
  title: 'A local workbench for every kind of developer.',
  tagline:
    'Format a payload, profile a spreadsheet, or estimate a model — in the browser. Nothing is uploaded, and there is no account.',
  description:
    'Free open-source tools for software engineers, data analysts, and ML researchers. JSON, CSV, hashes, tokens, and GPU memory estimates run entirely in your browser.',
  url: 'https://devtools.example',
  /** Deploy path prefix. Use `/` for a root domain, or `/repo/` for GitHub project pages. */
  base: '/',
  locale: 'en',
  author: {
    name: 'Arindam Majee',
    role: 'Software engineer at Amazon AI',
  },
  social: {
    github: '',
    twitter: '',
    linkedin: '',
  },
  copyrightYear: 2026,
} as const;

export type SiteConfig = typeof siteConfig;
