// Optional keys that shadow Object members still resolve to the inherited
// method on ordinary objects lacking that key (TypeScript lib.es5.d.ts).
const inheritedKeys = new Set([
  'constructor', 'toString', 'toLocaleString', 'valueOf', 'hasOwnProperty', 'isPrototypeOf', 'propertyIsEnumerable',
]);

export interface TypeOptions {
  name?: string
  readonly?: boolean
  literals?: boolean
  itemType?: boolean
}

// These names would shadow declarations used by the generated type itself.
const reservedNames = new Set(['Object', 'Array', 'Record', 'Readonly', 'ReadonlyArray']);

function quote(text: string) {
  return JSON.stringify(text).replace(/[\u061C\u200E\u200F\u2028-\u202E\u2066-\u2069]/g,
    char => `\\u${char.charCodeAt(0).toString(16).padStart(4, '0')}`);
}

// Merge object samples by field name, rather than generating a union per row.
function infer(values: unknown[], depth: number, options: TypeOptions, indentLevel = 0): string {
  if (depth > 36) {
    throw new Error('depth');
  }
  const variants = new Set<string>();
  const labels = new Set<string>();
  const fields = new Map<string, unknown[]>();
  const items: unknown[] = [];
  let objectCount = 0;
  let hasArrays = false;
  for (const value of values) {
    if (Array.isArray(value)) {
      hasArrays = true;
      for (const item of value) {
        items.push(item);
      }
    }
    else if (value === null) {
      variants.add('null');
    }
    else if (typeof value === 'object') {
      objectCount++;
      for (const [key, item] of Object.entries(value)) {
        const samples = fields.get(key) ?? [];
        samples.push(item);
        fields.set(key, samples);
      }
    }
    else if (options.literals && typeof value === 'string') {
      if (value.length > 80 || (labels.size >= 12 && !labels.has(value))) {
        variants.add('string');
      }
      else {
        labels.add(value);
      }
    }
    else {
      variants.add(typeof value);
    }
  }
  if (!variants.has('string')) {
    for (const label of labels) {
      variants.add(quote(label));
    }
  }
  if (objectCount) {
    const indent = '  '.repeat(indentLevel);
    const members = [...fields.entries()].map(([key, samples]) => {
      const property = /^[$A-Z_a-z][$\w]*$/.test(key)
        ? key
        : quote(key);
      const optional = samples.length < objectCount ? '?' : '';
      const inherited = optional && inheritedKeys.has(key) ? ` | Object["${key}"]` : '';
      return `${indent}  ${options.readonly ? 'readonly ' : ''}${property}${optional}: ${infer(samples, depth + 1, options, indentLevel + 1)}${inherited};`;
    });
    variants.add(members.length ? `{\n${members.join('\n')}\n${indent}}` : options.readonly ? 'Readonly<Record<string, unknown>>' : 'Record<string, unknown>');
  }
  if (hasArrays) {
    variants.add(`${options.readonly ? 'ReadonlyArray' : 'Array'}<${infer(items, depth + 1, options, indentLevel)}>`);
  }
  return [...variants].join(' | ') || 'unknown';
}

export function jsonToTypescript(input: string, options: TypeOptions = {}) {
  if (input.length > 200_000) {
    throw new Error('size');
  }
  const name = options.name ?? 'Root';
  if (!/^[A-Z_$][\w$]{0,79}$/.test(name) || reservedNames.has(name)) {
    throw new Error('name');
  }
  const parsed: unknown = JSON.parse(input.replace(/^\uFEFF/, ''));
  if (options.itemType && (!Array.isArray(parsed) || !parsed.length)) {
    throw new Error('items');
  }
  return `export type ${name} = ${infer(options.itemType ? parsed as unknown[] : [parsed], 0, options)};`;
}
