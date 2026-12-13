export const maxInteractiveCost = 16;

export function utf8PasswordBytes(input: string) {
  return new TextEncoder().encode(input).length;
}

export function bcryptCost(raw: string) {
  const match = /^\$2[aby]\$(\d{2})\$[./A-Za-z0-9]{53}$/.exec(raw.trim());
  if (!match) {
    return undefined;
  }
  const cost = Number(match[1]);
  return cost >= 4 && cost <= 31 ? cost : undefined;
}
