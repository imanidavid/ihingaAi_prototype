export type NavView =
  | 'dashboard'
  | 'users'
  | 'security'
  | 'data_sources'
  | 'weather_data'
  | 'processing'
  | 'notifications'
  | 'model_performance'
  | 'field_data'
  | 'forecast'
  | 'area'
  | 'warnings'
  | 'recommendations'
  | 'calendar'
  | 'observations'
  | 'reports'
  | 'settings'
  | 'members'
  | 'messages'
  | 'meetings'
  | 'training';

/**
 * The one set of role names, used by the app shell, accounts, sign-up and access requests.
 * ('cooperative' = cooperative leader.)
 */
export type AppRole = 'farmer' | 'officer' | 'cooperative' | 'researcher' | 'admin';

export type RiskLevel = 'Low' | 'Watch' | 'High' | 'Critical';

export interface OfficerProfile {
  initials: string;
  fullName: string;
  roleTitle: string;
  district: string;
  bellCount: number;
}



/** One row of the officer's sector overview — computed by `computeSectorOverview`, never seeded. */
export interface SectorOverviewItem {
  name: string;
  risk: RiskLevel;
  farmersCount: number;
  reports7Days: number;
  /** Active warnings covering the sector (weather and pest/disease). */
  warnings: { id: string; title: string; level: RiskLevel; riskType?: string }[];
  /** Acknowledgement of each active warning in this sector, from `warningDeliveries`. */
  acknowledgement: { warningId: string; warningTitle: string; level: RiskLevel; acknowledged: number; sent: number; pct: number }[];
}

/** One "Needs your attention" item on the officer dashboard — computed by `computeOfficerAttention`. */
export interface OfficerAttentionItem {
  id: string;
  kind: 'low_response' | 'report_review';
  level: RiskLevel;
  title: string;
  caption: string;
  /** Low response: farmers who have not acknowledged. */
  unacknowledged?: number;
  reportId?: string;
}

export interface ChannelDelivery {
  channel: 'SMS' | 'Voice' | 'In-app';
  sent: number;
  delivered: number;
  failed: number;
}

export interface SectorDeliveryBreakdown {
  sector: string;
  acknowledgedCount: number;
  totalCount: number;
  percentage: number;
}

/** Which group a risk type belongs to. Only weather types raise sector climate risk. */
export type RiskTypeGroup = 'weather' | 'pest_disease';

/** A risk type the officer can pick when issuing a warning (store field `riskTypes`). */
export interface RiskTypeItem {
  id: string;
  name: string;
  group: RiskTypeGroup;
  /** Added by an officer during the demo (the four built-in types are not custom). */
  isCustom: boolean;
  createdBy?: string;
}

/** Registered farmers in one sector (store field `sectorRegister`, owned by the administrator). */
export interface SectorRegisterEntry {
  sector: string;
  farmers: number;
  /** DD/MM/YYYY HH:MM */
  updatedAt: string;
  updatedBy: string;
}

/**
 * One warning's delivery to one sector (store field `warningDeliveries`).
 * Every total, channel split and acknowledgement percentage is computed from these records.
 */
export interface WarningSectorDelivery {
  warningId: string;
  sector: string;
  channels: { channel: ChannelDelivery['channel']; sent: number; delivered: number }[];
  acknowledged: number;
}

/** A farmer said they saw a warning (store field `warningConfirmations`). */
export interface WarningConfirmation {
  accountId: string;
  warningId: string;
  /** DD/MM/YYYY HH:MM */
  at: string;
}

/** An officer's reminder to farmers who had not confirmed a warning (store field `warningReminders`). */
export interface WarningReminder {
  id: string;
  warningId: string;
  /** 'all' = SMS and voice to every sector of the warning; 'call' = a voice call to one sector. */
  kind: 'all' | 'call';
  sectors: string[];
  /** Farmers who had not confirmed when it was sent. */
  farmers: number;
  /** DD/MM/YYYY HH:MM */
  at: string;
}

export interface WarningItem {
  id: string;
  title: string;
  severity: RiskLevel;
  level?: RiskLevel;
  category?: string;
  riskType?: string;
  /** Group of the risk type when the warning was issued. Only 'weather' raises climate risk. */
  riskGroup: RiskTypeGroup;
  status: 'Active' | 'Expired';
  timestamp?: string;
  affectedArea: string;
  area?: string;
  sectors: string[];
  crops?: string[];
  timeframe: string;
  /** Picked start/end ('DD/MM/YYYY HH:MM'); timeframe text is built from them. Seeded warnings only have text. */
  startsAt?: string;
  endsAt?: string;
  sourceRule?: string;
  recommendedActions: string[];
  /** Farmer-facing title in plain words, e.g. "Heavy rain coming Tuesday." Falls back to `title`. */
  farmerTitle?: string;
  /** Farmer-facing action on the card, e.g. "Clear your drains before Tuesday." Falls back to `recommendedActions[0]`. */
  farmerAction?: string;
  /** Reassuring deadline day, e.g. "Tuesday". Shown as "You have until Tuesday." */
  until?: string;
  // The delivery fields below are never seeded: App computes them from `warningDeliveries`
  // (`withDeliveryTotals`) so every page reads the same records.
  channels?: ChannelDelivery[];
  sectorBreakdown?: SectorDeliveryBreakdown[];
  totalSent?: number;
  totalDelivered?: number;
  totalAcknowledged?: number;
  unacknowledgedCount?: number;
  acknowledgedPct?: number;
  issuedAt?: string;
  issuedDate?: string;
  endedDate?: string;
  farmersReached?: number;
  confirmedByReports?: boolean;
  messageEn?: string;
  messageRw?: string;
}

export type OfficerActiveWarning = WarningItem;
export type WarningHistoryItem = WarningItem;
export type AlertItem = WarningItem;

export interface ThresholdRuleItem {
  id: string;
  name: string;
  hazardType: string;
  isEnabled: boolean;
  description: string;
  lastTriggered: string;
  thresholdsList: {
    label: string;
    level: RiskLevel;
    /** Numeric trigger (e.g. 40 mm in 24 h). Rules with numbers drive the sector forecast risk. */
    value?: number;
    unit?: string;
  }[];
}

/** Daily rain forecast for one sector (store field `rainForecasts`; an admin upload replaces it). */
export interface SectorRainForecast {
  sector: string;
  /** DD/MM/YYYY of dailyMm[0] */
  startDate: string;
  dailyMm: number[];
  /** Day high and low (°C), same length as dailyMm; the officer's forecast upload can replace them. */
  dailyTempMaxC: number[];
  dailyTempMinC: number[];
  source: string;
}

/** One weather station reading (store field `stationReadings`). */
export interface StationReading {
  id: string;
  station: string;
  sector: string;
  /** DD/MM/YYYY */
  date: string;
  /** HH:MM */
  time: string;
  tempC: number;
  humidityPct: number;
  rainMm?: number;
  windKmh?: number;
  source: 'Station network' | 'Manual upload';
}





export interface OfficerData {
  profile: OfficerProfile;
  heroBadge: string;
  heroPhoto: string;
}

export interface DistrictData {
  id: string;
  name: string;
  province: string;
  risk: RiskLevel;
  temp: string;
  humidity: string;
  rainfall24h: number;
  soilSaturation: number;
  totalSectors: number;
  affectedSectorsCount: number;
  affectedSectorsList: string[];
  isUserDistrict: boolean;
  svgPath: string;
  labelCoord: { x: number; y: number };
}

export interface WeatherForecastDay {
  day: string;
  fullDate: string;
  rainfallMm: number;
  isPeak?: boolean;
  /** Day high (°C). */
  temp: number;
  /** Day low (°C), when the forecast carries one. */
  tempMin?: number;
  humidity: number;
}

export interface CropAdvisory {
  id: string;
  crop: string;
  category: string;
  badgeLabel: string;
  title: string;
  oneLineAdvice: string;
  image: string;
  stat1Value: string;
  stat1Label: string;
  stat2Value: string;
  stat2Label: string;
  windowStatusText: string;
  progressPercent: number;
  progressLabel?: string;
  whyAdvice: string;
  location: string;
  timing: string;
  riskSummary: string;
  mitigationSteps: string[];
  /** The warning this advice belongs to; farmers see it only while that warning is active. */
  linkedWarningId: string;
  /** Sectors the advice is for. */
  sectors: string[];
  /** Officer who wrote it. */
  authorName?: string;
  /** Farmer-facing title in plain words. Falls back to `title`. */
  farmerTitle?: string;
  /** Farmer-facing exact action. */
  farmerAction?: string;
  /** Reassuring deadline, e.g. "Tuesday" / "before next season". */
  until?: string;
  isDemo?: boolean;
}

/** A farmer's answer to "Was this helpful?" (store field `adviceFeedback`, one per account and advice). */
export interface AdviceFeedback {
  accountId: string;
  adviceId: string;
  helpful: boolean;
}

/** Advice a farmer shared with their cooperative (store field `adviceShares`). */
export interface AdviceShare {
  id: string;
  adviceId: string;
  /** The cooperative member who shared it. */
  memberId: string;
  /** DD/MM/YYYY HH:MM */
  at: string;
}

export type PlanAheadCategory = 'Soil' | 'Input timing' | 'Variety' | 'Harvest' | 'Risk mitigation';

/** When a plan-ahead task is due: by a date, not before a date, or in a season. Dates DD/MM/YYYY. */
export type PlanAheadDue =
  | { kind: 'by' | 'after'; date: string; time?: string }
  | { kind: 'season'; season: string };

/** A season task written by the agricultural officer (store field `planAheadItems`). */
export interface PlanAheadItem {
  id: string;
  /** 'All crops' or one crop from CROP_OPTIONS. */
  crop: string;
  category: PlanAheadCategory;
  title: string;
  reason: string;
  due: PlanAheadDue;
  authorName?: string;
}

export type ObservationStatus =
  | 'Waiting to send'
  | 'Not sent'
  | 'Under review'
  | 'Verified'
  | 'Needs more info'
  | 'Submitted'
  | 'Rejected';

export interface ObservationTimelineStep {
  step: string;
  time?: string;
  status: 'completed' | 'current' | 'upcoming';
}

export interface ReportItem {
  id: string;
  title: string;
  farmer: string;
  sector: string;
  cell: string;
  location?: string;
  type: 'Rainfall' | 'Flood / damage' | 'Crop condition' | 'Pest / disease' | 'Other';
  /** What the farmer saw when the type is 'Other' (their own words, e.g. "Hail"). */
  otherType?: string;
  date: string;
  status: ObservationStatus;
  statusCaption?: string;
  description: string;
  photoUrl?: string;
  forecastCheck?: string;
  isConsistent?: boolean;
  officerFeedbackMessage?: string;
  officerFeedback?: {
    message: string;
    officer?: string;
    officerName?: string;
    hasAddPhotoButton?: boolean;
  };
  timeline?: ObservationTimelineStep[];
}

export type ObservationItem = ReportItem;
export type DistrictFieldReportItem = ReportItem;
export type ObservationOfficerFeedback = NonNullable<ReportItem['officerFeedback']>;

export interface ObservationReport {
  id: string;
  reportType: 'rainfall' | 'crop condition' | 'pest' | 'damage';
  district: string;
  sector: string;
  date: string;
  photoUrl?: string;
  description: string;
  createdAt: string;
}

export interface UserProfileSettings {
  fullName: string;
  phone: string;
  email: string;
  preferredLanguage: 'Kinyarwanda' | 'English';
  district: string;
  sector: string;
  cell: string;
  farmSizeHa: number;
  cropsGrown: string[];
  cooperative: string;
  alertChannel: 'SMS' | 'Voice call' | 'In-app only';
  isSmsStopped: boolean;
  notifyEarlyWarnings: boolean;
  notifyCropAdvisories: boolean;
  notifyCalendarReminders: boolean;
  notifyCoopMessages: boolean;
  messageLanguage: 'Kinyarwanda' | 'English';
}

export interface NotificationItem {
  id: string;
  type: 'warning' | 'feedback' | 'report_to_review' | 'message' | 'meeting' | 'access_request' | 'lesson' | 'advice' | 'reported_message' | 'removed_message';
  title: string;
  subtitle: string;
  time: string;
  severity?: RiskLevel;
  isRead: boolean;
  targetId?: string;
  data?: any;
  targetData?: any;
}

export type CoopMemberRole = 'Leader' | 'Secretary' | 'Treasurer' | 'Group lead' | 'Member';

/** One cooperative member. `acknowledged` is keyed by warning id (missing = not acknowledged). */
export interface CoopMember {
  id: string;
  fullName: string;
  groupId: string;
  /** Sector where the member farms (field reports are matched on name + sector). */
  sector: string;
  cell: string;
  phone: string;
  role: CoopMemberRole;
  crops: string[];
  acknowledged: Record<string, boolean>;
  /** Warnings the cooperative leader marked as told in person (counted as acknowledged, shown "by leader"). */
  toldInPerson?: string[];
  /** DD/MM/YYYY */
  lastActive: string;
  /**
   * First of the last four weeks (1 = oldest) from which the member has been active every week;
   * null = not active in the last 30 days.
   */
  activeFromWeek: 1 | 2 | 3 | 4 | null;
  isDemo?: boolean;
}

/** A farmer asking to join a cooperative (store field `coopJoinRequests`); the cooperative leader accepts it. */
export interface CoopJoinRequest {
  id: string;
  /** The farmer's account, when they signed up in the app. */
  accountId?: string;
  fullName: string;
  phone: string;
  sector: string;
  cell: string;
  crops: string[];
  cooperative: string;
  /** DD/MM/YYYY */
  requestedOn: string;
  status: 'pending' | 'accepted' | 'declined';
  /** Group the leader placed the farmer in. */
  groupId?: string;
}

/** A registered Musanze farmer who is not (yet) a member — the "Add member" search pool. */
export interface RegisteredFarmer {
  id: string;
  fullName: string;
  sector: string;
  cell: string;
  phone: string;
  crops: string[];
}

export interface CoopEquipment {
  id: string;
  name: string;
  kind: string;
}

export interface TrainingMaterial {
  id: string;
  title: string;
  format: 'Audio' | 'Video' | 'Guide';
  language: 'Kinyarwanda' | 'English';
  length: string;
  summary: string;
  /** The lesson itself: short steps a farmer reads (or the script of the audio / video). One step per line. */
  content: string;
  /** Planned file path from docs/media-manifest.md; the UI shows an icon fallback until it exists. */
  thumbnail?: string;
  /** Officer who wrote it. */
  authorName?: string;
}

/** A lesson the cooperative leader shared with members (store field `trainingShares`). */
export interface TrainingShare {
  id: string;
  materialId: string;
  audience: CoopAudience;
  /** DD/MM/YYYY */
  sharedOn: string;
}

export interface CoopDirectoryEntry {
  id: string;
  name: string;
  sectors: string;
  mainCrops: string;
  /** null = our own cooperative; its member count is computed from the store. */
  members: number | null;
}

/** A dated item on the cooperative calendar that is not a meeting or booking (from the crop calendar). */
/** A crop planting entered by a farmer (store field `cropPlantings`). */
export interface CropPlanting {
  id: string;
  /** The farmer's account id. */
  accountId: string;
  crop: string;
  /** DD/MM/YYYY */
  plantedDate: string;
}

/** A job the farmer adds to their own calendar (store field `farmJobs`). */
export interface FarmJob {
  id: string;
  /** The farmer's account id. */
  accountId: string;
  title: string;
  /** 'All crops' or one crop the farmer grows. */
  crop: string;
  /** DD/MM/YYYY */
  date: string;
}

/** A calendar date the farmer wants to be reminded of (store field `calendarReminders`). */
export interface CalendarReminder {
  accountId: string;
  /** Id of the calendar item, see `buildCalendarItems`. */
  itemId: string;
}

/** One crop in an earlier season, entered by the farmer (store field `pastSeasons`). */
export interface PastSeason {
  id: string;
  accountId: string;
  crop: string;
  /** DD/MM/YYYY */
  plantedDate: string;
  /** DD/MM/YYYY, the first day of the harvest. */
  harvestDate: string;
}

export interface CropWindow {
  id: string;
  title: string;
  /** DD/MM/YYYY */
  date: string;
  /** HH:MM */
  time: string;
  note: string;
}

/** A group record in the store. Members, warnings and counts are computed, never stored here. */
export interface CoopGroupRecord {
  id: string;
  name: string;
  sector: string;
  /** Member field reports earlier this season that are not in the 7-day reports store. */
  reportsEarlierThisSeason: number;
  isDemo?: boolean;
}

/** A cooperative group as shown in the UI — computed by computeCoopGroups(). */
export interface CoopGroup {
  id: string;
  name: string;
  sector: string;
  membersCount: number;
  leadName: string | null;
  warnings: {
    id: string;
    title: string;
    level: RiskLevel;
  }[];
  acknowledgement: {
    warningId: string;
    warningTitle: string;
    level: RiskLevel;
    dotColor: string;
    acknowledgedCount: number;
    totalCount: number;
    pct: number;
    /** All farmers in the group's sector, from the officer's delivery records (`warningDeliveries`). */
    sectorAcknowledged: number;
    sectorSent: number;
  }[];
  /** Member field reports in the reports store (same records the officer sees). */
  memberReports: ReportItem[];
  reports7Days: number;
  reportsThisSeason: number;
}

/** 'all' = every member of the cooperative. */
export type CoopAudience = 'all' | string[];

export interface CoopMeeting {
  id: string;
  title: string;
  /** DD/MM/YYYY */
  date: string;
  /** HH:MM */
  time: string;
  place: string;
  audience: CoopAudience;
  smsInvite: boolean;
  isDemo?: boolean;
}

export interface EquipmentBooking {
  id: string;
  equipmentId: string;
  /** DD/MM/YYYY */
  date: string;
  slot: string;
  bookedFor: { type: 'group' | 'member'; id: string };
  isDemo?: boolean;
}

/**
 * A broadcast sent from the officer's Messages page (store field `messages`).
 * The audience is one or more Musanze sectors, or 'All sectors'.
 */
export interface CoopMessage {
  id: string;
  senderName: string;
  /** Who sent it — officers send from their Messages page; administrators can broadcast too. */
  senderRole?: AppRole;
  /** Display line for the sender, e.g. "Musanze District · Agricultural Officer". */
  senderCoop: string;
  sectors: string[];
  recipientCount: number;
  channelSplit: {
    sms: number;
    voice: number;
    inApp: number;
  };
  messageEn: string;
  messageRw: string;
  sentAt: string;
  channels: ('SMS' | 'Voice' | 'In-app')[];
  deliveredCount: number;
  /** Farmers who opened it in the app (SMS and calls cannot tell). */
  appReads?: number;
  isDemo?: boolean;
}

/**
 * One message in a sector group or a private chat (store field `chatMessages`). The officer's news to
 * sectors stays in `messages` (CoopMessage), because it also goes out by SMS and call.
 */
export interface ChatMessage {
  id: string;
  /** 'group:Kinigi' (a sector), 'coop:<cooperative>' or 'private:<farmer id>' (that farmer and the officer). */
  chatId: string;
  senderId: string;
  senderName: string;
  senderRole: 'farmer' | 'officer' | 'cooperative';
  /** The words as the person wrote them ('' for a photo or voice message alone). */
  text: string;
  /** Sample messages only: the same words in Kinyarwanda. */
  textRw?: string;
  /** 'DD/MM/YYYY HH:MM' */
  sentAt: string;
  photo?: string;
  voice?: { src: string; seconds: number };
  /** The message it answers: another chat message, or a news message. */
  replyTo?: string;
  /** This came in as an SMS (id in SMS_REPLIES); the answer goes back by SMS. */
  smsReplyId?: string;
  /** Officer: "Good answer". */
  checkedBy?: string;
  /** An official warning shared in the chat. */
  warningId?: string;
  /** Gone for everyone: the words are cleared. The administrator has a copy unless the sender deleted it. */
  removedBy?: 'sender' | 'officer' | 'leader';
  /** Account ids of members who reported it. */
  reportedBy?: string[];
  /** Account ids that opened it, and (sample messages) how many other farmers did. */
  readBy: string[];
  otherReads?: number;
}

/** A person in a sector's group chat (store field `chatJoins`). Farmers join themselves, and can be in several. */
export interface ChatJoin {
  accountId: string;
  sector: string;
}

/** A person who may read a group but not write in it (store field `chatMutes`). */
export interface ChatMute {
  chatId: string;
  personId: string;
  name: string;
}

/** A chat a person silenced: new messages no longer count on their menu (store field `chatSilences`). */
export interface ChatSilence {
  accountId: string;
  chatId: string;
}

/** The administrator's copy of a message an officer or a leader removed (store field `removedMessages`). */
export interface RemovedMessage {
  /** The message as it was. */
  message: ChatMessage;
  removedByName: string;
  /** 'DD/MM/YYYY HH:MM' */
  removedAt: string;
}

export interface CoopData {
  cooperativeName: string;
  leader: {
    name: string;
    roleTitle: string;
    phone: string;
    initials: string;
  };
}

export type GeneratedReportType =
  | 'District risk summary'
  | 'Seasonal forecast'
  | 'Warning effectiveness'
  | 'Farmer engagement'
  | 'Situation report'
  // Research report types (researcher role)
  | 'Model validation'
  | 'Field data summary';

export type GeneratedReportStatus = 'Draft' | 'Sent';

export interface ReportSectionConfig {
  executiveSummary: boolean;
  riskBySector: boolean;
  warnings: boolean;
  fieldReports: boolean;
  cropLossEstimate: boolean;
  engagement: boolean;
}

export interface GeneratedReport {
  id: string;
  title: string;
  type: GeneratedReportType;
  /** First and last day the report covers, DD/MM/YYYY. */
  from: string;
  to: string;
  createdBy: string;
  /** DD/MM/YYYY */
  date: string;
  status: GeneratedReportStatus;
  /** Names of the people it was sent to (status Sent). */
  sentTo?: string[];
  /** ['All'] or sector names. */
  sectors: string[];
  sections: ReportSectionConfig;
}

export interface ScheduledReportItem {
  id: string;
  type: GeneratedReportType;
  every: 'week' | 'month';
  /** Every week: 1 = Monday … 7 = Sunday. Every month: day of the month (1–28). */
  day: number;
  /** HH:MM */
  time: string;
  format: 'PDF' | 'Excel' | 'PDF + Excel';
  recipients: { name: string; email: string }[];
  enabled: boolean;
}

// =========================================================================
// AUTHENTICATION & ACCESS REQUEST TYPES (Module 1, Parts 1 & 2)
// =========================================================================
export type SignUpRole = Exclude<AppRole, 'admin'>;

/** Roles that need an administrator's approval before they can sign in. */
export type ApprovalRole = 'cooperative' | 'officer' | 'researcher';

/** 'invited' = created by the administrator; the person has not accepted the email invitation yet. */
export type AccountStatus = 'active' | 'pending' | 'suspended' | 'rejected' | 'invited';

export interface UserAccount {
  id: string;
  role: AppRole;
  fullName: string;
  phone: string;
  email?: string;
  password?: string;
  district: string;
  preferredLanguage: 'rw' | 'en';
  status: AccountStatus;
  createdAt: string;
  /** 'DD/MM/YYYY HH:MM'; undefined = never signed in. */
  lastSignIn?: string;
  twoStepEnabled?: boolean;
  /** 'DD/MM/YYYY HH:MM' of the last change made in Settings or with "Forgot password". */
  passwordChangedAt?: string;
  /** Invitation sent by the administrator ('DD/MM/YYYY HH:MM') and who sent it. */
  invitedAt?: string;
  invitedBy?: string;
  /** Geographic access: the district, optionally limited to sectors, and/or one cooperative. */
  scope?: {
    district: string;
    /** Empty = the whole district. */
    sectors: string[];
    cooperative?: string;
  };
  /** A farmer who signed up with an existing account (simulated); undefined = phone sign-up. */
  signedUpWith?: 'google' | 'apple' | 'microsoft' | 'facebook';
  /** Undefined until the farmer adds their farm (a farmer who signed up with Google adds it in Settings). */
  farmerDetails?: {
    sector: string;
    cell: string;
    farmSizeHa: number;
    cropsGrown: string[];
    cooperative?: string;
  };
  coopDetails?: {
    cooperativeName: string;
    registrationNumber: string;
    sector: string;
    membersCount: number;
  };
  officerDetails?: {
    districtOfAssignment: string;
    staffId: string;
    officePhone: string;
  };
  researcherDetails?: {
    institution: string;
    researchArea: string;
  };
}

export interface AccessRequest {
  id: string;
  accountId: string;
  role: ApprovalRole;
  fullName: string;
  phone: string;
  email: string;
  organizationOrArea: string;
  submittedAt: string;
  status: 'pending' | 'approved' | 'rejected';
  /** Reason given when rejected (shown to the applicant at sign-in). */
  decisionReason?: string;
  decidedAt?: string;
}

export type PermissionId =
  | 'view_forecasts'
  | 'issue_warnings'
  | 'verify_reports'
  | 'message_members'
  | 'manage_members'
  | 'view_research_data'
  | 'upload_weather_data'
  | 'manage_data_sources'
  | 'manage_users'
  | 'export_data';

/** Which permissions each role has (Permission matrix). */
export type RolePermissions = Record<AppRole, PermissionId[]>;

/** One recorded action (admin dashboard "latest audit events"; extended by Security & audit). */
export interface AuditEvent {
  id: string;
  /** 'DD/MM/YYYY HH:MM' */
  at: string;
  actor: string;
  actorRole: AppRole | 'system';
  action: string;
  target: string;
}

export interface DataSourceStatus {
  id: string;
  name: string;
  kind: 'Station network' | 'Satellite' | 'Crop data' | 'File upload';
  status: 'Healthy' | 'Delayed' | 'Error';
  /** 'DD/MM HH:MM' */
  lastSync: string;
  note: string;
  /** Where the (simulated) feed comes from. */
  endpoint: string;
  schedule: string;
  recordsToday: number;
  expectedToday: number;
  isDemo?: boolean;
}

export interface LoginAttempt {
  id: string;
  /** 'DD/MM/YYYY HH:MM' */
  at: string;
  identifier: string;
  accountName?: string;
  role?: AppRole;
  success: boolean;
  device: string;
  location: string;
  reason?: string;
}

export interface SecuritySettings {
  twoStepRoles: AppRole[];
  timeoutMinutes: Record<AppRole, number>;
  passwordMinLength: number;
  passwordNeedsNumber: boolean;
  lockAfterFailed: number;
  retentionMonths: number;
}

export interface ProcessingRun {
  id: string;
  /** 'DD/MM/YYYY HH:MM' */
  startedAt: string;
  trigger: 'Scheduled' | 'Run now' | 'Reprocess';
  status: 'Completed' | 'Completed with warnings';
  durationMin: number;
  recordsIn: number;
  gapsFilled: number;
  outliersFlagged: number;
  /** The data rules this update used. */
  rules: ProcessingSettings;
}

export interface ProcessingSettings {
  gapMethod: 'Linear between neighbours' | 'Nearest station' | 'Climatology for the day';
  outlierThresholdSd: number;
  interpolation: 'Inverse distance' | 'Nearest station' | 'Kriging (simulated)';
  aggregation: 'Daily' | 'Dekadal' | 'Monthly';
}

export interface MessageTemplate {
  id: string;
  kind: 'Warning' | 'Advisory' | 'Cooperative' | 'Meeting';
  name: string;
  en: string;
  rw: string;
}

export interface VoiceSettings {
  enabled: boolean;
  voice: 'Female voice' | 'Male voice';
  retries: number;
  callWindow: string;
}

export interface SmsReply {
  id: string;
  /** 'DD/MM/YYYY HH:MM' */
  at: string;
  fromName: string;
  phone: string;
  text: string;
  sector: string;
  meaning: 'Acknowledged' | 'Question' | 'Stop SMS';
  relatedTo: string;
}

export interface SmsOptOut {
  id: string;
  name: string;
  phone: string;
  sector: string;
  /** DD/MM/YYYY */
  since: string;
  via: string;
}

