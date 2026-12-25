import React from 'react';
import { CalendarClock } from 'lucide-react';
import { PlanAheadDue } from '../types';
import { NOW, formatDayShort } from '../data/musanzeData';

/** The big date block of a plan-ahead job ("Today", "Wed 30/09", or a calendar icon for a season). */
export const PlanDueBlock: React.FC<{ due: PlanAheadDue }> = ({ due }) => (
  <div className="w-16 flex-shrink-0 rounded-[12px] bg-[#E4ECDB] border border-[rgba(31,74,52,0.10)] text-center py-2">
    {due.kind !== 'season' ? (
      <>
        <span className="block text-[12.5px] font-semibold text-[#1F4A34]">
          {due.date === NOW.dateFormatted ? 'Today' : formatDayShort(due.date).slice(0, 3)}
        </span>
        <span className="block text-[17px] font-bold text-[#17271D] tabular-nums">{due.date.slice(0, 5)}</span>
      </>
    ) : (
      <CalendarClock className="w-7 h-7 text-[#1F4A34] mx-auto my-1" strokeWidth={1.5} />
    )}
  </div>
);
