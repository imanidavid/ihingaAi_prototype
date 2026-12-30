import { RW } from '../translations/rw';

/**
 * Kinyarwanda for every page. Pages are written in English; `jsx-runtime.ts` passes each piece of text
 * through `t()` as it is drawn, and `t()` looks it up in `src/translations/rw/` (English → Kinyarwanda).
 *
 * In a dictionary key, `{}` stands for anything that changes (a name, a date) and `{n}` for a number;
 * the translation puts them back with {1}, {2}… in the order they come in English.
 * A text with no translation stays in English, so names and what people typed are never changed.
 */
export type Language = 'en' | 'rw';

let current: Language = 'en';
export const getLanguage = () => current;
/** Set by App while it renders, before any page is drawn. */
export const setLanguage = (lang: Language) => {
  current = lang;
};

const exact = new Map<string, string>();
const anyCase = new Map<string, string>();
const patterns: { regex: RegExp; to: string; weight: number }[] = [];

const straight = (s: string) => s.replace(/[’‘]/g, "'");
for (const [key, rw] of Object.entries(RW)) {
  const en = straight(key);
  if (/\{n?\}/.test(en)) {
    const source = en
      .split(/(\{n?\})/)
      .map((part) =>
        part === '{}' ? '(.+?)' : part === '{n}' ? '([+-]?\\d[\\d.,:/–%]*)' : part.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
      )
      .join('');
    // The most specific sentence wins: longest fixed text first, numbers before anything
    patterns.push({ regex: new RegExp(`^${source}$`, 's'), to: rw, weight: en.replace(/\{n?\}/g, '').length + (en.includes('{n}') ? 1 : 0) });
  } else {
    exact.set(en, rw);
    anyCase.set(en.toLowerCase(), rw);
  }
}
patterns.sort((a, b) => b.weight - a.weight);

const DAYS: Record<string, string> = { Mon: 'Mbere', Tue: 'Kabiri', Wed: 'Gatatu', Thu: 'Kane', Fri: 'Gatanu', Sat: 'Gatandatu', Sun: 'Cyumweru' };
const hasWords = (s: string) => /[A-Za-z]{2}/.test(s);

/**
 * English drawn without a full translation (development only). In the browser console:
 * `[...window.__untranslated]` after opening the pages to check.
 */
const untranslated = new Set<string>();
if (import.meta.env.DEV && typeof window !== 'undefined') {
  (window as unknown as { __untranslated: Set<string> }).__untranslated = untranslated;
}

/** A translation and how many ordinary English words are still in it. */
interface Found {
  text: string;
  left: number;
}
// Names start with a capital and stay as they are; a small letter means an ordinary word
const wordsLeft = (s: string) => (s.match(/(^|[\s(“"])(?!(?:mm|km|ha|h)\b)[a-z]{2,}(?![\w.]*@)/g) ?? []).length;
const asIs = (s: string): Found => ({ text: s, left: wordsLeft(s) });

const looked = new Map<string, Found | undefined>();
/** The best translation, or undefined when nothing in the text is known. */
function lookUp(text: string): Found | undefined {
  if (!looked.has(text)) {
    looked.set(text, undefined);
    looked.set(text, search(text));
  }
  return looked.get(text);
}
const part = (value: string): Found => (hasWords(value) ? (lookUp(value) ?? asIs(value)) : { text: value, left: 0 });

/** In the middle of a sentence: "2 farmers" is "abahinzi 2", not "Abahinzi 2". Names keep their capital. */
const inside = (rw: string, en: string) =>
  /^[a-z\d]/.test(en) && /^[A-Z][a-z]/.test(rw) && !en.includes(rw.split(' ')[0]) ? rw.charAt(0).toLowerCase() + rw.slice(1) : rw;

/** Put a text together again from pieces, each translated on its own. */
function together(pieces: string[]): Found | undefined {
  const done = pieces.map(part);
  if (done.every((d, i) => d.text === pieces[i])) return undefined;
  return { text: done.map((d) => d.text).join(''), left: done.reduce((n, d) => n + d.left, 0) };
}

function search(text: string): Found | undefined {
  const found = exact.get(text);
  if (found !== undefined) return { text: found, left: 0 };

  const loose = anyCase.get(text.toLowerCase());
  if (loose !== undefined) {
    const first = /^[a-z]/.test(text) ? loose.charAt(0).toLowerCase() : loose.charAt(0).toUpperCase();
    return { text: first + loose.slice(1), left: 0 };
  }

  // "Tue 29/09" and "Tue 29/09 at …" keep the date, only the day's name changes
  const day = text.match(/^(Mon|Tue|Wed|Thu|Fri|Sat|Sun)(\s\d{2}(?:\/\d{2}(?:\/\d{4})?)?(?:,? \d{2}:\d{2})?)?$/);
  if (day) return { text: DAYS[day[1]] + (day[2] ?? ''), left: 0 };

  // Everything below can leave words in English: keep the attempt that leaves the fewest
  let best: Found | undefined;
  const better = (f: Found | undefined) => {
    if (f && (!best || f.left < best.left)) best = f;
    return best?.left === 0;
  };

  for (const { regex, to, weight } of patterns) {
    const match = text.match(regex);
    if (!match) continue;
    let left = 0;
    const filled = to.replace(/\{(\d)\}/g, (_, i, at: number) => {
      const english = match[Number(i)] ?? '';
      const value = part(english);
      left += value.left;
      return at > 0 && !/[.!?] $/.test(to.slice(0, at)) ? inside(value.text, english) : value.text;
    });
    const start = /^\{/.test(to) && /^[A-Z\d]/.test(text) && !/^(mm|km|ha)\b/.test(filled);
    const sentence = start ? filled.charAt(0).toUpperCase() + filled.slice(1) : filled;
    // A loose pattern ("{} to {}") fits almost anything: only when it leaves nothing in English
    if ((left === 0 || weight >= 9) && better({ text: sentence, left })) return best;
  }

  // Several texts in one line: "Rainfall · Kinigi", or two sentences
  for (const separator of [/( · |\n| → )/, /((?<=[.!?…]) )/, /^([^:]{1,60})(: )/, /(: | \(|\)|; |["“”])/, /(^· |^, |^\. |[:,.]$)/]) {
    const pieces = text.split(separator);
    if (pieces.length > 1 && better(together(pieces))) return best;
  }

  // A list: "Kinigi, Busogo and Remera"
  const list = text.split(/(, | and | & )/);
  if (list.length > 1 && list.every((p, i) => i % 2 === 1 || p.split(' ').length <= 4)) {
    const done = list.map((p, i) => (i % 2 === 1 ? { text: p === ', ' ? p : ' na ', left: 0 } : part(p)));
    better({ text: done.map((d) => d.text).join(''), left: done.reduce((n, d) => n + d.left, 0) });
  }
  // No gain over the English text: leave it whole
  return best && best.text !== text && best.left < Math.max(1, wordsLeft(text)) ? best : undefined;
}

const cache = new Map<string, string>();

/** The text in the language on screen. */
export function t(text: string): string {
  if (current === 'en' || !hasWords(text)) return text;
  const known = cache.get(text);
  if (known !== undefined) return known;
  const [, before, core, after] = text.match(/^(\s*)([\s\S]*?)(\s*)$/)!;
  const plain = straight(core).replace(/\s+/g, ' ');
  const found = lookUp(plain) ?? (core !== plain ? lookUp(core) : undefined);
  if (import.meta.env.DEV && (found ?? asIs(plain)).left > 0) untranslated.add(found ? `${plain} => ${found.text}` : plain);
  // "10 days" on its own line starts with a word in Kinyarwanda, so with a capital
  const alone = found && /^\d/.test(plain) && /^[a-z]{3}/.test(found.text) ? found.text.charAt(0).toUpperCase() + found.text.slice(1) : found?.text;
  const result = alone === undefined ? text : before + alone + after;
  cache.set(text, result);
  return result;
}
