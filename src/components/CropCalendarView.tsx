import React, { useState } from 'react';
import {
  CalendarDays,
  Check,
  ChevronDown,
  ChevronUp,
  CloudRain,
  Leaf,
  Pencil,
  Printer,
  Sprout,
  Sun,
  Wheat,
} from 'lucide-react';
import { PastSeason, UserProfileSettings } from '../types';
import {
  CROP_IMAGES,
  farmlandImg,
  seasonOpenLine,
  CROP_GROWTH_MODEL_LABEL,
  MUSANZE_SEASON_CALENDAR,
  MUSANZE_SEASON_CALENDAR_MONTHS,
  NOW,
  PLAN_ALL_CROPS,
  formatDayShort,
  seasonPhaseStatus,
  FarmerCropPhase,
} from '../data/musanzeData';
import { DatePicker } from './DatePicker';
import { HeroListenButton, PageHero } from './PageHero';
import { CalendarDanger, CalendarItem, reminderChannel } from '../data/farmCalendar';
import { CalendarPrint } from './calendar/CalendarPrint';
import { FarmCalendar } from './calendar/FarmCalendar';
import { FarmJobDraft, FarmJobModal } from './calendar/FarmJobModal';
import { SeasonCompare } from './calendar/SeasonCompare';
import { CoopModal, PRIMARY_BUTTON, SECONDARY_BUTTON } from './coop/CoopUi';

interface CropCalendarViewProps {
  cropPhases: FarmerCropPhase[];
  onSavePlanting: (crop: string, plantedDate: string) => void;
  /** Every date and danger day for this farm, and the ids of the dates with a reminder. */
  calendarItems: CalendarItem[];
  dangers: CalendarDanger[];
  reminders: string[];
  settings: UserProfileSettings;
  onToggleReminder: (item: CalendarItem) => void;
  onSaveJob: (job: { id?: string; title: string; crop: string; date: string }, remind: boolean) => void;
  onRemoveJob: (jobId: string) => void;
  /** Last season, as this farmer entered it. */
  pastSeasons: PastSeason[];
  onSavePastSeason: (crop: string, plantedDate: string, harvestDate: string) => void;
  onOpenAlerts: () => void;
  onOpenSettings: () => void;
}

const PLANNING_MONTH = MUSANZE_SEASON_CALENDAR_MONTHS.find((m) => m.isCurrent) ?? MUSANZE_SEASON_CALENDAR_MONTHS[0];
const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
/** "Sep–Oct" from two DD/MM/YYYY dates. */
const monthSpan = (start: string, end: string) => {
  const a = SHORT_MONTHS[Number(start.slice(3, 5)) - 1];
  const b = SHORT_MONTHS[Number(end.slice(3, 5)) - 1];
  return a === b ? a : `${a}–${b}`;
};

function monthPhrase(id: string): string {
  if (id === 'sep') return 'Plant';
  if (id === 'dec' || id === 'jan' || id === 'feb') return 'Harvest';
  return 'Grow';
}

function monthIcon(id: string): React.ComponentType<{ className?: string; strokeWidth?: number }> {
  if (id === 'sep') return Sprout;
  if (id === 'dec' || id === 'jan' || id === 'feb') return Wheat;
  return Leaf;
}

function moistureWord(status: string): 'Wet' | 'Dry' {
  return /dry/i.test(status) ? 'Dry' : 'Wet';
}

export const CropCalendarView: React.FC<CropCalendarViewProps> = ({
  cropPhases,
  onSavePlanting,
  calendarItems,
  dangers,
  reminders,
  settings,
  onToggleReminder,
  onSaveJob,
  onRemoveJob,
  pastSeasons,
  onSavePastSeason,
  onOpenAlerts,
  onOpenSettings,
}) => {
  const [jobDraft, setJobDraft] = useState<FarmJobDraft | null>(null);
  const [isPrinting, setIsPrinting] = useState(false);
  const [openStages, setOpenStages] = useState<string | null>(null);
  const [showLaterMonths, setShowLaterMonths] = useState(false);
  const [plantingEdit, setPlantingEdit] = useState<{ crop: string; date: string } | null>(null);

  const cal = MUSANZE_SEASON_CALENDAR;
  const timeline = [
    { label: 'Plant', start: cal.plantingWindow.start, end: cal.plantingWindow.end },
    { label: 'Grow', start: cal.plantingWindow.end, end: cal.harvestWindow.start },
    { label: 'Harvest', start: cal.harvestWindow.start, end: cal.harvestWindow.end },
  ].map((s) => ({ ...s, status: seasonPhaseStatus(s.start, s.end) }));

  const crops = cropPhases.map((c) => c.crop);

  const months = showLaterMonths ? MUSANZE_SEASON_CALENDAR_MONTHS : MUSANZE_SEASON_CALENDAR_MONTHS.slice(0, 3);

  const headline = seasonOpenLine();
  const listenText = [headline, `${PLANNING_MONTH.actionAdvice}.`, ...cropPhases.filter((c) => c.phase && c.phase.day >= 0).map((c) => `${c.crop}: ${c.phase!.stage}.`)].join(' ');

  return (
    <div className="space-y-8">
      {/* Hero: the page's job and this month's answer, with where we are in the season */}
      <PageHero
        badge="My season plan"
        badgeIcon={CalendarDays}
        title={headline}
        subtitle="What to do on your farm this season, and how your crops are growing."
        image={farmlandImg}
        imageAlt="Farmland at dusk"
      >
        <div className="mt-5 grid grid-cols-1 sm:grid-cols-3 gap-3 max-w-3xl">
          {timeline.map((st, i) => {
            const now = st.status === 'Now';
            const Icon = i === 0 ? Sprout : i === 1 ? Leaf : Wheat;
            return (
              <div
                key={st.label}
                className={`rounded-[14px] p-3.5 flex items-center gap-3 ${now ? 'bg-[#FBFCF8] text-[#17271D]' : 'bg-white/10 border border-white/20 text-white'}`}
              >
                <span className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0 ${now ? 'bg-[#E4ECDB]' : 'bg-white/15'}`}>
                  <Icon className={`w-5 h-5 ${now ? 'text-[#1F4A34]' : 'text-white'}`} strokeWidth={1.5} />
                </span>
                <span className="min-w-0">
                  <span className="block text-[16px] font-semibold leading-tight">
                    {i + 1}. {st.label}
                  </span>
                  <span className={`block text-[13px] ${now ? 'text-[#1F4A34] font-bold' : 'text-white/80'}`}>
                    {now ? 'You are here' : st.status === 'Done' ? 'Done' : monthSpan(st.start, st.end)}
                  </span>
                </span>
              </div>
            );
          })}
        </div>
        <p className="mt-4 inline-flex items-center gap-2 text-[15px] text-white/95">
          {moistureWord(PLANNING_MONTH.moistureStatus) === 'Wet' ? <CloudRain className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
          <span>
            {PLANNING_MONTH.month}: {moistureWord(PLANNING_MONTH.moistureStatus).toLowerCase()}. {PLANNING_MONTH.actionAdvice}.
          </span>
        </p>
        <div className="flex flex-wrap items-center gap-x-3">
          <HeroListenButton text={listenText} />
          <button
            type="button"
            onClick={() => setIsPrinting(true)}
            className="mt-5 inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full border border-white/40 text-white text-[14px] font-semibold hover:bg-white/10 transition-all cursor-pointer"
          >
            <Printer className="w-4 h-4" strokeWidth={1.75} />
            Print my calendar
          </button>
        </div>
      </PageHero>

      <FarmCalendar
        crops={crops}
        items={calendarItems}
        dangers={dangers}
        reminders={reminders}
        settings={settings}
        onToggleReminder={onToggleReminder}
        onAddJob={(date = '', crop = PLAN_ALL_CROPS) => setJobDraft({ title: '', crop, date, remind: true })}
        onEditJob={(i) =>
          setJobDraft({ id: i.id.slice('job:'.length), title: i.title, crop: i.crop ?? PLAN_ALL_CROPS, date: i.date, remind: reminders.includes(i.id) })
        }
        onOpenAlerts={onOpenAlerts}
        onOpenSettings={onOpenSettings}
      />

      {/* My crops: one photo card per crop, its stage and how far to harvest */}
      <section className="space-y-4">
        <div>
          <h2 className="text-[20px] font-semibold text-[#17271D]">My crops</h2>
          <p className="text-[15px] text-[#5B665E]">How each crop is growing, counted from the day you planted.</p>
        </div>
        {cropPhases.length === 0 ? (
          <div className="p-6 bg-[#FBFCF8] rounded-[16px] border border-[rgba(31,74,52,0.08)] text-center text-[15px] text-[#5B665E]">
            Add the crops you grow in Settings to see how they are growing.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {cropPhases.map(({ crop, planting, phase, nextTodo }) => {
              const img = CROP_IMAGES[crop];
              const growing = phase && phase.day >= 0;
              return (
                <div key={crop} className="bg-[#FBFCF8] rounded-[16px] overflow-hidden border border-[rgba(31,74,52,0.10)] shadow-[0_2px_12px_rgba(31,74,52,0.05)] flex flex-col">
                  <div className="relative h-32 bg-[#E4ECDB]">
                    {img && <img src={img} alt={crop} className="w-full h-full object-cover" />}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-transparent" />
                    <span className="absolute bottom-3 left-3 text-[18px] font-semibold text-white">{crop}</span>
                  </div>
                  <div className="p-4 flex flex-col gap-3 flex-1">
                    {!planting ? (
                      <p className="text-[15px] text-[#5B665E]">Add the day you planted to see how it is growing.</p>
                    ) : !phase ? (
                      <p className="text-[15px] text-[#5B665E]">No growth data for this crop yet.</p>
                    ) : !growing ? (
                      <p className="text-[16px] font-semibold text-[#17271D]">Planting in {-phase.day} days</p>
                    ) : (
                      <>
                        <div>
                          <span className="block text-[13px] text-[#5B665E]">Now</span>
                          <span className="block text-[20px] font-semibold text-[#17271D] leading-tight">{phase.stage}</span>
                        </div>
                        {/* How far to harvest (greens only: progress, not risk) */}
                        <div>
                          <div className="h-2.5 rounded-full bg-[#E4ECDB] overflow-hidden">
                            <div className="h-full rounded-full bg-[#3E8E55]" style={{ width: `${phase.progressPct}%` }} />
                          </div>
                          <span className="mt-1.5 flex items-center gap-1.5 text-[14px] text-[#17271D]">
                            <Wheat className="w-4 h-4 text-[#1F4A34]" strokeWidth={1.75} />
                            {phase.isHarvestTime ? 'Harvest time now' : `Harvest from ${formatDayShort(phase.harvestFrom)}`}
                          </span>
                        </div>
                        {phase.nextStage && (
                          <p className="text-[14px] text-[#5B665E]">
                            Next: <span className="font-semibold text-[#17271D]">{phase.nextStage.name}</span> from {formatDayShort(phase.nextStage.date)}
                          </p>
                        )}
                      </>
                    )}
                    {nextTodo && (
                      <p className="text-[14px] rounded-[10px] bg-[#E4ECDB]/60 px-3 py-2 text-[#17271D]">
                        <span className="font-semibold text-[#1F4A34]">From your officer: </span>
                        {nextTodo}
                      </p>
                    )}
                    {phase && openStages === crop && (
                      <ol className="space-y-1.5 text-[14px]">
                        {phase.stages.map((st: { name: string; startDate: string; status: 'done' | 'now' | 'next' }) => (
                          <li key={st.name} className={`flex items-center gap-2 ${st.status === 'next' ? 'text-[#5B665E]' : 'text-[#17271D]'}`}>
                            {st.status === 'done' ? (
                              <Check className="w-4 h-4 text-[#3E8E55]" />
                            ) : (
                              <span className={`w-4 h-4 rounded-full inline-block ${st.status === 'now' ? 'bg-[#1F4A34]' : 'border border-[#5B665E]/40'}`} />
                            )}
                            <span className="font-medium">{st.name}</span>
                            <span className="text-[#5B665E]">{st.status === 'now' ? 'Now' : st.status === 'done' ? 'Done' : formatDayShort(st.startDate)}</span>
                          </li>
                        ))}
                      </ol>
                    )}
                    <div className="mt-auto pt-1 flex flex-wrap items-center gap-2">
                      {phase && (
                        <button
                          type="button"
                          onClick={() => setOpenStages((cur) => (cur === crop ? null : crop))}
                          aria-expanded={openStages === crop}
                          className="inline-flex items-center gap-1 text-[14px] font-semibold text-[#1F4A34] hover:underline cursor-pointer"
                        >
                          {openStages === crop ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                          {openStages === crop ? 'Hide stages' : 'All stages'}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setPlantingEdit({ crop, date: planting?.plantedDate || '' })}
                        className="ml-auto inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white border border-[rgba(31,74,52,0.18)] text-[14px] font-semibold text-[#1F4A34] hover:bg-[#E4ECDB] cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" strokeWidth={1.75} />
                        <span>{planting ? `Planted ${formatDayShort(planting.plantedDate)}` : 'Add planting day'}</span>
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        <span className="sr-only">{CROP_GROWTH_MODEL_LABEL}</span>
      </section>

      <SeasonCompare cropPhases={cropPhases} pastSeasons={pastSeasons} onSave={onSavePastSeason} />

      {/* Coming months */}
      <section className="space-y-4">
        <div>
          <h2 className="text-[20px] font-semibold text-[#17271D]">Coming months</h2>
          <p className="text-[15px] text-[#5B665E]">The main job and the weather each month.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {months.map((m) => {
            const Icon = monthIcon(m.id);
            const wet = moistureWord(m.moistureStatus) === 'Wet';
            return (
              <div
                key={m.id}
                className={`rounded-[16px] p-4 border shadow-[0_2px_12px_rgba(31,74,52,0.05)] ${
                  m.isCurrent ? 'bg-[#E4ECDB]/70 border-[rgba(31,74,52,0.20)]' : 'bg-[#FBFCF8] border-[rgba(31,74,52,0.10)]'
                }`}
              >
                <div className="flex items-center justify-between">
                  <span className="text-[20px] font-semibold text-[#17271D]">{m.month}</span>
                  {m.isCurrent && <span className="text-[13px] font-bold text-[#1F4A34]">This month</span>}
                </div>
                <div className="mt-3 flex items-center gap-3">
                  <span className="w-11 h-11 rounded-full bg-[#FBFCF8] border border-[rgba(31,74,52,0.10)] flex items-center justify-center">
                    <Icon className="w-6 h-6 text-[#1F4A34]" strokeWidth={1.5} />
                  </span>
                  <span>
                    <span className="block text-[17px] font-semibold text-[#17271D]">{monthPhrase(m.id)}</span>
                    <span className={`flex items-center gap-1 text-[14px] ${wet ? 'text-[#1F4A34]' : 'text-[#5B665E]'}`}>
                      {wet ? <CloudRain className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                      {wet ? 'Wet' : 'Dry'}
                    </span>
                  </span>
                </div>
                <p className="text-[15px] text-[#17271D] mt-3 leading-snug">{m.actionAdvice}.</p>
              </div>
            );
          })}
        </div>
        {MUSANZE_SEASON_CALENDAR_MONTHS.length > 3 && (
          <button
            type="button"
            onClick={() => setShowLaterMonths((v) => !v)}
            className="text-[15px] font-semibold text-[#1F4A34] hover:underline cursor-pointer"
          >
            {showLaterMonths ? 'Show fewer months' : 'See later months'}
          </button>
        )}
      </section>

      <FarmJobModal
        draft={jobDraft}
        crops={crops}
        remindersOn={reminderChannel(settings) !== 'off'}
        onSave={(job, remind) => {
          onSaveJob(job, remind);
          setJobDraft(null);
        }}
        onRemove={(id) => {
          onRemoveJob(id);
          setJobDraft(null);
        }}
        onClose={() => setJobDraft(null)}
      />
      {isPrinting && (
        <CalendarPrint
          farmerName={settings.fullName}
          place={[settings.sector, settings.cell].filter(Boolean).join(', ') || settings.district}
          items={calendarItems}
          dangers={dangers}
          cropPhases={cropPhases}
          onClose={() => setIsPrinting(false)}
        />
      )}

      <CoopModal
        isOpen={!!plantingEdit}
        onClose={() => setPlantingEdit(null)}
        title={plantingEdit ? `${plantingEdit.crop} planting date` : ''}
        subtitle="The day you planted."
        icon={CalendarDays}
        footer={<><button type="button" onClick={() => setPlantingEdit(null)} className={SECONDARY_BUTTON}>Cancel</button><button type="button" disabled={!plantingEdit?.date} onClick={() => { if (plantingEdit?.date) onSavePlanting(plantingEdit.crop, plantingEdit.date); setPlantingEdit(null); }} className={PRIMARY_BUTTON}>Save date</button></>}
      >
        {plantingEdit && <DatePicker label="Planted on" value={plantingEdit.date} maxDate={NOW.dateFormatted} onChange={(date) => setPlantingEdit({ ...plantingEdit, date })} />}
      </CoopModal>
    </div>
  );
};
