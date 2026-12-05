/**
 * Site-wide settings. The name, tagline, canonical URL, and social links live here.
 * The theme storage key is also passed into the inline script in
 * `src/layouts/BaseLayout.astro` (it has to run before the page paints).
 */
export const themeStorageKey = 'zeroupload-theme';

export const siteConfig = {
  name: 'ZeroUpload',
  eyebrow: 'Engineers, analysts, and researchers',
  title: 'Developer tools that never leave your browser.',
  tagline:
    'Format a payload, profile a spreadsheet, or estimate a model. Nothing is uploaded, and there is no account.',
  description:
    'ZeroUpload is a free, open-source workbench for software engineers, data analysts, and ML researchers. Every tool runs in your browser.',
  url: 'https://zeroupload.dev',
  /** Deploy path prefix. Use `/` on zeroupload.dev. */
  base: '/',
  locale: 'en',
  author: {
    name: 'Arindam Majee',
    role: 'Software engineer at Amazon AI',
  },
  social: {
    github: 'https://github.com/arindammajee/zeroupload-devtools',
    twitter: '',
    linkedin: '',
  },
  copyrightYear: 2026,
} as const;

export type SiteConfig = typeof siteConfig;
