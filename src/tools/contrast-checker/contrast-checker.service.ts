export function normalizeHex(value: string) {
  const hex = value.trim().replace(/^#/, '');
  if (!/^(?:[\da-f]{3}|[\da-f]{6})$/i.test(hex)) {
    return '';
  }
  return `#${(hex.length === 3 ? hex.replace(/./g, '$&$&') : hex).toLowerCase()}`;
}

function luminance(color: string) {
  const hex = normalizeHex(color);
  if (!hex) {
    throw new Error('hex');
  }
  const [r, g, b] = [1, 3, 5].map((start) => {
    const channel = Number.parseInt(hex.slice(start, start + 2), 16) / 255;
    return channel <= 0.04045 ? channel / 12.92 : ((channel + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

export function contrastRatio(foreground: string, background: string) {
  const a = luminance(foreground);
  const b = luminance(background);
  return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05);
}

// Never present a failing color pair as exactly meeting a WCAG threshold.
export function displayRatio(ratio: number) {
  const rounded = ratio.toFixed(2);
  const below = [3, 4.5, 7].some(min => ratio < min && Number(rounded) === min);
  return (below ? '< ' : '') + rounded;
}

export function bestText(background: string) {
  return contrastRatio('#000', background) >= contrastRatio('#fff', background) ? '#000000' : '#ffffff';
}

/** Find the smallest sRGB mix toward black or white that meets a target.
 * Mixing in either direction is monotonic once its color passes the background.
 */
export function suggestTextColor(foreground: string, background: string, target: number) {
  const from = normalizeHex(foreground);
  const against = normalizeHex(background);
  if (!from || !against || !Number.isFinite(target) || target < 1 || target > 21) {
    return null;
  }
  if (contrastRatio(from, against) >= target) {
    return from;
  }
  const channels = [1, 3, 5].map(start => Number.parseInt(from.slice(start, start + 2), 16));
  function mix(end: number, step: number) {
    return `#${channels.map(value => Math.round(value + (end - value) * step / 1000).toString(16).padStart(2, '0')).join('')}`;
  }
  const passing = [];
  for (const end of [0, 255]) {
    if (contrastRatio(mix(end, 1000), against) < target) {
      continue;
    }
    let lo = 0;
    let hi = 1000;
    while (lo + 1 < hi) {
      const mid = Math.floor((lo + hi) / 2);
      if (contrastRatio(mix(end, mid), against) >= target) {
        hi = mid;
      }
      else {
        lo = mid;
      }
    }
    passing.push({ color: mix(end, hi), step: hi });
  }
  passing.sort((a, b) => a.step - b.step);
  return passing[0]?.color ?? null;
}
