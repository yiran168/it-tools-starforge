import { expect, it } from 'vitest';
import { parseAgent } from './user-agent-parser.service';

it('accepts a header and a raw agent, ignoring empty or multiline values', () => {
  const ua = 'Mozilla/5.0 (X11; Linux x86_64; rv:120.0) Gecko/20100101 Firefox/120.0';
  expect(parseAgent(`user-Agent: ${ua} `)).toEqual(parseAgent(ua));
  expect(parseAgent(ua)?.browser.name).toBe('Firefox');
  for (const value of ['', 'User-Agent:  ', 'first\nsecond']) {
    expect(parseAgent(value)).toBeUndefined();
  }
});
