import React from 'react';
import type { Language } from '../i18n/translate';

const LANGUAGES: { id: Language; name: string; short: string }[] = [
  { id: 'rw', name: 'Kinyarwanda', short: 'RW' },
  { id: 'en', name: 'English', short: 'EN' },
];

interface LanguageSwitchProps {
  language: Language;
  onChange: (language: Language) => void;
  /** Top bar: "RW" and "EN" where there is little room. */
  compact?: boolean;
}

/** Kinyarwanda | English, on the sign-in page and in the top bar of every page. */
export const LanguageSwitch: React.FC<LanguageSwitchProps> = ({ language, onChange, compact = false }) => (
  <div
    role="group"
    aria-label="Language"
    className="inline-flex flex-shrink-0 p-1 rounded-full bg-[#E4ECDB]/60 border border-[rgba(31,74,52,0.12)]"
  >
    {LANGUAGES.map((l) => {
      const on = language === l.id;
      return (
        <button
          key={l.id}
          type="button"
          lang={l.id}
          aria-label={l.name}
          aria-pressed={on}
          title={l.name}
          onClick={() => !on && onChange(l.id)}
          className={`px-3 py-1 rounded-full text-[12px] transition-colors cursor-pointer ${
            on ? 'bg-[#1F4A34] text-white shadow-xs font-semibold' : 'text-[#5B665E] font-medium hover:text-[#17271D]'
          }`}
        >
          {compact ? (
            <>
              <span className="xl:hidden">{l.short}</span>
              <span className="hidden xl:inline">{l.name}</span>
            </>
          ) : (
            l.name
          )}
        </button>
      );
    })}
  </div>
);
