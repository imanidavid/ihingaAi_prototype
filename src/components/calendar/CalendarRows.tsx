import React from 'react';
import { AlertTriangle, ArrowRight, Bell, BellRing, Pencil, Sprout, UserCheck, Users, UserRound, Wheat } from 'lucide-react';
import { NOW, RISK_LEVEL_COLORS, farmerRiskWord, formatDayShort } from '../../data/musanzeData';
import { CalendarDanger, CalendarItem, CalendarKind, FARM_JOB_IDEAS, canRemindOf, dangerDays } from '../../data/farmCalendar';

/** The dates on the farmer's calendar: what each kind is called and how it looks (greens only, never a risk colour). */
export const CALENDAR_KIND: Record<CalendarKind, { label: string; icon: typeof Users; style: string }> = {
  own: { label: 'My job', icon: UserRound, style: 'bg-[#1F4A34] text-white' },
  officer: { label: 'From your officer', icon: UserCheck, style: 'bg-[#3E8E55] text-white' },
  harvest: { label: 'Harvest', icon: Wheat, style: 'bg-white text-[#1F4A34] border border-[#1F4A34]' },
  crop: { label: 'My crops', icon: Sprout, style: 'bg-[#E4ECDB] text-[#1F4A34]' },
  coop: { label: 'Cooperative', icon: Users, style: 'bg-white text-[#1F4A34] border border-[#1F4A34]/40' },
};

export const KindIcon: React.FC<{ kind: CalendarKind; small?: boolean }> = ({ kind, small }) => {
  const KIcon = CALENDAR_KIND[kind].icon;
  return (
    <span aria-hidden="true" className={`rounded-full flex items-center justify-center flex-shrink-0 ${small ? 'w-5 h-5' : 'w-8 h-8'} ${CALENDAR_KIND[kind].style}`}>
      <KIcon className={small ? 'w-3 h-3' : 'w-4 h-4'} strokeWidth={1.75} />
    </span>
  );
};

/** What a farmer wrote is never translated; a ready-made job is. */
export const ItemTitle: React.FC<{ item: CalendarItem }> = ({ item }) => (
  <span lang={item.kind === 'own' && !FARM_JOB_IDEAS.includes(item.title) ? 'und' : undefined}>{item.title}</span>
);

const DateBlock: React.FC<{ date: string }> = ({ date }) => (
  <span className="w-14 flex-shrink-0 rounded-[12px] bg-[#E4ECDB] text-center py-1.5 text-[#17271D]">
    <span className="block text-[13px]">{date === NOW.dateFormatted ? 'Today' : formatDayShort(date).slice(0, 3)}</span>
    <span className="block text-[16px] font-semibold tabular-nums leading-tight">{date.slice(0, 5)}</span>
  </span>
);

/** One date: the day, what to do, and a bell for a reminder the day before. */
export const CalendarRow: React.FC<{
  item: CalendarItem;
  reminded: boolean;
  /** Left out when the farmer turned reminders off in Settings. */
  onToggleReminder?: (item: CalendarItem) => void;
  onEdit?: (item: CalendarItem) => void;
}> = ({ item, reminded, onToggleReminder, onEdit }) => {
  const BellIcon = reminded ? BellRing : Bell;
  return (
    <li className="py-3.5 flex items-start gap-3">
      <DateBlock date={item.date} />
      <div className="min-w-0 flex-1">
        <span className="block text-[16px] font-semibold text-[#17271D] leading-snug">
          <ItemTitle item={item} />
        </span>
        <span className="mt-0.5 flex flex-wrap items-center gap-x-2 text-[14px] text-[#5B665E]">
          {item.crop && <span className="font-semibold text-[#1F4A34]">{item.crop}</span>}
          {item.time && <span className="tabular-nums">{item.time}</span>}
          <span>{item.note ?? CALENDAR_KIND[item.kind].label}</span>
        </span>
        {(canRemindOf(item) && onToggleReminder) || onEdit ? (
          <span className="mt-2 flex flex-wrap gap-2">
            {canRemindOf(item) && onToggleReminder && (
              <button
                type="button"
                aria-pressed={reminded}
                onClick={() => onToggleReminder(item)}
                className={`inline-flex items-center gap-1.5 px-3.5 h-9 rounded-full border text-[14px] font-semibold cursor-pointer transition-colors ${
                  reminded ? 'bg-[#E4ECDB] border-[#1F4A34] text-[#1F4A34]' : 'bg-white border-[rgba(31,74,52,0.22)] text-[#1F4A34] hover:bg-[#E4ECDB]'
                }`}
              >
                <BellIcon className="w-4 h-4" strokeWidth={1.75} />
                {reminded ? 'Reminder on' : 'Remind me'}
              </button>
            )}
            {onEdit && (
              <button
                type="button"
                onClick={() => onEdit(item)}
                aria-label={`Change ${item.title}`}
                className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-full border border-[rgba(31,74,52,0.22)] bg-white text-[14px] font-semibold text-[#1F4A34] hover:bg-[#E4ECDB] cursor-pointer"
              >
                <Pencil className="w-4 h-4" strokeWidth={1.75} />
                Change
              </button>
            )}
          </span>
        ) : null}
      </div>
      <KindIcon kind={item.kind} />
    </li>
  );
};

/** Danger days at the top of the list, in the risk colour of their level. */
export const DangerRow: React.FC<{ danger: CalendarDanger; onOpen?: () => void }> = ({ danger, onOpen }) => (
  <li className="rounded-[12px] bg-white border border-[rgba(31,74,52,0.10)] p-3 flex flex-wrap items-start gap-x-3 gap-y-1">
    <AlertTriangle className="w-5 h-5 mt-0.5 flex-shrink-0" style={{ color: RISK_LEVEL_COLORS[danger.level] }} strokeWidth={1.75} aria-hidden="true" />
    <div className="min-w-0 flex-1 basis-[200px]">
      <span className="block text-[16px] font-semibold text-[#17271D] leading-snug">{danger.title}</span>
      <span className="block text-[14px] text-[#5B665E]">{dangerDays(danger)}</span>
      <span className="block text-[14px] font-bold text-[#17271D]">{farmerRiskWord(danger.level)}</span>
    </div>
    {danger.isWarning && onOpen && (
      <button type="button" onClick={onOpen} className="inline-flex items-center gap-1 text-[14px] font-semibold text-[#1F4A34] hover:underline cursor-pointer whitespace-nowrap">
        See alert
        <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
      </button>
    )}
  </li>
);
