import React, { useState } from 'react';
import {
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  CloudRain,
  Leaf,
  Pencil,
  SprayCan,
  Sprout,
  Sun,
  Users,
  Wheat,
} from 'lucide-react';
import { CoopGroupRecord, CoopMeeting, EquipmentBooking } from '../types';
import {
  COOP_EQUIPMENT,
  COOPERATIVE_DATA,
  CROP_GROWTH_MODEL_LABEL,
  MUSANZE_SEASON_CALENDAR,
  MUSANZE_SEASON_CALENDAR_MONTHS,
  NOW,
  NOW_DATE,
  formatDayMonthRange,
  formatDayShort,
  meetingAudienceLabel,
  parseDMY,
  seasonPhaseStatus,
  slotStart,
  FarmerCropPhase,
} from '../data/musanzeData';
import { DatePicker } from './DatePicker';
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
const PLANTING_END = MUSANZE_SEASON_CALENDAR.plantingWindow.end;
const PLANTING_END_DAY = PLANTING_END.slice(0, 2);
const PLANTING_END_MONTH_SHORT = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'][Number(PLANTING_END.slice(3, 5)) - 1];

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
  const [showPhases, setShowPhases] = useState(false);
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

  const first = cropPhases.find((c) => c.phase && c.phase.day >= 0);
  const progressLine = first?.phase
    ? `Your ${first.crop.toLowerCase()} is growing well.${
        first.phase.nextStage ? ` Next: ${first.phase.nextStage.name.toLowerCase()} in about a week.` : ''
      }`
    : 'Add your planting dates to see your crop progress.';

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-[24px] font-semibold text-[#17271D]">My crops progress</h1>
        <p className="text-[16px] text-[#5B665E] mt-1">What to do each month</p>
      </div>

      {/* This month: one large card, one action line */}
      <div className="bg-[#FBFCF8] rounded-[16px] p-5 border border-[rgba(31,74,52,0.10)] shadow-[0_2px_12px_rgba(31,74,52,0.05)]">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="w-12 h-12 rounded-full bg-[#E4ECDB] border border-[rgba(31,74,52,0.12)] flex items-center justify-center text-[#1F4A34]">
              <Sprout className="w-6 h-6" strokeWidth={1.5} />
            </span>
            <div>
              <span className="block text-[16px] font-semibold text-[#5B665E]">This month</span>
              <span className="block text-[24px] font-semibold text-[#17271D] leading-tight">{PLANNING_MONTH.month}</span>
            </div>
          </div>
          <span className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[16px] font-semibold ${moistureWord(PLANNING_MONTH.moistureStatus) === 'Wet' ? 'bg-[#E4ECDB] text-[#1F4A34]' : 'bg-[#F4F6EF] text-[#5B665E]'}`}>
            {moistureWord(PLANNING_MONTH.moistureStatus) === 'Wet' ? <CloudRain className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
            {moistureWord(PLANNING_MONTH.moistureStatus)}
          </span>
        </div>
        <h2 className="text-[20px] font-semibold text-[#17271D] mt-4">Planting time.</h2>
        <p className="text-[16px] font-semibold text-[#1F4A34] mt-1">Plant your potatoes by {PLANTING_END_DAY} {PLANTING_END_MONTH_SHORT}. {PLANNING_MONTH.actionAdvice}.</p>
      </div>

      {/* One simple timeline */}
      <div className="bg-[#FBFCF8] rounded-[16px] p-5 border border-[rgba(31,74,52,0.10)] shadow-[0_2px_12px_rgba(31,74,52,0.05)]">
        <div className="grid grid-cols-3 gap-3">
          {timeline.map((s) => (
            <div key={s.label} className={`rounded-xl p-3 border ${s.status === 'Now' ? 'bg-[#E4ECDB] border-[rgba(31,74,52,0.12)]' : 'bg-[#F4F6EF] border-[rgba(31,74,52,0.08)]'}`}>
              <span className="block text-[16px] font-semibold text-[#17271D]">{s.label}</span>
              {s.status === 'Now' && <span className="block text-[16px] font-bold text-[#1F4A34] mt-1">You are here.</span>}
            </div>
          ))}
        </div>
        <span className="sr-only">{formatDayMonthRange(cal.plantingWindow.start, cal.plantingWindow.end)}</span>
      </div>

      {/* Coming months */}
      <div className="space-y-3">
        <h2 className="text-[17px] font-semibold text-[#17271D]">Coming months</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {months.map((m) => {
            const Icon = monthIcon(m.id);
            return (
              <div key={m.id} className="rounded-[16px] p-4 bg-[#FBFCF8] border border-[rgba(31,74,52,0.10)] shadow-[0_2px_12px_rgba(31,74,52,0.05)]">
                <span className="block text-[20px] font-semibold text-[#17271D]">{m.shortMonth}</span>
                <span className="flex items-center gap-2 mt-2 text-[#1F4A34]">
                  <Icon className="w-5 h-5" strokeWidth={1.5} />
                  <span className="text-[16px] font-semibold text-[#17271D]">{monthPhrase(m.id)}</span>
                </span>
                <span className={`flex items-center gap-1.5 mt-2 text-[16px] ${moistureWord(m.moistureStatus) === 'Wet' ? 'text-[#1F4A34]' : 'text-[#5B665E]'}`}>
                  {moistureWord(m.moistureStatus) === 'Wet' ? <CloudRain className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
                  {moistureWord(m.moistureStatus)}
                </span>
                <span className="block text-[16px] text-[#5B665E] mt-2 leading-snug">{m.actionAdvice}</span>
              </div>
            );
          })}
        </div>
        {!showLaterMonths && MUSANZE_SEASON_CALENDAR_MONTHS.length > 3 && (
          <button type="button" onClick={() => setShowLaterMonths(true)} className="text-[16px] font-semibold text-[#1F4A34] hover:underline cursor-pointer">See later months</button>
        )}
      </div>

      {/* Cooperative events */}
      <div className="bg-[#FBFCF8] rounded-[16px] p-5 border border-[rgba(31,74,52,0.10)] shadow-[0_2px_12px_rgba(31,74,52,0.05)]">
        <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[rgba(31,74,52,0.06)] mb-4">
          <div className="flex items-center gap-2">
            <Users className="w-4 h-4 text-[#1F4A34]" strokeWidth={1.5} />
            <h3 className="text-[16px] font-semibold text-[#17271D]">Cooperative events</h3>
          </div>
          {memberName && groupName && <span className="text-[16px] text-[#5B665E]">{COOPERATIVE_DATA.cooperativeName} · {groupName}</span>}
        </div>
        {!memberName ? (
          <p className="text-[16px] text-[#5B665E] py-4 text-center">You are not in a cooperative group yet.</p>
        ) : (showAllEvents ? events : events.slice(0, 2)).length === 0 ? (
          <p className="text-[16px] text-[#5B665E] py-4 text-center">No cooperative events coming up.</p>
        ) : (
          <div className="space-y-2">
            {(showAllEvents ? events : events.slice(0, 2)).map((e) => {
              const Icon = e.icon;
              return (
                <div key={e.id} className="p-3.5 bg-[#F4F6EF]/60 rounded-xl border border-[rgba(31,74,52,0.06)] flex items-start gap-3">
                  <div className="w-12 flex-shrink-0 rounded-xl bg-[#E4ECDB] border border-[rgba(31,74,52,0.10)] text-center py-1.5">
                    <span className="block text-[16px] text-[#1F4A34]">{formatDayShort(e.date).slice(0, 3)}</span>
                    <span className="block text-[16px] font-semibold text-[#17271D] tabular-nums">{e.date.slice(0, 5)}</span>
                  </div>
                  <div className="min-w-0">
                    <span className="flex items-center gap-1.5 text-[16px] font-semibold text-[#17271D]">
                      <Icon className="w-4 h-4 text-[#1F4A34] flex-shrink-0" strokeWidth={1.5} />
                      {e.title}
                    </span>
                    <span className="flex items-center gap-1 text-[16px] text-[#5B665E] mt-0.5">
                      <Clock className="w-3.5 h-3.5" strokeWidth={1.5} />
                      {e.time}
                    </span>
                    {e.personal && <span className="inline-block mt-1.5 text-[16px] font-semibold text-[#1F4A34]">Booked for you</span>}
                  </div>
                </div>
              );
            })}
            {!showAllEvents && events.length > 2 && (
              <button type="button" onClick={() => setShowAllEvents(true)} className="text-[16px] font-semibold text-[#1F4A34] hover:underline cursor-pointer">See all</button>
            )}
          </div>
        )}
      </div>

      {/* Crop progress moved to a tap */}
      <div className="bg-[#FBFCF8] rounded-[16px] p-5 border border-[rgba(31,74,52,0.10)] shadow-[0_2px_12px_rgba(31,74,52,0.05)]">
        <button type="button" onClick={() => setShowPhases((v) => !v)} className="w-full flex items-center justify-between gap-3 text-left cursor-pointer" aria-expanded={showPhases}>
          <span>
            <span className="block text-[16px] font-semibold text-[#17271D]">My crop progress</span>
            <span className="block text-[16px] text-[#1F4A34] mt-0.5">{progressLine}</span>
          </span>
          {showPhases ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {showPhases && (
          <div className="space-y-3 mt-3">
            {cropPhases.length === 0 ? (
              <p className="text-[16px] text-[#5B665E] py-4 text-center">Add the crops you grow in Settings to see your progress.</p>
            ) : (
              cropPhases.map(({ crop, planting, phase, nextTodo }) => (
                <div key={crop} className="p-4 bg-[#F4F6EF]/60 rounded-xl border border-[rgba(31,74,52,0.06)] space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2.5">
                      <span className="text-[16px] font-semibold text-[#17271D]">{crop}</span>
                      {phase && <span className="px-2.5 py-0.5 rounded-full bg-[#E4ECDB] text-[#1F4A34] text-[16px] border border-[rgba(31,74,52,0.12)]">{phase.day >= 0 ? phase.stage : `Planting in ${-phase.day} days`}</span>}
                    </div>
                    <div className="flex items-center gap-2 text-[16px]">
                      {planting && <span className="text-[#5B665E] tabular-nums">Planted {formatDayShort(planting.plantedDate)}</span>}
                      <button type="button" onClick={() => setPlantingEdit({ crop, date: planting?.plantedDate || '' })} className="inline-flex items-center gap-1.5 px-3 h-8 rounded-full bg-white border border-[rgba(31,74,52,0.18)] text-[16px] font-medium text-[#1F4A34] hover:bg-[#E4ECDB] cursor-pointer">
                        <Pencil className="w-3.5 h-3.5" strokeWidth={1.75} />
                        <span>{planting ? 'Change date' : 'Add date'}</span>
                      </button>
                    </div>
                  </div>
                  {!planting ? (
                    <p className="text-[16px] text-[#5B665E]">Add the day you planted to see this crop's progress.</p>
                  ) : !phase ? (
                    <p className="text-[16px] text-[#5B665E]">No progress data for this crop.</p>
                  ) : (
                    <>
                      <ol className="space-y-1 text-[16px]">
                        {phase.stages.map((st: { name: string; startDate: string; status: 'done' | 'now' | 'next' }) => (
                          <li key={st.name} className={`flex items-center gap-2 ${st.status === 'next' ? 'text-[#5B665E]' : 'text-[#17271D]'}`}>
                            {st.status === 'done' ? <Check className="w-3.5 h-3.5 text-[#3E8E55]" /> : <span className="w-3.5 h-3.5 rounded-full border border-[#5B665E]/40 inline-block" />}
                            <span className="font-medium">{st.name}</span>
                            <span className="text-[#5B665E]">{st.status === 'now' ? 'Now' : st.status === 'done' ? 'Done' : `From ${formatDayShort(st.startDate)}`}</span>
                          </li>
                        ))}
                      </ol>
                      {nextTodo && <p className="text-[16px] text-[#5B665E]">Next: <span className="font-medium text-[#17271D]">{nextTodo}</span></p>}
                    </>
                  )}
                </div>
              ))
            )}
            <span className="sr-only">{CROP_GROWTH_MODEL_LABEL}</span>
          </div>
        )}
      </div>

      <button type="button" onClick={() => setShowPhases(true)} className="inline-flex items-center gap-1 text-[16px] font-semibold text-[#1F4A34] hover:underline cursor-pointer">
        <span>See full season</span>
        <ChevronRight className="w-4 h-4" strokeWidth={1.5} />
      </button>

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
