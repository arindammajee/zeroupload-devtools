import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwindcss from '@tailwindcss/vite';
import { resolveDeploy } from './src/config/deploy';

const deploy = resolveDeploy(process.env);

export default defineConfig({
  site: deploy.url,
  base: deploy.base,
  trailingSlash: 'never',
  build: {
    // GitHub Pages serves a directory's index.html. `page.html` would 404 at `/page`.
    format: 'directory',
  },
  integrations: [react()],
  vite: {
    define: {
      __ZU_SITE_URL__: JSON.stringify(deploy.url),
      __ZU_SITE_BASE__: JSON.stringify(deploy.base),
    },
    plugins: [tailwindcss()],
    ssr: {
      // The SQL tool loads DuckDB only in the browser. Keep the SSR build
      // from trying to bundle the WASM package.
      external: ['@duckdb/duckdb-wasm', 'apache-arrow'],
    },
  },
});
