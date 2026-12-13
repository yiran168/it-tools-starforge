import { type Colord, colord } from 'colord';
import { withDefaultOnError } from '@/utils/defaults';
import { useValidation } from '@/composable/validation';

export { removeAlphaChannelWhenOpaque, buildColorFormat };

function removeAlphaChannelWhenOpaque(hexColor: string) {
  return hexColor.replace(/^(#(?:[0-9a-f]{3}){1,2})ff$/i, '$1');
}

function buildColorFormat({
  label,
  parse = parseColor,
  format,
  placeholder,
  invalidMessage = `Invalid ${label.toLowerCase()} format.`,
  type = 'text',
}: {
  label: string
  parse?: (value: string) => Colord
  format: (value: Colord) => string
  placeholder?: string
  invalidMessage?: string
  type?: 'text' | 'color-picker'
}) {
  const value = ref('');

  return {
    type,
    label,
    parse: (v: string) => withDefaultOnError(() => parse(v), undefined),
    format,
    placeholder,
    value,
    validation: useValidation({
      source: value,
      rules: [
        {
          message: invalidMessage,
          validator: v => withDefaultOnError(() => {
            if (v === '') {
              return true;
            }

            return parse(v).isValid();
          }, false),
        },
      ],
    }),

  };
}

// Android uses AARRGGBB; CSS hex uses RRGGBBAA. Never discard a leading
// zero alpha or round-trip through a decimal opacity field.
export function parseArgb(input: string) {
  const match = input.trim().match(/^(?:#|0x)?([\da-f]{2})([\da-f]{6})$/i);
  return parseColor(match ? `#${match[2]}${match[1]}` : '');
}

export function formatArgb(color: Colord) {
  const hex = color.toHex().slice(1);
  return `#${hex.slice(6) || 'ff'}${hex.slice(0, 6)}`;
}

// Colord's string hex parser rounds opacity to hundredths. Parse the byte
// separately so all 256 alpha values survive CSS ⇄ Android conversions.
export function parseColor(input: string) {
  const match = input.trim().match(/^#?([\da-f]{4}|[\da-f]{8})$/i);
  if (!match) {
    return colord(input);
  }
  const digits = match[1].length === 4 ? match[1].replace(/./g, '$&$&') : match[1];
  const rgb = colord(`#${digits.slice(0, 6)}`).toRgb();
  return colord({ ...rgb, a: Number.parseInt(digits.slice(6), 16) / 255 });
}
