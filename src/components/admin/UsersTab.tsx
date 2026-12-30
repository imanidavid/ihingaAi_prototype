import React, { useEffect, useMemo, useState } from 'react';
import { Ban, Check, CheckCircle2, ChevronLeft, ChevronRight, Clock, Mail, RotateCcw, Search, UserCog, Users } from 'lucide-react';
import { AccountStatus, AppRole, UserAccount } from '../../types';
import { ROLE_LABELS, ROLE_ORDER, plainWhen } from '../../data/musanzeData';
import { COOPERATIVE_OPTIONS, MUSANZE_SECTORS, maskPhone } from '../../data/rwandaAdminData';
import { PillSelect } from '../PillSelect';
import {
  CARD_CLASS,
  ConfirmModal,
  CoopModal,
  EmptyState,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
  TEXT_INPUT,
} from '../coop/CoopUi';
import { initialsOf } from './AccessRequestCard';

const PAGE_SIZE = 12;

export const STATUS_LABELS: Record<AccountStatus, string> = {
  active: 'Can sign in',
  pending: 'Waiting for your answer',
  suspended: 'Suspended',
  rejected: 'Rejected',
  invited: 'Invited, not signed in yet',
};

const STATUS_ICON: Record<AccountStatus, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  active: CheckCircle2,
  pending: Clock,
  suspended: Ban,
  rejected: Ban,
  invited: Mail,
};

/** "All of Musanze" or "Kinigi, Busogo" (+ cooperative) */
export function scopeLabel(account: UserAccount): string {
  const scope = account.scope || { district: account.district, sectors: [] };
  const area = scope.sectors.length === 0 ? `All of ${scope.district}` : scope.sectors.join(', ');
  return scope.cooperative ? `${area} · ${scope.cooperative}` : area;
}

const chipClass = (on: boolean) =>
  `px-3.5 h-9 rounded-full text-[13px] border cursor-pointer inline-flex items-center gap-1.5 transition-colors ${
    on
      ? 'bg-[#1F4A34] text-white border-[#1F4A34] font-semibold'
      : 'bg-white text-[#17271D] border-[rgba(31,74,52,0.18)] hover:border-[#1F4A34]'
  }`;

/** Everyone with an account: find a person, see if they can sign in, one button to change anything. */
export const UsersTab: React.FC<{
  accounts: UserAccount[];
  currentAccountId: string;
  onSetStatus: (accountId: string, status: AccountStatus) => void;
  onChangeRole: (accountId: string, role: AppRole) => void;
  onUpdateScope: (accountId: string, scope: NonNullable<UserAccount['scope']>) => void;
  onResendInvite: (accountId: string) => void;
  /** Opens the requests tab for a person still waiting. */
  onOpenRequests: () => void;
  twoStepRoles: AppRole[];
}> = ({ twoStepRoles, accounts, currentAccountId, onSetStatus, onChangeRole, onUpdateScope, onResendInvite, onOpenRequests }) => {
  const [query, setQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState<'all' | AppRole>('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [page, setPage] = useState(1);
  const [editing, setEditing] = useState<UserAccount | null>(null);
  const [statusTarget, setStatusTarget] = useState<UserAccount | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return accounts.filter((a) => {
      if (roleFilter !== 'all' && a.role !== roleFilter) return false;
      if (statusFilter !== 'all' && a.status !== statusFilter) return false;
      return !q || a.fullName.toLowerCase().includes(q) || (a.email || '').toLowerCase().includes(q) || a.phone.includes(q);
    });
  }, [accounts, query, roleFilter, statusFilter]);

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const rows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);
  const usedStatuses = (Object.keys(STATUS_LABELS) as AccountStatus[]).filter((s) => accounts.some((a) => a.status === s));

  return (
    <div className={`${CARD_CLASS} p-5 md:p-6 space-y-4`}>
      <div>
        <h2 className="text-[19px] font-semibold text-[#17271D]">Find a person</h2>
        <p className="text-[13.5px] text-[#5B665E]">Change their role or area, or stop them signing in.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
        <div className="md:col-span-8 relative">
          <Search className="w-4 h-4 text-[#5B665E] absolute left-4 top-1/2 -translate-y-1/2" strokeWidth={1.5} />
          <input
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Name, email or phone"
            aria-label="Search people"
            className={`${TEXT_INPUT} pl-10`}
          />
        </div>
        <PillSelect
          className="md:col-span-4"
          value={statusFilter}
          onChange={(v) => {
            setStatusFilter(v);
            setPage(1);
          }}
          options={[
            { value: 'all', label: 'Everyone' },
            ...usedStatuses.map((s) => ({
              value: s,
              label: `${STATUS_LABELS[s]} (${accounts.filter((a) => a.status === s).length})`,
            })),
          ]}
        />
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Show by role">
        {(['all', ...ROLE_ORDER] as ('all' | AppRole)[]).map((r) => (
          <button
            key={r}
            type="button"
            aria-pressed={roleFilter === r}
            onClick={() => {
              setRoleFilter(r);
              setPage(1);
            }}
            className={chipClass(roleFilter === r)}
          >
            {r === 'all' ? 'All roles' : ROLE_LABELS[r]}
            <span className="tabular-nums">{r === 'all' ? accounts.length : accounts.filter((a) => a.role === r).length}</span>
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={Users}
          text="Nobody matches. Try another name or show everyone."
          action={
            <button
              type="button"
              onClick={() => {
                setQuery('');
                setRoleFilter('all');
                setStatusFilter('all');
              }}
              className={SECONDARY_BUTTON}
            >
              Show everyone
            </button>
          }
        />
      ) : (
        <ul className="divide-y divide-[rgba(31,74,52,0.08)] border-t border-[rgba(31,74,52,0.08)]">
          {rows.map((a) => {
            const isSelf = a.id === currentAccountId;
            const StatusIcon = STATUS_ICON[a.status];
            return (
              <li key={a.id} className="py-3.5 grid grid-cols-[auto_1fr] md:grid-cols-[auto_1fr_230px_190px] gap-x-4 gap-y-2 items-center">
                <span
                  aria-hidden="true"
                  className="w-10 h-10 rounded-full bg-[#E4ECDB] text-[#1F4A34] text-[13px] font-semibold flex items-center justify-center"
                >
                  {initialsOf(a.fullName)}
                </span>
                <div className="min-w-0">
                  <span className="block text-[15px] font-semibold text-[#17271D]">
                    {a.fullName}
                    {isSelf && <span className="font-normal text-[#5B665E]"> (you)</span>}
                  </span>
                  <span className="block text-[13px] text-[#5B665E]">
                    {ROLE_LABELS[a.role]} · {scopeLabel(a)}
                  </span>
                  <span className="block text-[13px] text-[#5B665E] break-all">{a.email || maskPhone(a.phone)}</span>
                </div>
                <div className="col-start-2 md:col-start-auto">
                  <span className="flex items-center gap-1.5 text-[13.5px] font-medium text-[#17271D]">
                    <StatusIcon
                      className={`w-4 h-4 flex-shrink-0 ${a.status === 'active' ? 'text-[#3E8E55]' : 'text-[#5B665E]'}`}
                      strokeWidth={1.75}
                    />
                    {STATUS_LABELS[a.status]}
                  </span>
                  <span className="block text-[13px] text-[#5B665E]">
                    {a.status === 'invited' && a.invitedAt
                      ? `Invited ${plainWhen(a.invitedAt)}`
                      : a.lastSignIn
                      ? `Last signed in ${plainWhen(a.lastSignIn)}`
                      : 'Has not signed in yet'}
                  </span>
                </div>
                <div className="col-start-2 md:col-start-auto flex flex-wrap md:justify-end gap-2">
                  {a.status === 'pending' && (
                    <button type="button" onClick={onOpenRequests} className={SECONDARY_BUTTON} aria-label={`Answer ${a.fullName}`}>
                      Answer
                    </button>
                  )}
                  {a.status === 'invited' && (
                    <button type="button" onClick={() => onResendInvite(a.id)} className={SECONDARY_BUTTON} aria-label={`Send the invitation to ${a.fullName} again`}>
                      <Mail className="w-3.5 h-3.5" />
                      Send again
                    </button>
                  )}
                  {a.status === 'suspended' && (
                    <button type="button" onClick={() => setStatusTarget(a)} className={SECONDARY_BUTTON} aria-label={`Turn ${a.fullName}'s account back on`}>
                      <RotateCcw className="w-3.5 h-3.5" />
                      Turn back on
                    </button>
                  )}
                  {a.status === 'active' && !isSelf && (
                    <button type="button" onClick={() => setEditing(a)} className={SECONDARY_BUTTON} aria-label={`Change ${a.fullName}`}>
                      <UserCog className="w-3.5 h-3.5" />
                      Change
                    </button>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {filtered.length > PAGE_SIZE && (
        <div className="flex items-center justify-between pt-3 border-t border-[rgba(31,74,52,0.08)] text-[13px] text-[#5B665E]">
          <span className="tabular-nums">
            {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, filtered.length)} of {filtered.length} people
          </span>
          <div className="flex items-center gap-2">
            <button type="button" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)} className={SECONDARY_BUTTON}>
              <ChevronLeft className="w-4 h-4" strokeWidth={1.5} />
              Back
            </button>
            <button type="button" disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)} className={SECONDARY_BUTTON}>
              Next
              <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      )}

      <ChangePersonModal
        twoStepRoles={twoStepRoles}
        account={editing}
        onClose={() => setEditing(null)}
        onSuspend={(a) => {
          setEditing(null);
          setStatusTarget(a);
        }}
        onSave={(a, role, scope) => {
          if (role !== a.role) onChangeRole(a.id, role);
          if (scope) onUpdateScope(a.id, scope);
          setEditing(null);
        }}
      />
      <ConfirmModal
        isOpen={!!statusTarget}
        icon={statusTarget?.status === 'suspended' ? RotateCcw : Ban}
        title={statusTarget?.status === 'suspended' ? `Turn ${statusTarget.fullName}'s account back on?` : `Suspend ${statusTarget?.fullName}?`}
        body={
          statusTarget?.status === 'suspended'
            ? `${statusTarget.fullName} can sign in again.`
            : `${statusTarget?.fullName} cannot sign in until you turn the account back on here.`
        }
        confirmLabel={statusTarget?.status === 'suspended' ? 'Turn back on' : 'Suspend account'}
        onClose={() => setStatusTarget(null)}
        onConfirm={() => {
          if (statusTarget) onSetStatus(statusTarget.id, statusTarget.status === 'suspended' ? 'active' : 'suspended');
          setStatusTarget(null);
        }}
      />
    </div>
  );
};

/** One window for everything about a person: role, area, cooperative, and suspending the account. */
const ChangePersonModal: React.FC<{
  twoStepRoles: AppRole[];
  account: UserAccount | null;
  onClose: () => void;
  onSuspend: (account: UserAccount) => void;
  /** `scope` is only passed when the area or cooperative changed. */
  onSave: (account: UserAccount, role: AppRole, scope?: NonNullable<UserAccount['scope']>) => void;
}> = ({ twoStepRoles, account, onClose, onSuspend, onSave }) => {
  const [role, setRole] = useState<AppRole>('farmer');
  const [sectors, setSectors] = useState<string[]>([]);
  const [cooperative, setCooperative] = useState('none');
  useEffect(() => {
    if (!account) return;
    setRole(account.role);
    setSectors(account.scope?.sectors || []);
    setCooperative(account.scope?.cooperative || 'none');
  }, [account]);
  if (!account) return null;

  const firstName = account.fullName.split(' ')[0];
  const hasCooperative = role === 'farmer' || role === 'cooperative';
  const nextSectors = sectors.length === MUSANZE_SECTORS.length ? [] : sectors;
  const nextCooperative = hasCooperative && cooperative !== 'none' ? cooperative : undefined;
  const oldSectors = account.scope?.sectors || [];
  const scopeChanged =
    [...nextSectors].sort().join() !== [...oldSectors].sort().join() || nextCooperative !== account.scope?.cooperative;
  const needsCooperative = role === 'cooperative' && !nextCooperative;
  const changed = role !== account.role || scopeChanged;

  return (
    <CoopModal
      isOpen
      onClose={onClose}
      title={`Change ${account.fullName}`}
      subtitle={[account.phone, account.email].filter(Boolean).join(' · ')}
      icon={UserCog}
      footer={
        <>
          <button type="button" onClick={onClose} className={SECONDARY_BUTTON}>
            Cancel
          </button>
          <button
            type="button"
            disabled={!changed || needsCooperative}
            onClick={() =>
              onSave(
                account,
                role,
                scopeChanged
                  ? {
                      district: account.scope?.district || account.district,
                      sectors: nextSectors,
                      ...(nextCooperative ? { cooperative: nextCooperative } : {}),
                    }
                  : undefined
              )
            }
            className={PRIMARY_BUTTON}
          >
            Save changes
          </button>
        </>
      }
    >
      <PillSelect
        label="Role"
        value={role}
        onChange={(v) => setRole(v as AppRole)}
        options={ROLE_ORDER.map((r) => ({ value: r, label: ROLE_LABELS[r] }))}
      />
      <div>
        <span className="block text-[13px] font-semibold text-[#17271D]">Area in {account.scope?.district || account.district}</span>
        <p className="text-[13px] text-[#5B665E] mb-2">
          {sectors.length === 0 ? `All ${MUSANZE_SECTORS.length} sectors. Tap a sector to limit it.` : `${sectors.length} of ${MUSANZE_SECTORS.length} sectors.`}
        </p>
        <div className="flex flex-wrap gap-2">
          <button type="button" aria-pressed={sectors.length === 0} onClick={() => setSectors([])} className={chipClass(sectors.length === 0)}>
            All of Musanze
          </button>
          {MUSANZE_SECTORS.map((s) => {
            const on = sectors.includes(s);
            return (
              <button
                key={s}
                type="button"
                aria-pressed={on}
                onClick={() => setSectors((prev) => (on ? prev.filter((x) => x !== s) : [...prev, s]))}
                className={chipClass(on)}
              >
                {on && <Check className="w-3.5 h-3.5" strokeWidth={2} />}
                {s}
              </button>
            );
          })}
        </div>
      </div>
      {hasCooperative && (
        <div>
          <PillSelect
            label="Cooperative"
            value={cooperative}
            onChange={setCooperative}
            options={[
              { value: 'none', label: 'No cooperative' },
              ...COOPERATIVE_OPTIONS.filter((c) => c !== 'None / Individual' && c !== 'Other cooperative').map((c) => ({ value: c, label: c })),
            ]}
          />
          {needsCooperative && <p className="mt-1.5 text-[13px] font-medium text-[#17271D]">Choose the cooperative {firstName} leads.</p>}
        </div>
      )}
      <p className="text-[13px] text-[#5B665E]">
        {twoStepRoles.includes(role)
          ? `${ROLE_LABELS[role]}s need a code from their phone to sign in.`
          : `${ROLE_LABELS[role]}s sign in with a password only.`}{' '}
        You change this in Security & audit.
      </p>
      <div className="p-3.5 rounded-xl bg-[#F4F6EF] flex flex-wrap items-center justify-between gap-3">
        <p className="text-[13.5px] text-[#17271D]">Stop {firstName} from signing in?</p>
        <button type="button" onClick={() => onSuspend(account)} className={SECONDARY_BUTTON}>
          <Ban className="w-3.5 h-3.5" />
          Suspend account
        </button>
      </div>
    </CoopModal>
  );
};
