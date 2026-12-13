import { ExactNumber, sameDecimal } from '../json-viewer/json-data';
import { childPointer } from '../json-viewer/json-navigation';
import type { Difference } from './json-diff.types';

export function diff(
  obj: unknown,
  newObj: unknown,
  { onlyShowDifferences = false }: { onlyShowDifferences?: boolean } = {},
): Difference {
  function compare(oldValue: unknown, value: unknown, key: string | number): Difference {
    const type = getType(oldValue);
    if (type !== 'value' && type === getType(value)) {
      const children: Difference[] = [];
      function add(child: Difference) {
        if (!onlyShowDifferences || child.status !== 'unchanged') {
          children.push(child);
        }
      }
      if (type === 'array') {
        const before = oldValue as unknown[];
        const after = value as unknown[];
        const length = Math.max(before.length, after.length);
        for (let i = 0; i < length; i++) {
          add(compare(before[i], after[i], i));
        }
      }
      else {
        const before = oldValue as Record<string, unknown>;
        const after = value as Record<string, unknown>;
        const keys = new Set([...Object.keys(before), ...Object.keys(after)]);
        for (const field of keys) {
          add(compare(
            Object.prototype.hasOwnProperty.call(before, field) ? before[field] : undefined,
            Object.prototype.hasOwnProperty.call(after, field) ? after[field] : undefined,
            field,
          ));
        }
      }
      // Derive equality from children instead of repeatedly walking subtrees.
      // JSON keys such as "__wrapped__" have no special library semantics.
      const changed = children.some(child => child.status !== 'unchanged');
      return { key, type, children, oldValue, value, status: changed ? 'children-updated' : 'unchanged' };
    }

    const equal = oldValue === value || (
      oldValue instanceof ExactNumber && value instanceof ExactNumber && sameDecimal(oldValue.source, value.source)
    );
    const status = equal ? 'unchanged' : oldValue === undefined ? 'added' : value === undefined ? 'removed' : 'updated';
    return { key, type: 'value', oldValue, value, status };
  }

  return compare(obj, newObj, '');
}

function getType(value: unknown): 'object' | 'array' | 'value' {
  if (value === null || value instanceof ExactNumber) {
    return 'value';
  }
  if (Array.isArray(value)) {
    return 'array';
  }
  if (typeof value === 'object') {
    return 'object';
  }
  return 'value';
}

type Operation = { op: 'remove'; path: string } | { op: 'add' | 'replace' | 'test'; path: string; value: unknown };

export function jsonPatch(change: Difference, guardEdits = false): Operation[] {
  const operations: Operation[] = [];
  function visit(node: Difference, path: string) {
    if (guardEdits && (node.status === 'removed' || node.status === 'updated')) {
      operations.push({ op: 'test', path, value: node.oldValue });
    }
    if (node.status === 'children-updated' && node.type !== 'value') {
      // Removing an array tail must start at the highest index; additions
      // and replacements must still be applied in natural order.
      const children = node.type === 'array'
        ? [...node.children.filter(child => child.status !== 'removed'), ...node.children.filter(child => child.status === 'removed').reverse()]
        : node.children;
      for (const child of children) {
        visit(child, childPointer(path, String(child.key)));
      }
    }
    else if (node.status === 'removed') {
      operations.push({ op: 'remove', path });
    }
    else if (node.status === 'added' || node.status === 'updated') {
      operations.push({ op: node.status === 'added' ? 'add' : 'replace', path, value: node.value });
    }
  }
  visit(change, '');
  return operations;
}
