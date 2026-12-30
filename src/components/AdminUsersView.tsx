import React, { useState } from 'react';
import { AccessRequest, AccountStatus, AppRole, RolePermissions, SectorRegisterEntry, UserAccount } from '../types';
import { rwandaHillsImg } from '../data/musanzeData';
import { SegmentedTabs } from './coop/CoopUi';
import { PageHero } from './PageHero';
import { InviteUserModal } from './admin/InviteUserModal';
import { UserCog, UserPlus } from 'lucide-react';
import { UsersTab } from './admin/UsersTab';
import { AccessRequestsTab } from './admin/AccessRequestsTab';
import { PermissionMatrixTab } from './admin/PermissionMatrixTab';
import { BulkImportTab } from './admin/BulkImportTab';
import { SectorRegisterTab } from './admin/SectorRegisterTab';

export type UsersTabId = 'users' | 'requests' | 'permissions' | 'import' | 'sectors';

interface AdminUsersViewProps {
  accounts: UserAccount[];
  accessRequests: AccessRequest[];
  rolePermissions: RolePermissions;
  currentAccountId: string;
  onApprove: (requestId: string) => void;
  onReject: (requestId: string, reason: string) => void;
  onSetStatus: (accountId: string, status: AccountStatus) => void;
  onChangeRole: (accountId: string, role: AppRole) => void;
  onUpdateScope: (accountId: string, scope: NonNullable<UserAccount['scope']>) => void;
  onSavePermissions: (next: RolePermissions, changes: number) => void;
  onImportAccounts: (accounts: UserAccount[], cooperative: string) => void;
  /** Registered farmers per sector — the administrator owns these numbers. */
  sectorRegister: SectorRegisterEntry[];
  onSaveSectorRegister: (farmersBySector: Record<string, number>) => void;
  /** Officials are created by the administrator and receive an invitation email. */
  onInviteUser: (account: UserAccount) => void;
  onResendInvite: (accountId: string) => void;
  adminName: string;
  /** Roles that need the phone code (security settings). */
  twoStepRoles: AppRole[];
  /** Tab to open first; without it, requests when someone is waiting, else People. */
  initialTab?: UsersTabId;
}

export const AdminUsersView: React.FC<AdminUsersViewProps> = (props) => {
  const pendingCount = props.accessRequests.filter((r) => r.status === 'pending').length;
  const [tab, setTab] = useState<UsersTabId>(props.initialTab ?? (pendingCount > 0 ? 'requests' : 'users'));
  const [isInviteOpen, setIsInviteOpen] = useState(false);
  const count = (status: AccountStatus) => props.accounts.filter((a) => a.status === status).length;
  const facts = [
    `${count('active')} can sign in`,
    count('suspended') > 0 && `${count('suspended')} suspended`,
    count('invited') > 0 && `${count('invited')} invited, not signed in yet`,
  ].filter(Boolean) as string[];

  return (
    <div className="space-y-6">
      <PageHero
        badge="Users & access"
        badgeIcon={UserCog}
        title={
          pendingCount === 0
            ? 'Nobody is waiting for your answer.'
            : `${pendingCount} ${pendingCount === 1 ? 'person is' : 'people are'} waiting for your answer.`
        }
        subtitle="Here you decide who can use IHINGA AI and what they can do."
        image={rwandaHillsImg}
        imageAlt="Terraced hills in Rwanda"
      >
        <div className="mt-4 flex flex-wrap gap-2">
          {facts.map((f) => (
            <span key={f} className="px-3 py-1 rounded-full bg-white/12 border border-white/20 text-[13px] text-white">
              {f}
            </span>
          ))}
        </div>
        <button
          type="button"
          onClick={() => setIsInviteOpen(true)}
          className="mt-5 inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white text-[#17271D] text-[14px] font-semibold hover:bg-[#F4F6EF] transition-all shadow-xs cursor-pointer"
        >
          <UserPlus className="w-4 h-4 text-[#1F4A34]" strokeWidth={1.75} />
          Add user
        </button>
      </PageHero>
      <InviteUserModal
        twoStepRoles={props.twoStepRoles}
        isOpen={isInviteOpen}
        accounts={props.accounts}
        adminName={props.adminName}
        onClose={() => setIsInviteOpen(false)}
        onInvite={props.onInviteUser}
      />
      <SegmentedTabs<UsersTabId>
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'requests', label: 'Waiting for you', count: pendingCount },
          { id: 'users', label: 'People', count: props.accounts.length },
          { id: 'permissions', label: 'What each role can do' },
          { id: 'import', label: 'Add many farmers' },
          { id: 'sectors', label: 'Farmers per sector' },
        ]}
      />
      {tab === 'users' && (
        <UsersTab
          twoStepRoles={props.twoStepRoles}
          accounts={props.accounts}
          currentAccountId={props.currentAccountId}
          onSetStatus={props.onSetStatus}
          onChangeRole={props.onChangeRole}
          onUpdateScope={props.onUpdateScope}
          onResendInvite={props.onResendInvite}
          onOpenRequests={() => setTab('requests')}
        />
      )}
      {tab === 'requests' && (
        <AccessRequestsTab
          accessRequests={props.accessRequests}
          accounts={props.accounts}
          rolePermissions={props.rolePermissions}
          onApprove={props.onApprove}
          onReject={props.onReject}
        />
      )}
      {tab === 'permissions' && (
        <PermissionMatrixTab rolePermissions={props.rolePermissions} accounts={props.accounts} onSave={props.onSavePermissions} />
      )}
      {tab === 'import' && <BulkImportTab accounts={props.accounts} onImport={props.onImportAccounts} />}
      {tab === 'sectors' && (
        <SectorRegisterTab sectorRegister={props.sectorRegister} onSave={props.onSaveSectorRegister} />
      )}
    </div>
  );
};
