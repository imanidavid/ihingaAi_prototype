import {
  AdviceFeedback,
  WarningReminder,
  DistrictData,
  WeatherForecastDay,
  AlertItem,
  CropAdvisory,
  ObservationItem,
  PlanAheadItem,
  PlanAheadCategory,
  PlanAheadDue,
  RiskLevel,
  UserProfileSettings,
  UserAccount,
  CoopData,
  CoopGroup,
  CoopGroupRecord,
  CoopMember,
  CoopMemberRole,
  CoopMeeting,
  CoopMessage,
  CoopEquipment,
  CoopDirectoryEntry,
  CropWindow,
  CropPlanting,
  CoopJoinRequest,
  TrainingShare,
  EquipmentBooking,
  RegisteredFarmer,
  TrainingMaterial,
  AppRole,
  AuditEvent,
  DataSourceStatus,
  LoginAttempt,
  MessageTemplate,
  ProcessingRun,
  ProcessingSettings,
  SecuritySettings,
  SmsOptOut,
  SmsReply,
  VoiceSettings,
  SectorRainForecast,
  StationReading,
  PermissionId,
  RolePermissions,
  OfficerData,
  OfficerProfile,
  RiskTypeItem,
  SectorRegisterEntry,
  WarningSectorDelivery,
  ChannelDelivery,
  SectorDeliveryBreakdown,
  ReportItem,
  RiskTypeGroup,
  SectorOverviewItem,
  OfficerAttentionItem,
  OfficerActiveWarning,
  WarningHistoryItem,
  WarningItem,
  ThresholdRuleItem,
} from '../types';
import { INITIAL_USER_ACCOUNTS } from './rwandaAdminData';
import { INITIAL_52_DISTRICT_REPORTS } from './districtReportsData';
import heroImg from '../assets/images/musanze_terraced_hero_1790594273190.jpg';
import officerHeroImg from '../assets/images/musanze_aerial_hero_1790767815128.jpg';
import potatoImg from '../assets/images/irish_potato_crop_1790594286456.jpg';
import beansImg from '../assets/images/climbing_beans_crop_1790594298767.jpg';
import maizeImg from '../assets/images/highland_maize_crop_1790594310562.jpg';
import forecastHeroImg from '../assets/images/misty_plantation_dawn_1786792077064.jpg';

import rwandaHillsImg from '../assets/images/rwanda_terraced_hills_1786792050652.jpg';
import alertsHeroImg from '../assets/images/dramatic_agro_valley_1786792091015.jpg';
import farmlandImg from '../assets/images/aerial_farmland_dusk_1786792063738.jpg';

/** Hero photos: farmer Risk forecast, Observations and Alerts. */
export { forecastHeroImg, rwandaHillsImg, alertsHeroImg, farmlandImg };

export { heroImg, officerHeroImg, potatoImg, beansImg, maizeImg };

/**
 * ============================================================================
 * SINGLE SOURCE OF TRUTH: MUSANZE SHARED DATA MODULE (src/data/musanzeData.ts)
 * Serves both Farmer and Agricultural Officer roles.
 * NOW = Mon 28/09/2026 14:00
 * ============================================================================
 */

export const NOW = {
  timestamp: 'Mon 28/09/2026 14:00',
  dateFormatted: '28/09/2026',
  timeFormatted: '14:00',
  dayOfWeek: 'Monday',
  season: 'Season 2026/27 A',
  farmerName: 'Jean-Baptiste',
  farmerFullName: 'Jean-Baptiste Ndayisaba',
  greeting: 'Good afternoon, Jean-Baptiste. Heavy rain expected Tuesday.',
  weatherSummary: 'Heavy rain expected Tuesday.',
  temp: '22°C',
  humidity: '78%',
  weatherString: '22°C / 78%',
  statusLine: 'Last updated 13:55 · available offline',
  defaultPlot: 'Kinigi · Bisoke',
  defaultSector: 'Kinigi',
  defaultCell: 'Bisoke',
};

export const MUSANZE_RECORD = {
  districtId: 'musanze',
  districtName: 'Musanze',
  province: 'Northern Province',
  farmerName: NOW.farmerName,
  farmerFullName: NOW.farmerFullName,
  season: NOW.season,
  riskLevel: 'Watch' as RiskLevel,
  weatherSummary: NOW.weatherSummary,
  greeting: NOW.greeting,
  temp: NOW.temp,
  humidity: NOW.humidity,
  weatherString: NOW.weatherString,
  rainfall24h: 12,
  rainfallDelta: '+34% vs 10-yr norm',
  soilSaturation: 68,
  activeWarningsCount: 2,
  actionRequiredCount: 2,
  affectedSectorsCount: 4,
  totalSectorsCount: 15,
  affectedSectorsCaption: 'Kinigi +3 more',
  affectedSectorsList: ['Kinigi', 'Busogo', 'Remera', 'Muhoza'],
  lowRiskSectorsCount: 11,
  lowRiskSectorsList: [
    'Cyuve',
    'Gacaca',
    'Gashaki',
    'Gataraga',
    'Kimonyi',
    'Muko',
    'Musanze',
    'Nkotsi',
    'Nyange',
    'Rwaza',
    'Shingiro',
  ],
  allSectors: [
    'Kinigi',
    'Muhoza',
    'Busogo',
    'Remera',
    'Cyuve',
    'Gacaca',
    'Gashaki',
    'Gataraga',
    'Kimonyi',
    'Muko',
    'Musanze',
    'Nkotsi',
    'Nyange',
    'Rwaza',
    'Shingiro',
  ],
  rainfallPeakMm: 48,
  rainfallPeakDay: 'Tuesday',
  plotLocation: NOW.defaultPlot,
};

export interface RiskCardHorizonData {
  label: string;
  value: string;
  badge: RiskLevel;
  subtext: string;
}

export interface HorizonPackage {
  id: '10d' | 'month' | 'season';
  label: string;
  cards: {
    excessRain: RiskCardHorizonData;
    drySpell: RiskCardHorizonData;
    temperature: RiskCardHorizonData;
    seasonOnset: RiskCardHorizonData;
  };
  chartData: WeatherForecastDay[];
  chartCaption: string;
  peakLabel?: string;
  peakX?: string;
}

/**
 * RAINFALL FORECAST DATASETS CONSISTENT ACROSS HORIZONS:
 * - 10 Days: Daily 10 points (Sep 28 – Oct 07), Tue Sep 29 is peak 48 mm.
 * - This Month: 30 daily points summing up to exactly 300 mm ("300 mm total").
 * - Season: 6 monthly totals Sep–Feb: Sep 130 mm, Oct 240 mm, Nov 220 mm (Oct–Nov wettest), Dec 110 mm, Jan 45 mm, Feb 70 mm.
 */

// District rainfall normal (flat seasonal average). Every "Normal" line and "vs normal" chip reads these.
export const RAINFALL_NORMAL_MM_PER_DAY = 13;
// Normal used on the season (monthly totals) chart.
export const RAINFALL_NORMAL_MM_PER_MONTH_SEASON_CHART = 65;

export const RAINFALL_10D: WeatherForecastDay[] = [
  { day: 'Mon', fullDate: 'Sep 28', rainfallMm: 12, temp: 22, humidity: 78 },
  { day: 'Tue', fullDate: 'Sep 29', rainfallMm: 48, isPeak: true, temp: 21, humidity: 88 },
  { day: 'Wed', fullDate: 'Sep 30', rainfallMm: 28, temp: 22, humidity: 82 },
  { day: 'Thu', fullDate: 'Oct 01', rainfallMm: 14, temp: 23, humidity: 76 },
  { day: 'Fri', fullDate: 'Oct 02', rainfallMm: 9, temp: 24, humidity: 71 },
  { day: 'Sat', fullDate: 'Oct 03', rainfallMm: 6, temp: 24, humidity: 68 },
  { day: 'Sun', fullDate: 'Oct 04', rainfallMm: 11, temp: 23, humidity: 72 },
  { day: 'Mon', fullDate: 'Oct 05', rainfallMm: 18, temp: 22, humidity: 77 },
  { day: 'Tue', fullDate: 'Oct 06', rainfallMm: 24, temp: 22, humidity: 80 },
  { day: 'Wed', fullDate: 'Oct 07', rainfallMm: 15, temp: 23, humidity: 75 },
];

// 30 days (28/09–27/10): starts with the same 10 days (185 mm, peak 48 mm on 29/09), then October rains (mostly 3–15 mm, with heavier days of 16 mm and 18 mm, never more than 2 consecutive days < 2 mm). Total exactly 300 mm.
export const RAINFALL_MONTH_30D: WeatherForecastDay[] = [
  ...RAINFALL_10D, // days 1-10 sum = 185 mm
  { day: 'Thu', fullDate: 'Oct 08', rainfallMm: 8, temp: 22, humidity: 78 },
  { day: 'Fri', fullDate: 'Oct 09', rainfallMm: 12, temp: 21, humidity: 82 },
  { day: 'Sat', fullDate: 'Oct 10', rainfallMm: 16, temp: 21, humidity: 84 },
  { day: 'Sun', fullDate: 'Oct 11', rainfallMm: 5, temp: 22, humidity: 78 },
  { day: 'Mon', fullDate: 'Oct 12', rainfallMm: 1, temp: 24, humidity: 70 },
  { day: 'Tue', fullDate: 'Oct 13', rainfallMm: 0, temp: 25, humidity: 68 },
  { day: 'Wed', fullDate: 'Oct 14', rainfallMm: 9, temp: 22, humidity: 77 },
  { day: 'Thu', fullDate: 'Oct 15', rainfallMm: 14, temp: 21, humidity: 81 },
  { day: 'Fri', fullDate: 'Oct 16', rainfallMm: 18, temp: 20, humidity: 85 },
  { day: 'Sat', fullDate: 'Oct 17', rainfallMm: 7, temp: 22, humidity: 76 },
  { day: 'Sun', fullDate: 'Oct 18', rainfallMm: 4, temp: 23, humidity: 72 },
  { day: 'Mon', fullDate: 'Oct 19', rainfallMm: 0, temp: 25, humidity: 66 },
  { day: 'Tue', fullDate: 'Oct 20', rainfallMm: 1, temp: 24, humidity: 69 },
  { day: 'Wed', fullDate: 'Oct 21', rainfallMm: 6, temp: 22, humidity: 75 },
  { day: 'Thu', fullDate: 'Oct 22', rainfallMm: 5, temp: 23, humidity: 73 },
  { day: 'Fri', fullDate: 'Oct 23', rainfallMm: 4, temp: 23, humidity: 71 },
  { day: 'Sat', fullDate: 'Oct 24', rainfallMm: 1, temp: 24, humidity: 68 },
  { day: 'Sun', fullDate: 'Oct 25', rainfallMm: 3, temp: 24, humidity: 70 },
  { day: 'Mon', fullDate: 'Oct 26', rainfallMm: 1, temp: 25, humidity: 67 },
  { day: 'Tue', fullDate: 'Oct 27', rainfallMm: 0, temp: 25, humidity: 65 },
];

// Season (monthly totals): Sep 130 · Oct 240 · Nov 220 · Dec 110 · Jan 45 · Feb 70 mm
export const RAINFALL_SEASON_MONTHS: WeatherForecastDay[] = [
  { day: 'Sep', fullDate: 'Sep 2026', rainfallMm: 130, temp: 22, humidity: 76 },
  { day: 'Oct', fullDate: 'Oct 2026', rainfallMm: 240, isPeak: true, temp: 21, humidity: 82 },
  { day: 'Nov', fullDate: 'Nov 2026', rainfallMm: 220, temp: 22, humidity: 80 },
  { day: 'Dec', fullDate: 'Dec 2026', rainfallMm: 110, temp: 22, humidity: 75 },
  { day: 'Jan', fullDate: 'Jan 2027', rainfallMm: 45, temp: 24, humidity: 68 },
  { day: 'Feb', fullDate: 'Feb 2027', rainfallMm: 70, temp: 24, humidity: 70 },
];

export const FORECAST_HORIZONS: Record<'10d' | 'month' | 'season', HorizonPackage> = {
  '10d': {
    id: '10d',
    label: 'Next 10 days',
    cards: {
      excessRain: {
        label: 'Excess rain',
        value: '48 mm',
        badge: 'Watch',
        subtext: 'Peak Tue 29/09, 02:00–14:00',
      },
      drySpell: {
        label: 'Dry spell',
        value: '12%',
        badge: 'Low',
        subtext: 'Chance of 7+ dry days',
      },
      temperature: {
        label: 'Temperature',
        value: '+0.6°C',
        badge: 'Low',
        subtext: 'Above normal · 19–24°C',
      },
      seasonOnset: {
        label: 'Season onset',
        value: '08/09',
        badge: 'Low',
        subtext: '4 days earlier than normal',
      },
    },
    chartData: RAINFALL_10D,
    chartCaption: '10-day rainfall series: daily precipitation for Musanze with 48 mm peak on Tuesday.',
    peakLabel: 'Peak 48 mm',
    peakX: 'Tue 29',
  },
  month: {
    id: 'month',
    label: 'This month',
    cards: {
      excessRain: {
        label: 'Excess rain',
        value: '300 mm',
        badge: 'Watch',
        subtext: 'Total this month · above normal',
      },
      drySpell: {
        label: 'Dry spell',
        value: '18%',
        badge: 'Low',
        subtext: 'Chance of 7+ dry days',
      },
      temperature: {
        label: 'Temperature',
        value: '+0.5°C',
        badge: 'Low',
        subtext: 'Above normal',
      },
      seasonOnset: {
        label: 'Season onset',
        value: '08/09',
        badge: 'Low',
        subtext: '4 days earlier than normal',
      },
    },
    chartData: RAINFALL_MONTH_30D,
    chartCaption: '30-day cumulative precipitation trend showing 300 mm monthly total for Musanze.',
    peakLabel: '300 mm total',
  },
  season: {
    id: 'season',
    label: 'Season',
    cards: {
      excessRain: {
        label: 'Excess rain',
        value: 'Oct–Nov',
        badge: 'Watch',
        subtext: 'Wettest months',
      },
      drySpell: {
        label: 'Dry spell',
        value: '41%',
        badge: 'Watch',
        subtext: 'Chance of a dry spell in January',
      },
      temperature: {
        label: 'Temperature',
        value: '+0.4°C',
        badge: 'Low',
        subtext: 'Above normal',
      },
      seasonOnset: {
        label: 'Season onset',
        value: '08/09',
        badge: 'Low',
        subtext: '4 days earlier than normal',
      },
    },
    chartData: RAINFALL_SEASON_MONTHS,
    chartCaption: 'Season 2026/27 A monthly outlook (Sep–Feb): Oct–Nov wettest window.',
    peakLabel: 'Oct–Nov peak',
  },
};

/**
 * WARNINGS (one definition, used by dashboard Recent Alerts, Early Warnings desktop and mobile, M1 alerts):
 * - Active: "Heavy Rain Influx" · Watch · Kinigi, Busogo, Remera · issued 13:35 ("25 min ago") · Tue 02:00–14:00, peak 48 mm
 * - Active: "Late Blight Threat" · High · Irish Potato plots · Muhoza & Kinigi · issued 13:00 ("1h ago") · next 48–72 hours
 */

// =========================================================================
// CROP RISK MATRIX — the mock crop risk model (simulated). Every cell is computed from the
// sector's forecast in `rainForecasts`, the officer's rules in `thresholdRules` and the active
// warnings in `warnings`. Nothing is typed in: change a rule, a forecast or a warning and the
// matrix follows. Only allowed levels anywhere: Low, Watch, High, Critical.
// =========================================================================
export const CROP_RISK_MODEL_LABEL = 'Crop risk model (simulated)';

export type CropHazard = 'excessRain' | 'drySpell' | 'temperature' | 'diseasePest';
export const CROP_HAZARDS: { id: CropHazard; label: string; short: string }[] = [
  { id: 'excessRain', label: 'Excess rain', short: 'Rain' },
  { id: 'drySpell', label: 'Dry spell', short: 'Dry' },
  { id: 'temperature', label: 'Temperature', short: 'Temp' },
  { id: 'diseasePest', label: 'Disease / pest', short: 'Pest' },
];

/** What each crop suffers from, in the model's words. */
const CROP_RISK_PROFILES: {
  crop: string;
  rainCause: string;
  dryCause: string;
  blight?: boolean;
  /** The same risks in plain words for farmers. */
  farmerRain: string;
  farmerDry: string;
}[] = [
  { crop: 'Irish Potato', rainCause: 'waterlogging', dryCause: 'small tubers', blight: true, farmerRain: 'Water may stand in your field.', farmerDry: 'Dry days may keep potatoes small.' },
  { crop: 'Climbing Beans', rainCause: 'lodging', dryCause: 'flower drop', farmerRain: 'Rain and wind may knock plants over.', farmerDry: 'Dry days may make flowers fall.' },
  { crop: 'Maize', rainCause: 'runoff', dryCause: 'poor emergence', farmerRain: 'Heavy rain may wash your soil away.', farmerDry: 'Dry days may stop seeds coming up.' },
];

/** One plain sentence per risk above Low for a farmer's crop, worst first. */
export function farmerCropRiskLines(row: CropRiskMatrixRow): { hazard: CropHazard; level: RiskLevel; text: string }[] {
  const profile = CROP_RISK_PROFILES.find((p) => p.crop === row.crop);
  const text: Record<CropHazard, string> = {
    excessRain: profile?.farmerRain ?? 'Heavy rain may harm your plants.',
    drySpell: profile?.farmerDry ?? 'Dry days may harm your plants.',
    temperature: 'Hot days may stress your plants.',
    diseasePest: 'Your plants may get disease.',
  };
  return CROP_HAZARDS.filter((h) => row.cells[h.id].level !== 'Low')
    .map((h) => ({ hazard: h.id, level: row.cells[h.id].level, text: text[h.id] }))
    .sort((a, b) => RISK_LEVEL_WEIGHT[b.level] - RISK_LEVEL_WEIGHT[a.level]);
}

/** The highest level in a crop's row. */
export function cropRowLevel(row: CropRiskMatrixRow): RiskLevel {
  return CROP_HAZARDS.reduce<RiskLevel>(
    (worst, h) => (RISK_LEVEL_WEIGHT[row.cells[h.id].level] > RISK_LEVEL_WEIGHT[worst] ? row.cells[h.id].level : worst),
    'Low'
  );
}
export const CROP_RISK_CROPS = CROP_RISK_PROFILES.map((p) => p.crop);

/** The blight rule's 48 h of high humidity, in forecast days. */
const BLIGHT_HUMID_DAYS = 2;
/** A day counts as dry under this much rain (mm). */
export const DRY_DAY_MM = 2;

export interface CropRiskCell {
  level: RiskLevel;
  /** Short cause shown in the chip when the level is above Low, e.g. "lodging". */
  cause?: string;
  /** Why the model gave this level (forecast numbers and warnings). */
  reasons: string[];
  /** Sectors where this cell is Watch or above. */
  sectors: string[];
  /** The active warning that raised the cell, if any. */
  warningId?: string;
}
export interface CropRiskMatrixRow {
  crop: string;
  cells: Record<CropHazard, CropRiskCell>;
}

function ruleValue(rules: ThresholdRuleItem[], id: string): { level: RiskLevel; value: number } | null {
  const rule = rules.find((r) => r.id === id);
  const t = rule?.isEnabled ? rule.thresholdsList.find((x) => typeof x.value === 'number') : undefined;
  return t ? { level: t.level, value: t.value as number } : null;
}

function longestRun(values: boolean[]): { length: number; start: number } {
  let best = { length: 0, start: 0 };
  let run = 0;
  values.forEach((v, i) => {
    run = v ? run + 1 : 0;
    if (run > best.length) best = { length: run, start: i - run + 1 };
  });
  return best;
}

/** Which matrix column a warning belongs to (custom weather types without a column are skipped). */
export function hazardForWarning(w: WarningItem): CropHazard | null {
  if (w.riskGroup === 'pest_disease') return 'diseasePest';
  const type = (w.riskType || w.category || '').toLowerCase();
  if (type.includes('rain')) return 'excessRain';
  if (type.includes('dry')) return 'drySpell';
  if (type.includes('temperature')) return 'temperature';
  return null;
}

/** The model for one sector and crop, before warnings. */
function modelCellsForSector(
  sector: string,
  profile: (typeof CROP_RISK_PROFILES)[number],
  rules: ThresholdRuleItem[],
  forecasts: SectorRainForecast[]
): Record<CropHazard, { level: RiskLevel; reason: string }> {
  const f = forecasts.find((x) => x.sector === sector);
  const days = forecastDays(forecasts, sector).slice(0, FORECAST_RISK_DAYS);
  const dayLabel = (i: number) => {
    if (!f) return `day ${i + 1}`;
    const start = parseDMY(f.startDate);
    return formatDayShort(formatDMY(new Date(start.getFullYear(), start.getMonth(), start.getDate() + i)));
  };

  // Excess rain: wettest day against the officer's rain rule
  const thresholds = rainThresholds(rules);
  const rainMm = days.map((d) => d.rainfallMm);
  const peak = Math.max(0, ...rainMm);
  const peakIdx = rainMm.indexOf(peak);
  const rainLevel = riskForRain(peak, thresholds);
  const rainFrom = thresholds.find((t) => t.level === rainLevel);
  const rain = {
    level: rainLevel,
    reason: !thresholds.length
      ? 'Rain rule is turned off.'
      : `Wettest day ${dayLabel(peakIdx)}: ${peak} mm${rainFrom ? ` (${rainLevel} from ${rainFrom.value} mm)` : ` (Watch from ${thresholds[0].value} mm)`}.`,
  };

  // Dry spell: longest run of dry days against the dry-spell rule
  const dryRule = ruleValue(rules, 'rule-dry');
  const dryRun = longestRun(rainMm.map((mm) => mm < DRY_DAY_MM));
  const dry = {
    level: (dryRule && dryRun.length >= dryRule.value ? dryRule.level : 'Low') as RiskLevel,
    reason: !dryRule
      ? 'Dry-spell rule is turned off.'
      : `Longest dry run: ${dryRun.length} ${dryRun.length === 1 ? 'day' : 'days'} under ${DRY_DAY_MM} mm (${dryRule.level} from ${dryRule.value}).`,
  };

  // Temperature: hottest day against the 30-day average high + the temperature rule
  const tempRule = ruleValue(rules, 'rule-temp');
  const highs = f ? f.dailyTempMaxC : [];
  const normal = highs.length ? highs.reduce((a, b) => a + b, 0) / highs.length : 0;
  const hottest = Math.max(...days.map((d) => d.temp));
  const above = Math.round((hottest - normal) * 10) / 10;
  const temp = {
    level: (tempRule && above >= tempRule.value ? tempRule.level : 'Low') as RiskLevel,
    reason: !tempRule
      ? 'Temperature rule is turned off.'
      : `Hottest day ${hottest}°C, ${above > 0 ? `${above}°C above` : 'not above'} the 30-day average (${tempRule.level} from +${tempRule.value}°C).`,
  };

  // Disease: late blight for potato = humid days in a row against the blight rule (48 h)
  let pest = { level: 'Low' as RiskLevel, reason: 'No disease signal in the forecast.' };
  const blightRule = ruleValue(rules, 'rule-blight');
  if (profile.blight && blightRule) {
    const humid = longestRun(days.map((d) => d.humidity >= blightRule.value));
    const level: RiskLevel = humid.length >= BLIGHT_HUMID_DAYS ? blightRule.level : 'Low';
    pest = {
      level,
      reason: humid.length
        ? `${humid.length === 1 ? `1 day at ${blightRule.value}%+ humidity (${dayLabel(humid.start)})` : `${humid.length} days in a row at ${blightRule.value}%+ humidity from ${dayLabel(humid.start)}`}; ${blightRule.level} needs ${BLIGHT_HUMID_DAYS} days (48 h).`
        : `Humidity stays under ${blightRule.value}%.`,
    };
  }
  return { excessRain: rain, drySpell: dry, temperature: temp, diseasePest: pest };
}

/**
 * The crop risk matrix for one or more sectors. Each cell = the highest of (a) the model's
 * level from the forecast and rules and (b) any active warning for that hazard, sector and crop.
 * With several sectors (district view) each cell takes the highest sector.
 */
export function computeCropRiskMatrix(
  sectors: string[],
  rules: ThresholdRuleItem[],
  forecasts: SectorRainForecast[],
  warnings: WarningItem[],
  crops: string[] = CROP_RISK_CROPS
): CropRiskMatrixRow[] {
  const active = warnings.filter((w) => w.status === 'Active');
  const multi = sectors.length > 1;
  return CROP_RISK_PROFILES.filter((p) => crops.includes(p.crop)).map((profile) => {
    const cells = {} as Record<CropHazard, CropRiskCell>;
    for (const { id } of CROP_HAZARDS) cells[id] = { level: 'Low', reasons: [], sectors: [] };
    for (const sector of sectors) {
      const model = modelCellsForSector(sector, profile, rules, forecasts);
      for (const { id } of CROP_HAZARDS) {
        let level = model[id].level;
        let warning: WarningItem | undefined;
        for (const w of active) {
          if (hazardForWarning(w) !== id || !warningCoversSector(w, sector)) continue;
          if (w.crops && w.crops.length > 0 && !w.crops.includes(profile.crop)) continue;
          if (RISK_LEVEL_WEIGHT[w.severity] >= RISK_LEVEL_WEIGHT[level]) {
            level = w.severity;
            warning = w;
          }
        }
        const cell = cells[id];
        if (RISK_LEVEL_WEIGHT[level] > RISK_LEVEL_WEIGHT[cell.level] || (!multi && cell.reasons.length === 0)) {
          cell.level = level;
          cell.warningId = warning?.id;
          cell.reasons = [
            `${multi ? `${sector}: ` : ''}${model[id].reason}`,
            ...(warning ? [`Active warning: ${warning.title} (${warning.severity}).`] : []),
          ];
        } else if (multi && cell.reasons.length === 0) {
          cell.reasons = [`${sector}: ${model[id].reason}`];
        }
        if (RISK_LEVEL_WEIGHT[level] >= RISK_LEVEL_WEIGHT.Watch) cell.sectors.push(sector);
      }
    }
    for (const { id } of CROP_HAZARDS) {
      const cell = cells[id];
      if (cell.level !== 'Low') {
        cell.cause =
          id === 'excessRain'
            ? profile.rainCause
            : id === 'drySpell'
              ? profile.dryCause
              : id === 'diseasePest'
                ? (cell.warningId && active.find((w) => w.id === cell.warningId)?.title.replace(/ threat$/i, '').toLowerCase()) ||
                  (profile.blight ? 'late blight' : undefined)
                : 'heat';
      }
    }
    return { crop: profile.crop, cells };
  });
}

/**
 * Growing season onset ("Season onset (simulated)"): the first forecast day that starts
 * ONSET_RULE.windowDays with at least ONSET_RULE.minMm of rain on ONSET_RULE.minRainyDays rainy
 * days, with no dry spell after it as long as the officer's dry-spell rule (a false start).
 * The usual start is the season calendar's planting window start.
 */
export const ONSET_RULE = { windowDays: 3, minMm: 20, minRainyDays: 2 };

export interface SeasonOnset {
  /** DD/MM/YYYY of the onset day, or null when the forecast shows no steady rain yet. */
  date: string | null;
  /** Days from today to the onset (0 = the rains have started). */
  inDays: number | null;
  /** DD/MM/YYYY of the usual start (planting window start). */
  usualDate: string;
  /** Days later (+) or earlier (-) than usual; null when unknown (no onset, or already raining on day 1). */
  vsUsualDays: number | null;
  /** The end of the planting window, for "Plant by ...". */
  plantBy: string;
  /** A dry spell after the first rains made an earlier start a false start. */
  hadFalseStart: boolean;
}

export function computeSeasonOnset(sector: string, rules: ThresholdRuleItem[], forecasts: SectorRainForecast[]): SeasonOnset {
  const f = forecasts.find((x) => x.sector === sector) || forecasts[0];
  const usualDate = MUSANZE_SEASON_CALENDAR.plantingWindow.start;
  const plantBy = MUSANZE_SEASON_CALENDAR.plantingWindow.end;
  const none: SeasonOnset = { date: null, inDays: null, usualDate, vsUsualDays: null, plantBy, hadFalseStart: false };
  if (!f) return none;
  const rain = f.dailyMm;
  const dryLimit = ruleValue(rules, 'rule-dry')?.value ?? 7;
  let hadFalseStart = false;
  for (let i = 0; i + ONSET_RULE.windowDays <= rain.length; i++) {
    const win = rain.slice(i, i + ONSET_RULE.windowDays);
    const total = win.reduce((a, b) => a + b, 0);
    const rainy = win.filter((mm) => mm >= DRY_DAY_MM).length;
    if (total < ONSET_RULE.minMm || rainy < ONSET_RULE.minRainyDays) continue;
    if (longestRun(rain.slice(i).map((mm) => mm < DRY_DAY_MM)).length >= dryLimit) {
      hadFalseStart = true;
      continue;
    }
    const start = parseDMY(f.startDate);
    const date = formatDMY(new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
    // On the forecast's first day the rains may have started earlier: the gap to usual is unknown.
    const vsUsualDays = i === 0 ? null : Math.round((parseDMY(date).getTime() - parseDMY(usualDate).getTime()) / 86400000);
    return { date, inDays: i, usualDate, vsUsualDays, plantBy, hadFalseStart };
  }
  return { ...none, hadFalseStart };
}

/** The four hazard cards on Risk forecast for one sector, computed from its forecast and the officer's rules. */
export interface HazardCard {
  id: 'rain' | 'dry' | 'temp' | 'total';
  label: string;
  /** The same card as one plain sentence for farmers. */
  farmerText: string;
  value: string;
  subtext: string;
  level?: RiskLevel;
  /** DD/MM/YYYY of the first heavy-rain day (rain card only). */
  firstDay?: string;
}
export function computeHazardCards(
  sector: string,
  rules: ThresholdRuleItem[],
  forecasts: SectorRainForecast[],
  windowDays: number
): HazardCard[] {
  const f = forecasts.find((x) => x.sector === sector);
  const days = forecastDays(forecasts, sector).slice(0, windowDays);
  if (!f || days.length === 0) return [];
  const dateOf = (i: number) => {
    const start = parseDMY(f.startDate);
    return formatDMY(new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
  };
  const label = (i: number) => formatDayShort(dateOf(i));
  const rain = days.map((d) => d.rainfallMm);
  const peak = Math.max(...rain);
  const peakIdx = rain.indexOf(peak);
  const thresholds = rainThresholds(rules);
  // Farmers hear about the first heavy day, which can come before the wettest one
  const heavy = rain.flatMap((mm, i) => (riskForRain(mm, thresholds) !== 'Low' ? [i] : []));
  const dryRule = ruleValue(rules, 'rule-dry');
  const dryRun = longestRun(rain.map((mm) => mm < DRY_DAY_MM));
  const tempRule = ruleValue(rules, 'rule-temp');
  const highs = f.dailyTempMaxC;
  const normal = highs.length ? highs.reduce((x, y) => x + y, 0) / highs.length : 0;
  const hottest = Math.max(...days.map((d) => d.temp));
  const hottestIdx = days.findIndex((d) => d.temp === hottest);
  const above = Math.round((hottest - normal) * 10) / 10;
  const total = rain.reduce((x, y) => x + y, 0);
  return [
    {
      id: 'rain',
      label: 'Excess rain',
      value: `${peak} mm`,
      subtext: `Wettest day ${label(peakIdx)}`,
      level: riskForRain(peak, thresholds),
      firstDay: heavy.length > 0 ? dateOf(heavy[0]) : undefined,
      farmerText:
        heavy.length === 0
          ? 'No heavy rain'
          : heavy.length === 1
            ? `Heavy rain on ${label(heavy[0])}`
            : `Heavy rain on ${heavy.length} days, first on ${label(heavy[0])}`,
    },
    {
      id: 'dry',
      label: 'Dry spell',
      value: `${dryRun.length} ${dryRun.length === 1 ? 'day' : 'days'}`,
      subtext: `Longest run under ${DRY_DAY_MM} mm`,
      level: dryRule && dryRun.length >= dryRule.value ? dryRule.level : 'Low',
      farmerText: dryRule && dryRun.length >= dryRule.value ? `${dryRun.length} dry days in a row` : 'Not too dry',
    },
    {
      id: 'temp',
      label: 'Temperature',
      value: `${hottest}°C`,
      subtext: `Hottest day ${label(hottestIdx)} · ${above > 0 ? `+${above}` : above}°C vs average`,
      level: tempRule && above >= tempRule.value ? tempRule.level : 'Low',
      farmerText: tempRule && above >= tempRule.value ? `Hotter than usual on ${label(hottestIdx)}` : 'Not too hot',
    },
    {
      id: 'total',
      label: 'Rain total',
      value: `${total} mm`,
      subtext: `${rain.filter((mm) => mm >= DRY_DAY_MM).length} rainy days of ${days.length}`,
      farmerText: `${rain.filter((mm) => mm >= DRY_DAY_MM).length} rainy days`,
    },
  ];
}

/** The farmer's forecast in one sentence, e.g. "Heavy rain is coming tomorrow, Tue 29/09." */
export function farmerForecastHeadline(cards: HazardCard[]): string {
  const rainDay = cards.find((c) => c.id === 'rain')?.firstDay;
  if (rainDay) return `Heavy rain is coming ${formatDaysAhead(rainDay)}, ${formatDayShort(rainDay)}.`;
  const other = cards.find((c) => c.level && c.level !== 'Low');
  return other ? `${other.farmerText}.` : 'No weather danger in the next 10 days.';
}

/** Chip text for a cell: "Watch (lodging)" or "Low". */
export function cropRiskChipText(cell: CropRiskCell): string {
  return cell.cause ? `${cell.level} (${cell.cause})` : cell.level;
}

/**
 * ADVISORIES:
 * Titles and reasons identical on dashboard cards, Recommendations, drawer, mobile Advice, M2.
 * - Potato: "Don't spray until Tuesday 14:00" / "Heavy rain will wash the spray off your plants."
 * - Beans: "Strengthen bean stakes today" / "Wet soil and wind can knock plants over." (closes Mon 18:00 · 4h)
 * - Maize: "Clear drainage channels before Tuesday" / "Standing water damages young maize roots." (before Tue 02:00 · 12h)
 */
/** Crop advice written by officers (store field `cropAdvisories`). Each is linked to a warning. */
export const INITIAL_CROP_ADVISORIES: CropAdvisory[] = [
  {
    id: 'adv-potato',
    crop: 'Irish Potato',
    category: 'Disease Prevention',
    badgeLabel: 'Irish Potato · Disease risk',
    title: 'Spray today or Monday. Do not spray on Tuesday.',
    oneLineAdvice: 'Your potatoes may get disease.',
    image: potatoImg,
    stat1Value: 'Today',
    stat1Label: 'Spray',
    stat2Value: 'Tuesday',
    stat2Label: 'Do not spray',
    windowStatusText: 'Spray today or Monday',
    progressLabel: 'Not on Tuesday',
    progressPercent: 45,
    whyAdvice: 'Rain on Tuesday will wash the spray off. Wet leaves help disease spread.',
    location: 'Kinigi · Bisoke',
    timing: 'Spray today or Monday · not Tuesday',
    riskSummary: 'Late blight · Be careful',
    linkedWarningId: 'alert-blight',
    sectors: ['Kinigi', 'Muhoza'],
    authorName: 'Claudine M.',
    mitigationSteps: [
      'Spray today or Monday, before the rain.',
      'Do not spray on Tuesday.',
      'Check leaves for dark spots on Wednesday.',
    ],
  },
  {
    id: 'adv-beans',
    crop: 'Climbing Beans',
    category: 'Hillside Protection',
    badgeLabel: 'Climbing Beans · Wind risk',
    title: 'Tie up your beans today.',
    oneLineAdvice: 'Strong wind may knock over your beans.',
    image: beansImg,
    stat1Value: 'Today',
    stat1Label: 'Tie beans',
    stat2Value: 'Strong',
    stat2Label: 'Wind',
    windowStatusText: 'Tie up your beans today',
    progressLabel: 'Today',
    progressPercent: 75,
    whyAdvice: 'Wet soil is soft. Strong wind can push over loose stakes.',
    location: 'Kinigi · Bisoke',
    timing: 'Today, before the wind',
    riskSummary: 'Strong wind · Be careful',
    linkedWarningId: 'alert-rain',
    sectors: ['Kinigi', 'Busogo', 'Remera'],
    authorName: 'Claudine M.',
    mitigationSteps: [
      'Tie loose bean stems to strong stakes.',
      'Push each stake deeper into the soil.',
      'Clear water lines before evening.',
    ],
  },
  {
    id: 'adv-maize',
    crop: 'Maize',
    category: 'Water Management',
    badgeLabel: 'Maize · Flood risk',
    title: 'Clear your drains before Tuesday.',
    oneLineAdvice: 'Heavy rain may flood your maize.',
    image: maizeImg,
    stat1Value: 'Before',
    stat1Label: 'Tuesday',
    stat2Value: 'Heavy',
    stat2Label: 'Rain',
    windowStatusText: 'Clear drains before Tuesday',
    progressLabel: 'Before Tuesday',
    progressPercent: 60,
    whyAdvice: 'Water that stands in the trenches can damage young maize roots.',
    location: 'Kinigi · Bisoke',
    timing: 'Before Tuesday',
    riskSummary: 'Flooding · Be careful',
    linkedWarningId: 'alert-rain',
    sectors: ['Kinigi', 'Busogo', 'Remera'],
    authorName: 'Claudine M.',
    mitigationSteps: [
      'Open the blocked water channels.',
      'Clear grass and soil from the drains.',
      'Check the low end of your field.',
    ],
  },
];


/** Advice a farmer sees: its warning is active, it covers their sector and one of their crops. */
export function visibleAdvisories(
  advisories: CropAdvisory[],
  warnings: WarningItem[],
  sector: string,
  crops: string[]
): CropAdvisory[] {
  const active = new Set(warnings.filter((w) => w.status === 'Active').map((w) => w.id));
  return advisories.filter(
    (a) => active.has(a.linkedWarningId) && a.sectors.includes(sector) && (crops.length === 0 || crops.includes(a.crop))
  );
}

/**
 * The farmer's advice, most urgent first: the linked warning's severity, then the advice that
 * closes soonest. Used for the home screen's short list and the hero's one action sentence.
 */
export function mostUrgentAdvisories(
  advisories: CropAdvisory[],
  warnings: WarningItem[],
  limit = 3
): CropAdvisory[] {
  const order: RiskLevel[] = ['Low', 'Watch', 'High', 'Critical'];
  const severityOf = (a: CropAdvisory): RiskLevel =>
    warnings.find((w) => w.id === a.linkedWarningId)?.severity ?? 'Low';
  return [...advisories]
    .sort((a, b) => {
      const bySeverity = order.indexOf(severityOf(b)) - order.indexOf(severityOf(a));
      if (bySeverity !== 0) return bySeverity;
      return (b.progressPercent ?? 0) - (a.progressPercent ?? 0);
    })
    .slice(0, limit);
}

/** One plain action sentence from the most urgent advice: "Spray today or Monday. Do not spray on Tuesday." */
export function actionSentenceFrom(advisories: CropAdvisory[]): string | null {
  if (advisories.length === 0) return null;
  const action = advisories[0].title.trim();
  return /[.!?]$/.test(action) ? action : `${action}.`;
}

/** Photo for officer-written advice, by crop. */
export const CROP_IMAGES: Record<string, string> = {
  'Irish Potato': potatoImg,
  'Climbing Beans': beansImg,
  Maize: maizeImg,
};

/** A warning's photo: the crop it is about, else farmland (weather). */
export function alertImage(w: Pick<WarningItem, 'crops'>): string {
  const crop = w.crops?.find((c) => CROP_IMAGES[c]);
  return crop ? CROP_IMAGES[crop] : farmlandImg;
}

/** A lesson's photo until its own picture is added: the crop it names, else terraces or farmland. */
export function lessonImage(m: Pick<TrainingMaterial, 'title' | 'summary'>): string {
  const text = `${m.title} ${m.summary}`.toLowerCase();
  if (/potato|blight/.test(text)) return potatoImg;
  if (/bean/.test(text)) return beansImg;
  if (/maize/.test(text)) return maizeImg;
  return /terrace|drain|soil/.test(text) ? heroImg : farmlandImg;
}

// =========================================================================
// PLAN AHEAD (store field `planAheadItems`) — written by the agricultural officer
// (Warnings → Plan ahead). A farmer sees an item when it is for "All crops" or a crop they grow.
// =========================================================================
export const PLAN_CATEGORIES: PlanAheadCategory[] = ['Soil', 'Input timing', 'Variety', 'Harvest', 'Risk mitigation'];
export const PLAN_ALL_CROPS = 'All crops';
/** Seasons an item can be planned for (Rwanda's A, B and C seasons from NOW). */
export const PLAN_SEASON_OPTIONS = ['Season 2026/27 A', 'Before next season', 'Season 2027 B', 'Season 2027 C'];

export const INITIAL_PLAN_AHEAD_ITEMS: PlanAheadItem[] = [
  {
    id: 'plan-1',
    crop: PLAN_ALL_CROPS,
    category: 'Soil',
    title: 'Clear sediment from hillside terrace contours',
    reason: 'Clean terraces hold the rain and stop overflow onto lower plots.',
    due: { kind: 'by', date: '30/09/2026' },
    authorName: 'Claudine M.',
  },
  {
    id: 'plan-2',
    crop: 'Climbing Beans',
    category: 'Harvest',
    title: 'Check that bean poles stand firm in the wind',
    reason: 'Firm poles keep plants standing and protect the harvest during gusts.',
    due: { kind: 'by', date: '28/09/2026', time: '18:00' },
    authorName: 'Claudine M.',
  },
  {
    id: 'plan-3',
    crop: 'Maize',
    category: 'Risk mitigation',
    title: 'Wait to put fertilizer on your maize until the storm passes.',
    reason: 'Heavy rain washes the fertiliser below the roots and wastes it.',
    due: { kind: 'after', date: '01/10/2026' },
    authorName: 'Claudine M.',
  },
  {
    id: 'plan-4',
    crop: 'Irish Potato',
    category: 'Risk mitigation',
    title: 'Order blight-tolerant seed for next season.',
    reason: 'Tolerant varieties need fewer sprays and protect the harvest.',
    due: { kind: 'season', season: 'Before next season' },
    authorName: 'Claudine M.',
  },
];

/** Open a plan-ahead task in the same "Show me how" detail page as advice. */
export function planAheadToAdvisory(item: PlanAheadItem): CropAdvisory {
  const image = (CROP_IMAGES as Record<string, string>)[item.crop] || CROP_IMAGES['Irish Potato'];
  return {
    id: item.id,
    crop: item.crop,
    category: item.category,
    badgeLabel: item.crop,
    title: item.title.replace(/[.!?]+$/, ''),
    oneLineAdvice: item.reason,
    image,
    stat1Value: formatPlanDue(item.due),
    stat1Label: 'Due',
    stat2Value: item.crop,
    stat2Label: 'Crop',
    windowStatusText: formatPlanDue(item.due),
    progressLabel: formatPlanDue(item.due),
    progressPercent: 0,
    whyAdvice: item.reason,
    location: item.crop === PLAN_ALL_CROPS ? 'All crops' : item.crop,
    timing: formatPlanDue(item.due),
    riskSummary: item.title,
    mitigationSteps: [item.title.replace(/[.!?]+$/, ''), item.reason],
    linkedWarningId: '',
    sectors: [],
    authorName: item.authorName,
    farmerTitle: item.title.replace(/[.!?]+$/, ''),
    farmerAction: item.title.replace(/[.!?]+$/, ''),
    until: item.due.kind === 'season' ? item.due.season : item.due.kind === 'by' || item.due.kind === 'after' ? item.due.date : undefined,
    isDemo: false,
  };
}

/** Plain due wording: "by ...", "after ...", or "before next season". */
export function formatPlanDue(due: PlanAheadDue): string {
  if (due.kind === 'season') return due.season.toLowerCase().startsWith('before next season') ? 'before next season' : due.season;
  return `${due.kind === 'by' ? 'by' : 'after'} ${formatDayShort(due.date)}${due.time ? ` ${due.time}` : ''}`;
}

/** Items for a farmer: "All crops" or one of their crops (no crops set = everything). Dated items first. */
export function planItemsForCrops(items: PlanAheadItem[], crops: string[]): PlanAheadItem[] {
  // Dated items by date, then season items in season order
  const sortKey = (i: PlanAheadItem) =>
    i.due.kind === 'season' ? 1e15 + PLAN_SEASON_OPTIONS.indexOf(i.due.season) : parseDMY(i.due.date, i.due.time).getTime();
  return items
    .filter((i) => i.crop === PLAN_ALL_CROPS || crops.length === 0 || crops.includes(i.crop))
    .sort((a, b) => sortKey(a) - sortKey(b));
}

export const SECTORS_WATCH_LIST = [
  { name: 'Kinigi', isUserSector: true, reason: 'Volcanic foothill slope runoff' },
  { name: 'Busogo', isUserSector: false, reason: 'Hillside terraced plot overflow' },
  { name: 'Remera', isUserSector: false, reason: 'Terrace contour drainage seepage' },
  { name: 'Muhoza', isUserSector: false, reason: 'Low-lying volcanic depression ponding' },
];

export const SECTORS_LOW_LIST = [
  { name: 'Cyuve', reason: 'Well-drained volcanic ash soil structure' },
  { name: 'Gacaca', reason: 'Optimal field capacity & rapid percolation' },
  { name: 'Gashaki', reason: 'Stable lakeside topography with moderate runoff' },
  { name: 'Gataraga', reason: 'Standard hillside terraced infiltration rate' },
  { name: 'Kimonyi', reason: 'Protected foothill terrain' },
  { name: 'Muko', reason: 'Normal soil porosity & no pooling' },
  { name: 'Musanze', reason: 'Urban peripheral storm channels unobstructed' },
  { name: 'Nkotsi', reason: 'Low erosion hazard under present conditions' },
  { name: 'Nyange', reason: 'Standard terraced contour resistance' },
  { name: 'Rwaza', reason: 'Southern basin drainage flowing smoothly' },
  { name: 'Shingiro', reason: 'Upper foothill permeable volcanic cinder' },
];

/**
 * CROP RECORD — Single Source of Truth for crop stages on every page:
 * - Irish Potato: planted 05/09/2026 · now early vegetative (day 23) · tuber initiation mid-Oct · bulking Nov · harvest early Jan
 * - Climbing Beans: planted 12/09/2026 · now vegetative · staking early Oct · flowering and podding Nov · harvest mid-Dec to early Jan
 * - Maize: planted 20/09/2026 · now emergence · top-dress late Oct · harvest Feb
 */
// =========================================================================
// CROP PHASES — the farmer enters each crop's planting date (store field `cropPlantings`,
// Crop calendar → Crop phases); the crop growth model (simulated) turns days since planting
// into the stage, season progress, next stage and harvest window, all counted from NOW.
// =========================================================================
export const CROP_GROWTH_MODEL_LABEL = 'Crop growth model (simulated)';

/** Days after planting at which each stage starts, and the harvest window (simulated reference values). */
export const CROP_GROWTH_MODEL: Record<string, { stages: { name: string; fromDay: number }[]; harvestFromDay: number; harvestToDay: number }> = {
  'Irish Potato': {
    stages: [
      { name: 'Sprouting', fromDay: 0 },
      { name: 'Early growth', fromDay: 21 },
      { name: 'Tuber start', fromDay: 41 },
      { name: 'Tuber filling', fromDay: 56 },
      { name: 'Ripening', fromDay: 96 },
    ],
    harvestFromDay: 110,
    harvestToDay: 125,
  },
  'Climbing Beans': {
    stages: [
      { name: 'Coming up', fromDay: 0 },
      { name: 'Early growth', fromDay: 11 },
      { name: 'Flowering', fromDay: 41 },
      { name: 'Pod filling', fromDay: 56 },
      { name: 'Ripening', fromDay: 86 },
    ],
    harvestFromDay: 95,
    harvestToDay: 110,
  },
  Maize: {
    stages: [
      { name: 'Coming up', fromDay: 0 },
      { name: 'Early growth', fromDay: 15 },
      { name: 'Tasselling', fromDay: 71 },
      { name: 'Grain filling', fromDay: 91 },
      { name: 'Ripening', fromDay: 131 },
    ],
    harvestFromDay: 140,
    harvestToDay: 160,
  },
};

export const FARMER_DEMO_ACCOUNT_ID = 'acc-farmer-jb';

/** Crop plantings entered by farmers (store field `cropPlantings`). */
export const INITIAL_CROP_PLANTINGS: CropPlanting[] = [
  { id: 'plant-jb-potato', accountId: FARMER_DEMO_ACCOUNT_ID, crop: 'Irish Potato', plantedDate: '05/09/2026' },
  { id: 'plant-jb-beans', accountId: FARMER_DEMO_ACCOUNT_ID, crop: 'Climbing Beans', plantedDate: '12/09/2026' },
  { id: 'plant-jb-maize', accountId: FARMER_DEMO_ACCOUNT_ID, crop: 'Maize', plantedDate: '20/09/2026' },
];

function addDays(dmy: string, days: number): string {
  const d = parseDMY(dmy);
  return formatDMY(new Date(d.getFullYear(), d.getMonth(), d.getDate() + days));
}

export interface CropPhase {
  crop: string;
  plantedDate: string;
  /** Days since planting at NOW (negative = planting date is in the future). */
  day: number;
  stage: string;
  stages: { name: string; startDate: string; status: 'done' | 'now' | 'next' }[];
  nextStage?: { name: string; date: string };
  /** Share of the days from planting to the first harvest day (0–100). */
  progressPct: number;
  harvestFrom: string;
  harvestTo: string;
  isHarvestTime: boolean;
}

/** One crop on the farmer's Crop phases card. */
export interface FarmerCropPhase {
  crop: string;
  planting?: CropPlanting;
  phase: CropPhase | null;
  /** The officer's active advice or next plan-ahead item for this crop. */
  nextTodo?: string;
}

/** The crop growth model for one planting, counted from NOW. Null when the model has no data for the crop. */
export function computeCropPhase(planting: CropPlanting): CropPhase | null {
  const model = CROP_GROWTH_MODEL[planting.crop];
  if (!model) return null;
  const startOfToday = new Date(NOW_DATE.getFullYear(), NOW_DATE.getMonth(), NOW_DATE.getDate());
  const day = Math.round((startOfToday.getTime() - parseDMY(planting.plantedDate).getTime()) / 86400000);
  let current = -1;
  model.stages.forEach((st, i) => {
    if (day >= st.fromDay) current = i;
  });
  const stages = model.stages.map((st, i) => ({
    name: st.name,
    startDate: addDays(planting.plantedDate, st.fromDay),
    status: (i < current ? 'done' : i === current ? 'now' : 'next') as 'done' | 'now' | 'next',
  }));
  const next = stages[current + 1];
  return {
    crop: planting.crop,
    plantedDate: planting.plantedDate,
    day,
    stage: current >= 0 ? model.stages[current].name : 'Not planted yet',
    stages,
    nextStage: next ? { name: next.name, date: next.startDate } : undefined,
    progressPct: Math.max(0, Math.min(100, Math.round((day / model.harvestFromDay) * 100))),
    harvestFrom: addDays(planting.plantedDate, model.harvestFromDay),
    harvestTo: addDays(planting.plantedDate, model.harvestToDay),
    isHarvestTime: day >= model.harvestFromDay && day <= model.harvestToDay,
  };
}

// Seasonal calendar data for Musanze: 6 month cards (Sep–Feb, Sep highlighted)
export const MUSANZE_SEASON_CALENDAR_MONTHS = [
  {
    id: 'sep',
    month: 'September',
    shortMonth: 'Sep',
    year: '2026',
    isCurrent: true,
    activityTitle: 'Planting & emergence',
    crops: 'Irish Potato (05/09) · Beans (12/09) · Maize (20/09)',
    moistureStatus: 'Wet',
    actionAdvice: 'Spray potatoes today or Monday, not on Tuesday',
  },
  {
    id: 'oct',
    month: 'October',
    shortMonth: 'Oct',
    year: '2026',
    isCurrent: false,
    activityTitle: 'Vegetative growth & staking',
    crops: 'Tuber initiation mid-Oct · Staking beans · Maize top-dress',
    moistureStatus: 'Very wet',
    actionAdvice: 'Stake your beans. Put fertilizer on your maize',
  },
  {
    id: 'nov',
    month: 'November',
    shortMonth: 'Nov',
    year: '2026',
    isCurrent: false,
    activityTitle: 'Bulking & podding',
    crops: 'Potato tuber bulking · Bean flowering & podding',
    moistureStatus: 'Very wet',
    actionAdvice: 'Check potato leaves for dark spots',
  },
  {
    id: 'dec',
    month: 'December',
    shortMonth: 'Dec',
    year: '2026',
    isCurrent: false,
    activityTitle: 'Maturation & early harvest',
    crops: 'Bean harvest (mid-Dec) · Potato pre-harvest inspection',
    moistureStatus: 'Adequate',
    actionAdvice: 'Get drying sheets ready. Clean your store',
  },
  {
    id: 'jan',
    month: 'January',
    shortMonth: 'Jan',
    year: '2027',
    isCurrent: false,
    activityTitle: 'Main potato & bean harvest',
    crops: 'Potato harvest early Jan · Late bean clearing',
    moistureStatus: 'Dry',
    actionAdvice: 'Dig potatoes on dry, sunny mornings',
  },
  {
    id: 'feb',
    month: 'February',
    shortMonth: 'Feb',
    year: '2027',
    isCurrent: false,
    activityTitle: 'Maize harvest & Season B prep',
    crops: 'Maize harvest · Season B terraced land tilling',
    moistureStatus: 'Adequate',
    actionAdvice: 'Sort your harvest. Dig the field for next season',
  },
];

// Seasonal calendar overview for the dashboard card: Musanze season windows (reference dates).
// Status and progress are computed from NOW by computeSeasonPhases / windowProgress.
export const MUSANZE_SEASON_CALENDAR = {
  seasonName: 'Season 2026/27 A',
  plantingWindow: { label: 'Planting time', start: '15/09/2026', end: '10/10/2026' },
  harvestWindow: { label: 'Harvest time', start: '10/01/2027', end: '25/02/2027' },
  phases: [
    { name: 'Land preparation', start: '15/08/2026', end: '14/09/2026' },
    { name: 'Planting and sowing', start: '15/09/2026', end: '10/10/2026' },
    { name: 'Weeding and spraying', start: '15/10/2026', end: '20/11/2026' },
    { name: 'Pods and tubers fill', start: '25/11/2026', end: '30/12/2026' },
    { name: 'Harvest and storage', start: '10/01/2027', end: '25/02/2027' },
  ],
};

/** "15/09–10/10" style range. */
export function formatDayMonthRange(start: string, end: string): string {
  return `${start.slice(0, 5)}–${end.slice(0, 5)}`;
}

/** Share of a window that has passed at NOW (0–100). */
export function windowProgress(start: string, end: string): number {
  const s = parseDMY(start).getTime();
  const e = parseDMY(end, '23:59').getTime();
  return Math.max(0, Math.min(100, Math.round(((NOW_DATE.getTime() - s) / (e - s)) * 100)));
}

export type SeasonPhaseStatus = 'Done' | 'Now' | 'Coming';
export function seasonPhaseStatus(start: string, end: string): SeasonPhaseStatus {
  if (NOW_DATE.getTime() > parseDMY(end, '23:59').getTime()) return 'Done';
  if (NOW_DATE.getTime() >= parseDMY(start).getTime()) return 'Now';
  return 'Coming';
}

/** The home screen's one-line season summary, e.g. "Planting season is open, 52% passed". */
export function seasonOpenLine(): string {
  const w = MUSANZE_SEASON_CALENDAR.plantingWindow;
  const status = seasonPhaseStatus(w.start, w.end);
  if (status === 'Now') return `Planting time. Plant by ${formatDayShort(w.end)}.`;
  if (status === 'Coming') return `Planting starts ${formatDayShort(w.start)}.`;
  return 'Planting time is over.';
}

/** The forecast's source in a farmer's words: who made it and when, still marked simulated. */
export function plainForecastSource(source: string): string {
  const when = source.match(/\d{2}\/\d{2} \d{2}:\d{2}/)?.[0];
  const who = /^Uploaded by/i.test(source) ? 'from your officer' : 'updated';
  return when ? `Forecast ${who} ${when} (simulated)` : 'Forecast (simulated)';
}

/** The home hero's second line: how many things to do, never the first card again. */
export function homeTodoSentence(count: number): string {
  if (count === 0) return 'Nothing urgent today. Check your crops after rain.';
  return count === 1 ? 'You have 1 thing to do today.' : `You have ${count} things to do today.`;
}

/** The Alerts hero headline: how many dangers, in words. */
export function alertsHeadline(count: number): string {
  if (count === 0) return 'No danger for your farm right now';
  return count === 1 ? '1 danger for your farm right now' : `${count} dangers for your farm right now`;
}

// Initial user profile settings state
/**
 * Jean-Baptiste's sign-in account (`acc-farmer-jb` in rwandaAdminData.ts) is the ONE record
 * of who he is. Profile settings are derived from an account, never seeded separately.
 */
export function userSettingsFromAccount(
  account: UserAccount,
  base: UserProfileSettings = DEFAULT_FARMER_SETTINGS
): UserProfileSettings {
  return {
    ...base,
    fullName: account.fullName,
    phone: account.phone,
    email: account.email || '',
    preferredLanguage: account.preferredLanguage === 'en' ? 'English' : 'Kinyarwanda',
    district: account.district || 'Musanze',
    sector: account.farmerDetails?.sector || '',
    cell: account.farmerDetails?.cell || '',
    farmSizeHa: account.farmerDetails?.farmSizeHa ?? 0,
    cropsGrown: account.farmerDetails?.cropsGrown || [],
    cooperative: account.farmerDetails?.cooperative || 'None / Individual',
  };
}

// Defaults for every farmer; the account fields are overwritten by userSettingsFromAccount.
const DEFAULT_FARMER_SETTINGS: UserProfileSettings = {
  fullName: '',
  phone: '',
  email: '',
  preferredLanguage: 'Kinyarwanda',
  district: 'Musanze',
  sector: '',
  cell: '',
  farmSizeHa: 0,
  cropsGrown: [],
  cooperative: 'None / Individual',
  alertChannel: 'SMS',
  isSmsStopped: false,
  notifyEarlyWarnings: true,
  notifyCropAdvisories: true,
  notifyCalendarReminders: true,
  notifyCoopMessages: true,
  messageLanguage: 'Kinyarwanda',
};


export const INITIAL_USER_SETTINGS: UserProfileSettings = userSettingsFromAccount(
  INITIAL_USER_ACCOUNTS.find((a) => a.id === FARMER_DEMO_ACCOUNT_ID)!
);

// All 30 Districts of Rwanda
export const ALL_30_RWANDA_DISTRICTS = [
  'Musanze',
  'Burera',
  'Gicumbi',
  'Rulindo',
  'Gakenke',
  'Rubavu',
  'Nyabihu',
  'Rutsiro',
  'Karongi',
  'Ngororero',
  'Nyamasheke',
  'Rusizi',
  'Nyarugenge',
  'Gasabo',
  'Kicukiro',
  'Huye',
  'Gisagara',
  'Nyanza',
  'Ruhango',
  'Muhanga',
  'Kamonyi',
  'Nyamagabe',
  'Nyaruguru',
  'Nyagatare',
  'Gatsibo',
  'Kayonza',
  'Rwamagana',
  'Bugesera',
  'Ngoma',
  'Kirehe',
];

// Musanze sectors to cells mapping
export const MUSANZE_SECTORS_CELLS: Record<string, string[]> = {
  Kinigi: ['Bisoke', 'Kaguhu', 'Nyabigoma', 'Susa', 'Kampanga'],
  Muhoza: ['Kigombe', 'Cyivugiza', 'Mpenge', 'Ruhengeri'],
  Busogo: ['Gisesero', 'Sahara', 'Nyagisozi', 'Rwinzovu'],
  Remera: ['Murama', 'Gasiza', 'Ruvumu', 'Murambi'],
  Cyuve: ['Bukinanyana', 'Kabeza', 'Rwebeya', 'Kyenjojo'],
  Gacaca: ['Karwasa', 'Gakoro', 'Gasiza'],
  Gashaki: ['Kigabiro', 'Ndurumo', 'Rubindi'],
  Gataraga: ['Rubindi', 'Murambi', 'Rukore'],
  Kimonyi: ['Birira', 'Buruba', 'Kivumu'],
  Muko: ['Cyogo', 'Mbugangari', 'Songa'],
  Musanze: ['Garuka', 'Kabaya', 'Nyamagumba', 'Rwambogo'],
  Nkotsi: ['Bikara', 'Gashinga', 'Rwamiko'],
  Nyange: ['Kanyiranyenze', 'Ninda', 'Muhabura'],
  Rwaza: ['Bumara', 'Kabere', 'Nturo'],
  Shingiro: ['Basumba', 'Gakingo', 'Kibari', 'Mugari'],
};

export const RWANDA_DISTRICTS: DistrictData[] = [
  // NORTHERN PROVINCE
  {
    id: 'musanze',
    name: 'Musanze',
    province: 'Northern Province',
    risk: 'Watch',
    temp: '22°C',
    humidity: '78%',
    rainfall24h: 48,
    soilSaturation: 78,
    totalSectors: 15,
    affectedSectorsCount: 4,
    affectedSectorsList: ['Muhoza', 'Kinigi', 'Busogo', 'Remera'],
    isUserDistrict: true,
    svgPath: 'M 185,115 L 235,100 L 260,135 L 245,175 L 195,185 L 175,150 Z',
    labelCoord: { x: 215, y: 145 },
  },
  {
    id: 'burera',
    name: 'Burera',
    province: 'Northern Province',
    risk: 'High',
    temp: '20°C',
    humidity: '82%',
    rainfall24h: 52,
    soilSaturation: 84,
    totalSectors: 17,
    affectedSectorsCount: 7,
    affectedSectorsList: ['Rugarama', 'Cyanika', 'Kagogo', 'Nemba', 'Gitovu', 'Bungwe', 'Cyeru'],
    isUserDistrict: false,
    svgPath: 'M 235,100 L 305,80 L 325,120 L 290,150 L 260,135 Z',
    labelCoord: { x: 275, y: 115 },
  },
  {
    id: 'gakenke',
    name: 'Gakenke',
    province: 'Northern Province',
    risk: 'Watch',
    temp: '22°C',
    humidity: '76%',
    rainfall24h: 38,
    soilSaturation: 71,
    totalSectors: 19,
    affectedSectorsCount: 5,
    affectedSectorsList: ['Nemba', 'Busengo', 'Janja', 'Rushashi', 'Muzo'],
    isUserDistrict: false,
    svgPath: 'M 195,185 L 245,175 L 255,225 L 205,245 L 175,215 Z',
    labelCoord: { x: 215, y: 210 },
  },
  {
    id: 'rulindo',
    name: 'Rulindo',
    province: 'Northern Province',
    risk: 'Watch',
    temp: '22°C',
    humidity: '76%',
    rainfall24h: 35,
    soilSaturation: 69,
    totalSectors: 17,
    affectedSectorsCount: 3,
    affectedSectorsList: ['Bushoki', 'Buyoga', 'Ntarabana'],
    isUserDistrict: false,
    svgPath: 'M 255,160 L 310,150 L 315,215 L 255,225 Z',
    labelCoord: { x: 285, y: 185 },
  },
  {
    id: 'gicumbi',
    name: 'Gicumbi',
    province: 'Northern Province',
    risk: 'Low',
    temp: '21°C',
    humidity: '70%',
    rainfall24h: 18,
    soilSaturation: 62,
    totalSectors: 21,
    affectedSectorsCount: 1,
    affectedSectorsList: ['Byumba'],
    isUserDistrict: false,
    svgPath: 'M 305,80 L 375,90 L 370,165 L 310,150 L 325,120 Z',
    labelCoord: { x: 340, y: 125 },
  },

  // WESTERN PROVINCE
  {
    id: 'rubavu',
    name: 'Rubavu',
    province: 'Western Province',
    risk: 'Low',
    temp: '24°C',
    humidity: '72%',
    rainfall24h: 16,
    soilSaturation: 58,
    totalSectors: 12,
    affectedSectorsCount: 1,
    affectedSectorsList: ['Gisenyi'],
    isUserDistrict: false,
    svgPath: 'M 130,125 L 185,115 L 175,150 L 140,170 L 120,150 Z',
    labelCoord: { x: 150, y: 140 },
  },
  {
    id: 'nyabihu',
    name: 'Nyabihu',
    province: 'Western Province',
    risk: 'Watch',
    temp: '21°C',
    humidity: '80%',
    rainfall24h: 42,
    soilSaturation: 79,
    totalSectors: 12,
    affectedSectorsCount: 3,
    affectedSectorsList: ['Bigogwe', 'Jenda', 'Mukamira'],
    isUserDistrict: false,
    svgPath: 'M 140,170 L 175,150 L 195,185 L 175,215 L 135,210 Z',
    labelCoord: { x: 165, y: 185 },
  },
  {
    id: 'rutsiro',
    name: 'Rutsiro',
    province: 'Western Province',
    risk: 'Watch',
    temp: '22°C',
    humidity: '77%',
    rainfall24h: 31,
    soilSaturation: 70,
    totalSectors: 13,
    affectedSectorsCount: 2,
    affectedSectorsList: ['Gihango', 'Kivumu'],
    isUserDistrict: false,
    svgPath: 'M 115,200 L 175,215 L 165,270 L 105,255 Z',
    labelCoord: { x: 140, y: 235 },
  },
  {
    id: 'ngororero',
    name: 'Ngororero',
    province: 'Western Province',
    risk: 'High',
    temp: '22°C',
    humidity: '81%',
    rainfall24h: 44,
    soilSaturation: 82,
    totalSectors: 13,
    affectedSectorsCount: 5,
    affectedSectorsList: ['Muhanda', 'Kabaya', 'Sovu', 'Gatumba', 'Hindiro'],
    isUserDistrict: false,
    svgPath: 'M 175,215 L 215,225 L 210,285 L 165,270 Z',
    labelCoord: { x: 190, y: 250 },
  },
  {
    id: 'karongi',
    name: 'Karongi',
    province: 'Western Province',
    risk: 'Low',
    temp: '24°C',
    humidity: '68%',
    rainfall24h: 14,
    soilSaturation: 59,
    totalSectors: 13,
    affectedSectorsCount: 1,
    affectedSectorsList: ['Rubengera'],
    isUserDistrict: false,
    svgPath: 'M 95,255 L 165,270 L 155,335 L 85,320 Z',
    labelCoord: { x: 125, y: 295 },
  },
  {
    id: 'nyamasheke',
    name: 'Nyamasheke',
    province: 'Western Province',
    risk: 'Low',
    temp: '22°C',
    humidity: '72%',
    rainfall24h: 19,
    soilSaturation: 61,
    totalSectors: 15,
    affectedSectorsCount: 1,
    affectedSectorsList: ['Kagano'],
    isUserDistrict: false,
    svgPath: 'M 75,325 L 145,335 L 130,410 L 65,395 Z',
    labelCoord: { x: 105, y: 365 },
  },
  {
    id: 'rusizi',
    name: 'Rusizi',
    province: 'Western Province',
    risk: 'Low',
    temp: '25°C',
    humidity: '65%',
    rainfall24h: 12,
    soilSaturation: 54,
    totalSectors: 18,
    affectedSectorsCount: 0,
    affectedSectorsList: [],
    isUserDistrict: false,
    svgPath: 'M 55,395 L 130,410 L 115,475 L 45,465 Z',
    labelCoord: { x: 85, y: 435 },
  },

  // KIGALI CITY
  {
    id: 'nyarugenge',
    name: 'Nyarugenge',
    province: 'Kigali City',
    risk: 'Low',
    temp: '26°C',
    humidity: '62%',
    rainfall24h: 8,
    soilSaturation: 51,
    totalSectors: 10,
    affectedSectorsCount: 0,
    affectedSectorsList: [],
    isUserDistrict: false,
    svgPath: 'M 290,250 L 315,240 L 320,270 L 295,275 Z',
    labelCoord: { x: 305, y: 260 },
  },
  {
    id: 'gasabo',
    name: 'Gasabo',
    province: 'Kigali City',
    risk: 'Low',
    temp: '25°C',
    humidity: '64%',
    rainfall24h: 10,
    soilSaturation: 53,
    totalSectors: 15,
    affectedSectorsCount: 1,
    affectedSectorsList: ['Jabana'],
    isUserDistrict: false,
    svgPath: 'M 315,215 L 360,210 L 365,260 L 320,270 L 315,240 Z',
    labelCoord: { x: 338, y: 240 },
  },
  {
    id: 'kicukiro',
    name: 'Kicukiro',
    province: 'Kigali City',
    risk: 'Low',
    temp: '26°C',
    humidity: '63%',
    rainfall24h: 9,
    soilSaturation: 52,
    totalSectors: 10,
    affectedSectorsCount: 0,
    affectedSectorsList: [],
    isUserDistrict: false,
    svgPath: 'M 320,270 L 365,260 L 360,300 L 315,305 Z',
    labelCoord: { x: 340, y: 285 },
  },

  // SOUTHERN PROVINCE
  {
    id: 'kamonyi',
    name: 'Kamonyi',
    province: 'Southern Province',
    risk: 'Low',
    temp: '25°C',
    humidity: '66%',
    rainfall24h: 15,
    soilSaturation: 57,
    totalSectors: 12,
    affectedSectorsCount: 1,
    affectedSectorsList: ['Runda'],
    isUserDistrict: false,
    svgPath: 'M 255,225 L 290,250 L 295,305 L 250,295 Z',
    labelCoord: { x: 270, y: 265 },
  },
  {
    id: 'muhanga',
    name: 'Muhanga',
    province: 'Southern Province',
    risk: 'Watch',
    temp: '22°C',
    humidity: '75%',
    rainfall24h: 32,
    soilSaturation: 68,
    totalSectors: 12,
    affectedSectorsCount: 2,
    affectedSectorsList: ['Cyeza', 'Nyamabuye'],
    isUserDistrict: false,
    svgPath: 'M 210,235 L 255,225 L 250,295 L 205,305 Z',
    labelCoord: { x: 230, y: 265 },
  },
  {
    id: 'ruhango',
    name: 'Ruhango',
    province: 'Southern Province',
    risk: 'Low',
    temp: '24°C',
    humidity: '68%',
    rainfall24h: 16,
    soilSaturation: 59,
    totalSectors: 9,
    affectedSectorsCount: 0,
    affectedSectorsList: [],
    isUserDistrict: false,
    svgPath: 'M 205,305 L 265,295 L 260,350 L 200,355 Z',
    labelCoord: { x: 232, y: 325 },
  },
  {
    id: 'nyanza',
    name: 'Nyanza',
    province: 'Southern Province',
    risk: 'Low',
    temp: '25°C',
    humidity: '64%',
    rainfall24h: 14,
    soilSaturation: 56,
    totalSectors: 10,
    affectedSectorsCount: 0,
    affectedSectorsList: [],
    isUserDistrict: false,
    svgPath: 'M 200,355 L 260,350 L 255,405 L 195,405 Z',
    labelCoord: { x: 228, y: 380 },
  },
  {
    id: 'huye',
    name: 'Huye',
    province: 'Southern Province',
    risk: 'Low',
    temp: '24°C',
    humidity: '67%',
    rainfall24h: 18,
    soilSaturation: 60,
    totalSectors: 14,
    affectedSectorsCount: 1,
    affectedSectorsList: ['Tumba'],
    isUserDistrict: false,
    svgPath: 'M 195,405 L 255,405 L 245,465 L 185,460 Z',
    labelCoord: { x: 220, y: 435 },
  },
  {
    id: 'gisagara',
    name: 'Gisagara',
    province: 'Southern Province',
    risk: 'Low',
    temp: '25°C',
    humidity: '65%',
    rainfall24h: 15,
    soilSaturation: 58,
    totalSectors: 13,
    affectedSectorsCount: 0,
    affectedSectorsList: [],
    isUserDistrict: false,
    svgPath: 'M 245,405 L 295,405 L 285,480 L 240,470 Z',
    labelCoord: { x: 265, y: 440 },
  },
  {
    id: 'nyamagabe',
    name: 'Nyamagabe',
    province: 'Southern Province',
    risk: 'Watch',
    temp: '20°C',
    humidity: '79%',
    rainfall24h: 36,
    soilSaturation: 75,
    totalSectors: 17,
    affectedSectorsCount: 3,
    affectedSectorsList: ['Gasaka', 'Kitabi', 'Tare'],
    isUserDistrict: false,
    svgPath: 'M 145,335 L 205,330 L 195,410 L 130,410 Z',
    labelCoord: { x: 170, y: 370 },
  },
  {
    id: 'nyaruguru',
    name: 'Nyaruguru',
    province: 'Southern Province',
    risk: 'High',
    temp: '19°C',
    humidity: '84%',
    rainfall24h: 46,
    soilSaturation: 83,
    totalSectors: 14,
    affectedSectorsCount: 5,
    affectedSectorsList: ['Kibeho', 'Munini', 'Mata', 'Busanze', 'Nyabimata'],
    isUserDistrict: false,
    svgPath: 'M 130,410 L 185,410 L 175,485 L 115,475 Z',
    labelCoord: { x: 150, y: 445 },
  },

  // EASTERN PROVINCE
  {
    id: 'nyagatare',
    name: 'Nyagatare',
    province: 'Eastern Province',
    risk: 'Low',
    temp: '27°C',
    humidity: '55%',
    rainfall24h: 6,
    soilSaturation: 44,
    totalSectors: 14,
    affectedSectorsCount: 0,
    affectedSectorsList: [],
    isUserDistrict: false,
    svgPath: 'M 375,80 L 475,70 L 490,150 L 415,160 L 370,140 Z',
    labelCoord: { x: 430, y: 110 },
  },
  {
    id: 'gatsibo',
    name: 'Gatsibo',
    province: 'Eastern Province',
    risk: 'Low',
    temp: '26°C',
    humidity: '59%',
    rainfall24h: 9,
    soilSaturation: 48,
    totalSectors: 14,
    affectedSectorsCount: 0,
    affectedSectorsList: [],
    isUserDistrict: false,
    svgPath: 'M 370,140 L 415,160 L 490,150 L 480,225 L 390,215 L 365,185 Z',
    labelCoord: { x: 425, y: 185 },
  },
  {
    id: 'kayonza',
    name: 'Kayonza',
    province: 'Eastern Province',
    risk: 'Low',
    temp: '26°C',
    humidity: '61%',
    rainfall24h: 11,
    soilSaturation: 50,
    totalSectors: 12,
    affectedSectorsCount: 0,
    affectedSectorsList: [],
    isUserDistrict: false,
    svgPath: 'M 390,215 L 480,225 L 530,305 L 430,315 L 380,270 Z',
    labelCoord: { x: 450, y: 265 },
  },
  {
    id: 'rwamagana',
    name: 'Rwamagana',
    province: 'Eastern Province',
    risk: 'Low',
    temp: '25°C',
    humidity: '64%',
    rainfall24h: 12,
    soilSaturation: 52,
    totalSectors: 14,
    affectedSectorsCount: 1,
    affectedSectorsList: ['Muhazi'],
    isUserDistrict: false,
    svgPath: 'M 355,210 L 395,210 L 380,270 L 340,265 Z',
    labelCoord: { x: 368, y: 238 },
  },
  {
    id: 'bugesera',
    name: 'Bugesera',
    province: 'Eastern Province',
    risk: 'Low',
    temp: '27°C',
    humidity: '58%',
    rainfall24h: 7,
    soilSaturation: 46,
    totalSectors: 15,
    affectedSectorsCount: 0,
    affectedSectorsList: [],
    isUserDistrict: false,
    svgPath: 'M 295,305 L 380,290 L 395,385 L 310,380 Z',
    labelCoord: { x: 345, y: 340 },
  },
  {
    id: 'ngoma',
    name: 'Ngoma',
    province: 'Eastern Province',
    risk: 'Low',
    temp: '26°C',
    humidity: '63%',
    rainfall24h: 13,
    soilSaturation: 53,
    totalSectors: 14,
    affectedSectorsCount: 0,
    affectedSectorsList: [],
    isUserDistrict: false,
    svgPath: 'M 380,290 L 435,285 L 440,370 L 385,370 Z',
    labelCoord: { x: 410, y: 330 },
  },
  {
    id: 'kirehe',
    name: 'Kirehe',
    province: 'Eastern Province',
    risk: 'Low',
    temp: '27°C',
    humidity: '56%',
    rainfall24h: 8,
    soilSaturation: 47,
    totalSectors: 12,
    affectedSectorsCount: 0,
    affectedSectorsList: [],
    isUserDistrict: false,
    svgPath: 'M 435,285 L 530,305 L 515,410 L 440,370 Z',
    labelCoord: { x: 475, y: 350 },
  },
];

/**
 * ============================================================================
 * AGRICULTURAL OFFICER DATA MODULE (src/data/musanzeData.ts)
 * District: Musanze
 * Officer: Claudine Mukamana (CM)
 * NOW = Mon 28/09/2026 14:00
 * ============================================================================
 */

export const OFFICER_DATA: OfficerData = {
  profile: {
    initials: 'CM',
    fullName: 'Claudine Mukamana',
    roleTitle: 'Agricultural Officer · Musanze',
    district: 'Musanze',
    bellCount: 3,
  },
  heroBadge: 'Musanze District · Agricultural Officer',
  heroPhoto: officerHeroImg,
};

/**
 * ============================================================================
 * MODULE 6: WARNINGS DATA (Active, History, Threshold Rules, Crop Risk Mapping)
 * ============================================================================
 */

export const INITIAL_WARNINGS: WarningItem[] = [
  {
    id: 'alert-rain',
    title: 'Heavy Rain Influx',
    severity: 'Watch',
    level: 'Watch',
    category: 'Weather · Excess rain',
    riskType: 'Excess rain',
    riskGroup: 'weather',
    affectedArea: 'Kinigi, Busogo, Remera',
    area: 'Kinigi, Busogo, Remera',
    sectors: ['Kinigi', 'Busogo', 'Remera'],
    crops: ['Climbing Beans', 'Irish Potato', 'Maize'],
    timeframe: 'Heavy rain on Tuesday',
    startsAt: '29/09/2026 02:00',
    endsAt: '29/09/2026 14:00',
    sourceRule: 'Auto-generated · Rule: rain over 40 mm in 24 h',
    recommendedActions: [
      'Clear drainage channels before Tuesday.',
      'Strengthen bean stakes today.',
      'Wait to add fertilizer until the soil drains.',
    ],
    confirmedByReports: true,
    issuedAt: '28/09 13:40',
    timestamp: '13:35 (25 min ago)',
    status: 'Active',
    farmerTitle: 'Heavy rain coming Tuesday.',
    farmerAction: 'Clear your drains before Tuesday.',
    until: 'Tuesday',
    messageEn: 'Heavy rain is coming on Tuesday. Clear your drains and do not spray.',
    messageRw: 'Imvura nyinshi iteganyijwe kuwa kabiri. Sukura imiyoboro y amazi kandi wirinde gutera imiti.',
  },
  {
    id: 'alert-blight',
    title: 'Late Blight Threat',
    severity: 'High',
    level: 'High',
    category: 'Crop disease',
    riskType: 'Pest / disease',
    riskGroup: 'pest_disease',
    affectedArea: 'Irish Potato plots · Muhoza & Kinigi',
    area: 'Irish Potato plots · Muhoza & Kinigi',
    sectors: ['Kinigi', 'Muhoza'],
    crops: ['Irish Potato'],
    timeframe: 'Next 48–72 hours',
    startsAt: '28/09/2026 13:00',
    endsAt: '01/10/2026 13:00',
    sourceRule: 'Auto-generated · Rule: humidity 85%+ for 48 h (Irish potato)',
    recommendedActions: [
      'Spray today or Monday, before the rain.',
      'Do not spray on Tuesday.',
      'Check leaves for dark spots on Wednesday.',
      'Clean your sprayer before use.',
    ],
    confirmedByReports: true,
    issuedAt: '28/09 13:00',
    timestamp: '13:00 (1h ago)',
    status: 'Active',
    farmerTitle: 'Your potatoes may get disease.',
    farmerAction: 'Spray today or Monday. Do not spray on Tuesday, the rain will wash it off.',
    until: 'Monday',
    messageEn: 'Late blight risk is high. Spray today or Monday. Do not spray on Tuesday.',
    messageRw: 'Icyorezo cya Kinigi mu birayi kiregereje muri Kinigi na Muhoza. Tera imiti uyu munsi cyangwa kuwa mbere. Ntutere imiti kuwa kabiri.',
  },
  {
    id: 'alert-wind',
    title: 'Strong Ridge Winds',
    severity: 'Watch',
    level: 'Watch',
    category: 'Weather · Excess rain',
    riskType: 'Excess rain',
    riskGroup: 'weather',
    affectedArea: 'Remera',
    area: 'Remera',
    sectors: ['Remera'],
    timeframe: 'Passed 26/09',
    issuedDate: '25/09',
    endedDate: '26/09',
    timestamp: '26/09',
    confirmedByReports: true,
    sourceRule: 'Wind gust sensor > 45 km/h on volcanic ridge',
    recommendedActions: ['Tie climbing bean trellises', 'Secure nursery shelters'],
    status: 'Expired',
  },
  {
    id: 'alert-runoff',
    title: 'Terrace Runoff',
    severity: 'Watch',
    level: 'Watch',
    category: 'Weather · Excess rain',
    riskType: 'Excess rain',
    riskGroup: 'weather',
    affectedArea: 'Kinigi',
    area: 'Kinigi',
    sectors: ['Kinigi'],
    crops: ['Irish Potato', 'Climbing Beans'],
    timeframe: 'Cleared 25/09',
    issuedDate: '24/09',
    endedDate: '25/09',
    timestamp: '25/09',
    confirmedByReports: true,
    sourceRule: 'Rainfall intensity > 20 mm/hr',
    recommendedActions: ['Deepen diversion ditches', 'Inspect lower slope bunds'],
    status: 'Expired',
  },
  {
    id: 'hist-3',
    title: 'Early-season dry spell',
    severity: 'Watch',
    level: 'Watch',
    category: 'Weather · Dry spell',
    riskType: 'Dry spell',
    riskGroup: 'weather',
    affectedArea: 'All sectors',
    area: 'All sectors',
    sectors: ['Kinigi', 'Busogo', 'Remera', 'Muhoza', 'Musanze', 'Cyuve', 'Gataraga', 'Gacaca', 'Nyange', 'Muko', 'Shingiro', 'Gashaki', 'Kimonyi', 'Rwaza', 'Nkotsi'],
    timeframe: '01/09 – 08/09',
    issuedDate: '01/09',
    endedDate: '08/09',
    timestamp: '08/09',
    confirmedByReports: false,
    sourceRule: '7+ consecutive dry days post planting onset',
    recommendedActions: ['Mulch exposed potato mounds', 'Hold off unshaded sowing'],
    status: 'Expired',
  },
];

// =========================================================================
// RISK TYPES — the officer picks one when issuing a warning and can add their own.
// Only weather types raise sector climate risk.
// =========================================================================
export const RISK_TYPE_GROUP_LABELS: Record<RiskTypeGroup, string> = {
  weather: 'Weather',
  pest_disease: 'Pest and disease',
};

export const INITIAL_RISK_TYPES: RiskTypeItem[] = [
  { id: 'rt-excess-rain', name: 'Excess rain', group: 'weather', isCustom: false },
  { id: 'rt-pest-disease', name: 'Pest / disease', group: 'pest_disease', isCustom: false },
  { id: 'rt-dry-spell', name: 'Dry spell', group: 'weather', isCustom: false },
  { id: 'rt-temperature', name: 'Temperature', group: 'weather', isCustom: false },
];

/** Category label stored on a warning ("Weather · Excess rain", "Pest and disease · Fall armyworm"). */
export function warningCategoryFor(type: RiskTypeItem): string {
  if (type.id === 'rt-pest-disease') return 'Crop disease';
  return `${RISK_TYPE_GROUP_LABELS[type.group]} · ${type.name}`;
}

/** Only weather warnings change climate risk; pest and disease warnings never do. */
export function isWeatherWarning(w: WarningItem): boolean {
  return w.riskGroup === 'weather';
}

export function warningCoversSector(w: WarningItem, sector: string): boolean {
  return w.sectors.includes(sector) || w.sectors.includes('All sectors');
}

// =========================================================================
// SECTOR REGISTER — registered farmers per sector, owned by the administrator
// (Users & access → Sector register). Every farmer count is read from here.
// =========================================================================
const SECTOR_REGISTER_SEED: [string, number][] = [
  ['Kinigi', 620],
  ['Busogo', 540],
  ['Remera', 480],
  ['Muhoza', 410],
  ['Musanze', 220],
  ['Cyuve', 210],
  ['Gataraga', 195],
  ['Gacaca', 190],
  ['Nyange', 190],
  ['Muko', 185],
  ['Shingiro', 185],
  ['Gashaki', 180],
  ['Kimonyi', 175],
  ['Rwaza', 175],
  ['Nkotsi', 165],
];

export const INITIAL_SECTOR_REGISTER: SectorRegisterEntry[] = SECTOR_REGISTER_SEED.map(([sector, farmers]) => ({
  sector,
  farmers,
  updatedAt: '21/09/2026 09:00',
  updatedBy: 'Grace Ingabire',
}));

export function registeredFarmers(register: SectorRegisterEntry[], sector: string): number {
  return register.find((r) => r.sector === sector)?.farmers ?? 0;
}

export function totalRegisteredFarmers(register: SectorRegisterEntry[]): number {
  return register.reduce((sum, r) => sum + r.farmers, 0);
}

// =========================================================================
// WARNING DELIVERY — stored per warning and sector; every total is computed
// =========================================================================
export const DELIVERY_CHANNELS: ChannelDelivery['channel'][] = ['SMS', 'Voice', 'In-app'];
/** Share of farmers reached by each channel when all three are on (as Heavy Rain Influx: 82 · 7 · 11). */
const CHANNEL_SHARE: Record<ChannelDelivery['channel'], number> = { SMS: 0.82, Voice: 0.07, 'In-app': 0.11 };
/** Simulated delivery rate per channel for warnings issued in the demo. */
export const SIMULATED_DELIVERY_RATE: Record<ChannelDelivery['channel'], number> = {
  SMS: 0.98,
  Voice: 0.93,
  'In-app': 1,
};

/** Split `total` across `weights` so the parts are whole numbers that add up exactly (largest remainder). */
function splitByWeight(total: number, weights: number[]): number[] {
  const sum = weights.reduce((a, b) => a + b, 0);
  if (sum === 0) return weights.map(() => 0);
  const raw = weights.map((w) => (total * w) / sum);
  const parts = raw.map(Math.floor);
  let left = total - parts.reduce((a, b) => a + b, 0);
  raw
    .map((r, i) => ({ i, rem: r - Math.floor(r) }))
    .sort((a, b) => b.rem - a.rem)
    .forEach(({ i }) => {
      if (left > 0) {
        parts[i] += 1;
        left -= 1;
      }
    });
  return parts;
}

/** Delivery records for a warning sent now: every registered farmer in each sector, split over the chosen channels. */
export function buildWarningDeliveries(
  warningId: string,
  sectors: string[],
  register: SectorRegisterEntry[],
  enabled: ChannelDelivery['channel'][]
): WarningSectorDelivery[] {
  const channels = DELIVERY_CHANNELS.filter((c) => enabled.includes(c));
  return sectors.map((sector) => {
    const farmers = registeredFarmers(register, sector);
    const sent = splitByWeight(farmers, channels.map((c) => CHANNEL_SHARE[c]));
    return {
      warningId,
      sector,
      channels: channels.map((channel, i) => ({
        channel,
        sent: sent[i],
        delivered: Math.round(sent[i] * SIMULATED_DELIVERY_RATE[channel]),
      })),
      acknowledged: 0,
    };
  });
}

function percentOf(part: number, whole: number): number {
  return whole > 0 ? Math.round((part / whole) * 100) : 0;
}

/** A warning with its delivery totals, channel split and per-sector acknowledgement computed from the records. */
export function withDeliveryTotals(w: WarningItem, deliveries: WarningSectorDelivery[]): WarningItem {
  const rows = deliveries.filter((d) => d.warningId === w.id);
  if (rows.length === 0) return w;
  const channels: ChannelDelivery[] = DELIVERY_CHANNELS.flatMap((channel) => {
    const parts = rows.flatMap((r) => r.channels.filter((c) => c.channel === channel));
    if (parts.length === 0) return [];
    const sent = parts.reduce((s, c) => s + c.sent, 0);
    const delivered = parts.reduce((s, c) => s + c.delivered, 0);
    return [{ channel, sent, delivered, failed: sent - delivered }];
  });
  const sectorBreakdown: SectorDeliveryBreakdown[] = rows.map((r) => {
    const sent = r.channels.reduce((s, c) => s + c.sent, 0);
    return { sector: r.sector, acknowledgedCount: r.acknowledged, totalCount: sent, percentage: percentOf(r.acknowledged, sent) };
  });
  const totalSent = channels.reduce((s, c) => s + c.sent, 0);
  const totalAcknowledged = rows.reduce((s, r) => s + r.acknowledged, 0);
  return {
    ...w,
    channels,
    sectorBreakdown,
    totalSent,
    totalDelivered: channels.reduce((s, c) => s + c.delivered, 0),
    totalAcknowledged,
    unacknowledgedCount: totalSent - totalAcknowledged,
    acknowledgedPct: percentOf(totalAcknowledged, totalSent),
    farmersReached: totalSent,
  };
}

/** The reminder sent for a warning: to everyone, or the call to one sector. */
export function findReminder(reminders: WarningReminder[], warningId: string, sector?: string): WarningReminder | undefined {
  return reminders.find(
    (r) => r.warningId === warningId && (sector ? r.kind === 'call' && r.sectors.includes(sector) : r.kind === 'all')
  );
}

/** "1 of 2 farmers said this helped", or null while nobody has answered. */
export function adviceFeedbackLine(adviceId: string, feedback: AdviceFeedback[]): string | null {
  const answers = feedback.filter((f) => f.adviceId === adviceId);
  if (answers.length === 0) return null;
  const yes = answers.filter((f) => f.helpful).length;
  return `${yes} of ${answers.length} ${answers.length === 1 ? 'farmer' : 'farmers'} said this helped`;
}

/** Every warning by sector as a CSV file: who got it, who confirmed it, who was reminded. */
export function warningsToCsv(warnings: WarningItem[], reminders: WarningReminder[]): string {
  const head = ['Warning', 'Level', 'Type', 'Status', 'When', 'Issued', 'Sector', 'Farmers sent to', 'Confirmed', 'Confirmed %', 'Not confirmed', 'Reminders sent'];
  const rows = warnings.flatMap((w) =>
    (w.sectorBreakdown ?? []).map((b) => [
      w.title,
      w.severity,
      w.riskType ?? '',
      w.status === 'Active' ? 'Active' : 'Ended',
      w.timeframe,
      w.issuedAt ?? w.issuedDate ?? '',
      b.sector,
      b.totalCount,
      b.acknowledgedCount,
      b.percentage,
      b.totalCount - b.acknowledgedCount,
      reminders.filter((r) => r.warningId === w.id && r.sectors.includes(b.sector)).length,
    ])
  );
  return [head, ...rows].map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
}

/** Seed plan: farmers reached and acknowledged per sector, plus channel totals where they were recorded. */
function seedDeliveries(
  warningId: string,
  sectors: { sector: string; sent: number; acknowledged: number }[],
  channelTotals?: { SMS: [number, number]; Voice: [number, number] }
): WarningSectorDelivery[] {
  const weights = sectors.map((s) => s.sent);
  const total = weights.reduce((a, b) => a + b, 0);
  const smsTotal = channelTotals ? channelTotals.SMS : null;
  const voiceTotal = channelTotals ? channelTotals.Voice : null;
  const split = computeChannelSplit(total);
  const smsSent = splitByWeight(smsTotal ? smsTotal[0] : split.sms, weights);
  const voiceSent = splitByWeight(voiceTotal ? voiceTotal[0] : split.voice, weights);
  const smsDelivered = smsTotal ? splitByWeight(smsTotal[1], smsSent) : smsSent.map((n) => Math.round(n * SIMULATED_DELIVERY_RATE.SMS));
  const voiceDelivered = voiceTotal
    ? splitByWeight(voiceTotal[1], voiceSent)
    : voiceSent.map((n) => Math.round(n * SIMULATED_DELIVERY_RATE.Voice));
  return sectors.map((s, i) => {
    const inApp = s.sent - smsSent[i] - voiceSent[i];
    return {
      warningId,
      sector: s.sector,
      channels: [
        { channel: 'SMS', sent: smsSent[i], delivered: smsDelivered[i] },
        { channel: 'Voice', sent: voiceSent[i], delivered: voiceDelivered[i] },
        { channel: 'In-app', sent: inApp, delivered: inApp },
      ],
      acknowledged: s.acknowledged,
    };
  });
}

const DRY_SPELL_ACKNOWLEDGED = 2142;

export const INITIAL_WARNING_DELIVERIES: WarningSectorDelivery[] = [
  // Heavy Rain Influx: 1,640 farmers in three sectors, 1,061 acknowledged
  ...seedDeliveries(
    'alert-rain',
    [
      { sector: 'Kinigi', sent: 620, acknowledged: 484 },
      { sector: 'Busogo', sent: 540, acknowledged: 222 },
      { sector: 'Remera', sent: 480, acknowledged: 355 },
    ],
    { SMS: [1350, 1320], Voice: [120, 112] }
  ),
  // Late Blight Threat: Irish potato growers only (690), 402 acknowledged
  ...seedDeliveries(
    'alert-blight',
    [
      { sector: 'Kinigi', sent: 380, acknowledged: 231 },
      { sector: 'Muhoza', sent: 310, acknowledged: 171 },
    ],
    { SMS: [560, 545], Voice: [60, 56] }
  ),
  ...seedDeliveries('alert-wind', [{ sector: 'Remera', sent: 480, acknowledged: 317 }]),
  ...seedDeliveries('alert-runoff', [{ sector: 'Kinigi', sent: 620, acknowledged: 440 }]),
  ...seedDeliveries(
    'hist-3',
    (() => {
      const ack = splitByWeight(DRY_SPELL_ACKNOWLEDGED, SECTOR_REGISTER_SEED.map(([, n]) => n));
      return SECTOR_REGISTER_SEED.map(([sector, sent], i) => ({ sector, sent, acknowledged: ack[i] }));
    })()
  ),
];

// =========================================================================
// OFFICER DASHBOARD — sector overview and "Needs your attention", computed
// =========================================================================
export const FIELD_REPORT_WINDOW_DAYS = 7;

/** The four report types farmers choose from, in display order. */
export const REPORT_TYPES: ReportItem['type'][] = ['Rainfall', 'Flood / damage', 'Crop condition', 'Pest / disease', 'Other'];

/** Things farmers often report, one tap each in the report form (they can also type their own words). */
export const REPORT_QUICK_PHRASES: Record<ReportItem['type'], string[]> = {
  Rainfall: ['Light rain', 'Heavy rain', 'Rain all night', 'Hail', 'No rain for days'],
  'Flood / damage': ['Water standing in my field', 'Soil washed away', 'Plants knocked over', 'Landslide near my field'],
  'Crop condition': ['Leaves turning yellow', 'Plants are wilting', 'Seeds did not come up', 'Plants growing well'],
  'Pest / disease': ['Dark spots on potato leaves', 'Insects on the leaves', 'Leaves eaten by worms', 'Rotting stems'],
  Other: [],
};

/** A report's type as people read it: the farmer's own words for 'Other' reports. */
export function reportTypeLabel(r: Pick<ReportItem, 'type' | 'otherType'>): string {
  return r.type === 'Other' && r.otherType ? r.otherType : r.type;
}

/** Start of the current season (first day of land preparation in the season calendar). */
export const SEASON_START_DATE = MUSANZE_SEASON_CALENDAR.phases[0].start;

/** Reports dated on or after the season start (report dates are "DD/MM HH:MM" in NOW's year). */
export function reportsThisSeason(reports: ReportItem[]): ReportItem[] {
  const start = parseDMY(SEASON_START_DATE).getTime();
  return reports.filter((r) => parseDMY(`${r.date.slice(0, 5)}/${NOW_DATE.getFullYear()}`).getTime() >= start);
}

/** "DD/MM HH:MM" for NOW, the format reports use. */
export function nowReportStamp(): string {
  return `${NOW.dateFormatted.slice(0, 5)} ${NOW.timeFormatted}`;
}

/** Reports dated within the last `days` days of NOW (report dates are "DD/MM HH:MM" in 2026). */
export function reportsInLastDays(reports: ReportItem[], days: number = FIELD_REPORT_WINDOW_DAYS): ReportItem[] {
  return reports.filter((r) => {
    const d = daysBeforeNow(`${r.date.slice(0, 5)}/${NOW_DATE.getFullYear()}`);
    return d >= 0 && d <= days;
  });
}

/**
 * One row per sector: climate risk, active warnings, farmers (register), reports in the last 7 days
 * and acknowledgement per warning (delivery records). Highest risk first, then register order.
 * `activeWarnings` must already carry delivery totals (`withDeliveryTotals`).
 */
export function computeSectorOverview(
  register: SectorRegisterEntry[],
  activeWarnings: WarningItem[],
  reports: ReportItem[],
  forecastRisk: Record<string, RiskLevel>
): SectorOverviewItem[] {
  const recent = reportsInLastDays(reports);
  return register
    .map((entry, order) => {
      const covering = activeWarnings.filter((w) => w.status === 'Active' && warningCoversSector(w, entry.sector));
      return {
        order,
        row: {
          name: entry.sector,
          risk: computeSectorClimateRisk(entry.sector, activeWarnings, forecastRisk),
          farmersCount: entry.farmers,
          reports7Days: recent.filter((r) => r.sector === entry.sector).length,
          warnings: covering.map((w) => ({ id: w.id, title: w.title, level: w.severity, riskType: w.riskType })),
          acknowledgement: covering.flatMap((w) => {
            const b = w.sectorBreakdown?.find((s) => s.sector === entry.sector);
            return b
              ? [{ warningId: w.id, warningTitle: w.title, level: w.severity, acknowledged: b.acknowledgedCount, sent: b.totalCount, pct: b.percentage }]
              : [];
          }),
        } as SectorOverviewItem,
      };
    })
    .sort((a, b) => RISK_LEVEL_WEIGHT[b.row.risk] - RISK_LEVEL_WEIGHT[a.row.risk] || a.order - b.order)
    .map((x) => x.row);
}

/**
 * "Needs your attention": sectors where fewer than half acknowledged an active warning (once replies
 * have started), then pest and disease reports still waiting for review, newest first.
 */
export function computeOfficerAttention(activeWarnings: WarningItem[], reports: ReportItem[]): OfficerAttentionItem[] {
  const lowResponse: OfficerAttentionItem[] = activeWarnings
    .filter((w) => w.status === 'Active' && (w.totalAcknowledged ?? 0) > 0)
    .flatMap((w) =>
      (w.sectorBreakdown || [])
        .filter((b) => b.totalCount > 0 && b.percentage < LOW_RESPONSE_PCT)
        .map((b) => ({
          id: `low-${w.id}-${b.sector}`,
          kind: 'low_response' as const,
          level: w.severity,
          title: `${b.sector}: only ${b.percentage}% acknowledged ${w.title}`,
          caption: `${(b.totalCount - b.acknowledgedCount).toLocaleString()} farmers have not acknowledged it yet`,
          unacknowledged: b.totalCount - b.acknowledgedCount,
          pct: b.percentage,
        }))
    )
    .sort((a, b) => a.pct - b.pct)
    .map(({ pct: _pct, ...item }) => item);

  const pestReports: OfficerAttentionItem[] = reports
    .filter((r) => r.status === 'Under review' && r.type === 'Pest / disease')
    .sort((a, b) => issuedAtSortKey(b.date) - issuedAtSortKey(a.date))
    .map((r) => {
      const pestWarning = activeWarnings.find(
        (w) => w.status === 'Active' && w.riskGroup === 'pest_disease' && warningCoversSector(w, r.sector)
      );
      return {
        id: `review-${r.id}`,
        kind: 'report_review' as const,
        level: pestWarning ? pestWarning.severity : 'Low',
        title: `${r.sector}: new report of ${r.title.charAt(0).toLowerCase()}${r.title.slice(1)}`,
        caption: `Reported by ${r.farmer} at ${r.date.slice(6)} · ${r.cell}`,
        reportId: r.id,
      };
    });

  return [...lowResponse, ...pestReports];
}

export function isWarningRelevantToFarmer(
  warning: WarningItem,
  farmerSector: string = 'Kinigi',
  farmerCrops: string[] = ['Irish Potato', 'Climbing Beans', 'Maize']
): boolean {
  const matchesSector =
    (warning.sectors &&
      (warning.sectors.includes(farmerSector) ||
        warning.sectors.includes('All sectors') ||
        warning.sectors.length === 15)) ||
    (warning.affectedArea &&
      (warning.affectedArea.toLowerCase().includes(farmerSector.toLowerCase()) ||
        warning.affectedArea.toLowerCase().includes('all sectors')));

  if (!matchesSector) return false;

  if (warning.crops && warning.crops.length > 0) {
    const hasMatchingCrop = warning.crops.some(
      (c: string) => farmerCrops.includes(c) || c === 'All crops'
    );
    if (!hasMatchingCrop) return false;
  }

  return true;
}

export const INITIAL_THRESHOLD_RULES: ThresholdRuleItem[] = [
  {
    id: 'rule-rain',
    name: 'Excess rain (24 h total)',
    hazardType: 'Excess rain',
    isEnabled: true,
    description: 'Suggests a warning when one day of rain in a sector reaches these amounts.',
    lastTriggered: '28/09 13:35',
    thresholdsList: [
      { label: '40 mm → Watch', level: 'Watch', value: 40, unit: 'mm' },
      { label: '60 mm → High', level: 'High', value: 60, unit: 'mm' },
      { label: '80 mm → Critical', level: 'Critical', value: 80, unit: 'mm' },
    ],
  },
  {
    id: 'rule-blight',
    name: 'Late blight (Irish potato)',
    hazardType: 'Disease / pest',
    isEnabled: true,
    description: 'Suggests a potato disease warning when the air stays this humid for two days in a row.',
    lastTriggered: '28/09 13:00',
    thresholdsList: [
      { label: '85 % humidity for 48 h → High', level: 'High', value: 85, unit: '% humidity for 48 h' },
    ],
  },
  {
    id: 'rule-dry',
    name: 'Dry spell duration',
    hazardType: 'Dry spell',
    isEnabled: true,
    description: 'Suggests a warning when this many days in a row bring almost no rain (under 2 mm).',
    lastTriggered: '01/09',
    thresholdsList: [
      { label: '7 dry days → Watch', level: 'Watch', value: 7, unit: 'dry days (under 2 mm)' },
    ],
  },
  {
    id: 'rule-temp',
    name: 'Temperature anomaly',
    hazardType: 'Temperature',
    isEnabled: true,
    description: 'Suggests a warning when a day will be this much hotter than the usual high of the last 30 days.',
    lastTriggered: 'Never triggered',
    thresholdsList: [
      { label: '3 °C above normal → Watch', level: 'Watch', value: 3, unit: '°C above normal' },
    ],
  },
];

export { INITIAL_52_DISTRICT_REPORTS, INITIAL_52_REPORTS } from './districtReportsData';

export const RISK_LEVEL_WEIGHT: Record<RiskLevel, number> = {
  Critical: 4,
  High: 3,
  Watch: 2,
  Low: 1,
};

// =========================================================================
// SECTOR FORECAST RISK — from the forecast series and the officer's threshold rules
// =========================================================================
/** Days of the forecast that count for the sector forecast risk (the 10-day outlook). */
export const FORECAST_RISK_DAYS = 10;

/** The rain rule's numeric thresholds, lowest first (empty when the rule is off). */
export function rainThresholds(rules: ThresholdRuleItem[]): { level: RiskLevel; value: number }[] {
  const rule = rules.find((r) => r.id === 'rule-rain');
  if (!rule || !rule.isEnabled) return [];
  return rule.thresholdsList
    .filter((t) => typeof t.value === 'number')
    .map((t) => ({ level: t.level, value: t.value as number }))
    .sort((a, b) => a.value - b.value);
}

/** Highest level a 24 h rain amount reaches under the thresholds. */
export function riskForRain(mm: number, thresholds: { level: RiskLevel; value: number }[]): RiskLevel {
  let level: RiskLevel = 'Low';
  for (const t of thresholds) if (mm >= t.value && RISK_LEVEL_WEIGHT[t.level] > RISK_LEVEL_WEIGHT[level]) level = t.level;
  return level;
}

/** Each sector's forecast risk = the highest level its forecast reaches in the next FORECAST_RISK_DAYS days. */
/** Which sectors a rule flags right now (Watch or above) with the given rules — the live impact on the Rules tab. */
export function ruleImpact(
  ruleId: string,
  rules: ThresholdRuleItem[],
  forecasts: SectorRainForecast[]
): { sector: string; level: RiskLevel }[] {
  const levelFor = (sector: string): RiskLevel => {
    if (ruleId === 'rule-rain') return computeSectorForecastRisk(rules, forecasts)[sector] ?? 'Low';
    if (ruleId === 'rule-dry' || ruleId === 'rule-temp') {
      const card = computeHazardCards(sector, rules, forecasts, FORECAST_RISK_DAYS).find((c) => c.id === (ruleId === 'rule-dry' ? 'dry' : 'temp'));
      return card?.level ?? 'Low';
    }
    if (ruleId === 'rule-blight') {
      return computeCropRiskMatrix([sector], rules, forecasts, [], ['Irish Potato'])[0]?.cells.diseasePest.level ?? 'Low';
    }
    return 'Low';
  };
  return MUSANZE_RECORD.allSectors
    .map((sector) => ({ sector, level: levelFor(sector) }))
    .filter((x) => x.level !== 'Low')
    .sort((a, b) => RISK_LEVEL_WEIGHT[b.level] - RISK_LEVEL_WEIGHT[a.level] || a.sector.localeCompare(b.sector));
}

/** One sector's next days under the officer's rain rule: each day's rain and level, for the officer's forecast grid. */
export interface SectorDayRow {
  sector: string;
  days: { mm: number; level: RiskLevel; date: string }[];
  /** Highest level in the window. */
  peak: RiskLevel;
  /** First day (DD/MM/YYYY) the rain reaches Watch or above, if any. */
  firstAlertDate?: string;
  /** An active weather warning already covers this sector. */
  warned: boolean;
}

/** Every sector's next `days` days, highest risk first, then earliest alert day, then name. */
export function computeSectorDayGrid(
  forecasts: SectorRainForecast[],
  rules: ThresholdRuleItem[],
  warnings: WarningItem[],
  days: number = FORECAST_RISK_DAYS
): SectorDayRow[] {
  const thresholds = rainThresholds(rules);
  return MUSANZE_RECORD.allSectors
    .map((sector) => {
      const f = forecasts.find((x) => x.sector === sector);
      const start = f ? parseDMY(f.startDate) : NOW_DATE;
      const row = (f?.dailyMm ?? []).slice(0, days).map((mm, i) => ({
        mm,
        level: riskForRain(mm, thresholds),
        date: formatDMY(new Date(start.getFullYear(), start.getMonth(), start.getDate() + i)),
      }));
      const peak = row.reduce<RiskLevel>((m, d) => (RISK_LEVEL_WEIGHT[d.level] > RISK_LEVEL_WEIGHT[m] ? d.level : m), 'Low');
      const firstAlert = row.find((d) => d.level !== 'Low');
      const warned = warnings.some((w) => w.status === 'Active' && isWeatherWarning(w) && warningCoversSector(w, sector));
      return { sector, days: row, peak, firstAlertDate: firstAlert?.date, warned };
    })
    .sort(
      (a, b) =>
        RISK_LEVEL_WEIGHT[b.peak] - RISK_LEVEL_WEIGHT[a.peak] ||
        (a.firstAlertDate && b.firstAlertDate ? parseDMY(a.firstAlertDate).getTime() - parseDMY(b.firstAlertDate).getTime() : 0) ||
        a.sector.localeCompare(b.sector)
    );
}

export function computeSectorForecastRisk(
  rules: ThresholdRuleItem[],
  forecasts: SectorRainForecast[]
): Record<string, RiskLevel> {
  const thresholds = rainThresholds(rules);
  const result: Record<string, RiskLevel> = {};
  for (const f of forecasts) {
    const peak = Math.max(0, ...f.dailyMm.slice(0, FORECAST_RISK_DAYS));
    result[f.sector] = riskForRain(peak, thresholds);
  }
  return result;
}

/** Active WEATHER warnings covering a sector (risk types in the weather group, including officer-added ones). Pest / disease warnings are excluded. */
export function weatherWarningsForSector<W extends OfficerActiveWarning>(sectorName: string, activeWarnings: W[]): W[] {
  return activeWarnings.filter((w) => w.status === 'Active' && isWeatherWarning(w) && warningCoversSector(w, sectorName));
}

export function computeSectorClimateRisk(
  sectorName: string,
  activeWarnings: OfficerActiveWarning[],
  forecastRisk: Record<string, RiskLevel>
): RiskLevel {
  // Sector climate risk = the higher of (a) the sector's forecast risk (forecast series + threshold rules)
  // and (b) active WEATHER warnings covering it.
  let highest: RiskLevel = forecastRisk[sectorName] || 'Low';
  for (const w of weatherWarningsForSector(sectorName, activeWarnings)) {
    if (RISK_LEVEL_WEIGHT[w.severity] > RISK_LEVEL_WEIGHT[highest]) {
      highest = w.severity;
    }
  }
  return highest;
}

export function computeDistrictClimateRisk(
  sectors: string[],
  activeWarnings: OfficerActiveWarning[],
  forecastRisk: Record<string, RiskLevel>
): RiskLevel {
  let highest: RiskLevel = 'Low';
  for (const s of sectors) {
    const sRisk = computeSectorClimateRisk(s, activeWarnings, forecastRisk);
    if (RISK_LEVEL_WEIGHT[sRisk] > RISK_LEVEL_WEIGHT[highest]) {
      highest = sRisk;
    }
  }
  return highest;
}

/** Sectors at Watch or above, highest risk first (then forecast order). */
export function computeAffectedSectors(
  sectors: string[],
  activeWarnings: OfficerActiveWarning[],
  forecastRisk: Record<string, RiskLevel>
): { sector: string; risk: RiskLevel }[] {
  return sectors
    .map((sector) => ({ sector, risk: computeSectorClimateRisk(sector, activeWarnings, forecastRisk) }))
    .filter((s) => s.risk !== 'Low')
    .sort((a, b) => RISK_LEVEL_WEIGHT[b.risk] - RISK_LEVEL_WEIGHT[a.risk]);
}

/** Why a sector is (or isn't) at risk — descriptive notes shown next to the computed level. */
export const SECTOR_RISK_NOTES: Record<string, string> = {
  Kinigi: 'Volcanic foothill slope runoff',
  Busogo: 'Hillside terraced plot overflow',
  Remera: 'Terrace contour drainage seepage',
  Muhoza: 'Low-lying volcanic depression ponding',
  Cyuve: 'Well-drained volcanic ash soil structure',
  Gacaca: 'Optimal field capacity & rapid percolation',
  Gashaki: 'Stable lakeside topography with moderate runoff',
  Gataraga: 'Standard hillside terraced infiltration rate',
  Kimonyi: 'Protected foothill terrain',
  Muko: 'Normal soil porosity & no pooling',
  Musanze: 'Urban peripheral storm channels unobstructed',
  Nkotsi: 'Low erosion hazard under present conditions',
  Nyange: 'Standard terraced contour resistance',
  Rwaza: 'Southern basin drainage flowing smoothly',
  Shingiro: 'Upper foothill permeable volcanic cinder',
};

// =========================================================================
// RAIN FORECAST SERIES (store field `rainForecasts`) — one 30-day series per sector
// =========================================================================
/** Kinigi's series is the 30-day outlook; other sectors follow the same storm at their own strength (simulated). */
const SECTOR_RAIN_FACTOR: Record<string, number> = {
  Kinigi: 1,
  Busogo: 0.96,
  Remera: 0.92,
  Muhoza: 0.875,
  Cyuve: 0.7,
  Gacaca: 0.65,
  Gashaki: 0.6,
  Gataraga: 0.72,
  Kimonyi: 0.68,
  Musanze: 0.66,
  Muko: 0.62,
  Nkotsi: 0.58,
  Nyange: 0.74,
  Rwaza: 0.55,
  Shingiro: 0.7,
};

/** Simulated seed only: day low = day high minus this. The officer's forecast upload replaces both. */
const SEED_NIGHT_DROP_C = 9;

export const INITIAL_RAIN_FORECASTS: SectorRainForecast[] = Object.entries(SECTOR_RAIN_FACTOR).map(([sector, f]) => ({
  sector,
  startDate: NOW.dateFormatted,
  dailyMm: RAINFALL_MONTH_30D.map((d) => Math.round(d.rainfallMm * f)),
  dailyTempMaxC: RAINFALL_MONTH_30D.map((d) => d.temp),
  dailyTempMinC: RAINFALL_MONTH_30D.map((d) => d.temp - SEED_NIGHT_DROP_C),
  source: 'Seasonal model run 28/09 12:00 (simulated)',
}));

const SHORT_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAY_NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DAY_NAMES_FULL = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

/** A sector's forecast as chart days (peak = wettest of the first FORECAST_RISK_DAYS days). */
export function forecastDays(forecasts: SectorRainForecast[], sector: string): WeatherForecastDay[] {
  const f = forecasts.find((x) => x.sector === sector) || forecasts[0];
  if (!f) return [];
  const start = parseDMY(f.startDate);
  const window = f.dailyMm.slice(0, FORECAST_RISK_DAYS);
  const peakIdx = window.indexOf(Math.max(...window));
  return f.dailyMm.map((mm, i) => {
    const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
    const ref = RAINFALL_MONTH_30D[i];
    return {
      day: DAY_NAMES[d.getDay()],
      fullDate: `${SHORT_MONTHS[d.getMonth()]} ${String(d.getDate()).padStart(2, '0')}`,
      rainfallMm: mm,
      isPeak: i === peakIdx,
      temp: f.dailyTempMaxC[i] ?? (ref ? ref.temp : 0),
      tempMin: f.dailyTempMinC[i],
      humidity: ref ? ref.humidity : 0,
    };
  });
}

/** Plain-language day condition from the day's rain. "Heavy rain" starts at the rain rule's Watch level. */
export type RainCondition = 'Dry' | 'Mostly dry' | 'Light rain' | 'Rain' | 'Heavy rain';
/** Upper bounds (mm, exclusive) for the lighter conditions; display bands only, they do not change risk. */
export const RAIN_CONDITION_BANDS: { below: number; condition: RainCondition }[] = [
  { below: 1, condition: 'Dry' },
  { below: 5, condition: 'Mostly dry' },
  { below: 15, condition: 'Light rain' },
];
export function rainCondition(mm: number, rules: ThresholdRuleItem[]): RainCondition {
  const watch = rainThresholds(rules)[0];
  if (watch && mm >= watch.value) return 'Heavy rain';
  return RAIN_CONDITION_BANDS.find((b) => mm < b.below)?.condition ?? 'Rain';
}

/** The wettest of the next few days, as one plain word for the home screen. */
export function forecastOutlookWord(days: WeatherForecastDay[], rules: ThresholdRuleItem[]): RainCondition {
  const order: RainCondition[] = ['Dry', 'Mostly dry', 'Light rain', 'Rain', 'Heavy rain'];
  return days.slice(0, 3).reduce<RainCondition>((worst, d) => {
    const condition = rainCondition(d.rainfallMm, rules);
    return order.indexOf(condition) > order.indexOf(worst) ? condition : worst;
  }, 'Dry');
}

/** "Heavy rain expected Tuesday." when a day in the next 3 reaches the rain rule's Watch level. */
export function weatherSummaryFrom(days: WeatherForecastDay[], rules: ThresholdRuleItem[]): string {
  const watch = rainThresholds(rules)[0];
  const start = parseDMY(NOW.dateFormatted);
  const idx = watch ? days.slice(0, 3).findIndex((d) => d.rainfallMm >= watch.value) : -1;
  if (idx < 0) return 'No heavy rain in the next 3 days.';
  if (idx === 0) return 'Heavy rain expected today.';
  const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + idx);
  return `Heavy rain expected ${DAY_NAMES_FULL[d.getDay()]}.`;
}

// =========================================================================
// WEATHER STATION READINGS (store field `stationReadings`; the officer's manual upload adds more)
// =========================================================================
export const STATION_SECTOR: Record<string, string> = {
  'Kinigi gauge': 'Kinigi',
  'Busogo gauge': 'Busogo',
  'Muhoza gauge': 'Muhoza',
  'Remera gauge': 'Remera',
  'Cyuve gauge': 'Cyuve',
  'Nyange gauge': 'Nyange',
};

export const INITIAL_STATION_READINGS: StationReading[] = [
  { id: 'st-1', station: 'Kinigi gauge', sector: 'Kinigi', date: '28/09/2026', time: '13:55', tempC: 22, humidityPct: 78, rainMm: 12, windKmh: 9, source: 'Station network' },
  { id: 'st-2', station: 'Busogo gauge', sector: 'Busogo', date: '28/09/2026', time: '13:55', tempC: 21, humidityPct: 80, rainMm: 11, windKmh: 11, source: 'Station network' },
  { id: 'st-3', station: 'Muhoza gauge', sector: 'Muhoza', date: '28/09/2026', time: '13:55', tempC: 23, humidityPct: 76, rainMm: 9, windKmh: 7, source: 'Station network' },
  { id: 'st-4', station: 'Remera gauge', sector: 'Remera', date: '28/09/2026', time: '13:55', tempC: 22, humidityPct: 79, rainMm: 10, windKmh: 8, source: 'Station network' },
  { id: 'st-5', station: 'Cyuve gauge', sector: 'Cyuve', date: '28/09/2026', time: '13:55', tempC: 23, humidityPct: 74, rainMm: 7, windKmh: 6, source: 'Station network' },
  { id: 'st-6', station: 'Nyange gauge', sector: 'Nyange', date: '28/09/2026', time: '13:55', tempC: 22, humidityPct: 77, rainMm: 8, windKmh: 10, source: 'Station network' },
];

/** Latest reading for a sector's station (falls back to the newest reading anywhere). */
export function latestReading(readings: StationReading[], sector: string): StationReading | undefined {
  const key = (r: StationReading) => stampSortKey(`${r.date} ${r.time}`);
  const sorted = readings.map((r, i) => ({ r, i })).sort((a, b) => key(b.r) - key(a.r) || b.i - a.i).map(({ r }) => r);
  return sorted.find((r) => r.sector === sector) || sorted[0];
}

// =========================================================================
// COOPERATIVE DATA (Musanze Potato Growers Cooperative · 186 members)
// =========================================================================
export function computeChannelSplit(total: number): { sms: number; voice: number; inApp: number } {
  const sms = Math.round(total * 0.82);
  const voice = Math.round(total * 0.07);
  const inApp = Math.max(0, total - sms - voice);
  return { sms, voice, inApp };
}

export const RISK_LEVEL_COLORS: Record<RiskLevel, string> = {
  Low: '#3E8E55',
  Watch: '#D9A032',
  High: '#D9772F',
  Critical: '#C93B3B',
};

/** Plain words for farmers, with the traffic-light colour from RISK_LEVEL_COLORS. */
export const FARMER_RISK_WORD: Record<RiskLevel, string> = {
  Low: 'All clear',
  Watch: 'Be careful',
  High: 'Act today',
  Critical: 'Act today',
};

/** What each level means, in one plain sentence (staff forms, page help and glossary). */
export const RISK_LEVEL_MEANING: Record<RiskLevel, string> = {
  Low: 'Nothing unusual. No warning needed.',
  Watch: 'It may happen. Farmers get ready.',
  High: 'It is likely. Farmers act today.',
  Critical: 'It is happening or very close. Farmers protect lives and crops now.',
};

export function farmerRiskWord(level: RiskLevel): string {
  return FARMER_RISK_WORD[level] ?? 'Be careful';
}

export const RISK_LEVEL_ORDER: RiskLevel[] = ['Low', 'Watch', 'High', 'Critical'];

// 'DD/MM HH:MM' -> sortable number (all demo dates are in 2026)
function issuedAtSortKey(issuedAt?: string): number {
  const m = issuedAt?.match(/(\d{2})\/(\d{2})\s+(\d{2}):(\d{2})/);
  if (!m) return 0;
  return Number(`${m[2]}${m[1]}${m[3]}${m[4]}`);
}

// =========================================================================
// DATES — every date on the cooperative pages is computed from NOW (Mon 28/09/2026 14:00)
// =========================================================================
export const NOW_DATE = new Date(2026, 8, 28, 14, 0);

/** 'DD/MM/YYYY' (+ optional 'HH:MM') -> Date */
export function parseDMY(dmy: string, hhmm: string = '00:00'): Date {
  const [d, m, y] = dmy.split('/').map(Number);
  const [hh, mm] = (hhmm || '00:00').split(':').map(Number);
  return new Date(y, m - 1, d, hh || 0, mm || 0);
}

/** Date -> 'DD/MM/YYYY' */
export function formatDMY(date: Date): string {
  const dd = String(date.getDate()).padStart(2, '0');
  const mm = String(date.getMonth() + 1).padStart(2, '0');
  return `${dd}/${mm}/${date.getFullYear()}`;
}

const WEEKDAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
export const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];

/** 'DD/MM/YYYY' -> 'Thu 01/10' */
export function formatDayShort(dmy: string): string {
  const date = parseDMY(dmy);
  return `${WEEKDAY_SHORT[date.getDay()]} ${dmy.slice(0, 5)}`;
}

/** Whole days from `dmy` to NOW (positive = in the past). */
export function daysBeforeNow(dmy: string): number {
  const startOfToday = new Date(NOW_DATE.getFullYear(), NOW_DATE.getMonth(), NOW_DATE.getDate());
  return Math.round((startOfToday.getTime() - parseDMY(dmy).getTime()) / 86400000);
}

/** "today", "tomorrow", "in 3 days" — for a day to come, computed from NOW. */
export function formatDaysAhead(dmy: string): string {
  const days = -daysBeforeNow(dmy);
  if (days <= 0) return 'today';
  if (days === 1) return 'tomorrow';
  return `in ${days} days`;
}

/** "Today", "Yesterday", "5 days ago" — computed from NOW. */
export function formatDaysAgo(dmy: string): string {
  const days = daysBeforeNow(dmy);
  if (days <= 0) return 'Today';
  if (days === 1) return 'Yesterday';
  return `${days} days ago`;
}

/** 'DD/MM/YYYY HH:MM' or 'DD/MM HH:MM' -> 'today at 12:00' / 'yesterday at 10:15' / '7 days ago (21/09)'. */
export function plainWhen(stamp: string): string {
  const [day, time] = stamp.split(' ');
  const full = day.length === 5 ? `${day}/${NOW_DATE.getFullYear()}` : day;
  const ago = formatDaysAgo(full).toLowerCase();
  return ago === 'today' || ago === 'yesterday' ? `${ago} at ${time}` : `${ago} (${day.slice(0, 5)})`;
}

// =========================================================================
// COOPERATIVE MEMBERS (186) — the one record of who is in which group
// =========================================================================
/** Name as it appears on a field report: "Jean-Baptiste Ndayisaba" -> "Jean-Baptiste N." */
export function reportNameOf(fullName: string): string {
  const parts = fullName.trim().split(/\s+/);
  if (parts.length < 2) return fullName;
  const last = parts[parts.length - 1];
  return `${parts.slice(0, -1).join(' ')} ${last[0]}.`;
}

const UNSENT_REPORT_STATUSES = ['Not sent', 'Waiting to send'];

/** The report left the farmer's phone and reached an officer. */
export function isReportReceived(r: Pick<ReportItem, 'status'>): boolean {
  return !UNSENT_REPORT_STATUSES.includes(r.status);
}

/** Field reports in the store sent by these members (the same records the officer sees). */
export function memberReportsFor(members: CoopMember[], reports: ObservationItem[]): ObservationItem[] {
  const keys = new Set(members.map((m) => `${reportNameOf(m.fullName)}|${m.sector}`));
  return reports
    .filter((r) => !UNSENT_REPORT_STATUSES.includes(r.status) && keys.has(`${r.farmer}|${r.sector}`))
    .sort((a, b) => issuedAtSortKey(b.date) - issuedAtSortKey(a.date));
}

export const INITIAL_COOP_GROUPS: CoopGroupRecord[] = [
  // Member reports earlier this season: 17 + 8 + 6 = 31 (+ 11 in the 7-day store = 42 this season)
  { id: 'grp-kinigi', name: 'Kinigi growers', sector: 'Kinigi', reportsEarlierThisSeason: 17 },
  { id: 'grp-busogo', name: 'Busogo growers', sector: 'Busogo', reportsEarlierThisSeason: 8 },
  { id: 'grp-muhoza', name: 'Muhoza growers', sector: 'Muhoza', reportsEarlierThisSeason: 6 },
];

interface MemberSeed {
  id?: string;
  fullName: string;
  cell: string;
  role?: CoopMemberRole;
  phone?: string;
  crops?: string[];
  /** Has not acknowledged any warning yet (listed by name in the group drawer). */
  pending?: boolean;
}

interface GroupSeedPlan {
  groupId: string;
  sector: string;
  size: number;
  cells: string[];
  crops: string[][];
  /** Members who acknowledged each warning, by warning id. */
  acknowledgedByWarning: Record<string, number>;
  named: MemberSeed[];
}

// Kinigi 82 + Busogo 54 + Muhoza 50 = 186. Jean-Baptiste is a Member of Kinigi growers.
const MEMBER_PLAN: GroupSeedPlan[] = [
  {
    groupId: 'grp-kinigi',
    sector: 'Kinigi',
    size: 82,
    cells: ['Kaguhu', 'Nyange', 'Bisoke', 'Susa', 'Kampanga'],
    crops: [['Irish Potato', 'Climbing Beans'], ['Irish Potato'], ['Irish Potato', 'Climbing Beans', 'Maize']],
    acknowledgedByWarning: { 'alert-rain': 64, 'alert-blight': 50 },
    named: [
      { id: 'mem-aline', fullName: 'Aline Uwimana', cell: 'Kampanga', role: 'Leader', phone: '+250 788 000 034' },
      {
        id: 'mem-jb',
        fullName: 'Jean-Baptiste Ndayisaba',
        cell: 'Bisoke',
        phone: '+250 788 000 012',
        crops: ['Irish Potato', 'Climbing Beans', 'Maize'],
      },
      { id: 'mem-odette', fullName: 'Odette Mukeshimana', cell: 'Susa', role: 'Group lead' },
      { id: 'mem-jean-claude', fullName: 'Jean Claude Niyonsaba', cell: 'Nyange', role: 'Secretary' },
      { id: 'mem-faustin', fullName: 'Faustin Nzeyimana', cell: 'Bisoke', phone: '+250 784 155 775', pending: true },
      { id: 'mem-emmanuel', fullName: 'Emmanuel Habimana', cell: 'Bisoke', pending: true },
      { fullName: 'Daphrose Mukamana', cell: 'Kaguhu', pending: true },
      { fullName: 'Callixte Karemera', cell: 'Nyange', pending: true },
      { fullName: 'Agnes Uwera', cell: 'Bisoke', pending: true },
      { fullName: 'Venuste Bizimana', cell: 'Kaguhu', pending: true },
      { fullName: 'Speciose Nyiraharerimana', cell: 'Susa', pending: true },
      { fullName: 'Donat Hakizimana', cell: 'Kaguhu', pending: true },
    ],
  },
  {
    groupId: 'grp-busogo',
    sector: 'Busogo',
    size: 54,
    cells: ['Sahara', 'Gisesero', 'Nyagisozi'],
    crops: [['Irish Potato', 'Maize'], ['Irish Potato']],
    acknowledgedByWarning: { 'alert-rain': 22 },
    named: [
      { id: 'mem-theoneste', fullName: 'Theoneste Ndagijimana', cell: 'Gisesero', role: 'Group lead' },
      { id: 'mem-immaculee', fullName: 'Immaculee Ingabire', cell: 'Sahara', role: 'Treasurer' },
      { id: 'mem-marie', fullName: 'Marie Uwase', cell: 'Sahara', phone: '+250 785 410 233' },
      { id: 'mem-patrick', fullName: 'Patrick Tuyisenge', cell: 'Sahara' },
      { fullName: 'Innocent Nshimiyimana', cell: 'Gisesero', pending: true },
      { fullName: 'Valens Munyaneza', cell: 'Sahara', pending: true },
      { fullName: 'Esperance Nyirahabineza', cell: 'Gisesero', pending: true },
      { fullName: 'Jean Damascene Manirakiza', cell: 'Sahara', pending: true },
      { fullName: 'Beatrice Mukakarangwa', cell: 'Gisesero', pending: true },
    ],
  },
  {
    groupId: 'grp-muhoza',
    sector: 'Muhoza',
    size: 50,
    cells: ['Cyivugiza', 'Ruhengeri', 'Kigombe', 'Mpenge'],
    crops: [['Irish Potato', 'Vegetables'], ['Irish Potato']],
    acknowledgedByWarning: { 'alert-blight': 28 },
    named: [
      { id: 'mem-josiane', fullName: 'Josiane Uwamariya', cell: 'Kigombe', role: 'Group lead' },
      { id: 'mem-eric', fullName: 'Eric Habyarimana', cell: 'Kigombe' },
      { fullName: 'Therese Mukamugema', cell: 'Kigombe', pending: true },
      { fullName: 'Theogene Bagirishya', cell: 'Cyivugiza', pending: true },
      { fullName: 'Claudine Uwamahoro', cell: 'Mpenge', pending: true },
      { fullName: 'Aloys Nkurunziza', cell: 'Kigombe', pending: true },
    ],
  },
];

const MEMBER_FIRST_NAMES = [
  'Alphonsine', 'Ange', 'Anitha', 'Assumpta', 'Athanase', 'Bosco', 'Celestine', 'Claudette',
  'Clementine', 'Damien', 'Delphine', 'Didier', 'Egide', 'Eugenie', 'Evariste', 'Fabrice',
  'Felicien', 'Francine', 'Gilbert', 'Grace', 'Hyacinthe', 'Jacqueline', 'Janvier', 'Jeanne',
  'Josephine', 'Leonard', 'Liliane', 'Marcel', 'Martine', 'Modeste', 'Olive', 'Oscar',
  'Pacifique', 'Prosper', 'Regine', 'Samuel', 'Sylvie', 'Vestine', 'Yves', 'Zacharie',
];
const MEMBER_LAST_NAMES = [
  'Niyonzima', 'Nsengiyumva', 'Mukandayisenga', 'Hategekimana', 'Ntawukuriryayo', 'Nyirahabimana',
  'Ndayisenga', 'Mukarugwiza', 'Twagirumukiza', 'Munyakazi', 'Iradukunda', 'Harerimana',
  'Uwizeye', 'Niyitegeka', 'Kayitesi', 'Dusabimana', 'Ntakirutimana', 'Mukashema', 'Tuyishime',
  'Gatete', 'Nyiransengimana', 'Rukundo', 'Ishimwe', 'Mutoni', 'Ndikumana', 'Kamanzi',
  'Habiyaremye', 'Mugabo', 'Umutesi', 'Nkundabagenzi', 'Sibomana', 'Ufitimana', 'Bigirimana',
  'Mukamurenzi', 'Nzabonimpa', 'Uwera',
];

/** Small deterministic hash so the seeded members are identical on every load. */
function seedHash(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function seedPhone(id: string): string {
  const h = seedHash(id);
  const a = 100 + (h % 900);
  const b = 100 + (Math.floor(h / 900) % 900);
  return `+250 78${(h % 8) + 1} ${a} ${b}`;
}

/**
 * Build the 186 seeded members. Acknowledgements are exact per group and warning;
 * activity is spread so 141 members were active in the last 30 days
 * (weekly active: 102 · 118 · 133 · 141).
 */
function buildInitialMembers(): CoopMember[] {
  const reportKeys = new Set(INITIAL_52_DISTRICT_REPORTS.map((r) => `${r.farmer}|${r.sector}`));
  const usedNames = new Set<string>([
    ...MEMBER_PLAN.flatMap((p) => p.named.map((n) => n.fullName)),
    ...REGISTERED_MUSANZE_FARMERS.map((f) => f.fullName),
  ]);

  type Draft = Omit<CoopMember, 'activeFromWeek' | 'lastActive'> & { pending: boolean };
  const drafts: Draft[] = [];
  let nameCursor = 0;

  for (const plan of MEMBER_PLAN) {
    const groupDrafts: Draft[] = [];
    const named = plan.named.filter((n) => !n.pending);
    const pending = plan.named.filter((n) => n.pending);

    const toDraft = (seed: MemberSeed, idx: number): Draft => {
      const id = seed.id || `mem-${plan.sector.toLowerCase()}-${String(idx + 1).padStart(3, '0')}`;
      return {
        id,
        fullName: seed.fullName,
        groupId: plan.groupId,
        sector: plan.sector,
        cell: seed.cell,
        phone: seed.phone || seedPhone(id),
        role: seed.role || 'Member',
        crops: seed.crops || plan.crops[idx % plan.crops.length],
        acknowledged: {},
        pending: !!seed.pending,
      };
    };

    named.forEach((seed) => groupDrafts.push(toDraft(seed, groupDrafts.length)));
    const generatedCount = plan.size - named.length - pending.length;
    for (let i = 0; i < generatedCount; i++) {
      let fullName = '';
      // Skip names already used, or that would match another farmer's field report in this sector
      do {
        const first = MEMBER_FIRST_NAMES[nameCursor % MEMBER_FIRST_NAMES.length];
        const last =
          MEMBER_LAST_NAMES[(nameCursor * 7 + Math.floor(nameCursor / MEMBER_FIRST_NAMES.length)) % MEMBER_LAST_NAMES.length];
        fullName = `${first} ${last}`;
        nameCursor++;
      } while (usedNames.has(fullName) || reportKeys.has(`${reportNameOf(fullName)}|${plan.sector}`));
      usedNames.add(fullName);
      const idx = groupDrafts.length;
      groupDrafts.push(
        toDraft({ fullName, cell: plan.cells[seedHash(fullName) % plan.cells.length] }, idx)
      );
    }
    pending.forEach((seed) => groupDrafts.push(toDraft(seed, groupDrafts.length)));

    // Acknowledgements: the first N members (pending members are last, so never included)
    for (const [warningId, count] of Object.entries(plan.acknowledgedByWarning)) {
      // Jean-Baptiste confirms his own warnings during the demo, so he does not start as confirmed
      groupDrafts.filter((d) => d.id !== 'mem-jb').slice(0, count).forEach((d) => {
        d.acknowledged[warningId] = true;
      });
    }
    drafts.push(...groupDrafts);
  }

  // Activity: members who acknowledged or reported are active first, then the rest.
  const sentReports = INITIAL_52_DISTRICT_REPORTS.filter((r) => !UNSENT_REPORT_STATUSES.includes(r.status));
  const latestReportDate = (d: Draft): string | null => {
    const mine = sentReports
      .filter((r) => r.farmer === reportNameOf(d.fullName) && r.sector === d.sector)
      .sort((a, b) => issuedAtSortKey(b.date) - issuedAtSortKey(a.date));
    return mine.length > 0 ? `${mine[0].date.slice(0, 5)}/2026` : null;
  };
  const tier = (d: Draft) =>
    d.role !== 'Member' || d.id === 'mem-jb'
      ? 0
      : Object.keys(d.acknowledged).length > 0
      ? 1
      : latestReportDate(d)
      ? 2
      : 3;
  const ranked = [...drafts].sort(
    (a, b) => tier(a) - tier(b) || seedHash(a.id) - seedHash(b.id)
  );
  const weekByRank = (rank: number): CoopMember['activeFromWeek'] =>
    rank < 102 ? 1 : rank < 118 ? 2 : rank < 133 ? 3 : rank < 141 ? 4 : null;
  const activity = new Map<string, CoopMember['activeFromWeek']>();
  ranked.forEach((d, rank) => activity.set(d.id, weekByRank(rank)));

  return drafts.map(({ pending: _pending, ...d }) => {
    const activeFromWeek = activity.get(d.id) ?? null;
    const reportDate = latestReportDate({ ...d, pending: false });
    const h = seedHash(d.id);
    const lastActive =
      d.id === 'mem-jb' || d.id === 'mem-aline'
        ? NOW.dateFormatted
        : reportDate && activeFromWeek !== null
        ? reportDate
        : activeFromWeek !== null
        ? `${String(21 + (h % 8)).padStart(2, '0')}/09/2026`
        : `${String(1 + (h % 25)).padStart(2, '0')}/08/2026`;
    return { ...d, activeFromWeek, lastActive };
  });
}

/** Registered Musanze farmers who are not cooperative members — the "Add member" search pool. */
export const REGISTERED_MUSANZE_FARMERS: RegisteredFarmer[] = [
  { id: 'reg-claude', fullName: 'Claude Mugisha', sector: 'Kinigi', cell: 'Nyabigoma', phone: '+250 783 214 560', crops: ['Irish Potato', 'Climbing Beans'] },
  { id: 'reg-donatha', fullName: 'Donatha Kampire', sector: 'Kinigi', cell: 'Kaguhu', phone: '+250 784 330 118', crops: ['Irish Potato'] },
  { id: 'reg-augustin', fullName: 'Augustin Bizimungu', sector: 'Kinigi', cell: 'Kampanga', phone: '+250 785 902 447', crops: ['Irish Potato', 'Maize'] },
  { id: 'reg-gaspard', fullName: 'Gaspard Twizeyimana', sector: 'Kinigi', cell: 'Kampanga', phone: '+250 786 451 203', crops: ['Irish Potato'] },
  { id: 'reg-solange', fullName: 'Solange Nyirarukundo', sector: 'Busogo', cell: 'Gisesero', phone: '+250 787 118 905', crops: ['Irish Potato', 'Maize'] },
  { id: 'reg-valerie', fullName: 'Valerie Umutoni', sector: 'Busogo', cell: 'Gisesero', phone: '+250 782 664 310', crops: ['Maize'] },
  { id: 'reg-alice', fullName: 'Alice Nyiransabimana', sector: 'Muhoza', cell: 'Mpenge', phone: '+250 783 775 021', crops: ['Irish Potato', 'Vegetables'] },
  { id: 'reg-seraphine', fullName: 'Seraphine Mukamazimpaka', sector: 'Muhoza', cell: 'Mpenge', phone: '+250 788 309 642', crops: ['Vegetables'] },
];

export const INITIAL_COOP_MEMBERS: CoopMember[] = buildInitialMembers();

export const COOP_MEMBER_ROLES: CoopMemberRole[] = ['Leader', 'Secretary', 'Treasurer', 'Group lead', 'Member'];

/** The cooperative member record for a signed-in farmer (matched on full name), if any. */
export function findMemberByName(members: CoopMember[], fullName: string): CoopMember | undefined {
  const target = fullName.trim().toLowerCase();
  return members.find((m) => m.fullName.toLowerCase() === target);
}

/**
 * Cooperative groups with members, warnings, acknowledgement and reports computed from the store.
 * A group shows every active warning covering its sector, at the level the warning has in the store.
 * "Not acknowledged" = members who have not acknowledged the group's latest active warning.
 */
export function computeCoopGroups(
  warnings: WarningItem[],
  members: CoopMember[],
  groupRecords: CoopGroupRecord[],
  reports: ObservationItem[]
): CoopGroup[] {
  return groupRecords.map((g) => {
    const groupMembers = members.filter((m) => m.groupId === g.id);
    const lead = groupMembers.find((m) => m.role === 'Group lead');
    const active = warnings
      .filter((w) => w.status === 'Active' && isWarningRelevantToFarmer(w, g.sector))
      .sort((x, y) => issuedAtSortKey(y.issuedAt) - issuedAtSortKey(x.issuedAt));

    const acknowledgement = active.map((w) => {
      const level = w.level ?? w.severity;
      const acknowledgedCount = groupMembers.filter((m) => memberAcknowledged(m, w.id)).length;
      const inSector = w.sectorBreakdown?.find((b) => b.sector === g.sector);
      return {
        warningId: w.id,
        warningTitle: w.title,
        level,
        dotColor: RISK_LEVEL_COLORS[level],
        acknowledgedCount,
        totalCount: groupMembers.length,
        pct: groupMembers.length > 0 ? Math.round((acknowledgedCount / groupMembers.length) * 100) : 0,
        sectorAcknowledged: inSector?.acknowledgedCount ?? 0,
        sectorSent: inSector?.totalCount ?? 0,
      };
    });

    const memberReports = memberReportsFor(groupMembers, reports);

    return {
      id: g.id,
      name: g.name,
      sector: g.sector,
      membersCount: groupMembers.length,
      leadName: lead ? lead.fullName : null,
      warnings: active.map((w) => ({ id: w.id, title: w.title, level: w.level ?? w.severity })),
      acknowledgement,
      memberReports,
      reports7Days: memberReports.length,
      reportsThisSeason: memberReports.length + g.reportsEarlierThisSeason,
    };
  });
}

/** Cooperative-wide summary, computed from the groups (dashboard hero + KPIs). */
export function computeCoopSummary(groups: CoopGroup[]) {
  const totalMembers = groups.reduce((sum, g) => sum + g.membersCount, 0);
  const groupsUnderWarning = groups.filter((g) => g.warnings.length > 0);
  const membersUnderWarning = groupsUnderWarning.reduce((sum, g) => sum + g.membersCount, 0);
  const activeWarningTitles = Array.from(
    new Set(groups.flatMap((g) => g.warnings.map((w) => w.title)))
  );
  const highestLevel = groups
    .flatMap((g) => g.warnings.map((w) => w.level))
    .reduce<RiskLevel>(
      (max, l) => (RISK_LEVEL_ORDER.indexOf(l) > RISK_LEVEL_ORDER.indexOf(max) ? l : max),
      'Low'
    );

  // Acknowledgement of the rain warning across the groups it covers
  const rainRows = groups.flatMap((g) =>
    g.acknowledgement
      .filter((a) => a.warningId === 'alert-rain')
      .map((a) => ({ group: g, ack: a }))
  );
  const rainAcknowledged = rainRows.reduce((sum, r) => sum + r.ack.acknowledgedCount, 0);
  const rainTotal = rainRows.reduce((sum, r) => sum + r.ack.totalCount, 0);
  // All farmers in those sectors (officer's delivery records), not only members
  const rainSectorAcknowledged = rainRows.reduce((sum, r) => sum + r.ack.sectorAcknowledged, 0);
  const rainSectorSent = rainRows.reduce((sum, r) => sum + r.ack.sectorSent, 0);

  return {
    totalMembers,
    groupCount: groups.length,
    groupSectors: Array.from(new Set(groups.map((g) => g.sector))),
    membersUnderWarning,
    groupsUnderWarning: groupsUnderWarning.map((g) => g.name),
    activeWarningTitles,
    highestLevel,
    rainAcknowledged,
    rainTotal,
    rainPct: rainTotal > 0 ? Math.round((rainAcknowledged / rainTotal) * 100) : null,
    rainSectors: rainRows.map((r) => r.group.sector),
    rainSectorAcknowledged,
    rainSectorSent,
    rainSectorPct: rainSectorSent > 0 ? Math.round((rainSectorAcknowledged / rainSectorSent) * 100) : null,
    memberReports7d: groups.reduce((sum, g) => sum + g.reports7Days, 0),
  };
}

/** The four weeks shown on the Performance tab (W4 ends at NOW). */
export const COOP_ACTIVITY_WEEKS = [
  { id: 1, label: 'W1', startsOn: '31/08/2026' },
  { id: 2, label: 'W2', startsOn: '07/09/2026' },
  { id: 3, label: 'W3', startsOn: '14/09/2026' },
  { id: 4, label: 'W4', startsOn: '21/09/2026' },
] as const;

/** Below this acknowledgement rate a sector needs a reminder. */
export const LOW_RESPONSE_PCT = 50;

/** A member not active for this many days may need a visit or a call. */
export const QUIET_MEMBER_DAYS = 30;
export function isQuietMember(m: Pick<CoopMember, 'lastActive'>): boolean {
  return daysBeforeNow(m.lastActive) > QUIET_MEMBER_DAYS;
}

/** Cooperative performance metrics, computed from the store. */
export function computeCoopPerformance(
  members: CoopMember[],
  groups: CoopGroup[]
) {
  const active30 = members.filter((m) => !isQuietMember(m)).length;
  const weeklyActive = COOP_ACTIVITY_WEEKS.map((w) => ({
    label: w.label,
    startsOn: w.startsOn,
    count: members.filter((m) => m.activeFromWeek !== null && m.activeFromWeek <= w.id).length,
  }));
  const acknowledged = groups.reduce(
    (sum, g) => sum + g.acknowledgement.reduce((s, a) => s + a.acknowledgedCount, 0),
    0
  );
  const deliveries = groups.reduce(
    (sum, g) => sum + g.acknowledgement.reduce((s, a) => s + a.totalCount, 0),
    0
  );
  return {
    totalMembers: members.length,
    active30,
    active30Pct: members.length > 0 ? Math.round((active30 / members.length) * 100) : 0,
    weeklyActive,
    acknowledged,
    deliveries,
    ackPct: deliveries > 0 ? Math.round((acknowledged / deliveries) * 100) : null,
    reportsThisSeason: groups.reduce((sum, g) => sum + g.reportsThisSeason, 0),
  };
}

/** Cooperatives registered in Musanze (simulated directory for the prototype). */
export const COOP_DIRECTORY: CoopDirectoryEntry[] = [
  { id: 'coop-mpgc', name: 'Musanze Potato Growers Cooperative', sectors: 'Kinigi, Busogo, Muhoza', mainCrops: 'Irish potato', members: null },
  { id: 'coop-kbfu', name: 'Kinigi Bean Farmers Union', sectors: 'Kinigi', mainCrops: 'Climbing beans', members: 124 },
  { id: 'coop-bmc', name: 'Busogo Maize Cooperative', sectors: 'Busogo', mainCrops: 'Maize', members: 97 },
  { id: 'coop-mvg', name: 'Muhoza Vegetable Growers', sectors: 'Muhoza', mainCrops: 'Vegetables', members: 76 },
  { id: 'coop-rwpc', name: 'Remera Wheat & Potato Cooperative', sectors: 'Remera', mainCrops: 'Wheat, Irish potato', members: 88 },
  { id: 'coop-npg', name: 'Nyange Pyrethrum Growers', sectors: 'Nyange', mainCrops: 'Pyrethrum', members: 64 },
];

// =========================================================================
// MEETINGS, SHARED EQUIPMENT AND CROP WINDOWS (cooperative calendar)
// =========================================================================
export const INITIAL_COOP_MEETINGS: CoopMeeting[] = [
  {
    id: 'mtg-blight-plan',
    title: 'Blight plan for Season A',
    date: '01/10/2026',
    time: '14:00',
    place: 'Kinigi sector office',
    audience: ['grp-kinigi'],
    smsInvite: true,
  },
  {
    id: 'mtg-seed-orders',
    title: 'Seed orders for Season B',
    date: '05/10/2026',
    time: '09:00',
    place: 'Cooperative store',
    audience: 'all',
    smsInvite: true,
  },
  {
    id: 'mtg-field-day',
    title: 'Field day: recognising late blight',
    date: '10/10/2026',
    time: '08:30',
    place: 'Member plot, Bisoke',
    audience: 'all',
    smsInvite: true,
  },
];

/** Does this meeting reach a member of `groupId`? */
export function meetingReachesGroup(meeting: CoopMeeting, groupId: string): boolean {
  return meeting.audience === 'all' || meeting.audience.includes(groupId);
}

export function meetingAudienceLabel(meeting: CoopMeeting, groupRecords: CoopGroupRecord[]): string {
  if (meeting.audience === 'all') return 'All members';
  return meeting.audience
    .map((id) => groupRecords.find((g) => g.id === id)?.name)
    .filter(Boolean)
    .join(', ');
}

export function meetingInviteeCount(meeting: CoopMeeting, members: CoopMember[]): number {
  return members.filter((m) => meetingReachesGroup(meeting, m.groupId)).length;
}

/** Meetings sorted by date and time. */
export function sortMeetings(meetings: CoopMeeting[]): CoopMeeting[] {
  return [...meetings].sort(
    (a, b) => parseDMY(a.date, a.time).getTime() - parseDMY(b.date, b.time).getTime()
  );
}

export const COOP_EQUIPMENT: CoopEquipment[] = [
  { id: 'eq-sprayer-1', name: 'Sprayer 1', kind: 'Knapsack sprayer' },
  { id: 'eq-sprayer-2', name: 'Sprayer 2', kind: 'Knapsack sprayer' },
  { id: 'eq-sprayer-3', name: 'Sprayer 3', kind: 'Knapsack sprayer' },
];

export const BOOKING_SLOTS = ['08:00–11:00', '11:00–14:00', '14:00–17:00'];

/** Bookings start when the spray window opens (Tue 29/09 14:00). */
export const INITIAL_EQUIPMENT_BOOKINGS: EquipmentBooking[] = [
  { id: 'bk-1', equipmentId: 'eq-sprayer-1', date: '29/09/2026', slot: '14:00–17:00', bookedFor: { type: 'group', id: 'grp-kinigi' } },
  { id: 'bk-2', equipmentId: 'eq-sprayer-2', date: '29/09/2026', slot: '14:00–17:00', bookedFor: { type: 'member', id: 'mem-odette' } },
  { id: 'bk-3', equipmentId: 'eq-sprayer-1', date: '30/09/2026', slot: '08:00–11:00', bookedFor: { type: 'group', id: 'grp-muhoza' } },
  { id: 'bk-4', equipmentId: 'eq-sprayer-3', date: '30/09/2026', slot: '11:00–14:00', bookedFor: { type: 'group', id: 'grp-busogo' } },
  { id: 'bk-5', equipmentId: 'eq-sprayer-2', date: '01/10/2026', slot: '08:00–11:00', bookedFor: { type: 'member', id: 'mem-jb' } },
];

export function slotStart(slot: string): string {
  return slot.split('–')[0];
}

/** An existing booking for the same sprayer, day and slot (double booking). */
export function findBookingConflict(
  bookings: EquipmentBooking[],
  equipmentId: string,
  date: string,
  slot: string
): EquipmentBooking | undefined {
  return bookings.find((b) => b.equipmentId === equipmentId && b.date === date && b.slot === slot);
}

export function isSlotInPast(date: string, slot: string): boolean {
  return parseDMY(date, slotStart(slot)).getTime() < NOW_DATE.getTime();
}

/** Is it still raining when this slot starts? Spray would wash off before the spray window opens. */
export function isSlotInRain(date: string, slot: string): boolean {
  const opens = COOP_CROP_WINDOWS.find((w) => w.id === 'cw-spray-window');
  return !!opens && parseDMY(date, slotStart(slot)).getTime() < parseDMY(opens.date, opens.time).getTime();
}

/** The first dry slot in `dates` with a free sprayer, and the sprayers that are free then. */
export function firstFreeDrySlot(
  bookings: EquipmentBooking[],
  dates: string[]
): { date: string; slot: string; free: CoopEquipment[] } | undefined {
  for (const date of dates) {
    for (const slot of BOOKING_SLOTS) {
      if (isSlotInPast(date, slot) || isSlotInRain(date, slot)) continue;
      const free = COOP_EQUIPMENT.filter((e) => !findBookingConflict(bookings, e.id, date, slot));
      if (free.length > 0) return { date, slot, free };
    }
  }
  return undefined;
}

export function bookedForLabel(
  booking: EquipmentBooking,
  members: CoopMember[],
  groupRecords: CoopGroupRecord[]
): string {
  if (booking.bookedFor.type === 'group') {
    return groupRecords.find((g) => g.id === booking.bookedFor.id)?.name || 'Removed group';
  }
  return members.find((m) => m.id === booking.bookedFor.id)?.fullName || 'Former member';
}

/** Crop-calendar dates shown on the cooperative calendar. */
export const COOP_CROP_WINDOWS: CropWindow[] = [
  {
    id: 'cw-spray-window',
    title: 'Spray window opens',
    date: '29/09/2026',
    time: '14:00',
    note: "Rain ends Tuesday 14:00. Spraying after that won't wash off.",
  },
  {
    id: 'cw-planting-closes',
    title: 'Planting time closes',
    date: '10/10/2026',
    time: '',
    note: 'Planting & sowing runs 15/09 to 10/10.',
  },
  {
    id: 'cw-weeding-starts',
    title: 'Weeding and fungicide start',
    date: '15/10/2026',
    time: '',
    note: 'Weeding & fungicide runs 15/10 to 20/11.',
  },
];

// =========================================================================
// TRAINING (store fields `trainingMaterials`, `trainingShares`) — lessons are written by the
// agricultural officer (sidebar Training); the cooperative leader shares them with groups and the
// farmer opens them from the bell or Recommendations. Audio and video files are planned media.
// =========================================================================
export const TRAINING_FORMATS: TrainingMaterial['format'][] = ['Guide', 'Audio', 'Video'];

export const INITIAL_TRAINING_MATERIALS: TrainingMaterial[] = [
  {
    id: 'tm-late-blight',
    title: 'Recognising late blight early',
    format: 'Audio',
    language: 'Kinyarwanda',
    length: '4 min',
    summary: 'How to spot the first dark spots on potato leaves and what to do the same day.',
    content:
      'Walk your rows in the morning after rain.\nLook under the lower leaves for dark, wet-looking spots.\nA white ring around a spot means blight is growing.\nRemove and bury sick leaves the same day.\nTell your group lead and your officer.',
    thumbnail: '/media/training-late-blight.jpg',
    authorName: 'Claudine M.',
  },
  {
    id: 'tm-bean-staking',
    title: 'Staking climbing beans',
    format: 'Video',
    language: 'Kinyarwanda',
    length: '6 min',
    summary: 'Setting strong stakes so beans stay up in heavy rain and wind.',
    content:
      'Use stakes about 2 m long.\nPush each stake 30 cm into the soil.\nTie two stakes together at the top in windy places.\nGuide the bean stem around the stake.\nCheck the stakes again after each storm.',
    thumbnail: '/media/training-bean-staking.jpg',
    authorName: 'Claudine M.',
  },
  {
    id: 'tm-drainage',
    title: 'Clearing drainage channels on terraces',
    format: 'Guide',
    language: 'English',
    length: '3 pages',
    summary: 'Step-by-step guide to keep water moving off terraces before a downpour.',
    content:
      'Find where water stands after rain.\nDig the channel along the terrace edge, 15 cm deep.\nRemove mud and stones from the channel.\nMake the end of the channel lead to a safe outlet.\nClear it again before every heavy rain.',
    thumbnail: '/media/training-drainage.jpg',
    authorName: 'Claudine M.',
  },
  {
    id: 'tm-fungicide-safety',
    title: 'Safe use of fungicides',
    format: 'Audio',
    language: 'Kinyarwanda',
    length: '5 min',
    summary: 'Protective clothing, mixing, and cleaning the sprayer after use.',
    content:
      'Wear boots, gloves and long sleeves.\nMix only the amount on the label.\nSpray on a dry, calm afternoon.\nWash the sprayer away from water sources.\nWash your hands before eating.',
    thumbnail: '/media/training-fungicide-safety.jpg',
    authorName: 'Claudine M.',
  },
];

/** Seed: the late blight lesson was shared with Kinigi growers the day before NOW. */
export const INITIAL_TRAINING_SHARES: TrainingShare[] = [
  { id: 'share-1', materialId: 'tm-late-blight', audience: ['grp-kinigi'], sharedOn: '27/09/2026' },
];

/** Lessons shared with a group (or all), newest share first, each lesson once. */
export function lessonsForGroup(
  shares: TrainingShare[],
  materials: TrainingMaterial[],
  groupId: string | undefined
): { material: TrainingMaterial; share: TrainingShare }[] {
  if (!groupId) return [];
  const seen = new Set<string>();
  return [...shares]
    .sort((a, b) => parseDMY(b.sharedOn).getTime() - parseDMY(a.sharedOn).getTime())
    .filter((s) => s.audience === 'all' || s.audience.includes(groupId))
    .flatMap((share) => {
      const material = materials.find((m) => m.id === share.materialId);
      if (!material || seen.has(material.id)) return [];
      seen.add(material.id);
      return [{ material, share }];
    });
}

// =========================================================================
// BROADCASTS — who receives what
// =========================================================================
/** Does this officer broadcast reach a farmer in this sector? */
export function messageReachesSector(message: CoopMessage, sector: string): boolean {
  return message.sectors.includes('All sectors') || message.sectors.includes(sector);
}

// =========================================================================
// JOIN REQUESTS (store field `coopJoinRequests`) — a farmer picks a cooperative at sign-up or in
// Settings; the cooperative leader accepts and places them in a group (Dashboard → Needs you today).
// =========================================================================
export const INITIAL_COOP_JOIN_REQUESTS: CoopJoinRequest[] = [
  {
    id: 'join-1',
    fullName: 'Vestine Mukandayisenga',
    phone: '+250 788 000 081',
    sector: 'Kinigi',
    cell: 'Nyonirima',
    crops: ['Climbing Beans'],
    cooperative: 'Musanze Potato Growers Cooperative',
    requestedOn: '27/09/2026',
    status: 'pending',
  },
  {
    id: 'join-2',
    fullName: 'Pacifique Niyonzima',
    phone: '+250 788 000 082',
    sector: 'Nyange',
    cell: 'Cyivugiza',
    crops: ['Irish Potato'],
    cooperative: 'Musanze Potato Growers Cooperative',
    requestedOn: '28/09/2026',
    status: 'pending',
  },
];

/** The group the app suggests for a new member: their sector's group, if the cooperative has one. */
export function suggestGroupFor(request: Pick<CoopJoinRequest, 'sector'>, groups: CoopGroupRecord[]): string {
  return groups.find((g) => g.sector === request.sector)?.id || '';
}

/** Did this member acknowledge the warning (themselves or told in person by the leader)? */
export function memberAcknowledged(m: CoopMember, warningId: string): boolean {
  return !!m.acknowledged[warningId] || !!m.toldInPerson?.includes(warningId);
}

export const COOPERATIVE_DATA: CoopData = {
  cooperativeName: 'Musanze Potato Growers Cooperative',
  leader: {
    name: 'Aline Uwimana',
    roleTitle: 'Cooperative leader · Musanze Potato Growers',
    phone: '+250 788 000 034',
    initials: 'AU',
  },
};

// =========================================================================
// BROADCASTS (store field `messages`) — sent by the agricultural officer from the Messages page
// to one or more Musanze sectors (or all of them). Counts come from the admin sector register.
// =========================================================================
function broadcastFarmers(sectors: string[]): number {
  if (sectors.includes('All sectors')) return totalRegisteredFarmers(INITIAL_SECTOR_REGISTER);
  return sectors.reduce((sum, s) => sum + registeredFarmers(INITIAL_SECTOR_REGISTER, s), 0);
}

const OFFICER_BROADCAST_SENDER = {
  senderName: OFFICER_DATA.profile.fullName,
  senderRole: 'officer' as const,
  senderCoop: OFFICER_DATA.profile.roleTitle,
};

export const INITIAL_COOP_MESSAGES: CoopMessage[] = [
  {
    id: 'msg-officer-1',
    ...OFFICER_BROADCAST_SENDER,
    sectors: ['All sectors'],
    recipientCount: broadcastFarmers(['All sectors']),
    deliveredCount: broadcastFarmers(['All sectors']),
    channelSplit: computeChannelSplit(broadcastFarmers(['All sectors'])),
    channels: ['SMS', 'Voice', 'In-app'],
    sentAt: '26/09 09:30',
    messageEn: 'Heavy rain from Tuesday 02:00. Clear terrace drains today and do not spray until the rain passes.',
    messageRw: "Imvura nyinshi itangira kuwa kabiri saa munani. Sukuramo imiferege y'amazi kandi ntukore imiti kugeza imvura ishize.",
    appReads: 301,
    isDemo: false,
  },
  {
    id: 'msg-officer-2',
    ...OFFICER_BROADCAST_SENDER,
    sectors: ['Kinigi', 'Muhoza'],
    recipientCount: broadcastFarmers(['Kinigi', 'Muhoza']),
    deliveredCount: broadcastFarmers(['Kinigi', 'Muhoza']),
    channelSplit: computeChannelSplit(broadcastFarmers(['Kinigi', 'Muhoza'])),
    channels: ['SMS', 'Voice', 'In-app'],
    sentAt: '24/09 15:00',
    messageEn: 'Late blight risk is high for potato. Check the lower leaves each morning and remove sick leaves.',
    messageRw: "Ingorane y'indwara y'ibibara ku birayi ni nyinshi. Reba amababi yo hasi buri gitondo kandi ukureho abarwaye.",
    appReads: 88,
    isDemo: false,
  },
  {
    id: 'msg-officer-3',
    ...OFFICER_BROADCAST_SENDER,
    sectors: ['Busogo', 'Muhoza'],
    recipientCount: broadcastFarmers(['Busogo', 'Muhoza']),
    deliveredCount: broadcastFarmers(['Busogo', 'Muhoza']),
    channelSplit: computeChannelSplit(broadcastFarmers(['Busogo', 'Muhoza'])),
    channels: ['SMS', 'Voice', 'In-app'],
    sentAt: '21/09 10:15',
    messageEn: 'Fungicide bulk buying closes Wednesday 17:00 at the sector collection points.',
    messageRw: "Igihe cyo kugurira hamwe imiti yo gutera kirangira kuwa gatatu saa kumi n'imwe ku bigo by'umurenge.",
    appReads: 79,
    isDemo: false,
  },
];




// =========================================================================
// ADMINISTRATION (users & access, permissions, audit, system status)
// =========================================================================
export const ROLE_LABELS: Record<AppRole, string> = {
  farmer: 'Farmer',
  cooperative: 'Cooperative leader',
  officer: 'Agricultural officer',
  researcher: 'Researcher',
  admin: 'Administrator',
};

export const ROLE_ORDER: AppRole[] = ['farmer', 'cooperative', 'officer', 'researcher', 'admin'];

export const PERMISSIONS: { id: PermissionId; label: string; hint: string }[] = [
  { id: 'view_forecasts', label: 'See forecasts', hint: 'The risk forecast and the warnings' },
  { id: 'issue_warnings', label: 'Issue warnings', hint: 'Send, change and end warnings to farmers' },
  { id: 'verify_reports', label: 'Check farmer reports', hint: 'Confirm or question what farmers report' },
  { id: 'message_members', label: 'Message farmers', hint: 'Send messages to the farmers of chosen sectors' },
  { id: 'manage_members', label: 'Manage cooperative members', hint: 'Accept members and place them in groups' },
  { id: 'view_research_data', label: 'See research data', hint: 'Farmer reports without names' },
  { id: 'export_data', label: 'Download data', hint: 'Save reports and data files' },
  { id: 'upload_weather_data', label: 'Upload weather data', hint: 'Station readings and rain forecasts' },
  { id: 'manage_data_sources', label: 'Manage data sources', hint: 'Connect and check the data coming in' },
  { id: 'manage_users', label: 'Manage people', hint: 'Accounts, roles and what each role can do' },
];

/** What each role is for, in one plain line (admin: What each role can do, Add user). */
export const ROLE_PURPOSE: Record<AppRole, string> = {
  farmer: 'Gets warnings and advice, and reports from the field',
  cooperative: 'Looks after the members of one cooperative',
  officer: 'Warns farmers and checks what they report',
  researcher: 'Studies how good the forecasts are',
  admin: 'Runs the system and decides who gets in',
};

export const INITIAL_ROLE_PERMISSIONS: RolePermissions = {
  farmer: ['view_forecasts'],
  cooperative: ['view_forecasts', 'manage_members'],
  // Broadcasts belong to the officer since 26/11/2026
  officer: ['view_forecasts', 'issue_warnings', 'verify_reports', 'message_members', 'export_data', 'upload_weather_data'],
  researcher: ['view_forecasts', 'view_research_data', 'export_data'],
  // The administrator keeps the feed connections; the officer uploads the readings and forecasts
  admin: PERMISSIONS.map((p) => p.id).filter((id) => id !== 'upload_weather_data'),
};

/** Seeded events before NOW; the store appends real events as the demo runs. */
export const INITIAL_AUDIT_EVENTS: AuditEvent[] = [
  { id: 'aud-1', at: '27/09/2026 10:15', actor: 'Esther Nyirabagenzi', actorRole: 'officer', action: 'Requested access', target: 'Agricultural officer · Musanze' },
  { id: 'aud-1b', at: '27/09/2026 16:20', actor: 'Innocent Mugabo', actorRole: 'officer', action: 'Signed in', target: 'Agricultural officer' },
  { id: 'aud-2', at: '28/09/2026 07:55', actor: 'Grace Ingabire', actorRole: 'admin', action: 'Signed in', target: 'Administrator' },
  { id: 'aud-3', at: '28/09/2026 08:10', actor: 'Claudine Mukamana', actorRole: 'officer', action: 'Signed in', target: 'Agricultural officer' },
  { id: 'aud-3b', at: '28/09/2026 09:25', actor: 'Aline Uwimana', actorRole: 'cooperative', action: 'Signed in', target: 'Cooperative leader' },
  { id: 'aud-4', at: '28/09/2026 09:40', actor: 'Celestin Ndayambaje', actorRole: 'cooperative', action: 'Requested access', target: 'Kinigi Bean Farmers Union' },
  { id: 'aud-4b', at: '28/09/2026 11:40', actor: 'Marie Uwase', actorRole: 'farmer', action: 'Signed in', target: 'Farmer' },
  { id: 'aud-5', at: '28/09/2026 13:00', actor: 'System', actorRole: 'system', action: 'Issued warning', target: 'Late Blight Threat · High' },
  { id: 'aud-5b', at: '28/09/2026 13:40', actor: 'Jean-Baptiste Ndayisaba', actorRole: 'farmer', action: 'Signed in', target: 'Farmer' },
  { id: 'aud-6', at: '28/09/2026 13:40', actor: 'System', actorRole: 'system', action: 'Issued warning', target: 'Heavy Rain Influx · Watch' },
];

/** The record of what happened, sorted into the questions an administrator asks. First match wins. */
export type AuditKind = 'sign_ins' | 'farmer_data' | 'files' | 'warnings' | 'people' | 'system';
export const AUDIT_KINDS: { id: AuditKind; label: string; about: string; match: RegExp }[] = [
  { id: 'sign_ins', label: 'Sign-ins', about: 'Who signed in or signed up.', match: /^Signed |sign-in alert/ },
  { id: 'farmer_data', label: 'Farmer reports', about: "Who opened, confirmed or rejected a farmer's report.", match: /(?<!district )report$/ },
  { id: 'files', label: 'Reports and files', about: 'Reports made or sent, and files taken out of the system or put into it.', match: /^(Exported|Uploaded|Imported)|district report/ },
  { id: 'warnings', label: 'Warnings and advice', about: 'What was sent to farmers, and the rules behind it.', match: /warning|risk type|threshold|question|message|advice|plan-ahead|lesson|told in person/ },
  { id: 'people', label: 'People and access', about: 'Who was let in, changed or suspended.', match: /access|user|invitation|role|permissions|request|profile|password|register/ },
  { id: 'system', label: 'Settings and other', about: 'Settings, data processing, meetings and bookings.', match: /.*/ },
];
export function auditKindOf(event: AuditEvent): AuditKind {
  // Report files (Exported report) are downloads; a farmer's own report is not
  if (/^Exported/.test(event.action)) return 'files';
  return AUDIT_KINDS.find((k) => k.match.test(event.action))!.id;
}

/** 'DD/MM/YYYY HH:MM' at NOW, for events created during the demo. */
export const NOW_STAMP = `${NOW.dateFormatted} ${NOW.timeFormatted}`;

/** Sortable key for 'DD/MM/YYYY HH:MM'. */
export function stampSortKey(stamp: string): number {
  const m = stamp.match(/(\d{2})\/(\d{2})\/(\d{4})\s+(\d{2}):(\d{2})/);
  return m ? Number(`${m[3]}${m[2]}${m[1]}${m[4]}${m[5]}`) : 0;
}

/** Data feeds behind the forecasts (all simulated in the prototype). */
/**
 * The forecast model behind IHINGA AI (simulated in this prototype). It was trained on the datasets
 * below and reads the data sources every run to produce the 15 sector forecasts in `rainForecasts`.
 * Dataset years are illustrative.
 */
export const FORECAST_MODEL = {
  name: 'IHINGA forecast model',
  trainedOn: [
    { source: 'Meteo Rwanda', what: 'Daily rain and temperature from the Musanze weather stations', years: '2010–2025' },
    { source: 'MINAGRI', what: 'Crop calendars and planting data for Musanze', years: '2015–2025' },
    { source: 'Satellite', what: 'Daily rain estimates for every sector', years: '2010–2025' },
    { source: 'Satellite', what: 'How green the crops are, every week', years: '2015–2025' },
  ],
};

/** The data the model reads every run (store field `dataSources`; all simulated). */
export const INITIAL_DATA_SOURCES: DataSourceStatus[] = [
  { id: 'ds-stations', name: 'Weather stations (Meteo Rwanda)', kind: 'Station network', status: 'Healthy', lastSync: '28/09 13:55', note: '6 of 6 Musanze stations sending', endpoint: 'stations.ihinga.demo/musanze', schedule: 'Every 15 minutes', recordsToday: 336, expectedToday: 336 },
  { id: 'ds-satellite', name: 'Satellite rain', kind: 'Satellite', status: 'Healthy', lastSync: '28/09 12:00', note: 'Rain estimate for every sector', endpoint: 'satellite.ihinga.demo/rain-daily', schedule: 'Daily at 12:00', recordsToday: 15, expectedToday: 15 },
  { id: 'ds-vegetation', name: 'Crop greenness (satellite)', kind: 'Satellite', status: 'Healthy', lastSync: '27/09 06:00', note: 'Weekly picture of every sector', endpoint: 'satellite.ihinga.demo/ndvi-weekly', schedule: 'Weekly on Sunday', recordsToday: 15, expectedToday: 15 },
  { id: 'ds-crops', name: 'Crop data (MINAGRI)', kind: 'Crop data', status: 'Healthy', lastSync: '01/09 08:00', note: 'Season 2026/27 A crop calendar', endpoint: 'crops.ihinga.demo/musanze', schedule: 'Monthly on day 1', recordsToday: 15, expectedToday: 15 },
  { id: 'ds-manual', name: 'Officer uploads', kind: 'File upload', status: 'Delayed', lastSync: '21/09 16:30', note: 'Weekly rain gauge file is late', endpoint: 'Officer upload (Weather data page)', schedule: 'Weekly (by the officer)', recordsToday: 0, expectedToday: 42 },
];

/** Kept for the admin dashboard; reads the seeded list. */
export const DATA_SOURCES = INITIAL_DATA_SOURCES;

/** % of expected records received today. */
export function sourceCompleteness(source: DataSourceStatus): number {
  return source.expectedToday > 0 ? Math.round((source.recordsToday / source.expectedToday) * 100) : 100;
}



// =========================================================================
// SECURITY & AUDIT
// =========================================================================
export const INITIAL_LOGIN_ATTEMPTS: LoginAttempt[] = [
  { id: 'la-1', at: '27/09/2026 16:20', identifier: 'innocent.m@ihinga.demo', accountName: 'Innocent Mugabo', role: 'officer', success: true, device: 'Laptop · Chrome', location: 'Muhoza' },
  { id: 'la-2', at: '28/09/2026 06:41', identifier: '+250 786 902 117', accountName: 'Theophile Nsabimana', role: 'farmer', success: false, device: 'Phone · SMS app', location: 'Muhoza', reason: 'Account suspended' },
  { id: 'la-3', at: '28/09/2026 07:55', identifier: 'grace.i@ihinga.demo', accountName: 'Grace Ingabire', role: 'admin', success: true, device: 'Laptop · Firefox', location: 'Muhoza' },
  { id: 'la-4', at: '28/09/2026 08:10', identifier: 'claudine.m@ihinga.demo', accountName: 'Claudine Mukamana', role: 'officer', success: true, device: 'Laptop · Chrome', location: 'Muhoza' },
  { id: 'la-5', at: '28/09/2026 09:25', identifier: '+250 788 000 034', accountName: 'Aline Uwimana', role: 'cooperative', success: true, device: 'Phone · Android', location: 'Kinigi' },
  // Five failed attempts in a few minutes on one officer account -> anomaly alert
  { id: 'la-6', at: '28/09/2026 11:02', identifier: 'innocent.m@ihinga.demo', accountName: 'Innocent Mugabo', role: 'officer', success: false, device: 'Unknown · Chrome', location: 'Outside Musanze', reason: 'Wrong password' },
  { id: 'la-7', at: '28/09/2026 11:03', identifier: 'innocent.m@ihinga.demo', accountName: 'Innocent Mugabo', role: 'officer', success: false, device: 'Unknown · Chrome', location: 'Outside Musanze', reason: 'Wrong password' },
  { id: 'la-8', at: '28/09/2026 11:03', identifier: 'innocent.m@ihinga.demo', accountName: 'Innocent Mugabo', role: 'officer', success: false, device: 'Unknown · Chrome', location: 'Outside Musanze', reason: 'Wrong password' },
  { id: 'la-9', at: '28/09/2026 11:04', identifier: 'innocent.m@ihinga.demo', accountName: 'Innocent Mugabo', role: 'officer', success: false, device: 'Unknown · Chrome', location: 'Outside Musanze', reason: 'Wrong password' },
  { id: 'la-10', at: '28/09/2026 11:05', identifier: 'innocent.m@ihinga.demo', accountName: 'Innocent Mugabo', role: 'officer', success: false, device: 'Unknown · Chrome', location: 'Outside Musanze', reason: 'Wrong password' },
  { id: 'la-10b', at: '28/09/2026 11:40', identifier: '+250 785 410 233', accountName: 'Marie Uwase', role: 'farmer', success: true, device: 'Phone · Android', location: 'Busogo' },
  { id: 'la-11', at: '28/09/2026 13:40', identifier: '+250 788 000 012', accountName: 'Jean-Baptiste Ndayisaba', role: 'farmer', success: true, device: 'Phone · Android', location: 'Kinigi' },
];

/** N failed sign-ins on one identifier = an anomaly alert. */
export const FAILED_SIGN_IN_ALERT_AT = 5;

export function computeSignInAnomalies(attempts: LoginAttempt[]) {
  const byIdentifier = new Map<string, LoginAttempt[]>();
  attempts.filter((a) => !a.success && a.reason === 'Wrong password').forEach((a) =>
    byIdentifier.set(a.identifier, [...(byIdentifier.get(a.identifier) || []), a])
  );
  return Array.from(byIdentifier.entries())
    .filter(([, list]) => list.length >= FAILED_SIGN_IN_ALERT_AT)
    .map(([identifier, list]) => ({
      identifier,
      accountName: list[0].accountName || identifier,
      count: list.length,
      first: list[0].at,
      last: list[list.length - 1].at,
      location: list[list.length - 1].location,
    }));
}

/** Audit action recorded when the administrator closes a sign-in alert after checking with the person. */
export const SIGN_IN_ALERT_CHECKED = 'Checked sign-in alert';

/**
 * Sign-in alerts still open. An alert closes when the account is suspended, or when the administrator
 * records that the person was asked (an audit event after the last wrong password).
 */
export function computeOpenSignInAlerts(attempts: LoginAttempt[], accounts: UserAccount[], events: AuditEvent[]) {
  return computeSignInAnomalies(attempts)
    .map((a) => {
      const mine = attempts.filter((x) => x.identifier === a.identifier && x.success);
      const before = mine.filter((x) => stampSortKey(x.at) < stampSortKey(a.first));
      return {
        ...a,
        account: accounts.find((x) => x.email === a.identifier || x.phone === a.identifier),
        /** Somebody signed in on this account after the wrong passwords started. */
        gotIn: mine.some((x) => stampSortKey(x.at) >= stampSortKey(a.first)),
        usualLocation: before[before.length - 1]?.location,
      };
    })
    .filter(
      (a) =>
        a.account?.status !== 'suspended' &&
        !events.some(
          (e) => e.action === SIGN_IN_ALERT_CHECKED && e.target === a.accountName && stampSortKey(e.at) >= stampSortKey(a.last)
        )
    );
}

export const INITIAL_SECURITY_SETTINGS: SecuritySettings = {
  twoStepRoles: ['officer', 'admin'],
  timeoutMinutes: { farmer: 60, cooperative: 60, researcher: 30, officer: 15, admin: 15 },
  passwordMinLength: 8,
  passwordNeedsNumber: true,
  lockAfterFailed: 5,
  retentionMonths: 24,
};

/** Simulated security status shown on the settings tab. */
export const ENCRYPTION_STATUS = [
  { id: 'enc-rest', label: 'Stored data is locked (encrypted)', detail: 'Only people with access can read it' },
  { id: 'enc-transit', label: 'Data is locked while it travels', detail: 'Nobody can read it between the phone and the system' },
  { id: 'enc-backup', label: 'A copy is saved every day', detail: 'Last copy 28/09 at 02:00' },
];

// =========================================================================
// DATA PROCESSING
// =========================================================================
export const PROCESSING_STAGES = [
  { id: 'ingest', label: 'Collect', detail: 'New readings come in from every source' },
  { id: 'clean', label: 'Clean', detail: 'Repeated and impossible readings are removed' },
  { id: 'gaps', label: 'Fill missing', detail: 'Readings a station did not send are estimated' },
  { id: 'outliers', label: 'Set aside odd readings', detail: 'Readings very different from nearby stations are not used' },
  { id: 'aggregate', label: 'Add up', detail: 'Rain is added up into totals' },
  { id: 'normals', label: 'Compare with normal', detail: 'Totals are compared with the usual rain' },
  { id: 'ready', label: 'Update the forecast', detail: 'Farmers and officers see the new forecast' },
] as const;

export const INITIAL_PROCESSING_SETTINGS: ProcessingSettings = {
  gapMethod: 'Linear between neighbours',
  outlierThresholdSd: 3,
  interpolation: 'Inverse distance',
  aggregation: 'Daily',
};

export const INITIAL_PROCESSING_RUNS: ProcessingRun[] = [
  { id: 'run-1', startedAt: '27/09/2026 18:00', trigger: 'Scheduled', status: 'Completed', durationMin: 4, recordsIn: 412, gapsFilled: 6, outliersFlagged: 1, rules: INITIAL_PROCESSING_SETTINGS },
  { id: 'run-2', startedAt: '28/09/2026 00:00', trigger: 'Scheduled', status: 'Completed', durationMin: 4, recordsIn: 398, gapsFilled: 3, outliersFlagged: 0, rules: INITIAL_PROCESSING_SETTINGS },
  { id: 'run-3', startedAt: '28/09/2026 06:00', trigger: 'Scheduled', status: 'Completed with warnings', durationMin: 5, recordsIn: 405, gapsFilled: 11, outliersFlagged: 2, rules: INITIAL_PROCESSING_SETTINGS },
  { id: 'run-4', startedAt: '28/09/2026 12:00', trigger: 'Scheduled', status: 'Completed', durationMin: 4, recordsIn: 381, gapsFilled: 4, outliersFlagged: 1, rules: INITIAL_PROCESSING_SETTINGS },
];

/** More filled-in readings than this and an update is marked "some data missing". */
const MANY_GAPS = 10;
/** Odd readings an update sets aside at each strictness (simulated; "Normal" is what the last automatic update found). */
export const ODD_READINGS_SET_ASIDE: Record<number, number> = { 2: 3, 3: 1, 4: 0 };

/**
 * An update started by the administrator (simulated). It reads what the sources have sent so far. The same
 * gaps are filled as in the last automatic update: a file an officer has not sent is missing, not filled in.
 */
export function simulateProcessingRun(
  trigger: ProcessingRun['trigger'],
  settings: ProcessingSettings,
  sources: DataSourceStatus[],
  runs: ProcessingRun[]
): ProcessingRun {
  const lastAutomatic = [...runs].reverse().find((x) => x.trigger === 'Scheduled');
  const gapsFilled = lastAutomatic?.gapsFilled ?? 0;
  return {
    id: `run-demo-${runs.length + 1}`,
    startedAt: NOW_STAMP,
    trigger,
    status: gapsFilled > MANY_GAPS ? 'Completed with warnings' : 'Completed',
    durationMin: lastAutomatic?.durationMin ?? 0,
    recordsIn: sources.reduce((sum, d) => sum + d.recordsToday, 0),
    gapsFilled,
    outliersFlagged: ODD_READINGS_SET_ASIDE[settings.outlierThresholdSd],
    rules: settings,
  };
}

export const PROCESSING_SCHEDULE = { every: 'Every 6 hours', nextAt: '28/09/2026 18:00' };

/** Plain words for the processing settings and run history (stored values stay technical). */
export const PROCESSING_LABELS = {
  gapMethod: {
    'Linear between neighbours': 'Average of the readings before and after',
    'Nearest station': 'Copy the nearest station',
    'Climatology for the day': 'Use the normal for that day',
  } as Record<ProcessingSettings['gapMethod'], string>,
  outlier: { 2: 'Strict, set aside more', 3: 'Normal', 4: 'Relaxed, set aside fewer' } as Record<number, string>,
  interpolation: {
    'Inverse distance': 'Blend nearby stations (closer counts more)',
    'Nearest station': 'Use the nearest station',
    'Kriging (simulated)': 'Advanced blending (simulated)',
  } as Record<ProcessingSettings['interpolation'], string>,
  aggregation: { Daily: 'Day', Dekadal: '10 days', Monthly: 'Month' } as Record<ProcessingSettings['aggregation'], string>,
  trigger: { Scheduled: 'By itself', 'Run now': 'Started by an administrator', Reprocess: 'Done again with new rules' } as Record<ProcessingRun['trigger'], string>,
  status: { Completed: 'Done', 'Completed with warnings': 'Done, some data missing' } as Record<ProcessingRun['status'], string>,
  /** The same missing reading under each rule (illustrative). */
  gapExample: {
    'Linear between neighbours': 'The station sent 12 mm, nothing, then 14 mm. The missing one becomes 13 mm.',
    'Nearest station': 'The nearest station sent 11 mm. The missing one becomes 11 mm.',
    'Climatology for the day': 'It usually rains 9 mm on this day. The missing one becomes 9 mm.',
  } as Record<ProcessingSettings['gapMethod'], string>,
  sourceStatus: { Healthy: 'Up to date', Delayed: 'Late', Error: 'Not working' } as Record<DataSourceStatus['status'], string>,
};

/** Sample manual station upload: 4 valid rows, 2 with problems. Kinigi's 13:58 reading becomes the latest. */
export const SAMPLE_RAIN_GAUGE_CSV = [
  'station,date,time,rain_mm,temp_c,humidity_pct,wind_kmh',
  'Kinigi gauge,28/09/2026,13:58,14.5,21,84,14',
  'Busogo gauge,28/09/2026,13:58,13.0,20,85,12',
  'Muhoza gauge,27/09/2026,18:00,9.5,19,82,6',
  'Remera gauge,27/09/2026,18:00,21.0,18,88,9',
  'Kinigi gauge,31/09/2026,12:00,12.0,22,80,8',
  'Busogo gauge,27/09/2026,18:00,-4,23,140,7',
].join('\n');

export const RAIN_GAUGES = Object.keys(STATION_SECTOR);

export function parseRainGaugeCsv(text: string) {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const header = (lines[0] || '').toLowerCase().split(',').map((h) => h.trim());
  const missing = ['station', 'date', 'time', 'rain_mm', 'temp_c', 'humidity_pct'].filter((c) => !header.includes(c));
  if (missing.length > 0) return { rows: [], headerError: `Missing columns: ${missing.join(', ')}.` };
  const rows = lines.slice(1).map((line, i) => {
    const cells = line.split(',').map((c) => c.trim());
    const get = (n: string) => cells[header.indexOf(n)] || '';
    const station = get('station');
    const date = get('date');
    const time = get('time');
    const rain = Number(get('rain_mm'));
    const temp = Number(get('temp_c'));
    const humidity = Number(get('humidity_pct'));
    const errors: string[] = [];
    if (!RAIN_GAUGES.includes(station)) errors.push(`${station || 'Station'} is not a known gauge`);
    const m = date.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    const d = m ? new Date(Number(m[3]), Number(m[2]) - 1, Number(m[1])) : null;
    const t = time.match(/^(\d{2}):(\d{2})$/);
    if (!m || !d || d.getDate() !== Number(m[1])) errors.push('Date must be a real DD/MM/YYYY date');
    else if (!t || Number(t[1]) > 23 || Number(t[2]) > 59) errors.push('Time must be HH:MM');
    else if (parseDMY(date, time).getTime() > NOW_DATE.getTime()) errors.push('Reading is after now');
    if (get('rain_mm') === '' || Number.isNaN(rain) || rain < 0 || rain > 300) errors.push('Rain must be 0–300 mm');
    if (get('temp_c') === '' || Number.isNaN(temp) || temp < -5 || temp > 40) errors.push('Temperature must be -5 to 40 °C');
    if (get('humidity_pct') === '' || Number.isNaN(humidity) || humidity < 0 || humidity > 100) errors.push('Humidity must be 0–100%');
    // wind_kmh is optional; when given it must be a real speed
    const windKmh = get('wind_kmh') === '' ? undefined : Number(get('wind_kmh'));
    if (windKmh !== undefined && (Number.isNaN(windKmh) || windKmh < 0 || windKmh > 150)) errors.push('Wind must be 0–150 km/h');
    return { line: i + 2, station, date, time, rainMm: rain, tempC: temp, humidityPct: humidity, windKmh, errors };
  });
  return { rows, headerError: null as string | null };
}

/** Sample forecast upload: replaces days in the store's 30-day series (2 rows with problems). */
export const SAMPLE_FORECAST_CSV = [
  'sector,date,rain_mm,temp_max_c,temp_min_c',
  'Kinigi,29/09/2026,65,18,11',
  'Kinigi,30/09/2026,34,20,12',
  'Busogo,29/09/2026,62,19,11',
  'Remera,29/09/2026,52,19,12',
  'Muhoza,29/09/2026,45,21,13',
  'Kinigi,27/09/2026,20,22,13',
  'Nyabihu,29/09/2026,30,20,12',
].join('\n');

export function parseForecastCsv(text: string, forecasts: SectorRainForecast[]) {
  const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
  const header = (lines[0] || '').toLowerCase().split(',').map((h) => h.trim());
  const missing = ['sector', 'date', 'rain_mm'].filter((c) => !header.includes(c));
  if (missing.length > 0) return { rows: [], headerError: `Missing columns: ${missing.join(', ')}.` };
  const rows = lines.slice(1).map((line, i) => {
    const cells = line.split(',').map((c) => c.trim());
    const get = (n: string) => cells[header.indexOf(n)] || '';
    const sector = get('sector');
    const date = get('date');
    const rain = Number(get('rain_mm'));
    const errors: string[] = [];
    const f = forecasts.find((x) => x.sector === sector);
    let dayIndex = -1;
    if (!f) errors.push(`${sector || 'Sector'} is not a Musanze sector`);
    const m = date.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
    if (!m) errors.push('Date must be DD/MM/YYYY');
    else if (f) {
      dayIndex = Math.round((parseDMY(date).getTime() - parseDMY(f.startDate).getTime()) / 86400000);
      if (dayIndex < 0 || dayIndex >= f.dailyMm.length) errors.push(`Date must be within the ${f.dailyMm.length}-day forecast from ${f.startDate}`);
    }
    if (get('rain_mm') === '' || Number.isNaN(rain) || rain < 0 || rain > 300) errors.push('Rain must be 0–300 mm');
    // temp_max_c and temp_min_c are optional; when given they replace the day's high and low
    const tempMaxC = get('temp_max_c') === '' ? undefined : Number(get('temp_max_c'));
    const tempMinC = get('temp_min_c') === '' ? undefined : Number(get('temp_min_c'));
    const badTemp = (t: number | undefined) => t !== undefined && (Number.isNaN(t) || t < -5 || t > 40);
    if (badTemp(tempMaxC) || badTemp(tempMinC)) errors.push('Temperature must be -5 to 40 °C');
    else if (tempMaxC !== undefined && tempMinC !== undefined && tempMinC > tempMaxC) errors.push('Low must not be above high');
    return { line: i + 2, sector, date, rainMm: rain, tempMaxC, tempMinC, dayIndex, errors };
  });
  return { rows, headerError: null as string | null };
}

// =========================================================================
// NOTIFICATIONS, SMS & VOICE
// =========================================================================
export const SMS_MAX_CHARS = 160;

export const INITIAL_MESSAGE_TEMPLATES: MessageTemplate[] = [
  {
    id: 'tpl-warning',
    kind: 'Warning',
    name: 'Weather warning',
    en: '{level} warning for {sector}: {hazard}, {time}. {action} Reply 1 if you got this.',
    rw: 'Imburira ({level}) muri {sector}: {hazard}, {time}. {action} Subiza 1 niba wabibonye.',
  },
  {
    id: 'tpl-advisory',
    kind: 'Advisory',
    name: 'Crop advisory',
    en: '{crop}: {advice}. Why: {reason}. Reply 2 for a call from your officer.',
    rw: '{crop}: {advice}. Impamvu: {reason}. Subiza 2 niba ushaka guhamagarwa.',
  },
  {
    id: 'tpl-coop',
    kind: 'Cooperative',
    name: 'Cooperative notice',
    en: '{cooperative}: {message}',
    rw: '{cooperative}: {message}',
  },
  {
    id: 'tpl-meeting',
    kind: 'Meeting',
    name: 'Meeting invitation',
    en: 'Meeting: {title}, {day} {time} at {place}. Reply 1 to confirm.',
    rw: 'Inama: {title}, {day} saa {time} kuri {place}. Subiza 1 wemeze.',
  },
];

export const INITIAL_VOICE_SETTINGS: VoiceSettings = {
  enabled: true,
  voice: 'Female voice',
  retries: 2,
  callWindow: '07:00–19:00',
};

/** Farmers who replied STOP before the demo (Jean-Baptiste joins when he stops SMS in Settings). */
export const SEEDED_SMS_OPT_OUTS: SmsOptOut[] = [
  { id: 'opt-1', name: 'Theogene Bagirishya', phone: '+250 783 220 194', sector: 'Muhoza', since: '14/09/2026', via: 'Replied STOP' },
  { id: 'opt-3', name: 'Speciose Nyiraharerimana', phone: '+250 782 941 058', sector: 'Kinigi', since: '23/09/2026', via: 'Asked the officer' },
];

/** Two-way SMS: replies received today. "1" = acknowledged. */
export const SMS_REPLIES: SmsReply[] = [
  { id: 'sms-1', at: '28/09/2026 13:44', fromName: 'Jean-Baptiste Ndayisaba', phone: '+250 788 000 012', sector: 'Kinigi', text: '1', meaning: 'Acknowledged', relatedTo: 'Heavy Rain Influx' },
  { id: 'sms-2', at: '28/09/2026 13:47', fromName: 'Odette Mukeshimana', phone: '+250 781 240 417', sector: 'Kinigi', text: '1', meaning: 'Acknowledged', relatedTo: 'Heavy Rain Influx' },
  { id: 'sms-3', at: '28/09/2026 13:52', fromName: 'Marie Uwase', phone: '+250 785 410 233', sector: 'Busogo', text: '1', meaning: 'Acknowledged', relatedTo: 'Heavy Rain Influx' },
  { id: 'sms-4', at: '28/09/2026 13:09', fromName: 'Eric Habyarimana', phone: '+250 784 318 650', sector: 'Muhoza', text: 'Can I spray on Wednesday morning?', meaning: 'Question', relatedTo: 'Late Blight Threat' },
  { id: 'sms-5', at: '28/09/2026 13:21', fromName: 'Josiane Uwamariya', phone: '+250 786 113 902', sector: 'Muhoza', text: '1', meaning: 'Acknowledged', relatedTo: 'Late Blight Threat' },
  { id: 'sms-6', at: '28/09/2026 13:58', fromName: 'Valens Munyaneza', phone: '+250 785 607 332', sector: 'Busogo', text: 'STOP', meaning: 'Stop SMS', relatedTo: 'Heavy Rain Influx' },
];

/** Everyone who stopped SMS: before the demo, plus each STOP reply. */
export const SMS_OPT_OUTS: SmsOptOut[] = [
  ...SMS_REPLIES.filter((r) => r.meaning === 'Stop SMS').map((r) => ({
    id: `opt-${r.id}`,
    name: r.fromName,
    phone: r.phone,
    sector: r.sector,
    since: r.at.slice(0, 10),
    via: 'Replied STOP',
  })),
  ...SEEDED_SMS_OPT_OUTS,
];

/** Audit action recorded when an officer has answered a farmer's SMS question. */
export const SMS_QUESTION_ANSWERED = "Answered a farmer's question";
export const smsQuestionTarget = (r: SmsReply) => `${r.fromName}: ${r.text}`;

/** Questions farmers sent by SMS, each with the event that closed it (officer Messages, admin Notifications). */
export function computeSmsQuestions(events: AuditEvent[]): { reply: SmsReply; answered?: AuditEvent }[] {
  return SMS_REPLIES.filter((r) => r.meaning === 'Question').map((reply) => ({
    reply,
    answered: events.find((e) => e.action === SMS_QUESTION_ANSWERED && e.target === smsQuestionTarget(reply)),
  }));
}

/** What a farmer can answer to any SMS. */
export const SMS_REPLY_CODES = [
  { code: '1', means: 'I got the warning' },
  { code: '2', means: 'Please call me' },
  { code: 'STOP', means: 'No more SMS' },
  { code: 'Any other words', means: 'A question for the officer' },
];

/** The blanks in a message text, in words. */
export const TEMPLATE_BLANKS: Record<string, string> = {
  level: 'risk level',
  sector: 'sector',
  hazard: 'danger',
  time: 'time',
  action: 'what to do',
  crop: 'crop',
  advice: 'advice',
  reason: 'reason',
  cooperative: 'cooperative',
  message: 'message',
  title: 'meeting name',
  day: 'day',
  place: 'place',
};

/** Reminders queued for a warning; they are only sent while that warning is active (meeting reminders come from the meetings). */
export const SCHEDULED_MESSAGES = [
  { id: 'sch-1', at: '29/09/2026 06:00', title: 'Reminder: heavy rain until 14:00 today', warningId: 'alert-rain', channel: 'SMS and calls' },
  { id: 'sch-2', at: '29/09/2026 14:30', title: 'You can spray potatoes now', warningId: 'alert-blight', channel: 'SMS' },
];

// =========================================================================
// RESEARCH (model performance — simulated results for the prototype)
// =========================================================================
/** Kinigi: forecast made the day before vs gauge-observed rainfall, last 14 days (simulated). */
export const FORECAST_VS_OBSERVED: { date: string; forecastMm: number; observedMm: number }[] = [
  { date: '14/09/2026', forecastMm: 6, observedMm: 5 },
  { date: '15/09/2026', forecastMm: 4, observedMm: 3 },
  { date: '16/09/2026', forecastMm: 0, observedMm: 1 },
  { date: '17/09/2026', forecastMm: 2, observedMm: 2 },
  { date: '18/09/2026', forecastMm: 9, observedMm: 11 },
  { date: '19/09/2026', forecastMm: 12, observedMm: 10 },
  { date: '20/09/2026', forecastMm: 15, observedMm: 18 },
  { date: '21/09/2026', forecastMm: 10, observedMm: 9 },
  { date: '22/09/2026', forecastMm: 7, observedMm: 8 },
  { date: '23/09/2026', forecastMm: 11, observedMm: 17 },
  { date: '24/09/2026', forecastMm: 14, observedMm: 13 },
  { date: '25/09/2026', forecastMm: 18, observedMm: 26 },
  { date: '26/09/2026', forecastMm: 16, observedMm: 15 },
  { date: '27/09/2026', forecastMm: 20, observedMm: 22 },
];

/** A day "hits" when the forecast is within 3 mm or 20% of what fell. */
export const FORECAST_HIT_MM = 3;
export const FORECAST_HIT_SHARE = 0.2;
export function forecastDayHit(d: { forecastMm: number; observedMm: number }): boolean {
  return Math.abs(d.forecastMm - d.observedMm) <= Math.max(FORECAST_HIT_MM, d.observedMm * FORECAST_HIT_SHARE);
}

/** A day with at least this much measured rain is a "wet day" in the forecast check. */
export const WET_DAY_MM = 15;

/** Average miss (forecast minus measured) on wet days and on the other days. */
export function computeWetDayBias(days: { forecastMm: number; observedMm: number }[]) {
  const mean = (list: typeof days) =>
    list.length > 0 ? Math.round((list.reduce((s, d) => s + d.forecastMm - d.observedMm, 0) / list.length) * 10) / 10 : 0;
  const wet = days.filter((d) => d.observedMm >= WET_DAY_MM);
  const other = days.filter((d) => d.observedMm < WET_DAY_MM);
  return { wetDays: wet.length, wetBiasMm: mean(wet), otherDays: other.length, otherBiasMm: mean(other) };
}

export function computeForecastSkill(days: { forecastMm: number; observedMm: number }[]) {
  const last10 = days.slice(-10);
  const hits = last10.filter(forecastDayHit).length;
  const errors = days.map((d) => d.forecastMm - d.observedMm);
  const misses = errors.map(Math.abs).sort((a, b) => a - b);
  return {
    /** 9 days in 10 the forecast missed by this much or less (a simple confidence range). */
    nineInTenMm: misses[Math.max(0, Math.ceil(misses.length * 0.9) - 1)] ?? 0,
    checkedDays: days.length,
    hits,
    days: last10.length,
    pct: last10.length > 0 ? Math.round((hits / last10.length) * 100) : 0,
    meanAbsErrorMm: Math.round((errors.reduce((s, e) => s + Math.abs(e), 0) / Math.max(1, errors.length)) * 10) / 10,
    biasMm: Math.round((errors.reduce((s, e) => s + e, 0) / Math.max(1, errors.length)) * 10) / 10,
    forecastTotal: days.reduce((s, d) => s + d.forecastMm, 0),
    observedTotal: days.reduce((s, d) => s + d.observedMm, 0),
  };
}

/** Longer horizons need past seasons the prototype does not hold, so they are illustrative. */
export const LONG_HORIZON_ACCURACY = [
  { horizon: 'Month', pct: 72, basis: 'Last 6 months, rain above or below normal', illustrative: true },
  { horizon: 'Season', pct: 64, basis: 'Last 4 seasons, onset within 7 days', illustrative: true },
];

/** An active warning no farmer report has confirmed yet: too early to say if it came true. */
export function isWarningTooEarly(w: WarningItem): boolean {
  return w.status === 'Active' && !w.confirmedByReports;
}

/** Warning hit rate: warnings later confirmed by farmers' field reports. Warnings too early to judge are left out. */
export function computeWarningHitRate(warnings: WarningItem[]) {
  const judged = warnings.filter((w) => !isWarningTooEarly(w));
  const confirmed = judged.filter((w) => w.confirmedByReports).length;
  return {
    confirmed,
    total: judged.length,
    pct: judged.length > 0 ? Math.round((confirmed / judged.length) * 100) : 0,
    missed: judged.filter((w) => !w.confirmedByReports),
    tooEarly: warnings.filter(isWarningTooEarly),
  };
}

const VALIDATION_REPORT_TYPES = ['Rainfall', 'Flood / damage'];

/**
 * Report-based validation: weather field reports (rainfall, flood/damage) that reached an officer,
 * and how many matched the forecast for that day and sector. Reports not checked yet are left out.
 */
export function computeReportValidation(reports: ObservationItem[]) {
  const used = reports.filter(
    (r) =>
      VALIDATION_REPORT_TYPES.includes(r.type) &&
      r.isConsistent !== undefined &&
      isReportReceived(r)
  );
  const matched = used.filter((r) => r.isConsistent).length;
  return { used: used.length, matched, pct: used.length > 0 ? Math.round((matched / used.length) * 100) : 0, reports: used };
}

/** Every sector's forecast as CSV rows: sector, date, rain_mm, temp_max_c, temp_min_c. */
export function forecastsToCsv(forecasts: SectorRainForecast[]): string {
  const rows = ['sector,date,rain_mm,temp_max_c,temp_min_c'];
  for (const f of forecasts) {
    const start = parseDMY(f.startDate);
    f.dailyMm.forEach((mm, i) => {
      const date = formatDMY(new Date(start.getFullYear(), start.getMonth(), start.getDate() + i));
      rows.push(`${f.sector},${date},${mm},${f.dailyTempMaxC[i] ?? ''},${f.dailyTempMinC[i] ?? ''}`);
    });
  }
  return rows.join('\n');
}

/** Anonymised report id for research exports (no farmer names). */
export function anonymisedReportId(reportId: string): string {
  let h = 0;
  for (let i = 0; i < reportId.length; i++) h = (h * 31 + reportId.charCodeAt(i)) >>> 0;
  return `R-${String(h % 100000).padStart(5, '0')}`;
}

export type FieldReportCheck = 'agrees' | 'differs' | 'not_checked';

/** One field report as a researcher sees it: nothing in it can point to the farmer. */
export interface AnonymisedReport {
  id: string;
  sector: string;
  type: ReportItem['type'];
  /** 'DD/MM/YYYY HH:MM' */
  date: string;
  status: ReportItem['status'];
  check: FieldReportCheck;
}

/**
 * Received reports, newest first, without name, cell, photo or the farmer's own words
 * (the description and the words typed for "Other" could name someone).
 */
export function anonymiseReports(reports: ReportItem[]): AnonymisedReport[] {
  return reports
    .filter(isReportReceived)
    .sort((a, b) => issuedAtSortKey(b.date) - issuedAtSortKey(a.date))
    .map((r) => ({
      id: anonymisedReportId(r.id),
      sector: r.sector,
      type: r.type,
      // Report dates are stored as "DD/MM HH:MM" in NOW's year
      date: r.date.replace(/^(\d{2}\/\d{2})(?!\/)/, `$1/${NOW_DATE.getFullYear()}`),
      status: r.status,
      check: r.isConsistent === undefined ? 'not_checked' : r.isConsistent ? 'agrees' : 'differs',
    }));
}

/** The chosen field reports as a CSV file (opens in Excel). */
export function fieldReportsToCsv(rows: AnonymisedReport[]): string {
  const agrees: Record<FieldReportCheck, string> = { agrees: 'yes', differs: 'no', not_checked: 'not checked yet' };
  return [
    ['report_id', 'sector', 'type', 'date', 'officer_review', 'agrees_with_forecast'],
    ...rows.map((r) => [r.id, r.sector, r.type, r.date, r.status, agrees[r.check]]),
  ]
    .map((line) => line.map((c) => `"${c.replace(/"/g, '""')}"`).join(','))
    .join('\n');
}

// =========================================================================
// DATE-TIME RANGES (warning timeframe, report period) — stored as values, text built from them
// =========================================================================
/** 00:00, 00:30 … 23:30 */
export const HALF_HOUR_TIMES = Array.from(
  { length: 48 },
  (_, i) => `${String(Math.floor(i / 2)).padStart(2, '0')}:${i % 2 ? '30' : '00'}`
);

/** 'DD/MM/YYYY HH:MM' -> Date */
export function parseStamp(stamp: string): Date {
  const [dmy, hhmm] = stamp.split(' ');
  return parseDMY(dmy, hhmm || '00:00');
}

/** Date -> 'DD/MM/YYYY HH:MM' */
export function formatStamp(d: Date): string {
  return `${formatDMY(d)} ${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`;
}

/** NOW + hours, as 'DD/MM/YYYY HH:MM' (quick chips "Next 24 h" etc.). */
export function stampHoursFromNow(hours: number): string {
  return formatStamp(new Date(NOW_DATE.getTime() + hours * 3600000));
}

/** "Mon 28/09 14:00 – Wed 30/09 18:00" from two 'DD/MM/YYYY HH:MM' values (dates only when no time). */
export function formatTimeframe(start: string, end: string): string {
  const part = (stamp: string) => {
    const [dmy, hhmm] = stamp.split(' ');
    return hhmm ? `${formatDayShort(dmy)} ${hhmm}` : formatDayShort(dmy);
  };
  return `${part(start)} – ${part(end)}`;
}

/** End must be after start. */
export function isRangeValid(start: string, end: string): boolean {
  return !!start && !!end && parseStamp(end).getTime() > parseStamp(start).getTime();
}
