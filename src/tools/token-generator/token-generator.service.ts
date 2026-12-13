interface TokenOptions {
  withUppercase?: boolean
  withLowercase?: boolean
  withNumbers?: boolean
  withSymbols?: boolean
  avoidAmbiguous?: boolean
  length?: number
  alphabet?: string
}

export function tokenAlphabet({
  withUppercase = true,
  withLowercase = true,
  withNumbers = true,
  withSymbols = false,
  avoidAmbiguous = false,
  alphabet,
}: TokenOptions = {}) {
  const selected = alphabet ?? [
    withUppercase ? 'ABCDEFGHIJKLMNOPQRSTUVWXYZ' : '',
    withLowercase ? 'abcdefghijklmnopqrstuvwxyz' : '',
    withNumbers ? '0123456789' : '',
    withSymbols ? '.,;:!?./-"\'#{([-|\\@)]=}*+' : '',
  ].join('');
  return [...new Set(selected)].filter(character => !avoidAmbiguous || !'0O1Il|'.includes(character));
}

export function normalizedTokenLength(value: number) {
  return Number.isFinite(value) ? Math.min(512, Math.max(0, Math.trunc(value))) : 0;
}

export function createToken(options: TokenOptions = {}, fill = (array: Uint32Array) => crypto.getRandomValues(array)) {
  const alphabet = tokenAlphabet(options);
  const length = normalizedTokenLength(options.length ?? 64);
  if (!alphabet.length || !length) {
    return '';
  }

  const output: string[] = [];
  const batch = new Uint32Array(64);
  const limit = Math.floor(2 ** 32 / alphabet.length) * alphabet.length;
  while (output.length < length) {
    fill(batch);
    for (const number of batch) {
      // Rejection sampling avoids bias for alphabets that do not evenly divide 2^32.
      if (number < limit) {
        output.push(alphabet[number % alphabet.length]);
      }
      if (output.length === length) {
        break;
      }
    }
  }
  return output.join('');
}
