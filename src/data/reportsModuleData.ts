import { GeneratedReport, RiskLevel, ScheduledReportItem } from '../types';

export const INITIAL_GENERATED_REPORTS: GeneratedReport[] = [
  {
    id: 'rep-lib-1',
    title: 'Weekly district risk summary',
    type: 'District risk summary',
    period: '21–27/09',
    createdBy: 'Claudine M.',
    date: '28/09',
    status: 'Sent',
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
    period: '01–08/09',
    createdBy: 'Claudine M.',
    date: '09/09',
    status: 'Sent',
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
    period: '01–28/09',
    createdBy: 'Claudine M.',
    date: '28/09',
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
    period: '28/09',
    createdBy: 'Claudine M.',
    date: '28/09',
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
  {
    id: 'sched-1',
    title: 'Weekly district risk summary',
    type: 'District risk summary',
    frequency: 'Every Monday 07:00',
    format: 'PDF',
    recipients: [
      { name: 'District agriculture office (demo)', email: 'agri.office@ihinga.demo' },
      { name: 'Partner extension team (demo)', email: 'extension.partner@ihinga.demo' },
    ],
    enabled: true,
  },
  {
    id: 'sched-2',
    title: 'Warning effectiveness',
    type: 'Warning effectiveness',
    frequency: '1st of each month 08:00',
    format: 'PDF + Excel',
    recipients: [
      { name: 'District agriculture office (demo)', email: 'agri.office@ihinga.demo' },
    ],
    enabled: true,
  },
];

export const DEFAULT_AVAILABLE_RECIPIENTS = [
  { name: 'District agriculture office (demo)', email: 'agri.office@ihinga.demo' },
  { name: 'Partner extension team (demo)', email: 'extension.partner@ihinga.demo' },
  { name: 'District executive office (demo)', email: 'district.exec@ihinga.demo' },
  { name: 'Kinigi sector agronomist (demo)', email: 'agri.kinigi@ihinga.demo' },
  { name: 'Busogo sector agronomist (demo)', email: 'agri.busogo@ihinga.demo' },
  { name: 'Muhoza sector agronomist (demo)', email: 'agri.muhoza@ihinga.demo' },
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
