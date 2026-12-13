export function isValidPortRange(min: number, max: number) {
  return Number.isInteger(min) && Number.isInteger(max) && min >= 1 && max <= 65535 && min <= max;
}

export function generatePort(min = 1024, max = 65535) {
  if (!isValidPortRange(min, max)) {
    throw new RangeError('1 ≤ min ≤ max ≤ 65535');
  }
  // The upper endpoint is inclusive, including port 65535.
  return min + Math.floor(Math.random() * (max - min + 1));
}
