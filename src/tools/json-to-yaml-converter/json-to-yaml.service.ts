import JSON5 from 'json5';
import { stringify } from 'yaml';

export function jsonToYaml(raw: string, splitArray = false) {
  if (!raw.trim()) {
    return '';
  }
  const value = JSON5.parse(raw);
  // Prefix every document so a one-element stream has an explicit start.
  // Let YAML quote literal '---' and indent block strings.
  if (splitArray && Array.isArray(value) && value.length) {
    return value.map(item => `---\n${stringify(item)}`).join('');
  }
  return stringify(value);
}
