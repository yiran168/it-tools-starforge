import { extension as getExtensionFromMimeType, types } from 'mime-types';
import type { Ref } from 'vue';

export { getExtensionFromMimeType };

const signatures = [
  ['JVBERi0', 'application/pdf'],
  ['R0lGODdh', 'image/gif'],
  ['R0lGODlh', 'image/gif'],
  ['iVBORw0KGgo', 'image/png'],
  ['/9j/', 'image/jpeg'],
] as const;
const dataHeader = /^data:([\w.+-]+\/[\w.+-]+)(?:;[^;,]+)*;base64,/i;

export function getMimeTypeFromBase64({ base64String }: { base64String: string }) {
  const source = base64String.trim();
  const declared = source.match(dataHeader)?.[1]?.toLowerCase();
  const inferred = signatures.find(([prefix]) => source.startsWith(prefix))?.[1];
  return { mimeType: declared ?? inferred };
}

function dataUrl(source: string, mimeType: string) {
  const trimmed = source.trim();
  return dataHeader.test(trimmed) ? trimmed : `data:${mimeType};base64,${trimmed}`;
}

export function base64ImageSource(source: string) {
  const { mimeType } = getMimeTypeFromBase64({ base64String: source });
  return mimeType?.startsWith('image/') ? dataUrl(source, mimeType) : undefined;
}

function downloadFromBase64({ sourceValue, filename, extension, fileMimeType }:
{ sourceValue: string; filename?: string; extension?: string; fileMimeType?: string }) {
  if (!sourceValue.trim()) {
    throw new Error('Base64 string is empty');
  }

  const { mimeType } = getMimeTypeFromBase64({ base64String: sourceValue });
  // The package's lookup() calls Node's path.extname, unavailable in the browser.
  const targetMime = mimeType ?? fileMimeType ?? types[(extension || 'txt').toLowerCase()] ?? 'application/octet-stream';
  const suffix = extension || getExtensionFromMimeType(targetMime) || 'txt';
  const name = filename || `file.${suffix}`;
  const link = document.createElement('a');
  link.href = dataUrl(sourceValue, targetMime);
  link.download = extension && !name.toLowerCase().endsWith(`.${suffix.toLowerCase()}`) ? `${name}.${suffix}` : name;
  link.click();
}

export function useDownloadFileFromBase64({ source, filename, extension, fileMimeType }:
{ source: Ref<string>; filename?: string; extension?: string; fileMimeType?: string }) {
  return {
    download() {
      downloadFromBase64({ sourceValue: source.value, filename, extension, fileMimeType });
    },
  };
}

export function useDownloadFileFromBase64Refs({ source, filename, extension }:
{ source: Ref<string>; filename?: Ref<string>; extension?: Ref<string> }) {
  return {
    download() {
      downloadFromBase64({ sourceValue: source.value, filename: filename?.value, extension: extension?.value });
    },
  };
}
