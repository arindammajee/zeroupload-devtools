import { siteConfig } from '../config/site';
import { absoluteUrl } from './paths';
import { audiences, categories, tools, type Tool } from './registry';

function xmlEscape(value: string): string {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export function sitemapPaths(): string[] {
  return ['/', ...tools.map((tool) => `/${tool.slug}`)];
}

export function buildSitemapXml(): string {
  const urls = sitemapPaths()
    .map((path) => `  <url><loc>${xmlEscape(absoluteUrl(path))}</loc></url>`)
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
}

export function buildRobotsTxt(): string {
  const allow = siteConfig.base === '/' ? '/' : `${siteConfig.base.replace(/\/$/, '')}/`;
  return `User-agent: *\nAllow: ${allow}\n\nSitemap: ${absoluteUrl('/sitemap.xml')}\n`;
}

export function toolJsonLd(tool: Tool): unknown {
  const canonical = absoluteUrl(`/${tool.slug}`);
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': ['WebApplication', 'SoftwareApplication'],
        name: tool.name,
        applicationCategory: 'DeveloperApplication',
        operatingSystem: 'Any',
        browserRequirements: 'Requires JavaScript. All processing stays in the browser.',
        url: canonical,
        description: tool.description,
        isAccessibleForFree: true,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: 'USD',
        },
        author: {
          '@type': 'Person',
          name: siteConfig.author.name,
        },
      },
      {
        '@type': 'FAQPage',
        url: canonical,
        mainEntity: tool.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      },
    ],
  };
}

export function homeJsonLd(): unknown {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        name: siteConfig.name,
        url: absoluteUrl('/'),
        description: siteConfig.description,
        inLanguage: siteConfig.locale,
        author: {
          '@type': 'Person',
          name: siteConfig.author.name,
        },
      },
      {
        '@type': 'ItemList',
        name: `${siteConfig.name} tools`,
        itemListElement: tools.map((tool, index) => ({
          '@type': 'ListItem',
          position: index + 1,
          name: tool.name,
          url: absoluteUrl(`/${tool.slug}`),
          description: tool.description,
        })),
      },
    ],
  };
}

export function audienceLabel(id: string): string {
  return audiences.find((item) => item.id === id)?.name ?? id;
}

export function categoryLabel(id: string): string {
  return categories.find((item) => item.id === id)?.name ?? id;
}
