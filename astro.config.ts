import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import { siteConfig } from './src/config/site';

export default defineConfig({
  site: siteConfig.url,
  base: siteConfig.base,
  trailingSlash: 'never',
  integrations: [react()],
  vite: {
    plugins: [tailwindcss()],
    ssr: {
      // The SQL tool loads DuckDB only in the browser. Keep the SSR build
      // from trying to bundle the WASM package.
      external: ['@duckdb/duckdb-wasm', 'apache-arrow'],
    },
  },
});
