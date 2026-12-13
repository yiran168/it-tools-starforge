import { decodeValue, encodeValue } from './url-encoder.service';

type Action = 'encode' | 'decode';

export function transformUrlText(input: string, action: Action, { form = false, lines = false, strict = false } = {}) {
  const chunks = lines ? input.split(/(\r\n|[\n\r])/g) : [input];
  const errors: number[] = [];
  for (let index = 0; index < chunks.length; index += 2) {
    const value = chunks[index];
    try {
      if (action === 'decode') {
        chunks[index] = decodeValue(value, form);
      }
      else {
        const encoded = encodeValue(value, form);
        chunks[index] = strict && !form
          ? encoded.replace(/[!'()*]/g, char => `%${char.charCodeAt(0).toString(16).toUpperCase()}`)
          : encoded;
      }
    }
    catch {
      errors.push(index / 2 + 1);
    }
  }
  return { output: errors.length ? '' : chunks.join(''), errors };
}
