// Limit both V8 and esbuild on shared builders, without shell-specific env syntax.
import { execFileSync } from 'node:child_process';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../', import.meta.url));
execFileSync(process.execPath, ['--max-old-space-size=2560', './node_modules/vite/bin/vite.js', 'build'], {
  cwd: root,
  stdio: 'inherit',
  env: { ...process.env, GOMAXPROCS: '2' },
});
if (!process.argv.includes('--skip-worker-check')) {
  await import('./check-worker.mjs');
}
