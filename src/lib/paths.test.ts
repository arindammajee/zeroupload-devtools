import { describe, expect, it } from 'vitest';
import { DEFAULT_DEPLOY_TARGET, deployPresets } from '../config/deploy';
import { siteConfig } from '../config/site';
import { absoluteUrl, sitePath } from './paths';

describe('paths', () => {
  it('uses the default deploy preset when the build has not injected another target', () => {
    const preset = deployPresets[DEFAULT_DEPLOY_TARGET];
    expect(siteConfig.url).toBe(preset.url);
    expect(siteConfig.base).toBe(preset.base);
    expect(absoluteUrl('/')).toBe(`${preset.url}${preset.base === '/' ? '/' : `${preset.base}/`}`);
  });

  it('prefixes pages, anchors, and files for the GitHub Pages project path', () => {
    const base = '/zeroupload-devtools';
    const origin = 'https://arindammajee.com';
    expect(sitePath('/', base)).toBe('/zeroupload-devtools/');
    expect(sitePath('/#directory', base)).toBe('/zeroupload-devtools/#directory');
    expect(sitePath('/json-formatter', base)).toBe('/zeroupload-devtools/json-formatter');
    expect(sitePath('/favicon.svg', base)).toBe('/zeroupload-devtools/favicon.svg');
    expect(sitePath('/og.png', base)).toBe('/zeroupload-devtools/og.png');
    expect(sitePath('/site.webmanifest', base)).toBe('/zeroupload-devtools/site.webmanifest');
    expect(absoluteUrl('/', origin, base)).toBe('https://arindammajee.com/zeroupload-devtools/');
    expect(absoluteUrl('/json-formatter', origin, base)).toBe('https://arindammajee.com/zeroupload-devtools/json-formatter');
    expect(absoluteUrl('/sitemap.xml', origin, base)).toBe('https://arindammajee.com/zeroupload-devtools/sitemap.xml');
    expect(absoluteUrl('/og.png', origin, base)).toBe('https://arindammajee.com/zeroupload-devtools/og.png');
  });

  it('keeps the apex site at the domain root', () => {
    expect(sitePath('/', '/')).toBe('/');
    expect(sitePath('/json-formatter', '/')).toBe('/json-formatter');
    expect(sitePath('/#directory', '/')).toBe('/#directory');
    expect(absoluteUrl('/', 'https://zeroupload.dev', '/')).toBe('https://zeroupload.dev/');
    expect(absoluteUrl('/og.png', 'https://zeroupload.dev/', '/')).toBe('https://zeroupload.dev/og.png');
  });
});
