import { graphemes } from '../text-statistics/graphemes';
import { natoAlphabet } from './text-to-nato-alphabet.constants';

const digits = ['Zero', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine'];

export function textToNatoAlphabet({ text, spellDigits = false }: { text: string; spellDigits?: boolean }) {
  return Array.from(graphemes(text), (character) => {
    if (/^[a-z]$/i.test(character)) {
      return natoAlphabet[character.toLowerCase().charCodeAt(0) - 97];
    }
    if (spellDigits && /^\d$/.test(character)) {
      return digits[Number(character)];
    }
    return character;
  }).join(' ');
}
