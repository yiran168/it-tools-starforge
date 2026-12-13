import { describe, expect, it } from 'vitest';
import { matchRegex, supportsFlag } from './regex-tester.service';

const regexesData = [
  {
    regex: '',
    text: '',
    flags: '',
    result: [],
  },
  {
    regex: '.*',
    text: '',
    flags: '',
    result: [],
  },
  {
    regex: '',
    text: 'aaa',
    flags: '',
    result: [],
  },
  {
    regex: 'a',
    text: 'baaa',
    flags: '',
    result: [
      {
        captures: [],
        groups: [],
        index: 1,
        value: 'a',
      },
    ],
  },
  {
    regex: '(.)(?<g>r)',
    text: 'azertyr',
    flags: 'g',
    result: [
      {
        captures: [
          {
            end: 3,
            name: '1',
            start: 2,
            value: 'e',
          },
          {
            end: 4,
            name: '2',
            start: 3,
            value: 'r',
          },
        ],
        groups: [
          {
            end: 4,
            name: 'g',
            start: 3,
            value: 'r',
          },
        ],
        index: 2,
        value: 'er',
      },
      {
        captures: [
          {
            end: 6,
            name: '1',
            start: 5,
            value: 'y',
          },
          {
            end: 7,
            name: '2',
            start: 6,
            value: 'r',
          },
        ],
        groups: [
          {
            end: 7,
            name: 'g',
            start: 6,
            value: 'r',
          },
        ],
        index: 5,
        value: 'yr',
      },
    ],
  },
];

describe('regex-tester', () => {
  for (const reg of regexesData) {
    const { regex, text, flags, result: expected_result } = reg;
    it(`Should matchRegex("${regex}","${text}","${flags}") return correct result`, async () => {
      const result = matchRegex(regex, text, `${flags}d`);

      expect(result).to.deep.equal(expected_result);
    });
  }
});

describe('capture reporting', () => {
  it('identifies valid flags and mutually exclusive Unicode modes', () => {
    expect(supportsFlag('u')).toBe(true);
    expect(supportsFlag('uv')).toBe(false);
  });

  it('keeps missing optional captures distinct from an empty string', () => {
    const [match] = matchRegex('(?<prefix>red )?apple()', 'apple', '');
    expect(match.groups).toEqual([{ name: 'prefix', value: null, start: null, end: null }]);
    expect(match.captures[0].value).toBeNull();
    expect(match.captures[1]).toEqual({ name: '2', value: '', start: 5, end: 5 });
  });

  it('advances after zero-width matches and reports UTF-16 offsets', () => {
    expect(matchRegex('(?=.)', '🌱ab', 'gu').map(match => match.index)).toEqual([0, 2, 3]);
    expect(matchRegex('^', 'row one\nrow two', 'gm').map(match => match.index)).toEqual([0, 8]);
  });

  it('respects first-only results, case folding, and the display limit', () => {
    expect(matchRegex('cat', 'Cat cat cat', 'i')).toHaveLength(1);
    expect(matchRegex('cat', 'Cat cat cat', 'gi', 2).map(match => match.index)).toEqual([0, 4]);
  });

  it('preserves whitespace and names in copied JSON', () => {
    const result = matchRegex('(?<word>apple)\\s', 'apple\n', 'g');
    expect(JSON.parse(JSON.stringify(result))[0]).toMatchObject({
      value: 'apple\n',
      groups: [{ name: 'word', value: 'apple', start: 0, end: 5 }],
    });
  });
});
