import { graphemes } from '../text-statistics/graphemes';

export function generateNumeronym(word: string): string {
  let first = '';
  let last = '';
  let count = 0;
  for (const character of graphemes(word)) {
    if (count === 0) {
      first = character;
    }
    last = character;
    count++;
  }
  return count <= 3 ? word : `${first}${count - 2}${last}`;
}

export function abbreviateWords(text: string) {
  return text.replace(/[\p{L}\p{M}\p{N}]+/gu, generateNumeronym);
}
