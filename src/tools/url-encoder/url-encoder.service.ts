export function encodeValue(value: string, form = false) {
  const encoded = encodeURIComponent(value);
  return form
    ? encoded.replace(/%20/g, '+').replace(/[!'()~]/g, char => `%${char.charCodeAt(0).toString(16).toUpperCase()}`)
    : encoded;
}

export function decodeValue(value: string, form = false) {
  return decodeURIComponent(form ? value.replace(/\+/g, ' ') : value);
}
