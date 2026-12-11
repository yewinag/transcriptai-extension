import { describe, expect, it } from 'vitest';
import { isLanguageChoice, translationOptions } from './languages';

describe('translationOptions', () => {
  it('offers every website language for an English original', () => {
    expect(translationOptions('en').map((t) => t.code)).toEqual(['th', 'my', 'de', 'vi', 'ja']);
  });
  it('leaves out the original language, whatever its code style', () => {
    expect(translationOptions('my').map((t) => t.code)).not.toContain('my');
    expect(translationOptions('ja-JP').map((t) => t.code)).not.toContain('ja');
    expect(translationOptions('a.th').map((t) => t.code)).not.toContain('th');
  });
});

describe('isLanguageChoice', () => {
  it('accepts original and the website languages only', () => {
    expect(isLanguageChoice('original')).toBe(true);
    expect(isLanguageChoice('my')).toBe(true);
    expect(isLanguageChoice('fr')).toBe(false);
  });
});
