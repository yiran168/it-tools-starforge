import { describe, expect, it, vi } from 'vitest';
import { generateKeyPair } from './rsa-key-pair-generator.service';

// Exercise routing to each serializer without generating or accessing a key.
vi.mock('node-forge/dist/prime.worker.min?url', () => ({ default: 'mock' }));
vi.mock('node-forge', () => ({
  pki: {
    rsa: {
      generateKeyPair: (_: unknown, done: (err: null, pair: object) => void) => done(null, { publicKey: 'pub', privateKey: 'priv' }),
    },
    publicKeyToPem: (key: string) => `spki:${key}`,
    publicKeyToRSAPublicKeyPem: (key: string) => `pkcs1:${key}`,
    privateKeyToPem: (key: string) => `pkcs1:${key}`,
    privateKeyToAsn1: (key: string) => `asn1:${key}`,
    wrapRsaPrivateKey: (key: string) => `wrap:${key}`,
    privateKeyInfoToPem: (key: string) => `pkcs8:${key}`,
  },
}));

describe('synthetic key export format routing', () => {
  it('keeps public and private material in separate encoders', async () => {
    expect(await generateKeyPair()).toEqual({
      publicKeyPem: 'spki:pub',
      publicKeyPkcs1: 'pkcs1:pub',
      privateKeyPem: 'pkcs1:priv',
      privateKeyPkcs8: 'pkcs8:wrap:asn1:priv',
    });
  });

  it('rejects unsupported sizes', async () => {
    await expect(generateKeyPair({ bits: 256 })).rejects.toThrow(RangeError);
  });
});
