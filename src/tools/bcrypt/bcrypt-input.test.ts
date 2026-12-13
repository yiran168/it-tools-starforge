import { hashSync } from 'bcryptjs';
import { describe, expect, it } from 'vitest';
import { bcryptCost, utf8PasswordBytes } from './bcrypt-input';

describe('bcrypt input diagnostics', () => {
  it('counts UTF-8 bytes rather than code units', () => {
    expect(utf8PasswordBytes('🚀'.repeat(18))).toBe(72);
    expect(utf8PasswordBytes(`${'🚀'.repeat(18)}a`)).toBe(73);
  });

  it('reads a bcrypt cost before scheduling a check', () => {
    const valid = hashSync('synthetic', 4);
    expect(bcryptCost(valid)).toBe(4);
    expect(bcryptCost('not a hash')).toBeUndefined();
    expect(bcryptCost(valid.replace('$04$', '$99$'))).toBeUndefined();
  });
});
