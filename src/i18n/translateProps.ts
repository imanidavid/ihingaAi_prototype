import { Fragment } from 'react';
import { getLanguage, t } from './translate';

const TEXT_ATTRIBUTES = ['placeholder', 'title', 'alt', 'aria-label', 'aria-description'];
const isText = (c: unknown): c is string | number => typeof c === 'string' || typeof c === 'number';
const isNothing = (c: unknown) => c === null || c === undefined || typeof c === 'boolean' || c === '';

/**
 * Children of one element. Text split by values ("{n} of {total} members") is one sentence, so it is
 * translated together: the first place gets the sentence, the others become empty (same number of
 * children, so React keeps the state of the elements around them).
 */
function translateChildren(children: unknown): unknown {
  if (typeof children === 'string') return t(children);
  if (!Array.isArray(children)) return children;
  const out = [...children];
  let i = 0;
  while (i < out.length) {
    if (Array.isArray(out[i])) out[i] = translateChildren(out[i]);
    if (!isText(out[i])) {
      i += 1;
      continue;
    }
    const start = i;
    let sentence = '';
    while (i < out.length && (isText(out[i]) || isNothing(out[i]))) {
      if (isText(out[i])) sentence += String(out[i]);
      i += 1;
    }
    const translated = t(sentence);
    if (translated !== sentence) {
      out[start] = translated;
      for (let k = start + 1; k < i; k += 1) if (isText(out[k])) out[k] = '';
    }
  }
  return out;
}

/** Translate what a person reads on an HTML element. Components pass their text on to one of these. */
export function translateProps<P>(type: unknown, props: P): P {
  if (getLanguage() === 'en' || !props || (typeof type !== 'string' && type !== Fragment)) return props;
  const source = props as Record<string, unknown>;
  // Text that is itself in a given language (the two versions of a message) stays as it was written
  if (source.lang) return props;
  let next: Record<string, unknown> | null = null;
  const set = (name: string, value: unknown) => {
    if (value !== source[name]) (next ??= { ...source })[name] = value;
  };
  for (const name of TEXT_ATTRIBUTES) if (typeof source[name] === 'string') set(name, t(source[name] as string));
  if (typeof source.children === 'string' || Array.isArray(source.children)) set('children', translateChildren(source.children));
  return (next ?? props) as P;
}
