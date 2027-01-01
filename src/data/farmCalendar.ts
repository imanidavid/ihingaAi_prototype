import {
  CalendarReminder,
  CoopMeeting,
  CropPlanting,
  EquipmentBooking,
  FarmJob,
  PastSeason,
  PlanAheadItem,
  RiskLevel,
  SectorRainForecast,
  ThresholdRuleItem,
  UserProfileSettings,
  WarningItem,
} from '../types';
import {
  COOP_EQUIPMENT,
  FARMER_DEMO_ACCOUNT_ID,
  FORECAST_RISK_DAYS,
  MUSANZE_SEASON_CALENDAR,
  NOW_DATE,
  PLAN_ALL_CROPS,
  RISK_LEVEL_ORDER,
  computeCropPhase,
  daysBeforeNow,
  formatDMY,
  formatDayShort,
  isWeatherWarning,
  parseDMY,
  parseStamp,
  rainThresholds,
  riskForRain,
} from './musanzeData';

/**
 * The farmer's season calendar (My season plan): every dated thing for one farm in one list, built from
 * the store. Nothing here is typed in: crops come from the growth model, jobs from the officer and the
 * farmer, meetings and sprayers from the cooperative, danger days from the warnings and the forecast.
 */

// =========================================================================
// WHAT THE FARMER ENTERS (store fields `farmJobs`, `calendarReminders`, `pastSeasons`)
// =========================================================================
/** One-tap jobs in "Add my own job"; the farmer can also write their own words. */
export const FARM_JOB_IDEAS = ['Weed the field', 'Put fertilizer', 'Spray my crop', 'Buy seed', 'Clear the drains', 'Look for pests'];

export const INITIAL_FARM_JOBS: FarmJob[] = [
  { id: 'job-jb-1', accountId: FARMER_DEMO_ACCOUNT_ID, title: 'Weed the field', crop: 'Irish Potato', date: '06/10/2026' },
];

export const INITIAL_CALENDAR_REMINDERS: CalendarReminder[] = [
  { accountId: FARMER_DEMO_ACCOUNT_ID, itemId: 'plan:plan-1' },
  { accountId: FARMER_DEMO_ACCOUNT_ID, itemId: 'harvest:Irish Potato' },
];

/** Season 2025/26 A as Jean-Baptiste entered it (sample farmer, like his planting dates). */
export const INITIAL_PAST_SEASONS: PastSeason[] = [
  { id: 'past-jb-potato', accountId: FARMER_DEMO_ACCOUNT_ID, crop: 'Irish Potato', plantedDate: '12/09/2025', harvestDate: '04/01/2026' },
  { id: 'past-jb-beans', accountId: FARMER_DEMO_ACCOUNT_ID, crop: 'Climbing Beans', plantedDate: '10/09/2025', harvestDate: '18/12/2025' },
  { id: 'past-jb-maize', accountId: FARMER_DEMO_ACCOUNT_ID, crop: 'Maize', plantedDate: '28/09/2025', harvestDate: '20/02/2026' },
];

// =========================================================================
// DATES ON THE CALENDAR
// =========================================================================
export type CalendarKind = 'own' | 'officer' | 'harvest' | 'crop' | 'coop';

export interface CalendarItem {
  id: string;
  kind: CalendarKind;
  /** DD/MM/YYYY */
  date: string;
  /** HH:MM or a slot, when there is one. */
  time?: string;
  /** Missing = the whole farm. */
  crop?: string;
  title: string;
  note?: string;
  /** Jobs can have a reminder; growth stages and cooperative dates cannot (the cooperative sends its own). */
  canRemind: boolean;
}

export interface CalendarSources {
  accountId: string;
  crops: string[];
  plantings: CropPlanting[];
  planItems: PlanAheadItem[];
  farmJobs: FarmJob[];
  meetings: CoopMeeting[];
  bookings: EquipmentBooking[];
}

const cropOrFarm = (crop: string) => (crop === PLAN_ALL_CROPS ? undefined : crop);
const timeOf = (i: Pick<CalendarItem, 'date' | 'time'>) => parseDMY(i.date, i.time?.slice(0, 5)).getTime();

export function buildCalendarItems(s: CalendarSources): CalendarItem[] {
  const items: CalendarItem[] = [];

  s.plantings
    .filter((p) => p.accountId === s.accountId && s.crops.includes(p.crop))
    .forEach((p) => {
      items.push({ id: `planted:${p.crop}`, kind: 'crop', date: p.plantedDate, crop: p.crop, title: 'Planting day', canRemind: false });
      const phase = computeCropPhase(p);
      if (!phase) return;
      // The first stage starts on the planting day itself
      phase.stages.slice(1).forEach((st) =>
        items.push({ id: `stage:${p.crop}:${st.name}`, kind: 'crop', date: st.startDate, crop: p.crop, title: st.name, note: 'Next growth stage', canRemind: false })
      );
      items.push({
        id: `harvest:${p.crop}`,
        kind: 'harvest',
        date: phase.harvestFrom,
        crop: p.crop,
        title: 'Start to harvest',
        note: `Until ${formatDayShort(phase.harvestTo)}`,
        canRemind: true,
      });
    });

  const planting = MUSANZE_SEASON_CALENDAR.plantingWindow;
  items.push({ id: 'season:planting-ends', kind: 'crop', date: planting.end, title: 'Last day to plant', note: 'Planting time ends in Musanze', canRemind: true });

  s.planItems.forEach((p) => {
    if (p.due.kind === 'season') return;
    items.push({
      id: `plan:${p.id}`,
      kind: 'officer',
      date: p.due.date,
      time: p.due.time,
      crop: cropOrFarm(p.crop),
      title: p.title,
      note: p.due.kind === 'after' ? 'Not before this day' : 'Finish by this day',
      canRemind: true,
    });
  });

  s.farmJobs
    .filter((j) => j.accountId === s.accountId)
    .forEach((j) => items.push({ id: `job:${j.id}`, kind: 'own', date: j.date, crop: cropOrFarm(j.crop), title: j.title, canRemind: true }));

  s.meetings.forEach((m) => items.push({ id: `meeting:${m.id}`, kind: 'coop', date: m.date, time: m.time, title: m.title, note: m.place, canRemind: false }));
  s.bookings.forEach((b) =>
    items.push({
      id: `booking:${b.id}`,
      kind: 'coop',
      date: b.date,
      time: b.slot,
      title: `${COOP_EQUIPMENT.find((e) => e.id === b.equipmentId)?.name} booked`,
      note: b.bookedFor.type === 'member' ? 'Booked for you' : 'Booked for your group',
      canRemind: false,
    })
  );

  return items.sort((a, b) => timeOf(a) - timeOf(b));
}

/** Still to come: today counts until a booked slot or a set time has passed. */
export function isUpcoming(i: CalendarItem): boolean {
  const end = i.time?.includes('–') ? i.time.split('–')[1] : i.time;
  return end && i.kind === 'coop' ? parseDMY(i.date, end).getTime() > NOW_DATE.getTime() : daysBeforeNow(i.date) <= 0;
}

export const itemForCrop = (i: CalendarItem, crop: string) => crop === PLAN_ALL_CROPS || !i.crop || i.crop === crop;

// =========================================================================
// DANGER DAYS: active warnings for this farm, then forecast days no warning covers yet
// =========================================================================
export interface CalendarDanger {
  id: string;
  level: RiskLevel;
  /** First and last day, DD/MM/YYYY. */
  from: string;
  to: string;
  title: string;
  /** Missing = every crop. */
  crops?: string[];
  /** Comes from a warning the farmer can open. */
  isWarning: boolean;
}

const dayAfter = (dmy: string) => {
  const d = parseDMY(dmy);
  return formatDMY(new Date(d.getFullYear(), d.getMonth(), d.getDate() + 1));
};
const covers = (d: Pick<CalendarDanger, 'from' | 'to'>, dmy: string) =>
  parseDMY(dmy).getTime() >= parseDMY(d.from).getTime() && parseDMY(dmy).getTime() <= parseDMY(d.to).getTime();

export function computeCalendarDangers(
  activeWarnings: WarningItem[],
  sector: string,
  forecasts: SectorRainForecast[],
  rules: ThresholdRuleItem[]
): CalendarDanger[] {
  const today = formatDMY(NOW_DATE);
  const fromWarnings = activeWarnings.map((w) => ({
    id: w.id,
    level: w.level ?? w.severity,
    from: w.startsAt ? w.startsAt.slice(0, 10) : today,
    // A warning that ends at midnight does not touch the day it ends on
    to: w.endsAt ? formatDMY(new Date(parseStamp(w.endsAt).getTime() - 60000)) : today,
    title: w.farmerTitle ?? w.title,
    crops: w.crops?.length && !w.crops.includes(PLAN_ALL_CROPS) ? w.crops : undefined,
    isWarning: true,
    weather: isWeatherWarning(w),
  }));

  const fromForecast: CalendarDanger[] = [];
  const forecast = forecasts.find((f) => f.sector === sector);
  if (forecast) {
    const thresholds = rainThresholds(rules);
    let date = forecast.startDate;
    forecast.dailyMm.slice(0, FORECAST_RISK_DAYS).forEach((mm) => {
      const level = riskForRain(mm, thresholds);
      if (level !== 'Low' && !fromWarnings.some((w) => w.weather && covers(w, date))) {
        const last = fromForecast[fromForecast.length - 1];
        if (last && last.level === level && dayAfter(last.to) === date) last.to = date;
        else fromForecast.push({ id: `forecast:${date}`, level, from: date, to: date, title: 'Heavy rain in the forecast', isWarning: false });
      }
      date = dayAfter(date);
    });
  }

  return [...fromWarnings.map(({ weather: _, ...d }) => d), ...fromForecast]
    .filter((d) => daysBeforeNow(d.to) <= 0)
    .sort((a, b) => parseDMY(a.from).getTime() - parseDMY(b.from).getTime() || RISK_LEVEL_ORDER.indexOf(b.level) - RISK_LEVEL_ORDER.indexOf(a.level));
}

export const dangerForCrop = (d: CalendarDanger, crop: string) => crop === PLAN_ALL_CROPS || !d.crops || d.crops.includes(crop);
export const dangersOn = (dangers: CalendarDanger[], dmy: string) => dangers.filter((d) => covers(d, dmy));
export const highestLevel = (dangers: CalendarDanger[]): RiskLevel | undefined =>
  dangers.length === 0 ? undefined : RISK_LEVEL_ORDER[Math.max(...dangers.map((d) => RISK_LEVEL_ORDER.indexOf(d.level)))];
/** "Tue 29/09" or "Mon 28/09 to Thu 01/10". */
export const dangerDays = (d: CalendarDanger) => (d.from === d.to ? formatDayShort(d.from) : `${formatDayShort(d.from)} to ${formatDayShort(d.to)}`);

// =========================================================================
// REMINDERS: one message at 18:00 the day before
// =========================================================================
export const REMINDER_TIME = '18:00';

/** When the reminder for a day goes out ('DD/MM/YYYY HH:MM'), or undefined when that moment has passed. */
export function reminderStamp(dmy: string): string | undefined {
  const d = parseDMY(dmy);
  const before = formatDMY(new Date(d.getFullYear(), d.getMonth(), d.getDate() - 1));
  return parseDMY(before, REMINDER_TIME).getTime() > NOW_DATE.getTime() ? `${before} ${REMINDER_TIME}` : undefined;
}

export const canRemindOf = (i: CalendarItem) => i.canRemind && !!reminderStamp(i.date);

/** How this farmer gets reminders, from their Settings. */
export function reminderChannel(s: UserProfileSettings): 'SMS' | 'Voice' | 'In-app' | 'off' {
  if (!s.notifyCalendarReminders) return 'off';
  if (s.alertChannel === 'Voice call') return 'Voice';
  return s.alertChannel === 'SMS' && !s.isSmsStopped ? 'SMS' : 'In-app';
}

const REMINDER_NOTE = {
  SMS: `Reminders come by SMS at ${REMINDER_TIME} the day before.`,
  Voice: `Reminders come by phone call at ${REMINDER_TIME} the day before.`,
  'In-app': `Reminders show in the app at ${REMINDER_TIME} the day before.`,
  off: 'Your reminders are turned off.',
};
export const reminderNote = (s: UserProfileSettings) => REMINDER_NOTE[reminderChannel(s)];

// =========================================================================
// THIS SEASON AND LAST SEASON
// =========================================================================
/** Days this planting is later than last season's, counted on the same day of the year (negative = earlier). */
export function plantingShiftDays(plantedDate: string, lastPlantedDate: string): number {
  const now = parseDMY(plantedDate);
  const last = parseDMY(lastPlantedDate);
  return Math.round((now.getTime() - new Date(now.getFullYear(), last.getMonth(), last.getDate()).getTime()) / 86400000);
}

export function plantingShiftSentence(days: number): string {
  if (days === 0) return 'You planted on the same day as last season.';
  const n = Math.abs(days);
  return `You planted ${n} ${n === 1 ? 'day' : 'days'} ${days < 0 ? 'earlier' : 'later'} than last season.`;
}

const SEASON_MONTHS = 6;
/** The comparison's axis: September to February. */
export const SEASON_AXIS_MONTHS = ['Sep', 'Oct', 'Nov', 'Dec', 'Jan', 'Feb'];

/** Where a planting-to-harvest bar sits on the September to February axis, in %. */
export function seasonBar(planted: string, harvest: string): { left: number; width: number } {
  const start = parseDMY(planted);
  // Planting in January or later belongs to the season that began the September before
  const year = start.getMonth() < 6 ? start.getFullYear() - 1 : start.getFullYear();
  const from = new Date(year, 8, 1).getTime();
  const to = new Date(year, 8 + SEASON_MONTHS, 1).getTime();
  const pct = (d: Date) => Math.max(0, Math.min(100, ((d.getTime() - from) / (to - from)) * 100));
  const left = pct(start);
  return { left, width: Math.max(2, pct(parseDMY(harvest)) - left) };
}

