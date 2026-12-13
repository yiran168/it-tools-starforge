import { computed, shallowRef } from 'vue';
import type { SignatureInfo } from './pdf-signature-checker.types';

type Status = 'idle' | 'loading' | 'readError' | 'notPdf' | 'none' | 'unsupported' | 'inconclusive' | 'parsed';

function isSignature(value: unknown): value is SignatureInfo {
  const item = value as Partial<SignatureInfo> | undefined;
  const certs = item?.meta?.certs;
  return typeof item?.verified === 'boolean' && typeof item.integrity === 'boolean'
    && typeof item.authenticity === 'boolean' && typeof item.expired === 'boolean'
    && Array.isArray(certs)
    && certs.every(cert => cert?.validityPeriod && cert.issuedBy && cert.issuedTo);
}

// The reader can either throw or return an error object without signatures.
function classifyError(error: unknown): Status {
  const issue = error as { type?: string; message?: string } | undefined;
  if (issue?.type === 'UNSUPPORTED_SUBFILTER') {
    return 'unsupported';
  }
  if (issue?.type === 'TYPE_PARSE' && issue.message === 'cannot find subfilter') {
    return 'none';
  }
  return 'inconclusive';
}

export function useSignatureCheck(read: (bytes: ArrayBuffer) => unknown) {
  const file = shallowRef<File>();
  const status = shallowRef<Status>('idle');
  const signatures = shallowRef<SignatureInfo[]>([]);
  const integrityMatches = computed(() => signatures.value.filter(signature => signature.integrity).length);
  let revision = 0;

  function clear() {
    revision++;
    file.value = undefined;
    signatures.value = [];
    status.value = 'idle';
  }

  async function check(uploaded: File) {
    clear();
    const request = revision;
    file.value = uploaded;
    status.value = 'loading';
    let buffer: ArrayBuffer;
    try {
      buffer = await uploaded.arrayBuffer();
    }
    catch {
      if (request === revision) {
        status.value = 'readError';
      }
      return;
    }
    if (request !== revision) {
      return;
    }
    const header = new TextDecoder().decode(buffer.slice(0, 1024));
    if (!header.includes('%PDF-')) {
      status.value = 'notPdf';
      return;
    }
    try {
      const response = read(buffer) as { signatures?: unknown; error?: unknown } | undefined;
      const items = response?.signatures;
      if (response?.error || !Array.isArray(items) || !items.every(isSignature)) {
        status.value = classifyError(response?.error);
        return;
      }
      signatures.value = items;
      status.value = items.length ? 'parsed' : 'none';
    }
    catch (error) {
      status.value = classifyError(error);
    }
  }

  return { file, status, signatures, integrityMatches, check, clear };
}
