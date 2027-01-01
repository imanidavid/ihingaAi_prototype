import React, { useState } from 'react';
import { CalendarClock, Pencil, Plus, Trash2 } from 'lucide-react';
import { AdviceFeedback, PlanAheadItem } from '../../types';
import { NOW_DATE, PLAN_ALL_CROPS, adviceFeedbackLine, formatPlanDue, parseDMY, planItemsForCrops } from '../../data/musanzeData';
import { ConfirmModal, EmptyState, PRIMARY_BUTTON } from '../coop/CoopUi';
import { PlanAheadModal } from './PlanAheadModal';
import { PlanDueBlock } from '../PlanDueBlock';

/** Days ahead that count as "this week". */
const THIS_WEEK_DAYS = 7;

/** Which group a job falls in: this week, later, or next season. */
function groupOf(item: PlanAheadItem): 'week' | 'later' | 'season' {
  if (item.due.kind === 'season') return 'season';
  const days = (parseDMY(item.due.date).getTime() - NOW_DATE.getTime()) / 86400000;
  return days <= THIS_WEEK_DAYS ? 'week' : 'later';
}

const GROUPS: { id: 'week' | 'later' | 'season'; title: string; hint: string }[] = [
  { id: 'week', title: 'This week', hint: 'Due in the next 7 days.' },
  { id: 'later', title: 'Later this season', hint: 'Dated jobs after this week.' },
  { id: 'season', title: 'Next season', hint: 'Jobs tied to a season, not a date.' },
];

/**
 * Officer's plan-ahead jobs (Warnings → Plan ahead). Says what the list is for, then the jobs in
 * three groups (this week, later, next season), each with the same date block farmers see.
 */
export const PlanAheadTab: React.FC<{
  items: PlanAheadItem[];
  /** What farmers answered to "Was this helpful?". */
  feedback: AdviceFeedback[];
  authorName: string;
  onSave: (item: PlanAheadItem) => void;
  onRemove: (itemId: string) => void;
}> = ({ items, feedback, authorName, onSave, onRemove }) => {
  const [editing, setEditing] = useState<PlanAheadItem | 'new' | null>(null);
  const [toRemove, setToRemove] = useState<PlanAheadItem | null>(null);
  const sorted = planItemsForCrops(items, []);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 className="text-[19px] font-semibold text-[#17271D]">Jobs farmers should plan</h2>
          <p className="text-[13.5px] text-[#5B665E] max-w-2xl">
            Farmers see these under Advice → Coming up, for the crops they grow. Soonest first. {sorted.length} {sorted.length === 1 ? 'job' : 'jobs'} now.
          </p>
        </div>
        <button type="button" onClick={() => setEditing('new')} className={`${PRIMARY_BUTTON} inline-flex items-center gap-1.5`}>
          <Plus className="w-4 h-4" strokeWidth={2} />
          <span>Add a job</span>
        </button>
      </div>

      {sorted.length === 0 ? (
        <div className="bg-[#FBFCF8] rounded-[16px] border border-[rgba(31,74,52,0.10)]">
          <EmptyState icon={CalendarClock} text="No jobs yet. Farmers see an empty Coming up list." />
        </div>
      ) : (
        GROUPS.map((g) => {
          const rows = sorted.filter((i) => groupOf(i) === g.id);
          if (rows.length === 0) return null;
          return (
            <section key={g.id} className="space-y-2">
              <div className="flex items-baseline gap-2">
                <h3 className="text-[15px] font-semibold text-[#17271D]">{g.title}</h3>
                <span className="text-[12.5px] text-[#5B665E]">{g.hint}</span>
              </div>
              <div className="bg-[#FBFCF8] rounded-[16px] border border-[rgba(31,74,52,0.10)] shadow-[0_2px_12px_rgba(31,74,52,0.05)] divide-y divide-[rgba(31,74,52,0.06)] overflow-hidden">
                {rows.map((item) => (
                  <div key={item.id} className="p-4 flex items-center gap-4">
                    <PlanDueBlock due={item.due} />
                    <div className="min-w-0 flex-1">
                      <span className="block text-[12.5px] text-[#5B665E]">
                        {item.category} · {item.crop === PLAN_ALL_CROPS ? 'All crops' : item.crop} · {formatPlanDue(item.due)}
                      </span>
                      <h4 className="text-[15px] font-semibold text-[#17271D] leading-snug">{item.title}</h4>
                      <p className="text-[13px] text-[#5B665E] leading-snug">{item.reason}</p>
                      {adviceFeedbackLine(item.id, feedback) && (
                        <p className="text-[12.5px] font-semibold text-[#1F4A34]">{adviceFeedbackLine(item.id, feedback)}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-1.5 flex-shrink-0">
                      <button
                        type="button"
                        onClick={() => setEditing(item)}
                        aria-label={`Edit ${item.title}`}
                        className="inline-flex items-center gap-1.5 px-3 h-9 rounded-full bg-white border border-[rgba(31,74,52,0.18)] text-[13px] font-medium text-[#1F4A34] hover:bg-[#E4ECDB] cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5" strokeWidth={1.75} />
                        <span>Edit</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setToRemove(item)}
                        aria-label={`Remove ${item.title}`}
                        title="Remove"
                        className="w-9 h-9 rounded-full flex items-center justify-center text-[#5B665E] hover:text-[#17271D] hover:bg-[#E4ECDB] cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          );
        })
      )}
      {sorted.some((i) => i.authorName) && (
        <p className="text-[12.5px] text-[#5B665E]">
          Written by {[...new Set(sorted.map((i) => i.authorName).filter(Boolean))].join(', ').replace(/\.?$/, '.')}
        </p>
      )}

      <PlanAheadModal
        item={editing}
        authorName={authorName}
        onClose={() => setEditing(null)}
        onSave={(item) => {
          onSave(item);
          setEditing(null);
        }}
      />
      <ConfirmModal
        isOpen={!!toRemove}
        title="Remove this job?"
        body={toRemove ? `Farmers will no longer see "${toRemove.title}".` : ''}
        confirmLabel="Remove"
        icon={Trash2}
        onConfirm={() => {
          if (toRemove) onRemove(toRemove.id);
          setToRemove(null);
        }}
        onClose={() => setToRemove(null)}
      />
    </div>
  );
};
