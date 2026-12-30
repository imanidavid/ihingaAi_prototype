import React, { useEffect, useMemo, useState } from 'react';
import { Check, FlaskConical, Lock, ShieldCheck, Sprout, Table2, UserCog, UserCheck, Users } from 'lucide-react';
import { AppRole, PermissionId, RolePermissions, UserAccount } from '../../types';
import { PERMISSIONS, ROLE_LABELS, ROLE_ORDER, ROLE_PURPOSE } from '../../data/musanzeData';
import { CARD_CLASS, ConfirmModal, PRIMARY_BUTTON, SECONDARY_BUTTON, Toggle } from '../coop/CoopUi';

/** Administrators always keep "Manage people", so nobody can lock themselves out. */
const isLocked = (role: AppRole, permission: PermissionId) => role === 'admin' && permission === 'manage_users';

const ROLE_ICON: Record<AppRole, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  farmer: Sprout,
  cooperative: Users,
  officer: UserCheck,
  researcher: FlaskConical,
  admin: UserCog,
};

/** Choose a role, switch what it can do. The table compares all roles at once. */
export const PermissionMatrixTab: React.FC<{
  rolePermissions: RolePermissions;
  accounts: UserAccount[];
  onSave: (next: RolePermissions, changes: number) => void;
}> = ({ rolePermissions, accounts, onSave }) => {
  const [draft, setDraft] = useState<RolePermissions>(rolePermissions);
  const [role, setRole] = useState<AppRole>('officer');
  const [showTable, setShowTable] = useState(false);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  useEffect(() => setDraft(rolePermissions), [rolePermissions]);

  // Each unsaved change as a sentence, for the save bar and the confirmation
  const changes = useMemo(
    () =>
      ROLE_ORDER.flatMap((r) =>
        PERMISSIONS.filter((p) => draft[r].includes(p.id) !== rolePermissions[r].includes(p.id)).map(
          (p) => `${ROLE_LABELS[r]} ${draft[r].includes(p.id) ? 'can now' : 'can no longer'} ${p.label.charAt(0).toLowerCase()}${p.label.slice(1)}`
        )
      ),
    [draft, rolePermissions]
  );

  const toggle = (r: AppRole, permission: PermissionId) => {
    if (isLocked(r, permission)) return;
    setDraft((prev) => ({
      ...prev,
      [r]: prev[r].includes(permission) ? prev[r].filter((p) => p !== permission) : [...prev[r], permission],
    }));
  };

  const peopleInRole = accounts.filter((a) => a.role === role && a.status === 'active').length;

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-[19px] font-semibold text-[#17271D]">{showTable ? 'All roles side by side' : 'Choose a role'}</h2>
          <p className="text-[13.5px] text-[#5B665E]">Then switch on what people in that role can do.</p>
        </div>
        <button type="button" aria-pressed={showTable} onClick={() => setShowTable((v) => !v)} className={SECONDARY_BUTTON}>
          {showTable ? <UserCog className="w-3.5 h-3.5" /> : <Table2 className="w-3.5 h-3.5" />}
          {showTable ? 'One role at a time' : 'Compare all roles'}
        </button>
      </div>

      {changes.length > 0 && (
        <div role="status" className={`${CARD_CLASS} p-4 flex flex-wrap items-center justify-between gap-3 border-[#1F4A34]/40`}>
          <div className="min-w-0 text-[14px] text-[#17271D]">
            <span className="block font-semibold">
              {changes.length} {changes.length === 1 ? 'change' : 'changes'} not saved yet
            </span>
            {changes.slice(0, 3).map((c) => (
              <span key={c} className="block">{c}</span>
            ))}
            {changes.length > 3 && <span className="block text-[#5B665E]">and {changes.length - 3} more</span>}
          </div>
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setDraft(rolePermissions)} className={SECONDARY_BUTTON}>
              Undo
            </button>
            <button type="button" onClick={() => setIsConfirmOpen(true)} className={PRIMARY_BUTTON}>
              Save
            </button>
          </div>
        </div>
      )}

      {!showTable ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
          <div className="lg:col-span-4 space-y-2" role="radiogroup" aria-label="Role">
            {ROLE_ORDER.map((r) => {
              const RoleIcon = ROLE_ICON[r];
              const on = role === r;
              return (
                <button
                  key={r}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => setRole(r)}
                  className={`w-full p-3.5 rounded-[16px] border text-left flex items-center gap-3 cursor-pointer transition-colors ${
                    on ? 'bg-[#1F4A34] border-[#1F4A34] text-white' : 'bg-[#FBFCF8] border-[rgba(31,74,52,0.10)] text-[#17271D] hover:border-[#1F4A34]'
                  }`}
                >
                  <span className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${on ? 'bg-white/15 text-white' : 'bg-[#E4ECDB] text-[#1F4A34]'}`}>
                    <RoleIcon className="w-4.5 h-4.5" strokeWidth={1.5} />
                  </span>
                  <span className="min-w-0">
                    <span className="block text-[15px] font-semibold">{ROLE_LABELS[r]}</span>
                    <span className={`block text-[13px] leading-snug ${on ? 'text-white/85' : 'text-[#5B665E]'}`}>{ROLE_PURPOSE[r]}</span>
                  </span>
                </button>
              );
            })}
          </div>
          <div className={`${CARD_CLASS} p-5 lg:col-span-8`}>
            <h3 className="text-[16px] font-semibold text-[#17271D]">
              {ROLE_LABELS[role]}: {draft[role].length} of {PERMISSIONS.length} switched on
            </h3>
            <p className="text-[13.5px] text-[#5B665E]">
              Changes {peopleInRole === 1 ? 'the 1 person' : `all ${peopleInRole} people`} in this role.
            </p>
            <ul className="mt-2 divide-y divide-[rgba(31,74,52,0.08)]">
              {PERMISSIONS.map((p) => {
                const on = draft[role].includes(p.id);
                const locked = isLocked(role, p.id);
                return (
                  <li key={p.id} className="py-3 flex items-center justify-between gap-4">
                    <span className="min-w-0">
                      <span className="block text-[14.5px] font-medium text-[#17271D]">{p.label}</span>
                      <span className="block text-[13px] text-[#5B665E]">
                        {locked ? 'Always on, so nobody gets locked out' : p.hint}
                      </span>
                    </span>
                    <span className="flex items-center gap-2.5 flex-shrink-0">
                      <span className="text-[13px] text-[#5B665E] w-7 text-right">{on ? 'Yes' : 'No'}</span>
                      {locked ? (
                        <span className="w-11 flex justify-center text-[#1F4A34]">
                          <Lock className="w-4 h-4" strokeWidth={1.75} />
                        </span>
                      ) : (
                        <Toggle checked={on} onChange={() => toggle(role, p.id)} label={`${ROLE_LABELS[role]}: ${p.label}`} />
                      )}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      ) : (
        <div className={`${CARD_CLASS} p-5 overflow-x-auto`}>
          <table className="w-full text-[13.5px] border-collapse">
            <thead>
              <tr className="border-b border-[rgba(31,74,52,0.08)] text-[13px] text-[#5B665E]">
                <th className="py-2.5 pr-3 text-left font-semibold">They can</th>
                {ROLE_ORDER.map((r) => (
                  <th key={r} className="py-2.5 px-3 text-center font-semibold">{ROLE_LABELS[r]}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(31,74,52,0.06)]">
              {PERMISSIONS.map((p) => (
                <tr key={p.id}>
                  <td className="py-2.5 pr-3 font-medium text-[#17271D]">{p.label}</td>
                  {ROLE_ORDER.map((r) => {
                    const on = draft[r].includes(p.id);
                    const changed = on !== rolePermissions[r].includes(p.id);
                    const locked = isLocked(r, p.id);
                    return (
                      <td key={r} className="py-2.5 px-3 text-center">
                        <button
                          type="button"
                          role="checkbox"
                          aria-checked={on}
                          aria-label={`${ROLE_LABELS[r]}: ${p.label}`}
                          disabled={locked}
                          onClick={() => toggle(r, p.id)}
                          className={`w-7 h-7 rounded-full border inline-flex items-center justify-center align-middle transition-colors ${
                            locked ? 'cursor-not-allowed' : 'cursor-pointer'
                          } ${on ? 'bg-[#1F4A34] border-[#1F4A34] text-white' : 'bg-white border-[rgba(31,74,52,0.30)] hover:border-[#1F4A34]'} ${
                            changed ? 'ring-2 ring-offset-1 ring-[#3E8E55]' : ''
                          }`}
                        >
                          {locked ? <Lock className="w-3 h-3" strokeWidth={2} /> : on && <Check className="w-3.5 h-3.5" strokeWidth={2.5} />}
                        </button>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <ConfirmModal
        isOpen={isConfirmOpen}
        icon={ShieldCheck}
        title="Save these changes?"
        body={`${changes.join('. ')}. This applies straight away to everyone in the role.`}
        confirmLabel="Save changes"
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={() => {
          onSave(draft, changes.length);
          setIsConfirmOpen(false);
        }}
      />
    </div>
  );
};
