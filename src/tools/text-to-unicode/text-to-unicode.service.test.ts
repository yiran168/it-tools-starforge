import { describe, expect, it } from 'vitest';
import { convertTextToUnicode, convertUnicodeToText } from './text-to-unicode.service';

describe('text-to-unicode', () => {
  describe('convertTextToUnicode', () => {
    it('a text string is converted to unicode representation', () => {
      expect(convertTextToUnicode('A')).toBe('&#65;');
      expect(convertTextToUnicode('linke the string convert to unicode')).toBe('&#108;&#105;&#110;&#107;&#101;&#32;&#116;&#104;&#101;&#32;&#115;&#116;&#114;&#105;&#110;&#103;&#32;&#99;&#111;&#110;&#118;&#101;&#114;&#116;&#32;&#116;&#111;&#32;&#117;&#110;&#105;&#99;&#111;&#100;&#101;');
      expect(convertTextToUnicode('')).toBe('');
    });
  });

  describe('convertUnicodeToText', () => {
    it('an unicode string is converted to its text representation', () => {
      expect(convertUnicodeToText('&#65;')).toBe('A');
      expect(convertUnicodeToText('&#108;&#105;&#110;&#107;&#101;&#32;&#116;&#104;&#101;&#32;&#115;&#116;&#114;&#105;&#110;&#103;&#32;&#99;&#111;&#110;&#118;&#101;&#114;&#116;&#32;&#116;&#111;&#32;&#117;&#110;&#105;&#99;&#111;&#100;&#101;')).toBe('linke the string convert to unicode');
      expect(convertUnicodeToText('')).toBe('');
    });
  });
});

it('uses one reference per code point and preserves whitespace', () => {
  expect(convertTextToUnicode(' 😀\n')).toBe('&#32;&#128512;&#10;');
  expect(convertUnicodeToText('&#x1F600; &#128512; &#55357;&#56832;')).toBe('😀 😀 😀');
  const input = '👩🏽‍💻 漢字\t\n';
  expect(convertUnicodeToText(convertTextToUnicode(input))).toBe(input);
});

it('does not wrap invalid code points, join unrelated surrogates or decode twice', () => {
  expect(convertUnicodeToText('&#1114112; &#xDFFF; &#55357;x&#56832; &#38;#65;')).toBe('&#1114112; &#xDFFF; &#55357;x&#56832; &#65;');
  expect(convertUnicodeToText('&#xD800;&#65;&#xDBFF;')).toBe('&#xD800;A&#xDBFF;');
});
