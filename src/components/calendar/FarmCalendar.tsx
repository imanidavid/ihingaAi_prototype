import React, { useState } from 'react';
import { CalendarDays, CalendarPlus, ChevronLeft, ChevronRight, Settings } from 'lucide-react';
import { MONTH_NAMES, MUSANZE_SEASON_CALENDAR, NOW_DATE, PLAN_ALL_CROPS, RISK_LEVEL_COLORS, daysBeforeNow, farmerRiskWord, formatDMY, formatDayShort, parseDMY } from '../../data/musanzeData';
import { CalendarDanger, CalendarItem, CalendarKind, dangerForCrop, dangersOn, highestLevel, isUpcoming, itemForCrop, reminderChannel, reminderNote } from '../../data/farmCalendar';
import { RiskLevel, UserProfileSettings } from '../../types';
import { CARD_CLASS, EmptyState, PRIMARY_BUTTON, SECONDARY_BUTTON } from '../coop/CoopUi';
import { CALENDAR_KIND, CalendarRow, DangerRow, KindIcon } from './CalendarRows';

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const KINDS = Object.keys(CALENDAR_KIND) as CalendarKind[];
const ROWS_SHOWN = 5;
/** The calendar starts at this week, like the cooperative's: late in a month the coming days matter, not the past ones. */
const WEEKS_SHOWN = 5;
const mondayOf = (weeksAhead: number) =>
  new Date(NOW_DATE.getFullYear(), NOW_DATE.getMonth(), NOW_DATE.getDate() - ((NOW_DATE.getDay() + 6) % 7) + weeksAhead * 7);

interface FarmCalendarProps {
  crops: string[];
  items: CalendarItem[];
  dangers: CalendarDanger[];
  /** Ids of the dates with a reminder. */
  reminders: string[];
  settings: UserProfileSettings;
  onToggleReminder: (item: CalendarItem) => void;
  /** `date` is the day the farmer tapped, if any. */
  onAddJob: (date?: string, crop?: string) => void;
  onEditJob: (item: CalendarItem) => void;
  onOpenAlerts: () => void;
  onOpenSettings: () => void;
}

/**
 * One calendar for the farm: what is coming (danger days first) beside the month. Tap a day to see only
 * that day, tap a crop to see only its dates.
 */
export const FarmCalendar: React.FC<FarmCalendarProps> = ({
  crops,
  items,
  dangers,
  reminders,
  settings,
  onToggleReminder,
  onAddJob,
  onEditJob,
  onOpenAlerts,
  onOpenSettings,
}) => {
  const [crop, setCrop] = useState(PLAN_ALL_CROPS);
  const [day, setDay] = useState<string | null>(null);
  const [showAll, setShowAll] = useState(false);
  const [firstWeek, setFirstWeek] = useState(0);

  // A crop taken off the farm in Settings cannot stay chosen
  const chosenCrop = crops.includes(crop) ? crop : PLAN_ALL_CROPS;
  const cropItems = items.filter((i) => itemForCrop(i, chosenCrop));
  const cropDangers = dangers.filter((d) => dangerForCrop(d, chosenCrop));

  const coming = cropItems.filter(isUpcoming);
  const listed = day ? cropItems.filter((i) => i.date === day) : showAll ? coming : coming.slice(0, ROWS_SHOWN);
  const listedDangers = day ? dangersOn(cropDangers, day) : cropDangers;
  const remindersOn = reminderChannel(settings) !== 'off';
  const dayIsPast = !!day && daysBeforeNow(day) > 0;

  const cells = Array.from({ length: WEEKS_SHOWN * 7 }, (_, i) => {
    const monday = mondayOf(firstWeek);
    return new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
  });
  const lastCell = cells[cells.length - 1];
  // Back to the first date (the planting days), on to the end of the season or the last date
  const times = [parseDMY(MUSANZE_SEASON_CALENDAR.harvestWindow.end), ...items.map((i) => parseDMY(i.date))].map((d) => d.getTime());
  const canGoBack = cells[0].getTime() > Math.min(...times);
  const canGoOn = lastCell.getTime() < Math.max(...times);
  const shiftWeeks = (by: number) => {
    setFirstWeek(firstWeek + by * WEEKS_SHOWN);
    setDay(null);
  };
  const monthOf = (d: Date) => MONTH_NAMES[d.getMonth()];
  const span = monthOf(cells[0]) === monthOf(lastCell) ? `${monthOf(lastCell)} ${lastCell.getFullYear()}` : `${monthOf(cells[0])} to ${monthOf(lastCell)} ${lastCell.getFullYear()}`;
  const levelsShown = (['Watch', 'High'] as RiskLevel[]).filter((l) => cropDangers.some((d) => farmerRiskWord(d.level) === farmerRiskWord(l)));

  return (
    <section className="space-y-4" aria-labelledby="farm-calendar">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2 id="farm-calendar" className="text-[20px] font-semibold text-[#17271D]">My calendar</h2>
          <p className="text-[15px] text-[#5B665E]">Your jobs, your crops and the days with danger.</p>
        </div>
        {crops.length > 1 && (
          <div className="flex flex-wrap gap-2" role="group" aria-label="Show dates for">
            {[PLAN_ALL_CROPS, ...crops].map((c) => (
              <button
                key={c}
                type="button"
                aria-pressed={chosenCrop === c}
                onClick={() => setCrop(c)}
                className={`px-4 h-10 rounded-full border text-[14px] font-semibold cursor-pointer transition-colors ${
                  chosenCrop === c ? 'bg-[#1F4A34] border-[#1F4A34] text-white' : 'bg-white border-[rgba(31,74,52,0.22)] text-[#1F4A34] hover:bg-[#E4ECDB]'
                }`}
              >
                {c}
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <div className={`${CARD_CLASS} p-5 md:p-6 lg:col-span-7`}>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-[18px] font-semibold text-[#17271D]" aria-live="polite">
              {day ? `On ${formatDayShort(day)}` : 'What is coming up'}
            </h3>
            <div className="flex flex-wrap gap-2">
              {day && (
                <button type="button" onClick={() => setDay(null)} className={SECONDARY_BUTTON}>
                  Show all days
                </button>
              )}
              {!dayIsPast && (
                <button type="button" onClick={() => onAddJob(day ?? undefined, chosenCrop)} className={PRIMARY_BUTTON}>
                  <CalendarPlus className="w-4 h-4" strokeWidth={1.75} />
                  Add my own job
                </button>
              )}
            </div>
          </div>

          {listedDangers.length > 0 && (
            <ul className="mt-4 space-y-2.5" aria-label="Days with danger">
              {listedDangers.map((d) => (
                <DangerRow key={d.id} danger={d} onOpen={onOpenAlerts} />
              ))}
            </ul>
          )}

          {listed.length === 0 ? (
            listedDangers.length === 0 && <EmptyState icon={CalendarDays} text={day ? 'Nothing is planned on this day.' : 'Nothing is planned yet.'} />
          ) : (
            <ul className="mt-3 divide-y divide-[rgba(31,74,52,0.08)]">
              {listed.map((i) => (
                <CalendarRow
                  key={i.id}
                  item={i}
                  reminded={reminders.includes(i.id)}
                  onToggleReminder={remindersOn ? onToggleReminder : undefined}
                  onEdit={i.kind === 'own' ? onEditJob : undefined}
                />
              ))}
            </ul>
          )}

          {!day && coming.length > ROWS_SHOWN && (
            <button type="button" onClick={() => setShowAll((v) => !v)} className="mt-2 text-[15px] font-semibold text-[#1F4A34] hover:underline cursor-pointer">
              {showAll ? 'Show fewer' : `See all ${coming.length} dates`}
            </button>
          )}

          <div className="mt-4 pt-4 border-t border-[rgba(31,74,52,0.08)] flex flex-wrap items-center gap-x-3 gap-y-2 text-[14px] text-[#5B665E]">
            <span>{reminderNote(settings)}</span>
            <button type="button" onClick={onOpenSettings} className="inline-flex items-center gap-1.5 font-semibold text-[#1F4A34] hover:underline cursor-pointer">
              <Settings className="w-4 h-4" strokeWidth={1.75} />
              {remindersOn ? 'Change' : 'Turn them on in Settings'}
            </button>
          </div>
        </div>

        <div className={`${CARD_CLASS} p-5 md:p-6 lg:col-span-5`}>
          <div className="flex items-center justify-between gap-3">
            <div>
              <h3 className="text-[18px] font-semibold text-[#17271D]" aria-live="polite">{span}</h3>
              <p className="text-[14px] text-[#5B665E]">Tap a day to see it.</p>
            </div>
            <div className="flex gap-1">
              {[
                { by: -1, label: `Earlier ${WEEKS_SHOWN} weeks`, can: canGoBack, icon: ChevronLeft },
                { by: 1, label: `Next ${WEEKS_SHOWN} weeks`, can: canGoOn, icon: ChevronRight },
              ].map(({ by, label, can, icon: Arrow }) => (
                <button
                  key={label}
                  type="button"
                  disabled={!can}
                  onClick={() => shiftWeeks(by)}
                  aria-label={label}
                  className="w-10 h-10 rounded-full flex items-center justify-center text-[#1F4A34] hover:bg-[#E4ECDB] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
                >
                  <Arrow className="w-5 h-5" strokeWidth={1.5} />
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 grid grid-cols-7 gap-1">
            {WEEKDAYS.map((w) => (
              <span key={w} className="py-1 text-center text-[13px] font-medium text-[#5B665E]">{w}</span>
            ))}
            {cells.map((cell, i) => {
              const dmy = formatDMY(cell);
              const dayItems = cropItems.filter((x) => x.date === dmy);
              const past = daysBeforeNow(dmy) > 0;
              const dayDangers = past ? [] : dangersOn(cropDangers, dmy);
              const level = highestLevel(dayDangers);
              const kinds = KINDS.filter((k) => dayItems.some((x) => x.kind === k));
              const isToday = daysBeforeNow(dmy) === 0;
              const colour = level && RISK_LEVEL_COLORS[level];
              // Two dangers of different levels on one day: the tint is split, so neither is hidden
              const other = dayDangers.find((d) => d.level !== level);
              const otherColour = other && RISK_LEVEL_COLORS[other.level];
              return (
                <button
                  key={dmy}
                  type="button"
                  aria-pressed={day === dmy}
                  aria-label={[formatDayShort(dmy), ...dayDangers.map((d) => d.title), ...kinds.map((k) => CALENDAR_KIND[k].label)].filter(Boolean).join(' · ')}
                  onClick={() => setDay(day === dmy ? null : dmy)}
                  className={`min-h-[58px] py-1 rounded-[12px] border flex flex-col items-center gap-1 cursor-pointer transition-colors hover:border-[#1F4A34] ${
                    day === dmy ? 'ring-2 ring-[#1F4A34]' : ''
                  } ${dayItems.length > 0 ? 'bg-white border-[rgba(31,74,52,0.22)]' : 'border-transparent'}`}
                  // The day is tinted in the colour of its danger level
                  style={colour ? { background: `linear-gradient(135deg, ${colour}2E 50%, ${otherColour ?? colour}${otherColour ? '66' : '2E'} 50%)`, borderColor: colour } : undefined}
                >
                  <span
                    className={`h-6 min-w-6 px-1 rounded-full flex items-center justify-center text-[14px] tabular-nums ${
                      isToday ? 'bg-[#1F4A34] text-white font-semibold' : dayItems.length > 0 || level ? 'font-semibold text-[#17271D]' : 'text-[#5B665E]'
                    }`}
                  >
                    {cell.getDate()}
                  </span>
                  {(i === 0 || cell.getDate() === 1) && <span className="-mt-1 text-[12px] font-semibold text-[#1F4A34]">{monthOf(cell).slice(0, 3)}</span>}
                  <span className="flex justify-center -space-x-1.5">
                    {kinds.slice(0, 3).map((k) => <KindIcon key={k} kind={k} small />)}
                  </span>
                </button>
              );
            })}
          </div>

          <ul className="mt-4 pt-4 border-t border-[rgba(31,74,52,0.08)] flex flex-wrap gap-x-5 gap-y-2 text-[14px] text-[#17271D]">
            {levelsShown.map((l) => (
              <li key={l} className="flex items-center gap-2">
                <span aria-hidden="true" className="w-5 h-5 rounded-[6px] border" style={{ backgroundColor: `${RISK_LEVEL_COLORS[l]}2E`, borderColor: RISK_LEVEL_COLORS[l] }} />
                {farmerRiskWord(l)}
              </li>
            ))}
            {KINDS.filter((k) => items.some((i) => i.kind === k)).map((k) => (
              <li key={k} className="flex items-center gap-2">
                <KindIcon kind={k} small />
                {CALENDAR_KIND[k].label}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
};
