import { describe, expect, it } from 'vitest';
import { base64ImageSource, getMimeTypeFromBase64 } from './downloadBase64';

describe('Base64 file types', () => {
  it('recognizes and wraps raw image data without treating it as a relative URL', () => {
    expect(base64ImageSource('  iVBORw0KGgoAAA  ')).toBe('data:image/png;base64,iVBORw0KGgoAAA');
    expect(getMimeTypeFromBase64({ base64String: '/9j/abcd' }).mimeType).toBe('image/jpeg');
  });

  it('preserves the media type and parameters of an existing data URL', () => {
    const source = 'data:image/svg+xml;charset=utf-8;base64,PHN2Zz4=';
    expect(getMimeTypeFromBase64({ base64String: source }).mimeType).toBe('image/svg+xml');
    expect(base64ImageSource(source)).toBe(source);
  });

  it('does not use PDF, text or unknown sources as image URLs', () => {
    for (const value of ['JVBERi00YQ==', 'data:text/plain;base64,YQ==', 'aHR0cHM6Ly8=']) {
      expect(base64ImageSource(value)).toBeUndefined();
    }
  });
});
