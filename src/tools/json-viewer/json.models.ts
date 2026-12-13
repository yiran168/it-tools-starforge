import { type MaybeRef, get } from '@vueuse/core';
import { ExactNumber, parseJsonData, stringifyJson } from './json-data';

export { sortObjectKeys, formatJson };

function sortObjectKeys<T>(obj: T): T {
  if (typeof obj !== 'object' || obj === null || obj instanceof ExactNumber) {
    return obj;
  }

  if (Array.isArray(obj)) {
    return obj.map(sortObjectKeys) as unknown as T;
  }

  const record = obj as Record<string, unknown>;
  const sortedEntries = Object.keys(record)
    .sort((a, b) => a.localeCompare(b))
    .map(key => [key, sortObjectKeys(record[key])]);

  return Object.fromEntries(sortedEntries) as T;
}

export class PointerError extends Error {}

// RFC 6901 string form. An empty pointer selects the root; "/" selects
// an object member with an empty name. Do not trim significant whitespace.
export function resolvePointer(value: unknown, pointer: string): unknown {
  if (pointer === '') {
    return value;
  }
  if (!pointer.startsWith('/') || /~(?![01])/.test(pointer)) {
    throw new PointerError('syntax');
  }
  let current = value;
  for (const token of pointer.slice(1).split('/')) {
    const key = token.replace(/~1/g, '/').replace(/~0/g, '~');
    if (!current || typeof current !== 'object' || current instanceof ExactNumber
      || (Array.isArray(current) && !/^(0|[1-9]\d*)$/.test(key))
      || !Object.prototype.hasOwnProperty.call(current, key)) {
      throw new PointerError('missing');
    }
    current = (current as Record<string, unknown>)[key];
  }
  return current;
}

function formatJson({
  rawJson,
  pointer = '',
  sortKeys = true,
  indentSize = 3,
}: {
  rawJson: MaybeRef<string>
  pointer?: MaybeRef<string>
  sortKeys?: MaybeRef<boolean>
  indentSize?: MaybeRef<number>
}) {
  const parsedObject = resolvePointer(parseJsonData(get(rawJson)), get(pointer));

  return stringifyJson(get(sortKeys) ? sortObjectKeys(parsedObject) : parsedObject, get(indentSize));
}
