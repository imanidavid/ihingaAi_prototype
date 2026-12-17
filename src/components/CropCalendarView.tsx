import React, { useState } from 'react';
import {
  CalendarDays,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  CloudRain,
  Leaf,
  Pencil,
  SprayCan,
  Sprout,
  Sun,
  Users,
  Volume2,
  Wheat,
} from 'lucide-react';
import { CoopGroupRecord, CoopMeeting, EquipmentBooking } from '../types';
import {
  COOP_EQUIPMENT,
  COOPERATIVE_DATA,
  CROP_IMAGES,
  farmlandImg,
  seasonOpenLine,
  CROP_GROWTH_MODEL_LABEL,
  MUSANZE_SEASON_CALENDAR,
  MUSANZE_SEASON_CALENDAR_MONTHS,
  NOW,
  NOW_DATE,
  formatDayShort,
  meetingAudienceLabel,
  parseDMY,
  seasonPhaseStatus,
  slotStart,
  FarmerCropPhase,
} from '../data/musanzeData';
import { DatePicker } from './DatePicker';
import { HeroListenButton, PageHero } from './PageHero';
import { CoopModal, PRIMARY_BUTTON, SECONDARY_BUTTON } from './coop/CoopUi';

interface CropCalendarViewProps {
  cooperativeMeetings?: CoopMeeting[];
  cooperativeBookings?: EquipmentBooking[];
  memberName?: string;
  groupName?: string;
  groupRecords?: CoopGroupRecord[];
  cropPhases: FarmerCropPhase[];
  onSavePlanting: (crop: string, plantedDate: string) => void;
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
  cooperativeMeetings = [],
  cooperativeBookings = [],
  memberName,
  groupName,
  groupRecords = [],
  cropPhases,
  onSavePlanting,
}) => {
  const [showAllEvents, setShowAllEvents] = useState(false);
  const [openStages, setOpenStages] = useState<string | null>(null);
  const [showLaterMonths, setShowLaterMonths] = useState(false);
  const [plantingEdit, setPlantingEdit] = useState<{ crop: string; date: string } | null>(null);

  const cal = MUSANZE_SEASON_CALENDAR;
  const timeline = [
    { label: 'Plant', start: cal.plantingWindow.start, end: cal.plantingWindow.end },
    { label: 'Grow', start: cal.plantingWindow.end, end: cal.harvestWindow.start },
    { label: 'Harvest', start: cal.harvestWindow.start, end: cal.harvestWindow.end },
  ].map((s) => ({ ...s, status: seasonPhaseStatus(s.start, s.end) }));

  const upcomingBookings = cooperativeBookings
    .filter((b) => parseDMY(b.date, b.slot.split('–')[1]).getTime() > NOW_DATE.getTime())
    .sort((a, b) => parseDMY(a.date, slotStart(a.slot)).getTime() - parseDMY(b.date, slotStart(b.slot)).getTime());

  const events = [
    ...cooperativeMeetings.map((m) => ({
      id: m.id,
      at: parseDMY(m.date, m.time).getTime(),
      date: m.date,
      title: m.title,
      time: `${m.time} · ${m.place}`,
      icon: Users,
      personal: false,
    })),
    ...upcomingBookings.map((b) => ({
      id: b.id,
      at: parseDMY(b.date, slotStart(b.slot)).getTime(),
      date: b.date,
      title: `${COOP_EQUIPMENT.find((e) => e.id === b.equipmentId)?.name} booked`,
      time: b.slot,
      icon: SprayCan,
      personal: b.bookedFor.type === 'member',
    })),
  ].sort((a, b) => a.at - b.at);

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
        <div>
          <HeroListenButton text={listenText} icon={Volume2} />
        </div>
      </PageHero>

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

      {/* Cooperative events */}
      <section className="space-y-4">
        <div>
          <h2 className="text-[20px] font-semibold text-[#17271D]">Cooperative dates</h2>
          <p className="text-[15px] text-[#5B665E]">
            {memberName && groupName ? `${COOPERATIVE_DATA.cooperativeName} · ${groupName}` : 'Meetings and shared tools.'}
          </p>
        </div>
        {!memberName ? (
          <div className="p-6 bg-[#FBFCF8] rounded-[16px] border border-[rgba(31,74,52,0.08)] text-center text-[15px] text-[#5B665E]">
            You are not in a cooperative group yet.
          </div>
        ) : events.length === 0 ? (
          <div className="p-6 bg-[#FBFCF8] rounded-[16px] border border-[rgba(31,74,52,0.08)] text-center text-[15px] text-[#5B665E]">
            No cooperative dates coming up.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(showAllEvents ? events : events.slice(0, 2)).map((e) => {
              const Icon = e.icon;
              return (
                <div
                  key={e.id}
                  className={`p-4 rounded-[16px] border flex items-center gap-4 shadow-[0_2px_12px_rgba(31,74,52,0.05)] ${
                    e.personal ? 'bg-[#E4ECDB]/70 border-[rgba(31,74,52,0.20)]' : 'bg-[#FBFCF8] border-[rgba(31,74,52,0.10)]'
                  }`}
                >
                  <div className="w-16 flex-shrink-0 rounded-[12px] bg-[#1F4A34] text-white text-center py-2">
                    <span className="block text-[13px] text-white/85">{formatDayShort(e.date).slice(0, 3)}</span>
                    <span className="block text-[17px] font-bold tabular-nums">{e.date.slice(0, 5)}</span>
                  </div>
                  <div className="min-w-0">
                    <span className="flex items-center gap-1.5 text-[16px] font-semibold text-[#17271D]">
                      <Icon className="w-4 h-4 text-[#1F4A34] flex-shrink-0" strokeWidth={1.5} />
                      {e.title}
                    </span>
                    <span className="flex items-center gap-1 text-[14px] text-[#5B665E] mt-0.5">
                      <Clock className="w-4 h-4" strokeWidth={1.5} />
                      {e.time}
                    </span>
                    {e.personal && <span className="inline-block mt-1 text-[14px] font-bold text-[#1F4A34]">Booked for you</span>}
                  </div>
                </div>
              );
            })}
          </div>
        )}
        {memberName && events.length > 2 && (
          <button
            type="button"
            onClick={() => setShowAllEvents((v) => !v)}
            className="text-[15px] font-semibold text-[#1F4A34] hover:underline cursor-pointer"
          >
            {showAllEvents ? 'Show fewer' : `See all ${events.length} dates`}
          </button>
        )}
      </section>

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
