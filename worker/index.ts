import { sanitizeSiteLinks, siteLinksPath } from '../src/site-links';

interface WorkerEnv {
  GITHUB_REPO_URL?: string
  SPONSOR_URL?: string
  X_URL?: string
}

export function siteLinksResponse(request: Request, env: WorkerEnv) {
  const headers = { 'Cache-Control': 'no-store', 'X-Content-Type-Options': 'nosniff' };
  if (new URL(request.url).pathname !== siteLinksPath) {
    return new Response(null, { status: 404, headers });
  }
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    return new Response(null, { status: 405, headers: { ...headers, Allow: 'GET, HEAD' } });
  }
  const links = sanitizeSiteLinks({ github: env.GITHUB_REPO_URL, sponsor: env.SPONSOR_URL, x: env.X_URL });
  return new Response(request.method === 'HEAD' ? null : JSON.stringify(links), {
    headers: { ...headers, 'Content-Type': 'application/json; charset=utf-8' },
  });
}

export default { fetch: siteLinksResponse };
