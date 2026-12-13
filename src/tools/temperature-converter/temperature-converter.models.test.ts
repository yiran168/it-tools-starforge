import { describe, expect, it } from 'vitest';
import { convertCelsiusToKelvin, convertKelvinToFahrenheit, roundTemperature } from './temperature-converter.models';

describe('temperature display', () => {
  it('rounds rather than floors at freezing and equal Fahrenheit/Celsius temperatures', () => {
    for (const [input, result] of [[0, 32], [-40, -40], [100, 212], [-273.15, -459.67]]) {
      expect(roundTemperature(convertKelvinToFahrenheit(convertCelsiusToKelvin(input)), 2)).toBe(result);
    }
  });

  it('handles half increments, negative zero and non-finite values', () => {
    expect(roundTemperature(-1.005, 2)).toBe(-1.01);
    expect(roundTemperature(-1e-10, 6)).toBe(0);
    expect(roundTemperature(Number.POSITIVE_INFINITY, 2)).toBeNull();
  });
});
