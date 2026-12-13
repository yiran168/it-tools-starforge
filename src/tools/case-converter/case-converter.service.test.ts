import { describe, expect, it } from 'vitest';
import { convertCases } from './case-converter.service';

describe('case converter', () => {
  it('retains existing English case conventions', () => {
    expect(convertCases('Hello World')).toMatchObject({
      snakeCase: 'hello_world', camelCase: 'helloWorld', constantCase: 'HELLO_WORLD', mockingCase: 'HeLlO WoRlD',
    });
  });

  it('retains numbers, non-Latin identifiers and decomposed accents', () => {
    expect(convertCases('星轨 API2Client cafe\u0301').snakeCase).toBe('星轨_api2_client_café');
    expect(convertCases('😀ab').mockingCase).toBe('😀aB');
  });
});
