// @vitest-environment node
import { describe, expect, it } from 'vitest';
import { decryptAuthenticated, encryptAuthenticated } from './authenticated-encryption';

describe('authenticated encryption', () => {
  it('freshly encrypts the same UTF-8 text and decrypts it without data loss', async () => {
    const a = await encryptAuthenticated('星轨 🚀\ntext', 'for synthetic testing only');
    const b = await encryptAuthenticated('星轨 🚀\ntext', 'for synthetic testing only');
    expect(a).toMatch(/^sf1\./);
    expect(a).not.toBe(b);
    expect(await decryptAuthenticated(a, 'for synthetic testing only')).toBe('星轨 🚀\ntext');
    await expect(decryptAuthenticated(a, 'a different value')).rejects.toThrow();
  });

  it('rejects altered envelopes and unsupported input', async () => {
    const good = await encryptAuthenticated('synthetic test', 'demo string');
    const fields = good.split('.');
    fields[3] = (fields[3][0] === 'A' ? 'B' : 'A') + fields[3].slice(1);
    await expect(decryptAuthenticated(fields.join('.'), 'demo string')).rejects.toThrow();
    await expect(decryptAuthenticated('bad', 'demo string')).rejects.toThrow('Unsupported envelope');
    await expect(encryptAuthenticated('a'.repeat(1024 * 1024 + 1), 'demo string')).rejects.toThrow('size');
  });
});
