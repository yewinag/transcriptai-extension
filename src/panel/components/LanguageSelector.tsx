import { useId } from 'react';
import { isLanguageChoice, translationOptions, type LanguageChoice } from '../../lib/languages';

interface LanguageSelectorProps {
  /** The original transcript's language name and code, e.g. "English", "en". */
  originalLanguage: string;
  originalCode: string;
  value: LanguageChoice;
  onChange: (choice: LanguageChoice) => void;
  disabled?: boolean;
}

export function LanguageSelector({ originalLanguage, originalCode, value, onChange, disabled }: LanguageSelectorProps) {
  const id = useId();
  return (
    <div className="flex flex-col gap-1">
      <label htmlFor={id} className="sr-only">
        Transcript language
      </label>
      <div className="relative">
        <select
          id={id}
          value={value}
          disabled={disabled}
          onChange={(event) => isLanguageChoice(event.target.value) && onChange(event.target.value)}
          className="w-full appearance-none rounded-input border border-line bg-navy py-2.5 pr-10 pl-4 text-center text-sm font-semibold text-fg hover:border-muted focus-visible:outline-2 focus-visible:outline-accent disabled:opacity-60"
        >
          <option value="original">{`${originalLanguage} (original)`}</option>
          <optgroup label="Translate to">
            {translationOptions(originalCode).map((target) => (
              <option key={target.code} value={target.code}>
                {target.label}
              </option>
            ))}
          </optgroup>
        </select>
        <svg
          viewBox="0 0 24 24"
          fill="currentColor"
          aria-hidden="true"
          className="pointer-events-none absolute top-1/2 right-4 size-3 -translate-y-1/2 text-muted"
        >
          <path d="M4 7h16l-8 10z" />
        </svg>
      </div>
      {value !== 'original' && (
        <p className="text-center text-xs text-muted">Translated from {originalLanguage}. The original is kept.</p>
      )}
    </div>
  );
}
