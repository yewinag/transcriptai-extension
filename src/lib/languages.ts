/**
 * Translation languages: the same as the website's transcript language menu
 * (fe/src/lib/transcript-languages.ts). The website route accepts only these.
 */
export const TRANSLATION_TARGETS = [
  { code: 'th', label: 'Thai (ไทย)' },
  { code: 'my', label: 'Burmese (မြန်မာ)' },
  { code: 'de', label: 'German (Deutsch)' },
  { code: 'vi', label: 'Vietnamese (Tiếng Việt)' },
  { code: 'ja', label: 'Japanese (日本語)' },
] as const;

export type TranslationTarget = (typeof TRANSLATION_TARGETS)[number]['code'];
export type LanguageChoice = 'original' | TranslationTarget;

/** "en-US" / "a.en" style codes -> "en". */
const baseCode = (code: string) => code.replace(/^a\./, '').split(/[-_]/)[0]?.toLowerCase() ?? '';

/** Targets worth offering: a translation into the original's own language is left out. */
export function translationOptions(originalCode: string) {
  const original = baseCode(originalCode);
  return TRANSLATION_TARGETS.filter((target) => target.code !== original);
}

export function isLanguageChoice(value: string): value is LanguageChoice {
  return value === 'original' || TRANSLATION_TARGETS.some((target) => target.code === value);
}
