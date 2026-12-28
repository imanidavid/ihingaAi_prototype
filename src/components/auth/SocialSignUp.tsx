import React, { useState } from 'react';
import { ArrowRight, Info, X } from 'lucide-react';
import { useDialog } from '../a11y';
import type { UserAccount } from '../../types';
import { SOCIAL_SIGN_UP_PROVIDERS, socialSignUpBlock, type SocialProvider } from '../../data/rwandaAdminData';

/** The provider's own mark, drawn inline (no network request). */
export const ProviderLogo: React.FC<{ id: SocialProvider; className?: string }> = ({ id, className = 'w-5 h-5' }) => {
  if (id === 'google') {
    return (
      <svg viewBox="0 0 48 48" className={className} aria-hidden="true">
        <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.7 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12s5.4-12 12-12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z" />
        <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 15.1 19 12 24 12c3.1 0 5.8 1.2 7.9 3.1l5.7-5.7C34 6.1 29.3 4 24 4 16.3 4 9.7 8.3 6.3 14.7z" />
        <path fill="#4CAF50" d="M24 44c5.2 0 9.9-2 13.4-5.2l-6.2-5.2C29.2 35.1 26.7 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.5 5C9.5 39.6 16.2 44 24 44z" />
        <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-.8 2.2-2.2 4.2-4.1 5.6l6.2 5.2C37 39.2 44 34 44 24c0-1.3-.1-2.4-.4-3.5z" />
      </svg>
    );
  }
  if (id === 'apple') {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true" fill="currentColor">
        <path d="M16.37 1.43c0 1.14-.42 2.2-1.1 2.97-.82.93-1.97 1.5-3.05 1.42-.13-1.1.42-2.25 1.07-2.97.75-.85 2.03-1.48 3.08-1.42zM20.5 17.2c-.56 1.3-.83 1.88-1.55 3.03-1 1.6-2.42 3.6-4.18 3.62-1.56.01-1.96-1.02-4.08-1-2.12.01-2.56 1.02-4.12 1.01-1.76-.02-3.1-1.82-4.1-3.42-2.8-4.47-3.1-9.72-1.37-12.5 1.23-1.98 3.17-3.14 5-3.14 1.86 0 3.03 1.02 4.57 1.02 1.5 0 2.4-1.02 4.57-1.02 1.63 0 3.36.89 4.6 2.42-4.04 2.21-3.38 7.98.66 9.98z" />
      </svg>
    );
  }
  if (id === 'microsoft') {
    return (
      <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
        <rect x="1" y="1" width="10.5" height="10.5" fill="#F25022" />
        <rect x="12.5" y="1" width="10.5" height="10.5" fill="#7FBA00" />
        <rect x="1" y="12.5" width="10.5" height="10.5" fill="#00A4EF" />
        <rect x="12.5" y="12.5" width="10.5" height="10.5" fill="#FFB900" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <circle cx="12" cy="12" r="12" fill="#1877F2" />
      <path
        fill="#fff"
        d="M15.4 15.47l.53-3.47h-3.33V9.75c0-.95.47-1.88 1.95-1.88h1.51V4.92s-1.37-.23-2.68-.23c-2.74 0-4.53 1.66-4.53 4.66V12H5.8v3.47h3.05V24a12.1 12.1 0 003.75 0v-8.53h2.8z"
      />
    </svg>
  );
};

/** "Continue with …" buttons on the farmer sign-up screen. */
export const SocialProviderButtons: React.FC<{ onPick: (provider: SocialProvider) => void }> = ({ onPick }) => (
  <div className="grid grid-cols-2 gap-2.5">
    {SOCIAL_SIGN_UP_PROVIDERS.map((p) => (
      <button
        key={p.id}
        type="button"
        onClick={() => onPick(p.id)}
        aria-label={`Continue with ${p.name}`}
        className="h-11 px-4 rounded-full bg-white border border-[rgba(31,74,52,0.18)] hover:border-[rgba(31,74,52,0.35)] hover:bg-[#F4F6EF] text-[13px] font-medium text-[#17271D] flex items-center justify-center gap-2.5 cursor-pointer transition-colors"
      >
        <ProviderLogo id={p.id} className={`w-[18px] h-[18px] ${p.id === 'apple' ? 'text-black' : ''}`} />
        <span>{p.name}</span>
      </button>
    ))}
  </div>
);

interface SocialConsentDialogProps {
  provider: SocialProvider;
  accounts: UserAccount[];
  onCancel: () => void;
  onContinue: (fullName: string, email: string) => void;
  onGoToSignIn: () => void;
}

/**
 * The provider's sign-in window, simulated: it shows the name and email the provider would share.
 * An email that already belongs to an account is stopped here (staff accounts are invited, not signed up).
 */
export const SocialConsentDialog: React.FC<SocialConsentDialogProps> = ({
  provider,
  accounts,
  onCancel,
  onContinue,
  onGoToSignIn,
}) => {
  const info = SOCIAL_SIGN_UP_PROVIDERS.find((p) => p.id === provider)!;
  const [fullName, setFullName] = useState(info.demoName);
  const [email, setEmail] = useState(info.demoEmail);
  const [error, setError] = useState<string | null>(null);
  const [blocked, setBlocked] = useState<'staff' | 'farmer' | null>(null);
  const ref = useDialog<HTMLDivElement>(true, onCancel);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    setBlocked(null);
    if (!fullName.trim()) {
      setError('Enter the name on the account.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Enter an email address, for example name@gmail.com.');
      return;
    }
    const block = socialSignUpBlock(email, accounts);
    if (block) {
      setError(null);
      setBlocked(block);
      return;
    }
    setError(null);
    onContinue(fullName.trim(), email.trim());
  };

  const fieldClass =
    'w-full h-11 px-3.5 rounded-xl border border-[rgba(31,74,52,0.18)] bg-white text-[13px] text-[#17271D] focus:outline-none focus:border-[#1F4A34] focus:ring-2 focus:ring-[#1F4A34]/15';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#17271D]/45 backdrop-blur-[2px]">
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby="social-consent-title"
        className="w-full max-w-[400px] bg-white rounded-[20px] shadow-[0_12px_40px_rgba(23,39,29,0.25)] overflow-hidden"
      >
        <div className="flex items-center justify-between px-5 py-3 border-b border-[rgba(31,74,52,0.08)] bg-[#F4F6EF]">
          <span className="flex items-center gap-2 text-[12px] font-medium text-[#5B665E]">
            <ProviderLogo id={provider} className={`w-4 h-4 ${provider === 'apple' ? 'text-black' : ''}`} />
            Sign in with {info.name} · simulated
          </span>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close"
            className="w-8 h-8 -mr-1.5 rounded-full flex items-center justify-center text-[#5B665E] hover:bg-white hover:text-[#17271D] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={submit} className="p-6 space-y-5" noValidate>
          <div>
            <h2 id="social-consent-title" className="text-[20px] font-medium text-[#17271D] tracking-tight">
              IHINGA AI wants to use your {info.name} account
            </h2>
            <p className="mt-1 text-[12.5px] font-light text-[#5B665E] leading-relaxed">
              {info.name} will share your name and email address. IHINGA AI will create a farmer account for you.
            </p>
          </div>

          <div className="space-y-3">
            <label className="block">
              <span className="block text-[12.5px] font-medium text-[#17271D] mb-1.5">Name</span>
              <input value={fullName} onChange={(e) => setFullName(e.target.value)} autoComplete="name" className={fieldClass} />
            </label>
            <label className="block">
              <span className="block text-[12.5px] font-medium text-[#17271D] mb-1.5">Email</span>
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  setBlocked(null);
                }}
                autoComplete="email"
                aria-invalid={Boolean(error || blocked)}
                className={fieldClass}
              />
            </label>
            <p className="flex gap-2 text-[11.5px] font-light text-[#5B665E] leading-snug">
              <Info className="w-3.5 h-3.5 mt-0.5 shrink-0" />
              <span>In the prototype you can change these. A real {info.name} account would fill them in.</span>
            </p>
          </div>

          {error && (
            <p role="alert" className="text-[12.5px] text-[#17271D] bg-[#F4F6EF] border border-[rgba(31,74,52,0.15)] rounded-xl px-3.5 py-2.5">
              {error}
            </p>
          )}
          {blocked && (
            <div role="alert" className="rounded-xl bg-[#F4F6EF] border border-[rgba(31,74,52,0.15)] px-4 py-3 space-y-2">
              <p className="text-[12.5px] font-medium text-[#17271D]">
                {blocked === 'staff' ? 'This email has a staff account. Sign in instead.' : 'This email already has a farmer account. Sign in instead.'}
              </p>
              {blocked === 'staff' && (
                <p className="text-[12px] font-light text-[#5B665E] leading-snug">
                  Only farmers sign up. Cooperative leaders, officers, researchers and administrators get an invitation from the administrator.
                </p>
              )}
              <button
                type="button"
                onClick={onGoToSignIn}
                className="text-[12.5px] font-semibold text-[#1F4A34] hover:underline cursor-pointer"
              >
                Go to sign in
              </button>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={onCancel}
              className="h-10 px-4 rounded-full text-[12.5px] font-medium text-[#5B665E] hover:text-[#17271D] hover:bg-[#F4F6EF] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="h-10 px-5 rounded-full bg-[#1F4A34] text-white text-[12.5px] font-semibold hover:bg-[#2C6343] flex items-center gap-1.5 cursor-pointer"
            >
              Continue
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
