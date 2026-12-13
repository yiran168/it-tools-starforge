import { expect, it } from 'vitest';
import { inspectIbanInput } from './iban-validator-and-parser.service';

it('normalizes separators and tracks country-specific expected lengths', () => {
  const result = inspectIbanInput('de00\u00A00000‐0000-0000 0000 00');
  expect(result.compact).toBe('DE00000000000000000000');
  expect(result.expected).toBe(22);
  expect(result.masked).toBe('DE •••• 0000');
  expect(inspectIbanInput('fr00').expected).toBe(27);
  expect(inspectIbanInput('zz00').expected).toBeUndefined();
});

it('does not silently convert letters outside ASCII or reveal short input', () => {
  expect(inspectIbanInput('DE00 ß').invalid).toBe(4);
  expect(inspectIbanInput('DE00 00').masked).toBe('••••');
  expect(inspectIbanInput('DE00 0000 0000 !').masked).toBe('••••');
});
