/**
 * Site-wide settings. The name, tagline, canonical URL, and social links live here.
 * The published origin and base path come from `src/config/deploy.ts`.
 * `astro.config.ts` injects the resolved build as `__ZU_SITE_URL__` and `__ZU_SITE_BASE__`.
 * Tests fall back to `DEFAULT_DEPLOY_TARGET`.
 *
 * The theme storage key is also passed into the inline script in
 * `src/layouts/BaseLayout.astro` (it has to run before the page paints).
 * Anonymous page views are configured under `analytics`. `src/config/analytics.ts`
 * applies a `GOATCOUNTER_CODE` override at build time. An empty code emits no script.
 */
import { DEFAULT_DEPLOY_TARGET, deployPresets } from './deploy';

declare const __ZU_SITE_URL__: string | undefined;
declare const __ZU_SITE_BASE__: string | undefined;

function injected(value: string | undefined, fallback: string): string {
  return typeof value === 'string' && value.length > 0 ? value : fallback;
}

const preset = deployPresets[DEFAULT_DEPLOY_TARGET];

export const themeStorageKey = 'zeroupload-theme';

export const siteConfig = {
  name: 'ZeroUpload',
  eyebrow: 'Engineers, analysts, and researchers',
  title: 'Developer tools that never leave your browser.',
  tagline:
    'Format a payload, profile a spreadsheet, or estimate a model. Nothing is uploaded, and there is no account.',
  description:
    'ZeroUpload is a free, open-source workbench for software engineers, data analysts, and ML researchers. Every tool runs in your browser.',
  url: injected(typeof __ZU_SITE_URL__ === 'string' ? __ZU_SITE_URL__ : undefined, preset.url),
  /** Deploy path prefix. `/zeroupload-devtools` on GitHub Pages, `/` on zeroupload.dev. */
  base: injected(typeof __ZU_SITE_BASE__ === 'string' ? __ZU_SITE_BASE__ : undefined, preset.base),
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
  /** GoatCounter site code. Empty disables the script. */
  analytics: {
    provider: 'goatcounter',
    goatcounterCode: 'zeroupload',
  },
} as const;

export type SiteConfig = typeof siteConfig;
