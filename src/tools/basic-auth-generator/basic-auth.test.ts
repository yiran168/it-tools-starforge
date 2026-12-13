import { describe, expect, it } from 'vitest';
import { basicAuthorizationToken } from './basic-auth';

describe('Basic Authorization offline formatting', () => {
  it('preserves colons in the password and supports UTF-8 text', () => {
    expect(basicAuthorizationToken('alice', 'abc:def')).toBe('YWxpY2U6YWJjOmRlZg==');
    expect(basicAuthorizationToken('星轨', '')).toBe('5pif6L2oOg==');
  });
  it('rejects an ambiguous username and control characters', () => {
    expect(basicAuthorizationToken('ali:ce', 'secret')).toBeUndefined();
    expect(basicAuthorizationToken('alice', 'line\nbreak')).toBeUndefined();
  });
});
