import { describe, expect, it } from 'vitest';
import { formatXml, minifyXml } from './xml-formatter.service';

describe('xml-formatter service', () => {
  describe('formatXml', () => {
    it('converts XML into a human readable format', () => {
      const initString = '<hello><world>foo</world><world>bar</world></hello>';

      expect(formatXml(initString)).toMatchInlineSnapshot(`
        "<hello>
            <world>
                foo
            </world>
            <world>
                bar
            </world>
        </hello>"
      `);
    });

    it('returns an empty string if the input is not valid XML', () => {
      const initString = 'hello world';

      expect(formatXml(initString)).toEqual('');
    });
  });
});

it('minifies layout whitespace but retains spaces in text', () => {
  expect(minifyXml('<root>\n  <value>two words</value>\n</root>')).toBe('<root><value>two words</value></root>');
  expect(minifyXml('not xml')).toBe('');
});
