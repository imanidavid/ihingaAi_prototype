import React, { useState } from 'react';
import { Check, KeyRound, Phone } from 'lucide-react';
import { computeOpenSignInAlerts, plainWhen } from '../../data/musanzeData';
import { CARD_CLASS, ConfirmModal, PRIMARY_BUTTON, SECONDARY_BUTTON } from '../coop/CoopUi';

export type SignInAlert = ReturnType<typeof computeOpenSignInAlerts>[number];

/** Repeated wrong passwords on one account: what happened, who to call, and the two answers (dashboard and Security & audit). */
export const SignInAlertCard: React.FC<{
  alert: SignInAlert;
  currentAccountId?: string;
  onSuspend: (accountId: string) => void;
  /** The administrator asked the person and it was really them. */
  onChecked: (accountName: string) => void;
  /** Left out where the sign-ins are already on the page. */
  onOpenSignIns?: () => void;
}> = ({ alert: a, currentAccountId, onSuspend, onChecked, onOpenSignIns }) => {
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  const name = a.accountName.split(' ')[0];
  return (
    <article className={`${CARD_CLASS} p-5 flex items-start gap-4`}>
      <span className="w-11 h-11 rounded-full bg-[#1F4A34] text-white flex items-center justify-center flex-shrink-0">
        <KeyRound className="w-5 h-5" strokeWidth={1.5} />
      </span>
      <div className="min-w-0 flex-1 space-y-3">
        <div>
          <h3 className="text-[16px] font-semibold text-[#17271D] leading-snug">
            Someone may be trying to get into {a.accountName}'s account
          </h3>
          <p className="mt-1 text-[14px] text-[#17271D] leading-relaxed">
            {a.count} wrong passwords {plainWhen(a.first).replace(' at ', ', ')} to {a.last.slice(11)}, from{' '}
            {a.location.replace(/^Outside /, 'outside ')}.
            {a.usualLocation && a.usualLocation !== a.location ? ` ${name} last signed in from ${a.usualLocation}.` : ''}{' '}
            <span className="font-semibold">{a.gotIn ? 'Someone then signed in.' : 'Nobody got in.'}</span>
          </p>
        </div>
        <p className="p-3 rounded-xl bg-[#F4F6EF] text-[14px] text-[#17271D] flex items-start gap-2">
          <Phone className="w-4 h-4 mt-0.5 text-[#1F4A34] flex-shrink-0" strokeWidth={1.5} />
          <span>
            Call {name} first{a.account?.phone ? `: ${a.account.phone}` : ''}. Not {name}? Suspend the account.
          </span>
        </p>
        <div className="flex flex-wrap items-center gap-2">
          {a.account && a.account.id !== currentAccountId && (
            <button type="button" onClick={() => setIsConfirmOpen(true)} className={PRIMARY_BUTTON}>
              Suspend account
            </button>
          )}
          <button type="button" onClick={() => onChecked(a.accountName)} className={SECONDARY_BUTTON}>
            <Check className="w-3.5 h-3.5" />
            It was {name}
          </button>
          {onOpenSignIns && (
            <button
              type="button"
              onClick={onOpenSignIns}
              className="px-2 h-9 text-[13px] font-semibold text-[#1F4A34] hover:underline cursor-pointer"
            >
              See all sign-ins
            </button>
          )}
        </div>
      </div>
      <ConfirmModal
        isOpen={isConfirmOpen}
        icon={KeyRound}
        title={`Suspend ${a.accountName}?`}
        body={`${a.accountName} cannot sign in until you turn the account back on in Users & access.`}
        confirmLabel="Suspend account"
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={() => {
          setIsConfirmOpen(false);
          if (a.account) onSuspend(a.account.id);
        }}
      />
    </article>
  );
};
