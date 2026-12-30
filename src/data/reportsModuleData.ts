import {
  ChannelDelivery,
  GeneratedReport,
  GeneratedReportType,
  ReportItem,
  ReportSectionConfig,
  RiskLevel,
  ScheduledReportItem,
  SectorRainForecast,
  SectorRegisterEntry,
  WarningItem,
} from '../types';
import {
  DELIVERY_CHANNELS,
  FORECAST_RISK_DAYS,
  NOW,
  NOW_DATE,
  REPORT_TYPES,
  computeDistrictClimateRisk,
  computeSectorClimateRisk,
  formatDMY,
  parseDMY,
  warningCoversSector,
} from './musanzeData';

/** People reports can be sent to. Demo contacts only: no real office is implied. */
export const REPORT_CONTACTS = [
  { name: 'District agriculture office (demo)', email: 'agri.office@ihinga.demo' },
  { name: 'Partner extension team (demo)', email: 'extension.partner@ihinga.demo' },
  { name: 'District executive office (demo)', email: 'district.exec@ihinga.demo' },
];

export const INITIAL_GENERATED_REPORTS: GeneratedReport[] = [
  {
    id: 'rep-lib-1',
    title: 'Weekly district risk summary',
    type: 'District risk summary',
    from: '21/09/2026',
    to: '27/09/2026',
    createdBy: 'Claudine M.',
    date: '28/09/2026',
    status: 'Sent',
    sentTo: REPORT_CONTACTS.slice(0, 2).map((c) => c.name),
    sectors: ['All'],
    sections: {
      executiveSummary: true,
      riskBySector: true,
      warnings: true,
      fieldReports: true,
      cropLossEstimate: true,
      engagement: true,
    },
  },
  {
    id: 'rep-lib-2',
    title: 'Season onset report',
    type: 'Seasonal forecast',
    from: '01/09/2026',
    to: '08/09/2026',
    createdBy: 'Claudine M.',
    date: '09/09/2026',
    status: 'Sent',
    sentTo: REPORT_CONTACTS.slice(0, 1).map((c) => c.name),
    sectors: ['All'],
    sections: {
      executiveSummary: true,
      riskBySector: true,
      warnings: true,
      fieldReports: true,
      cropLossEstimate: false,
      engagement: true,
    },
  },
  {
    id: 'rep-lib-3',
    title: 'Warning effectiveness, September',
    type: 'Warning effectiveness',
    from: '01/09/2026',
    to: '28/09/2026',
    createdBy: 'Claudine M.',
    date: '28/09/2026',
    status: 'Draft',
    sectors: ['All'],
    sections: {
      executiveSummary: true,
      riskBySector: false,
      warnings: true,
      fieldReports: true,
      cropLossEstimate: false,
      engagement: true,
    },
  },
  {
    id: 'rep-lib-4',
    title: 'Heavy Rain Influx situation report',
    type: 'Situation report',
    from: '28/09/2026',
    to: '28/09/2026',
    createdBy: 'Claudine M.',
    date: '28/09/2026',
    status: 'Draft',
    sectors: ['Kinigi', 'Busogo', 'Remera'],
    sections: {
      executiveSummary: true,
      riskBySector: true,
      warnings: true,
      fieldReports: true,
      cropLossEstimate: true,
      engagement: false,
    },
  },
];

export const INITIAL_SCHEDULED_REPORTS: ScheduledReportItem[] = [
  { id: 'sched-1', type: 'District risk summary', every: 'week', day: 1, time: '07:00', format: 'PDF', recipients: REPORT_CONTACTS.slice(0, 2), enabled: true },
  { id: 'sched-2', type: 'Warning effectiveness', every: 'month', day: 1, time: '08:00', format: 'PDF + Excel', recipients: REPORT_CONTACTS.slice(0, 1), enabled: true },
];

/**
 * Crop loss estimate for reports. Illustrative only: the prototype has no area-per-crop data, so
 * these hectares and loss ranges are examples and are always labelled "Illustrative".
 */
export const CROP_LOSS_ILLUSTRATIVE: { crop: string; areaHa: number; level: RiskLevel; note: string }[] = [
  { crop: 'Irish potato', areaHa: 210, level: 'High', note: 'Late blight in Kinigi and Muhoza · possible loss if untreated 10–25%' },
  { crop: 'Climbing beans', areaHa: 180, level: 'Watch', note: 'Plants knocked over by rain and wind on the terraces' },
  { crop: 'Maize', areaHa: 150, level: 'Watch', note: 'Standing water in low fields' },
];

// =========================================================================
// WHAT EACH REPORT TYPE ANSWERS, AND ITS PARTS
// =========================================================================
export const REPORT_PARTS: { id: keyof ReportSectionConfig; label: string }[] = [
  { id: 'executiveSummary', label: 'Summary' },
  { id: 'riskBySector', label: 'Map and risk per sector' },
  { id: 'warnings', label: 'Warnings' },
  { id: 'fieldReports', label: 'What farmers reported' },
  { id: 'engagement', label: 'Farmers who take part' },
  { id: 'cropLossEstimate', label: 'Crop loss (illustrative)' },
];

const parts = (...on: (keyof ReportSectionConfig)[]): ReportSectionConfig => ({
  executiveSummary: true,
  riskBySector: on.includes('riskBySector'),
  warnings: on.includes('warnings'),
  fieldReports: on.includes('fieldReports'),
  engagement: on.includes('engagement'),
  cropLossEstimate: on.includes('cropLossEstimate'),
});

export const REPORT_TYPE_INFO: Record<GeneratedReportType, { about: string; sections: ReportSectionConfig }> = {
  'District risk summary': { about: 'Which sectors are at risk, and which warnings are active', sections: parts('riskBySector', 'warnings', 'fieldReports') },
  'Seasonal forecast': { about: 'The rain to expect in each sector, and crops at risk', sections: parts('riskBySector', 'cropLossEstimate') },
  'Warning effectiveness': { about: 'Did warnings reach farmers, and did farmers confirm them?', sections: parts('warnings', 'engagement') },
  'Farmer engagement': { about: 'How many farmers confirm warnings and send reports', sections: parts('engagement', 'fieldReports') },
  'Situation report': { about: 'What is happening right now, for a quick decision', sections: parts('warnings', 'riskBySector', 'cropLossEstimate') },
  'Model validation': { about: 'Which warnings came true, and what farmers reported', sections: parts('warnings', 'fieldReports') },
  'Field data summary': { about: 'What farmers reported in each sector, without names', sections: parts('riskBySector', 'fieldReports') },
};

// =========================================================================
// WHAT A REPORT SAYS — one builder for the screen, the PDF and the Excel file
// =========================================================================
export interface ReportStore {
  warnings: WarningItem[];
  reports: ReportItem[];
  sectorRegister: SectorRegisterEntry[];
  forecastRisk: Record<string, RiskLevel>;
  rainForecasts: SectorRainForecast[];
}

type ReportScope = Pick<GeneratedReport, 'from' | 'to' | 'sectors'>;

const dayOf = (ddmm: string) => parseDMY(`${ddmm.slice(0, 5)}/${NOW_DATE.getFullYear()}`).getTime();
const pct = (part: number, whole: number) => (whole > 0 ? Math.round((part / whole) * 100) : 0);
const many = (n: number, one: string, more: string) => `${n.toLocaleString('en-US')} ${n === 1 ? one : more}`;

export const periodWords = (r: Pick<GeneratedReport, 'from' | 'to'>) => (r.from === r.to ? r.to : `${r.from.slice(0, 5)} to ${r.to}`);
export const scopeWords = (sectors: string[]) => (sectors.includes('All') ? 'all sectors' : sectors.join(', '));

/** Everything a report shows, limited to its sectors and its days. Risk and rain are always as of today. */
export function buildReportContent(scope: ReportScope, store: ReportStore) {
  const isAll = scope.sectors.includes('All');
  const register = isAll ? store.sectorRegister : store.sectorRegister.filter((s) => scope.sectors.includes(s.sector));
  const names = register.map((s) => s.sector);
  const from = parseDMY(scope.from).getTime();
  const to = parseDMY(scope.to).getTime();
  const active = store.warnings.filter((w) => w.status === 'Active');

  const reports = store.reports.filter((r) => names.includes(r.sector) && dayOf(r.date) >= from && dayOf(r.date) <= to);
  const byType = REPORT_TYPES.map((type) => ({ type, count: reports.filter((r) => r.type === type).length }));

  const warnings = store.warnings
    .filter((w) => {
      const issued = dayOf(w.issuedAt || w.issuedDate || NOW.dateFormatted);
      return issued >= from && issued <= to && names.some((n) => warningCoversSector(w, n));
    })
    .map((w) => {
      const rows = (w.sectorBreakdown ?? []).filter((b) => names.includes(b.sector));
      const sent = rows.reduce((n, b) => n + b.totalCount, 0);
      const confirmed = rows.reduce((n, b) => n + b.acknowledgedCount, 0);
      return {
        id: w.id,
        title: w.title,
        severity: w.severity as RiskLevel,
        isActive: w.status === 'Active',
        cameTrue: !!w.confirmedByReports,
        area: names.filter((n) => warningCoversSector(w, n)),
        sent,
        confirmed,
        /** null = nobody has confirmed yet, too early to tell (a warning just sent). */
        confirmedPct: confirmed > 0 ? pct(confirmed, sent) : null,
        rows,
        channels: w.channels ?? [],
      };
    });

  const sectors = register.map((s) => ({
    name: s.sector,
    risk: computeSectorClimateRisk(s.sector, active, store.forecastRisk),
    rainMm: Math.round((store.rainForecasts.find((f) => f.sector === s.sector)?.dailyMm ?? []).slice(0, FORECAST_RISK_DAYS).reduce((a, b) => a + b, 0)),
    activeWarnings: active.filter((w) => warningCoversSector(w, s.sector)).length,
    reports: reports.filter((r) => r.sector === s.sector).length,
    farmers: s.farmers,
  }));

  const measured = warnings.filter((w) => w.confirmedPct !== null);
  const averageConfirmed = measured.length ? Math.round(measured.reduce((n, w) => n + w.confirmedPct!, 0) / measured.length) : null;
  // Active today, whether or not it was sent within the report's days
  const activeNow = active.filter((w) => names.some((n) => warningCoversSector(w, n)));
  const farmersWarned = sectors.filter((s) => s.activeWarnings > 0).reduce((n, s) => n + s.farmers, 0);
  const lowest = measured
    .filter((w) => w.isActive)
    .flatMap((w) => w.rows.map((b) => ({ title: w.title, sector: b.sector, pct: b.percentage })))
    .sort((a, b) => a.pct - b.pct)[0];

  // Delivery is recorded per channel for a whole warning, so it is only shown for all sectors
  const delivered = DELIVERY_CHANNELS.map((channel) => ({
    channel,
    delivered: warnings.reduce((n, w) => n + (w.channels.find((c: ChannelDelivery) => c.channel === channel)?.delivered ?? 0), 0),
  }));
  const deliveredTotal = delivered.reduce((n, c) => n + c.delivered, 0);

  const level = computeDistrictClimateRisk(names, active, store.forecastRisk);
  const place = isAll ? 'Musanze' : names.length === 1 ? names[0] : `these ${names.length} sectors`;
  const topType = [...byType].sort((a, b) => b.count - a.count)[0];
  const summary = [
    `Climate risk in ${place} is ${level} today (${NOW.dateFormatted}).`,
    warnings.length === 0
      ? 'No warning was sent in this period.'
      : `${many(warnings.length, 'warning was', 'warnings were')} sent in this period.`,
    activeNow.length > 0
      ? `Active today, for ${many(farmersWarned, 'farmer', 'farmers')}: ${activeNow.map((w) => `${w.title} (${w.severity})`).join(' and ')}.`
      : 'No warning is active today.',
    lowest
      ? names.length === 1
        ? `The least confirmed is ${lowest.title}, by ${lowest.pct}% of farmers.`
        : `Fewest farmers confirmed in ${lowest.sector}: ${lowest.pct}% for ${lowest.title}.`
      : '',
    reports.length > 0
      ? `Farmers sent ${many(reports.length, 'report', 'reports')}, most often about ${topType.type.toLowerCase()}.`
      : 'Farmers sent no reports in this period.',
  ]
    .filter(Boolean)
    .join(' ');

  return {
    isAll,
    names,
    level,
    summary,
    sectors,
    warnings,
    averageConfirmed,
    fieldReports: { total: reports.length, farmers: new Set(reports.map((r) => r.farmer)).size, byType },
    /** Warnings of this period farmers have had time to confirm. */
    confirmations: {
      sent: measured.reduce((n, w) => n + w.sent, 0),
      confirmed: measured.reduce((n, w) => n + w.confirmed, 0),
    },
    channels: isAll && deliveredTotal > 0 ? delivered.map((c) => ({ ...c, pct: pct(c.delivered, deliveredTotal) })) : null,
    farmers: register.reduce((n, s) => n + s.farmers, 0),
  };
}
export type ReportContent = ReturnType<typeof buildReportContent>;

export const CHANNEL_WORDS: Record<ChannelDelivery['channel'], string> = { SMS: 'SMS', Voice: 'Phone call', 'In-app': 'In the app' };

/** The report as rows for Excel (CSV). */
export function reportToCsv(report: GeneratedReport, c: ReportContent): string {
  const rows: (string | number)[][] = [
    ['IHINGA AI prototype, Musanze District, simulated data'],
    ['Report', report.title],
    ['Days', periodWords(report)],
    ['Sectors', scopeWords(report.sectors)],
    ['Made by', report.createdBy, report.date],
  ];
  const on = report.sections;
  if (on.executiveSummary) rows.push([], ['Summary'], [c.summary]);
  if (on.riskBySector)
    rows.push(
      [],
      ['Sector', 'Risk today', `Rain in the next ${FORECAST_RISK_DAYS} days (mm)`, 'Active warnings', 'Farmer reports', 'Farmers'],
      ...c.sectors.map((s) => [s.name, s.risk, s.rainMm, s.activeWarnings, s.reports, s.farmers])
    );
  if (on.warnings)
    rows.push(
      [],
      ['Warning', 'Level', 'Active now', 'Came true', 'Farmers who got it', 'Farmers who confirmed', 'Confirmed %'],
      ...c.warnings.map((w) => [w.title, w.severity, w.isActive ? 'Yes' : 'No', w.cameTrue ? 'Yes' : 'Not known', w.sent, w.confirmed, w.confirmedPct ?? 'Too early'])
    );
  if (on.fieldReports) rows.push([], ['What farmers reported', 'Reports'], ...c.fieldReports.byType.map((t) => [t.type, t.count]), ['Total', c.fieldReports.total]);
  if (on.engagement)
    rows.push(
      [],
      ['Farmers who take part', 'Number'],
      ['Farmers registered', c.farmers],
      ['Warnings received in this period', c.confirmations.sent],
      ['Warnings confirmed', c.confirmations.confirmed],
      ['Sent a report', c.fieldReports.farmers],
      ...(c.channels ?? []).map((x) => [`Warnings delivered: ${CHANNEL_WORDS[x.channel]}`, x.delivered])
    );
  if (on.cropLossEstimate)
    rows.push([], ['Crop loss (illustrative, not measured)', 'Area (ha)', 'Risk', 'Note'], ...CROP_LOSS_ILLUSTRATIVE.map((x) => [x.crop, x.areaHa, x.level, x.note]));
  return rows.map((r) => r.map((x) => `"${String(x).replace(/"/g, '""')}"`).join(',')).join('\n');
}

// =========================================================================
// REPORTS THAT GO OUT BY THEMSELVES
// =========================================================================
export const WEEKDAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

export const scheduleWords = (s: Pick<ScheduledReportItem, 'every' | 'day' | 'time'>) =>
  s.every === 'week' ? `Every ${WEEKDAYS[s.day - 1]} at ${s.time}` : `Every month on day ${s.day} at ${s.time}`;

/** The next time a schedule sends its report after NOW. */
export function nextScheduleDate(s: Pick<ScheduledReportItem, 'every' | 'day' | 'time'>): Date {
  const [hh, mm] = s.time.split(':').map(Number);
  const at = new Date(NOW_DATE.getFullYear(), NOW_DATE.getMonth(), NOW_DATE.getDate(), hh, mm);
  if (s.every === 'week') {
    at.setDate(at.getDate() + ((s.day - (at.getDay() || 7) + 7) % 7));
    if (at.getTime() <= NOW_DATE.getTime()) at.setDate(at.getDate() + 7);
  } else {
    at.setDate(s.day);
    if (at.getTime() <= NOW_DATE.getTime()) at.setMonth(at.getMonth() + 1);
  }
  return at;
}

/** First and last day for "Last 7 days". */
export function lastWeek(): { from: string; to: string } {
  const start = new Date(NOW_DATE);
  start.setDate(start.getDate() - 7);
  return { from: formatDMY(start), to: NOW.dateFormatted };
}
