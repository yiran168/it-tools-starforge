import { describe, expect, it, vi } from 'vitest';
import { useSignatureCheck } from './pdf-signature-checker.service';

// Synthetic bytes and a stub reader, never a real document or certificate.
function fixture(header = '%PDF-1.7') {
  return { arrayBuffer: async () => new TextEncoder().encode(header).buffer } as File;
}

describe('PDF reader result handling', () => {
  it('distinguishes missing, unsupported and failed signature checks', async () => {
    const read = vi.fn()
      .mockImplementationOnce(() => { throw Object.assign(new Error('cannot find subfilter'), { type: 'TYPE_PARSE' }); })
      .mockImplementationOnce(() => { throw Object.assign(new Error('synthetic'), { type: 'UNSUPPORTED_SUBFILTER' }); })
      .mockReturnValueOnce({ verified: false, error: new Error('synthetic failure') })
      .mockReturnValueOnce({ signatures: [] })
      .mockReturnValueOnce({ signatures: [{}] });
    const state = useSignatureCheck(read);
    for (const expected of ['none', 'unsupported', 'inconclusive', 'none', 'inconclusive']) {
      await state.check(fixture());
      expect(state.status.value).toBe(expected);
      expect(state.signatures.value).toEqual([]);
    }
  });

  it('separates signed-byte digest checks from issuer confidence and clears results on replacement', async () => {
    const signature = { integrity: true, authenticity: false, verified: false, expired: false, meta: { certs: [] } };
    const read = vi.fn(() => ({ signatures: [signature, { ...signature, integrity: false }] }));
    const state = useSignatureCheck(read);
    await state.check(fixture());
    expect(state.status.value).toBe('parsed');
    expect(state.integrityMatches.value).toBe(1);
    expect(state.signatures.value[0].verified).toBe(false);
    await state.check(fixture('not a document'));
    expect(state.status.value).toBe('notPdf');
    expect(state.signatures.value).toEqual([]);
    expect(read).toHaveBeenCalledTimes(1);
  });

  it('handles failed file reads and discards pending reads on clear', async () => {
    const read = vi.fn();
    const state = useSignatureCheck(read);
    const broken = fixture();
    broken.arrayBuffer = async () => {
      throw new Error('synthetic');
    };
    await state.check(broken);
    expect(state.status.value).toBe('readError');
    const pending = state.check(fixture());
    state.clear();
    await pending;
    expect(state.file.value).toBeUndefined();
    expect(state.status.value).toBe('idle');
    expect(read).not.toHaveBeenCalled();
  });
});
