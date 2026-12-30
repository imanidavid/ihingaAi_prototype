import React, { useEffect, useState } from 'react';
import {
  Bell,
  Check,
  KeyRound,
  Languages,
  MessageSquare,
  Phone,
  Plus,
  Smartphone,
  Sprout,
  User,
  X,
} from 'lucide-react';
import { UserProfileSettings } from '../types';
import { MUSANZE_RECORD, MUSANZE_SECTORS_CELLS } from '../data/musanzeData';
import { COOPERATIVE_OPTIONS, CROP_OPTIONS, maskPhone } from '../data/rwandaAdminData';
import { PillSelect } from './PillSelect';
import { TEXT_INPUT, Toggle } from './coop/CoopUi';

interface FarmerSettingsViewProps {
  settings: UserProfileSettings;
  onSaveSettings: (newSettings: UserProfileSettings) => void;
  onUnsavedStateChange: (hasUnsaved: boolean) => void;
}

type Icon = React.ComponentType<{ className?: string; strokeWidth?: number }>;
type Editing = null | 'farm' | 'profile' | 'password';

const CARD = 'bg-[#FBFCF8] rounded-[16px] p-5 md:p-6 border border-[rgba(31,74,52,0.10)] shadow-[0_2px_12px_rgba(31,74,52,0.05)]';
const LABEL = 'block text-[14px] text-[#5B665E] mb-1.5';
const BIG_INPUT = `${TEXT_INPUT} !h-12 !text-[15px]`;

/** A large choice tile: icon, word, tick when chosen. */
const ChoiceTile: React.FC<{ icon: Icon; word: string; hint?: string; on: boolean; disabled?: boolean; onClick: () => void }> = ({
  icon: TIcon,
  word,
  hint,
  on,
  disabled,
  onClick,
}) => (
  <button
    type="button"
    aria-pressed={on}
    disabled={disabled}
    onClick={onClick}
    className={`relative flex items-center gap-3 p-4 rounded-[14px] border text-left transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
      on ? 'border-[#1F4A34] bg-[#E4ECDB]/60' : 'border-[rgba(31,74,52,0.14)] bg-white hover:bg-[#E4ECDB]/40'
    }`}
  >
    <span className="w-11 h-11 rounded-full bg-[#E4ECDB] flex items-center justify-center flex-shrink-0">
      <TIcon className="w-6 h-6 text-[#1F4A34]" strokeWidth={1.5} />
    </span>
    <span className="min-w-0">
      <span className="block text-[16px] font-semibold text-[#17271D]">{word}</span>
      {hint && <span className="block text-[13px] text-[#5B665E]">{hint}</span>}
    </span>
    {on && (
      <span className="absolute top-2.5 right-2.5 w-6 h-6 rounded-full bg-[#1F4A34] flex items-center justify-center">
        <Check className="w-4 h-4 text-white" strokeWidth={2.5} />
      </span>
    )}
  </button>
);

/** Section heading with a big icon. */
const SectionHead: React.FC<{ icon: Icon; title: string; sub: string; action?: React.ReactNode }> = ({ icon: SIcon, title, sub, action }) => (
  <div className="flex items-start justify-between gap-3 mb-4">
    <div className="flex items-start gap-3">
      <span className="w-11 h-11 rounded-full bg-[#E4ECDB] flex items-center justify-center flex-shrink-0">
        <SIcon className="w-6 h-6 text-[#1F4A34]" strokeWidth={1.5} />
      </span>
      <div>
        <h2 className="text-[19px] font-semibold text-[#17271D] leading-tight">{title}</h2>
        <p className="text-[14px] text-[#5B665E] mt-0.5">{sub}</p>
      </div>
    </div>
    {action}
  </div>
);

const ChangeButton: React.FC<{ onClick: () => void }> = ({ onClick }) => (
  <button
    type="button"
    onClick={onClick}
    className="px-4 py-2 rounded-full bg-white text-[#1F4A34] border border-[rgba(31,74,52,0.20)] text-[14px] font-semibold hover:bg-[#E4ECDB] cursor-pointer flex-shrink-0"
  >
    Change
  </button>
);

/**
 * Farmer settings: one page, no tabs. The page says what it is for at the top, then the choices
 * farmers change most (language, how we reach you, what we send) as big tiles and switches that save
 * at once. Farm, profile and password are short summaries with "Change", which opens a small form.
 */
export const FarmerSettingsView: React.FC<FarmerSettingsViewProps> = ({ settings, onSaveSettings, onUnsavedStateChange }) => {
  const [saved, setSaved] = useState<UserProfileSettings>(settings);
  const [draft, setDraft] = useState<UserProfileSettings>(settings);
  // A farmer with no farm yet (signed up with Google etc.) starts on the farm form.
  const [editing, setEditing] = useState<Editing>(settings.sector ? null : 'farm');
  useEffect(() => {
    if (!settings.sector) document.getElementById('settings-farm')?.scrollIntoView({ block: 'start' });
    // Only when the page opens
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  // The language can also change from the top bar while this page is open: keep both copies in step
  useEffect(() => {
    const languages = { preferredLanguage: settings.preferredLanguage, messageLanguage: settings.messageLanguage };
    setSaved((prev) => ({ ...prev, ...languages }));
    setDraft((prev) => ({ ...prev, ...languages }));
  }, [settings.preferredLanguage, settings.messageLanguage]);
  const [toast, setToast] = useState<string | null>(null);
  const [showSmsModal, setShowSmsModal] = useState(false);
  const [newCrop, setNewCrop] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  /** Language, channel and switches save straight away. */
  const saveNow = (updated: UserProfileSettings, msg = 'Saved') => {
    setSaved(updated);
    setDraft(updated);
    onSaveSettings(updated);
    showToast(msg);
  };

  const openEditor = (which: Editing) => {
    setDraft(saved);
    setEditing(which);
  };
  const edit = (updated: UserProfileSettings) => {
    setDraft(updated);
    onUnsavedStateChange(true);
  };
  const closeEditor = () => {
    setDraft(saved);
    setEditing(null);
    setCurrentPassword('');
    setNewPassword('');
    setConfirmPassword('');
    setNewCrop('');
    onUnsavedStateChange(false);
  };
  const saveEditor = () => {
    if (editing === 'password') {
      showToast('Password changed');
    } else {
      setSaved(draft);
      onSaveSettings(draft);
      showToast('Saved');
    }
    closeEditor();
  };

  const firstName = saved.fullName.split(' ')[0];
  const cells = draft.sector ? MUSANZE_SECTORS_CELLS[draft.sector] || [] : [];
  const cropChoices = [...CROP_OPTIONS, ...draft.cropsGrown.filter((c) => !CROP_OPTIONS.includes(c))];
  const toggleCrop = (crop: string) => {
    const has = draft.cropsGrown.includes(crop);
    edit({ ...draft, cropsGrown: has ? draft.cropsGrown.filter((c) => c !== crop) : [...draft.cropsGrown, crop] });
  };
  const addCrop = () => {
    const name = newCrop.trim().replace(/\s+/g, ' ');
    if (!name) return;
    const existing = cropChoices.find((c) => c.toLowerCase() === name.toLowerCase());
    const crop = existing || name.charAt(0).toUpperCase() + name.slice(1);
    if (!draft.cropsGrown.includes(crop)) edit({ ...draft, cropsGrown: [...draft.cropsGrown, crop] });
    setNewCrop('');
  };
  const passwordsMismatch = confirmPassword !== '' && confirmPassword !== newPassword;
  const passwordReady = currentPassword !== '' && newPassword.length >= 8 && confirmPassword === newPassword;

  const editorButtons = (canSave = true) => (
    <div className="mt-5 flex flex-col sm:flex-row gap-2.5">
      <button
        type="button"
        onClick={saveEditor}
        disabled={!canSave}
        className="flex-1 inline-flex items-center justify-center gap-1.5 px-5 py-3 rounded-full bg-[#1F4A34] text-white text-[15px] font-semibold hover:bg-[#2C6343] shadow-xs cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      >
        <Check className="w-4 h-4" strokeWidth={2} />
        Save
      </button>
      <button
        type="button"
        onClick={closeEditor}
        className="px-5 py-3 rounded-full bg-white text-[#17271D] border border-[rgba(31,74,52,0.20)] text-[15px] font-semibold hover:bg-[#F4F6EF] cursor-pointer"
      >
        Cancel
      </button>
    </div>
  );

  const summaryRow = (label: string, value: string) => (
    <div className="flex flex-col sm:flex-row sm:items-baseline gap-0.5 sm:gap-3 py-2.5">
      <span className="text-[14px] text-[#5B665E] sm:w-36 flex-shrink-0">{label}</span>
      <span className="text-[16px] font-semibold text-[#17271D]">{value || '—'}</span>
    </div>
  );

  return (
    <div className="space-y-6 pb-24 max-w-4xl">
      {toast && (
        <div className="fixed top-20 right-6 z-50 bg-[#1F4A34] text-white text-[13px] font-medium px-4 py-2.5 rounded-full shadow-lg flex items-center gap-2 animate-in fade-in">
          <Check className="w-4 h-4 text-[#E4ECDB]" strokeWidth={2} />
          <span>{toast}</span>
        </div>
      )}

      {/* What this page is for */}
      <div>
        <h1 className="text-[26px] font-semibold text-[#17271D]">Your settings</h1>
        <p className="text-[16px] text-[#5B665E] mt-1">
          {firstName}, choose your language, how we reach you, and tell us about your farm.
        </p>
      </div>

      {/* 1. Language */}
      <section className={CARD}>
        <SectionHead icon={Languages} title="Language" sub="For the app and your messages." />
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {(['Kinyarwanda', 'English'] as const).map((lang) => (
            <ChoiceTile
              key={lang}
              icon={Languages}
              word={lang}
              on={saved.preferredLanguage === lang}
              onClick={() => saveNow({ ...saved, preferredLanguage: lang, messageLanguage: lang }, `Language: ${lang}`)}
            />
          ))}
        </div>
      </section>

      {/* 2. How we reach you + what we send */}
      <section className={CARD}>
        <SectionHead icon={Bell} title="Warnings and advice" sub="How we reach you, and what we send." />

        {saved.isSmsStopped && (
          <div className="mb-4 p-4 rounded-xl bg-[#E4ECDB]/60 border border-[rgba(31,74,52,0.12)] flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-[15px] font-semibold text-[#17271D] block">SMS is off</span>
              <span className="text-[14px] text-[#5B665E]">You still see warnings and advice in the app.</span>
            </div>
            <button
              type="button"
              onClick={() => saveNow({ ...saved, isSmsStopped: false, alertChannel: 'SMS' }, 'SMS is on')}
              className="px-4 py-2 rounded-full bg-[#1F4A34] text-white text-[14px] font-semibold hover:bg-[#2C6343] cursor-pointer"
            >
              Turn SMS back on
            </button>
          </div>
        )}

        <p className="text-[15px] font-medium text-[#17271D] mb-2">How should we reach you?</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <ChoiceTile
            icon={MessageSquare}
            word="SMS"
            hint="Works on any phone"
            on={saved.alertChannel === 'SMS'}
            disabled={saved.isSmsStopped}
            onClick={() => saveNow({ ...saved, alertChannel: 'SMS' })}
          />
          <ChoiceTile
            icon={Phone}
            word="Voice call"
            hint="We read it to you"
            on={saved.alertChannel === 'Voice call'}
            onClick={() => saveNow({ ...saved, alertChannel: 'Voice call' })}
          />
          <ChoiceTile
            icon={Smartphone}
            word="App only"
            hint="No SMS or calls"
            on={saved.alertChannel === 'In-app only'}
            onClick={() => saveNow({ ...saved, alertChannel: 'In-app only' })}
          />
        </div>

        <p className="text-[15px] font-medium text-[#17271D] mt-5 mb-2">What should we send?</p>
        <div className="divide-y divide-[rgba(31,74,52,0.06)] rounded-xl border border-[rgba(31,74,52,0.08)] bg-white">
          {(
            [
              { key: 'notifyEarlyWarnings', label: 'Weather warnings' },
              { key: 'notifyCropAdvisories', label: 'Crop advice' },
              { key: 'notifyCalendarReminders', label: 'Planting and harvest reminders' },
              { key: 'notifyCoopMessages', label: 'Messages from your officer' },
            ] as const
          ).map((row) => (
            <div key={row.key} className="flex items-center justify-between gap-3 px-4 py-3.5">
              <span className="text-[16px] text-[#17271D]">{row.label}</span>
              <Toggle
                label={row.label}
                checked={saved[row.key]}
                onChange={(v) => saveNow({ ...saved, [row.key]: v }, v ? 'Turned on' : 'Turned off')}
              />
            </div>
          ))}
        </div>

        {!saved.isSmsStopped && (
          <button
            type="button"
            onClick={() => setShowSmsModal(true)}
            className="mt-4 text-[14px] font-medium text-[#5B665E] hover:text-[#17271D] hover:underline cursor-pointer"
          >
            Stop all SMS
          </button>
        )}
      </section>

      {/* 3. Farm */}
      <section id="settings-farm" className={`${CARD} scroll-mt-24`}>
        <SectionHead
          icon={Sprout}
          title="Your farm"
          sub="We use this to send warnings and advice for your crops."
          action={editing !== 'farm' ? <ChangeButton onClick={() => openEditor('farm')} /> : undefined}
        />
        {editing !== 'farm' ? (
          <div className="divide-y divide-[rgba(31,74,52,0.06)]">
            {summaryRow('Where', saved.sector ? `${saved.sector} · ${saved.cell}` : 'Not added yet')}
            {summaryRow('Crops', saved.cropsGrown.length > 0 ? saved.cropsGrown.join(', ') : 'Not added yet')}
            {summaryRow('Farm size', `${saved.farmSizeHa} ha`)}
            {summaryRow('Cooperative', saved.cooperative)}
          </div>
        ) : (
          <div className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <PillSelect
                label={`Sector (${draft.district || MUSANZE_RECORD.districtName})`}
                value={draft.sector}
                onChange={(sector) => edit({ ...draft, sector, cell: (MUSANZE_SECTORS_CELLS[sector] || [])[0] || '' })}
                options={MUSANZE_RECORD.allSectors.map((s) => ({ value: s, label: s }))}
              />
              <PillSelect
                label="Cell"
                value={draft.cell}
                onChange={(cell) => edit({ ...draft, cell })}
                disabled={!draft.sector}
                options={cells.map((c) => ({ value: c, label: c }))}
              />
              <label className="block">
                <span className={LABEL}>Farm size (hectares)</span>
                <input
                  inputMode="decimal"
                  value={String(draft.farmSizeHa)}
                  onChange={(e) => edit({ ...draft, farmSizeHa: parseFloat(e.target.value.replace(',', '.')) || 0 })}
                  className={BIG_INPUT}
                />
              </label>
            </div>
            <div>
              <span className={LABEL}>Crops you grow (tap to choose)</span>
              <div className="flex flex-wrap gap-2">
                {cropChoices.map((crop) => {
                  const on = draft.cropsGrown.includes(crop);
                  return (
                    <button
                      key={crop}
                      type="button"
                      aria-pressed={on}
                      onClick={() => toggleCrop(crop)}
                      className={`px-4 py-2.5 rounded-full text-[14px] border flex items-center gap-1.5 cursor-pointer transition-colors ${
                        on
                          ? 'bg-[#1F4A34] text-white border-[#1F4A34] font-semibold'
                          : 'bg-white text-[#17271D] border-[rgba(31,74,52,0.18)] hover:bg-[#E4ECDB]'
                      }`}
                    >
                      {on && <Check className="w-4 h-4" strokeWidth={2} />}
                      {crop}
                    </button>
                  );
                })}
              </div>
              <div className="mt-3 flex items-center gap-2 max-w-sm">
                <input
                  value={newCrop}
                  onChange={(e) => setNewCrop(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      e.preventDefault();
                      addCrop();
                    }
                  }}
                  placeholder="Another crop, e.g. Sorghum"
                  aria-label="Add another crop"
                  className={BIG_INPUT}
                />
                <button
                  type="button"
                  onClick={addCrop}
                  disabled={!newCrop.trim()}
                  className="h-12 px-4 rounded-full bg-white text-[#1F4A34] border border-[rgba(31,74,52,0.20)] text-[14px] font-semibold hover:bg-[#E4ECDB] flex items-center gap-1 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                >
                  <Plus className="w-4 h-4" strokeWidth={2} />
                  Add
                </button>
              </div>
            </div>
            <PillSelect
              label="Cooperative"
              value={draft.cooperative}
              onChange={(cooperative) => edit({ ...draft, cooperative })}
              options={COOPERATIVE_OPTIONS.map((c) => ({ value: c, label: c }))}
            />
            {draft.cooperative !== saved.cooperative && (
              <p className="text-[14px] text-[#17271D]">The cooperative leader will be asked to accept you.</p>
            )}
            {editorButtons(draft.cropsGrown.length > 0 && !!draft.sector && !!draft.cell)}
          </div>
        )}
      </section>

      {/* 4. You */}
      <section className={CARD}>
        <SectionHead
          icon={User}
          title="About you"
          sub="Your name and how to contact you."
          action={editing !== 'profile' ? <ChangeButton onClick={() => openEditor('profile')} /> : undefined}
        />
        {editing !== 'profile' ? (
          <div className="divide-y divide-[rgba(31,74,52,0.06)]">
            {summaryRow('Name', saved.fullName)}
            {summaryRow('Phone', maskPhone(saved.phone))}
            {summaryRow('Email', saved.email)}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block">
              <span className={LABEL}>Full name</span>
              <input value={draft.fullName} onChange={(e) => edit({ ...draft, fullName: e.target.value })} className={BIG_INPUT} />
            </label>
            <label className="block">
              <span className={LABEL}>Email (you can leave this empty)</span>
              <input type="email" value={draft.email} onChange={(e) => edit({ ...draft, email: e.target.value })} className={BIG_INPUT} />
            </label>
            <div className="md:col-span-2 text-[14px] text-[#5B665E]">
              To change your phone number, ask your officer. We will send a code to the new number.
            </div>
            <div className="md:col-span-2">{editorButtons(draft.fullName.trim() !== '')}</div>
          </div>
        )}
      </section>

      {/* 5. Password */}
      <section className={CARD}>
        <SectionHead
          icon={KeyRound}
          title="Password"
          sub="Keep your account safe."
          action={editing !== 'password' ? <ChangeButton onClick={() => openEditor('password')} /> : undefined}
        />
        {editing === 'password' ? (
          <div className="space-y-4 max-w-md">
            <label className="block">
              <span className={LABEL}>Your password now</span>
              <input type="password" value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className={BIG_INPUT} />
            </label>
            <label className="block">
              <span className={LABEL}>New password (at least 8 letters or numbers)</span>
              <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} className={BIG_INPUT} />
              {/* Strength: greens only (not a risk level) */}
              <span className="mt-2 flex items-center gap-2">
                <span className="flex-1 h-1.5 bg-[#F4F6EF] rounded-full overflow-hidden">
                  <span
                    className="block h-full bg-[#3E8E55] rounded-full transition-all"
                    style={{ width: `${Math.min(100, (newPassword.length / 12) * 100)}%` }}
                  />
                </span>
                <span className="text-[13px] text-[#5B665E]">
                  {newPassword.length >= 12 ? 'Strong' : newPassword.length >= 8 ? 'Good' : 'Too short'}
                </span>
              </span>
            </label>
            <label className="block">
              <span className={LABEL}>New password again</span>
              <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} className={BIG_INPUT} />
              {passwordsMismatch && <span className="block mt-1.5 text-[14px] font-medium text-[#17271D]">The two passwords are not the same.</span>}
            </label>
            {editorButtons(passwordReady)}
          </div>
        ) : (
          <button
            type="button"
            onClick={() => showToast('Signed out on your other phones')}
            className="text-[14px] font-medium text-[#5B665E] hover:text-[#17271D] hover:underline cursor-pointer"
          >
            Sign out on your other phones
          </button>
        )}
      </section>

      {showSmsModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div onClick={() => setShowSmsModal(false)} className="fixed inset-0 bg-black/40 backdrop-blur-xs" />
          <div className="relative bg-[#FBFCF8] rounded-[20px] max-w-md w-full p-6 shadow-2xl border border-[rgba(31,74,52,0.12)] z-10 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <h3 className="text-[19px] font-semibold text-[#17271D]">Stop all SMS?</h3>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setShowSmsModal(false)}
                className="p-1.5 rounded-full text-[#5B665E] hover:bg-[#E4ECDB] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-[15px] text-[#5B665E] leading-relaxed">
              You will not get warnings or advice by SMS. You can still see them in the app, and turn SMS back on here.
            </p>
            <div className="pt-2 flex items-center justify-end gap-3 border-t border-[rgba(31,74,52,0.06)]">
              <button
                type="button"
                onClick={() => {
                  setShowSmsModal(false);
                  saveNow({ ...saved, isSmsStopped: true, alertChannel: 'In-app only' }, 'SMS stopped');
                }}
                className="px-4 py-2.5 rounded-full text-[14px] font-semibold text-[#17271D] border border-[rgba(31,74,52,0.20)] hover:bg-[#F4F6EF] cursor-pointer"
              >
                Stop SMS
              </button>
              <button
                type="button"
                autoFocus
                onClick={() => setShowSmsModal(false)}
                className="px-5 py-2.5 rounded-full bg-[#1F4A34] text-white text-[14px] font-semibold hover:bg-[#2C6343] shadow-xs cursor-pointer"
              >
                Keep SMS
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
