import React, { useState } from 'react';
import { Check, CheckCircle2, CircleAlert, Clock, KeyRound, Languages, LogIn, Settings, ShieldCheck, User } from 'lucide-react';
import { LoginAttempt, SecuritySettings, UserAccount } from '../types';
import { MUSANZE_RECORD, ROLE_LABELS, ROLE_PURPOSE, forecastHeroImg, plainWhen, stampSortKey } from '../data/musanzeData';
import { maskPhone, validateRwandaPhone } from '../data/rwandaAdminData';
import { VerificationCodeInput } from './auth/VerificationCodeInput';
import { changePhoneKeepingCursor } from './auth/phoneInput';
import { CARD_CLASS, CoopModal, PRIMARY_BUTTON, SECONDARY_BUTTON, TEXT_INPUT } from './coop/CoopUi';
import { PageHero } from './PageHero';

type Icon = React.ComponentType<{ className?: string; strokeWidth?: number }>;
export type ProfileChange = Partial<Pick<UserAccount, 'fullName' | 'email' | 'phone' | 'preferredLanguage'>>;

interface SettingsViewProps {
  account: UserAccount;
  /** Every account, so a phone or email is never used twice. */
  accounts: UserAccount[];
  loginAttempts: LoginAttempt[];
  securitySettings: SecuritySettings;
  onSaveProfile: (change: ProfileChange) => void;
  onChangePassword: (password: string) => void;
  /** Administrators only: the safety rules for everyone. */
  onOpenSafetyRules?: () => void;
}

const LABEL = 'block text-[13px] text-[#5B665E] mb-1.5';
const LAST_SIGN_INS = 5;

const CardHead: React.FC<{ id: string; icon: Icon; title: string; about: string; action?: React.ReactNode }> = ({ id, icon: HIcon, title, about, action }) => (
  <div className="flex items-start justify-between gap-3 mb-4">
    <div className="flex items-start gap-3">
      <span className="w-11 h-11 rounded-full bg-[#E4ECDB] text-[#1F4A34] flex items-center justify-center flex-shrink-0">
        <HIcon className="w-5 h-5" strokeWidth={1.5} />
      </span>
      <div>
        <h2 id={id} className="text-[19px] font-semibold text-[#17271D] leading-tight">{title}</h2>
        <p className="text-[13.5px] text-[#5B665E] mt-0.5">{about}</p>
      </div>
    </div>
    {action}
  </div>
);

const Row: React.FC<{ label: string; children: React.ReactNode }> = ({ label, children }) => (
  <div className="py-3 sm:flex sm:items-baseline sm:gap-4">
    <dt className="text-[13.5px] text-[#5B665E] sm:w-32 flex-shrink-0">{label}</dt>
    <dd className="text-[15px] font-semibold text-[#17271D] break-words min-w-0">{children}</dd>
  </div>
);

const digits = (phone: string) => phone.replace(/\D/g, '').slice(-9);

/** Name, email and phone. A new phone number is confirmed with a code before anything is saved. */
const ProfileModal: React.FC<{
  account: UserAccount;
  accounts: UserAccount[];
  onClose: () => void;
  onSave: (change: ProfileChange) => void;
}> = ({ account, accounts, onClose, onSave }) => {
  const [name, setName] = useState(account.fullName);
  const [email, setEmail] = useState(account.email ?? '');
  const [phone, setPhone] = useState(account.phone);
  const [isConfirming, setIsConfirming] = useState(false);

  const others = accounts.filter((a) => a.id !== account.id);
  const cleanEmail = email.trim().toLowerCase();
  // Cooperative leaders sign in with their phone; everyone else on this page signs in with their email
  const emailNeeded = account.role !== 'cooperative';
  const emailProblem = !cleanEmail
    ? emailNeeded
      ? 'You need an email to sign in.'
      : ''
    : !/^\S+@\S+\.\S+$/.test(cleanEmail)
    ? 'This email is not complete.'
    : others.some((a) => a.email?.toLowerCase() === cleanEmail)
    ? 'Someone else uses this email.'
    : '';
  const phoneProblem = !validateRwandaPhone(phone)
    ? 'Write a Rwandan number: +250 7…'
    : others.some((a) => digits(a.phone) === digits(phone))
    ? 'Someone else uses this number.'
    : '';
  const nameProblem = name.trim() ? '' : 'Write your name.';
  const phoneChanged = digits(phone) !== digits(account.phone);
  const change: ProfileChange = {
    ...(name.trim() !== account.fullName && { fullName: name.trim() }),
    ...(cleanEmail !== (account.email ?? '').toLowerCase() && { email: cleanEmail || undefined }),
    ...(phoneChanged && { phone }),
  };
  const canSave = !nameProblem && !emailProblem && !phoneProblem && Object.keys(change).length > 0;
  const problem = (text: string) => text && <span className="block mt-1.5 text-[13px] text-[#17271D]">{text}</span>;

  return (
    <CoopModal
      isOpen
      onClose={onClose}
      title={isConfirming ? 'Is this your number?' : 'Change your details'}
      subtitle={isConfirming ? 'Type the code we sent to the new number.' : undefined}
      icon={User}
      maxWidth="max-w-[480px]"
      footer={
        isConfirming ? (
          <button type="button" onClick={() => setIsConfirming(false)} className={SECONDARY_BUTTON}>
            Back
          </button>
        ) : (
          <>
            <button type="button" onClick={onClose} className={SECONDARY_BUTTON}>
              Cancel
            </button>
            <button type="button" disabled={!canSave} onClick={() => (phoneChanged ? setIsConfirming(true) : onSave(change))} className={PRIMARY_BUTTON}>
              {phoneChanged ? 'Next: confirm the number' : 'Save'}
            </button>
          </>
        )
      }
    >
      {isConfirming ? (
        <VerificationCodeInput
          expectedCode="246810"
          demoHintCode="246810"
          destinationMasked={maskPhone(phone)}
          destinationType="sms"
          buttonLabel="Confirm and save"
          onSuccess={() => onSave(change)}
        />
      ) : (
        <>
          <label className="block">
            <span className={LABEL}>Full name</span>
            <input value={name} onChange={(e) => setName(e.target.value)} className={TEXT_INPUT} />
            {problem(nameProblem)}
          </label>
          <label className="block">
            <span className={LABEL}>{emailNeeded ? 'Email (you sign in with it)' : 'Email (you can leave it empty)'}</span>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} className={TEXT_INPUT} />
            {problem(emailProblem)}
          </label>
          <label className="block">
            <span className={LABEL}>{emailNeeded ? 'Phone number' : 'Phone number (you sign in with it)'}</span>
            <input type="tel" value={phone} onChange={(e) => changePhoneKeepingCursor(e, phone, setPhone)} className={TEXT_INPUT} />
            {problem(phoneProblem)}
          </label>
        </>
      )}
    </CoopModal>
  );
};

/** New password, checked against the rules the administrator set in Security & audit. */
const PasswordModal: React.FC<{
  account: UserAccount;
  rules: SecuritySettings;
  onClose: () => void;
  onSave: (password: string) => void;
}> = ({ account, rules, onClose, onSave }) => {
  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [again, setAgain] = useState('');
  const [isWrong, setIsWrong] = useState(false);
  const checks = [
    { label: `At least ${rules.passwordMinLength} letters or numbers`, ok: next.length >= rules.passwordMinLength },
    ...(rules.passwordNeedsNumber ? [{ label: 'At least one number', ok: /\d/.test(next) }] : []),
    { label: 'Not the same as now', ok: next !== '' && next !== current },
    { label: 'Written the same twice', ok: next !== '' && next === again },
  ];

  return (
    <CoopModal
      isOpen
      onClose={onClose}
      title="Change your password"
      subtitle="You use the new one the next time you sign in."
      icon={KeyRound}
      maxWidth="max-w-[480px]"
      footer={
        <>
          <button type="button" onClick={onClose} className={SECONDARY_BUTTON}>
            Cancel
          </button>
          <button
            type="button"
            disabled={!current || checks.some((c) => !c.ok)}
            onClick={() => (account.password && current !== account.password ? setIsWrong(true) : onSave(next))}
            className={PRIMARY_BUTTON}
          >
            Save password
          </button>
        </>
      }
    >
      <label className="block">
        <span className={LABEL}>Your password now</span>
        <input
          type="password"
          autoComplete="current-password"
          value={current}
          onChange={(e) => {
            setCurrent(e.target.value);
            setIsWrong(false);
          }}
          className={TEXT_INPUT}
        />
        {isWrong && (
          <span role="alert" className="block mt-1.5 text-[13px] font-semibold text-[#17271D]">
            This is not your password now. Try again.
          </span>
        )}
      </label>
      <label className="block">
        <span className={LABEL}>New password</span>
        <input type="password" autoComplete="new-password" value={next} onChange={(e) => setNext(e.target.value)} className={TEXT_INPUT} />
      </label>
      <label className="block">
        <span className={LABEL}>New password again</span>
        <input type="password" autoComplete="new-password" value={again} onChange={(e) => setAgain(e.target.value)} className={TEXT_INPUT} />
      </label>
      <ul className="p-3.5 rounded-[16px] bg-[#F4F6EF] space-y-1.5">
        {checks.map((c) => (
          <li key={c.label} className={`flex items-center gap-2 text-[13.5px] ${c.ok ? 'text-[#1F4A34] font-semibold' : 'text-[#5B665E]'}`}>
            <span className={`w-5 h-5 rounded-full border flex items-center justify-center flex-shrink-0 ${c.ok ? 'bg-[#1F4A34] border-[#1F4A34] text-white' : 'border-[#5B665E]/50'}`}>
              {c.ok && <Check className="w-3 h-3" strokeWidth={3} />}
            </span>
            {c.label}
          </li>
        ))}
      </ul>
    </CoopModal>
  );
};

/**
 * Settings for staff (administrator, officer, cooperative leader, researcher): your own details, your
 * language, how your account is kept safe and your last sign-ins. Farmers have FarmerSettingsView.
 */
export const SettingsView: React.FC<SettingsViewProps> = ({
  account,
  accounts,
  loginAttempts,
  securitySettings,
  onSaveProfile,
  onChangePassword,
  onOpenSafetyRules,
}) => {
  const [editing, setEditing] = useState<'profile' | 'password' | null>(null);

  const mine = loginAttempts
    .filter(
      (a) =>
        a.accountName === account.fullName ||
        a.identifier.toLowerCase() === account.email?.toLowerCase() ||
        (!a.identifier.includes('@') && digits(a.identifier) === digits(account.phone))
    )
    .map((a, order) => ({ a, order }))
    .sort((x, y) => stampSortKey(y.a.at) - stampSortKey(x.a.at) || y.order - x.order)
    .map((x) => x.a);
  // A new password settles the failed tries before it
  const settledAt = account.passwordChangedAt ? stampSortKey(account.passwordChangedAt) : 0;
  const failed = mine.filter((a) => !a.success && stampSortKey(a.at) > settledAt).length;
  const hasCode = securitySettings.twoStepRoles.includes(account.role);
  const firstName = account.fullName.split(' ')[0];
  const sectors = account.scope?.sectors ?? [];
  const area = account.coopDetails?.cooperativeName ?? account.scope?.cooperative ?? (sectors.length > 0 ? sectors.join(', ') : `${account.district}, all ${MUSANZE_RECORD.allSectors.length} sectors`);

  return (
    <div className="space-y-6">
      <PageHero
        badge="Settings"
        badgeIcon={Settings}
        title={
          failed > 0
            ? `${failed} ${failed === 1 ? 'try' : 'tries'} to sign in to your account did not work.`
            : `Your account is in order, ${firstName}.`
        }
        subtitle={
          failed > 0
            ? 'If that was not you, change your password below. Here you also change your details and language.'
            : 'Here you change your own details, language and password.'
        }
        image={forecastHeroImg}
        imageAlt="Misty farm hills at dawn"
      />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <div className="space-y-6">
          <section className={`${CARD_CLASS} p-5 md:p-6`} aria-labelledby="settings-you">
            <CardHead
              id="settings-you"
              icon={User}
              title="About you"
              about="Other people see your name on what you do."
              action={
                <button type="button" onClick={() => setEditing('profile')} aria-label="Change your details" className={SECONDARY_BUTTON}>
                  Change
                </button>
              }
            />
            <dl className="divide-y divide-[rgba(31,74,52,0.08)]">
              <Row label="Name">{account.fullName}</Row>
              <Row label="Email">{account.email || 'Not added'}</Row>
              <Row label="Phone">{maskPhone(account.phone)}</Row>
              <Row label="Your role">
                {ROLE_LABELS[account.role]}
                <span className="block text-[13.5px] font-normal text-[#5B665E]">{ROLE_PURPOSE[account.role]}</span>
              </Row>
              <Row label={account.role === 'cooperative' ? 'Cooperative' : 'Your area'}>{area}</Row>
            </dl>
          </section>

          <section className={`${CARD_CLASS} p-5 md:p-6`} aria-labelledby="settings-language">
            <CardHead id="settings-language" icon={Languages} title="Your language" about="The pages change as soon as you choose. It is kept on your account." />
            <div role="radiogroup" aria-labelledby="settings-language" className="grid grid-cols-2 gap-3">
              {(
                [
                  { id: 'rw', label: 'Kinyarwanda' },
                  { id: 'en', label: 'English' },
                ] as const
              ).map((l) => {
                const on = account.preferredLanguage === l.id;
                return (
                  <button
                    key={l.id}
                    type="button"
                    role="radio"
                    aria-checked={on}
                    onClick={() => !on && onSaveProfile({ preferredLanguage: l.id })}
                    className={`h-12 px-4 rounded-[16px] border text-[15px] font-semibold flex items-center justify-between cursor-pointer transition-colors ${
                      on ? 'bg-[#E4ECDB] border-[#1F4A34] text-[#17271D]' : 'bg-white border-[rgba(31,74,52,0.18)] text-[#17271D] hover:border-[#1F4A34]'
                    }`}
                  >
                    {l.label}
                    {on && <Check className="w-4 h-4 text-[#1F4A34]" strokeWidth={2.5} />}
                  </button>
                );
              })}
            </div>
          </section>
        </div>

        <div className="space-y-6">
          <section className={`${CARD_CLASS} p-5 md:p-6`} aria-labelledby="settings-safe">
            <CardHead
              id="settings-safe"
              icon={ShieldCheck}
              title="Keeping your account safe"
              about="What protects your account today."
              action={
                <button type="button" onClick={() => setEditing('password')} className={`${SECONDARY_BUTTON} flex-shrink-0`}>
                  Change password
                </button>
              }
            />
            <ul className="space-y-3 text-[14.5px] text-[#17271D]">
              <li className="flex items-start gap-3">
                <KeyRound className="w-5 h-5 text-[#1F4A34] flex-shrink-0" strokeWidth={1.5} />
                {account.passwordChangedAt && `You changed your password ${plainWhen(account.passwordChangedAt)}. `}
                {hasCode ? 'After your password, we ask for a 6-digit code.' : 'You sign in with your password only, no code.'}
              </li>
              <li className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-[#1F4A34] flex-shrink-0" strokeWidth={1.5} />
                We sign you out after {securitySettings.timeoutMinutes[account.role]} minutes without use.
              </li>
            </ul>
            {onOpenSafetyRules ? (
              <button type="button" onClick={onOpenSafetyRules} className="mt-4 text-[14px] font-semibold text-[#1F4A34] hover:underline cursor-pointer">
                Change these rules for everyone
              </button>
            ) : (
              <p className="mt-4 text-[13.5px] text-[#5B665E]">The administrator sets these rules.</p>
            )}
          </section>

          <section className={`${CARD_CLASS} p-5 md:p-6`} aria-labelledby="settings-signins">
            <CardHead id="settings-signins" icon={LogIn} title="Your last sign-ins" about="See one that was not you? Change your password." />
            {mine.length === 0 ? (
              <p className="text-[14px] text-[#5B665E]">{account.lastSignIn ? `Signed in, ${plainWhen(account.lastSignIn)}.` : 'No sign-in written down yet.'}</p>
            ) : (
              <ul className="divide-y divide-[rgba(31,74,52,0.08)]">
                {mine.slice(0, LAST_SIGN_INS).map((a) => (
                  <li key={a.id} className="py-3 flex items-start gap-3">
                    {a.success ? (
                      <CheckCircle2 className="w-5 h-5 text-[#3E8E55] flex-shrink-0" strokeWidth={1.75} />
                    ) : (
                      <CircleAlert className="w-5 h-5 text-[#17271D] flex-shrink-0" strokeWidth={1.75} />
                    )}
                    <span className="min-w-0">
                      <span className="block text-[15px] font-semibold text-[#17271D]">
                        {a.success ? 'Signed in' : `Did not work: ${(a.reason ?? 'unknown').toLowerCase()}`}, {plainWhen(a.at)}
                      </span>
                      <span className="block text-[13.5px] text-[#5B665E]">
                        {a.device} · {a.location}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </div>
      </div>

      {editing === 'profile' && (
        <ProfileModal
          account={account}
          accounts={accounts}
          onClose={() => setEditing(null)}
          onSave={(change) => {
            onSaveProfile(change);
            setEditing(null);
          }}
        />
      )}
      {editing === 'password' && (
        <PasswordModal
          account={account}
          rules={securitySettings}
          onClose={() => setEditing(null)}
          onSave={(password) => {
            onChangePassword(password);
            setEditing(null);
          }}
        />
      )}
    </div>
  );
};
