// Read-only smoke test against a local Wrangler instance, never a live deployment.
import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { readFileSync } from 'node:fs';
import { get } from 'node:http';
import process from 'node:process';

const port = Number(process.argv[2] ?? 8787);
assert(Number.isInteger(port) && port > 0 && port < 65536, 'Expected a local TCP port.');
const entry = readFileSync(new URL('../dist/index.html', import.meta.url), 'utf8');

async function request(path, mode = 'cors') {
  const res = await new Promise((resolve, reject) => {
    const req = get({ hostname: '127.0.0.1', port, path, headers: { 'Sec-Fetch-Mode': mode } }, resolve)
      .on('error', reject)
      .setTimeout(10000, () => req.destroy(new Error(`Wrangler timed out on ${path}`)));
  });
  const chunks = [];
  for await (const chunk of res) {
    chunks.push(chunk);
  }
  const body = Buffer.concat(chunks).toString('utf8');
  return { body, status: res.statusCode, headers: res.headers };
}

for (const path of ['/', '/json-prettify?smoke=1', '/csv-to-json', '/about']) {
  const { status, headers, body } = await request(path, 'navigate');
  assert.equal(status, 200, path);
  assert.match(headers['content-type'], /^text\/html/i);
  assert.equal(body, entry, `Unexpected SPA shell for ${path}`);
  assert.doesNotMatch(headers['cache-control'] ?? '', /immutable/i);
}
for (const mode of ['navigate', 'cors']) {
  const { status, body, headers } = await request('/assets/nonexistent-test-bundle.js', mode);
  // Wrangler versions may return the SPA entry or an ordinary miss. Neither
  // should become a year-long cache hit for an executable URL.
  assert(status === 404 || (status === 200 && body === entry), 'Unexpected missing asset response.');
  assert.doesNotMatch(headers['cache-control'] ?? '', /immutable|max-age=[1-9]/i);
  if (status === 200) {
    assert.equal(headers['x-content-type-options'], 'nosniff');
  }
}
const js = entry.match(/<script[^>]+src="(\/assets\/[^"]+\.js)"/)?.[1];
assert(js, 'Missing JavaScript entry.');
for (const [path, mime] of [
  [js, /javascript/i], ['/sw.js', /javascript/i], ['/manifest.webmanifest', /manifest\+json/i],
  ['/images/nova-line.svg', /image\/svg\+xml/i], ['/images/nova-express.svg', /image\/svg\+xml/i],
  ['/starforge-conductor-v2.svg', /image\/svg\+xml/i], ['/starforge-cap-v2.svg', /image\/svg\+xml/i],
]) {
  const { status, headers } = await request(path);
  assert.equal(status, 200, path);
  assert.match(headers['content-type'], mime, path);
  assert.equal(headers['x-content-type-options'], 'nosniff');
  if (path === '/sw.js' || path === '/manifest.webmanifest') {
    assert.match(headers['cache-control'], /no-cache/i);
  }
}
console.log('Local Worker passed: SPA routes, missing bundle, MIME types and cache headers.');
