import { expect, it } from 'vitest';
import { textToNatoAlphabet } from './text-to-nato-alphabet.service';

it('keeps the default spelling for ASCII and optionally reads digits', () => {
  expect(textToNatoAlphabet({ text: 'aB-19' })).toBe('Alpha Bravo - 1 9');
  expect(textToNatoAlphabet({ text: 'aB-19', spellDigits: true })).toBe('Alpha Bravo - One Nine');
});

it('does not split surrogate pairs or pronounce a base letter with a detached accent', () => {
  expect(textToNatoAlphabet({ text: 'x👩🏽‍💻e\u0301' })).toBe('X-ray 👩🏽‍💻 e\u0301');
});
