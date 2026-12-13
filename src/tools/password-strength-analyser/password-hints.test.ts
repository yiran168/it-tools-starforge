import { describe, expect, it } from 'vitest';
import { passwordHints } from './password-hints';

describe('defensive password diagnostics', () => {
  it('distinguishes Unicode characters, bytes and repeated patterns', () => {
    expect(passwordHints('星🚀星🚀')).toEqual({ length: 4, bytes: 14, ordered: false, repeated: true });
  });

  it('flags simple forward or reverse runs only at a useful minimum length', () => {
    expect(passwordHints('abcd').ordered).toBe(true);
    expect(passwordHints('lkjh').ordered).toBe(true);
    expect(passwordHints('abc').ordered).toBe(false);
    expect(passwordHints('').repeated).toBe(false);
  });
});
