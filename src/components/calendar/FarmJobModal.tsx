import React, { useEffect, useState } from 'react';
import { CalendarPlus, Trash2 } from 'lucide-react';
import { FarmJob } from '../../types';
import { NOW, PLAN_ALL_CROPS, formatDayShort } from '../../data/musanzeData';
import { FARM_JOB_IDEAS, REMINDER_TIME, reminderStamp } from '../../data/farmCalendar';
import { t } from '../../i18n/translate';
import { CoopModal, PRIMARY_BUTTON, SECONDARY_BUTTON, TEXT_INPUT, Toggle } from '../coop/CoopUi';
import { DatePicker } from '../DatePicker';
import { PillSelect } from '../PillSelect';

export interface FarmJobDraft {
  /** Missing for a new job. */
  id?: string;
  title: string;
  crop: string;
  date: string;
  remind: boolean;
}

interface FarmJobModalProps {
  draft: FarmJobDraft | null;
  crops: string[];
  /** False when the farmer turned reminders off in Settings. */
  remindersOn: boolean;
  onSave: (job: Omit<FarmJob, 'id' | 'accountId'> & { id?: string }, remind: boolean) => void;
  onRemove: (id: string) => void;
  onClose: () => void;
}

/** Add or change one job of the farmer's own: what, which crop, which day, and a reminder. */
export const FarmJobModal: React.FC<FarmJobModalProps> = ({ draft, crops, remindersOn, onSave, onRemove, onClose }) => {
  const [form, setForm] = useState<FarmJobDraft | null>(draft);
  useEffect(() => setForm(draft), [draft]);
  if (!draft || !form) return null;

  const title = form.title.trim();
  const reminder = form.date ? reminderStamp(form.date) : undefined;
  const missing = !title ? 'Choose or write a job.' : !form.date ? 'Choose a day.' : '';

  return (
    <CoopModal
      isOpen
      onClose={onClose}
      title={draft.id ? 'Change my job' : 'Add my own job'}
      subtitle="It shows on your calendar. Only you see it."
      icon={CalendarPlus}
      footer={
        <>
          {draft.id && (
            <button type="button" onClick={() => onRemove(draft.id!)} className={`${SECONDARY_BUTTON} mr-auto`}>
              <Trash2 className="w-4 h-4" strokeWidth={1.75} />
              Remove
            </button>
          )}
          {missing && <span className="text-[14px] text-[#5B665E]">{missing}</span>}
          <button type="button" onClick={onClose} className={SECONDARY_BUTTON}>Cancel</button>
          <button
            type="button"
            disabled={!!missing}
            onClick={() => onSave({ id: draft.id, title, crop: form.crop, date: form.date }, form.remind && !!reminder && remindersOn)}
            className={PRIMARY_BUTTON}
          >
            Save
          </button>
        </>
      }
    >
      <div>
        <span id="job-what" className="block text-[15px] font-semibold text-[#17271D] mb-2">What will you do?</span>
        <div className="flex flex-wrap gap-2" role="group" aria-labelledby="job-what">
          {FARM_JOB_IDEAS.map((idea) => (
            <button
              key={idea}
              type="button"
              aria-pressed={form.title === idea}
              onClick={() => setForm({ ...form, title: idea })}
              className={`px-4 h-10 rounded-full border text-[14px] font-semibold cursor-pointer ${
                form.title === idea ? 'bg-[#1F4A34] border-[#1F4A34] text-white' : 'bg-white border-[rgba(31,74,52,0.22)] text-[#1F4A34] hover:bg-[#E4ECDB]'
              }`}
            >
              {idea}
            </button>
          ))}
        </div>
        <input
          type="text"
          value={FARM_JOB_IDEAS.includes(form.title) ? t(form.title) : form.title}
          onChange={(e) => setForm({ ...form, title: e.target.value })}
          maxLength={60}
          aria-label="Or write your own job"
          placeholder="Or write your own job"
          className={`${TEXT_INPUT} mt-3`}
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <PillSelect
          label="Which crop?"
          value={form.crop}
          options={[PLAN_ALL_CROPS, ...crops].map((c) => ({ value: c, label: c }))}
          onChange={(crop) => setForm({ ...form, crop })}
        />
        <DatePicker label="Which day?" value={form.date} minDate={NOW.dateFormatted} onChange={(date) => setForm({ ...form, date })} />
      </div>
      <div className="flex items-center justify-between gap-3 rounded-[12px] bg-white border border-[rgba(31,74,52,0.10)] px-4 py-3">
        <span>
          <span className="block text-[15px] font-semibold text-[#17271D]">Remind me</span>
          <span className="block text-[14px] text-[#5B665E]">
            {!remindersOn
              ? 'Your reminders are turned off.'
              : !form.date
                ? `At ${REMINDER_TIME} the day before.`
                : reminder
                  ? `${formatDayShort(reminder.slice(0, 10))} at ${REMINDER_TIME}`
                  : 'This day is too close for a reminder.'}
          </span>
        </span>
        {remindersOn && (!form.date || reminder) && (
          <Toggle label="Remind me" checked={form.remind} onChange={(remind) => setForm({ ...form, remind })} />
        )}
      </div>
    </CoopModal>
  );
};
