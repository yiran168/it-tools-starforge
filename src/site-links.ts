export const siteLinksPath = '/api/site-links.json';

export interface SiteLinks {
  github?: string
  sponsor?: string
  x?: string
}

function publicUrl(value: unknown) {
  if (typeof value !== 'string' || value.length > 2048 || !/^https:\/\//i.test(value.trim())) {
    return undefined;
  }
  try {
    const url = new URL(value.trim());
    return url.protocol === 'https:' && !url.username && !url.password && !url.port && url.hostname.includes('.') ? url : undefined;
  }
  catch {
    return undefined;
  }
}

export function sanitizeSiteLinks({ github, sponsor, x }: { [K in keyof SiteLinks]: unknown }): SiteLinks {
  const result: SiteLinks = {};
  const repo = publicUrl(github);
  if (repo?.hostname === 'github.com' && /^\/[\w-]+\/[\w.-]+\/?$/.test(repo.pathname) && !repo.search && !repo.hash) {
    result.github = repo.origin + repo.pathname.replace(/\/$/, '');
  }
  const support = publicUrl(sponsor);
  if (support) {
    result.sponsor = support.href;
  }
  const profile = publicUrl(x);
  if (profile && ['x.com', 'twitter.com', 'www.x.com', 'www.twitter.com'].includes(profile.hostname)
    && /^\/[a-z\d_]{1,15}\/?$/i.test(profile.pathname) && !profile.search && !profile.hash) {
    result.x = `https://x.com${profile.pathname.replace(/\/$/, '')}`;
  }
  return result;
}
