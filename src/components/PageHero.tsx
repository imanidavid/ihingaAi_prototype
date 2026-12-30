import { getLanguage, t } from '../i18n/translate';
import React from 'react';

type Icon = React.ComponentType<{ className?: string; strokeWidth?: number }>;

interface PageHeroProps {
  /** The page's name, as a small label (the same word as the menu). */
  badge: string;
  badgeIcon: Icon;
  /** The answer to the page's question, e.g. "3 things to do this week". */
  title: React.ReactNode;
  /** What the page is for, in one plain sentence. */
  subtitle: React.ReactNode;
  image: string;
  imageAlt: string;
  /** Buttons or tiles under the text. */
  children?: React.ReactNode;
}

/**
 * The top of every farmer page: green band with a photo, the page's name, the answer first,
 * then one sentence on what the page is for (W3C cognitive accessibility: make the purpose clear).
 */
export const PageHero: React.FC<PageHeroProps> = ({ badge, badgeIcon: BadgeIcon, title, subtitle, image, imageAlt, children }) => (
  <section className="relative w-full rounded-[16px] overflow-hidden shadow-[0_2px_12px_rgba(31,74,52,0.08)] bg-gradient-to-r from-[#1F4A34] via-[#24543B] to-[#2C6343]">
    <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
      <img src={image} alt={imageAlt} className="w-full h-full object-cover object-center" />
      <div className="absolute inset-0 bg-gradient-to-r from-[#1F4A34]/95 via-[#1F4A34]/75 to-[#1F4A34]/10" />
      <div className="absolute inset-0 bg-[#1F4A34]/30 mix-blend-multiply" />
    </div>
    <div className="relative z-10 p-6 md:p-8 text-white">
      <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-[12px] font-medium mb-3">
        <BadgeIcon className="w-3.5 h-3.5 text-[#E4ECDB]" strokeWidth={2} />
        <span>{badge}</span>
      </div>
      <h1 className="text-[26px] md:text-[28px] font-normal leading-tight tracking-tight max-w-2xl">{title}</h1>
      <div className="mt-2 text-[16px] text-white/90 leading-snug max-w-2xl">{subtitle}</div>
      {children}
    </div>
  </section>
);

/** Read text aloud (the Listen buttons), in the language on screen. */
export function speakText(text: string) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  const spoken = new SpeechSynthesisUtterance(t(text));
  spoken.lang = getLanguage() === 'rw' ? 'rw-RW' : 'en';
  window.speechSynthesis.speak(spoken);
}

/** The white Listen button used inside heroes. */
export const HeroListenButton: React.FC<{ text: string; label?: string; icon: Icon }> = ({ text, label = 'Listen', icon: LIcon }) => (
  <button
    type="button"
    onClick={() => speakText(text)}
    className="mt-5 inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white text-[#17271D] text-[14px] font-semibold hover:bg-[#F4F6EF] transition-all shadow-xs cursor-pointer active:scale-98"
  >
    <LIcon className="w-4 h-4" strokeWidth={1.75} />
    <span>{label}</span>
  </button>
);
