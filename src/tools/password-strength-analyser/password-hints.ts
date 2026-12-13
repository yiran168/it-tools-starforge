export function passwordHints(value: string) {
  const chars = Array.from(value);
  const length = chars.length;
  const lower = value.toLowerCase();
  const runs = ['0123456789', 'abcdefghijklmnopqrstuvwxyz', 'qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
  const ordered = length >= 4 && runs.some(run => run.includes(lower) || [...run].reverse().join('').includes(lower));
  let repeated = false;
  for (let period = 1; period <= Math.min(12, Math.floor(length / 2)) && !repeated; period++) {
    if (length % period === 0) {
      repeated = chars.every((character, index) => character === chars[index % period]);
    }
  }
  return { length, bytes: new TextEncoder().encode(value).length, ordered, repeated };
}
