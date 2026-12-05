import { siteConfig } from '../config/site';

/** Absolute canonical URL for a site path such as `/` or `/json-formatter`. */
export function absoluteUrl(pathname: string): string {
  const origin = siteConfig.url.replace(/\/$/, '');
  if (pathname === '/' || pathname === '') return `${origin}/`;
  const path = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return `${origin}${path}`;
}

/** In-app href that respects `siteConfig.base`. */
export function sitePath(pathname: string): string {
  const env = import.meta.env?.BASE_URL ?? siteConfig.base;
  const base = env === '/' ? '' : env.replace(/\/$/, '');
  if (pathname === '/' || pathname === '') return base || '/';
  const path = pathname.startsWith('/') ? pathname : `/${pathname}`;
  return `${base}${path}`;
}
