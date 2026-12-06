import { existsSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { siteConfig } from '../config/site';
import { absoluteUrl } from './paths';
import { audiences, categories, relatedTools, tools } from './registry';
import { buildRobotsTxt, buildSitemapXml, sitemapPaths } from './seo';

describe('registry', () => {
  it('lists each audience and keeps tool metadata complete', () => {
    expect(audiences.map((audience) => audience.id)).toEqual(['dev', 'data', 'ai']);
    const slugs = new Set<string>();
    for (const tool of tools) {
      expect(slugs.has(tool.slug)).toBe(false);
      slugs.add(tool.slug);
      const category = categories.find((item) => item.id === tool.category);
      expect(category?.audience).toBe(tool.audience);
      expect(tool.description.length).toBeGreaterThan(70);
      expect(tool.description.length).toBeLessThan(180);
      expect(tool.keywords.length).toBeGreaterThan(1);
      expect(tool.howTo.length).toBeGreaterThanOrEqual(3);
      expect(tool.faqs.length).toBeGreaterThanOrEqual(3);
      expect(existsSync(`src/components/tools/widgets/${tool.component}.tsx`)).toBe(true);
    }
    expect(tools.length).toBeGreaterThanOrEqual(18);
  });

  it('puts the sitemap and robots file on the registry', () => {
    const xml = buildSitemapXml();
    const allow = siteConfig.base === '/' ? '/' : `${siteConfig.base.replace(/\/$/, '')}/`;
    for (const path of sitemapPaths()) {
      expect(xml).toContain(`<loc>${absoluteUrl(path)}</loc>`);
    }
    expect(buildRobotsTxt()).toContain(`Sitemap: ${absoluteUrl('/sitemap.xml')}`);
    expect(buildRobotsTxt()).toContain(`Allow: ${allow}`);
    expect(relatedTools('json-formatter').every((tool) => tool.audience === 'dev')).toBe(true);
  });
});
