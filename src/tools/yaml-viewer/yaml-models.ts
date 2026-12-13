import { type MaybeRef, get } from '@vueuse/core';
import yaml from 'yaml';

export function formatYaml({
  rawYaml,
  sortKeys = false,
  indentSize = 2,
  preserve = false,
}: {
  rawYaml: MaybeRef<string>
  sortKeys?: MaybeRef<boolean>
  indentSize?: MaybeRef<number>
  preserve?: MaybeRef<boolean>
}) {
  const input = get(rawYaml);
  if (!input.trim()) {
    return '';
  }
  const docs = yaml.parseAllDocuments(input);
  const indent = get(indentSize) || 2;
  if (!docs.length) {
    return input;
  }
  return docs.map((doc, index) => {
    if (doc.errors.length) {
      throw doc.errors[0];
    }
    if (get(preserve)) {
      // Keep the original node graph, including comments, aliases and anchors.
      return doc.toString({ indent });
    }
    const text = yaml.stringify(doc.toJS(), { sortMapEntries: get(sortKeys), indent });
    return index ? `---\n${text}` : text;
  }).join('');
}
