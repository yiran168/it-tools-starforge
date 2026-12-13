import { readonly, shallowRef } from 'vue';
import { sanitizeSiteLinks, siteLinksPath } from './site-links';
import type { SiteLinks } from './site-links';

const siteLinks = shallowRef<SiteLinks>(sanitizeSiteLinks({ github: import.meta.env.VITE_GITHUB_REPO_URL || 'https://github.com/yiran168/it-tools-starforge' }));
const links = readonly(siteLinks);

export function useSiteLinks() {
  return links;
}

export async function loadSiteLinks() {
  try {
    const response = await fetch(siteLinksPath, { headers: { Accept: 'application/json' }, cache: 'no-store', redirect: 'error' });
    if (!response.ok || !response.headers.get('content-type')?.startsWith('application/json')) {
      return;
    }
    const data: unknown = await response.json();
    if (!data || typeof data !== 'object' || Array.isArray(data)) {
      return;
    }
    siteLinks.value = { ...siteLinks.value, ...sanitizeSiteLinks(data as SiteLinks) };
  }
  catch {
    // Links are optional: offline and static-only deployments still run the tools.
  }
}
