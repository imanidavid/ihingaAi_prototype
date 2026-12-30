import React, { useState } from 'react';
import { createPortal } from 'react-dom';
import { CalendarClock, Check, ChevronDown, FilePlus2, Send } from 'lucide-react';
import { GeneratedReport, GeneratedReportType, ReportSectionConfig, ScheduledReportItem } from '../../types';
import { NOW, SEASON_START_DATE, formatDMY, formatDayShort, parseDMY } from '../../data/musanzeData';
import {
  REPORT_CONTACTS,
  REPORT_PARTS,
  REPORT_TYPE_INFO,
  WEEKDAYS,
  lastWeek,
  nextScheduleDate,
  scheduleWords,
} from '../../data/reportsModuleData';
import { DateTimeRangePicker } from '../DateTimeRangePicker';
import { PillSelect } from '../PillSelect';
import { CoopModal, PRIMARY_BUTTON, SECONDARY_BUTTON, TEXT_INPUT } from '../coop/CoopUi';
import { Recipient, RecipientPicker } from './RecipientPicker';

const LEGEND = 'mb-1.5 text-[13px] font-semibold text-[#17271D]';
const chipClass = (on: boolean) =>
  `px-3.5 h-9 rounded-full text-[13px] border cursor-pointer inline-flex items-center gap-1.5 transition-colors ${
    on
      ? 'bg-[#1F4A34] text-white border-[#1F4A34] font-semibold'
      : 'bg-white text-[#17271D] border-[rgba(31,74,52,0.18)] hover:border-[#1F4A34]'
  }`;

/** Pick what the report answers (new report and schedule). */
const TypePicker: React.FC<{ types: GeneratedReportType[]; value: GeneratedReportType; onChange: (t: GeneratedReportType) => void }> = ({ types, value, onChange }) => (
  <fieldset>
    <legend className={LEGEND}>What should it answer?</legend>
    <div role="radiogroup" aria-label="Type of report" className="space-y-2">
      {types.map((t) => {
        const on = value === t;
        return (
          <button
            key={t}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(t)}
            className={`w-full px-4 py-2.5 rounded-[16px] border text-left cursor-pointer transition-colors ${
              on ? 'bg-[#1F4A34] border-[#1F4A34] text-white' : 'bg-white border-[rgba(31,74,52,0.18)] text-[#17271D] hover:border-[#1F4A34]'
            }`}
          >
            <span className="block text-[14px] font-semibold">{t}</span>
            <span className={`block text-[13px] ${on ? 'text-white/85' : 'text-[#5B665E]'}`}>{REPORT_TYPE_INFO[t].about}</span>
          </button>
        );
      })}
    </div>
  </fieldset>
);

type Period = 'season' | 'month' | 'week' | 'custom';
const PERIODS: { id: Period; label: string }[] = [
  { id: 'week', label: 'Last 7 days' },
  { id: 'month', label: 'This month' },
  { id: 'season', label: 'This season' },
  { id: 'custom', label: 'Other days' },
];

export type NewReport = Pick<GeneratedReport, 'title' | 'type' | 'from' | 'to' | 'sectors' | 'sections'>;

/** Mounted only while open, so it always starts from the defaults. */
export const NewReportModal: React.FC<{
  types: GeneratedReportType[];
  sectorNames: string[];
  onClose: () => void;
  onMake: (r: NewReport) => void;
}> = ({ types, sectorNames, onClose, onMake }) => {
  const [type, setType] = useState(types[0]);
  const [period, setPeriod] = useState<Period>('season');
  const [custom, setCustom] = useState(lastWeek);
  const [isAll, setIsAll] = useState(true);
  const [picked, setPicked] = useState<string[]>([]);
  const [sections, setSections] = useState<ReportSectionConfig>(REPORT_TYPE_INFO[types[0]].sections);
  const [showParts, setShowParts] = useState(false);
  const [name, setName] = useState<string | null>(null);

  const days =
    period === 'week'
      ? lastWeek()
      : period === 'month'
      ? { from: `01${NOW.dateFormatted.slice(2)}`, to: NOW.dateFormatted }
      : period === 'season'
      ? { from: SEASON_START_DATE, to: NOW.dateFormatted }
      : custom;
  const autoName = `${type}, ${PERIODS.find((p) => p.id === period)!.label.toLowerCase()}`;
  const sectors = isAll ? ['All'] : sectorNames.filter((s) => picked.includes(s));
  const missing = [
    !isAll && picked.length === 0 && 'pick a sector',
    parseDMY(days.to).getTime() < parseDMY(days.from).getTime() && 'the last day must come after the first',
    !Object.values(sections).some(Boolean) && 'pick a part',
    name !== null && name.trim() === '' && 'a name',
  ].filter(Boolean) as string[];

  return (
    <CoopModal
      isOpen
      onClose={onClose}
      title="New report"
      subtitle="You can read it before you send it."
      icon={FilePlus2}
      footer={
        <>
          {missing.length > 0 && <span className="mr-auto text-[13px] text-[#5B665E]">Still needed: {missing.join(', ')}</span>}
          <button type="button" onClick={onClose} className={SECONDARY_BUTTON}>
            Cancel
          </button>
          <button
            type="button"
            disabled={missing.length > 0}
            onClick={() => onMake({ title: (name ?? autoName).trim(), type, ...days, sectors, sections })}
            className={PRIMARY_BUTTON}
          >
            Make report
          </button>
        </>
      }
    >
      <TypePicker
        types={types}
        value={type}
        onChange={(t) => {
          setType(t);
          setSections(REPORT_TYPE_INFO[t].sections);
        }}
      />
      <fieldset>
        <legend className={LEGEND}>Which days?</legend>
        <div className="flex flex-wrap gap-2">
          {PERIODS.map((p) => (
            <button key={p.id} type="button" aria-pressed={period === p.id} onClick={() => setPeriod(p.id)} className={chipClass(period === p.id)}>
              {p.label}
            </button>
          ))}
        </div>
        {period === 'custom' ? (
          <div className="pt-3">
            <DateTimeRangePicker
              withTime={false}
              allowSame
              start={custom.from}
              end={custom.to}
              maxDate={NOW.dateFormatted}
              startLabel="First day"
              endLabel="Last day"
              onChange={(from, to) => setCustom({ from, to })}
            />
          </div>
        ) : (
          <p className="mt-1.5 text-[13px] text-[#5B665E]">
            {days.from} to {days.to}
          </p>
        )}
      </fieldset>
      <fieldset>
        <legend className={LEGEND}>Which sectors?</legend>
        <div className="flex flex-wrap gap-2">
          <button type="button" aria-pressed={isAll} onClick={() => setIsAll(true)} className={chipClass(isAll)}>
            All {sectorNames.length} sectors
          </button>
          <button type="button" aria-pressed={!isAll} onClick={() => setIsAll(false)} className={chipClass(!isAll)}>
            Only some
          </button>
        </div>
        {!isAll && (
          <div className="mt-3 p-3 rounded-[16px] bg-[#F4F6EF] flex flex-wrap gap-2">
            {sectorNames.map((s) => {
              const on = picked.includes(s);
              return (
                <button key={s} type="button" aria-pressed={on} onClick={() => setPicked(on ? picked.filter((x) => x !== s) : [...picked, s])} className={chipClass(on)}>
                  {on && <Check className="w-3.5 h-3.5" strokeWidth={2.5} />}
                  {s}
                </button>
              );
            })}
          </div>
        )}
      </fieldset>
      <div>
        <button
          type="button"
          aria-expanded={showParts}
          onClick={() => setShowParts(!showParts)}
          className="inline-flex items-center gap-1.5 h-9 text-[13.5px] font-semibold text-[#1F4A34] hover:underline cursor-pointer"
        >
          Change the name or the parts
          <ChevronDown className={`w-4 h-4 transition-transform ${showParts ? 'rotate-180' : ''}`} />
        </button>
        {showParts && (
          <div className="mt-2 space-y-4">
            <label className="block">
              <span className={`block ${LEGEND}`}>Name</span>
              <input value={name ?? autoName} onChange={(e) => setName(e.target.value)} className={TEXT_INPUT} />
            </label>
            <fieldset>
              <legend className={LEGEND}>Parts of the report</legend>
              <div className="flex flex-wrap gap-2">
                {REPORT_PARTS.map((p) => (
                  <button key={p.id} type="button" aria-pressed={sections[p.id]} onClick={() => setSections((s) => ({ ...s, [p.id]: !s[p.id] }))} className={chipClass(sections[p.id])}>
                    {sections[p.id] && <Check className="w-3.5 h-3.5" strokeWidth={2.5} />}
                    {p.label}
                  </button>
                ))}
              </div>
            </fieldset>
          </div>
        )}
      </div>
    </CoopModal>
  );
};

export const SendReportModal: React.FC<{ report: GeneratedReport; onClose: () => void; onSend: (to: Recipient[]) => void }> = ({ report, onClose, onSend }) => {
  const [to, setTo] = useState<Recipient[]>([]);
  // Drawn after the report page, so it opens on top of it
  return createPortal(
    <div data-report-send>
      <CoopModal
        isOpen
        onClose={onClose}
        title="Send this report"
        subtitle={report.title}
        icon={Send}
        footer={
          <>
            {to.length === 0 && <span className="mr-auto text-[13px] text-[#5B665E]">Pick at least one person.</span>}
            <button type="button" onClick={onClose} className={SECONDARY_BUTTON}>
              Cancel
            </button>
            <button type="button" disabled={to.length === 0} onClick={() => onSend(to)} className={PRIMARY_BUTTON}>
              {to.length > 1 ? `Send to ${to.length} people` : 'Send'}
            </button>
          </>
        }
      >
        <RecipientPicker value={to} onChange={setTo} />
        <p className="text-[13px] text-[#5B665E]">Simulated: no real email is sent.</p>
      </CoopModal>
    </div>,
    document.body
  );
};

const TIMES = ['06:00', '07:00', '08:00', '12:00', '17:00'];
const MONTH_DAYS = [1, 5, 10, 15, 20, 25, 28];

export const ScheduleModal: React.FC<{
  types: GeneratedReportType[];
  schedule: ScheduledReportItem | null;
  onClose: () => void;
  onSave: (s: ScheduledReportItem) => void;
}> = ({ types, schedule, onClose, onSave }) => {
  const [draft, setDraft] = useState<ScheduledReportItem>(
    schedule ?? { id: `sched-demo-${Date.now()}`, type: types[0], every: 'week', day: 1, time: '07:00', format: 'PDF', recipients: REPORT_CONTACTS.slice(0, 1), enabled: true }
  );
  const set = (patch: Partial<ScheduledReportItem>) => setDraft((d) => ({ ...d, ...patch }));
  const next = nextScheduleDate(draft);

  return (
    <CoopModal
      isOpen
      onClose={onClose}
      title={schedule ? 'Change this automatic report' : 'Send a report by itself'}
      subtitle="It is made and sent on the day you choose."
      icon={CalendarClock}
      footer={
        <>
          {draft.recipients.length === 0 && <span className="mr-auto text-[13px] text-[#5B665E]">Pick at least one person.</span>}
          <button type="button" onClick={onClose} className={SECONDARY_BUTTON}>
            Cancel
          </button>
          <button type="button" disabled={draft.recipients.length === 0} onClick={() => onSave(draft)} className={PRIMARY_BUTTON}>
            Save
          </button>
        </>
      }
    >
      <TypePicker types={types.includes(draft.type) ? types : [draft.type, ...types]} value={draft.type} onChange={(type) => set({ type })} />
      <fieldset>
        <legend className={LEGEND}>When?</legend>
        <div className="flex flex-wrap gap-2 mb-3">
          {(['week', 'month'] as const).map((e) => (
            <button key={e} type="button" aria-pressed={draft.every === e} onClick={() => draft.every !== e && set({ every: e, day: 1 })} className={chipClass(draft.every === e)}>
              Every {e}
            </button>
          ))}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <PillSelect
            label="Day"
            value={String(draft.day)}
            onChange={(v) => set({ day: Number(v) })}
            options={
              draft.every === 'week'
                ? WEEKDAYS.map((d, i) => ({ value: String(i + 1), label: d }))
                : MONTH_DAYS.map((d) => ({ value: String(d), label: `Day ${d}` }))
            }
          />
          <PillSelect label="Time" value={draft.time} onChange={(time) => set({ time })} options={TIMES.map((t) => ({ value: t, label: t }))} />
        </div>
        <p className="mt-2 text-[13px] text-[#5B665E]">
          {scheduleWords(draft)}. Next: {formatDayShort(formatDMY(next))}.
        </p>
      </fieldset>
      <fieldset>
        <legend className={LEGEND}>As which file?</legend>
        <div className="flex flex-wrap gap-2">
          {(['PDF', 'Excel', 'PDF + Excel'] as const).map((f) => (
            <button key={f} type="button" aria-pressed={draft.format === f} onClick={() => set({ format: f })} className={chipClass(draft.format === f)}>
              {f === 'PDF + Excel' ? 'Both' : f}
            </button>
          ))}
        </div>
      </fieldset>
      <RecipientPicker value={draft.recipients} onChange={(recipients) => set({ recipients })} />
    </CoopModal>
  );
};
