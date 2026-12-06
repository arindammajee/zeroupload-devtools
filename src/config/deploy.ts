/**
 * Where a build is published.
 *
 * `pages` (current): https://arindammajee.com/zeroupload-devtools/
 * `apex`:            https://zeroupload.dev/
 *
 * Change `DEFAULT_DEPLOY_TARGET` to `apex` when zeroupload.dev is the host.
 * A single build can override that without editing this file:
 * `DEPLOY_TARGET=apex`, or `SITE_URL` (origin only) and `BASE_PATH`.
 */
export const deployPresets = {
  pages: {
    url: 'https://arindammajee.com',
    base: '/zeroupload-devtools',
  },
  apex: {
    url: 'https://zeroupload.dev',
    base: '/',
  },
} as const;

export type DeployTarget = keyof typeof deployPresets;

/** Change `pages` to `apex` to publish https://zeroupload.dev at the domain root. */
export const DEFAULT_DEPLOY_TARGET: DeployTarget = 'pages';

export interface DeployConfig {
  target: DeployTarget;
  url: string;
  base: string;
}

function readEnv(env: Record<string, string | undefined>, name: string): string | undefined {
  const value = env[name];
  if (typeof value !== 'string') return undefined;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : undefined;
}

/** Origin only, with no path, query, or hash. */
export function normalizeOrigin(value: string): string {
  let url: URL;
  try {
    url = new URL(value);
  } catch {
    throw new Error(`SITE_URL must be an absolute origin. Received "${value}".`);
  }
  if (url.pathname !== '/' || url.search || url.hash) {
    throw new Error(`SITE_URL must be an origin without a path. Received "${value}". Set the path with BASE_PATH.`);
  }
  return url.origin;
}

/** Deploy prefix. `/` stays `/`. Every other value is `/segment` with no trailing slash. */
export function normalizeBase(value: string): string {
  const trimmed = value.trim();
  if (trimmed === '' || trimmed === '/') return '/';
  const withLead = trimmed.startsWith('/') ? trimmed : `/${trimmed}`;
  return withLead.replace(/\/+$/, '') || '/';
}

function deployTarget(value: string | undefined): DeployTarget {
  if (value === undefined) return DEFAULT_DEPLOY_TARGET;
  if (value === 'pages' || value === 'apex') return value;
  throw new Error(`DEPLOY_TARGET must be "pages" or "apex". Received "${value}".`);
}

export function resolveDeploy(env: Record<string, string | undefined> = process.env): DeployConfig {
  const target = deployTarget(readEnv(env, 'DEPLOY_TARGET'));
  const preset = deployPresets[target];
  const siteUrl = readEnv(env, 'SITE_URL');
  const basePath = readEnv(env, 'BASE_PATH');
  return {
    target,
    url: siteUrl ? normalizeOrigin(siteUrl) : preset.url,
    base: basePath ? normalizeBase(basePath) : preset.base,
  };
}
