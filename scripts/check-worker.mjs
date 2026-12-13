// Run after Vite, before uploading any files to Workers Static Assets.
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
const config = JSON.parse(readFileSync(join(root, 'wrangler.jsonc'), 'utf8'));
assert.match(config.name, /^[a-z0-9][a-z0-9-]*$/);
assert.equal(config.assets?.directory, './dist');
assert.equal(config.assets.not_found_handling, 'single-page-application');
assert(!config.pages_build_output_dir, 'This is a Worker, not a Pages project.');
assert.equal(config.main, 'worker/index.ts');
assert.equal(config.keep_vars, true);
assert.deepEqual(config.assets.run_worker_first, ['/api/site-links.json']);

const dist = resolve(root, config.assets.directory);
const files = new Set();
function walk(directory) {
  for (const entry of readdirSync(directory, { withFileTypes: true })) {
    const filename = join(directory, entry.name);
    assert(!entry.isSymbolicLink(), `Unexpected symlink in static assets: ${filename}`);
    // Public files are copied verbatim. Fail closed on accidental local secrets.
    assert(!/^(?:\.env|\.dev\.vars|\.npmrc|\.git|\.wrangler)(?:\.|$)|\.(?:pem|key|p12|pfx)$/i.test(entry.name),
      `Unexpected private file in static assets: ${filename}`);
    if (entry.isDirectory()) {
      walk(filename);
      continue;
    }
    assert(entry.isFile() && statSync(filename).size <= 25 * 1024 * 1024, `Invalid or oversized asset: ${filename}`);
    files.add(relative(dist, filename).replaceAll('\\', '/'));
  }
}
walk(dist);
assert(files.size <= 20000, 'Worker asset count exceeds the Free plan limit.');
for (const name of ['index.html', 'manifest.webmanifest', 'sw.js', '_headers', 'starforge-conductor-v2.svg']) {
  assert(files.has(name), `Missing build output: ${name}`);
}
const sw = readFileSync(join(dist, 'sw.js'), 'utf8');
for (const name of ['index.html', 'images/nova-line.svg', 'images/nova-express.svg', 'starforge-cap-v2.svg', 'favicon.ico', 'apple-touch-icon.png', 'starforge-conductor-v2.svg']) {
  assert(files.has(name) && sw.includes(JSON.stringify(name)), `Missing offline asset: ${name}`);
}
const html = readFileSync(join(dist, 'index.html'), 'utf8');
assert(html.includes('id="app"') && /<script[^>]*src="\/assets\/[^"]+\.js"/.test(html), 'No bundled app entry found.');
for (const [, url] of html.matchAll(/(?:src|href)="(\/[^"]*)"/g)) {
  const file = url.slice(1).split(/[?#]/)[0];
  if (file) {
    assert(files.has(file), `Broken entry asset: ${url}`);
  }
}
const manifest = JSON.parse(readFileSync(join(dist, 'manifest.webmanifest'), 'utf8'));
assert.equal(manifest.start_url, '/', 'Remove the BASE_URL override for a root-hosted Worker.');
assert.equal(manifest.scope, '/', 'The PWA must be scoped to this Worker.');
assert(manifest.icons?.length, 'Missing PWA icons.');
for (const icon of manifest.icons) {
  const name = icon.src.replace(/^\//, '');
  assert(files.has(name) && sw.includes(JSON.stringify(name)), `Missing installed or offline icon: ${icon.src}`);
  if (icon.type === 'image/png') {
    const png = readFileSync(join(dist, name));
    assert.equal(png.subarray(0, 8).toString('hex'), '89504e470d0a1a0a', `Expected PNG: ${icon.src}`);
    assert.equal(`${png.readUInt32BE(16)}x${png.readUInt32BE(20)}`, icon.sizes, `Wrong icon size: ${icon.src}`);
  }
}
assert(manifest.icons.some(icon => icon.purpose === 'maskable' && icon.sizes === '512x512'), 'Missing 512px maskable icon.');
console.log(`Workers Static Assets: ${files.size} files checked, including the SPA entry and PWA icons.`);
