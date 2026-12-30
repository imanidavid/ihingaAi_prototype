import React, { useEffect, useState } from 'react';
import { Volume2 } from 'lucide-react';
import { getLanguage, t, type Language } from '../i18n/translate';

const VOICE_CODES: Record<Language, RegExp> = {
  en: /^(en|eng)([-_]|$)/i,
  rw: /^(rw|kin)([-_]|$)/i,
};

const canSpeak = () => typeof window !== 'undefined' && 'speechSynthesis' in window;

/** A voice made for this language, or undefined. Never another language's voice: it would be gibberish. */
const voiceFor = (language: Language) =>
  canSpeak() ? window.speechSynthesis.getVoices().find((v) => VOICE_CODES[language].test(v.lang)) : undefined;

interface ListenButtonProps {
  text: string;
  label?: string;
  className: string;
  iconClassName?: string;
  strokeWidth?: number;
}

/**
 * The one button that reads text aloud, in the language on screen. It shows only when the device
 * has a voice for that language (most have none for Kinyarwanda).
 */
export const ListenButton: React.FC<ListenButtonProps> = ({
  text,
  label = 'Listen',
  className,
  iconClassName = 'w-4 h-4',
  strokeWidth = 1.75,
}) => {
  // Browsers load their voices a moment after the page opens.
  const [, setVoicesLoaded] = useState(0);
  useEffect(() => {
    if (!canSpeak()) return;
    const update = () => setVoicesLoaded((n) => n + 1);
    window.speechSynthesis.addEventListener('voiceschanged', update);
    update();
    return () => window.speechSynthesis.removeEventListener('voiceschanged', update);
  }, []);

  const language = getLanguage();
  // Leaving the page or changing the language stops the reading.
  useEffect(() => () => {
    if (canSpeak()) window.speechSynthesis.cancel();
  }, [language]);

  const voice = voiceFor(language);
  if (!voice) return null;

  return (
    <button
      type="button"
      onClick={(e) => {
        e.stopPropagation();
        window.speechSynthesis.cancel();
        const spoken = new SpeechSynthesisUtterance(t(text).replace(/\.{2,}/g, '.'));
        spoken.voice = voice;
        spoken.lang = voice.lang;
        window.speechSynthesis.speak(spoken);
      }}
      className={className}
    >
      <Volume2 className={iconClassName} strokeWidth={strokeWidth} />
      <span>{label}</span>
    </button>
  );
};
