import { expect, it } from 'vitest';
import { jsonToXml, xmlToJson } from './xml-conversion';

it('keeps the compact representation by default and supports expanded tags', () => {
  expect(JSON.parse(xmlToJson('<a x="123"/>'))).toEqual({ a: { _attributes: { x: '123' } } });
  expect(jsonToXml('{a:{b:{}}}', false, true, true)).toBe('<a>\n  <b></b>\n</a>');
});
it('retains interleaved tags and mixed content in ordered mode', () => {
  const value = '<r a="x &amp; y">one<a/>two<b/><a/><!--ok--></r>';
  expect(jsonToXml(xmlToJson(value, true), true)).toBe(value);
  expect(xmlToJson(value, true, true)).not.toContain('comment');
  expect(() => jsonToXml('{a:{}}', true)).toThrow();
});
