import { siteConfig } from '../config/site';

function prefixFrom(base: string): string {
  const trimmed = base.trim();
  if (trimmed === '' || trimmed === '/') return '';
  const withLead = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return withLead.replace(/\/+$/, '');
}

function splitSuffix(pathname: string): { path: string; suffix: string } {
  const match = /^([^?#]*)(.*)$/.exec(pathname);
  const raw = match?.[1] ?? '';
  const suffix = match?.[2] ?? '';
  if (raw === '' || raw === '/') return { path: '/', suffix };
  const withLead = raw.startsWith('/') ? raw : `/${raw}`;
  return { path: withLead.replace(/\/+$/, '') || '/', suffix };
}

/** In-app href that respects the deploy base path. */
export function sitePath(pathname: string, base: string = siteConfig.base): string {
  const { path, suffix } = splitSuffix(pathname);
  const prefix = prefixFrom(base);
  if (path === '/') return `${prefix}/${suffix}`;
  return `${prefix}${path}${suffix}`;
}

/** Absolute canonical URL for a site path such as `/` or `/json-formatter`. */
export function absoluteUrl(pathname: string, origin: string = siteConfig.url, base: string = siteConfig.base): string {
  return `${origin.replace(/\/$/, '')}${sitePath(pathname, base)}`;
}
