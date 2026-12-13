// TOML has no null value. Avoid silently dropping keys or losing array slots.
export function prepareToml(data: unknown, sort: boolean): Record<string, unknown> {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    throw new TypeError('root');
  }
  const active = new Set<object>();
  let count = 0;
  function prepare(value: unknown): unknown {
    if (++count > 100_000) {
      throw new RangeError('size');
    }
    if (value === null) {
      throw new TypeError('null');
    }
    if (typeof value !== 'object') {
      return value;
    }
    if (active.has(value)) {
      throw new TypeError('cycle');
    }
    active.add(value);
    const keys = Object.keys(value);
    const result = Array.isArray(value)
      ? value.map(prepare)
      : Object.fromEntries((sort ? keys.sort() : keys).map(key => [key, prepare((value as Record<string, unknown>)[key])]));
    active.delete(value);
    return result;
  }
  return prepare(data) as Record<string, unknown>;
}
