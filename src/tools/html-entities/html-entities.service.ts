import { escape } from 'lodash';

export function encodeEntities(text: string) {
  return escape(text);
}

export function decodeEntities(text: string) {
  // Decode only complete references in one pass. Quote all input first, then
  // restore just the ampersands of character references. The detached attribute
  // context prevents partial decoding of unknown names such as &notable;.
  const value = escape(text)
    .replace(/&amp;([a-z][a-z0-9]*|#\d+|#x[\da-f]+);/gi, '&$1;')
    .replace(/\r/g, '&#13;');
  const doc = new DOMParser().parseFromString(`<span title="${value}"></span>`, 'text/html');
  return doc.body.firstElementChild?.getAttribute('title') ?? text;
}
