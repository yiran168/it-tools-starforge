import slugify from '@sindresorhus/slugify';

export function makeSlug(input: string, { unicode = false, underscore = false } = {}) {
  const separator = underscore ? '_' : '-';
  if (!unicode) {
    return slugify(input, { separator });
  }
  return input.normalize('NFC')
    .replace(/([\p{Ll}\p{N}])(\p{Lu})/gu, '$1 $2')
    .replace(/(\p{Lu})(\p{Lu}\p{Ll})/gu, '$1 $2')
    .toLowerCase()
    .match(/[\p{L}\p{N}][\p{L}\p{M}\p{N}]*/gu)?.join(separator) ?? '';
}
