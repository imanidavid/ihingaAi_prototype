import React, { useState } from 'react';
import { BookOpen, CalendarX, CloudRain, GraduationCap, Plus, SprayCan, Users } from 'lucide-react';
import { CoopGroupRecord, CoopMember, EquipmentBooking, TrainingMaterial, TrainingShare } from '../types';
import {
  BOOKING_SLOTS,
  COOP_EQUIPMENT,
  NOW_DATE,
  bookedForLabel,
  findBookingConflict,
  firstFreeDrySlot,
  formatDMY,
  formatDayShort,
  isSlotInPast,
  isSlotInRain,
  officerHeroImg,
  parseDMY,
} from '../data/musanzeData';
import { PageHero } from './PageHero';
import { CARD_CLASS, ConfirmModal, EmptyState, SECONDARY_BUTTON } from './coop/CoopUi';
import { BookEquipmentModal } from './coop/BookEquipmentModal';
import { LessonModal, MaterialThumb } from './TrainingUi';

const DAYS_SHOWN = 7;
const DAYS = Array.from({ length: DAYS_SHOWN }, (_, i) =>
  formatDMY(new Date(NOW_DATE.getFullYear(), NOW_DATE.getMonth(), NOW_DATE.getDate() + i))
);

const joinNames = (names: string[]) =>
  names.length < 2 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;

interface CooperativeTrainingViewProps {
  bookings: EquipmentBooking[];
  members: CoopMember[];
  groupRecords: CoopGroupRecord[];
  onBook: (booking: EquipmentBooking) => void;
  onCancelBooking: (bookingId: string) => void;
  /** Lessons the agricultural officer wrote, and which groups each was sent to. */
  materials: TrainingMaterial[];
  shares: TrainingShare[];
}

/**
 * Sprayers & training: which sprayer is free (one day at a time; a tap on a free time books it),
 * then the officer's lessons, so the leader can read one before teaching it.
 */
export const CooperativeTrainingView: React.FC<CooperativeTrainingViewProps> = ({
  bookings,
  members,
  groupRecords,
  onBook,
  onCancelBooking,
  materials,
  shares,
}) => {
  const nextFree = firstFreeDrySlot(bookings, DAYS);
  const [day, setDay] = useState(nextFree?.date ?? DAYS[0]);
  const [booking, setBooking] = useState<{ equipmentId: string; date: string; slot: string } | null>(null);
  const [cancelling, setCancelling] = useState<EquipmentBooking | null>(null);
  const [reading, setReading] = useState<TrainingMaterial | null>(null);

  const freeOn = (date: string) =>
    BOOKING_SLOTS.filter((s) => !isSlotInPast(date, s)).reduce(
      (sum, s) => sum + COOP_EQUIPMENT.filter((e) => !findBookingConflict(bookings, e.id, date, s)).length,
      0
    );

  /** Groups that received a lesson, and the day it was last sent. */
  const reachOf = (id: string) => {
    const sent = shares
      .filter((s) => s.materialId === id)
      .sort((a, b) => parseDMY(b.sharedOn).getTime() - parseDMY(a.sharedOn).getTime());
    return {
      groups: groupRecords.filter((g) => sent.some((s) => s.audience === 'all' || s.audience.includes(g.id))),
      lastSent: sent[0]?.sharedOn,
    };
  };
  const reachText = (id: string) => {
    const { groups, lastSent } = reachOf(id);
    if (groups.length === 0) return 'Not sent to your members yet';
    const who = groups.length === groupRecords.length ? 'all your groups' : joinNames(groups.map((g) => g.name));
    return `Sent to ${who} on ${formatDayShort(lastSent!)}`;
  };
  // The ones members already have come first: they are the ones they will ask her about
  const lessons = [...materials].sort((a, b) => Number(reachOf(b.id).groups.length > 0) - Number(reachOf(a.id).groups.length > 0));

  return (
    <div className="space-y-6">
      <PageHero
        badge="Sprayers & training"
        badgeIcon={GraduationCap}
        title={
          nextFree
            ? `${joinNames(nextFree.free.map((e) => e.name))} ${nextFree.free.length === 1 ? 'is' : 'are'} free on ${formatDayShort(nextFree.date)} at ${nextFree.slot.split('–')[0]}, after the rain.`
            : `All sprayers are booked for the next ${DAYS_SHOWN} days.`
        }
        subtitle="Here you book the cooperative's sprayers, and read your officer's lessons before you teach them."
        image={officerHeroImg}
        imageAlt="Musanze farms from above"
      />

      <section className={`${CARD_CLASS} p-5 md:p-6`} aria-labelledby="coop-sprayers">
        <h2 id="coop-sprayers" className="text-[19px] font-semibold text-[#17271D]">Book a sprayer</h2>
        <p className="mt-1 text-[14px] text-[#5B665E]">Choose a day, then tap a free time.</p>

        <div role="group" aria-label="Day" className="mt-4 grid grid-cols-4 lg:grid-cols-7 gap-2">
          {DAYS.map((d) => {
            const free = freeOn(d);
            const on = d === day;
            return (
              <button
                key={d}
                type="button"
                aria-pressed={on}
                onClick={() => setDay(d)}
                className={`px-3 py-2 rounded-[12px] border text-center cursor-pointer transition-colors ${
                  on ? 'bg-[#1F4A34] text-white border-[#1F4A34]' : 'bg-white text-[#17271D] border-[rgba(31,74,52,0.18)] hover:border-[#1F4A34]'
                }`}
              >
                <span className="block text-[14.5px] font-semibold tabular-nums">{d === DAYS[0] ? 'Today' : formatDayShort(d)}</span>
                <span className={`block text-[13px] tabular-nums ${on ? 'text-white/90' : 'text-[#5B665E]'}`}>
                  {free === 0 ? 'None free' : `${free} free`}
                </span>
              </button>
            );
          })}
        </div>

        <table className="mt-5 w-full table-fixed border-separate border-spacing-2 -mx-2" style={{ width: 'calc(100% + 16px)' }}>
          <caption className="sr-only">Sprayers on {formatDayShort(day)}</caption>
          <thead>
            <tr>
              <th scope="col" className="w-[24%] pb-1 text-left text-[14px] font-medium text-[#5B665E]">Time</th>
              {COOP_EQUIPMENT.map((e) => (
                <th key={e.id} scope="col" className="pb-1 text-left text-[15px] font-semibold text-[#17271D]">
                  <span className="inline-flex items-center gap-2">
                    <SprayCan className="w-4 h-4 text-[#1F4A34]" strokeWidth={1.5} />
                    {e.name}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {BOOKING_SLOTS.map((slot) => {
              const past = isSlotInPast(day, slot);
              return (
                <tr key={slot}>
                  <th scope="row" className="text-left align-middle font-normal">
                    <span className="block text-[15px] font-semibold text-[#17271D] tabular-nums">{slot}</span>
                    {!past && isSlotInRain(day, slot) && (
                      <span className="flex items-center gap-1.5 text-[13px] text-[#5B665E]">
                        <CloudRain className="w-4 h-4 flex-shrink-0" strokeWidth={1.5} />
                        Rain washes the spray off
                      </span>
                    )}
                  </th>
                  {COOP_EQUIPMENT.map((e) => {
                    const taken = findBookingConflict(bookings, e.id, day, slot);
                    if (taken) {
                      const who = bookedForLabel(taken, members, groupRecords);
                      return (
                        <td key={e.id} className="h-14 px-4 rounded-[12px] bg-[#E4ECDB] text-[14.5px] text-[#17271D]">
                          <span className="flex items-center justify-between gap-2">
                            <span className="min-w-0 leading-snug">
                              <span className="sr-only">Booked for </span>
                              {who}
                            </span>
                            {!past && (
                              <button
                                type="button"
                                onClick={() => setCancelling(taken)}
                                aria-label={`Cancel ${e.name} for ${who}, ${slot}`}
                                className="flex-shrink-0 py-1 text-[13.5px] font-semibold text-[#1F4A34] underline underline-offset-2 cursor-pointer"
                              >
                                Cancel
                              </button>
                            )}
                          </span>
                        </td>
                      );
                    }
                    return (
                      <td key={e.id} className="h-14 p-0">
                        {past ? (
                          <span className="px-4 text-[14px] text-[#5B665E]">Time has passed</span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setBooking({ equipmentId: e.id, date: day, slot })}
                            aria-label={`Book ${e.name}, ${formatDayShort(day)}, ${slot}`}
                            className="w-full h-14 px-4 rounded-[12px] border border-dashed border-[#1F4A34]/45 bg-white flex items-center gap-2 text-[14.5px] font-semibold text-[#1F4A34] hover:bg-[#F4F6EF] hover:border-[#1F4A34] cursor-pointer transition-colors"
                          >
                            <Plus className="w-4 h-4" strokeWidth={2} />
                            Free
                          </button>
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </section>

      <section aria-labelledby="coop-lessons" className="space-y-4">
        <div>
          <h2 id="coop-lessons" className="text-[19px] font-semibold text-[#17271D]">Lessons to teach your members</h2>
          <p className="mt-1 text-[14px] text-[#5B665E]">Your agricultural officer writes them and sends them to farmers' phones.</p>
        </div>
        {lessons.length === 0 ? (
          <div className={CARD_CLASS}>
            <EmptyState icon={BookOpen} text="No lessons yet. Your agricultural officer adds them." />
          </div>
        ) : (
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
            {lessons.map((m) => (
              <article key={m.id} aria-label={m.title} className={`${CARD_CLASS} p-4 flex items-start gap-4`}>
                <div className="w-40 flex-shrink-0">
                  <MaterialThumb material={m} showFormat />
                </div>
                <div className="min-w-0 flex-1">
                  <h3 className="text-[16px] font-semibold text-[#17271D] leading-snug">{m.title}</h3>
                  <p className="text-[13.5px] text-[#5B665E]">
                    {m.format}, {m.length}, in {m.language}
                  </p>
                  <p className="mt-1.5 text-[14px] text-[#17271D] leading-snug">{m.summary}</p>
                  <p className="mt-1.5 flex items-start gap-1.5 text-[13.5px] text-[#1F4A34]">
                    <Users className="w-4 h-4 mt-0.5 flex-shrink-0" strokeWidth={1.5} />
                    {reachText(m.id)}
                  </p>
                  <button type="button" onClick={() => setReading(m)} aria-label={`Open lesson: ${m.title}`} className={`${SECONDARY_BUTTON} mt-3`}>
                    Open lesson
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <LessonModal material={reading} onClose={() => setReading(null)} />

      <BookEquipmentModal
        isOpen={!!booking}
        onClose={() => setBooking(null)}
        start={booking}
        bookings={bookings}
        members={members}
        groupRecords={groupRecords}
        onBook={(b) => {
          onBook(b);
          // Show the day it was booked for, if she changed it in the window
          if (DAYS.includes(b.date)) setDay(b.date);
          setBooking(null);
        }}
      />

      <ConfirmModal
        isOpen={!!cancelling}
        title="Cancel this booking?"
        icon={CalendarX}
        body={
          cancelling
            ? `${COOP_EQUIPMENT.find((e) => e.id === cancelling.equipmentId)?.name}, ${formatDayShort(cancelling.date)} ${cancelling.slot}, for ${bookedForLabel(cancelling, members, groupRecords)}. The sprayer becomes free for others.`
            : ''
        }
        confirmLabel="Cancel booking"
        dismissLabel="Keep booking"
        onClose={() => setCancelling(null)}
        onConfirm={() => {
          if (cancelling) onCancelBooking(cancelling.id);
          setCancelling(null);
        }}
      />
    </div>
  );
};
