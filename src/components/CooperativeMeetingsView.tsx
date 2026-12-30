import React, { useMemo, useState } from 'react';
import { CalendarDays, CalendarPlus, CalendarX, ChevronLeft, ChevronRight, Clock, MapPin, SprayCan, Sprout, Users } from 'lucide-react';
import { CoopGroupRecord, CoopMeeting, CoopMember, CropWindow, EquipmentBooking } from '../types';
import {
  COOP_CROP_WINDOWS,
  COOP_EQUIPMENT,
  MONTH_NAMES,
  NOW_DATE,
  bookedForLabel,
  daysBeforeNow,
  formatDMY,
  formatDayShort,
  formatDaysAhead,
  heroImg,
  meetingAudienceLabel,
  meetingInviteeCount,
  parseDMY,
  slotStart,
  sortMeetings,
} from '../data/musanzeData';
import { PageHero } from './PageHero';
import { CARD_CLASS, ConfirmModal, EmptyState, PRIMARY_BUTTON, SECONDARY_BUTTON } from './coop/CoopUi';

type Kind = 'meeting' | 'crop' | 'booking';

const KIND: Record<Kind, { label: string; icon: typeof Users; style: string }> = {
  meeting: { label: 'Meeting', icon: Users, style: 'bg-[#1F4A34] text-white' },
  crop: { label: 'Crop date', icon: Sprout, style: 'bg-white text-[#1F4A34] border border-[#1F4A34]/40' },
  booking: { label: 'Sprayer booked', icon: SprayCan, style: 'bg-[#E4ECDB] text-[#1F4A34]' },
};
const KINDS: Kind[] = ['meeting', 'crop', 'booking'];
const WEEKDAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const WEEKS_SHOWN = 5;

interface DayPlan {
  date: string;
  meetings: CoopMeeting[];
  crops: CropWindow[];
  bookings: EquipmentBooking[];
}

interface CooperativeMeetingsViewProps {
  meetings: CoopMeeting[];
  bookings: EquipmentBooking[];
  members: CoopMember[];
  groupRecords: CoopGroupRecord[];
  onScheduleMeeting: () => void;
  onCancelMeeting: (meetingId: string) => void;
}

const KindIcon: React.FC<{ kind: Kind; small?: boolean }> = ({ kind, small }) => {
  const KIcon = KIND[kind].icon;
  return (
    <span aria-hidden="true" className={`rounded-full flex items-center justify-center flex-shrink-0 ${small ? 'w-5 h-5' : 'w-8 h-8'} ${KIND[kind].style}`}>
      <KIcon className={small ? 'w-3 h-3' : 'w-4 h-4'} strokeWidth={1.75} />
    </span>
  );
};

const kindsOf = (d: DayPlan): Kind[] => KINDS.filter((k) => (k === 'meeting' ? d.meetings : k === 'crop' ? d.crops : d.bookings).length > 0);

/** Monday of this week, moved by a number of weeks. */
const mondayOf = (weeksAhead: number) =>
  new Date(NOW_DATE.getFullYear(), NOW_DATE.getMonth(), NOW_DATE.getDate() - ((NOW_DATE.getDay() + 6) % 7) + weeksAhead * 7);

const weekIndex = (dmy: string) => Math.floor((parseDMY(dmy).getTime() - mondayOf(0).getTime()) / (7 * 86400000) + 0.01);
const weekTitle = (i: number) => (i === 0 ? 'This week' : i === 1 ? 'Next week' : `Week of ${formatDayShort(formatDMY(mondayOf(i)))}`);

/**
 * Meetings: one list of what is coming (meetings, crop dates, sprayers), day by day. The calendar beside it
 * shows which days have something; a tap on a day shows only that day in the list.
 */
export const CooperativeMeetingsView: React.FC<CooperativeMeetingsViewProps> = ({
  meetings,
  bookings,
  members,
  groupRecords,
  onScheduleMeeting,
  onCancelMeeting,
}) => {
  const [firstWeek, setFirstWeek] = useState(0);
  const [selectedDay, setSelectedDay] = useState<string | null>(null);
  const [cancelling, setCancelling] = useState<CoopMeeting | null>(null);

  /** Days to come with something on the shared calendar, in order. */
  const days = useMemo(() => {
    const map = new Map<string, DayPlan>();
    const day = (date: string) => {
      if (!map.has(date)) map.set(date, { date, meetings: [], crops: [], bookings: [] });
      return map.get(date)!;
    };
    sortMeetings(meetings)
      .filter((m) => parseDMY(m.date, m.time).getTime() >= NOW_DATE.getTime())
      .forEach((m) => day(m.date).meetings.push(m));
    COOP_CROP_WINDOWS.filter((w) => daysBeforeNow(w.date) <= 0).forEach((w) => day(w.date).crops.push(w));
    [...bookings]
      .filter((b) => parseDMY(b.date, b.slot.split('–')[1]).getTime() > NOW_DATE.getTime())
      .sort((a, b) => slotStart(a.slot).localeCompare(slotStart(b.slot)) || a.equipmentId.localeCompare(b.equipmentId))
      .forEach((b) => day(b.date).bookings.push(b));
    return [...map.values()].sort((a, b) => parseDMY(a.date).getTime() - parseDMY(b.date).getTime());
  }, [meetings, bookings]);

  const byDate = new Map(days.map((d) => [d.date, d]));
  const next = days.find((d) => d.meetings.length > 0)?.meetings[0];
  // A cancelled meeting can empty the chosen day; then show everything again
  const chosen = selectedDay && byDate.has(selectedDay) ? selectedDay : null;
  const shown = chosen ? days.filter((d) => d.date === chosen) : days;
  const weeks = [...new Set(shown.map((d) => weekIndex(d.date)))];

  const cells = Array.from({ length: WEEKS_SHOWN * 7 }, (_, i) => {
    const monday = mondayOf(firstWeek);
    return new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
  });
  const lastCell = cells[cells.length - 1];
  const span =
    cells[0].getMonth() === lastCell.getMonth()
      ? `${MONTH_NAMES[lastCell.getMonth()]} ${lastCell.getFullYear()}`
      : `${MONTH_NAMES[cells[0].getMonth()]} to ${MONTH_NAMES[lastCell.getMonth()]} ${lastCell.getFullYear()}`;

  return (
    <div className="space-y-6">
      <PageHero
        badge="Meetings"
        badgeIcon={CalendarDays}
        title={next ? `Your next meeting is ${formatDaysAhead(next.date)}: ${next.title}.` : 'No meeting is planned.'}
        subtitle="Here you plan meetings and see your cooperative's shared dates: crop dates and sprayer bookings."
        image={heroImg}
        imageAlt="Terraced fields in Musanze"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className={`${CARD_CLASS} p-5 md:p-6 lg:col-span-7`} aria-labelledby="coop-coming">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 id="coop-coming" className="text-[19px] font-semibold text-[#17271D]" aria-live="polite">
              {chosen ? `On ${formatDayShort(chosen)}` : 'What is coming up'}
            </h2>
            <div className="flex flex-wrap gap-2">
              {chosen && (
                <button type="button" onClick={() => setSelectedDay(null)} className={SECONDARY_BUTTON}>
                  Show all days
                </button>
              )}
              <button type="button" onClick={onScheduleMeeting} className={PRIMARY_BUTTON}>
                <CalendarPlus className="w-4 h-4" strokeWidth={1.75} />
                Plan a meeting
              </button>
            </div>
          </div>

          {shown.length === 0 && <EmptyState icon={CalendarDays} text="Nothing is planned yet." />}

          {weeks.map((week) => (
            <div key={week} className="mt-5">
              {!chosen && <h3 className="pb-2 text-[14px] font-semibold text-[#5B665E]">{weekTitle(week)}</h3>}
              <ul className="divide-y divide-[rgba(31,74,52,0.08)] border-t border-[rgba(31,74,52,0.08)]">
                {shown
                  .filter((d) => weekIndex(d.date) === week)
                  .map((d) => (
                    <li key={d.date} className="py-4 flex items-start gap-4">
                      <span className="w-14 flex-shrink-0 rounded-[12px] bg-[#E4ECDB] text-center py-1.5 text-[#17271D]">
                        <span className="block text-[13px]">{formatDayShort(d.date).slice(0, 3)}</span>
                        <span className="block text-[16px] font-semibold tabular-nums leading-tight">{d.date.slice(0, 5)}</span>
                      </span>
                      <div className="min-w-0 flex-1 space-y-4">
                        {d.meetings.map((m) => (
                          <article key={m.id} className="flex items-start gap-3" aria-label={m.title}>
                            <KindIcon kind="meeting" />
                            <div className="min-w-0 flex-1">
                              <h4 className="text-[16px] font-semibold text-[#17271D] leading-snug">{m.title}</h4>
                              <p className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-[14px] text-[#17271D]">
                                <span className="flex items-center gap-1.5">
                                  <Clock className="w-4 h-4 text-[#1F4A34] flex-shrink-0" strokeWidth={1.5} />
                                  {m.time}
                                </span>
                                <span className="flex items-center gap-1.5">
                                  <MapPin className="w-4 h-4 text-[#1F4A34] flex-shrink-0" strokeWidth={1.5} />
                                  {m.place}
                                </span>
                              </p>
                              <p className="mt-1 text-[14px] text-[#5B665E]">
                                {meetingAudienceLabel(m, groupRecords)} ({meetingInviteeCount(m, members)}){m.smsInvite && ', invited by SMS'}
                              </p>
                            </div>
                            <button type="button" onClick={() => setCancelling(m)} aria-label={`Cancel ${m.title}`} className={SECONDARY_BUTTON}>
                              Cancel
                            </button>
                          </article>
                        ))}
                        {d.crops.map((w) => (
                          <div key={w.id} className="flex items-start gap-3">
                            <KindIcon kind="crop" />
                            <div className="min-w-0">
                              <h4 className="text-[15px] font-semibold text-[#17271D] leading-snug">
                                {w.title}
                                {w.time && `, ${w.time}`}
                              </h4>
                              <p className="text-[14px] text-[#5B665E]">{w.note}</p>
                            </div>
                          </div>
                        ))}
                        {d.bookings.length > 0 && (
                          <div className="flex items-start gap-3">
                            <KindIcon kind="booking" />
                            <div className="min-w-0">
                              <h4 className="text-[15px] font-semibold text-[#17271D] leading-snug">
                                {d.bookings.length === 1 ? '1 sprayer booking' : `${d.bookings.length} sprayer bookings`}
                              </h4>
                              <ul className="text-[14px] text-[#5B665E] tabular-nums">
                                {d.bookings.map((b) => (
                                  <li key={b.id}>
                                    {b.slot} · {COOP_EQUIPMENT.find((e) => e.id === b.equipmentId)?.name} · {bookedForLabel(b, members, groupRecords)}
                                  </li>
                                ))}
                              </ul>
                            </div>
                          </div>
                        )}
                      </div>
                    </li>
                  ))}
              </ul>
            </div>
          ))}
        </section>

        <section className={`${CARD_CLASS} p-5 md:p-6 lg:col-span-5`} aria-labelledby="coop-calendar">
          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 id="coop-calendar" className="text-[19px] font-semibold text-[#17271D]">Calendar</h2>
              <p className="text-[13.5px] text-[#5B665E]">{span}. Tap a day to see its plans.</p>
            </div>
            <div className="flex gap-1">
              <button
                type="button"
                disabled={firstWeek === 0}
                onClick={() => setFirstWeek(firstWeek - WEEKS_SHOWN)}
                aria-label={`Earlier ${WEEKS_SHOWN} weeks`}
                className="w-10 h-10 rounded-full flex items-center justify-center text-[#1F4A34] hover:bg-[#E4ECDB] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5" strokeWidth={1.5} />
              </button>
              <button
                type="button"
                onClick={() => setFirstWeek(firstWeek + WEEKS_SHOWN)}
                aria-label={`Next ${WEEKS_SHOWN} weeks`}
                className="w-10 h-10 rounded-full flex items-center justify-center text-[#1F4A34] hover:bg-[#E4ECDB] cursor-pointer"
              >
                <ChevronRight className="w-5 h-5" strokeWidth={1.5} />
              </button>
            </div>
          </div>

          <div className="mt-4 grid grid-cols-7 gap-1">
            {WEEKDAYS.map((w) => (
              <span key={w} className="py-1 text-center text-[13px] font-medium text-[#5B665E]">
                {w}
              </span>
            ))}
            {cells.map((c) => {
              const dmy = formatDMY(c);
              const plan = byDate.get(dmy);
              const kinds = plan ? kindsOf(plan) : [];
              const isToday = daysBeforeNow(dmy) === 0;
              const isChosen = dmy === chosen;
              const number = (
                <span
                  className={`h-6 min-w-6 px-1 rounded-full flex items-center justify-center text-[13.5px] tabular-nums ${
                    isToday ? 'bg-[#1F4A34] text-white font-semibold' : plan ? 'font-semibold text-[#17271D]' : 'text-[#5B665E]'
                  }`}
                >
                  {c.getDate()}
                </span>
              );
              return plan ? (
                <button
                  key={dmy}
                  type="button"
                  aria-pressed={isChosen}
                  aria-label={`${formatDayShort(dmy)}: ${kinds.map((k) => KIND[k].label.toLowerCase()).join(', ')}`}
                  onClick={() => setSelectedDay(isChosen ? null : dmy)}
                  className={`min-h-[58px] py-1 rounded-[12px] border flex flex-col items-center gap-1 cursor-pointer transition-colors ${
                    isChosen ? 'border-[#1F4A34] ring-1 ring-[#1F4A34] bg-white' : 'border-[rgba(31,74,52,0.22)] bg-white hover:border-[#1F4A34]'
                  }`}
                >
                  {number}
                  <span className="flex justify-center -space-x-1">
                    {kinds.map((k) => (
                      <KindIcon key={k} kind={k} small />
                    ))}
                  </span>
                </button>
              ) : (
                <div key={dmy} className="min-h-[58px] py-1 flex flex-col items-center">
                  {number}
                </div>
              );
            })}
          </div>

          <ul className="mt-4 pt-4 border-t border-[rgba(31,74,52,0.08)] flex flex-wrap gap-x-5 gap-y-2 text-[13.5px] text-[#17271D]">
            {KINDS.map((k) => (
              <li key={k} className="flex items-center gap-2">
                <KindIcon kind={k} small />
                {KIND[k].label}
              </li>
            ))}
          </ul>
        </section>
      </div>

      <ConfirmModal
        isOpen={!!cancelling}
        title="Cancel this meeting?"
        icon={CalendarX}
        body={
          cancelling
            ? `${cancelling.title}, ${formatDayShort(cancelling.date)} ${cancelling.time}. It leaves your members' season plan${
                cancelling.smsInvite ? `, and the ${meetingInviteeCount(cancelling, members)} invited members get an SMS` : ''
              }.`
            : ''
        }
        confirmLabel="Cancel meeting"
        dismissLabel="Keep meeting"
        onClose={() => setCancelling(null)}
        onConfirm={() => {
          if (cancelling) onCancelMeeting(cancelling.id);
          setCancelling(null);
        }}
      />
    </div>
  );
};
