import React, { useEffect, useId, useRef, useState } from 'react';
import { Check, ChevronDown, CircleHelp, X } from 'lucide-react';

/**
 * Shared helpers that follow the W3C cognitive accessibility guidance ("Making Content Usable for
 * People with Cognitive and Learning Disabilities", COGA). Each one names the COGA objective it serves.
 */

// ---------------------------------------------------------------------------------------------
// Dialogs (COGA objective 5, help users focus): focus moves into the dialog, Tab stays inside,
// Escape closes it, and focus goes back to the button that opened it.
// ---------------------------------------------------------------------------------------------

const FOCUSABLE =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

/** Attach the returned ref to the dialog panel. `open` turns it on; `onClose` runs on Escape. */
export function useDialog<T extends HTMLElement = HTMLDivElement>(open: boolean, onClose: () => void) {
  const ref = useRef<T>(null);
  const closeRef = useRef(onClose);
  useEffect(() => {
    closeRef.current = onClose;
  });

  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement as HTMLElement | null;
    const panel = ref.current;
    // Focus the first field or button, else the panel itself (it gets tabIndex -1 below).
    const first =
      panel?.querySelector<HTMLElement>('[data-autofocus]') ||
      panel?.querySelector<HTMLElement>('input:not([type="hidden"]), textarea, select') ||
      panel?.querySelector<HTMLElement>(FOCUSABLE);
    if (panel && !panel.hasAttribute('tabindex')) panel.setAttribute('tabindex', '-1');
    (first || panel)?.focus({ preventScroll: true });

    const onKey = (e: KeyboardEvent) => {
      if (!ref.current) return;
      if (e.key === 'Escape') {
        // Let an open dropdown or date picker inside the dialog close first.
        // (PillSelect and DatePicker call preventDefault when Escape closes their list.)
        if (e.defaultPrevented) return;
        e.stopPropagation();
        closeRef.current();
        return;
      }
      if (e.key !== 'Tab') return;
      const items = Array.from(ref.current.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
        (el) => el.offsetParent !== null || el === document.activeElement
      );
      if (items.length === 0) return;
      const firstEl = items[0];
      const lastEl = items[items.length - 1];
      if (e.shiftKey && (document.activeElement === firstEl || document.activeElement === ref.current)) {
        e.preventDefault();
        lastEl.focus();
      } else if (!e.shiftKey && document.activeElement === lastEl) {
        e.preventDefault();
        firstEl.focus();
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      if (opener && document.contains(opener)) opener.focus({ preventScroll: true });
    };
  }, [open]);

  return ref;
}

// ---------------------------------------------------------------------------------------------
// Rows that open something (COGA objective 1, make controls clear): a clickable card or table
// row also works with the keyboard (Enter or Space) and says it is a button.
// ---------------------------------------------------------------------------------------------

export function clickableProps(onActivate: () => void, label?: string) {
  return {
    role: 'button' as const,
    tabIndex: 0,
    'aria-label': label,
    onClick: onActivate,
    onKeyDown: (e: React.KeyboardEvent) => {
      if (e.target !== e.currentTarget) return;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onActivate();
      }
    },
  };
}

// ---------------------------------------------------------------------------------------------
// Page help (COGA objective 7, provide help; objective 3, explain words): every officer page has
// one "How this page works" line under its heading. It opens to 2–4 short steps and the words the
// page uses. Closed by default so it never crowds the page; "Show page help open" in Settings opens it.
// ---------------------------------------------------------------------------------------------

export interface PageHelpContent {
  /** What the page answers, in one sentence. */
  purpose: string;
  /** 2–4 short steps, each one action. */
  steps: string[];
  /** Words on the page that may be new. */
  terms?: { term: string; meaning: string }[];
}

/** Set by App from the display settings: whether page help starts open. */
export const PageHelpDefaultOpen = React.createContext(false);

export const PageHelp: React.FC<{ help: PageHelpContent; tone?: 'light' | 'dark' }> = ({ help, tone = 'light' }) => {
  const defaultOpen = React.useContext(PageHelpDefaultOpen);
  const [open, setOpen] = useState(defaultOpen);
  const [prevDefault, setPrevDefault] = useState(defaultOpen);
  if (prevDefault !== defaultOpen) {
    setPrevDefault(defaultOpen);
    setOpen(defaultOpen);
  }
  const id = useId();
  const dark = tone === 'dark';
  return (
    <div className={dark ? 'mt-4' : ''}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen((v) => !v)}
        className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[13px] font-semibold cursor-pointer transition-colors ${
          dark
            ? 'bg-white/12 border border-white/25 text-white hover:bg-white/20'
            : 'bg-white border border-[rgba(31,74,52,0.22)] text-[#1F4A34] hover:bg-[#E4ECDB]'
        }`}
      >
        <CircleHelp className="w-4 h-4" strokeWidth={1.75} />
        How this page works
        <ChevronDown className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} strokeWidth={1.75} />
      </button>
      {open && (
        <div
          id={id}
          className="mt-3 max-w-3xl rounded-[16px] bg-[#FBFCF8] border border-[rgba(31,74,52,0.10)] shadow-[0_2px_12px_rgba(31,74,52,0.05)] p-4 md:p-5 text-[#17271D] space-y-3"
        >
          <p className="text-[14px] leading-relaxed">{help.purpose}</p>
          <ol className="space-y-1.5">
            {help.steps.map((s, i) => (
              <li key={s} className="flex items-start gap-2.5 text-[13.5px] leading-snug">
                <span className="w-6 h-6 rounded-full bg-[#E4ECDB] border border-[rgba(31,74,52,0.12)] text-[#1F4A34] text-[12px] font-semibold flex items-center justify-center flex-shrink-0 tabular-nums">
                  {i + 1}
                </span>
                <span className="pt-0.5">{s}</span>
              </li>
            ))}
          </ol>
          {help.terms && help.terms.length > 0 && (
            <div className="pt-3 border-t border-[rgba(31,74,52,0.08)]">
              <h2 className="text-[13px] font-semibold text-[#17271D] mb-1.5">Words on this page</h2>
              <dl className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-[13px]">
                {help.terms.map((t) => (
                  <div key={t.term}>
                    <dt className="inline font-semibold">{t.term}: </dt>
                    <dd className="inline text-[#5B665E]">{t.meaning}</dd>
                  </div>
                ))}
              </dl>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

// ---------------------------------------------------------------------------------------------
// Toast (COGA objective 5 and 4): read out by screen readers, stays long enough to read (longer
// for longer messages, paused while the pointer or focus is on it), can be closed, and can carry
// one "Undo" action.
// ---------------------------------------------------------------------------------------------

export interface ToastData {
  message: string;
  undo?: () => void;
}

export function toastDurationMs(message: string) {
  const words = message.trim().split(/\s+/).length;
  return Math.max(6000, words * 450);
}

export const Toast: React.FC<{ toast: ToastData | null; onDismiss: () => void; className?: string }> = ({
  toast,
  onDismiss,
  className = 'top-20 right-6',
}) => {
  const [paused, setPaused] = useState(false);
  // A new message starts its own timer, even if the pointer was resting on the last one
  const [prevToast, setPrevToast] = useState(toast);
  if (prevToast !== toast) {
    setPrevToast(toast);
    setPaused(false);
  }
  const dismissRef = useRef(onDismiss);
  useEffect(() => {
    dismissRef.current = onDismiss;
  });
  useEffect(() => {
    if (!toast || paused) return;
    const t = setTimeout(() => dismissRef.current(), toastDurationMs(toast.message));
    return () => clearTimeout(t);
  }, [toast, paused]);

  return (
    <div role="status" aria-live="polite" className={`fixed z-[60] ${className}`}>
      {toast && (
        <div
          onMouseEnter={() => setPaused(true)}
          onMouseLeave={() => setPaused(false)}
          onFocus={() => setPaused(true)}
          onBlur={() => setPaused(false)}
          className="max-w-[440px] bg-[#1F4A34] text-white text-[13.5px] font-medium pl-4 pr-1.5 py-1.5 rounded-full shadow-lg flex items-center gap-2 animate-in fade-in"
        >
          <Check className="w-4 h-4 text-[#E4ECDB] flex-shrink-0" strokeWidth={2} />
          <span className="py-1 leading-snug">{toast.message}</span>
          {toast.undo && (
            <button
              type="button"
              onClick={() => {
                const undo = toast.undo;
                onDismiss();
                undo?.();
              }}
              className="ml-1 px-3 py-1 rounded-full bg-white text-[#17271D] text-[12.5px] font-semibold hover:bg-[#E4ECDB] cursor-pointer flex-shrink-0"
            >
              Undo
            </button>
          )}
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Close message"
            className="w-7 h-7 rounded-full hover:bg-white/15 flex items-center justify-center flex-shrink-0 cursor-pointer"
          >
            <X className="w-4 h-4" strokeWidth={2} />
          </button>
        </div>
      )}
    </div>
  );
};

// ---------------------------------------------------------------------------------------------
// Skip link (COGA objective 2, help users find what they need)
// ---------------------------------------------------------------------------------------------

export const SkipLink: React.FC<{ targetId: string }> = ({ targetId }) => (
  <a
    href={`#${targetId}`}
    onClick={(e) => {
      e.preventDefault();
      const el = document.getElementById(targetId);
      el?.focus();
      el?.scrollIntoView({ block: 'start' });
    }}
    className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:px-4 focus:py-2.5 focus:rounded-full focus:bg-[#1F4A34] focus:text-white focus:text-[14px] focus:font-semibold"
  >
    Skip to main content
  </a>
);

// ---------------------------------------------------------------------------------------------
// Display settings (COGA objective 8, support personalisation). Per tab, never synced.
// ---------------------------------------------------------------------------------------------

export interface DisplayPrefs {
  /** Text and controls 15% larger. */
  largerText: boolean;
  /** No slide, fade or spin animations. */
  lessMotion: boolean;
  /** "How this page works" starts open on every page. */
  helpOpen: boolean;
}

export const DEFAULT_DISPLAY_PREFS: DisplayPrefs = { largerText: false, lessMotion: false, helpOpen: false };
