export interface MacLookup {
  address: string
  prefix: string
  local: boolean
  multicast: boolean
}

export function normalizeMacLookup(raw: string): MacLookup | undefined {
  const text = raw.trim();
  const compact = /^(?:[\da-f]{6}|[\da-f]{12})$/i;
  const octets = /^[\da-f]{2}([:-])[\da-f]{2}\1[\da-f]{2}(?:\1[\da-f]{2}\1[\da-f]{2}\1[\da-f]{2})?$/i;
  const dotted = /^[\da-f]{4}(?:\.[\da-f]{4}){2}$/i;
  if (![compact, octets, dotted].some(pattern => pattern.test(text))) {
    return undefined;
  }
  const value = text.replace(/[:.\-]/g, '').toUpperCase();
  const firstOctet = Number.parseInt(value.slice(0, 2), 16);
  return {
    address: value.match(/.{2}/g)!.join(':'),
    prefix: value.slice(0, 6),
    local: Boolean(firstOctet & 2),
    multicast: Boolean(firstOctet & 1),
  };
}
