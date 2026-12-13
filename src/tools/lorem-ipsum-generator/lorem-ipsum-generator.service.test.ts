import { afterEach, expect, it, vi } from 'vitest';
import { generateLoremIpsum } from './lorem-ipsum-generator.service';

afterEach(() => {
  vi.restoreAllMocks();
});

it('fits the opening sentence to the word count, including tiny ranges', () => {
  expect(generateLoremIpsum({ sentencePerParagraph: 1, wordCount: 1 })).toBe('Lorem.');
  expect(generateLoremIpsum({ sentencePerParagraph: 1, wordCount: 5 })).toBe('Lorem ipsum dolor sit amet.');
  expect(generateLoremIpsum({ sentencePerParagraph: 1, wordCount: 8 })).toBe('Lorem ipsum dolor sit amet, consectetur adipiscing elit.');
});

it('can reach both upper bounds and wrap paragraphs in HTML', () => {
  vi.spyOn(Math, 'random').mockReturnValue(0.99999);
  const output = generateLoremIpsum({ paragraphCount: 2, sentencePerParagraph: [1, 2], wordCount: [1, 3], asHTML: true });
  expect(output.split('\n\n')).toEqual(['<p>Lorem ipsum dolor. Vulputate vulputate vulputate.</p>', '<p>Vulputate vulputate vulputate. Vulputate vulputate vulputate.</p>']);
});

it('samples sentence and word counts independently for each paragraph', () => {
  vi.spyOn(Math, 'random').mockReturnValueOnce(0).mockReturnValueOnce(0).mockReturnValue(0.99999);
  expect(generateLoremIpsum({ paragraphCount: 2, sentencePerParagraph: [1, 2], wordCount: [1, 2] }))
    .toBe('Lorem.\n\nVulputate vulputate. Vulputate vulputate.');
});
