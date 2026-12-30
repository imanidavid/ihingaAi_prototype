import React, { useMemo, useState } from 'react';
import { Check, ChevronLeft, ChevronRight, Plus, Search, UserMinus, Users } from 'lucide-react';
import { CoopGroup, CoopGroupRecord, CoopMember, CoopMemberRole, RegisteredFarmer, UserAccount } from '../types';
import {
  COOP_MEMBER_ROLES,
  QUIET_MEMBER_DAYS,
  REGISTERED_MUSANZE_FARMERS,
  formatDaysAgo,
  isQuietMember,
  rwandaHillsImg,
} from '../data/musanzeData';
import { PageHero } from './PageHero';
import { PillSelect } from './PillSelect';
import { CARD_CLASS, ConfirmModal, EmptyState, NeutralChip, PRIMARY_BUTTON, SECONDARY_BUTTON, SegmentedTabs, TEXT_INPUT } from './coop/CoopUi';
import { AddMemberModal, CreateGroupModal, MemberModal } from './coop/MemberModals';
import { GroupsTab } from './coop/GroupsTab';
import { PerformanceTab } from './coop/PerformanceTab';
import { DirectoryTab } from './coop/DirectoryTab';

type MembersTabId = 'members' | 'groups' | 'performance' | 'directory';

const PAGE_SIZE = 10;

interface CooperativeMembersViewProps {
  members: CoopMember[];
  groupRecords: CoopGroupRecord[];
  groups: CoopGroup[];
  accounts: UserAccount[];
  onAddMember: (farmer: RegisteredFarmer, groupId: string) => void;
  onChangeRole: (memberId: string, role: CoopMemberRole) => void;
  onRemoveMember: (memberId: string) => void;
  onCreateGroup: (input: { name: string; leadId: string; memberIds: string[] }) => void;
}

/** Members & groups: the list, who has gone quiet, the groups. Who has not confirmed a warning is on the dashboard. */
export const CooperativeMembersView: React.FC<CooperativeMembersViewProps> = ({
  members,
  groupRecords,
  groups,
  accounts,
  onAddMember,
  onChangeRole,
  onRemoveMember,
  onCreateGroup,
}) => {
  const [tab, setTab] = useState<MembersTabId>('members');
  const [query, setQuery] = useState('');
  const [groupFilter, setGroupFilter] = useState('all');
  const [quietOnly, setQuietOnly] = useState(false);
  const [page, setPage] = useState(1);
  const [isAddOpen, setIsAddOpen] = useState(false);
  const [isCreateGroupOpen, setIsCreateGroupOpen] = useState(false);
  const [openMemberId, setOpenMemberId] = useState<string | null>(null);
  const [removeTarget, setRemoveTarget] = useState<CoopMember | null>(null);

  const groupById = useMemo(() => new Map(groups.map((g) => [g.id, g])), [groups]);
  const openMember = members.find((m) => m.id === openMemberId) ?? null;
  const quietCount = members.filter(isQuietMember).length;
  // The group where more than half of the quiet members are, if there is one
  const quietGroup = groups.find((g) => members.filter((m) => m.groupId === g.id && isQuietMember(m)).length > quietCount / 2);

  // Search and group first, so the "not active" button counts what a tap will give
  const inPlace = useMemo(() => {
    const q = query.trim().toLowerCase();
    return members
      .filter((m) => groupFilter === 'all' || m.groupId === groupFilter)
      .filter((m) => !q || m.fullName.toLowerCase().includes(q) || m.cell.toLowerCase().includes(q) || m.role.toLowerCase().includes(q))
      .sort((a, b) => COOP_MEMBER_ROLES.indexOf(a.role) - COOP_MEMBER_ROLES.indexOf(b.role) || a.fullName.localeCompare(b.fullName));
  }, [members, query, groupFilter]);
  const quietInPlace = inPlace.filter(isQuietMember).length;
  const filtered = quietOnly ? inPlace.filter(isQuietMember) : inPlace;

  const pageCount = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const pageRows = filtered.slice((currentPage - 1) * PAGE_SIZE, currentPage * PAGE_SIZE);

  // Registered Musanze farmers (seeded pool + farmer sign-ups) who are not members yet
  const addCandidates = useMemo(() => {
    const memberNames = new Set(members.map((m) => m.fullName.toLowerCase()));
    const fromAccounts: RegisteredFarmer[] = accounts
      .filter((a) => a.role === 'farmer' && a.status === 'active' && a.district === 'Musanze' && a.farmerDetails)
      .map((a) => ({
        id: a.id,
        fullName: a.fullName,
        sector: a.farmerDetails!.sector,
        cell: a.farmerDetails!.cell,
        phone: a.phone,
        crops: a.farmerDetails!.cropsGrown,
      }));
    return [...REGISTERED_MUSANZE_FARMERS, ...fromAccounts].filter((f) => !memberNames.has(f.fullName.toLowerCase()));
  }, [members, accounts]);

  return (
    <div className="space-y-6">
      <PageHero
        badge="Members & groups"
        badgeIcon={Users}
        title={
          quietCount === 0
            ? `All ${members.length} members were active in the last ${QUIET_MEMBER_DAYS} days.`
            : `${quietCount} of your ${members.length} members have not been active for ${QUIET_MEMBER_DAYS} days${quietGroup && groups.length > 1 ? `, most of them in ${quietGroup.name}` : ''}.`
        }
        subtitle="Here you keep your members and groups up to date, and find who may need a visit."
        image={rwandaHillsImg}
        imageAlt="Terraced hills in Musanze"
      />

      <SegmentedTabs<MembersTabId>
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'members', label: 'Members', count: members.length },
          { id: 'groups', label: 'Groups', count: groups.length },
          { id: 'performance', label: 'How we are doing' },
          { id: 'directory', label: 'Other cooperatives' },
        ]}
      />

      {tab === 'members' && (
        <section className={`${CARD_CLASS} p-5 md:p-6 space-y-4`} aria-labelledby="coop-members">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="coop-members" className="text-[19px] font-semibold text-[#17271D]">Your members</h2>
            <button type="button" onClick={() => setIsAddOpen(true)} className={PRIMARY_BUTTON}>
              <Plus className="w-4 h-4" strokeWidth={1.75} />
              Add member
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 items-end">
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 text-[#5B665E] absolute left-4 top-1/2 -translate-y-1/2" strokeWidth={1.5} />
              <input
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
                placeholder="Search a name, cell or role"
                aria-label="Search members"
                className={`${TEXT_INPUT} pl-10 text-[14px]`}
              />
            </div>
            <PillSelect
              className="md:col-span-3"
              value={groupFilter}
              onChange={(v) => {
                setGroupFilter(v);
                setPage(1);
              }}
              options={[{ value: 'all', label: 'All groups' }, ...groups.map((g) => ({ value: g.id, label: g.name }))]}
            />
            <button
              type="button"
              aria-pressed={quietOnly}
              onClick={() => {
                setQuietOnly(!quietOnly);
                setPage(1);
              }}
              className={`md:col-span-4 h-11 px-4 rounded-full border text-[14px] font-medium flex items-center justify-center gap-1.5 cursor-pointer transition-colors ${
                quietOnly ? 'bg-[#1F4A34] text-white border-[#1F4A34]' : 'bg-white text-[#17271D] border-[rgba(31,74,52,0.18)] hover:border-[#1F4A34]'
              }`}
            >
              {quietOnly && <Check className="w-4 h-4" strokeWidth={2} />}
              Not active for {QUIET_MEMBER_DAYS} days ({quietInPlace})
            </button>
          </div>

          {filtered.length === 0 ? (
            <EmptyState icon={Users} text="No member fits these choices." />
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[14px] border-collapse tabular-nums">
                <thead>
                  <tr className="border-b border-[rgba(31,74,52,0.12)] text-[13.5px] text-[#5B665E]">
                    <th scope="col" className="py-3 pr-3 font-semibold">Member</th>
                    <th scope="col" className="py-3 px-3 font-semibold">Group</th>
                    <th scope="col" className="py-3 px-3 font-semibold">Crops</th>
                    <th scope="col" className="py-3 px-3 font-semibold">Last active</th>
                    <th scope="col" className="py-3 pl-3"><span className="sr-only">Open</span></th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[rgba(31,74,52,0.08)]">
                  {pageRows.map((m) => (
                    <tr key={m.id}>
                      <td className="py-3 pr-3">
                        <span className="flex flex-wrap items-center gap-2 text-[15px] font-semibold text-[#17271D]">
                          {m.fullName}
                          {m.role !== 'Member' && <NeutralChip>{m.role}</NeutralChip>}
                        </span>
                        <span className="block text-[13.5px] text-[#5B665E]">
                          {m.sector}, {m.cell}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-[#17271D]">{groupById.get(m.groupId)?.name}</td>
                      <td className="py-3 px-3 text-[#17271D]">{m.crops.join(', ')}</td>
                      <td className={`py-3 px-3 whitespace-nowrap text-[#17271D] ${isQuietMember(m) ? 'font-semibold' : ''}`}>{formatDaysAgo(m.lastActive)}</td>
                      <td className="py-3 pl-3 text-right">
                        <button type="button" onClick={() => setOpenMemberId(m.id)} aria-label={`Open ${m.fullName}`} className={SECONDARY_BUTTON}>
                          Open
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {filtered.length > PAGE_SIZE && (
            <div className="flex items-center justify-between pt-3 border-t border-[rgba(31,74,52,0.08)] text-[14px] text-[#5B665E]">
              <span className="tabular-nums">
                {(currentPage - 1) * PAGE_SIZE + 1}–{Math.min(currentPage * PAGE_SIZE, filtered.length)} of {filtered.length} members
              </span>
              <div className="flex items-center gap-1">
                <PageArrow label="Previous page" disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>
                  <ChevronLeft className="w-5 h-5" strokeWidth={1.5} />
                </PageArrow>
                <span className="px-2 tabular-nums">
                  Page {currentPage} of {pageCount}
                </span>
                <PageArrow label="Next page" disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)}>
                  <ChevronRight className="w-5 h-5" strokeWidth={1.5} />
                </PageArrow>
              </div>
            </div>
          )}
        </section>
      )}

      {tab === 'groups' && (
        <GroupsTab
          groups={groups}
          members={members}
          onSeeMembers={(groupId) => {
            setQuery('');
            setQuietOnly(false);
            setGroupFilter(groupId);
            setPage(1);
            setTab('members');
          }}
          onCreateGroup={() => setIsCreateGroupOpen(true)}
        />
      )}

      {tab === 'performance' && <PerformanceTab members={members} groups={groups} />}

      {tab === 'directory' && <DirectoryTab groupRecords={groupRecords} />}

      <AddMemberModal
        isOpen={isAddOpen}
        onClose={() => setIsAddOpen(false)}
        candidates={addCandidates}
        groupRecords={groupRecords}
        onAdd={(farmer, groupId) => {
          onAddMember(farmer, groupId);
          setIsAddOpen(false);
        }}
      />

      <MemberModal
        member={openMember}
        members={members}
        group={openMember ? groupById.get(openMember.groupId) : undefined}
        onClose={() => setOpenMemberId(null)}
        onSaveRole={(id, role) => {
          onChangeRole(id, role);
          setOpenMemberId(null);
        }}
        onRemove={(m) => {
          setOpenMemberId(null);
          setRemoveTarget(m);
        }}
      />

      <ConfirmModal
        isOpen={!!removeTarget}
        title={`Remove ${removeTarget?.fullName ?? ''}?`}
        icon={UserMinus}
        body={
          removeTarget
            ? `They will leave ${groupById.get(removeTarget.groupId)?.name ?? 'the group'} and stop getting cooperative messages and meeting invitations.`
            : ''
        }
        confirmLabel="Remove member"
        onClose={() => setRemoveTarget(null)}
        onConfirm={() => {
          if (removeTarget) onRemoveMember(removeTarget.id);
          setRemoveTarget(null);
        }}
      />

      <CreateGroupModal
        isOpen={isCreateGroupOpen}
        onClose={() => setIsCreateGroupOpen(false)}
        members={members}
        groupRecords={groupRecords}
        onCreate={(input) => {
          onCreateGroup(input);
          setIsCreateGroupOpen(false);
        }}
      />
    </div>
  );
};

const PageArrow: React.FC<{ label: string; disabled: boolean; onClick: () => void; children: React.ReactNode }> = ({ label, disabled, onClick, children }) => (
  <button
    type="button"
    disabled={disabled}
    onClick={onClick}
    aria-label={label}
    className="w-10 h-10 rounded-full flex items-center justify-center text-[#1F4A34] hover:bg-[#E4ECDB] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
  >
    {children}
  </button>
);
