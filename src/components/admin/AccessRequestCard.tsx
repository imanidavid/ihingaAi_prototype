import React from 'react';
import { Check, X } from 'lucide-react';
import { AccessRequest, RolePermissions, UserAccount } from '../../types';
import { PERMISSIONS, ROLE_LABELS, plainWhen } from '../../data/musanzeData';
import { CARD_CLASS, PRIMARY_BUTTON, SECONDARY_BUTTON } from '../coop/CoopUi';

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

export const initialsOf = (fullName: string) =>
  fullName
    .split(' ')
    .map((n) => n[0])
    .slice(0, 2)
    .join('');

/** What the administrator checks before approving: staff ID, cooperative registration or institution. */
export function accessRequestDetails(r: AccessRequest, accounts: UserAccount[]): string {
  const account = accounts.find((a) => a.id === r.accountId);
  if (account?.officerDetails) return `Staff ID ${account.officerDetails.staffId} · ${account.officerDetails.districtOfAssignment} District`;
  if (account?.coopDetails)
    return `Registration ${account.coopDetails.registrationNumber} · ${account.coopDetails.membersCount} members · ${account.coopDetails.sector}`;
  if (account?.researcherDetails) return `${account.researcherDetails.institution} · ${account.researcherDetails.researchArea}`;
  return r.organizationOrArea;
}

/** One person asking for access: what to check, how to reach them, what approving allows (dashboard and Users & access). */
export const AccessRequestCard: React.FC<{
  request: AccessRequest;
  accounts: UserAccount[];
  rolePermissions: RolePermissions;
  onApprove: (requestId: string) => void;
  onReject: (request: AccessRequest) => void;
}> = ({ request: r, accounts, rolePermissions, onApprove, onReject }) => (
  <article className={`${CARD_CLASS} p-5 flex items-start gap-4`}>
    <span
      aria-hidden="true"
      className="w-11 h-11 rounded-full bg-[#E4ECDB] text-[#1F4A34] text-[14px] font-semibold flex items-center justify-center flex-shrink-0"
    >
      {initialsOf(r.fullName)}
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
          <dd className="inline">
            {PERMISSIONS.filter((p) => rolePermissions[r.role].includes(p.id))
              .map((p) => lowerFirst(p.label))
              .join(', ')}
          </dd>
        </div>
      </dl>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={() => onApprove(r.id)} className={PRIMARY_BUTTON} aria-label={`Approve ${r.fullName}`}>
          <Check className="w-3.5 h-3.5" />
          Approve
        </button>
        <button type="button" onClick={() => onReject(r)} className={SECONDARY_BUTTON} aria-label={`Reject ${r.fullName}`}>
          <X className="w-3.5 h-3.5" />
          Reject
        </button>
      </div>
    </div>
  </article>
);
