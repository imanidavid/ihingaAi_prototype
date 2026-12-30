import React, { useMemo, useState } from 'react';
import {
  Activity,
  ArrowRight,
  Bell,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  CloudUpload,
  Database,
  Download,
  KeyRound,
  LogIn,
  Phone,
  ShieldCheck,
  UserCheck,
  UserPlus,
  Workflow,
  X,
} from 'lucide-react';
import {
  AccessRequest,
  AuditEvent,
  DataSourceStatus,
  NavView,
  OfficerActiveWarning,
  ProcessingRun,
  RolePermissions,
  UserAccount,
} from '../types';
import {
  NOW,
  NOW_DATE,
  PERMISSIONS,
  PROCESSING_LABELS,
  PROCESSING_SCHEDULE,
  ROLE_LABELS,
  ROLE_ORDER,
  computeOpenSignInAlerts,
  formatDaysAgo,
  officerHeroImg,
  stampSortKey,
} from '../data/musanzeData';
import { CARD_CLASS, ConfirmModal, EmptyState, IconCircle, PRIMARY_BUTTON, SECONDARY_BUTTON } from './coop/CoopUi';
import { PageHero } from './PageHero';
import { RejectRequestModal } from './admin/RejectRequestModal';
import { InviteUserModal } from './admin/InviteUserModal';
import { accessRequestDetails } from './admin/AccessRequestsTab';

type SignInAlert = ReturnType<typeof computeOpenSignInAlerts>[number];
type Icon = React.ComponentType<{ className?: string; strokeWidth?: number }>;

interface AdminDashboardViewProps {
  dataSources: DataSourceStatus[];
  lastRun?: ProcessingRun;
  accounts: UserAccount[];
  accessRequests: AccessRequest[];
  auditEvents: AuditEvent[];
  /** Accounts with repeated wrong passwords that nobody has checked yet (computed in App). */
  signInAlerts: SignInAlert[];
  /** Active warnings with delivery totals computed from `warningDeliveries`. */
  activeWarnings: OfficerActiveWarning[];
  rolePermissions: RolePermissions;
  onApprove: (requestId: string) => void;
  onReject: (requestId: string, reason: string) => void;
  onSuspendAccount: (accountId: string) => void;
  /** The administrator asked the person and it was really them. */
  onSignInChecked: (accountName: string) => void;
  onOpenSignIns: () => void;
  onInviteUser: (account: UserAccount) => void;
  onNavigateView: (view: NavView) => void;
  /** The signed-in administrator. */
  currentAccount?: UserAccount;
}

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

/** 'DD/MM/YYYY HH:MM' or 'DD/MM HH:MM' -> 'today at 12:00' / 'yesterday at 10:15' / '7 days ago (21/09)'. */
function plainWhen(stamp: string): string {
  const [day, time] = stamp.split(' ');
  const full = day.length === 5 ? `${day}/${NOW_DATE.getFullYear()}` : day;
  const ago = formatDaysAgo(full).toLowerCase();
  return ago === 'today' || ago === 'yesterday' ? `${ago} at ${time}` : `${ago} (${day.slice(0, 5)})`;
}

const eventIcon = (action: string): Icon => {
  if (action === 'Signed in') return LogIn;
  if (/warning/i.test(action)) return Bell;
  if (/export/i.test(action)) return Download;
  if (/upload/i.test(action)) return CloudUpload;
  if (/access|user|invit|role/i.test(action)) return UserCheck;
  return Activity;
};

export const AdminDashboardView: React.FC<AdminDashboardViewProps> = ({
  dataSources,
  lastRun,
  accounts,
  accessRequests,
  auditEvents,
  signInAlerts,
  activeWarnings,
  rolePermissions,
  onApprove,
  onReject,
  onSuspendAccount,
  onSignInChecked,
  onOpenSignIns,
  onInviteUser,
  onNavigateView,
  currentAccount,
}) => {
  const [rejecting, setRejecting] = useState<AccessRequest | null>(null);
  const [suspending, setSuspending] = useState<SignInAlert | null>(null);
  const [isInviteOpen, setIsInviteOpen] = useState(false);

  // What needs the administrator: sign-in alerts, people waiting for access, late data
  const pending = accessRequests.filter((r) => r.status === 'pending');
  const lateSources = dataSources.filter((d) => d.status !== 'Healthy');
  const needCount = signInAlerts.length + pending.length + lateSources.length;
  const needParts = [
    signInAlerts.length > 0 && `${signInAlerts.length} sign-in ${signInAlerts.length === 1 ? 'alert' : 'alerts'}`,
    pending.length > 0 && `${pending.length} ${pending.length === 1 ? 'person' : 'people'} waiting for access`,
    lateSources.length > 0 && `${lateSources.length} data ${lateSources.length === 1 ? 'source' : 'sources'} to check`,
  ].filter(Boolean) as string[];

  const hour = NOW_DATE.getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const firstName = currentAccount?.fullName.split(' ')[0];

  // Newest first; events in the same minute keep the order they happened in (later = higher)
  const latestEvents = useMemo(
    () =>
      auditEvents
        .map((e, i) => ({ e, i }))
        .sort((a, b) => stampSortKey(b.e.at) - stampSortKey(a.e.at) || b.i - a.i)
        .slice(0, 5)
        .map(({ e }) => e),
    [auditEvents]
  );

  const sent = activeWarnings.reduce((s, w) => s + (w.totalSent ?? 0), 0);
  const delivered = activeWarnings.reduce((s, w) => s + (w.totalDelivered ?? 0), 0);
  const runComplete = lastRun?.status === 'Completed';
  const systemRows: { id: NavView; icon: Icon; label: string; line: string; status: string; ok: boolean }[] = [
    {
      id: 'data_sources',
      icon: Database,
      label: 'Weather and crop data',
      line: `${dataSources.length - lateSources.length} of ${dataSources.length} sources are up to date`,
      status: lateSources.length === 0 ? 'Working' : 'Needs a check',
      ok: lateSources.length === 0,
    },
    {
      id: 'processing',
      icon: Workflow,
      label: 'Forecast update',
      line: lastRun
        ? `Last ${plainWhen(lastRun.startedAt)} · next at ${PROCESSING_SCHEDULE.nextAt.slice(11)}`
        : `Not run yet · next at ${PROCESSING_SCHEDULE.nextAt.slice(11)}`,
      status: !lastRun ? 'Not run yet' : runComplete ? 'Working' : PROCESSING_LABELS.status[lastRun.status],
      ok: runComplete,
    },
    {
      id: 'notifications',
      icon: Bell,
      label: 'Warnings to farmers',
      line:
        sent > 0
          ? `${delivered.toLocaleString()} of ${sent.toLocaleString()} active warning messages arrived`
          : 'No active warning messages to deliver',
      status: 'Working',
      ok: true,
    },
  ];

  const people = ROLE_ORDER.map((role) => ({
    role,
    count: accounts.filter((a) => a.role === role && a.status === 'active').length,
  }));
  const activeCount = people.reduce((s, p) => s + p.count, 0);
  const notActive = [
    { n: accounts.filter((a) => a.status === 'suspended').length, word: 'suspended' },
    { n: accounts.filter((a) => a.status === 'invited').length, word: 'invited, not signed in yet' },
  ].filter((x) => x.n > 0);

  /** What approving lets the person do, from the permission matrix. */
  const canDo = (r: AccessRequest) =>
    PERMISSIONS.filter((p) => rolePermissions[r.role].includes(p.id))
      .map((p) => lowerFirst(p.label))
      .join(', ');

  return (
    <div className="space-y-6">
      <PageHero
        badge="Admin dashboard · Musanze"
        badgeIcon={ShieldCheck}
        title={
          <>
            {greeting}
            {firstName ? `, ${firstName}` : ''}.{' '}
            {needCount === 0 ? 'Nothing needs you right now.' : `${needCount} ${needCount === 1 ? 'thing needs' : 'things need'} you today.`}
          </>
        }
        subtitle={
          <>
            {needParts.length > 0 && <span className="block font-semibold text-white">{needParts.join(' · ')}</span>}
            <span className="block">Here you let the right people in, keep accounts safe and check that data arrives.</span>
          </>
        }
        image={officerHeroImg}
        imageAlt="Musanze farmland from above"
      >
        <button
          type="button"
          onClick={() => setIsInviteOpen(true)}
          className="mt-5 inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white text-[#17271D] text-[14px] font-semibold hover:bg-[#F4F6EF] transition-all shadow-xs cursor-pointer"
        >
          <UserPlus className="w-4 h-4 text-[#1F4A34]" strokeWidth={1.75} />
          Add user
        </button>
      </PageHero>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Needs you today: safety first, then people, then data */}
        <section className="lg:col-span-7 space-y-4" aria-labelledby="admin-needs">
          <div>
            <h2 id="admin-needs" className="text-[19px] font-semibold text-[#17271D]">Needs you today</h2>
            <p className="text-[13.5px] text-[#5B665E]">Most urgent first.</p>
          </div>

          {needCount === 0 && (
            <div className={`${CARD_CLASS} p-5 text-[14px] text-[#17271D] flex items-center gap-3`}>
              <CheckCircle2 className="w-6 h-6 text-[#3E8E55] flex-shrink-0" strokeWidth={1.5} />
              All done. No alerts, no one is waiting and all data has arrived.
            </div>
          )}

          {signInAlerts.map((a) => {
            const name = a.accountName.split(' ')[0];
            return (
              <article key={a.identifier} className={`${CARD_CLASS} p-5 flex items-start gap-4`}>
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
                      <span className="font-semibold">
                        {a.gotIn ? 'Someone then signed in.' : 'Nobody got in.'}
                      </span>
                    </p>
                  </div>
                  <p className="p-3 rounded-xl bg-[#F4F6EF] text-[14px] text-[#17271D] flex items-start gap-2">
                    <Phone className="w-4 h-4 mt-0.5 text-[#1F4A34] flex-shrink-0" strokeWidth={1.5} />
                    <span>
                      Call {name} first{a.account?.phone ? `: ${a.account.phone}` : ''}. Not {name}? Suspend the account.
                    </span>
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    {a.account && a.account.id !== currentAccount?.id && (
                      <button type="button" onClick={() => setSuspending(a)} className={PRIMARY_BUTTON}>
                        Suspend account
                      </button>
                    )}
                    <button type="button" onClick={() => onSignInChecked(a.accountName)} className={SECONDARY_BUTTON}>
                      <Check className="w-3.5 h-3.5" />
                      It was {name}
                    </button>
                    <button
                      type="button"
                      onClick={onOpenSignIns}
                      className="px-2 h-9 text-[13px] font-semibold text-[#1F4A34] hover:underline cursor-pointer"
                    >
                      See all sign-ins
                    </button>
                  </div>
                </div>
              </article>
            );
          })}

          {pending.map((r) => (
            <article key={r.id} className={`${CARD_CLASS} p-5 flex items-start gap-4`}>
              <span
                aria-hidden="true"
                className="w-11 h-11 rounded-full bg-[#E4ECDB] text-[#1F4A34] text-[14px] font-semibold flex items-center justify-center flex-shrink-0"
              >
                {r.fullName.split(' ').map((n) => n[0]).slice(0, 2).join('')}
              </span>
              <div className="min-w-0 flex-1 space-y-3">
                <div>
                  <h3 className="text-[16px] font-semibold text-[#17271D] leading-snug">
                    {r.fullName} asks to join as {/^[aeiou]/i.test(ROLE_LABELS[r.role]) ? 'an' : 'a'} {ROLE_LABELS[r.role].toLowerCase()}
                  </h3>
                  <p className="mt-1 text-[13.5px] text-[#5B665E]">
                    {r.organizationOrArea} · sent {plainWhen(r.submittedAt)}
                  </p>
                </div>
                <dl className="p-3 rounded-xl bg-[#F4F6EF] text-[14px] text-[#17271D] space-y-1">
                  <div>
                    <dt className="inline text-[#5B665E]">Check: </dt>
                    <dd className="inline">{accessRequestDetails(r, accounts)}</dd>
                  </div>
                  <div>
                    <dt className="inline text-[#5B665E]">Contact: </dt>
                    <dd className="inline">{[r.phone, r.email].filter(Boolean).join(' · ')}</dd>
                  </div>
                  <div>
                    <dt className="inline text-[#5B665E]">If you approve, they can: </dt>
                    <dd className="inline">{canDo(r)}</dd>
                  </div>
                </dl>
                <div className="flex flex-wrap items-center gap-2">
                  <button type="button" onClick={() => onApprove(r.id)} className={PRIMARY_BUTTON} aria-label={`Approve ${r.fullName}`}>
                    <Check className="w-3.5 h-3.5" />
                    Approve
                  </button>
                  <button type="button" onClick={() => setRejecting(r)} className={SECONDARY_BUTTON} aria-label={`Reject ${r.fullName}`}>
                    <X className="w-3.5 h-3.5" />
                    Reject
                  </button>
                </div>
              </div>
            </article>
          ))}

          {lateSources.map((d) => (
            <article key={d.id} className={`${CARD_CLASS} p-5 flex items-start gap-4`}>
              <span className="w-11 h-11 rounded-full bg-[#E4ECDB] text-[#1F4A34] flex items-center justify-center flex-shrink-0">
                <Clock className="w-5 h-5" strokeWidth={1.5} />
              </span>
              <div className="min-w-0 flex-1 space-y-3">
                <div>
                  <h3 className="text-[16px] font-semibold text-[#17271D] leading-snug">
                    {d.name}: {PROCESSING_LABELS.sourceStatus[d.status].toLowerCase()}
                  </h3>
                  <p className="mt-1 text-[14px] text-[#17271D]">
                    {d.note}. Last data came {plainWhen(d.lastSync)}.
                    {d.kind === 'File upload' ? ' An officer sends it from their Weather data page.' : ''}
                  </p>
                </div>
                <button type="button" onClick={() => onNavigateView('data_sources')} className={SECONDARY_BUTTON}>
                  Open data sources
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </article>
          ))}
        </section>

        <div className="lg:col-span-5 space-y-6">
          {/* Is everything running? One line per part of the system, each opens its page */}
          <section className={`${CARD_CLASS} p-5`} aria-labelledby="admin-system">
            <h2 id="admin-system" className="text-[19px] font-semibold text-[#17271D]">Is everything running?</h2>
            <p className="text-[13.5px] text-[#5B665E]">Simulated data. Tap a line to open it.</p>
            <div className="mt-3 divide-y divide-[rgba(31,74,52,0.08)]">
              {systemRows.map((row) => (
                <button
                  key={row.id}
                  type="button"
                  onClick={() => onNavigateView(row.id)}
                  className="w-full py-3 flex items-center gap-3 text-left cursor-pointer group"
                >
                  <IconCircle icon={row.icon} />
                  <span className="min-w-0 flex-1">
                    <span className="block text-[14.5px] font-semibold text-[#17271D] group-hover:text-[#1F4A34]">{row.label}</span>
                    <span className="block text-[13px] text-[#5B665E] tabular-nums">{row.line}</span>
                    <span className="mt-0.5 inline-flex items-center gap-1 text-[13px] font-semibold text-[#17271D]">
                      {row.ok ? (
                        <CheckCircle2 className="w-4 h-4 text-[#3E8E55]" strokeWidth={1.75} />
                      ) : (
                        <Clock className="w-4 h-4 text-[#1F4A34]" strokeWidth={1.75} />
                      )}
                      {row.status}
                    </span>
                  </span>
                  <ChevronRight className="w-4 h-4 text-[#5B665E] flex-shrink-0" />
                </button>
              ))}
            </div>
          </section>

          {/* Who can sign in */}
          <section className={`${CARD_CLASS} p-5`} aria-labelledby="admin-people">
            <h2 id="admin-people" className="text-[19px] font-semibold text-[#17271D]">
              {activeCount} people can sign in
            </h2>
            {notActive.length > 0 && (
              <p className="text-[13.5px] text-[#5B665E]">{notActive.map((x) => `${x.n} ${x.word}`).join(' · ')}</p>
            )}
            <ul className="mt-3 flex flex-wrap gap-2">
              {people.map((p) => (
                <li
                  key={p.role}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#E4ECDB] text-[13.5px] text-[#17271D]"
                >
                  {ROLE_LABELS[p.role]}
                  <span className="font-semibold tabular-nums">{p.count}</span>
                </li>
              ))}
            </ul>
            <button type="button" onClick={() => onNavigateView('users')} className={`${SECONDARY_BUTTON} mt-4`}>
              Manage people
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </section>

          {/* What happened last */}
          <section className={`${CARD_CLASS} p-5`} aria-labelledby="admin-latest">
            <h2 id="admin-latest" className="text-[19px] font-semibold text-[#17271D]">What happened last</h2>
            {latestEvents.length === 0 ? (
              <EmptyState icon={Activity} text="Nothing has been recorded yet." />
            ) : (
              <ul className="mt-2 divide-y divide-[rgba(31,74,52,0.08)]">
                {latestEvents.map((e) => {
                  const EventIcon = eventIcon(e.action);
                  return (
                    <li key={e.id} className="py-3 flex items-start gap-3">
                      <EventIcon className="w-4 h-4 mt-0.5 text-[#1F4A34] flex-shrink-0" strokeWidth={1.5} />
                      <span className="min-w-0 flex-1">
                        <span className="block text-[14px] text-[#17271D]">
                          <span className="font-semibold">{e.actorRole === 'system' ? 'The system' : e.actor}</span> {lowerFirst(e.action)}
                        </span>
                        <span className="block text-[13px] text-[#5B665E]">{e.target}</span>
                      </span>
                      <span className="text-[13px] text-[#5B665E] tabular-nums whitespace-nowrap">
                        {e.at.startsWith(NOW.dateFormatted) ? e.at.slice(11) : formatDaysAgo(e.at.slice(0, 10))}
                      </span>
                    </li>
                  );
                })}
              </ul>
            )}
            <button type="button" onClick={() => onNavigateView('security')} className={`${SECONDARY_BUTTON} mt-3`}>
              See the full record
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </section>
        </div>
      </div>

      <InviteUserModal
        isOpen={isInviteOpen}
        accounts={accounts}
        adminName={currentAccount?.fullName || 'The administrator'}
        onClose={() => setIsInviteOpen(false)}
        onInvite={onInviteUser}
      />
      <ConfirmModal
        isOpen={!!suspending}
        icon={KeyRound}
        title={`Suspend ${suspending?.accountName}?`}
        body={`${suspending?.accountName} cannot sign in until you turn the account back on in Users & access.`}
        confirmLabel="Suspend account"
        onClose={() => setSuspending(null)}
        onConfirm={() => {
          if (suspending?.account) onSuspendAccount(suspending.account.id);
          setSuspending(null);
        }}
      />
      <RejectRequestModal
        request={rejecting}
        onClose={() => setRejecting(null)}
        onReject={(id, reason) => {
          onReject(id, reason);
          setRejecting(null);
        }}
      />
    </div>
  );
};
