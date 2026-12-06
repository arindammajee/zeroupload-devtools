import { describe, expect, it } from 'vitest';
import { DEFAULT_DEPLOY_TARGET, deployPresets, normalizeBase, normalizeOrigin, resolveDeploy } from './deploy';

describe('resolveDeploy', () => {
  it('follows DEFAULT_DEPLOY_TARGET when the environment is empty', () => {
    const resolved = resolveDeploy({});
    expect(resolved.target).toBe(DEFAULT_DEPLOY_TARGET);
    expect(resolved.url).toBe(deployPresets[DEFAULT_DEPLOY_TARGET].url);
    expect(resolved.base).toBe(deployPresets[DEFAULT_DEPLOY_TARGET].base);
  });

  it('publishes the GitHub Pages project path or the apex domain from one preset', () => {
    expect(resolveDeploy({ DEPLOY_TARGET: 'pages' })).toEqual({
      target: 'pages',
      url: 'https://arindammajee.com',
      base: '/zeroupload-devtools',
    });
    expect(resolveDeploy({ DEPLOY_TARGET: 'apex' })).toEqual({
      target: 'apex',
      url: 'https://zeroupload.dev',
      base: '/',
    });
  });

  it('lets SITE_URL and BASE_PATH override the preset', () => {
    expect(resolveDeploy({ SITE_URL: 'https://example.com/', BASE_PATH: 'docs/' })).toEqual({
      target: DEFAULT_DEPLOY_TARGET,
      url: 'https://example.com',
      base: '/docs',
    });
    expect(normalizeOrigin('https://zeroupload.dev')).toBe('https://zeroupload.dev');
    expect(normalizeBase('/')).toBe('/');
    expect(normalizeBase('zeroupload-devtools/')).toBe('/zeroupload-devtools');
  });

  it('rejects a path on SITE_URL and an unknown target', () => {
    expect(() => normalizeOrigin('https://arindammajee.com/zeroupload-devtools')).toThrow(/BASE_PATH/);
    expect(() => resolveDeploy({ DEPLOY_TARGET: 'cloudflare' })).toThrow(/pages/);
  });
});
