import { parseAllDocuments } from 'yaml';

export function yamlToJson(raw: string, alwaysArray = false) {
  const documents = parseAllDocuments(raw, { merge: true, intAsBigInt: true });
  if (!documents.length) {
    return '';
  }
  const values = documents.map((doc) => {
    if (doc.errors.length) {
      throw doc.errors[0];
    }
    return doc.toJS();
  });

  return JSON.stringify(alwaysArray || values.length > 1 ? values : values[0], (_, value) => {
    if (typeof value === 'bigint') {
      return Number.isSafeInteger(Number(value)) ? Number(value) : String(value);
    }
    if (typeof value === 'number' && !Number.isFinite(value)) {
      return String(value);
    }
    return value;
  }, 3);
}
