import React from 'react';
import { Check, PhoneCall, Send } from 'lucide-react';
import { WarningItem, WarningReminder } from '../../types';
import { findReminder } from '../../data/musanzeData';

export interface RemindProps {
  warning: WarningItem;
  reminders: WarningReminder[];
  onRemind: (warningId: string, sector?: string) => void;
}

/** Remind every farmer who has not confirmed a warning; afterwards, when that was done. */
export const RemindButton: React.FC<RemindProps> = ({ warning, reminders, onRemind }) => {
  const waiting = warning.unacknowledgedCount ?? 0;
  const sent = findReminder(reminders, warning.id);
  if (sent)
    return (
      <span className="inline-flex items-center gap-1.5 px-1 py-2 text-[13px] font-semibold text-[#1F4A34]">
        <Check className="w-4 h-4" strokeWidth={2} />
        <span>{`${sent.farmers.toLocaleString()} farmers reminded today at ${sent.at.slice(11)}`}</span>
      </span>
    );
  if (waiting === 0) return null;
  return (
    <button
      type="button"
      onClick={() => onRemind(warning.id)}
      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1F4A34] text-white text-[13px] font-semibold hover:bg-[#2C6343] transition-all shadow-xs cursor-pointer"
    >
      <Send className="w-4 h-4" strokeWidth={1.75} />
      Remind {waiting.toLocaleString()} who have not confirmed
    </button>
  );
};

/** Call the farmers of one sector who have not confirmed. */
export const CallSectorButton: React.FC<RemindProps & { sector: string; waiting: number }> = ({ warning, reminders, onRemind, sector, waiting }) => {
  const called = findReminder(reminders, warning.id, sector);
  if (called)
    return (
      <span className="w-28 flex-shrink-0 inline-flex items-center justify-center gap-1 text-[12.5px] font-semibold text-[#1F4A34]">
        <Check className="w-3.5 h-3.5" strokeWidth={2} />
        <span>{`Called at ${called.at.slice(11)}`}</span>
      </span>
    );
  return (
    <button
      type="button"
      onClick={() => onRemind(warning.id, sector)}
      className="w-28 flex-shrink-0 inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-full bg-[#1F4A34] text-white text-[12.5px] font-semibold hover:bg-[#2C6343] cursor-pointer"
    >
      <PhoneCall className="w-3.5 h-3.5" strokeWidth={1.75} />
      Call {waiting.toLocaleString()}
    </button>
  );
};
