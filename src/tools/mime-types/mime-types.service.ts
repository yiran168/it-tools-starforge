import { extensions, types } from 'mime-types';

export const mimeInfos = Object.entries(extensions).map(([mimeType, extensions]) => ({ mimeType, extensions }));

export function lookupMime(input: string) {
  const query = input.trim().toLowerCase().replace(/^content-type:\s*/, '').split(';')[0].trim();
  if (!query) {
    return { entries: mimeInfos, preferred: '' };
  }
  if (Object.prototype.hasOwnProperty.call(extensions, query)) {
    return { entries: mimeInfos.filter(entry => entry.mimeType === query), preferred: '' };
  }

  const filename = query.split(/[?#]/)[0].split(/[\\/]/).pop() ?? '';
  const extension = filename.split('.').pop() ?? '';
  const preferred = Object.prototype.hasOwnProperty.call(types, extension) ? types[extension] : '';
  if (filename.includes('.') || (preferred && query === extension)) {
    return { entries: mimeInfos.filter(entry => entry.extensions.includes(extension)), preferred };
  }
  return { entries: mimeInfos.filter(entry => entry.mimeType.includes(query)), preferred: '' };
}
