import React from 'react';
import { ArrowRight, Clock, Plus, UserCheck, Users } from 'lucide-react';
import { CoopGroup, CoopMember, ReportItem } from '../../types';
import { FIELD_REPORT_WINDOW_DAYS, QUIET_MEMBER_DAYS, isQuietMember } from '../../data/musanzeData';
import { REPORT_TYPE_ICON } from '../reportTypeIcons';
import { CARD_CLASS, EmptyState, PRIMARY_BUTTON, SECONDARY_BUTTON } from './CoopUi';

/** Groups: who leads each one, who has gone quiet and what its members reported. Warnings are on the dashboard. */
export const GroupsTab: React.FC<{
  groups: CoopGroup[];
  members: CoopMember[];
  onSeeMembers: (groupId: string) => void;
  onCreateGroup: () => void;
}> = ({ groups, members, onSeeMembers, onCreateGroup }) => (
  <section className="space-y-4" aria-labelledby="coop-groups">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div>
        <h2 id="coop-groups" className="text-[19px] font-semibold text-[#17271D]">Your groups</h2>
        <p className="text-[13.5px] text-[#5B665E]">Who leads each group, and what its members reported in the last {FIELD_REPORT_WINDOW_DAYS} days.</p>
      </div>
      <button type="button" onClick={onCreateGroup} className={PRIMARY_BUTTON}>
        <Plus className="w-4 h-4" strokeWidth={1.75} />
        Create group
      </button>
    </div>

    {groups.length === 0 ? (
      <div className={CARD_CLASS}>
        <EmptyState icon={Users} text="No groups yet." />
      </div>
    ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {groups.map((g) => {
          const quiet = members.filter((m) => m.groupId === g.id && isQuietMember(m)).length;
          const byType = g.memberReports.reduce<Partial<Record<ReportItem['type'], number>>>((acc, r) => {
            acc[r.type] = (acc[r.type] ?? 0) + 1;
            return acc;
          }, {});
          return (
            <article key={g.id} className={`${CARD_CLASS} p-5 flex flex-col gap-4`} aria-label={g.name}>
              <div className="flex items-center gap-3">
                <span className="w-11 h-11 rounded-full bg-[#E4ECDB] text-[#1F4A34] flex items-center justify-center flex-shrink-0">
                  <Users className="w-5 h-5" strokeWidth={1.5} />
                </span>
                <div className="min-w-0">
                  <h3 className="text-[17px] font-semibold text-[#17271D] leading-snug">{g.name}</h3>
                  <p className="text-[13.5px] text-[#5B665E]">
                    {g.sector} sector · {g.membersCount} {g.membersCount === 1 ? 'member' : 'members'}
                  </p>
                </div>
              </div>

              <ul className="space-y-2 text-[14px] text-[#17271D]">
                <li className="flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-[#1F4A34] flex-shrink-0" strokeWidth={1.5} />
                  {g.leadName ? `Lead: ${g.leadName}` : 'No group lead yet'}
                </li>
                <li className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#1F4A34] flex-shrink-0" strokeWidth={1.5} />
                  {quiet === 0 ? `Everyone was active in the last ${QUIET_MEMBER_DAYS} days` : `${quiet} not active for ${QUIET_MEMBER_DAYS} days`}
                </li>
              </ul>

              <div className="pt-4 border-t border-[rgba(31,74,52,0.08)]">
                <h4 className="text-[14px] font-semibold text-[#17271D]">
                  {g.reports7Days === 0 ? 'No farm reports' : `${g.reports7Days} farm ${g.reports7Days === 1 ? 'report' : 'reports'}`}
                </h4>
                <ul className="mt-2 space-y-1.5 text-[14px] text-[#17271D]">
                  {(Object.entries(byType) as [ReportItem['type'], number][]).map(([type, count]) => {
                    const TypeIcon = REPORT_TYPE_ICON[type];
                    return (
                      <li key={type} className="flex items-center gap-2">
                        <TypeIcon className="w-4 h-4 text-[#1F4A34] flex-shrink-0" strokeWidth={1.5} />
                        <span className="flex-1">{type}</span>
                        <span className="font-semibold tabular-nums">{count}</span>
                      </li>
                    );
                  })}
                </ul>
              </div>

              <button type="button" onClick={() => onSeeMembers(g.id)} aria-label={`See members of ${g.name}`} className={`${SECONDARY_BUTTON} mt-auto self-start`}>
                See members
                <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
              </button>
            </article>
          );
        })}
      </div>
    )}
  </section>
);
