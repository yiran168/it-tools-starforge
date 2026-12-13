import {
  camelCase, capitalCase, constantCase, dotCase, headerCase, noCase,
  paramCase, pascalCase, pathCase, sentenceCase, snakeCase,
} from 'change-case';
import { graphemes } from '../text-statistics/graphemes';

const wordOptions = {
  splitRegexp: [/([\p{Ll}\p{N}])(\p{Lu})/gu, /(\p{Lu})(\p{Lu}\p{Ll})/gu],
  stripRegexp: /[^\p{L}\p{M}\p{N}]+/gu,
};

export function convertCases(input: string) {
  const normalized = input.normalize('NFC');
  return {
    lowercase: input.toLocaleLowerCase(),
    uppercase: input.toLocaleUpperCase(),
    camelCase: camelCase(normalized, wordOptions),
    capitalCase: capitalCase(normalized, wordOptions),
    constantCase: constantCase(normalized, wordOptions),
    dotCase: dotCase(normalized, wordOptions),
    headerCase: headerCase(normalized, wordOptions),
    noCase: noCase(normalized, wordOptions),
    paramCase: paramCase(normalized, wordOptions),
    pascalCase: pascalCase(normalized, wordOptions),
    pathCase: pathCase(normalized, wordOptions),
    sentenceCase: sentenceCase(normalized, wordOptions),
    snakeCase: snakeCase(normalized, wordOptions),
    mockingCase: Array.from(graphemes(input), (char, index) => index % 2 === 0 ? char.toUpperCase() : char.toLowerCase()).join(''),
  };
}
