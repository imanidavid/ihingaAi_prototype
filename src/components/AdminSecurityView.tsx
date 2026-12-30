import React, { useEffect, useMemo, useState } from 'react';
import { Activity, Check, CheckCircle2, Download, Lock, ShieldCheck, X, XCircle } from 'lucide-react';
import { AppRole, AuditEvent, LoginAttempt, SecuritySettings, UserAccount } from '../types';
import {
  AUDIT_KINDS,
  AuditKind,
  ENCRYPTION_STATUS,
  FAILED_SIGN_IN_ALERT_AT,
  NOW,
  ROLE_LABELS,
  ROLE_ORDER,
  alertsHeroImg,
  auditKindOf,
  computeOpenSignInAlerts,
  formatDaysAgo,
  stampSortKey,
} from '../data/musanzeData';
import { DatePicker } from './DatePicker';
import { PageHero } from './PageHero';
import { PillSelect } from './PillSelect';
import { AUDIT_KIND_ICON } from './admin/auditIcons';
import { SignInAlertCard } from './admin/SignInAlertCard';
import {
  CARD_CLASS,
  ConfirmModal,
  EmptyState,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
  SegmentedTabs,
  Toggle,
} from './coop/CoopUi';

export type SecurityTab = 'logins' | 'audit' | 'settings';
const PAGE_SIZE = 15;

const roleLabel = (r: AuditEvent['actorRole'] | undefined) => (!r ? '' : r === 'system' ? 'System' : ROLE_LABELS[r]);
const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/** Newest first; same-minute events keep their recorded order. */
function newestFirst<T>(list: T[], stamp: (x: T) => string): T[] {
  return list
    .map((x, i) => ({ x, i }))
    .sort((a, b) => stampSortKey(stamp(b.x)) - stampSortKey(stamp(a.x)) || b.i - a.i)
    .map(({ x }) => x);
}

/** 'Today' / 'Yesterday' / '3 days ago' + date, for the day headings. */
const dayHeading = (stamp: string) => `${formatDaysAgo(stamp.slice(0, 10))} · ${stamp.slice(0, 10)}`;

/** Groups an already sorted list by day, so times are shown without repeating the date. */
function byDay<T>(list: T[], stamp: (x: T) => string): { day: string; items: T[] }[] {
  const days: { day: string; items: T[] }[] = [];
  list.forEach((x) => {
    const day = dayHeading(stamp(x));
    const last = days[days.length - 1];
    if (last?.day === day) last.items.push(x);
    else days.push({ day, items: [x] });
  });
  return days;
}

function downloadCsv(filename: string, rows: string[][]) {
  const csv = rows.map((r) => r.map((c) => `"${c.replace(/"/g, '""')}"`).join(',')).join('\n');
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

const chipClass = (on: boolean) =>
  `px-3.5 h-9 rounded-full text-[13px] border cursor-pointer inline-flex items-center gap-1.5 transition-colors ${
    on
      ? 'bg-[#1F4A34] text-white border-[#1F4A34] font-semibold'
      : 'bg-white text-[#17271D] border-[rgba(31,74,52,0.18)] hover:border-[#1F4A34]'
  }`;

interface AdminSecurityViewProps {
  auditEvents: AuditEvent[];
  loginAttempts: LoginAttempt[];
  accounts: UserAccount[];
  securitySettings: SecuritySettings;
  currentAccountId: string;
  /** `changes`: each change as a sentence, written into the record. */
  onSaveSettings: (next: SecuritySettings, changes: string[]) => void;
  onExport: (what: string) => void;
  onSuspendAccount: (accountId: string) => void;
  onSignInChecked: (accountName: string) => void;
  /** Tab to open first (the dashboard's sign-in alert opens Sign-ins). */
  initialTab?: SecurityTab;
}

export const AdminSecurityView: React.FC<AdminSecurityViewProps> = ({
  auditEvents,
  loginAttempts,
  accounts,
  securitySettings,
  currentAccountId,
  onSaveSettings,
  onExport,
  onSuspendAccount,
  onSignInChecked,
  initialTab = 'logins',
}) => {
  const [tab, setTab] = useState<SecurityTab>(initialTab);
  const alerts = useMemo(
    () => computeOpenSignInAlerts(loginAttempts, accounts, auditEvents),
    [loginAttempts, accounts, auditEvents]
  );
  const today = loginAttempts.filter((a) => a.at.startsWith(NOW.dateFormatted));
  const worked = today.filter((a) => a.success).length;

  return (
    <div className="space-y-6">
      <PageHero
        badge="Security & audit"
        badgeIcon={ShieldCheck}
        title={
          alerts.length === 0
            ? 'No sign-in problems right now.'
            : `${alerts.length} ${alerts.length === 1 ? 'account needs' : 'accounts need'} a check.`
        }
        subtitle="Here you see who signed in and who did what, and you set the safety rules."
        image={alertsHeroImg}
        imageAlt="Farm valley under a dark sky"
      >
        <div className="mt-4 flex flex-wrap gap-2">
          {[`${worked} sign-ins worked today`, `${today.length - worked} did not`].map((f) => (
            <span key={f} className="px-3 py-1 rounded-full bg-white/12 border border-white/20 text-[13px] text-white">
              {f}
            </span>
          ))}
        </div>
      </PageHero>
      <SegmentedTabs<SecurityTab>
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'logins', label: 'Sign-ins' },
          { id: 'audit', label: 'Who did what' },
          { id: 'settings', label: 'Safety rules' },
        ]}
      />
      {tab === 'logins' && (
        <div className="space-y-4">
          {alerts.map((a) => (
            <SignInAlertCard
              key={a.identifier}
              alert={a}
              currentAccountId={currentAccountId}
              onSuspend={onSuspendAccount}
              onChecked={onSignInChecked}
            />
          ))}
          <SignInsList attempts={loginAttempts} />
        </div>
      )}
      {tab === 'audit' && <WhoDidWhatTab events={auditEvents} onExport={onExport} />}
      {tab === 'settings' && <SafetyRulesTab settings={securitySettings} onSave={onSaveSettings} />}
    </div>
  );
};

// ---------------------------------------------------------------------------
/** The same failure repeated on one account is one line ("5 wrong passwords, 11:02 to 11:05"). */
interface SignInRow {
  latest: LoginAttempt;
  first: LoginAttempt;
  count: number;
}

const SignInsList: React.FC<{ attempts: LoginAttempt[] }> = ({ attempts }) => {
  const [result, setResult] = useState<'all' | 'ok' | 'failed'>('all');
  const rows = useMemo(() => {
    const out: SignInRow[] = [];
    newestFirst(attempts, (a) => a.at).forEach((a) => {
      const prev = out[out.length - 1];
      if (
        prev &&
        !a.success &&
        !prev.latest.success &&
        prev.latest.identifier === a.identifier &&
        prev.latest.reason === a.reason &&
        prev.latest.at.slice(0, 10) === a.at.slice(0, 10)
      ) {
        prev.first = a;
        prev.count += 1;
      } else out.push({ latest: a, first: a, count: 1 });
    });
    return out;
  }, [attempts]);
  const shown = rows.filter((r) => result === 'all' || (result === 'ok') === r.latest.success);
  const okCount = attempts.filter((a) => a.success).length;

  const outcome = (r: SignInRow) => {
    if (r.latest.success) return 'Signed in';
    const reason = r.latest.reason || 'Did not work';
    return r.count > 1 ? `${r.count} times: ${lowerFirst(reason)}` : reason;
  };

  return (
    <section className={`${CARD_CLASS} p-5 md:p-6 space-y-4`} aria-labelledby="sign-ins-title">
      <div>
        <h2 id="sign-ins-title" className="text-[19px] font-semibold text-[#17271D]">Everyone who tried to sign in</h2>
        <p className="text-[13.5px] text-[#5B665E]">
          You get an alert when one account has {FAILED_SIGN_IN_ALERT_AT} wrong passwords.
        </p>
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Show">
        {(
          [
            ['all', 'All', attempts.length],
            ['ok', 'Signed in', okCount],
            ['failed', 'Did not work', attempts.length - okCount],
          ] as const
        ).map(([id, label, n]) => (
          <button key={id} type="button" aria-pressed={result === id} onClick={() => setResult(id)} className={chipClass(result === id)}>
            {label} <span className="tabular-nums">{n}</span>
          </button>
        ))}
      </div>
      {shown.length === 0 ? (
        <EmptyState icon={ShieldCheck} text="Nothing here yet." />
      ) : (
        byDay(shown, (r) => r.latest.at).map((d) => (
          <div key={d.day}>
            <h3 className="text-[13.5px] font-semibold text-[#5B665E]">{d.day}</h3>
            <ul className="divide-y divide-[rgba(31,74,52,0.08)]">
              {d.items.map((r) => {
                const a = r.latest;
                return (
                  <li key={a.id} className="py-3 grid grid-cols-[auto_1fr] md:grid-cols-[auto_1fr_240px_120px] gap-x-4 gap-y-1 items-center">
                    {a.success ? (
                      <CheckCircle2 className="w-6 h-6 text-[#3E8E55]" strokeWidth={1.5} />
                    ) : (
                      <XCircle className="w-6 h-6 text-[#17271D]" strokeWidth={1.5} />
                    )}
                    <div className="min-w-0">
                      <span className="block text-[14.5px] text-[#17271D]">
                        <span className="font-semibold">{a.accountName || 'Unknown person'}</span>
                        {a.role ? <span className="text-[#5B665E]"> · {ROLE_LABELS[a.role]}</span> : ''}
                      </span>
                      <span className={`block text-[13.5px] ${a.success ? 'text-[#5B665E]' : 'font-semibold text-[#17271D]'}`}>{outcome(r)}</span>
                      {!a.accountName && <span className="block text-[13px] text-[#5B665E] break-all">{a.identifier}</span>}
                    </div>
                    <span className="col-start-2 md:col-start-auto text-[13.5px] text-[#5B665E]">
                      {a.location}
                      <span className="block">{a.device.replace(/^Unknown · /, 'Unknown device · ')}</span>
                    </span>
                    <span className="col-start-2 md:col-start-auto md:text-right text-[13.5px] text-[#17271D] tabular-nums">
                      {r.count > 1 ? `${r.first.at.slice(11)} to ${a.at.slice(11)}` : a.at.slice(11)}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        ))
      )}
    </section>
  );
};

// ---------------------------------------------------------------------------
/** The full record: pick a kind, a person or a day. Tapping a name shows only what that person did. */
const WhoDidWhatTab: React.FC<{ events: AuditEvent[]; onExport: (what: string) => void }> = ({ events, onExport }) => {
  const [kind, setKind] = useState<'all' | AuditKind>('all');
  const [actor, setActor] = useState('all');
  const [date, setDate] = useState('');
  const [limit, setLimit] = useState(PAGE_SIZE);

  useEffect(() => setLimit(PAGE_SIZE), [kind, actor, date]);

  const actors = Array.from(new Set(events.map((e) => e.actor))).sort();
  // Person and day first, so the counts on the kinds match what a tap shows
  const inScope = events.filter((e) => (actor === 'all' || e.actor === actor) && (!date || e.at.startsWith(date)));
  const filtered = newestFirst(
    inScope.filter((e) => kind === 'all' || auditKindOf(e) === kind),
    (e) => e.at
  );
  const activeKind = AUDIT_KINDS.find((k) => k.id === kind);
  const isFiltered = kind !== 'all' || actor !== 'all' || date !== '';

  return (
    <section className={`${CARD_CLASS} p-5 md:p-6 space-y-4`} aria-labelledby="record-title">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 id="record-title" className="text-[19px] font-semibold text-[#17271D]">
            {actor === 'all' ? 'Everything that happened' : actor === 'System' ? 'Everything the system did' : `Everything ${actor} did`}
          </h2>
          <p className="text-[13.5px] text-[#5B665E]">
            {activeKind ? activeKind.about : 'Every sign-in, warning, download and change is written down here. It cannot be edited.'}
          </p>
        </div>
        <button
          type="button"
          disabled={filtered.length === 0}
          onClick={() => {
            downloadCsv('ihinga-audit-log.csv', [
              ['Time', 'Person', 'Role', 'What they did', 'Details'],
              ...filtered.map((e) => [e.at, e.actor, roleLabel(e.actorRole), e.action, e.target]),
            ]);
            onExport(`Audit log CSV · ${filtered.length} ${filtered.length === 1 ? 'event' : 'events'}`);
          }}
          className={SECONDARY_BUTTON}
        >
          <Download className="w-3.5 h-3.5" />
          Download this list
        </button>
      </div>

      <div className="flex flex-wrap gap-2" role="group" aria-label="Show">
        <button type="button" aria-pressed={kind === 'all'} onClick={() => setKind('all')} className={chipClass(kind === 'all')}>
          Everything <span className="tabular-nums">{inScope.length}</span>
        </button>
        {AUDIT_KINDS.map((k) => (
          <button key={k.id} type="button" aria-pressed={kind === k.id} onClick={() => setKind(k.id)} className={chipClass(kind === k.id)}>
            {k.label} <span className="tabular-nums">{inScope.filter((e) => auditKindOf(e) === k.id).length}</span>
          </button>
        ))}
      </div>
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
        <PillSelect
          className="md:col-span-5"
          label="Person"
          searchable
          value={actor}
          onChange={setActor}
          options={[{ value: 'all', label: 'Everyone' }, ...actors.map((a) => ({ value: a, label: a }))]}
        />
        <div className="md:col-span-4">
          <DatePicker label="Day" value={date} onChange={setDate} maxDate={NOW.dateFormatted} placeholder="Any day" />
        </div>
        {isFiltered && (
          <button
            type="button"
            onClick={() => {
              setKind('all');
              setActor('all');
              setDate('');
            }}
            className={`${SECONDARY_BUTTON} md:col-span-3 h-11`}
          >
            <X className="w-3.5 h-3.5" />
            Show everything
          </button>
        )}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={activeKind ? AUDIT_KIND_ICON[activeKind.id] : Activity}
          text={
            activeKind && actor === 'all' && !date
              ? `Nothing yet. ${activeKind.about}`
              : 'Nothing matches. Try another person or day.'
          }
        />
      ) : (
        byDay(filtered.slice(0, limit), (e) => e.at).map((d) => (
          <div key={d.day}>
            <h3 className="text-[13.5px] font-semibold text-[#5B665E]">{d.day}</h3>
            <ul className="divide-y divide-[rgba(31,74,52,0.08)]">
              {d.items.map((e) => {
                const EventIcon = AUDIT_KIND_ICON[auditKindOf(e)];
                return (
                  <li key={e.id} className="py-3 flex items-start gap-4">
                    <span className="w-9 h-9 rounded-full bg-[#E4ECDB] text-[#1F4A34] flex items-center justify-center flex-shrink-0">
                      <EventIcon className="w-4 h-4" strokeWidth={1.5} />
                    </span>
                    <div className="min-w-0 flex-1">
                      <span className="block text-[14.5px] text-[#17271D]">
                        <button
                          type="button"
                          onClick={() => setActor(e.actor)}
                          aria-label={`Show only what ${e.actor} did`}
                          className="font-semibold hover:underline cursor-pointer"
                        >
                          {e.actorRole === 'system' ? 'The system' : e.actor}
                        </button>{' '}
                        {lowerFirst(e.action)}
                      </span>
                      <span className="block text-[13.5px] text-[#5B665E]">
                        {e.target === roleLabel(e.actorRole) || e.actorRole === 'system' ? e.target : `${e.target} · ${roleLabel(e.actorRole)}`}
                      </span>
                    </div>
                    <span className="text-[13.5px] text-[#17271D] tabular-nums">{e.at.slice(11)}</span>
                  </li>
                );
              })}
            </ul>
          </div>
        ))
      )}
      {filtered.length > limit && (
        <button type="button" onClick={() => setLimit((n) => n + PAGE_SIZE)} className={SECONDARY_BUTTON}>
          Show {Math.min(PAGE_SIZE, filtered.length - limit)} more
        </button>
      )}
    </section>
  );
};

// ---------------------------------------------------------------------------
const TIMEOUT_OPTIONS = [5, 10, 15, 30, 60, 120];

const RuleCard: React.FC<{ title: string; about: React.ReactNode; children: React.ReactNode }> = ({ title, about, children }) => (
  <section className={`${CARD_CLASS} p-5 space-y-3`}>
    <div>
      <h3 className="text-[16px] font-semibold text-[#17271D]">{title}</h3>
      <p className="text-[13.5px] text-[#5B665E]">{about}</p>
    </div>
    {children}
  </section>
);

const SafetyRulesTab: React.FC<{ settings: SecuritySettings; onSave: (s: SecuritySettings, changes: string[]) => void }> = ({ settings, onSave }) => {
  const [draft, setDraft] = useState<SecuritySettings>(settings);
  const [confirm, setConfirm] = useState(false);
  useEffect(() => setDraft(settings), [settings]);

  // Each unsaved change as a sentence, for the save bar and the confirmation
  const changes = [
    ...ROLE_ORDER.filter((r) => draft.twoStepRoles.includes(r) !== settings.twoStepRoles.includes(r)).map((r) =>
      draft.twoStepRoles.includes(r) ? `${ROLE_LABELS[r]} now needs a phone code` : `${ROLE_LABELS[r]} no longer needs a phone code`
    ),
    ...ROLE_ORDER.filter((r) => draft.timeoutMinutes[r] !== settings.timeoutMinutes[r]).map(
      (r) => `${ROLE_LABELS[r]} is signed out after ${draft.timeoutMinutes[r]} minutes`
    ),
    draft.lockAfterFailed !== settings.lockAfterFailed && `Sign-in locks after ${draft.lockAfterFailed} wrong passwords`,
    draft.passwordMinLength !== settings.passwordMinLength && `Passwords have at least ${draft.passwordMinLength} characters`,
    draft.passwordNeedsNumber !== settings.passwordNeedsNumber &&
      (draft.passwordNeedsNumber ? 'Passwords need a number' : 'Passwords do not need a number'),
    draft.retentionMonths !== settings.retentionMonths && `Records are kept for ${draft.retentionMonths} months`,
  ].filter(Boolean) as string[];

  const toggleTwoStep = (role: AppRole) =>
    setDraft((d) => ({
      ...d,
      twoStepRoles: d.twoStepRoles.includes(role) ? d.twoStepRoles.filter((r) => r !== role) : [...d.twoStepRoles, role],
    }));

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-[19px] font-semibold text-[#17271D]">Rules that keep accounts safe</h2>
        <p className="text-[13.5px] text-[#5B665E]">Change a rule, then save. Nothing changes until you save.</p>
      </div>

      {changes.length > 0 && (
        <div role="status" className={`${CARD_CLASS} p-4 flex flex-wrap items-center justify-between gap-3 border-[#1F4A34]/40`}>
          <div className="min-w-0 text-[14px] text-[#17271D]">
            <span className="block font-semibold">
              {changes.length} {changes.length === 1 ? 'change' : 'changes'} not saved yet
            </span>
            {changes.map((c) => (
              <span key={c} className="block">{c}</span>
            ))}
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setDraft(settings)} className={SECONDARY_BUTTON}>
              Undo
            </button>
            <button type="button" onClick={() => setConfirm(true)} className={PRIMARY_BUTTON}>
              Save
            </button>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        <div className="space-y-4">
          <RuleCard title="Who needs a code from their phone?" about="They enter a password, then the code. Best for people who can warn farmers.">
            <div className="flex flex-wrap gap-2">
              {ROLE_ORDER.map((r) => {
                const on = draft.twoStepRoles.includes(r);
                const locked = r === 'admin';
                return (
                  <button
                    key={r}
                    type="button"
                    aria-pressed={on}
                    disabled={locked}
                    onClick={() => toggleTwoStep(r)}
                    className={`${chipClass(on)} disabled:cursor-not-allowed`}
                  >
                    {locked ? <Lock className="w-3.5 h-3.5" strokeWidth={2} /> : on && <Check className="w-3.5 h-3.5" strokeWidth={2} />}
                    {ROLE_LABELS[r]}
                  </button>
                );
              })}
            </div>
            <p className="text-[13px] text-[#5B665E]">Administrators always need the code.</p>
          </RuleCard>

          <RuleCard title="When does sign-in lock?" about="Stops someone who keeps guessing a password.">
            <PillSelect
              ariaLabel="Lock sign-in after"
              value={String(draft.lockAfterFailed)}
              onChange={(v) => setDraft((d) => ({ ...d, lockAfterFailed: Number(v) }))}
              options={[3, 5, 10].map((n) => ({ value: String(n), label: `After ${n} wrong passwords` }))}
            />
          </RuleCard>

          <RuleCard
            title="Passwords and records"
            about="Saved here only. In this prototype new passwords always need 8 characters, and no records are deleted."
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <PillSelect
                label="Password length"
                value={String(draft.passwordMinLength)}
                onChange={(v) => setDraft((d) => ({ ...d, passwordMinLength: Number(v) }))}
                options={[6, 8, 10, 12].map((n) => ({ value: String(n), label: `At least ${n} characters` }))}
              />
              <PillSelect
                label="Keep records for"
                value={String(draft.retentionMonths)}
                onChange={(v) => setDraft((d) => ({ ...d, retentionMonths: Number(v) }))}
                options={[6, 12, 24, 36].map((n) => ({ value: String(n), label: `${n} months` }))}
              />
            </div>
            <div className="flex items-center justify-between gap-3 text-[14px] text-[#17271D]">
              Passwords need a number
              <Toggle
                checked={draft.passwordNeedsNumber}
                onChange={(v) => setDraft((d) => ({ ...d, passwordNeedsNumber: v }))}
                label="Passwords need a number"
              />
            </div>
          </RuleCard>
        </div>

        <div className="space-y-4">
          <RuleCard title="Sign people out when they stop using it" about="Protects them if they leave the phone or computer open.">
            <ul className="divide-y divide-[rgba(31,74,52,0.08)]">
              {ROLE_ORDER.map((r) => (
                <li key={r} className="py-2 flex items-center justify-between gap-3">
                  <span className="text-[14px] text-[#17271D]">{ROLE_LABELS[r]}</span>
                  <PillSelect
                    className="w-[190px]"
                    ariaLabel={`Sign out ${ROLE_LABELS[r]} after`}
                    value={String(draft.timeoutMinutes[r])}
                    onChange={(v) => setDraft((d) => ({ ...d, timeoutMinutes: { ...d.timeoutMinutes, [r]: Number(v) } }))}
                    options={TIMEOUT_OPTIONS.map((m) => ({ value: String(m), label: `After ${m} minutes` }))}
                  />
                </li>
              ))}
            </ul>
          </RuleCard>

          <RuleCard title="Always on" about="Simulated: the prototype has no real database.">
            <ul className="space-y-2.5">
              {ENCRYPTION_STATUS.map((e) => (
                <li key={e.id} className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-[#3E8E55] flex-shrink-0" strokeWidth={1.5} />
                  <span>
                    <span className="block text-[14px] font-medium text-[#17271D]">{e.label}</span>
                    <span className="block text-[13px] text-[#5B665E]">{e.detail}</span>
                  </span>
                </li>
              ))}
            </ul>
          </RuleCard>
        </div>
      </div>

      <ConfirmModal
        isOpen={confirm}
        icon={ShieldCheck}
        title="Save these rules?"
        body={`${changes.join('. ')}.`}
        confirmLabel="Save rules"
        onClose={() => setConfirm(false)}
        onConfirm={() => {
          onSave(draft, changes);
          setConfirm(false);
        }}
      />
    </div>
  );
};
