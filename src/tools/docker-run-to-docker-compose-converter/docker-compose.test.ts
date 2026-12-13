import { expect, it } from 'vitest';
import { convertRun } from './docker-compose.service';

it('accepts a pasted prompt with continued lines and previews the image', () => {
  const result = convertRun('$ docker run --name demo \\\r\n  -p 8080:80 nginx:alpine');
  expect(result.image).toBe('nginx:alpine');
  expect(result.yaml).toContain('container_name: demo');
  expect(result.yaml).toContain('8080:80');
});

it('prevents export of missing images, malformed options, and concatenated commands', () => {
  for (const input of ['nginx', 'docker run', 'docker run -p 8080:80', 'docker run --name "demo nginx', 'docker run nginx\ndocker run alpine', 'docker run nginx && docker run alpine', 'docker run --unknown demo nginx']) {
    const result = convertRun(input);
    expect(result.yaml).toBe('');
    expect(Boolean(result.issue || result.messages.length)).toBe(true);
  }
  expect(convertRun('').issue).toBe('');
});

it('retains translation warnings without discarding usable YAML', () => {
  const result = convertRun('docker run --rm alpine');
  expect(result.messages.length).toBeGreaterThan(0);
  expect(result.yaml).toContain('image: alpine');
});
