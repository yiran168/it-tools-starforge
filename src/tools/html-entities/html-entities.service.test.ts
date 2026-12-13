// @vitest-environment jsdom
import { expect, it } from 'vitest';
import { decodeEntities, encodeEntities } from './html-entities.service';

it('preserves quotes, punctuation, whitespace and markup as text', () => {
  const before = Array.from(document.body.childNodes);
  const sample = '<p title="one & two">\'quoted\'</p>\r\n  ';
  expect(encodeEntities(sample)).toBe('&lt;p title=&quot;one &amp; two&quot;&gt;&#39;quoted&#39;&lt;/p&gt;\r\n  ');
  expect(decodeEntities(encodeEntities(sample))).toBe(sample);
  expect(decodeEntities(sample)).toBe(sample);
  expect(Array.from(document.body.childNodes)).toEqual(before);
});

it('handles named, decimal and hexadecimal references including emoji', () => {
  expect(decodeEntities('&copy;&nbsp;&euro; &apos; &#233; &#x1F600;')).toBe('©\u00A0€ \' é 😀');
});

it('decodes a single layer without changing incomplete or unknown references', () => {
  expect(decodeEntities('&amp;lt; &notable; &lt &unknown; &#99')).toBe('&lt; &notable; &lt &unknown; &#99');
  expect(decodeEntities('')).toBe('');
});
