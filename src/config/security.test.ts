import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { siteConfig } from './site';
import { contentSecurityPolicy, contentSecurityPolicyHeader } from './security';

function directive(policy: string, name: string): string {
  const part = policy.split(';').map((entry) => entry.trim()).find((entry) => entry.startsWith(`${name} `));
  return part ?? '';
}

describe('content security policy', () => {
  it('matches public/_headers and drops only frame-ancestors for the meta tag', () => {
    const headers = readFileSync('public/_headers', 'utf8');
    const line = headers.split('\n').map((entry) => entry.trim()).find((entry) => entry.startsWith('Content-Security-Policy:'));
    expect(line).toBe(`Content-Security-Policy: ${contentSecurityPolicyHeader}`);
    expect(contentSecurityPolicy).toBe(contentSecurityPolicyHeader.replace(" frame-ancestors 'none';", ''));
    expect(contentSecurityPolicy).not.toContain('frame-ancestors');
    expect(contentSecurityPolicy).toContain('https://cdn.jsdelivr.net');
    expect(contentSecurityPolicy).toContain("'wasm-unsafe-eval'");
    expect(contentSecurityPolicy).toContain("worker-src 'self' blob: https://cdn.jsdelivr.net");
    expect(contentSecurityPolicy).toContain("connect-src 'self' https://cdn.jsdelivr.net");
    const goatcounterHost = `https://${siteConfig.analytics.goatcounterCode}.goatcounter.com`;
    for (const policy of [contentSecurityPolicyHeader, contentSecurityPolicy]) {
      expect(directive(policy, 'script-src')).toContain('https://gc.zgo.at');
      expect(directive(policy, 'script-src')).toContain('https://cdn.jsdelivr.net');
      expect(directive(policy, 'connect-src')).toContain(goatcounterHost);
      expect(directive(policy, 'connect-src')).toContain('https://cdn.jsdelivr.net');
      expect(directive(policy, 'img-src')).toContain(goatcounterHost);
      expect(directive(policy, 'worker-src')).not.toContain('goatcounter');
    }
  });
});
