import type { APIRoute } from 'astro';
import { siteConfig } from '../config/site';
import { themeColorLight } from '../config/theme';
import { sitePath } from '../lib/paths';

export const GET: APIRoute = () => {
  const manifest = {
    name: siteConfig.name,
    short_name: siteConfig.name,
    description: siteConfig.description,
    start_url: sitePath('/'),
    scope: sitePath('/'),
    display: 'standalone',
    background_color: themeColorLight,
    theme_color: '#0d5c4d',
    icons: [
      {
        src: sitePath('/icon-192.png'),
        sizes: '192x192',
        type: 'image/png',
        purpose: 'any',
      },
      {
        src: sitePath('/icon-512.png'),
        sizes: '512x512',
        type: 'image/png',
        purpose: 'any',
      },
    ],
  };
  return new Response(`${JSON.stringify(manifest, null, 2)}\n`, {
    headers: { 'Content-Type': 'application/manifest+json; charset=utf-8' },
  });
};
