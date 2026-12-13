import { expect, it } from 'vitest';
import { jsonToYaml } from '../json-to-yaml-converter/json-to-yaml.service';
import { yamlToJson } from './yaml-to-json.service';

it('round-trips arrays via independent YAML documents without splitting literal separators', () => {
  const value = [{ label: '東京', text: 'before\n---\nafter' }, false, null, '', ['---', '001']];
  const stream = jsonToYaml(JSON.stringify(value), true);
  expect(stream.match(/^---$/gm)).toHaveLength(value.length);
  expect(JSON.parse(yamlToJson(stream))).toEqual(value);
  expect(yamlToJson(jsonToYaml('[1]', true), true)).toBe('[\n   1\n]');
  expect(yamlToJson(jsonToYaml('[]', true))).toBe('[]');
});

it('retains ordinary conversion defaults and merged YAML keys', () => {
  expect(jsonToYaml('{foo: "bar",list:["item",{key:"value"}]}')).toBe('foo: bar\nlist:\n  - item\n  - key: value\n');
  expect(JSON.parse(yamlToJson('base: &base { a: 1 }\nchild: { <<: *base, b: 2 }')).child).toEqual({ a: 1, b: 2 });
  expect(jsonToYaml('  ')).toBe('');
  expect(yamlToJson('# notes')).toBe('');
});
it.each(['false', 'null', '0', '""'])('retains the scalar %s', (raw) => {
  expect(yamlToJson(raw)).toBe(raw);
});
it('preserves long integer digits and rejects incomplete streams as a whole', () => {
  expect(JSON.parse(yamlToJson('id: 9007199254740993\ncount: 15\nx: .inf'))).toEqual({ id: '9007199254740993', count: 15, x: 'Infinity' });
  expect(() => yamlToJson('ok: true\n---\nb: [')).toThrow();
});
