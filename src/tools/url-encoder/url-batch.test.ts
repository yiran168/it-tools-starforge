import { describe, expect, it } from 'vitest';
import { transformUrlText } from './url-batch';

describe('batch URL component conversion', () => {
  it('retains the existing whole-value encoder unless line mode is selected', () => {
    const sample = 'One +\n\n星星\r\n \r';
    expect(transformUrlText(sample, 'encode').output).toBe(encodeURIComponent(sample));
    const lines = { lines: true, form: true };
    const encoded = transformUrlText(sample, 'encode', lines);
    expect(encoded.output).toBe('One+%2B\n\n%E6%98%9F%E6%98%9F\r\n+\r');
    expect(transformUrlText(encoded.output, 'decode', lines)).toEqual({ output: sample, errors: [] });
  });

  it('distinguishes strict component encoding from form encoding', () => {
    const sample = '!\'()*~ +';
    expect(transformUrlText(sample, 'encode', { strict: true }).output).toBe('%21%27%28%29%2A~%20%2B');
    expect(transformUrlText(sample, 'encode', { strict: true, form: true }).output).toBe('%21%27%28%29*%7E+%2B');
    expect(transformUrlText('%2F%2B%20%26', 'decode', { strict: true }).output).toBe('/+ &');
  });

  it('reports malformed input by line and never mixes partial results into the output', () => {
    expect(transformUrlText('good\r\n%\r\n\r\n%FF\nend', 'decode', { lines: true })).toEqual({ output: '', errors: [2, 4] });
    expect(transformUrlText('foo\n\uD800', 'encode', { lines: true })).toEqual({ output: '', errors: [2] });
  });
});
