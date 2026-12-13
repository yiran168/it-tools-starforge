import { ExactNumber } from './json-data';

export function childPointer(parent: string, key: string): string {
  return `${parent}/${key.replace(/~/g, '~0').replace(/\//g, '~1')}`;
}

export function parentPointer(pointer: string) {
  return pointer.slice(0, Math.max(0, pointer.lastIndexOf('/')));
}

export function navigationKeys(value: unknown): string[] {
  if (!value || typeof value !== 'object' || value instanceof ExactNumber) {
    return [];
  }
  return Object.keys(value);
}

// Render controls and invisible direction markers literally, never as UI.
export function displayKey(key: string) {
  const label = key.length > 120 ? `${key.slice(0, 119)}…` : key;
  return JSON.stringify(label).replace(/[\u061C\u200E\u200F\u2028-\u202E\u2066-\u2069]/g,
    char => `\\u${char.charCodeAt(0).toString(16).padStart(4, '0')}`);
}
