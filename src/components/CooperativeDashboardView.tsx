import React, { useMemo, useState } from 'react';
import { ArrowRight, Calendar, Check, CheckCircle2, Clock, MapPin, Sprout, UserCheck, UserPlus, Users } from 'lucide-react';
import potatoImg from '../assets/images/irish_potato_crop_1790594286456.jpg';
import {
  CoopGroup,
  CoopGroupRecord,
  CoopJoinRequest,
  CoopMeeting,
  CoopMember,
  RiskLevel,
  WarningItem,
} from '../types';
import {
  COOPERATIVE_DATA,
  RISK_LEVEL_COLORS,
  RISK_LEVEL_ORDER,
  formatDayShort,
  memberAcknowledged,
  suggestGroupFor,
} from '../data/musanzeData';
import { PageHero } from './PageHero';
import { PillSelect } from './PillSelect';
import { CARD_CLASS, ConfirmModal, CoopModal, PRIMARY_BUTTON, SECONDARY_BUTTON } from './coop/CoopUi';

type GroupWarning = { warning: CoopGroup['warnings'][number]; missing: CoopMember[] };

interface CooperativeDashboardViewProps {
  /** Groups computed from the store (members, warnings, acknowledgement, reports). */
  groups: CoopGroup[];
  groupRecords: CoopGroupRecord[];
  members: CoopMember[];
  /** For the officer's steps, shown as "What to tell them". */
  warnings: WarningItem[];
  /** Each group's climate risk (its sector's forecast and active weather warnings). */
  groupRisk: Record<string, RiskLevel>;
  onNavigateView: (view: 'meetings') => void;
  /** Farmers asking to join this cooperative. */
  joinRequests: CoopJoinRequest[];
  onAcceptJoin: (requestId: string, groupId: string) => void;
  onDeclineJoin: (requestId: string) => void;
  onMarkToldInPerson: (memberIds: string[], warningId: string) => void;
  nextMeeting?: CoopMeeting;
}

const RiskDot: React.FC<{ level: RiskLevel }> = ({ level }) => (
  <span aria-hidden="true" className="inline-block w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ backgroundColor: RISK_LEVEL_COLORS[level] }} />
);

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/**
 * Cooperative leader's dashboard, answering one question: which of my members need me today?
 * Who has not confirmed a warning (group by group), farmers who want to join, the next meeting.
 * Group details are on Members & groups; broadcasts are the officer's job.
 */
export const CooperativeDashboardView: React.FC<CooperativeDashboardViewProps> = ({
  groups,
  groupRecords,
  members,
  warnings,
  groupRisk,
  onNavigateView,
  joinRequests,
  onAcceptJoin,
  onDeclineJoin,
  onMarkToldInPerson,
  nextMeeting,
}) => {
  const pending = joinRequests.filter((r) => r.status === 'pending' && r.cooperative === COOPERATIVE_DATA.cooperativeName);

  // Each group with its warnings and the members who have not confirmed them; most serious warning first
  const groupRows = useMemo(() => {
    const rank = (g: CoopGroup) => Math.max(-1, ...g.warnings.map((w) => RISK_LEVEL_ORDER.indexOf(w.level)));
    const lowest = (g: CoopGroup) => Math.min(101, ...g.acknowledgement.map((a) => a.pct));
    return [...groups]
      .sort((a, b) => rank(b) - rank(a) || lowest(a) - lowest(b))
      .map((group) => ({
        group,
        byWarning: [...group.warnings]
          .sort((a, b) => RISK_LEVEL_ORDER.indexOf(b.level) - RISK_LEVEL_ORDER.indexOf(a.level))
          .map((warning): GroupWarning => ({
            warning,
            missing: members
              .filter((m) => m.groupId === group.id && !memberAcknowledged(m, warning.id))
              .sort((a, b) => a.cell.localeCompare(b.cell) || a.fullName.localeCompare(b.fullName)),
          })),
      }));
  }, [groups, members]);
  // A member who missed two warnings is still one person to talk to
  const toTell = new Set(groupRows.flatMap((g) => g.byWarning.flatMap((x) => x.missing.map((m) => m.id)))).size;

  const [placement, setPlacement] = useState<Record<string, string>>({});
  const [declining, setDeclining] = useState<CoopJoinRequest | null>(null);
  const [toldGroupId, setToldGroupId] = useState<string | null>(null);
  const [toldWarningId, setToldWarningId] = useState('');
  const [toldIds, setToldIds] = useState<string[]>([]);

  const toldRow = groupRows.find((g) => g.group.id === toldGroupId);
  const toldChoices = toldRow?.byWarning.filter((x) => x.missing.length > 0) ?? [];
  const toldNow = toldChoices.find((x) => x.warning.id === toldWarningId);
  const toldWarning = warnings.find((w) => w.id === toldWarningId);
  const steps = toldWarning?.recommendedActions ?? [];
  const allTicked = !!toldNow && toldIds.length === toldNow.missing.length;

  const joinWords = plural(pending.length, 'farmer wants', 'farmers want');
  const headline =
    toTell > 0
      ? `${plural(toTell, 'member has', 'members have')} not confirmed a warning yet${pending.length > 0 ? `, and ${joinWords} to join` : ''}.`
      : pending.length > 0
        ? `${joinWords} to join your cooperative.`
        : 'Nothing needs you today.';

  return (
    <div className="space-y-6">
      <PageHero
        badge={COOPERATIVE_DATA.cooperativeName}
        badgeIcon={Sprout}
        title={headline}
        subtitle="Here you see which members need you today, and what to tell them."
        image={potatoImg}
        imageAlt="Potato field in Musanze"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className="lg:col-span-7 space-y-4" aria-labelledby="coop-confirm">
          <div>
            <h2 id="coop-confirm" className="text-[19px] font-semibold text-[#17271D]">Who has confirmed the warnings?</h2>
            <p className="text-[13.5px] text-[#5B665E]">
              {toTell > 0 ? 'Your groups, most serious warning first. Visit or call the members who have not.' : 'Your groups. There is no one left to tell.'}
            </p>
          </div>

          {groupRows.map(({ group, byWarning }) => {
            const missing = byWarning.filter((x) => x.missing.length > 0);
            const risk = groupRisk[group.id] || 'Low';
            return (
              <article key={group.id} className={`${CARD_CLASS} p-5`} aria-label={group.name}>
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-11 h-11 rounded-full bg-[#E4ECDB] text-[#1F4A34] flex items-center justify-center flex-shrink-0">
                      <Users className="w-5 h-5" strokeWidth={1.5} />
                    </span>
                    <div className="min-w-0">
                      <h3 className="text-[17px] font-semibold text-[#17271D] leading-snug">{group.name}</h3>
                      <p className="text-[13.5px] text-[#5B665E]">
                        {plural(group.membersCount, 'member', 'members')}
                        {group.leadName && ` · lead: ${group.leadName}`}
                      </p>
                    </div>
                  </div>
                  <p className="flex items-center gap-1.5 text-[13.5px] text-[#17271D]">
                    <RiskDot level={risk} />
                    Climate risk: <span className="font-semibold">{risk}</span>
                  </p>
                </div>

                {byWarning.length === 0 ? (
                  <p className="mt-4 flex items-center gap-2 text-[14px] text-[#5B665E]">
                    <CheckCircle2 className="w-5 h-5 text-[#3E8E55]" strokeWidth={1.5} />
                    No active warning for this group.
                  </p>
                ) : (
                  <ul className="mt-4 space-y-4">
                    {byWarning.map(({ warning, missing: notYet }) => {
                      const confirmed = group.membersCount - notYet.length;
                      return (
                        <li key={warning.id} className="space-y-1.5">
                          <div className="flex flex-wrap items-baseline justify-between gap-x-3">
                            <h4 className="inline-flex items-center gap-2 text-[15px] font-semibold text-[#17271D]">
                              <RiskDot level={warning.level} />
                              {warning.title} · {warning.level}
                            </h4>
                            <span className="text-[14px] text-[#17271D] tabular-nums">
                              {confirmed} of {group.membersCount} confirmed
                            </span>
                          </div>
                          <div className="h-2.5 rounded-full bg-[rgba(31,74,52,0.12)] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[#3E8E55]"
                              style={{ width: `${group.membersCount > 0 ? (confirmed / group.membersCount) * 100 : 0}%` }}
                            />
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}

                {missing.length > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      setToldGroupId(group.id);
                      setToldWarningId(missing[0].warning.id);
                      setToldIds([]);
                    }}
                    aria-label={`See who to tell in ${group.name}`}
                    className={`${PRIMARY_BUTTON} mt-5`}
                  >
                    <UserCheck className="w-4 h-4" strokeWidth={1.75} />
                    See who to tell
                  </button>
                )}
              </article>
            );
          })}
        </section>

        <div className="lg:col-span-5 space-y-6">
          <section className={`${CARD_CLASS} p-5 md:p-6`} aria-labelledby="coop-join">
            <h2 id="coop-join" className="text-[19px] font-semibold text-[#17271D]">Farmers who want to join</h2>
            {pending.length === 0 ? (
              <p className="mt-3 flex items-center gap-2 text-[14px] text-[#5B665E]">
                <CheckCircle2 className="w-5 h-5 text-[#3E8E55]" strokeWidth={1.5} />
                No one is waiting.
              </p>
            ) : (
              <ul className="divide-y divide-[rgba(31,74,52,0.08)]">
                {pending.map((r) => {
                  const suggested = suggestGroupFor(r, groupRecords);
                  const groupId = placement[r.id] ?? suggested;
                  return (
                    <li key={r.id} className="py-4 last:pb-0 space-y-3">
                      <div className="flex items-start gap-3">
                        <span className="w-10 h-10 rounded-full bg-[#E4ECDB] text-[#1F4A34] flex items-center justify-center flex-shrink-0">
                          <UserPlus className="w-5 h-5" strokeWidth={1.5} />
                        </span>
                        <div className="min-w-0">
                          <h3 className="text-[16px] font-semibold text-[#17271D] leading-snug">{r.fullName}</h3>
                          <p className="text-[13.5px] text-[#5B665E]">
                            {r.sector}, {r.cell} · {r.crops.join(', ') || 'no crops yet'} · asked {formatDayShort(r.requestedOn)}
                          </p>
                        </div>
                      </div>
                      <PillSelect
                        label={suggested ? 'Group' : `Group (you have none in ${r.sector})`}
                        value={groupId}
                        onChange={(g) => setPlacement((prev) => ({ ...prev, [r.id]: g }))}
                        placeholder="Choose a group"
                        options={groupRecords.map((g) => ({ value: g.id, label: g.name }))}
                      />
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="button"
                          disabled={!groupId}
                          onClick={() => onAcceptJoin(r.id, groupId)}
                          aria-label={`Accept ${r.fullName}`}
                          className={PRIMARY_BUTTON}
                        >
                          <Check className="w-4 h-4" strokeWidth={2} />
                          Accept
                        </button>
                        <button type="button" onClick={() => setDeclining(r)} aria-label={`Decline ${r.fullName}`} className={SECONDARY_BUTTON}>
                          Decline
                        </button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </section>

          <section className={`${CARD_CLASS} p-5 md:p-6`} aria-labelledby="coop-meeting">
            <h2 id="coop-meeting" className="text-[19px] font-semibold text-[#17271D]">Next meeting</h2>
            {nextMeeting ? (
              <div className="mt-3 flex items-start gap-3">
                <span className="w-10 h-10 rounded-full bg-[#E4ECDB] text-[#1F4A34] flex items-center justify-center flex-shrink-0">
                  <Calendar className="w-5 h-5" strokeWidth={1.5} />
                </span>
                <div className="min-w-0 space-y-1 text-[14px] text-[#17271D]">
                  <h3 className="text-[16px] font-semibold leading-snug">{nextMeeting.title}</h3>
                  <p className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4 text-[#1F4A34]" strokeWidth={1.5} />
                    {formatDayShort(nextMeeting.date)}, {nextMeeting.time}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <MapPin className="w-4 h-4 text-[#1F4A34]" strokeWidth={1.5} />
                    {nextMeeting.place}
                  </p>
                  <p className="flex items-center gap-1.5">
                    <Users className="w-4 h-4 text-[#1F4A34]" strokeWidth={1.5} />
                    {nextMeeting.audience === 'all'
                      ? 'All members'
                      : groupRecords.filter((g) => nextMeeting.audience.includes(g.id)).map((g) => g.name).join(', ')}
                  </p>
                </div>
              </div>
            ) : (
              <p className="mt-3 text-[14px] text-[#5B665E]">No meeting is planned.</p>
            )}
            <button type="button" onClick={() => onNavigateView('meetings')} className={`${SECONDARY_BUTTON} mt-4`}>
              {nextMeeting ? 'See all meetings' : 'Plan a meeting'}
              <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </section>
        </div>
      </div>

      <ConfirmModal
        isOpen={!!declining}
        onClose={() => setDeclining(null)}
        onConfirm={() => {
          if (declining) onDeclineJoin(declining.id);
          setDeclining(null);
        }}
        title={`Decline ${declining?.fullName ?? ''}?`}
        body="They will not become a member. They can ask again later."
        confirmLabel="Decline"
        icon={UserPlus}
      />

      {/* Who to tell, what to say, and tick who was told */}
      <CoopModal
        isOpen={!!toldRow && !!toldNow}
        onClose={() => setToldGroupId(null)}
        title={`Who to tell in ${toldRow?.group.name ?? ''}`}
        subtitle="Visit or call them, then tick who you told."
        icon={UserCheck}
        footer={
          <>
            <button type="button" onClick={() => setToldGroupId(null)} className={SECONDARY_BUTTON}>
              Cancel
            </button>
            <button
              type="button"
              disabled={toldIds.length === 0}
              onClick={() => {
                onMarkToldInPerson(toldIds, toldWarningId);
                setToldGroupId(null);
              }}
              className={PRIMARY_BUTTON}
            >
              {toldIds.length === 0 ? 'Save who I told' : `Save: I told ${plural(toldIds.length, 'member', 'members')}`}
            </button>
          </>
        }
      >
        {toldChoices.length > 1 && (
          <div role="group" aria-label="Warning" className="flex flex-wrap gap-2">
            {toldChoices.map(({ warning, missing }) => {
              const isOn = toldWarningId === warning.id;
              return (
                <button
                  key={warning.id}
                  type="button"
                  aria-pressed={isOn}
                  onClick={() => {
                    setToldWarningId(warning.id);
                    setToldIds([]);
                  }}
                  className={`px-4 h-9 rounded-full text-[13.5px] font-medium border cursor-pointer ${
                    isOn ? 'bg-[#1F4A34] text-white border-[#1F4A34]' : 'bg-white text-[#17271D] border-[rgba(31,74,52,0.18)] hover:border-[#1F4A34]'
                  }`}
                >
                  {warning.title} ({missing.length})
                </button>
              );
            })}
          </div>
        )}
        {steps.length > 0 && (
          <div className="p-4 rounded-xl bg-[#E4ECDB]/60 text-[#17271D]">
            <h3 className="text-[14px] font-semibold">What to tell them</h3>
            <p className="text-[13.5px] text-[#5B665E]">
              {toldWarning?.title} · {toldWarning?.timeframe}
            </p>
            <ul className="mt-1.5 space-y-1 text-[14px] list-disc pl-5">
              {steps.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
          </div>
        )}
        {toldNow && (
          <div>
            <div className="flex items-center justify-between gap-3 pb-2">
              <h3 className="text-[14px] font-semibold text-[#17271D]">{plural(toldNow.missing.length, 'member has', 'members have')} not confirmed</h3>
              <button
                type="button"
                onClick={() => setToldIds(allTicked ? [] : toldNow.missing.map((m) => m.id))}
                className="text-[13.5px] font-semibold text-[#1F4A34] hover:underline cursor-pointer"
              >
                {allTicked ? 'Untick all' : 'Tick all'}
              </button>
            </div>
            <div className="max-h-[280px] overflow-y-auto rounded-xl border border-[rgba(31,74,52,0.10)] divide-y divide-[rgba(31,74,52,0.08)] bg-white">
              {toldNow.missing.map((m) => {
                const isOn = toldIds.includes(m.id);
                return (
                  <label key={m.id} className="flex items-center gap-3 px-4 py-2.5 cursor-pointer hover:bg-[#F4F6EF]">
                    <input
                      type="checkbox"
                      checked={isOn}
                      onChange={() => setToldIds((prev) => (isOn ? prev.filter((x) => x !== m.id) : [...prev, m.id]))}
                      className="w-5 h-5 accent-[#1F4A34]"
                    />
                    <span className="flex-1 text-[14.5px] text-[#17271D]">
                      {m.fullName}
                      {m.role !== 'Member' && <span className="text-[#5B665E]"> · {m.role.toLowerCase()}</span>}
                    </span>
                    <span className="text-[13.5px] text-[#5B665E]">{m.cell}</span>
                  </label>
                );
              })}
            </div>
          </div>
        )}
      </CoopModal>
    </div>
  );
};
