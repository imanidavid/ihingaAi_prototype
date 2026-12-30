import React, { useState } from 'react';
import { Check, CheckCircle2, X } from 'lucide-react';
import { AccessRequest, RolePermissions, UserAccount } from '../../types';
import { ROLE_LABELS, plainWhen, stampSortKey } from '../../data/musanzeData';
import { CARD_CLASS } from '../coop/CoopUi';
import { AccessRequestCard } from './AccessRequestCard';
import { RejectRequestModal } from './RejectRequestModal';

/** People who asked for access: decide first, earlier answers below (only once there are some). */
export const AccessRequestsTab: React.FC<{
  accessRequests: AccessRequest[];
  accounts: UserAccount[];
  rolePermissions: RolePermissions;
  onApprove: (requestId: string) => void;
  onReject: (requestId: string, reason: string) => void;
}> = ({ accessRequests, accounts, rolePermissions, onApprove, onReject }) => {
  const [rejecting, setRejecting] = useState<AccessRequest | null>(null);
  // Longest wait first
  const pending = accessRequests
    .filter((r) => r.status === 'pending')
    .sort((a, b) => stampSortKey(a.submittedAt) - stampSortKey(b.submittedAt));
  const decided = accessRequests
    .filter((r) => r.status !== 'pending')
    .sort((a, b) => stampSortKey(b.decidedAt || b.submittedAt) - stampSortKey(a.decidedAt || a.submittedAt));

  return (
    <div className="space-y-6">
      <section className="space-y-4" aria-label="Access requests">
        {pending.length > 0 && (
          <div>
            <h2 className="text-[19px] font-semibold text-[#17271D]">Let them in?</h2>
            <p className="text-[13.5px] text-[#5B665E]">
              Check the number, or call. Approved people can sign in at once. Rejected people see your reason.
            </p>
          </div>
        )}
        {pending.length === 0 ? (
          <div className={`${CARD_CLASS} p-5 text-[14px] text-[#17271D] flex items-center gap-3`}>
            <CheckCircle2 className="w-6 h-6 text-[#3E8E55] flex-shrink-0" strokeWidth={1.5} />
            Everyone who asked has an answer. To bring in a new staff member, use Add user.
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 items-start">
            {pending.map((r) => (
              <AccessRequestCard
                key={r.id}
                request={r}
                accounts={accounts}
                rolePermissions={rolePermissions}
                onApprove={onApprove}
                onReject={setRejecting}
              />
            ))}
          </div>
        )}
      </section>

      {decided.length > 0 && (
        <section className={`${CARD_CLASS} p-5`} aria-labelledby="requests-decided">
          <h2 id="requests-decided" className="text-[16px] font-semibold text-[#17271D]">
            Already answered
          </h2>
          <ul className="mt-2 divide-y divide-[rgba(31,74,52,0.08)]">
            {decided.map((r) => (
              <li key={r.id} className="py-3 flex items-start gap-3 text-[14px]">
                <span className="w-6 h-6 rounded-full bg-[#E4ECDB] text-[#1F4A34] flex items-center justify-center flex-shrink-0">
                  {r.status === 'approved' ? <Check className="w-3.5 h-3.5" strokeWidth={2} /> : <X className="w-3.5 h-3.5" strokeWidth={2} />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[#17271D]">
                    <span className="font-semibold">{r.fullName}</span> {r.status === 'approved' ? 'was approved' : 'was rejected'}
                  </span>
                  <span className="block text-[13px] text-[#5B665E]">
                    {ROLE_LABELS[r.role]} · {r.organizationOrArea}
                    {r.decidedAt ? ` · ${plainWhen(r.decidedAt)}` : ''}
                  </span>
                  {r.decisionReason && <span className="block text-[13px] text-[#17271D]">Reason: {r.decisionReason}</span>}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}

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
