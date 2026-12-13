import JSON5 from 'json5';

// An exact number is a leaf, never an object the user can traverse. Keep the
// spelling for exports, even on browsers without JSON.rawJSON / reviver.source.
export class ExactNumber {
  constructor(readonly source: string) {}
}

export class JsonDataError extends Error {}

// JSON.parse validates the entire document first. In the uncommon case where
// number spelling matters, mark *all* string values and numeric literals before
// reparsing. Keys (a quoted string followed by a colon) are not modified. A user
// string can therefore never impersonate a token, even via a Unicode escape.
const valueTokens = /("(?:[^"\\]|\\.)*")(\s*:)?|-?\d+(?:\.\d+)?(?:[eE][+-]?\d+)?/g;

export function parseJsonData(source: string, { strict = false, preserveSpelling = true } = {}): unknown {
  const text = source.replace(/^\uFEFF/, '');
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  }
  catch (error) {
    if (strict) {
      throw error;
    }
    return JSON5.parse(text, (_key, value) => {
      if (typeof value === 'number' && (!Number.isFinite(value) || (Number.isInteger(value) && !Number.isSafeInteger(value)))) {
        throw new JsonDataError('number');
      }
      return value;
    });
  }
  if (!/\d{15}|\d[.eE]|-0/.test(text)) {
    return parsed;
  }
  const tagged = text.replace(valueTokens, (token, quoted, colon) => {
    if (quoted) {
      return colon ? token : `"s${token.slice(1)}`;
    }
    const n = Number(token);
    if (token === String(n) && Number.isFinite(n)) {
      return token;
    }
    if (!preserveSpelling && Number.isFinite(n) && sameDecimal(token, String(n))) {
      return token;
    }
    return `"n${token}"`;
  });
  return JSON.parse(tagged, (_key, value) => {
    if (typeof value !== 'string') {
      return value;
    }
    return value[0] === 's' ? value.slice(1) : new ExactNumber(value.slice(1));
  });
}

// Compare decimal spellings without expanding large exponents or rounding IDs.
// Used for semantic comparisons (e.g. 1.0 and 1, but not adjacent 64-bit IDs).
export function sameDecimal(a: string, b: string) {
  function canonical(text: string) {
    const [mantissa, exp = '0'] = text.toLowerCase().split('e');
    const [whole, fraction = ''] = mantissa.replace(/^-/, '').split('.');
    const digits = (whole + fraction).replace(/^0+/, '');
    if (!digits) {
      return '0';
    }
    const significant = digits.replace(/0+$/, '');
    // Very large exponent text is compared literally, not coerced to Infinity.
    if (exp.length > 40) {
      return `literal:${text}`;
    }
    const power = BigInt(exp) + BigInt(digits.length - fraction.length - significant.length);
    return `${(text.startsWith('-') ? '-' : '') + significant}e${power}`;
  }
  return canonical(a) === canonical(b);
}

export function stringifyJson(value: unknown, indent = 0): string {
  const encoded = JSON.stringify(value, (_key, current) => {
    if (current instanceof ExactNumber) {
      return `n${current.source}`;
    }
    if (typeof current === 'number' && !Number.isFinite(current)) {
      throw new JsonDataError('number');
    }
    return typeof current === 'string' ? `s${current}` : current;
  }, indent);
  return encoded.replace(valueTokens, (token, quoted, colon) => {
    if (!quoted || colon) {
      return token;
    }
    return token[1] === 'n' ? token.slice(2, -1) : `"${token.slice(2)}`;
  });
}
