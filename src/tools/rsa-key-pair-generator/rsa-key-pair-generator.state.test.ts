import { describe, expect, it, vi } from 'vitest';
import { useKeyPair } from './rsa-key-pair-generator.state';

const fixture = {
  publicKeyPem: 'synthetic public SPKI',
  publicKeyPkcs1: 'synthetic public PKCS1',
  privateKeyPem: 'synthetic private PKCS1',
  privateKeyPkcs8: 'synthetic private PKCS8',
};

describe('local key display using synthetic labels', () => {
  it('switches formats without generating a different pair and hides private output by default', async () => {
    const generate = vi.fn(async () => fixture);
    const state = useKeyPair(generate);
    expect(generate).not.toHaveBeenCalled();
    await state.refresh(2048);
    expect(state.publicText.value).toBe(fixture.publicKeyPem);
    expect(state.privateText.value).toBeUndefined();
    state.publicFormat.value = 'pkcs1';
    state.visible.value = true;
    expect(state.publicText.value).toBe(fixture.publicKeyPkcs1);
    expect(state.privateText.value).toBe(fixture.privateKeyPem);
    state.privateFormat.value = 'pkcs8';
    expect(state.privateText.value).toBe(fixture.privateKeyPkcs8);
    expect(generate).toHaveBeenCalledTimes(1);
    state.visible.value = false;
    expect(state.privateText.value).toBeUndefined();
    state.clear();
    expect(state.publicText.value).toBeUndefined();
  });

  it('discards delayed results after clearing and reports generation failures', async () => {
    const state = useKeyPair(async () => fixture);
    const pending = state.refresh(3072);
    expect(state.busy.value).toBe(true);
    state.clear();
    await pending;
    expect(state.publicText.value).toBeUndefined();
    expect(state.busy.value).toBe(false);
    const failed = useKeyPair(async () => {
      throw new Error('synthetic');
    });
    await failed.refresh(4096);
    expect(failed.failed.value).toBe(true);
    expect(failed.publicText.value).toBeUndefined();
  });
});
