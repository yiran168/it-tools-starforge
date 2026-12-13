import JSON5 from 'json5';
import convert from 'xml-js';

export function xmlToJson(value: string, ordered = false, ignoreComment = false) {
  return JSON.stringify(convert.xml2js(value, {
    compact: !ordered,
    captureSpacesBetweenElements: ordered,
    ignoreComment,
  }), null, 2);
}

export function jsonToXml(value: string, ordered = false, pretty = false, fullTagEmptyElement = false) {
  const document = JSON5.parse(value);
  if (!document || typeof document !== 'object' || Array.isArray(document) || (ordered && !Array.isArray(document.elements))) {
    throw new TypeError('shape');
  }
  const result = convert.js2xml(document, {
    compact: !ordered,
    spaces: pretty ? 2 : 0,
    fullTagEmptyElement,
    // xml-js quotes double quotes before it passes the value to this hook.
    attributeValueFn: attr => attr.replace(/&(?!quot;)/g, '&amp;').replace(/</g, '&lt;'),
  });
  if (!result) {
    throw new TypeError('empty');
  }
  return result;
}
