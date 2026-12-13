import { describe, expect, it } from 'vitest';
import { siteLinksResponse } from '../worker/index';
import { sanitizeSiteLinks, siteLinksPath } from './site-links';

describe('public site links', () => {
  const endpoint = `https://it-tools.example${siteLinksPath}`;
  const env = {
    GITHUB_REPO_URL: 'https://github.com/example/starforge/',
    SPONSOR_URL: 'https://ko-fi.com/example',
    X_URL: 'https://twitter.com/example/',
    PRIVATE_TOKEN: 'never include this value',
  };

  it('returns only the three public settings, normalized and uncached', async () => {
    const response = siteLinksResponse(new Request(endpoint), env);
    expect(response.headers.get('cache-control')).toBe('no-store');
    expect(await response.json()).toEqual({
      github: 'https://github.com/example/starforge',
      sponsor: 'https://ko-fi.com/example',
      x: 'https://x.com/example',
    });
  });

  it.each(['javascript:alert(1)', 'http://example.org/', 'https://user:pass@example.org/', '//example.org', 'https://example.org:8080'])('rejects unsafe URLs: %s', (url) => {
    expect(sanitizeSiteLinks({ sponsor: url, github: url, x: url })).toEqual({});
  });

  it('rejects misleading hosts and subpages', () => {
    expect(sanitizeSiteLinks({ github: 'https://github.com.example.org/example/repo', x: 'https://x.com/example/status/123' })).toEqual({});
    expect(sanitizeSiteLinks({ github: 'https://github.com/example/repo/issues', x: 'https://x.com/example?token=private' })).toEqual({});
  });

  it('uses an empty config when none is set, handles HEAD, and rejects other methods', async () => {
    expect(await siteLinksResponse(new Request(endpoint), {}).json()).toEqual({});
    expect(await siteLinksResponse(new Request(endpoint, { method: 'HEAD' }), env).text()).toBe('');
    expect(siteLinksResponse(new Request(endpoint, { method: 'POST' }), env).status).toBe(405);
    expect(siteLinksResponse(new Request(`${endpoint}/other`), env).status).toBe(404);
  });
});
