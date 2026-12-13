import { afterEach, describe, expect, it, vi } from 'vitest';
import { generatePort } from './random-port-generator.model';

describe('local port suggestions', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('includes both endpoints and supports fixed ranges', () => {
    const random = vi.spyOn(Math, 'random').mockReturnValue(0);
    expect(generatePort()).toBe(1024);
    expect(generatePort(49152, 65535)).toBe(49152);
    random.mockReturnValue(1 - Number.EPSILON);
    expect(generatePort()).toBe(65535);
    expect(generatePort(3000, 3002)).toBe(3002);
    expect(generatePort(1, 1)).toBe(1);
  });

  it('rejects invalid bounds before generating', () => {
    for (const [min, max] of [[0, 1], [2, 1], [1, 65536], [1.5, 2], [1, Number.NaN]]) {
      expect(() => generatePort(min, max)).toThrow(RangeError);
    }
  });
});
