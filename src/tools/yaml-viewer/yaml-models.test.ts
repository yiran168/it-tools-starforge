import { expect, it } from 'vitest';
import yaml from 'yaml';
import { formatYaml } from './yaml-models';

it('formats all documents including false and null, with sorting per document', () => {
  const rawYaml = 'b: two\na: one\n---\nfalse\n---\nnull';
  const output = formatYaml({ rawYaml, sortKeys: true });
  expect(output.startsWith('a: one')).toBe(true);
  expect(yaml.parseAllDocuments(output).map(doc => doc.toJS())).toEqual([{ b: 'two', a: 'one' }, false, null]);
  expect(() => formatYaml({ rawYaml: 'a: one\n---\nb: [' })).toThrow();
});
it('preserves comments and anchor names on request', () => {
  const rawYaml = '# notes\na: &base { theme: dark }\nb: *base\n---\nfalse';
  const output = formatYaml({ rawYaml, preserve: true });
  expect(output).toContain('# notes');
  expect(output).toContain('&base');
  expect(output).toContain('*base');
  expect(yaml.parseAllDocuments(output)).toHaveLength(2);
});
