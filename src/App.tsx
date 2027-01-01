/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useRef, useEffect } from 'react';
import { Check, Clock } from 'lucide-react';
import {
  NavView,
  WarningItem,
  CropAdvisory,
  PlanAheadItem,
  CropPlanting,
  FarmJob,
  CalendarReminder,
  PastSeason,
  CoopJoinRequest,
  TrainingShare,
  UserProfileSettings,
  ReportItem,
  AppRole,
  ThresholdRuleItem,
  NotificationItem,
  GeneratedReport,
  ScheduledReportItem,
  UserAccount,
  AccessRequest,
  CoopGroup,
  CoopGroupRecord,
  CoopMember,
  CoopMemberRole,
  CoopMeeting,
  CoopMessage,
  ChatJoin,
  ChatMessage,
  ChatMute,
  ChatSilence,
  RemovedMessage,
  CoopAudience,
  EquipmentBooking,
  RegisteredFarmer,
  TrainingMaterial,
  AccountStatus,
  AuditEvent,
  RolePermissions,
  DataSourceStatus,
  LoginAttempt,
  MessageTemplate,
  ProcessingRun,
  ProcessingSettings,
  SecuritySettings,
  VoiceSettings,
  SectorRainForecast,
  StationReading,
  RiskTypeItem,
  SectorRegisterEntry,
  WarningSectorDelivery,
  ChannelDelivery,
  AdviceFeedback,
  AdviceShare,
  WarningConfirmation,
  WarningReminder,
} from './types';
import { Sidebar } from './components/Sidebar';
import { Topbar } from './components/Topbar';
import { FloatingDeviceSwitcher, PreviewMode } from './components/FloatingDeviceSwitcher';
import { HeroBanner } from './components/HeroBanner';
import { WeatherForecastCard } from './components/WeatherForecastCard';
import { CropAdvisoriesSection } from './components/CropAdvisoriesSection';
import { FarmerAreaLink } from './components/FarmerAreaLink';
import { FarmerAreaView } from './components/FarmerAreaView';
import { SeasonalCalendarCard } from './components/SeasonalCalendarCard';
import { DetailDrawer, DrawerContent, type FarmerActions } from './components/DetailDrawer';
import { ReportObservationModal } from './components/ReportObservationModal';
import { MobileFrame } from './components/MobileFrame';
import { RiskForecastView } from './components/RiskForecastView';
import { FarmerRiskForecastView } from './components/FarmerRiskForecastView';
import { EarlyWarningsView } from './components/EarlyWarningsView';
import { OfficerWarningsView } from './components/OfficerWarningsView';
import { OfficerObservationsView } from './components/OfficerObservationsView';
import { CropCalendarView } from './components/CropCalendarView';
import {
  CalendarItem,
  INITIAL_CALENDAR_REMINDERS,
  INITIAL_FARM_JOBS,
  INITIAL_PAST_SEASONS,
  buildCalendarItems,
  canRemindOf,
  computeCalendarDangers,
  reminderChannel,
  reminderNote,
  reminderStamp,
} from './data/farmCalendar';
import { ProfileChange, SettingsView } from './components/SettingsView';
import { FarmerSettingsView } from './components/FarmerSettingsView';
import { RecommendationsView } from './components/RecommendationsView';
import { ObservationsView } from './components/ObservationsView';
import { OfficerDashboardView } from './components/OfficerDashboardView';
import { OfficerReportsView } from './components/OfficerReportsView';
import { CooperativeDashboardView } from './components/CooperativeDashboardView';
import { CooperativeMembersView } from './components/CooperativeMembersView';
import { CooperativeMeetingsView } from './components/CooperativeMeetingsView';
import { OfficerTrainingView } from './components/officer/OfficerTrainingView';
import { CooperativeTrainingView } from './components/CooperativeTrainingView';
import { ScheduleMeetingModal } from './components/coop/ScheduleMeetingModal';
import { MessageComposerModal } from './components/MessageComposerModal';
import { ChatView, type ChatViewProps } from './components/chat/ChatView';
import {
  ChatBubble,
  ChatViewer,
  ChatStore,
  INITIAL_CHAT_JOINS,
  INITIAL_CHAT_MESSAGES,
  bubbleNotificationId,
  chatBubbles,
  chatKind,
  chatTarget,
  isModerator,
  computeChatRows,
  newsAudience,
  newsChatId,
  newsNotificationId,
} from './data/chatData';
import { LandingPage } from './components/landing/LandingPage';
import { FaqPage } from './components/landing/FaqPage';
import { SignInView } from './components/SignInView';
import { INITIAL_GENERATED_REPORTS, INITIAL_SCHEDULED_REPORTS } from './data/reportsModuleData';
import {
  INITIAL_USER_ACCOUNTS,
  INITIAL_ACCESS_REQUESTS,
  DEMO_ACCOUNT_ID_BY_ROLE,
  SOCIAL_SIGN_UP_PROVIDERS,
} from './data/rwandaAdminData';
import { AdminDashboardView } from './components/AdminDashboardView';
import { AdminUsersView, type UsersTabId } from './components/AdminUsersView';
import { useTabSync } from './useTabSync';
import { setLanguage, t, type Language } from './i18n/translate';
import { PlaceholderView } from './components/PlaceholderView';
import {
  INITIAL_USER_SETTINGS,
  userSettingsFromAccount,
  INITIAL_WARNINGS,
  INITIAL_THRESHOLD_RULES,
  INITIAL_52_REPORTS,
  computeSectorClimateRisk,
  isWarningRelevantToFarmer,
  INITIAL_COOP_MESSAGES,
  INITIAL_COOP_MEMBERS,
  INITIAL_COOP_GROUPS,
  INITIAL_COOP_MEETINGS,
  INITIAL_EQUIPMENT_BOOKINGS,
  COOP_EQUIPMENT,
  NOW,
  NOW_DATE,
  computeCoopGroups,
  computeCoopSummary,
  computeOpenSignInAlerts,
  SIGN_IN_ALERT_CHECKED,
  findMemberByName,
  formatDayShort,
  meetingInviteeCount,
  meetingReachesGroup,
  messageReachesSector,
  parseDMY,
  reportNameOf,
  sortMeetings,
  INITIAL_ROLE_PERMISSIONS,
  INITIAL_AUDIT_EVENTS,
  NOW_STAMP,
  ROLE_LABELS,
  INITIAL_LOGIN_ATTEMPTS,
  INITIAL_RAIN_FORECASTS,
  MUSANZE_RECORD,
  OFFICER_DATA,
  registeredFarmers,
  STATION_SECTOR,
  parseRainGaugeCsv,
  SECTOR_RISK_NOTES,
  INITIAL_STATION_READINGS,
  INITIAL_CROP_ADVISORIES,
  INITIAL_PLAN_AHEAD_ITEMS,
  INITIAL_CROP_PLANTINGS,
  INITIAL_COOP_JOIN_REQUESTS,
  INITIAL_TRAINING_MATERIALS,
  INITIAL_TRAINING_SHARES,
  lessonsForGroup,
  computeCropPhase,
  computeCropRiskMatrix,
  planItemsForCrops,
  nowReportStamp,
  reportTypeLabel,
  formatPlanDue,
  computeSectorForecastRisk,
  computeDistrictClimateRisk,
  computeAffectedSectors,
  forecastDays,
  weatherSummaryFrom,
  latestReading,
  visibleAdvisories,
  mostUrgentAdvisories,
  homeTodoSentence,
  INITIAL_SECURITY_SETTINGS,
  INITIAL_DATA_SOURCES,
  INITIAL_PROCESSING_RUNS,
  INITIAL_PROCESSING_SETTINGS,
  SMS_QUESTION_ANSWERED,
  computeChannelSplit,
  computeSmsQuestions,
  smsQuestionTarget,
  simulateProcessingRun,
  INITIAL_MESSAGE_TEMPLATES,
  INITIAL_VOICE_SETTINGS,
  INITIAL_RISK_TYPES,
  INITIAL_SECTOR_REGISTER,
  INITIAL_WARNING_DELIVERIES,
  withDeliveryTotals,
  buildWarningDeliveries,
  warningCategoryFor,
  COOPERATIVE_DATA,
  planAheadToAdvisory,
  warningsToCsv,
} from './data/musanzeData';
import { AdminSecurityView, type SecurityTab } from './components/AdminSecurityView';
import { ResearcherDashboardView } from './components/ResearcherDashboardView';
import { ResearcherModelView } from './components/ResearcherModelView';
import { ResearcherFieldDataView } from './components/ResearcherFieldDataView';
import { AdminDataSourcesView } from './components/AdminDataSourcesView';
import { OfficerWeatherDataView } from './components/OfficerWeatherDataView';
import { AdminProcessingView } from './components/AdminProcessingView';
import { AdminNotificationsView } from './components/AdminNotificationsView';

export default function App() {
  const [role, setRole] = useState<AppRole>('farmer');
  const [currentView, setCurrentView] = useState<NavView>('dashboard');
  const [previewMode, setPreviewMode] = useState<PreviewMode>('desktop');
  const [drawerContent, setDrawerContent] = useState<DrawerContent>(null);
  const [isReportModalOpen, setIsReportModalOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [hasUnsavedSettings, setHasUnsavedSettings] = useState(false);

  // Authentication & session state
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [generatedReports, setGeneratedReports] = useState<GeneratedReport[]>(INITIAL_GENERATED_REPORTS);
  const [reportSchedules, setReportSchedules] = useState<ScheduledReportItem[]>(INITIAL_SCHEDULED_REPORTS);

  // Officer broadcasts (sidebar Messages): one record per broadcast to one or more sectors
  const [messages, setMessages] = useState<CoopMessage[]>(INITIAL_COOP_MESSAGES);
  // Sector groups and private chats with the officer (the officer's news is `messages`)
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>(INITIAL_CHAT_MESSAGES);
  // Who joined which sector's group, who may not write in a group, and the administrator's copies of removed messages
  const [chatJoins, setChatJoins] = useState<ChatJoin[]>(INITIAL_CHAT_JOINS);
  const [chatMutes, setChatMutes] = useState<ChatMute[]>([]);
  const [chatSilences, setChatSilences] = useState<ChatSilence[]>([]);
  const [removedMessages, setRemovedMessages] = useState<RemovedMessage[]>([]);
  // The chat the bell asked to open
  const [openChat, setOpenChat] = useState<{ id?: string; click: number } | undefined>();
  const [isMessageComposerOpen, setIsMessageComposerOpen] = useState(false);
  const [messageComposerPrefill, setMessageComposerPrefill] = useState<{
    audience?: string;
    en?: string;
    rw?: string;
  }>({});
  const [isScheduleMeetingOpen, setIsScheduleMeetingOpen] = useState(false);

  // Accounts & Access Requests in Shared Store
  const [accounts, setAccounts] = useState<UserAccount[]>(INITIAL_USER_ACCOUNTS);
  const [accessRequests, setAccessRequests] = useState<AccessRequest[]>(INITIAL_ACCESS_REQUESTS);
  // Administration: permissions per role and the audit trail of real store events
  const [rolePermissions, setRolePermissions] = useState<RolePermissions>(INITIAL_ROLE_PERMISSIONS);
  const [auditEvents, setAuditEvents] = useState<AuditEvent[]>(INITIAL_AUDIT_EVENTS);
  // Security, data sources, processing and notification settings (admin pages)
  const [loginAttempts, setLoginAttempts] = useState<LoginAttempt[]>(INITIAL_LOGIN_ATTEMPTS);
  const [securitySettings, setSecuritySettings] = useState<SecuritySettings>(INITIAL_SECURITY_SETTINGS);
  const [dataSources, setDataSources] = useState<DataSourceStatus[]>(INITIAL_DATA_SOURCES);
  const [processingRuns, setProcessingRuns] = useState<ProcessingRun[]>(INITIAL_PROCESSING_RUNS);
  const [processingSettings, setProcessingSettings] = useState<ProcessingSettings>(INITIAL_PROCESSING_SETTINGS);
  const [messageTemplates, setMessageTemplates] = useState<MessageTemplate[]>(INITIAL_MESSAGE_TEMPLATES);
  const [voiceSettings, setVoiceSettings] = useState<VoiceSettings>(INITIAL_VOICE_SETTINGS);
  // Who is signed in (UI state): the account behind `role`
  const [currentAccountId, setCurrentAccountId] = useState<string>(DEMO_ACCOUNT_ID_BY_ROLE.farmer);

  /** Append an audit event at NOW, by the signed-in account unless an actor is given. */
  const logAudit = (action: string, target: string, actor?: { name: string; role: AuditEvent['actorRole'] }) => {
    const account = accounts.find((a) => a.id === currentAccountId);
    setAuditEvents((prev) => [
      ...prev,
      {
        id: `aud-demo-${Date.now()}-${prev.length}`,
        at: NOW_STAMP,
        actor: actor?.name || account?.fullName || ROLE_LABELS[role],
        actorRole: actor?.role || account?.role || role,
        action,
        target,
      },
    ]);
  };

  /** A farmer who picks a cooperative asks to join it; the cooperative leader accepts them. */
  const requestToJoinCooperative = (farmer: {
    accountId?: string;
    fullName: string;
    phone: string;
    sector: string;
    cell: string;
    crops: string[];
    cooperative: string;
  }) => {
    if (!farmer.cooperative || farmer.cooperative === 'None / Individual') return;
    setCoopJoinRequests((prev) =>
      prev.some((r) => r.status === 'pending' && r.fullName === farmer.fullName && r.cooperative === farmer.cooperative)
        ? prev
        : [{ id: `join-demo-${Date.now()}`, ...farmer, requestedOn: NOW.dateFormatted, status: 'pending' }, ...prev]
    );
  };

  const handleAddNewAccount = (newAcc: UserAccount) => {
    setAccounts((prev) => [newAcc, ...prev.filter((a) => a.id !== newAcc.id)]);
    if (newAcc.role === 'farmer') {
      const provider = SOCIAL_SIGN_UP_PROVIDERS.find((p) => p.id === newAcc.signedUpWith);
      logAudit('Signed up', provider ? `Farmer account · with ${provider.name} (simulated)` : 'Farmer account · with phone', {
        name: newAcc.fullName,
        role: 'farmer',
      });
    }
    if (newAcc.role === 'farmer' && newAcc.farmerDetails?.cooperative) {
      requestToJoinCooperative({
        accountId: newAcc.id,
        fullName: newAcc.fullName,
        phone: newAcc.phone,
        sector: newAcc.farmerDetails.sector,
        cell: newAcc.farmerDetails.cell,
        crops: newAcc.farmerDetails.cropsGrown,
        cooperative: newAcc.farmerDetails.cooperative,
      });
    }
  };

  const handleAddAccessRequest = (newAcc: UserAccount, newReq: AccessRequest) => {
    setAccounts((prev) => [newAcc, ...prev.filter((a) => a.id !== newAcc.id)]);
    setAccessRequests((prev) => [newReq, ...prev]);
    logAudit('Requested access', `${ROLE_LABELS[newReq.role]} · ${newReq.organizationOrArea}`, {
      name: newReq.fullName,
      role: newReq.role,
    });
  };

  // Inactivity timeout state (Officer 15 min, Farmer 60 min)
  const [isTimeoutModalOpen, setIsTimeoutModalOpen] = useState(false);
  const [timeoutCountdown, setTimeoutCountdown] = useState(60);
  const lastActivityRef = useRef<number>(Date.now());

  const resetInactivityTimer = () => {
    lastActivityRef.current = Date.now();
  };

  // Before sign-in: the landing page first, then sign-in or sign-up
  // Language tapped on the sign-in page; it becomes the person's own language when they sign in
  const [signInLanguage, setSignInLanguage] = useState<Language | null>(null);
  const [landingScreen, setLandingScreen] = useState<'landing' | 'sign_in' | 'sign_up' | 'faq'>('landing');
  // The FAQ page opens at this topic or question; the landing page opens at this section.
  const [faqFocusId, setFaqFocusId] = useState<string | null>(null);
  const [landingSection, setLandingSection] = useState<string | null>(null);

  const handleSignOut = () => {
    setIsAuthenticated(false);
    setLandingSection(null);
    setLandingScreen('landing');
    setIsTimeoutModalOpen(false);
    setDrawerContent(null);
    setIsReportModalOpen(false);
  };

  const handleSignInSuccess = (signedInRole: AppRole, userAccount?: UserAccount) => {
    setRole(signedInRole);
    setCurrentView('dashboard');
    setIsAuthenticated(true);
    if (signedInRole !== 'farmer') {
      setPreviewMode('desktop');
    }
    const accountId = userAccount?.id || DEMO_ACCOUNT_ID_BY_ROLE[signedInRole];
    const stored = userAccount || accounts.find((a) => a.id === accountId);
    const account = stored && signInLanguage ? { ...stored, preferredLanguage: signInLanguage } : stored;
    setSignInLanguage(null);
    setCurrentAccountId(accountId);
    setAccounts((prev) =>
      prev.map((a) => (a.id === accountId ? { ...a, lastSignIn: NOW_STAMP, preferredLanguage: signInLanguage ?? a.preferredLanguage } : a))
    );
    if (account) {
      logAudit('Signed in', ROLE_LABELS[signedInRole], { name: account.fullName, role: signedInRole });
      setLoginAttempts((prev) => [
        ...prev,
        {
          id: `la-demo-${Date.now()}`,
          at: NOW_STAMP,
          identifier: account.email || account.phone,
          accountName: account.fullName,
          role: signedInRole,
          success: true,
          device: 'This browser',
          location: account.scope?.sectors[0] || account.district,
        },
      ]);
    }
    // If a farmer signed in:
    if (signedInRole === 'farmer' && userAccount) {
      setUserSettings((prev) => userSettingsFromAccount(account ?? userAccount, prev));
      // If a newly created farmer, start personal lists empty:
      if (userAccount.id !== 'acc-farmer-jb') {
        setSavedItemIds([]);
      }
    }
    resetInactivityTimer();
  };

  // Failed sign-ins reported by the sign-in form (wrong password, suspended, rejected, unknown)
  const handleSignInFailed = (identifier: string, reason: string, account?: UserAccount) => {
    setLoginAttempts((prev) => [
      ...prev,
      {
        id: `la-demo-${Date.now()}-${prev.length}`,
        at: NOW_STAMP,
        identifier,
        accountName: account?.fullName,
        role: account?.role,
        success: false,
        device: 'This browser',
        location: account?.scope?.sectors[0] || account?.district || 'Unknown',
        reason,
      },
    ]);
  };

  // Activity listeners to track idle duration
  useEffect(() => {
    if (!isAuthenticated) return;
    const handleActivity = () => {
      if (!isTimeoutModalOpen) {
        lastActivityRef.current = Date.now();
      }
    };
    window.addEventListener('mousemove', handleActivity);
    window.addEventListener('keydown', handleActivity);
    window.addEventListener('click', handleActivity);
    window.addEventListener('scroll', handleActivity);
    return () => {
      window.removeEventListener('mousemove', handleActivity);
      window.removeEventListener('keydown', handleActivity);
      window.removeEventListener('click', handleActivity);
      window.removeEventListener('scroll', handleActivity);
    };
  }, [isAuthenticated, isTimeoutModalOpen]);

  // Periodic check for session inactivity timeout
  useEffect(() => {
    if (!isAuthenticated || isTimeoutModalOpen) return;
    const interval = setInterval(() => {
      const idleTimeMs = Date.now() - lastActivityRef.current;
      // Inactivity timeout: officer 15 min (warn at 14 min), farmer 60 min (warn at 59 min)
      // Timeouts come from Security & audit settings (officer 15 min, farmer 60 min by default)
      const warningThresholdMs = (securitySettings.timeoutMinutes[role] * 60 - 60) * 1000;
      if (idleTimeMs >= warningThresholdMs) {
        setIsTimeoutModalOpen(true);
        setTimeoutCountdown(60);
      }
    }, 1000);
    return () => clearInterval(interval);
  }, [isAuthenticated, role, isTimeoutModalOpen, securitySettings]);

  // Live 60s countdown timer when timeout modal is open
  useEffect(() => {
    if (!isTimeoutModalOpen) return;
    const timer = setInterval(() => {
      setTimeoutCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          handleSignOut();
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isTimeoutModalOpen]);

  const handleSimulateTimeout = () => {
    setIsTimeoutModalOpen(true);
    setTimeoutCountdown(60);
  };

  const handleStaySignedIn = () => {
    setIsTimeoutModalOpen(false);
    setTimeoutCountdown(60);
    resetInactivityTimer();
  };

  // =========================================================================
  // UNIFIED APPLICATION STORE (Each type of data appears exactly once)
  // =========================================================================
  // 1. WARNINGS: Single unified array for Musanze District (active + history)
  const [warningRecords, setWarnings] = useState<WarningItem[]>(INITIAL_WARNINGS);
  // 1b. WARNING DELIVERY: one record per warning and sector (sent and delivered by channel, acknowledged)
  const [warningDeliveries, setWarningDeliveries] = useState<WarningSectorDelivery[]>(INITIAL_WARNING_DELIVERIES);
  // 1b2. Who said they saw a warning, and the officer's reminders to those who did not
  const [warningConfirmations, setWarningConfirmations] = useState<WarningConfirmation[]>([]);
  const [warningReminders, setWarningReminders] = useState<WarningReminder[]>([]);
  // 1c. RISK TYPES the officer can issue (four built in + any the officer adds)
  const [riskTypes, setRiskTypes] = useState<RiskTypeItem[]>(INITIAL_RISK_TYPES);
  // 1d. SECTOR REGISTER: registered farmers per sector, owned by the administrator
  const [sectorRegister, setSectorRegister] = useState<SectorRegisterEntry[]>(INITIAL_SECTOR_REGISTER);
  // Every page reads warnings with delivery totals computed from the same delivery records
  const warnings = useMemo(
    () => warningRecords.map((w) => withDeliveryTotals(w, warningDeliveries)),
    [warningRecords, warningDeliveries]
  );

  // 2. REPORTS: Single unified array for 52 field observations across Musanze
  const [reports, setReports] = useState<ReportItem[]>(INITIAL_52_REPORTS);

  // 3. THRESHOLD RULES: Hazard detection rules
  const [thresholdRules, setThresholdRules] = useState<ThresholdRuleItem[]>(INITIAL_THRESHOLD_RULES);

  // 3b. FORECAST, STATION READINGS AND CROP ADVICE (farmer dashboard sources)
  const [rainForecasts, setRainForecasts] = useState<SectorRainForecast[]>(INITIAL_RAIN_FORECASTS);
  const [stationReadings, setStationReadings] = useState<StationReading[]>(INITIAL_STATION_READINGS);
  const [cropAdvisories, setCropAdvisories] = useState<CropAdvisory[]>(INITIAL_CROP_ADVISORIES);
  // What farmers said about advice, and the advice they shared with their cooperative
  const [adviceFeedback, setAdviceFeedback] = useState<AdviceFeedback[]>([]);
  const [adviceShares, setAdviceShares] = useState<AdviceShare[]>([]);
  // Season tasks the officer writes for farmers (Warnings → Plan ahead)
  const [planAheadItems, setPlanAheadItems] = useState<PlanAheadItem[]>(INITIAL_PLAN_AHEAD_ITEMS);
  // Planting dates farmers enter (Crop calendar → Crop phases); the crop growth model reads them
  const [cropPlantings, setCropPlantings] = useState<CropPlanting[]>(INITIAL_CROP_PLANTINGS);
  // The farmer's own calendar (My season plan): their jobs, the dates to be reminded of, and last season
  const [farmJobs, setFarmJobs] = useState<FarmJob[]>(INITIAL_FARM_JOBS);
  const [calendarReminders, setCalendarReminders] = useState<CalendarReminder[]>(INITIAL_CALENDAR_REMINDERS);
  const [pastSeasons, setPastSeasons] = useState<PastSeason[]>(INITIAL_PAST_SEASONS);

  // Each sector's forecast risk = highest level its forecast reaches under the officer's rain rule
  const sectorForecastRisk = useMemo(
    () => computeSectorForecastRisk(thresholdRules, rainForecasts),
    [thresholdRules, rainForecasts]
  );

  // 4. USER SETTINGS: Profile & notification preferences for Jean-Baptiste N.
  const [userSettings, setUserSettings] = useState<UserProfileSettings>(INITIAL_USER_SETTINGS);

  // 5. SAVED ITEMS: Bookmarked advisory/recommendation items
  const [savedItemIds, setSavedItemIds] = useState<string[]>(['plan-4']);

  // 6. READ NOTIFICATIONS: Notification IDs marked as read
  const [readNotificationIds, setReadNotificationIds] = useState<string[]>([
    'feedback-obs-3',
    'feedback-obs-5',
  ]);

  // 7. COOPERATIVE: members, groups, meetings and shared sprayer bookings
  const [coopMembers, setCoopMembers] = useState<CoopMember[]>(INITIAL_COOP_MEMBERS);
  const [coopGroupRecords, setCoopGroupRecords] = useState<CoopGroupRecord[]>(INITIAL_COOP_GROUPS);
  const [meetings, setMeetings] = useState<CoopMeeting[]>(INITIAL_COOP_MEETINGS);
  const [equipmentBookings, setEquipmentBookings] = useState<EquipmentBooking[]>(INITIAL_EQUIPMENT_BOOKINGS);
  // Farmers asking to join a cooperative (sign-up or Settings); the cooperative leader accepts them
  const [coopJoinRequests, setCoopJoinRequests] = useState<CoopJoinRequest[]>(INITIAL_COOP_JOIN_REQUESTS);
  // Lessons the officer writes (sidebar Training) and which groups they were sent to
  const [trainingMaterials, setTrainingMaterials] = useState<TrainingMaterial[]>(INITIAL_TRAINING_MATERIALS);
  const [trainingShares, setTrainingShares] = useState<TrainingShare[]>(INITIAL_TRAINING_SHARES);

  // Every shared store field, kept the same in all open tabs (officer in one tab, farmer in another)
  const storeSnapshot = useMemo(
    () => ({
      warnings: warningRecords,
      reports,
      thresholdRules,
      userSettings,
      messages,
      chatMessages,
      chatJoins,
      chatMutes,
      chatSilences,
      removedMessages,
      accounts,
      accessRequests,
      generatedReports,
      reportSchedules,
      savedItemIds,
      readNotificationIds,
      coopMembers,
      coopGroupRecords,
      meetings,
      equipmentBookings,
      rolePermissions,
      auditEvents,
      loginAttempts,
      securitySettings,
      dataSources,
      processingRuns,
      processingSettings,
      messageTemplates,
      voiceSettings,
      rainForecasts,
      stationReadings,
      cropAdvisories,
      warningDeliveries,
      warningConfirmations,
      warningReminders,
      adviceFeedback,
      adviceShares,
      riskTypes,
      sectorRegister,
      planAheadItems,
      cropPlantings,
      farmJobs,
      calendarReminders,
      pastSeasons,
      coopJoinRequests,
      trainingMaterials,
      trainingShares,
    }),
    [warningRecords, reports, thresholdRules, userSettings, messages, chatMessages, chatJoins, chatMutes, chatSilences, removedMessages, accounts, accessRequests, generatedReports, reportSchedules, savedItemIds, readNotificationIds, coopMembers, coopGroupRecords, meetings, equipmentBookings, rolePermissions, auditEvents, loginAttempts, securitySettings, dataSources, processingRuns, processingSettings, messageTemplates, voiceSettings, rainForecasts, stationReadings, cropAdvisories, warningDeliveries, warningConfirmations, warningReminders, adviceFeedback, adviceShares, riskTypes, sectorRegister, planAheadItems, cropPlantings, farmJobs, calendarReminders, pastSeasons, coopJoinRequests, trainingMaterials, trainingShares]
  );
  useTabSync(storeSnapshot, (state) => {
    if ('warnings' in state) setWarnings(state.warnings as typeof warningRecords);
    if ('reports' in state) setReports(state.reports as typeof reports);
    if ('thresholdRules' in state) setThresholdRules(state.thresholdRules as typeof thresholdRules);
    if ('userSettings' in state) setUserSettings(state.userSettings as typeof userSettings);
    if ('messages' in state) setMessages(state.messages as typeof messages);
    if ('chatMessages' in state) setChatMessages(state.chatMessages as typeof chatMessages);
    if ('chatJoins' in state) setChatJoins(state.chatJoins as typeof chatJoins);
    if ('chatMutes' in state) setChatMutes(state.chatMutes as typeof chatMutes);
    if ('chatSilences' in state) setChatSilences(state.chatSilences as typeof chatSilences);
    if ('removedMessages' in state) setRemovedMessages(state.removedMessages as typeof removedMessages);
    if ('accounts' in state) setAccounts(state.accounts as typeof accounts);
    if ('accessRequests' in state) setAccessRequests(state.accessRequests as typeof accessRequests);
    if ('generatedReports' in state) setGeneratedReports(state.generatedReports as typeof generatedReports);
    if ('reportSchedules' in state) setReportSchedules(state.reportSchedules as typeof reportSchedules);
    if ('savedItemIds' in state) setSavedItemIds(state.savedItemIds as typeof savedItemIds);
    if ('readNotificationIds' in state) setReadNotificationIds(state.readNotificationIds as typeof readNotificationIds);
    if ('coopMembers' in state) setCoopMembers(state.coopMembers as typeof coopMembers);
    if ('coopGroupRecords' in state) setCoopGroupRecords(state.coopGroupRecords as typeof coopGroupRecords);
    if ('meetings' in state) setMeetings(state.meetings as typeof meetings);
    if ('equipmentBookings' in state) setEquipmentBookings(state.equipmentBookings as typeof equipmentBookings);
    if ('rolePermissions' in state) setRolePermissions(state.rolePermissions as typeof rolePermissions);
    if ('auditEvents' in state) setAuditEvents(state.auditEvents as typeof auditEvents);
    if ('loginAttempts' in state) setLoginAttempts(state.loginAttempts as typeof loginAttempts);
    if ('securitySettings' in state) setSecuritySettings(state.securitySettings as typeof securitySettings);
    if ('dataSources' in state) setDataSources(state.dataSources as typeof dataSources);
    if ('processingRuns' in state) setProcessingRuns(state.processingRuns as typeof processingRuns);
    if ('processingSettings' in state) setProcessingSettings(state.processingSettings as typeof processingSettings);
    if ('messageTemplates' in state) setMessageTemplates(state.messageTemplates as typeof messageTemplates);
    if ('voiceSettings' in state) setVoiceSettings(state.voiceSettings as typeof voiceSettings);
    if ('rainForecasts' in state) setRainForecasts(state.rainForecasts as typeof rainForecasts);
    if ('stationReadings' in state) setStationReadings(state.stationReadings as typeof stationReadings);
    if ('cropAdvisories' in state) setCropAdvisories(state.cropAdvisories as typeof cropAdvisories);
    if ('warningConfirmations' in state) setWarningConfirmations(state.warningConfirmations as typeof warningConfirmations);
    if ('warningReminders' in state) setWarningReminders(state.warningReminders as typeof warningReminders);
    if ('adviceFeedback' in state) setAdviceFeedback(state.adviceFeedback as typeof adviceFeedback);
    if ('adviceShares' in state) setAdviceShares(state.adviceShares as typeof adviceShares);
    if ('warningDeliveries' in state) setWarningDeliveries(state.warningDeliveries as typeof warningDeliveries);
    if ('riskTypes' in state) setRiskTypes(state.riskTypes as typeof riskTypes);
    if ('sectorRegister' in state) setSectorRegister(state.sectorRegister as typeof sectorRegister);
    if ('planAheadItems' in state) setPlanAheadItems(state.planAheadItems as typeof planAheadItems);
    if ('cropPlantings' in state) setCropPlantings(state.cropPlantings as typeof cropPlantings);
    if ('farmJobs' in state) setFarmJobs(state.farmJobs as typeof farmJobs);
    if ('calendarReminders' in state) setCalendarReminders(state.calendarReminders as typeof calendarReminders);
    if ('pastSeasons' in state) setPastSeasons(state.pastSeasons as typeof pastSeasons);
    if ('coopJoinRequests' in state) setCoopJoinRequests(state.coopJoinRequests as typeof coopJoinRequests);
    if ('trainingMaterials' in state) setTrainingMaterials(state.trainingMaterials as typeof trainingMaterials);
    if ('trainingShares' in state) setTrainingShares(state.trainingShares as typeof trainingShares);
  });

  // Groups with members, warnings, acknowledgement and member reports — computed once, used everywhere
  const coopGroups = useMemo(
    () => computeCoopGroups(warnings, coopMembers, coopGroupRecords, reports),
    [warnings, coopMembers, coopGroupRecords, reports]
  );
  const coopSummary = useMemo(() => computeCoopSummary(coopGroups), [coopGroups]);

  // =========================================================================
  // DERIVED VIEWS FOR FARMER AND OFFICER ROLES
  // =========================================================================
  // Farmer views = warnings filtered to Jean-Baptiste's area (Kinigi + crops he grows)
  const farmerWarnings = useMemo(
    () =>
      warnings.filter((w) =>
        isWarningRelevantToFarmer(w, userSettings.sector, userSettings.cropsGrown)
      ),
    [warnings, userSettings.sector, userSettings.cropsGrown]
  );
  const farmerActiveAlerts = useMemo(
    () => farmerWarnings.filter((w) => w.status === 'Active'),
    [farmerWarnings]
  );

  // Officer views = all warnings in Musanze
  const officerActiveWarnings = useMemo(
    () => warnings.filter((w) => w.status === 'Active'),
    [warnings]
  );
  const officerWarningHistory = useMemo(
    () => warnings.filter((w) => w.status === 'Expired'),
    [warnings]
  );

  // Farmer reports:
  // "My reports" = reports where farmer matches currently active farmer profile
  // Reports carry the short name ("Jean-Baptiste N."), so match on that and the farmer's sector
  const farmerMyReports = useMemo(
    () =>
      reports.filter(
        (r) => r.farmer === reportNameOf(userSettings.fullName) && r.sector === userSettings.sector
      ),
    [reports, userSettings.fullName, userSettings.sector]
  );

  // Dynamic counts computed directly from shared store
  const reportsToReviewCount = reports.filter((r) => r.status === 'Under review').length;

  // Compute climate risk for the farmer's sector from active weather warnings
  const farmerSector = userSettings.sector || 'Kinigi';
  const farmerClimateRisk = computeSectorClimateRisk(farmerSector, warnings, sectorForecastRisk);
  const allSectorNames = MUSANZE_RECORD.allSectors;
  const districtClimateRisk = computeDistrictClimateRisk(allSectorNames, warnings, sectorForecastRisk);
  // Highest risk first, then the wettest 10-day forecast first
  const sectorsByForecastPeak = [...rainForecasts]
    .sort((x, y) => Math.max(...y.dailyMm.slice(0, 10)) - Math.max(...x.dailyMm.slice(0, 10)))
    .map((f) => f.sector);
  const affectedSectors = computeAffectedSectors(sectorsByForecastPeak, warnings, sectorForecastRisk);
  const farmerForecast = useMemo(() => forecastDays(rainForecasts, farmerSector), [rainForecasts, farmerSector]);
  const farmerWeatherSummary = weatherSummaryFrom(farmerForecast, thresholdRules);
  const farmerReading = latestReading(stationReadings, farmerSector);
  const farmerForecastSource = (rainForecasts.find((f) => f.sector === farmerSector) || rainForecasts[0])?.source || '';
  const farmerAdvisories = useMemo(
    () => visibleAdvisories(cropAdvisories, warnings, farmerSector, userSettings.cropsGrown),
    [cropAdvisories, warnings, farmerSector, userSettings.cropsGrown]
  );
  // Home screen: all advice sorted by urgency; the section shows the top 2–3 and the hero uses them
  const farmerAdvisoriesByUrgency = useMemo(
    () => mostUrgentAdvisories(farmerAdvisories, warnings, farmerAdvisories.length),
    [farmerAdvisories, warnings]
  );
  const farmerTopAdvisories = useMemo(
    () => farmerAdvisoriesByUrgency.slice(0, 3),
    [farmerAdvisoriesByUrgency]
  );
  // Crop risk matrix from the (simulated) crop risk model: the farmer's sector and crops, or the whole district
  const farmerCropRisk = useMemo(
    () =>
      computeCropRiskMatrix(
        [farmerSector],
        thresholdRules,
        rainForecasts,
        warnings,
        userSettings.cropsGrown.length ? userSettings.cropsGrown : undefined
      ),
    [farmerSector, thresholdRules, rainForecasts, warnings, userSettings.cropsGrown]
  );
  const districtCropRisk = useMemo(
    () => computeCropRiskMatrix(allSectorNames, thresholdRules, rainForecasts, warnings),
    [allSectorNames, thresholdRules, rainForecasts, warnings]
  );
  // Plan-ahead items for the crops the farmer grows
  const farmerPlanItems = useMemo(
    () => planItemsForCrops(planAheadItems, userSettings.cropsGrown),
    [planAheadItems, userSettings.cropsGrown]
  );
  // Crop phases: each crop the farmer grows, their planting date and the crop growth model's stage
  const farmerCropPhases = useMemo(
    () =>
      userSettings.cropsGrown.map((crop) => {
        const planting = cropPlantings.find((p) => p.accountId === currentAccountId && p.crop === crop);
        const advice = farmerAdvisories.find((a) => a.crop === crop);
        const plan = farmerPlanItems.find((p) => p.crop === crop);
        return {
          crop,
          planting,
          phase: planting ? computeCropPhase(planting) : null,
          nextTodo: advice ? advice.title : plan ? `${plan.title} (${formatPlanDue(plan.due)})` : undefined,
        };
      }),
    [userSettings.cropsGrown, cropPlantings, currentAccountId, farmerAdvisories, farmerPlanItems]
  );

  // =========================================================================
  // BELL & NOTIFICATIONS COMPUTATION
  // =========================================================================
  // The signed-in farmer's cooperative membership (none for farmers outside the cooperative)
  const farmerMember = useMemo(
    () => findMemberByName(coopMembers, userSettings.fullName),
    [coopMembers, userSettings.fullName]
  );
  // Warnings this farmer already confirmed (a cooperative member's record also counts)
  const farmerConfirmedIds = useMemo(
    () =>
      farmerWarnings
        .filter(
          (w) =>
            warningConfirmations.some((c) => c.accountId === currentAccountId && c.warningId === w.id) ||
            !!farmerMember?.acknowledged[w.id]
        )
        .map((w) => w.id),
    [farmerWarnings, warningConfirmations, currentAccountId, farmerMember]
  );
  // Advice members shared with the cooperative, while the advice still stands
  const sharedAdvice = useMemo(
    () =>
      adviceShares.flatMap((share) => {
        const member = coopMembers.find((m) => m.id === share.memberId);
        const crop = cropAdvisories.find(
          (a) => a.id === share.adviceId && warnings.some((w) => w.id === a.linkedWarningId && w.status === 'Active')
        );
        const plan = planAheadItems.find((p) => p.id === share.adviceId);
        const advice = crop ?? (plan && planAheadToAdvisory(plan));
        return member && advice ? [{ share, member, advice }] : [];
      }),
    [adviceShares, coopMembers, cropAdvisories, planAheadItems, warnings]
  );
  const sharedAdviceNotifications = (memberId: string | undefined): NotificationItem[] =>
    sharedAdvice
      .filter(({ member }) => member.id !== memberId)
      .map(({ share, member, advice }) => ({
        id: `share-${share.id}`,
        type: 'advice' as const,
        title: `${member.fullName} shared advice`,
        subtitle: `${advice.crop} · ${advice.title}`,
        time: share.at.slice(0, 5) + share.at.slice(10),
        isRead: readNotificationIds.includes(`share-${share.id}`),
        targetId: advice.id,
        targetData: advice,
      }));
  // Lessons the farmer's cooperative group received from their leader
  const farmerLessons = useMemo(
    () => lessonsForGroup(trainingShares, trainingMaterials, farmerMember?.groupId),
    [trainingShares, trainingMaterials, farmerMember]
  );
  // Lesson to open when the farmer taps it in the bell
  const [openLessonId, setOpenLessonId] = useState<string | undefined>(undefined);

  // Cooperative events shared to the farmer's crop calendar: upcoming meetings for their group
  const farmerMeetings = useMemo(
    () =>
      farmerMember
        ? sortMeetings(meetings).filter(
            (m) =>
              meetingReachesGroup(m, farmerMember.groupId) &&
              parseDMY(m.date, m.time).getTime() >= NOW_DATE.getTime()
          )
        : [],
    [meetings, farmerMember]
  );
  const farmerBookings = useMemo(
    () =>
      farmerMember
        ? equipmentBookings.filter(
            (b) =>
              (b.bookedFor.type === 'member' && b.bookedFor.id === farmerMember.id) ||
              (b.bookedFor.type === 'group' && b.bookedFor.id === farmerMember.groupId)
          )
        : [],
    [equipmentBookings, farmerMember]
  );

  // The farmer's season calendar. Other roles see its reminders too, so it follows the farmer in `userSettings`
  const farmerAccountId =
    role === 'farmer' ? currentAccountId : accounts.find((a) => a.role === 'farmer' && a.fullName === userSettings.fullName)?.id ?? '';
  const farmerCalendarItems = useMemo(
    () =>
      buildCalendarItems({
        accountId: farmerAccountId,
        crops: userSettings.cropsGrown,
        plantings: cropPlantings,
        planItems: farmerPlanItems,
        farmJobs,
        meetings: farmerMeetings,
        bookings: farmerBookings,
      }),
    [farmerAccountId, userSettings.cropsGrown, cropPlantings, farmerPlanItems, farmJobs, farmerMeetings, farmerBookings]
  );
  const farmerDangers = useMemo(
    () => computeCalendarDangers(farmerActiveAlerts, farmerSector, rainForecasts, thresholdRules),
    [farmerActiveAlerts, farmerSector, rainForecasts, thresholdRules]
  );
  const farmerReminderIds = useMemo(
    () => calendarReminders.filter((r) => r.accountId === farmerAccountId).map((r) => r.itemId),
    [calendarReminders, farmerAccountId]
  );
  // Reminders waiting to be sent, for the administrator's Notifications page
  const farmJobReminders = useMemo(() => {
    const channel = reminderChannel(userSettings);
    if (channel === 'off') return [];
    return farmerCalendarItems
      .filter((i) => farmerReminderIds.includes(i.id) && canRemindOf(i))
      .map((i) => ({ id: `rem-${i.id}`, at: reminderStamp(i.date)!, title: i.crop ? `${i.title}: ${i.crop}` : i.title, channel }));
  }, [farmerCalendarItems, farmerReminderIds, userSettings]);

  // Settings show the signed-in person: the farmer's profile, or (other roles) their own account
  const signedInAccount = accounts.find((a) => a.id === currentAccountId);

  // The language on screen: the signed-in person's own choice (Settings), before that the sign-in page's
  const language: Language = !isAuthenticated
    ? landingScreen === 'sign_in' || landingScreen === 'sign_up'
      ? (signInLanguage ?? 'en')
      : 'en'
    : role === 'farmer'
    ? userSettings.preferredLanguage === 'English'
      ? 'en'
      : 'rw'
    : (signedInAccount?.preferredLanguage ?? 'en');
  setLanguage(language);
  useEffect(() => {
    document.documentElement.lang = language;
  }, [language]);

  // Farmer notifications: active warnings covering Kinigi + officer feedback for Jean-Baptiste
  const farmerNotifications: NotificationItem[] = useMemo(() => {
    return [
      // 0. The officer asks again about a warning this farmer has not confirmed
      ...warningReminders
        .filter((r) => r.sectors.includes(farmerSector) && !farmerConfirmedIds.includes(r.warningId))
        .flatMap((r) => {
          const w = farmerActiveAlerts.find((a) => a.id === r.warningId);
          return w
            ? [{
                id: `reminder-${r.id}`,
                type: 'warning' as const,
                title: 'Did you see this warning?',
                subtitle: w.farmerTitle ?? w.title,
                time: r.at.slice(0, 5) + r.at.slice(10),
                severity: w.severity,
                isRead: readNotificationIds.includes(`reminder-${r.id}`),
                targetId: w.id,
                targetData: w,
              }]
            : [];
        }),
      ...(farmerMember ? sharedAdviceNotifications(farmerMember.id) : []),

      // 1. Active warnings covering Kinigi / farmer crops
      ...farmerActiveAlerts.map((a) => ({
        id: `warning-${a.id}`,
        type: 'warning' as const,
        title: a.title,
        subtitle: `${a.category || a.riskType || 'Weather'} · ${a.affectedArea} · ${a.timeframe}`,
        time: a.timestamp || a.issuedAt || '28/09 13:40',
        severity: a.severity,
        isRead: readNotificationIds.includes(`warning-${a.id}`),
        targetId: a.id,
        targetData: a,
      })),

      // 2. Officer feedback for Jean-Baptiste's reports
      ...farmerMyReports
        .filter((r) => r.officerFeedback && r.officerFeedback.message)
        .map((r) => {
          const notifId = `feedback-${r.id}`;
          const officerSig =
            r.officerFeedback?.officer ||
            r.officerFeedback?.officerName ||
            'Claudine M., Agricultural Officer · Musanze';
          return {
            id: notifId,
            type: 'feedback' as const,
            title: r.status === 'Verified' ? `Verified: ${r.title}` : `Feedback: ${r.title}`,
            subtitle: `${officerSig}: "${r.officerFeedback?.message}"`,
            time: r.timeline?.find((t) => t.step.includes('Verified'))?.time || r.date,
            isRead: readNotificationIds.includes(notifId),
            targetId: r.id,
            targetData: r,
          };
        }),

      // 3. Officer broadcasts that reach this farmer's sector
      ...messages
        .filter((m) => messageReachesSector(m, farmerSector))
        .map((m) => {
          const notifId = `coop-msg-${m.id}`;
          return {
            id: notifId,
            type: 'message' as const,
            title: 'News from your agricultural officer',
            subtitle: language === 'rw' ? m.messageRw : m.messageEn,
            time: m.sentAt || '28/09 14:00',
            isRead: readNotificationIds.includes(notifId),
            targetId: m.id,
            targetData: m,
          };
        }),

      // 4. Upcoming cooperative meetings for the farmer's group
      ...farmerLessons.map(({ material, share }) => {
        const notifId = `lesson-${share.id}`;
        return {
          id: notifId,
          type: 'lesson' as const,
          title: `New lesson: ${material.title}`,
          subtitle: `From your agricultural officer · ${material.format} · ${material.length}`,
          time: formatDayShort(share.sharedOn),
          isRead: readNotificationIds.includes(notifId),
          targetId: material.id,
          targetData: material,
        };
      }),
      ...farmerMeetings.map((m) => {
        const notifId = `meeting-${m.id}`;
        return {
          id: notifId,
          type: 'meeting' as const,
          title: `Meeting: ${m.title}`,
          subtitle: `${formatDayShort(m.date)} ${m.time} · ${m.place}`,
          time: `${formatDayShort(m.date)} ${m.time}`,
          isRead: readNotificationIds.includes(notifId),
          targetId: m.id,
          targetData: m,
        };
      }),
    ];
  }, [farmerActiveAlerts, farmerMyReports, messages, farmerSector, farmerMeetings, farmerLessons, readNotificationIds, language, warningReminders, farmerConfirmedIds, sharedAdvice, farmerMember]);

  // Messages that members reported, for whoever keeps that group in order
  const reportedMessages = (kind: 'group' | 'coop'): NotificationItem[] =>
    chatMessages
      .filter((m) => chatKind(m.chatId) === kind && m.reportedBy?.length)
      .map((m) => ({
        id: `reported-${m.id}`,
        type: 'reported_message' as const,
        title: 'A message was reported',
        subtitle: `${chatTarget(m.chatId)} · ${reportNameOf(m.senderName)}`,
        time: m.sentAt,
        isRead: readNotificationIds.includes(`reported-${m.id}`),
        targetId: m.chatId,
      }));

  // Officer notifications: reports awaiting review + active officer warnings
  const officerNotifications: NotificationItem[] = useMemo(() => {
    return [
      ...reportedMessages('group'),
      // 1. Reports awaiting review in Musanze
      ...reports
        .filter((r) => r.status === 'Under review')
        .map((r) => ({
          id: `review-${r.id}`,
          type: 'report_to_review' as const,
          title: `Report to review: ${r.title}`,
          subtitle: `${r.farmer} · ${r.sector}, ${r.cell} · ${reportTypeLabel(r)}`,
          time: r.date,
          isRead: readNotificationIds.includes(`review-${r.id}`),
          targetId: r.id,
          targetData: r,
        })),

      // 2. Active officer warnings in Musanze
      ...officerActiveWarnings.map((w) => ({
        id: `officer-warning-${w.id}`,
        type: 'warning' as const,
        title: w.title,
        subtitle: `${w.riskType} · ${w.affectedArea} · ${w.timeframe}`,
        time: w.issuedAt || '28/09 13:40',
        severity: w.severity,
        isRead: readNotificationIds.includes(`officer-warning-${w.id}`),
        targetId: w.id,
        targetData: w,
      })),
    ];
  }, [reports, officerActiveWarnings, readNotificationIds, chatMessages]);

  // Cooperative notifications: warnings covering coop sectors + broadcast messages sent
  const coopNotifications: NotificationItem[] = useMemo(() => {
    return [
      ...reportedMessages('coop'),
      // 1. Active warnings covering the cooperative's group sectors
      ...officerActiveWarnings
        .filter((w) =>
          coopSummary.groupSectors.some(
            (sec) => w.affectedArea.includes(sec) || w.affectedArea.includes('Musanze')
          )
        )
        .map((w) => ({
          id: `coop-warning-${w.id}`,
          type: 'warning' as const,
          title: w.title,
          subtitle: `${w.riskType} · ${w.affectedArea} · ${w.timeframe}`,
          time: w.issuedAt || '28/09 13:40',
          severity: w.severity,
          isRead: readNotificationIds.includes(`coop-warning-${w.id}`),
          targetId: w.id,
          targetData: w,
        })),

      // 2. Advice members shared with the cooperative
      ...sharedAdviceNotifications(undefined),
    ];
  }, [officerActiveWarnings, coopSummary.groupSectors, readNotificationIds, sharedAdvice, chatMessages]);

  // Administrator: access requests waiting for a decision
  const adminNotifications: NotificationItem[] = useMemo(
    () => [
      ...removedMessages.map(({ message, removedByName, removedAt }) => ({
        id: `removed-${message.id}`,
        type: 'removed_message' as const,
        title: `${removedByName} removed a message`,
        subtitle: `${reportNameOf(message.senderName)}: ${message.text ? `“${message.text}”` : message.voice ? 'Voice message' : message.photo ? 'Photo' : 'Warning'}`,
        time: removedAt,
        isRead: readNotificationIds.includes(`removed-${message.id}`),
        targetId: message.id,
      })),
      ...accessRequests
        .filter((r) => r.status === 'pending')
        .map((r) => ({
          id: `access-${r.id}`,
          type: 'access_request' as const,
          title: `Access request: ${r.fullName}`,
          subtitle: `${ROLE_LABELS[r.role]} · ${r.organizationOrArea}`,
          time: r.submittedAt,
          isRead: readNotificationIds.includes(`access-${r.id}`),
          targetId: r.id,
          targetData: r,
        })),
    ],
    [accessRequests, readNotificationIds, removedMessages]
  );

  const openSignInAlerts = useMemo(
    () => computeOpenSignInAlerts(loginAttempts, accounts, auditEvents),
    [loginAttempts, accounts, auditEvents]
  );

  const currentRoleNotifications =
    role === 'officer'
      ? officerNotifications
      : role === 'cooperative'
      ? coopNotifications
      : role === 'admin'
      ? adminNotifications
      : role === 'researcher'
      ? officerNotifications.filter((n) => n.type === 'warning')
      : farmerNotifications;

  // Unread badge count
  const unreadCount = currentRoleNotifications.filter((n) => !n.isRead).length;

  const handleNotificationClick = (item: NotificationItem) => {
    // Mark as read
    setReadNotificationIds((prev) => (prev.includes(item.id) ? prev : [...prev, item.id]));

    if (item.type === 'access_request') {
      setUsersTab('requests');
      setCurrentView('users');
    } else if (item.type === 'warning') {
      if (role === 'officer' || role === 'researcher') {
        setCurrentView('warnings');
      } else if (role === 'cooperative') {
        // Who has not confirmed it and what to tell them; the drawer is written for a farmer
        setCurrentView('dashboard');
      } else {
        setDrawerContent({ type: 'alert', data: item.targetData });
      }
    } else if (item.type === 'feedback' || item.type === 'report_to_review') {
      handleSelectObservation(item.targetData);
    } else if (item.type === 'reported_message') {
      setOpenChat({ id: item.targetId, click: Date.now() });
      setCurrentView('messages');
    } else if (item.type === 'removed_message') {
      setOpenRemoved(Date.now());
      setCurrentView('notifications');
    } else if (item.type === 'message') {
      setOpenChat({ id: newsChatId([farmerSector]), click: Date.now() });
      setCurrentView('messages');
    } else if (item.type === 'advice') {
      handleSelectAdvisory(item.targetData);
    } else if (item.type === 'lesson') {
      setOpenLessonId(item.targetId);
      setCurrentView('recommendations');
      setPreviewMode('desktop');
    } else if (item.type === 'meeting') {
      // Meetings live on the farmer's crop calendar under "Cooperative events"
      setCurrentView('calendar');
      setPreviewMode('desktop');
    }
  };

  // Role switcher handler (demo shortcut: signs in as that demo account)
  const handleRoleChange = (newRole: AppRole) => {
    setRole(newRole);
    setCurrentView('dashboard');
    setDrawerContent(null);
    setIsAuthenticated(true);
    setCurrentAccountId(DEMO_ACCOUNT_ID_BY_ROLE[newRole]);
    if (newRole !== 'farmer') {
      setPreviewMode('desktop');
    }
    resetInactivityTimer();
  };

  // Navigation handlers
  const handleSelectView = (view: NavView) => {
    setSecurityTab(undefined);
    setUsersTab(undefined);
    setOpenRemoved(0);
    setOpenChat({ click: Date.now() }); // Messages always opens on the list from the menu
    setCurrentView(view);
  };

  const handleOpenReportModal = () => {
    setIsReportModalOpen(true);
  };

  // Drawer handlers
  const handleSelectAlert = (alert: WarningItem) => {
    setDrawerContent({ type: 'alert', data: alert });
    setReadNotificationIds((prev) =>
      prev.includes(`warning-${alert.id}`) ? prev : [...prev, `warning-${alert.id}`]
    );
  };

  const handleSelectAdvisory = (advisory: CropAdvisory) => {
    setDrawerContent({ type: 'advisory', data: advisory });
  };

  // Report the officer should review: opens Observations → To review on that report
  /** Set when the admin's bell opens Notifications › Removed messages. */
  const [openRemoved, setOpenRemoved] = useState(0);
  /** Tab the admin's Security & audit page opens on (the dashboard's sign-in alert opens Login activity). */
  const [usersTab, setUsersTab] = useState<UsersTabId | undefined>(undefined);
  const [securityTab, setSecurityTab] = useState<SecurityTab | undefined>(undefined);
  const [reviewReportId, setReviewReportId] = useState<string | undefined>(undefined);

  const handleSelectObservation = (report: ReportItem) => {
    // The officer verifies reports on the Observations page, so open it there instead of a read-only drawer
    if (role === 'officer' && report.status === 'Under review') {
      setReviewReportId(report.id);
      setCurrentView('observations');
      return;
    }
    setDrawerContent({ type: 'observation', data: report });
    setReadNotificationIds((prev) =>
      prev.includes(`feedback-${report.id}`) ? prev : [...prev, `feedback-${report.id}`]
    );
  };

  const handleCloseDrawer = () => {
    setDrawerContent(null);
  };

  // =========================================================================
  // REPORT MUTATION HANDLERS (Change the one record; both roles update)
  // =========================================================================
  const handleSubmitObservation = (report: ReportItem, opts?: { silent?: boolean }) => {
    // A new report carries the signed-in person's name (how "My reports" finds it)
    const author = role === 'farmer' ? userSettings.fullName : accounts.find((a) => a.id === currentAccountId)?.fullName || userSettings.fullName;
    // A sent report goes straight to the officer's "To review" queue (status Under review)
    const stamped: ReportItem = {
      ...report,
      farmer: report.farmer || reportNameOf(author),
      ...(report.status === 'Submitted'
        ? { status: 'Under review', statusCaption: 'Received by officer · Under review', timeline: retryTimeline(report.date) }
        : {}),
    };
    setReports((prev) => [stamped, ...prev]);
    // The report form shows its own thank-you screen; say it once
    if (opts?.silent) return;
    setToastMessage('Observation sent');
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Timeline after a manual retry: saved when written, sent and received at NOW
  const retryTimeline = (savedAt: string): ReportItem['timeline'] => [
    { step: `Saved on your phone · ${savedAt}`, time: savedAt, status: 'completed' },
    { step: 'Sent', time: nowReportStamp(), status: 'completed' },
    { step: 'Received by officer', time: nowReportStamp(), status: 'current' },
    { step: 'Verified', status: 'upcoming' },
  ];

  /** The photo the officer asked for: the report goes back to "To review". */
  const handleAddReportPhoto = (report: ReportItem, photoUrl: string) => {
    const updated: ReportItem = {
      ...report,
      photoUrl,
      status: 'Under review',
      statusCaption: 'Photo added · Under review',
      officerFeedback: report.officerFeedback && { ...report.officerFeedback, hasAddPhotoButton: false },
      timeline: retryTimeline(report.date),
    };
    setReports((prev) => prev.map((r) => (r.id === report.id ? updated : r)));
    setDrawerContent({ type: 'observation', data: updated });
    showToast('Photo sent to your officer');
  };

  const handleRetrySendObservation = (id: string) => {
    setReports((prev) =>
      prev.map((r) => {
        if (r.id !== id) return r;
        const updated: ReportItem = {
          ...r,
          status: 'Under review' as const,
          statusCaption: 'Received by officer · Under review',
          timeline: retryTimeline(r.date),
        };
        return updated;
      })
    );

    setDrawerContent((prev) => {
      if (prev && prev.type === 'observation' && prev.data.id === id) {
        return {
          type: 'observation',
          data: {
            ...prev.data,
            status: 'Under review',
            statusCaption: 'Received by officer · Under review',
            timeline: retryTimeline(prev.data.date),
          },
        };
      }
      return prev;
    });

    setToastMessage('Observation sent');
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleOfficerVerifyReport = (
    reportId: string,
    feedbackMessage?: string,
    _useForForecast: boolean = true
  ) => {
    const feedbackText =
      feedbackMessage || 'Confirmed. Field report verified against Bisoke weather telemetry.';
    const officerSignature = 'Claudine M., Agricultural Officer · Musanze';

    setReports((prev) =>
      prev.map((r) => {
        if (r.id !== reportId) return r;
        return {
          ...r,
          status: 'Verified' as const,
          statusCaption: `Verified by ${officerSignature}`,
          officerFeedback: {
            message: feedbackText,
            officer: officerSignature,
            officerName: officerSignature,
          },
          timeline: [
            { step: `Submitted by ${r.farmer}`, time: r.date, status: 'completed' as const },
            { step: 'Received by officer', time: r.date, status: 'completed' as const },
            {
              step: 'Verified by Claudine M.',
              status: 'completed' as const,
              time: '28/09 14:02',
            },
          ],
        };
      })
    );

    setDrawerContent((prev) => {
      if (prev && prev.type === 'observation' && prev.data.id === reportId) {
        return {
          type: 'observation',
          data: {
            ...prev.data,
            status: 'Verified',
            statusCaption: `Verified by ${officerSignature}`,
            officerFeedback: {
              message: feedbackText,
              officer: officerSignature,
              officerName: officerSignature,
            },
            timeline: [
              { step: `Submitted by ${prev.data.farmer}`, time: prev.data.date, status: 'completed' },
              { step: 'Received by officer', time: prev.data.date, status: 'completed' },
              {
                step: 'Verified by Claudine M.',
                status: 'completed',
                time: '28/09 14:02',
              },
            ],
          },
        };
      }
      return prev;
    });

    logAudit('Verified report', reports.find((r) => r.id === reportId)?.title || reportId);
    setToastMessage('Report verified · Farmer notified');
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleOfficerAskMoreInfo = (reportId: string, feedbackMessage: string) => {
    const officerSignature = 'Claudine M., Agricultural Officer · Musanze';

    logAudit('Asked for more on report', reports.find((r) => r.id === reportId)?.title || reportId);
    setReports((prev) =>
      prev.map((r) => {
        if (r.id !== reportId) return r;
        return {
          ...r,
          status: 'Needs more info' as const,
          statusCaption: `Claudine M. requested details: ${feedbackMessage}`,
          officerFeedback: {
            message: feedbackMessage,
            officer: officerSignature,
            officerName: officerSignature,
            hasAddPhotoButton: true,
          },
          timeline: [
            { step: `Submitted by ${r.farmer}`, time: r.date, status: 'completed' as const },
            { step: 'Received by officer', time: r.date, status: 'completed' as const },
            { step: 'Needs more info', time: '28/09 14:02', status: 'current' as const },
          ],
        };
      })
    );

    setDrawerContent((prev) => {
      if (prev && prev.type === 'observation' && prev.data.id === reportId) {
        return {
          type: 'observation',
          data: {
            ...prev.data,
            status: 'Needs more info',
            statusCaption: `Claudine M. requested details: ${feedbackMessage}`,
            officerFeedback: {
              message: feedbackMessage,
              officer: officerSignature,
              officerName: officerSignature,
              hasAddPhotoButton: true,
            },
            timeline: [
              { step: `Submitted by ${prev.data.farmer}`, time: prev.data.date, status: 'completed' },
              { step: 'Received by officer', time: prev.data.date, status: 'completed' },
              { step: 'Needs more info', time: '28/09 14:02', status: 'current' },
            ],
          },
        };
      }
      return prev;
    });

    setToastMessage('Requested more info from farmer');
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleOfficerRejectReport = (reportId: string, reason: string) => {
    const officerSignature = 'Claudine M., Agricultural Officer · Musanze';

    setReports((prev) =>
      prev.map((r) => {
        if (r.id !== reportId) return r;
        return {
          ...r,
          status: 'Rejected' as const,
          statusCaption: `Report closed: ${reason}`,
          officerFeedback: {
            message: reason,
            officer: officerSignature,
            officerName: officerSignature,
          },
          timeline: [
            { step: `Submitted by ${r.farmer}`, time: r.date, status: 'completed' as const },
            { step: 'Received by officer', time: r.date, status: 'completed' as const },
            { step: 'Rejected', time: '28/09 14:02', status: 'completed' as const },
          ],
        };
      })
    );

    setDrawerContent((prev) => {
      if (prev && prev.type === 'observation' && prev.data.id === reportId) {
        return {
          type: 'observation',
          data: {
            ...prev.data,
            status: 'Rejected',
            statusCaption: `Report closed: ${reason}`,
            officerFeedback: {
              message: reason,
              officer: officerSignature,
              officerName: officerSignature,
            },
            timeline: [
              { step: `Submitted by ${prev.data.farmer}`, time: prev.data.date, status: 'completed' },
              { step: 'Received by officer', time: prev.data.date, status: 'completed' },
              { step: 'Rejected', time: '28/09 14:02', status: 'completed' },
            ],
          },
        };
      }
      return prev;
    });

    logAudit('Rejected report', reports.find((r) => r.id === reportId)?.title || reportId);
    setToastMessage('Report rejected');
    setTimeout(() => setToastMessage(null), 3000);
  };

  // Staff settings: the account itself is the record
  const handleSaveOwnProfile = (change: ProfileChange) => {
    setAccounts((prev) => prev.map((a) => (a.id === currentAccountId ? { ...a, ...change } : a)));
    const what = [
      'fullName' in change && 'name',
      'email' in change && 'email',
      'phone' in change && 'phone number',
      'preferredLanguage' in change && 'language',
    ].filter(Boolean);
    logAudit('Updated own profile', `Changed ${what.join(', ')}`);
    showToast('Saved');
  };

  /** The switch in the top bar: the same choice as in Settings, kept on the account. */
  const handleChangeLanguage = (next: Language) => {
    if (role === 'farmer') {
      const name = next === 'rw' ? 'Kinyarwanda' : 'English';
      setUserSettings((prev) => ({ ...prev, preferredLanguage: name, messageLanguage: name }));
    }
    setAccounts((prev) => prev.map((a) => (a.id === currentAccountId ? { ...a, preferredLanguage: next } : a)));
  };

  /** A new password, from Settings or "Forgot password" (then nobody is signed in yet). */
  const handleChangePassword = (accountId: string, password: string) => {
    const account = accounts.find((a) => a.id === accountId);
    if (!account) return;
    setAccounts((prev) => prev.map((a) => (a.id === accountId ? { ...a, password, passwordChangedAt: NOW_STAMP } : a)));
    logAudit('Changed own password', ROLE_LABELS[account.role], { name: account.fullName, role: account.role });
  };

  /** Farmers (FarmerSettingsView). */
  const handleSaveSettings = (newSettings: UserProfileSettings) => {
    // Choosing a different cooperative asks that cooperative to accept the farmer
    if (newSettings.cooperative !== userSettings.cooperative) {
      requestToJoinCooperative({
        accountId: currentAccountId,
        fullName: newSettings.fullName,
        phone: newSettings.phone,
        sector: newSettings.sector,
        cell: newSettings.cell,
        crops: newSettings.cropsGrown,
        cooperative: newSettings.cooperative,
      });
    }
    setUserSettings(newSettings);
    // The farm lives on the account too (one record): officers, the cooperative and the admin read it there.
    if (newSettings.sector && newSettings.cell) {
      setAccounts((prev) =>
        prev.map((a) =>
          a.id === currentAccountId
            ? {
                ...a,
                fullName: newSettings.fullName,
                phone: newSettings.phone,
                email: newSettings.email || a.email,
                preferredLanguage: newSettings.preferredLanguage === 'English' ? 'en' : 'rw',
                farmerDetails: {
                  sector: newSettings.sector,
                  cell: newSettings.cell,
                  farmSizeHa: newSettings.farmSizeHa,
                  cropsGrown: newSettings.cropsGrown,
                  cooperative: newSettings.cooperative !== 'None / Individual' ? newSettings.cooperative : undefined,
                },
              }
            : a
        )
      );
    }
    setHasUnsavedSettings(false);
  };

  const handleToggleSaveItem = (id: string) => {
    setSavedItemIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  // =========================================================================
  // WARNING MUTATION HANDLERS
  // =========================================================================
  const handleIssueWarning = (newWarning: WarningItem, channels: ChannelDelivery['channel'][]) => {
    const type = riskTypes.find((t) => t.name === newWarning.riskType);
    const warningToStore: WarningItem = {
      ...newWarning,
      status: 'Active',
      level: newWarning.severity,
      riskGroup: type ? type.group : newWarning.riskGroup,
      category: type ? warningCategoryFor(type) : newWarning.category,
    };
    setWarnings((prev) => [warningToStore, ...prev]);
    // Every registered farmer in each chosen sector, from the administrator's sector register
    setWarningDeliveries((prev) => [
      ...prev,
      ...buildWarningDeliveries(warningToStore.id, warningToStore.sectors, sectorRegister, channels),
    ]);
    logAudit('Issued warning', `${warningToStore.title} · ${warningToStore.severity}`);
  };

  const handleAddRiskType = (type: RiskTypeItem) => {
    setRiskTypes((prev) => [...prev, type]);
    logAudit('Added risk type', `${type.name} · ${type.group === 'weather' ? 'Weather' : 'Pest and disease'}`);
  };

  const handleSaveSectorRegister = (farmersBySector: Record<string, number>) => {
    const editor = accounts.find((a) => a.id === currentAccountId)?.fullName || 'Administrator';
    const changed = sectorRegister.filter((e) => (farmersBySector[e.sector] ?? e.farmers) !== e.farmers);
    setSectorRegister((prev) =>
      prev.map((e) =>
        (farmersBySector[e.sector] ?? e.farmers) !== e.farmers
          ? { ...e, farmers: farmersBySector[e.sector], updatedAt: NOW_STAMP, updatedBy: editor }
          : e
      )
    );
    logAudit(
      'Updated sector register',
      changed.map((e) => `${e.sector} ${e.farmers} → ${farmersBySector[e.sector]}`).join(', ') || 'No changes'
    );
    showToast(`Farmer numbers saved · ${changed.length} ${changed.length === 1 ? 'sector' : 'sectors'} updated`);
  };

  const handleEndWarning = (warningId: string) => {
    logAudit('Ended warning', warnings.find((w) => w.id === warningId)?.title || warningId);
    setWarnings((prev) =>
      prev.map((w) =>
        w.id === warningId
          ? {
              ...w,
              status: 'Expired' as const,
              endedDate: '28/09',
            }
          : w
      )
    );
  };

  /** A farmer saw a warning: their own record, their cooperative record and their sector's count move together. */
  const handleConfirmWarning = (warningId: string) => {
    if (role !== 'farmer' || farmerConfirmedIds.includes(warningId)) return;
    setWarningConfirmations((prev) => [...prev, { accountId: currentAccountId, warningId, at: NOW_STAMP }]);
    setWarningDeliveries((prev) =>
      prev.map((d) =>
        d.warningId === warningId && d.sector === farmerSector
          ? { ...d, acknowledged: Math.min(d.channels.reduce((n, c) => n + c.sent, 0), d.acknowledged + 1) }
          : d
      )
    );
    if (farmerMember) {
      setCoopMembers((prev) =>
        prev.map((m) => (m.id === farmerMember.id ? { ...m, acknowledged: { ...m.acknowledged, [warningId]: true } } : m))
      );
    }
  };

  /** Remind everyone who has not confirmed, or call those of one sector (nothing is really sent). */
  const handleRemind = (warningId: string, sector?: string) => {
    const w = warnings.find((x) => x.id === warningId);
    if (!w) return;
    const rows = (w.sectorBreakdown ?? []).filter((b) => (!sector || b.sector === sector) && b.totalCount > b.acknowledgedCount);
    const farmers = rows.reduce((n, b) => n + b.totalCount - b.acknowledgedCount, 0);
    setWarningReminders((prev) => [
      ...prev,
      { id: `remind-${Date.now()}`, warningId, kind: sector ? 'call' : 'all', sectors: rows.map((b) => b.sector), farmers, at: NOW_STAMP },
    ]);
    const count = `${farmers.toLocaleString()} ${farmers === 1 ? 'farmer' : 'farmers'}`;
    logAudit(sector ? 'Called farmers about warning' : 'Sent warning reminder', `${w.title} · ${count}`);
    showToast(sector ? `Calling ${count} in ${sector}` : `Reminder sent to ${count}`);
  };

  const handleExportWarnings = () => {
    const url = URL.createObjectURL(new Blob(['\uFEFF' + warningsToCsv(warnings, warningReminders)], { type: 'text/csv;charset=utf-8;' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `musanze-warnings-${NOW.dateFormatted.replace(/\//g, '-')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    logAudit('Exported data', `Warning report CSV · ${warnings.length} warnings`);
    showToast('Warning report downloaded');
  };

  const handleAdviceFeedback = (adviceId: string, helpful: boolean) =>
    setAdviceFeedback((prev) => [
      ...prev.filter((f) => !(f.accountId === currentAccountId && f.adviceId === adviceId)),
      { accountId: currentAccountId, adviceId, helpful },
    ]);

  const handleShareAdvice = (adviceId: string) => {
    if (!farmerMember || adviceShares.some((x) => x.adviceId === adviceId && x.memberId === farmerMember.id)) return;
    setAdviceShares((prev) => [...prev, { id: `${Date.now()}`, adviceId, memberId: farmerMember.id, at: NOW_STAMP }]);
  };

  /** What the signed-in farmer did with warnings and advice, for the drawer and the phone. */
  const farmerActions: FarmerActions = {
    confirmedIds: farmerConfirmedIds,
    onConfirm: handleConfirmWarning,
    feedback: Object.fromEntries(adviceFeedback.filter((f) => f.accountId === currentAccountId).map((f) => [f.adviceId, f.helpful])),
    onFeedback: handleAdviceFeedback,
    share: farmerMember && {
      cooperative: COOPERATIVE_DATA.cooperativeName,
      sharedIds: adviceShares.filter((x) => x.memberId === farmerMember.id).map((x) => x.adviceId),
      onShare: handleShareAdvice,
    },
  };

  const handleUpdateWarning = (updatedWarning: WarningItem) => {
    // Only the editable fields; delivery totals stay computed from `warningDeliveries`
    const { timeframe, messageEn, severity } = updatedWarning;
    setWarnings((prev) =>
      prev.map((w) => (w.id === updatedWarning.id ? { ...w, timeframe, messageEn, severity, level: severity } : w))
    );
    logAudit('Updated warning', `${updatedWarning.title} · ${severity}`);
  };

  const handleSaveRules = (updatedRules: ThresholdRuleItem[]) => {
    setThresholdRules(updatedRules);
    const rain = updatedRules.find((r) => r.id === 'rule-rain');
    logAudit(
      'Saved threshold rules',
      rain ? `Rain 24 h: ${rain.thresholdsList.map((t) => `${t.value ?? '—'} ${t.level}`).join(', ')}` : 'Rules'
    );
  };

  // =========================================================================
  // COOPERATIVE MUTATION HANDLERS (members, groups, meetings, sprayer bookings)
  // =========================================================================
  const showToast = (msg: string, ms: number = 3000) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), ms);
  };
  const groupNameOf = (groupId: string) => coopGroupRecords.find((g) => g.id === groupId)?.name || '';

  const handleAddCoopMember = (farmer: RegisteredFarmer, groupId: string) => {
    const member: CoopMember = {
      id: `mem-demo-${Date.now()}`,
      fullName: farmer.fullName,
      groupId,
      sector: farmer.sector,
      cell: farmer.cell,
      phone: farmer.phone,
      role: 'Member',
      crops: farmer.crops,
      acknowledged: {},
      lastActive: NOW.dateFormatted,
      activeFromWeek: 4,
      isDemo: true,
    };
    setCoopMembers((prev) => [...prev, member]);
    showToast(`${farmer.fullName} added to ${groupNameOf(groupId)}`);
  };

  // Join requests and "told in person" (cooperative leader)
  const handleAcceptJoinRequest = (requestId: string, groupId: string) => {
    const req = coopJoinRequests.find((r) => r.id === requestId);
    if (!req) return;
    const member: CoopMember = {
      id: `mem-demo-${Date.now()}`,
      fullName: req.fullName,
      groupId,
      sector: req.sector,
      cell: req.cell,
      phone: req.phone,
      role: 'Member',
      crops: req.crops,
      acknowledged: {},
      lastActive: NOW.dateFormatted,
      activeFromWeek: 4,
      isDemo: true,
    };
    setCoopMembers((prev) => [...prev, member]);
    setCoopJoinRequests((prev) => prev.map((r) => (r.id === requestId ? { ...r, status: 'accepted', groupId } : r)));
    logAudit('Accepted join request', `${req.fullName} · ${groupNameOf(groupId)}`);
    showToast(`${req.fullName} joined ${groupNameOf(groupId)}`);
  };

  const handleDeclineJoinRequest = (requestId: string) => {
    const req = coopJoinRequests.find((r) => r.id === requestId);
    setCoopJoinRequests((prev) => prev.map((r) => (r.id === requestId ? { ...r, status: 'declined' } : r)));
    if (req) logAudit('Declined join request', req.fullName);
    showToast('Request declined');
  };

  const handleMarkToldInPerson = (memberIds: string[], warningId: string) => {
    setCoopMembers((prev) =>
      prev.map((m) =>
        memberIds.includes(m.id) && !m.toldInPerson?.includes(warningId)
          ? { ...m, toldInPerson: [...(m.toldInPerson || []), warningId] }
          : m
      )
    );
    const title = warnings.find((w) => w.id === warningId)?.title || warningId;
    logAudit('Marked told in person', `${memberIds.length} members · ${title}`);
    showToast(`${memberIds.length} ${memberIds.length === 1 ? 'member' : 'members'} marked as told in person`);
  };

  const handleChangeCoopRole = (memberId: string, role: CoopMemberRole) => {
    const target = coopMembers.find((m) => m.id === memberId);
    if (!target) return;
    setCoopMembers((prev) =>
      prev.map((m) => {
        if (m.id === memberId) return { ...m, role };
        // One group lead per group; one secretary and one treasurer for the cooperative
        const replaced =
          (role === 'Group lead' && m.role === 'Group lead' && m.groupId === target.groupId) ||
          ((role === 'Secretary' || role === 'Treasurer') && m.role === role);
        return replaced ? { ...m, role: 'Member' as const } : m;
      })
    );
    showToast(`${target.fullName} is now ${role === 'Member' ? 'a member' : role.toLowerCase()}`);
  };

  const handleRemoveCoopMember = (memberId: string) => {
    const target = coopMembers.find((m) => m.id === memberId);
    if (!target || target.role === 'Leader') return;
    setCoopMembers((prev) => prev.filter((m) => m.id !== memberId));
    showToast(`${target.fullName} removed from ${groupNameOf(target.groupId)}`);
  };

  const handleCreateCoopGroup = (input: { name: string; leadId: string; memberIds: string[] }) => {
    const lead = coopMembers.find((m) => m.id === input.leadId);
    if (!lead) return;
    const group: CoopGroupRecord = {
      id: `grp-demo-${Date.now()}`,
      name: input.name,
      sector: lead.sector,
      reportsEarlierThisSeason: 0,
      isDemo: true,
    };
    const moving = new Set([input.leadId, ...input.memberIds]);
    setCoopGroupRecords((prev) => [...prev, group]);
    setCoopMembers((prev) =>
      prev.map((m) => {
        if (m.id === input.leadId) return { ...m, groupId: group.id, role: 'Group lead' as const };
        if (!moving.has(m.id)) return m;
        // A group lead who moves into the new group becomes a member there
        return { ...m, groupId: group.id, role: m.role === 'Group lead' ? ('Member' as const) : m.role };
      })
    );
    showToast(`${input.name} created with ${moving.size} ${moving.size === 1 ? 'member' : 'members'}`);
  };

  const handleScheduleMeeting = (meeting: CoopMeeting) => {
    setMeetings((prev) => [...prev, meeting]);
    logAudit('Scheduled meeting', `${meeting.title} · ${meeting.date}`);
    setIsScheduleMeetingOpen(false);
    const invited = meetingInviteeCount(meeting, coopMembers);
    showToast(
      meeting.smsInvite
        ? `Meeting planned · SMS invitation to ${invited} members`
        : `Meeting planned for ${invited} members`
    );
  };

  const handleCancelMeeting = (meetingId: string) => {
    const meeting = meetings.find((m) => m.id === meetingId);
    if (!meeting) return;
    setMeetings((prev) => prev.filter((m) => m.id !== meetingId));
    logAudit('Cancelled meeting', `${meeting.title} · ${meeting.date}`);
    const invited = meetingInviteeCount(meeting, coopMembers);
    showToast(meeting.smsInvite ? `Meeting cancelled · SMS to ${invited} members` : 'Meeting cancelled');
  };

  const handleBookEquipment = (booking: EquipmentBooking) => {
    setEquipmentBookings((prev) => [...prev, booking]);
    logAudit('Booked sprayer', `${booking.date} ${booking.slot}`);
    const eq = COOP_EQUIPMENT.find((e) => e.id === booking.equipmentId);
    showToast(`${eq?.name} booked · ${formatDayShort(booking.date)} ${booking.slot}`);
  };

  const handleCancelBooking = (bookingId: string) => {
    const booking = equipmentBookings.find((b) => b.id === bookingId);
    if (!booking) return;
    setEquipmentBookings((prev) => prev.filter((b) => b.id !== bookingId));
    logAudit('Cancelled sprayer booking', `${booking.date} ${booking.slot}`);
    const eq = COOP_EQUIPMENT.find((e) => e.id === booking.equipmentId);
    showToast(`Booking cancelled · ${eq?.name} is free ${formatDayShort(booking.date)} ${booking.slot}`);
  };

  const smsQuestions = useMemo(() => computeSmsQuestions(auditEvents), [auditEvents]);

  // -------------------------------------------------------------------------
  // Messages: sector groups, the officer's news and private chats
  // -------------------------------------------------------------------------
  const chatViewer = useMemo<ChatViewer>(
    () => ({
      id: currentAccountId,
      name: role === 'farmer' ? userSettings.fullName : accounts.find((a) => a.id === currentAccountId)?.fullName || '',
      role: role === 'farmer' || role === 'cooperative' ? role : 'officer',
      sector: role === 'farmer' ? userSettings.sector : accounts.find((a) => a.id === currentAccountId)?.coopDetails?.sector ?? '',
      joined: chatJoins.filter((j) => j.accountId === currentAccountId).map((j) => j.sector),
      inCoop: role === 'cooperative' || (role === 'farmer' && !!farmerMember),
    }),
    [currentAccountId, role, userSettings.fullName, userSettings.sector, accounts, chatJoins, farmerMember]
  );
  const chatStore = useMemo<ChatStore>(() => ({ messages, chatMessages, warnings }), [messages, chatMessages, warnings]);
  const silencedChats = useMemo(
    () => chatSilences.filter((s) => s.accountId === currentAccountId).map((s) => s.chatId),
    [chatSilences, currentAccountId]
  );
  const unreadChats = useMemo(
    () => computeChatRows(chatViewer, chatStore, readNotificationIds).filter((r) => r.unread > 0 && !silencedChats.includes(r.id)).length,
    [chatViewer, chatStore, readNotificationIds, silencedChats]
  );

  const recordNews = (news: CoopMessage) => {
    setMessages((prev) => [news, ...prev]);
    logAudit('Sent message', `${news.sectors.join(', ')} · ${news.recipientCount}`);
  };

  const handleReadChat = (chatId: string) => {
    const bellIds = role === 'officer' ? [] : chatBubbles(chatId, chatStore).flatMap((b) => bubbleNotificationId(b) ?? []);
    if (bellIds.length > 0) setReadNotificationIds((prev) => [...new Set([...prev, ...bellIds])]);
    if (chatKind(chatId) !== 'news') {
      setChatMessages((prev) =>
        prev.map((m) => (m.chatId === chatId && !m.readBy.includes(currentAccountId) ? { ...m, readBy: [...m.readBy, currentAccountId] } : m))
      );
    }
  };

  const handleSendChat: ChatViewProps['onSend'] = (chatId, draft) => {
    setChatMessages((prev) => [
      ...prev,
      {
        ...draft,
        id: `chat-${Date.now()}`,
        chatId,
        senderId: chatViewer.id,
        senderName: chatViewer.name,
        senderRole: chatViewer.role,
        sentAt: NOW_STAMP,
        readBy: [chatViewer.id],
      },
    ]);
    // Writing back closes the farmer's SMS question (the administrator follows these)
    if (role === 'officer') {
      smsQuestions
        .filter((q) => !q.answered && chatMessages.some((m) => m.chatId === chatId && m.smsReplyId === q.reply.id))
        .forEach((q) => logAudit(SMS_QUESTION_ANSWERED, smsQuestionTarget(q.reply)));
    }
  };

  /** News goes to every farmer of the sectors, on the channel each one uses. */
  const handleSendNews: ChatViewProps['onSendNews'] = (sectors, words) => {
    const farmers = newsAudience(sectorRegister, sectors);
    recordNews({
      id: `msg-broadcast-demo-${Date.now()}`,
      senderName: broadcastSender.name,
      senderRole: role,
      senderCoop: broadcastSender.title,
      sectors,
      recipientCount: farmers,
      deliveredCount: farmers,
      channelSplit: computeChannelSplit(farmers),
      channels: ['SMS', 'Voice', 'In-app'],
      sentAt: NOW_STAMP.slice(0, 5) + NOW_STAMP.slice(10),
      messageEn: words.en,
      messageRw: words.rw,
      isDemo: true,
    });
  };

  const patchChatMessage = (id: string, change: Partial<ChatMessage>) =>
    setChatMessages((prev) => prev.map((m) => (m.id === id ? { ...m, ...change } : m)));
  const handleCheckAnswer = (b: ChatBubble) => {
    patchChatMessage(b.id, { checkedBy: b.checkedBy ? undefined : chatViewer.name });
    logAudit(b.checkedBy ? "Took the check off a farmer's message" : "Checked a farmer's message", reportNameOf(b.senderName));
  };
  /** The words leave the group for good. What an officer or a leader removes is kept for the administrator. */
  const handleRemoveMessage = (b: ChatBubble) => {
    const message = chatMessages.find((m) => m.id === b.id);
    if (!message || message.removedBy) return;
    const moderator = isModerator(chatViewer, message.chatId);
    if (moderator) {
      setRemovedMessages((prev) => [{ message, removedByName: chatViewer.name, removedAt: NOW_STAMP }, ...prev]);
      logAudit('Removed a message', `${reportNameOf(message.senderName)} · ${chatTarget(message.chatId)}`);
    }
    patchChatMessage(b.id, {
      removedBy: !moderator ? 'sender' : role === 'officer' ? 'officer' : 'leader',
      text: '',
      textRw: undefined,
      photo: undefined,
      voice: undefined,
      warningId: undefined,
      checkedBy: undefined,
      reportedBy: undefined,
    });
    setToastMessage(moderator ? 'Message removed. The administrator has a copy.' : 'Message deleted');
  };
  const handleReportMessage = (b: ChatBubble) => {
    patchChatMessage(b.id, { reportedBy: [...new Set([...(b.reportedBy ?? []), currentAccountId])] });
    // A new report shows again in the bell of whoever keeps the group in order
    setReadNotificationIds((prev) => prev.filter((id) => id !== `reported-${b.id}`));
  };
  const handleMute: ChatViewProps['onMute'] = (chatId, personId, name) => {
    const muted = chatMutes.some((m) => m.chatId === chatId && m.personId === personId);
    setChatMutes((prev) =>
      muted ? prev.filter((m) => !(m.chatId === chatId && m.personId === personId)) : [...prev, { chatId, personId, name }]
    );
    logAudit(muted ? 'Let a member write again' : 'Muted a member', `${reportNameOf(name)} · ${chatTarget(chatId)}`);
    setToastMessage(muted ? `${reportNameOf(name)} can write again` : `${reportNameOf(name)} can read but not write`);
  };

  const chatProps: ChatViewProps = {
    viewer: chatViewer,
    store: chatStore,
    joins: chatJoins,
    mutes: chatMutes,
    coopMembers,
    readNotificationIds,
    register: sectorRegister,
    accounts,
    canWrite: role === 'farmer' || role === 'cooperative' || rolePermissions[role].includes('message_members'),
    onRead: handleReadChat,
    onSend: handleSendChat,
    onSendNews: handleSendNews,
    onCheck: handleCheckAnswer,
    onRemove: handleRemoveMessage,
    onReport: handleReportMessage,
    onKeep: (b) => patchChatMessage(b.id, { reportedBy: undefined }),
    onMute: handleMute,
    silenced: silencedChats,
    onSilence: (chatId) =>
      setChatSilences((prev) =>
        silencedChats.includes(chatId)
          ? prev.filter((s) => !(s.accountId === currentAccountId && s.chatId === chatId))
          : [...prev, { accountId: currentAccountId, chatId }]
      ),
    onJoin: (sector) =>
      setChatJoins((prev) =>
        prev.some((j) => j.accountId === currentAccountId && j.sector === sector) ? prev : [...prev, { accountId: currentAccountId, sector }]
      ),
    onLeave: (sector) => setChatJoins((prev) => prev.filter((j) => !(j.accountId === currentAccountId && j.sector === sector))),
    // The drawer is written for a farmer; the leader's dashboard says who still has to confirm the warning
    onOpenWarning: (w) =>
      role === 'farmer' ? handleSelectAlert(w) : setCurrentView(role === 'officer' ? 'warnings' : 'dashboard'),
    onOpenReceipt: (m) => setDrawerContent({ type: 'coop_message', data: m }),
    onOpenWarnings: role === 'officer' ? () => setCurrentView('warnings') : undefined,
  };

  const openComposer = (prefill: { audience?: string; en?: string; rw?: string }) => {
    setMessageComposerPrefill(prefill);
    setIsMessageComposerOpen(true);
  };

  // Sector audiences for the broadcast composer, from the admin's sector register
  const broadcastAudiences = useMemo(
    () =>
      MUSANZE_RECORD.allSectors.map((sector) => ({
        name: sector,
        farmers: registeredFarmers(sectorRegister, sector),
      })),
    [sectorRegister]
  );

  const broadcastSender = useMemo(() => {
    const account = accounts.find((a) => a.id === currentAccountId);
    if (role === 'admin') {
      return {
        name: account?.fullName || 'IHINGA AI administrator',
        title: 'IHINGA AI · Administrator',
      };
    }
    return {
      name: account?.fullName || OFFICER_DATA.profile.fullName,
      title: OFFICER_DATA.profile.roleTitle,
    };
  }, [accounts, currentAccountId, role]);

  // =========================================================================
  // ADMINISTRATION HANDLERS (users & access) — every change is one store update + one audit event
  // =========================================================================
  const accountName = (id: string) => accounts.find((a) => a.id === id)?.fullName || id;

  // Officials: the administrator creates the account and the person accepts the emailed invitation
  const handleInviteUser = (account: UserAccount) => {
    setAccounts((prev) => [account, ...prev]);
    logAudit('Invited user', `${account.fullName} · ${ROLE_LABELS[account.role]} · ${account.email}`);
    showToast(`Invitation sent to ${account.email}`);
  };

  const handleResendInvite = (accountId: string) => {
    const account = accounts.find((a) => a.id === accountId);
    setAccounts((prev) => prev.map((a) => (a.id === accountId ? { ...a, invitedAt: NOW_STAMP } : a)));
    logAudit('Resent invitation', account ? `${account.fullName} · ${account.email}` : accountId);
    showToast(`Invitation sent again to ${account?.email}`);
  };

  const handleAcceptInvite = (accountId: string, password: string) => {
    const account = accounts.find((a) => a.id === accountId);
    setAccounts((prev) => prev.map((a) => (a.id === accountId ? { ...a, status: 'active', password } : a)));
    if (account) logAudit('Accepted invitation', `${account.fullName} · ${ROLE_LABELS[account.role]}`, { name: account.fullName, role: account.role });
  };

  const handleApproveRequest = (requestId: string) => {
    const request = accessRequests.find((r) => r.id === requestId);
    if (!request) return;
    setAccessRequests((prev) =>
      prev.map((r) => (r.id === requestId ? { ...r, status: 'approved' as const, decidedAt: NOW_STAMP } : r))
    );
    setAccounts((prev) => prev.map((a) => (a.id === request.accountId ? { ...a, status: 'active' as const } : a)));
    logAudit('Approved access', `${request.fullName} · ${ROLE_LABELS[request.role]}`);
    showToast(`${request.fullName} approved · can sign in now`);
  };

  const handleRejectRequest = (requestId: string, reason: string) => {
    const request = accessRequests.find((r) => r.id === requestId);
    if (!request) return;
    setAccessRequests((prev) =>
      prev.map((r) =>
        r.id === requestId ? { ...r, status: 'rejected' as const, decisionReason: reason, decidedAt: NOW_STAMP } : r
      )
    );
    setAccounts((prev) => prev.map((a) => (a.id === request.accountId ? { ...a, status: 'rejected' as const } : a)));
    logAudit('Rejected access', `${request.fullName} · ${reason}`);
    showToast(`${request.fullName} rejected`);
  };

  const handleSetAccountStatus = (accountId: string, status: AccountStatus) => {
    setAccounts((prev) => prev.map((a) => (a.id === accountId ? { ...a, status } : a)));
    logAudit(status === 'suspended' ? 'Suspended user' : 'Reactivated user', accountName(accountId));
    showToast(`${accountName(accountId)} ${status === 'suspended' ? 'suspended' : 'reactivated'}`);
  };

  const handleChangeAccountRole = (accountId: string, newRole: AppRole) => {
    setAccounts((prev) => prev.map((a) => (a.id === accountId ? { ...a, role: newRole } : a)));
    logAudit('Changed role', `${accountName(accountId)} → ${ROLE_LABELS[newRole]}`);
    showToast(`${accountName(accountId)} is now ${ROLE_LABELS[newRole].toLowerCase()}`);
  };

  const handleUpdateAccountScope = (accountId: string, scope: NonNullable<UserAccount['scope']>) => {
    setAccounts((prev) => prev.map((a) => (a.id === accountId ? { ...a, scope } : a)));
    const area = scope.sectors.length === 0 ? `${scope.district} district` : scope.sectors.join(', ');
    logAudit('Changed access area', `${accountName(accountId)} → ${area}`);
    showToast(`Access area saved for ${accountName(accountId)}`);
  };

  const handleSavePermissions = (next: RolePermissions, changes: number) => {
    setRolePermissions(next);
    logAudit('Saved permissions', `${changes} ${changes === 1 ? 'change' : 'changes'}`);
    showToast(`Permissions saved · ${changes} ${changes === 1 ? 'change' : 'changes'}`);
  };

  const handleImportAccounts = (imported: UserAccount[], cooperative: string) => {
    setAccounts((prev) => [...prev, ...imported]);
    logAudit('Imported users', `${imported.length} farmers · ${cooperative}`);
    showToast(`${imported.length} farmers imported`);
  };

  // Data sources, processing and notifications
  // Checking never pretends new data came: only a late automatic source is brought up to date
  const handleCheckSources = () => {
    const automatic = dataSources.filter((d) => d.kind !== 'File upload');
    setDataSources((prev) =>
      prev.map((d) =>
        d.kind !== 'File upload' && d.status !== 'Healthy'
          ? { ...d, status: 'Healthy' as const, lastSync: NOW_STAMP.slice(0, 5) + NOW_STAMP.slice(10), recordsToday: d.expectedToday, note: 'All data is in' }
          : d
      )
    );
    logAudit('Checked data sources', `${automatic.length} sources`);
  };

  const handleAddSource = (source: DataSourceStatus) => {
    setDataSources((prev) => [...prev, source]);
    logAudit('Connected data source', source.name);
    showToast(`${source.name} connected`);
  };

  const handleProcessingRun = (trigger: ProcessingRun['trigger']) => {
    const run = simulateProcessingRun(trigger, processingSettings, dataSources, processingRuns);
    setProcessingRuns((prev) => [...prev, run]);
    logAudit(trigger === 'Reprocess' ? 'Redid the data update with new rules' : 'Started a data update', `${run.recordsIn} readings`);
  };

  const handleSaveProcessingSettings = (next: ProcessingSettings, changes: string[]) => {
    setProcessingSettings(next);
    logAudit('Changed the data rules', changes.join(' · '));
    showToast('Data rules saved');
  };

  const handleSignInChecked = (name: string) => {
    logAudit(SIGN_IN_ALERT_CHECKED, name);
    showToast(`Alert closed for ${name}`);
  };

  const handleSaveSecuritySettings = (next: SecuritySettings, changes: string[]) => {
    setSecuritySettings(next);
    logAudit('Saved security settings', changes.join(' · '));
    showToast('Security settings saved');
  };

  const handleSaveTemplate = (template: MessageTemplate) => {
    setMessageTemplates((prev) => prev.map((t) => (t.id === template.id ? template : t)));
    logAudit('Edited template', template.name);
    showToast(`${template.name} template saved`);
  };

  const handleSaveVoiceSettings = (next: VoiceSettings, changes: string[]) => {
    setVoiceSettings(next);
    logAudit('Saved voice settings', changes.join(' · '));
    showToast('Voice settings saved');
  };

  // Crop advice and weather data uploads (officer)
  const handleSaveAdvice = (advice: CropAdvisory) => {
    setCropAdvisories((prev) => [...prev, advice]);
    logAudit('Published crop advice', `${advice.crop} · ${advice.title}`);
    showToast(`Advice published to ${advice.crop} growers in ${advice.sectors.join(', ')}`);
  };

  const handleRemoveAdvice = (adviceId: string) => {
    const advice = cropAdvisories.find((a) => a.id === adviceId);
    setCropAdvisories((prev) => prev.filter((a) => a.id !== adviceId));
    logAudit('Removed crop advice', advice ? `${advice.crop} · ${advice.title}` : adviceId);
    showToast('Advice removed');
  };

  // Planting dates (farmer)
  const handleSavePlanting = (crop: string, plantedDate: string) => {
    setCropPlantings((prev) => {
      const existing = prev.find((p) => p.accountId === currentAccountId && p.crop === crop);
      return existing
        ? prev.map((p) => (p === existing ? { ...p, plantedDate } : p))
        : [...prev, { id: `plant-demo-${Date.now()}`, accountId: currentAccountId, crop, plantedDate }];
    });
    logAudit('Saved planting date', `${crop} · ${plantedDate}`);
    showToast(`${crop} planting date saved`);
  };

  // The farmer's own calendar: jobs, reminders and last season
  const setReminder = (itemId: string, on: boolean) =>
    setCalendarReminders((prev) => {
      const others = prev.filter((r) => !(r.accountId === currentAccountId && r.itemId === itemId));
      return on ? [...others, { accountId: currentAccountId, itemId }] : others;
    });

  const handleToggleReminder = (item: CalendarItem) => {
    const on = !farmerReminderIds.includes(item.id);
    setReminder(item.id, on);
    showToast(on ? 'We will remind you the day before' : 'Reminder removed');
  };

  const handleSaveFarmJob = (job: { id?: string; title: string; crop: string; date: string }, remind: boolean) => {
    const id = job.id ?? `demo-${Date.now()}`;
    const saved: FarmJob = { ...job, id, accountId: currentAccountId };
    setFarmJobs((prev) => (job.id ? prev.map((j) => (j.id === id ? saved : j)) : [...prev, saved]));
    setReminder(`job:${id}`, remind);
    showToast(job.id ? 'Job saved' : 'Job added to your calendar');
  };

  const handleRemoveFarmJob = (jobId: string) => {
    setFarmJobs((prev) => prev.filter((j) => j.id !== jobId));
    setReminder(`job:${jobId}`, false);
    showToast('Job removed');
  };

  const handleSavePastSeason = (crop: string, plantedDate: string, harvestDate: string) => {
    setPastSeasons((prev) => {
      const existing = prev.find((p) => p.accountId === currentAccountId && p.crop === crop);
      return existing
        ? prev.map((p) => (p === existing ? { ...p, plantedDate, harvestDate } : p))
        : [...prev, { id: `past-demo-${Date.now()}`, accountId: currentAccountId, crop, plantedDate, harvestDate }];
    });
    showToast('Last season saved');
  };

  // Training lessons (officer)
  const handleSaveLesson = (lesson: TrainingMaterial) => {
    const isEdit = trainingMaterials.some((m) => m.id === lesson.id);
    setTrainingMaterials((prev) => (isEdit ? prev.map((m) => (m.id === lesson.id ? lesson : m)) : [lesson, ...prev]));
    logAudit(isEdit ? 'Edited lesson' : 'Added lesson', lesson.title);
    showToast(isEdit ? 'Lesson saved' : 'Lesson added. Publish it to farmers when ready');
  };

  const handleRemoveLesson = (id: string) => {
    const lesson = trainingMaterials.find((m) => m.id === id);
    setTrainingMaterials((prev) => prev.filter((m) => m.id !== id));
    setTrainingShares((prev) => prev.filter((s) => s.materialId !== id));
    logAudit('Removed lesson', lesson?.title || id);
    showToast('Lesson removed');
  };

  const handleShareLesson = (lesson: TrainingMaterial, audience: CoopAudience) => {
    setTrainingShares((prev) => [
      { id: `share-officer-${Date.now()}`, materialId: lesson.id, audience, sharedOn: NOW.dateFormatted },
      ...prev,
    ]);
    logAudit('Published lesson', `${lesson.title} · ${audience === 'all' ? 'all farmers' : audience.length + ' groups'}`);
    showToast(`Published "${lesson.title}" to ${audience === 'all' ? 'all farmers' : 'the selected groups'}`);
  };

  // Plan-ahead items (officer)
  const handleSavePlanItem = (item: PlanAheadItem) => {
    const isEdit = planAheadItems.some((p) => p.id === item.id);
    setPlanAheadItems((prev) => (isEdit ? prev.map((p) => (p.id === item.id ? item : p)) : [...prev, item]));
    logAudit(isEdit ? 'Edited plan-ahead item' : 'Added plan-ahead item', `${item.crop} · ${item.title}`);
    showToast(isEdit ? 'Plan-ahead item saved' : `Plan-ahead item shared with ${item.crop === 'All crops' ? 'all farmers' : `${item.crop} growers`}`);
  };

  const handleRemovePlanItem = (itemId: string) => {
    const item = planAheadItems.find((p) => p.id === itemId);
    setPlanAheadItems((prev) => prev.filter((p) => p.id !== itemId));
    logAudit('Removed plan-ahead item', item ? `${item.crop} · ${item.title}` : itemId);
    showToast('Plan-ahead item removed');
  };

  /** Officer manual upload: adds the readings and updates the "Manual upload" feed the admin watches. */
  const handleUploadReadings = (rows: ReturnType<typeof parseRainGaugeCsv>['rows']) => {
    const count = rows.length;
    setStationReadings((prev) => [
      ...prev,
      ...rows.map((r, i) => ({
        id: `st-demo-${Date.now()}-${i}`,
        station: r.station,
        sector: STATION_SECTOR[r.station],
        date: r.date,
        time: r.time,
        tempC: r.tempC,
        humidityPct: r.humidityPct,
        rainMm: r.rainMm,
        windKmh: r.windKmh,
        source: 'Manual upload' as const,
      })),
    ]);
    setDataSources((prev) =>
      prev.map((d) => {
        // A source added in the demo expects no set number of readings, so the weekly file is not counted there
        if (d.kind !== 'File upload' || d.expectedToday === 0) return d;
        const recordsToday = Math.min(d.expectedToday, d.recordsToday + count);
        const missing = d.expectedToday - recordsToday;
        return {
          ...d,
          // Healthy only once the week's readings are complete
          status: missing > 0 ? ('Delayed' as const) : ('Healthy' as const),
          lastSync: NOW_STAMP.slice(0, 5) + NOW_STAMP.slice(10),
          recordsToday,
          note: missing > 0 ? `${count} readings uploaded · ${missing} still missing` : 'All readings uploaded',
        };
      })
    );
    const stations = Array.from(new Set(rows.map((r) => r.station)));
    logAudit('Uploaded station readings', `${count} readings · ${stations.join(', ')}`);
    showToast(`${count} readings uploaded`);
  };

  const handleUploadForecast = (
    updates: { sector: string; dayIndex: number; rainMm: number; tempMaxC?: number; tempMinC?: number }[]
  ) => {
    const uploader = accounts.find((a) => a.id === currentAccountId)?.fullName || ROLE_LABELS[role];
    setRainForecasts((prev) =>
      prev.map((f) => {
        const mine = updates.filter((u) => u.sector === f.sector);
        if (mine.length === 0) return f;
        const dailyMm = [...f.dailyMm];
        const dailyTempMaxC = [...f.dailyTempMaxC];
        const dailyTempMinC = [...f.dailyTempMinC];
        mine.forEach((u) => {
          dailyMm[u.dayIndex] = u.rainMm;
          if (u.tempMaxC !== undefined) dailyTempMaxC[u.dayIndex] = u.tempMaxC;
          if (u.tempMinC !== undefined) dailyTempMinC[u.dayIndex] = u.tempMinC;
        });
        return { ...f, dailyMm, dailyTempMaxC, dailyTempMinC, source: `Uploaded by ${uploader} ${NOW_STAMP}` };
      })
    );
    const sectors = Array.from(new Set(updates.map((u) => u.sector)));
    logAudit('Uploaded rain forecast', `${updates.length} days · ${sectors.join(', ')}`);
    showToast(`Forecast updated for ${sectors.join(', ')}`);
  };

  const handleResetDemo = () => {
    setWarnings(INITIAL_WARNINGS);
    setWarningDeliveries(INITIAL_WARNING_DELIVERIES);
    setWarningConfirmations([]);
    setWarningReminders([]);
    setAdviceFeedback([]);
    setAdviceShares([]);
    setRiskTypes(INITIAL_RISK_TYPES);
    setSectorRegister(INITIAL_SECTOR_REGISTER);
    setReports(INITIAL_52_REPORTS);
    setThresholdRules(INITIAL_THRESHOLD_RULES);
    setRainForecasts(INITIAL_RAIN_FORECASTS);
    setStationReadings(INITIAL_STATION_READINGS);
    setCropAdvisories(INITIAL_CROP_ADVISORIES);
    setPlanAheadItems(INITIAL_PLAN_AHEAD_ITEMS);
    setCropPlantings(INITIAL_CROP_PLANTINGS);
    setFarmJobs(INITIAL_FARM_JOBS);
    setCalendarReminders(INITIAL_CALENDAR_REMINDERS);
    setPastSeasons(INITIAL_PAST_SEASONS);
    setCoopJoinRequests(INITIAL_COOP_JOIN_REQUESTS);
    setTrainingMaterials(INITIAL_TRAINING_MATERIALS);
    setTrainingShares(INITIAL_TRAINING_SHARES);
    setUserSettings(INITIAL_USER_SETTINGS);
    setAccounts(INITIAL_USER_ACCOUNTS);
    setAccessRequests(INITIAL_ACCESS_REQUESTS);
    setRolePermissions(INITIAL_ROLE_PERMISSIONS);
    setAuditEvents(INITIAL_AUDIT_EVENTS);
    setLoginAttempts(INITIAL_LOGIN_ATTEMPTS);
    setSecuritySettings(INITIAL_SECURITY_SETTINGS);
    setDataSources(INITIAL_DATA_SOURCES);
    setProcessingRuns(INITIAL_PROCESSING_RUNS);
    setProcessingSettings(INITIAL_PROCESSING_SETTINGS);
    setMessageTemplates(INITIAL_MESSAGE_TEMPLATES);
    setVoiceSettings(INITIAL_VOICE_SETTINGS);
    setCurrentAccountId(DEMO_ACCOUNT_ID_BY_ROLE[role]);
    setGeneratedReports(INITIAL_GENERATED_REPORTS);
    setReportSchedules(INITIAL_SCHEDULED_REPORTS);
    setMessages(INITIAL_COOP_MESSAGES);
    setChatMessages(INITIAL_CHAT_MESSAGES);
    setChatJoins(INITIAL_CHAT_JOINS);
    setChatMutes([]);
    setChatSilences([]);
    setRemovedMessages([]);
    setOpenChat(undefined);
    setSavedItemIds(['plan-4']);
    setReadNotificationIds(['feedback-obs-3', 'feedback-obs-5']);
    setCoopMembers(INITIAL_COOP_MEMBERS);
    setCoopGroupRecords(INITIAL_COOP_GROUPS);
    setMeetings(INITIAL_COOP_MEETINGS);
    setEquipmentBookings(INITIAL_EQUIPMENT_BOOKINGS);
    setIsScheduleMeetingOpen(false);
    setIsMessageComposerOpen(false);
    setDrawerContent(null);
    setIsTimeoutModalOpen(false);
    setToastMessage('Demo state reset to initial data');
    setTimeout(() => setToastMessage(null), 3000);
  };

  // If not signed in, show split-screen Sign In View
  // Floating demo control on the sign-in / sign-up screen: picking a role signs in as that demo account
  const demoSwitcherSignedOut = (
    <FloatingDeviceSwitcher
      role={role}
      onRoleChange={handleRoleChange}
      previewMode={previewMode}
      onPreviewModeChange={setPreviewMode}
      hasUnsavedBar={false}
      onResetDemo={handleResetDemo}
      onSimulateTimeout={() => {
        setIsAuthenticated(true);
        setIsTimeoutModalOpen(true);
        setTimeoutCountdown(60);
      }}
    />
  );

  if (!isAuthenticated && landingScreen === 'landing') {
    return (
      <>
        <LandingPage
          onSignIn={() => {
            setLandingSection(null);
            setLandingScreen('sign_in');
          }}
          onCreateAccount={() => {
            setLandingSection(null);
            setLandingScreen('sign_up');
          }}
          initialSection={landingSection}
          onOpenFaq={(focusId) => {
            setLandingSection(null);
            setFaqFocusId(focusId ?? null);
            setLandingScreen('faq');
          }}
        />

      </>
    );
  }

  if (!isAuthenticated && landingScreen === 'faq') {
    return (
      <FaqPage
        focusId={faqFocusId}
        onBackToHome={(section) => {
          setLandingSection(section ?? null);
          setLandingScreen('landing');
        }}
        onSignIn={() => setLandingScreen('sign_in')}
        onCreateAccount={() => setLandingScreen('sign_up')}
      />
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-[#F4F6EF] relative">
        <SignInView
          key={landingScreen}
          initialMode={landingScreen === 'sign_up' ? 'sign_up' : 'sign_in'}
          initialLanguage={signInLanguage ?? 'en'}
          onLanguageChange={setSignInLanguage}
          onBackToHome={() => setLandingScreen('landing')}
          onSignInSuccess={handleSignInSuccess}
          accounts={accounts}
          accessRequests={accessRequests}
          onAddNewAccount={handleAddNewAccount}
          onAddAccessRequest={handleAddAccessRequest}
          onSignInFailed={handleSignInFailed}
          twoStepRoles={securitySettings.twoStepRoles}
          lockAfterFailed={securitySettings.lockAfterFailed}
          onAcceptInvite={handleAcceptInvite}
          onResetPassword={handleChangePassword}
        />


        {/* Floating demo control: only on the sign-in / sign-up screen (not on the landing page) */}
        {demoSwitcherSignedOut}

        {toastMessage && (
          <div className="fixed top-6 right-6 z-50 bg-[#1F4A34] text-white text-[13px] font-medium px-4 py-2.5 rounded-full shadow-lg flex items-center gap-2 animate-in fade-in">
            <Check className="w-4 h-4 text-[#E4ECDB]" strokeWidth={2} />
            <span>{toastMessage}</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F4F6EF] text-[#17271D] flex relative">
      {/* Sidebar - Desktop Layout Shell (220px) */}
      {previewMode === 'desktop' && (
        <Sidebar
          currentView={currentView}
          onSelectView={handleSelectView}
          onOpenReportModal={handleOpenReportModal}
          role={role}
          reportsToReviewCount={reportsToReviewCount}
          coopMembersUnderWarning={coopSummary.membersUnderWarning}
          coopTotalMembers={coopSummary.totalMembers}
          pendingAccessRequests={accessRequests.filter((r) => r.status === 'pending').length}
          openSignInAlerts={openSignInAlerts.length}
          unreadChats={unreadChats}
          lateDataSources={dataSources.filter((d) => d.status !== 'Healthy').length}
        />
      )}

      {/* Main Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Topbar */}
        <Topbar
          onOpenAlertsList={() => {
            if (role === 'admin') {
              setCurrentView('users');
            } else if (role === 'researcher') {
              setCurrentView('forecast');
            } else if (role === 'officer') {
              setCurrentView('warnings');
            } else {
              handleSelectAlert(farmerActiveAlerts[0] || farmerWarnings[0] || warnings[0]);
            }
          }}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          onOpenSettings={() => setCurrentView('settings')}
          language={language}
          onLanguageChange={handleChangeLanguage}
          onSignOut={handleSignOut}
          onSelectAlert={handleSelectAlert}
          onSelectAdvisory={handleSelectAdvisory}
          onNavigateView={(view) => {
            setCurrentView(view);
            if (previewMode !== 'desktop') {
              setPreviewMode('desktop');
            }
          }}
          role={role}
          bellCount={unreadCount}
          notifications={currentRoleNotifications}
          onNotificationClick={handleNotificationClick}
          warnings={role === 'farmer' ? farmerWarnings : warnings}
          account={accounts.find((a) => a.id === currentAccountId)}
          advisories={role === 'farmer' ? farmerAdvisories : cropAdvisories}
          atRiskSectors={affectedSectors.map((a) => a.sector)}
        />

        {/* View Switcher: Mobile Frames vs Desktop Layout */}
        {previewMode === 'mobile_m1' || previewMode === 'mobile_m2' ? (
          <main className="flex-1 p-4 md:p-8 flex items-center justify-center pb-32">
            <MobileFrame
              weatherSummary={farmerWeatherSummary}
              forecastSeries={farmerForecast}
              forecastSource={farmerForecastSource}
              rainForecasts={rainForecasts}
              thresholdRules={thresholdRules}
              advisories={farmerAdvisoriesByUrgency}
              warnings={warnings}
              cropRisk={farmerCropRisk}
              planItems={farmerPlanItems}
              cropPhases={farmerCropPhases}
              calendarItems={farmerCalendarItems}
              dangers={farmerDangers}
              reminders={farmerReminderIds}
              remindersNote={reminderNote(userSettings)}
              onToggleReminder={reminderChannel(userSettings) === 'off' ? undefined : handleToggleReminder}
              riskLevel={farmerClimateRisk}
              firstName={userSettings.fullName.split(' ')[0]}
              initials={userSettings.fullName.split(/[\s-]+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('')}
              sector={farmerSector}
              cell={userSettings.cell}
              alerts={farmerWarnings}
              initialSubView={previewMode === 'mobile_m1' ? 'm1' : 'm2'}
              onSubmitObservation={(r) => handleSubmitObservation(r, { silent: true })}
              notifications={currentRoleNotifications}
              onNotificationClick={handleNotificationClick}
              actions={farmerActions}
              chat={chatProps}
              unreadChats={unreadChats}
            />
          </main>
        ) : (
          <main className="flex-1 p-4 md:p-6 lg:p-8 max-w-[1240px] w-full mx-auto space-y-6 pb-32">
            {/* View routing */}
            {currentView === 'dashboard' && role === 'admin' && (
              <AdminDashboardView
                dataSources={dataSources}
                lastRun={processingRuns[processingRuns.length - 1]}
                accounts={accounts}
                accessRequests={accessRequests}
                auditEvents={auditEvents}
                onApprove={handleApproveRequest}
                onReject={handleRejectRequest}
                onNavigateView={handleSelectView}
                signInAlerts={openSignInAlerts}
                onOpenSignIns={() => {
                  setSecurityTab('logins');
                  setCurrentView('security');
                }}
                onOpenPeople={() => {
                  setUsersTab('users');
                  setCurrentView('users');
                }}
                onSuspendAccount={(id) => handleSetAccountStatus(id, 'suspended')}
                onSignInChecked={handleSignInChecked}
                activeWarnings={officerActiveWarnings}
                rolePermissions={rolePermissions}
                twoStepRoles={securitySettings.twoStepRoles}
                onInviteUser={handleInviteUser}
                currentAccount={accounts.find((a) => a.id === currentAccountId)}
              />
            )}

            {currentView === 'users' && (
              <AdminUsersView
                key={usersTab}
                initialTab={usersTab}
                accounts={accounts}
                accessRequests={accessRequests}
                rolePermissions={rolePermissions}
                currentAccountId={currentAccountId}
                onApprove={handleApproveRequest}
                onReject={handleRejectRequest}
                onSetStatus={handleSetAccountStatus}
                onChangeRole={handleChangeAccountRole}
                onUpdateScope={handleUpdateAccountScope}
                onSavePermissions={handleSavePermissions}
                onImportAccounts={handleImportAccounts}
                twoStepRoles={securitySettings.twoStepRoles}
                sectorRegister={sectorRegister}
                onSaveSectorRegister={handleSaveSectorRegister}
                onInviteUser={handleInviteUser}
                onResendInvite={handleResendInvite}
                adminName={accounts.find((a) => a.id === currentAccountId)?.fullName || 'The administrator'}
              />
            )}

            {currentView === 'security' && (
              <AdminSecurityView
                initialTab={securityTab}
                currentAccountId={currentAccountId}
                onSuspendAccount={(id) => handleSetAccountStatus(id, 'suspended')}
                onSignInChecked={handleSignInChecked}
                auditEvents={auditEvents}
                loginAttempts={loginAttempts}
                accounts={accounts}
                securitySettings={securitySettings}
                onSaveSettings={handleSaveSecuritySettings}
                onExport={(what) => logAudit('Exported data', what)}
              />
            )}

            {currentView === 'data_sources' && (
              <AdminDataSourcesView
                dataSources={dataSources}
                permissions={rolePermissions[role]}
                onCheckAll={handleCheckSources}
                officers={accounts.filter((a) => a.role === 'officer' && a.status === 'active')}
                onAddSource={handleAddSource}
                lastRun={processingRuns[processingRuns.length - 1]}
                sectorsForecast={rainForecasts.length}
                onOpenProcessing={() => setCurrentView('processing')}
              />
            )}

            {currentView === 'weather_data' && (
              <OfficerWeatherDataView
                permissions={rolePermissions[role]}
                dataSources={dataSources}
                stationReadings={stationReadings}
                rainForecasts={rainForecasts}
                thresholdRules={thresholdRules}
                onUploadReadings={handleUploadReadings}
                onUploadForecast={handleUploadForecast}
              />
            )}

            {currentView === 'processing' && (
              <AdminProcessingView
                runs={processingRuns}
                settings={processingSettings}
                sectorsForecast={rainForecasts.length}
                onRun={handleProcessingRun}
                onSaveSettings={handleSaveProcessingSettings}
              />
            )}

            {currentView === 'notifications' && (
              <AdminNotificationsView
                key={openRemoved}
                openRemoved={openRemoved > 0}
                removedMessages={removedMessages}
                warnings={warnings}
                messages={messages}
                meetings={meetings}
                members={coopMembers}
                groupRecords={coopGroupRecords}
                userSettings={userSettings}
                templates={messageTemplates}
                voiceSettings={voiceSettings}
                onSaveTemplate={handleSaveTemplate}
                onSaveVoiceSettings={handleSaveVoiceSettings}
                onOpenComposer={rolePermissions[role].includes('message_members') ? () => openComposer({ audience: 'All sectors' }) : undefined}
                farmJobReminders={farmJobReminders}
                warningReminders={warningReminders}
                questions={smsQuestions}
                officers={accounts.filter((a) => a.role === 'officer' && a.status === 'active')}
              />
            )}

            {currentView === 'dashboard' && role === 'researcher' && (
              <ResearcherDashboardView
                warnings={warnings}
                reports={reports}
                rainForecasts={rainForecasts}
                permissions={rolePermissions[role]}
                onNavigateView={setCurrentView}
                onExport={(what) => logAudit('Exported data', what)}
              />
            )}

            {currentView === 'model_performance' && <ResearcherModelView warnings={warnings} reports={reports} />}

            {currentView === 'field_data' && (
              <ResearcherFieldDataView
                reports={reports}
                permissions={rolePermissions[role]}
                onExport={(rows) => logAudit('Exported data', `Anonymised field data CSV · ${rows} reports`)}
              />
            )}

            {currentView === 'dashboard' && role !== 'admin' && role !== 'researcher' &&
              (role === 'officer' ? (
                <OfficerDashboardView
                  forecastRisk={sectorForecastRisk}
                  activeWarnings={officerActiveWarnings}
                  reports={reports}
                  sectorRegister={sectorRegister}
                  firstName={(accounts.find((a) => a.id === currentAccountId)?.fullName || 'Claudine Mukamana').split(' ')[0]}
                  onNavigateView={setCurrentView}
                  reminders={warningReminders}
                  onRemind={handleRemind}
                />
              ) : role === 'cooperative' ? (
                <CooperativeDashboardView
                  groups={coopGroups}
                  warnings={warnings}
                  onNavigateView={setCurrentView}
                  groupRisk={Object.fromEntries(
                    coopGroups.map((g) => [g.id, computeSectorClimateRisk(g.sector, warnings, sectorForecastRisk)])
                  )}
                  groupRecords={coopGroupRecords}
                  members={coopMembers}
                  joinRequests={coopJoinRequests}
                  onAcceptJoin={handleAcceptJoinRequest}
                  onDeclineJoin={handleDeclineJoinRequest}
                  onMarkToldInPerson={handleMarkToldInPerson}
                  nextMeeting={sortMeetings(meetings).find((m) => parseDMY(m.date, m.time).getTime() > NOW_DATE.getTime())}
                />
              ) : (
                <div className="space-y-6">
                  {/* A farmer who signed up with Google etc. has no farm yet: ask for it first */}
                  {!userSettings.sector && (
                    <section
                      aria-labelledby="add-farm-title"
                      className="bg-white rounded-[20px] border border-[rgba(31,74,52,0.14)] shadow-[0_4px_24px_rgba(31,74,52,0.06)] p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4"
                    >
                      <div className="flex-1">
                        <h2 id="add-farm-title" className="text-[19px] font-semibold text-[#17271D] leading-tight">
                          Add your farm to get your own warnings
                        </h2>
                        <p className="mt-1 text-[15px] text-[#5B665E] leading-relaxed">
                          Tell us your sector, cell and crops. Until then you see {farmerSector} and every crop, as an example.
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => setCurrentView('settings')}
                        className="h-12 px-6 rounded-full bg-[#1F4A34] text-white text-[15px] font-semibold hover:bg-[#2C6343] cursor-pointer shrink-0"
                      >
                        Add my farm
                      </button>
                    </section>
                  )}

                  {/* The home screen: the hero summary first */}
                  <HeroBanner
                    riskLevel={farmerClimateRisk}
                    firstName={userSettings.fullName.split(' ')[0]}
                    sector={farmerSector}
                    headline={farmerWeatherSummary}
                    todoSentence={homeTodoSentence(farmerTopAdvisories.length)}
                    listenText={[
                      `${farmerWeatherSummary}`,
                      homeTodoSentence(farmerTopAdvisories.length),
                      ...farmerTopAdvisories.map((a) => `${a.oneLineAdvice ?? ''} ${a.title}`.trim()),
                    ].join(' ')}
                  />

                  {/* One action list: active alerts with something to do, in plain words */}
                  <CropAdvisoriesSection
                    advisories={farmerAdvisoriesByUrgency}
                    warnings={warnings}
                    onSelectAdvisory={handleSelectAdvisory}
                    onViewAll={() => setCurrentView('recommendations')}
                  />

                  {/* Weather forecast: 3 days, with 10 days behind a tap */}
                  <WeatherForecastCard
                    days={farmerForecast}
                    reading={farmerReading}
                    sector={farmerSector}
                    rules={thresholdRules}
                    forecastSource={farmerForecastSource}
                  />

                  {/* The map and the full calendar are behind these two small cards */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
                    <FarmerAreaLink
                      sector={farmerSector}
                      riskLevel={farmerClimateRisk}
                      onOpen={() => setCurrentView('area')}
                    />
                    <SeasonalCalendarCard
                      variant="compact"
                      cropPhases={farmerCropPhases}
                      onViewFullCalendar={() => setCurrentView('calendar')}
                    />
                  </div>
                </div>
              ))}

            {currentView === 'area' && (
              <FarmerAreaView
                sector={farmerSector}
                riskLevel={farmerClimateRisk}
                warnings={warnings}
                forecastRisk={sectorForecastRisk}
                rainForecasts={rainForecasts}
                stationReadings={stationReadings}
                onBack={() => setCurrentView('dashboard')}
              />
            )}

            {currentView === 'forecast' && role === 'farmer' && (
              <FarmerRiskForecastView
                sector={farmerSector}
                rainForecasts={rainForecasts}
                thresholdRules={thresholdRules}
                cropRisk={farmerCropRisk}
                advisories={farmerAdvisories}
                onSelectAdvisory={handleSelectAdvisory}
              />
            )}

            {currentView === 'forecast' && role !== 'farmer' && (
              <RiskForecastView
                role={role}
                onSelectAdvisory={handleSelectAdvisory}
                hideUserSectorChip
                onOpenWarning={() => setCurrentView('warnings')}
                activeWarnings={officerActiveWarnings}
                forecastRisk={sectorForecastRisk}
                rainForecasts={rainForecasts}
                thresholdRules={thresholdRules}
                cropRisk={districtCropRisk}
                advisories={cropAdvisories}
              />
            )}

            {currentView === 'warnings' &&
              (role === 'officer' ? (
                <OfficerWarningsView
                  activeWarnings={officerActiveWarnings}
                  warningHistory={officerWarningHistory}
                  thresholdRules={thresholdRules}
                  cropAdvisories={cropAdvisories}
                  onSaveAdvice={handleSaveAdvice}
                  onRemoveAdvice={handleRemoveAdvice}
                  planAheadItems={planAheadItems}
                  onSavePlanItem={handleSavePlanItem}
                  onRemovePlanItem={handleRemovePlanItem}
                  authorName={reportNameOf(accounts.find((a) => a.id === currentAccountId)?.fullName || 'Claudine Mukamana')}
                  rainForecasts={rainForecasts}
                  riskTypes={riskTypes}
                  onAddRiskType={handleAddRiskType}
                  sectorRegister={sectorRegister}
                  reminders={warningReminders}
                  onRemind={handleRemind}
                  onExport={rolePermissions[role].includes('export_data') ? handleExportWarnings : undefined}
                  adviceFeedback={adviceFeedback}
                  onIssueWarning={handleIssueWarning}
                  onEndWarning={handleEndWarning}
                  onUpdateWarning={handleUpdateWarning}
                  onSaveRules={handleSaveRules}
                  onShowToast={(msg) => {
                    setToastMessage(msg);
                    setTimeout(() => setToastMessage(null), 3000);
                  }}
                />
              ) : (
                <EarlyWarningsView
                  alerts={farmerWarnings}
                  onSelectAlert={handleSelectAlert}
                  farmerSector={farmerSector}
                />
              ))}

            {currentView === 'members' && (
              <CooperativeMembersView
                members={coopMembers}
                groupRecords={coopGroupRecords}
                groups={coopGroups}
                accounts={accounts}
                onAddMember={handleAddCoopMember}
                onChangeRole={handleChangeCoopRole}
                onRemoveMember={handleRemoveCoopMember}
                onCreateGroup={handleCreateCoopGroup}
              />
            )}

            {currentView === 'messages' && (role === 'officer' || role === 'farmer' || role === 'cooperative') && (
              <ChatView key={`${currentAccountId}-${openChat?.click ?? ''}`} {...chatProps} initialChatId={openChat?.id} />
            )}

            {currentView === 'meetings' && (
              <CooperativeMeetingsView
                meetings={meetings}
                bookings={equipmentBookings}
                members={coopMembers}
                groupRecords={coopGroupRecords}
                onScheduleMeeting={() => setIsScheduleMeetingOpen(true)}
                onCancelMeeting={handleCancelMeeting}
              />
            )}

            {currentView === 'training' && role === 'officer' && (
              <OfficerTrainingView
                materials={trainingMaterials}
                shares={trainingShares}
                groupRecords={coopGroupRecords}
                authorName={reportNameOf(accounts.find((a) => a.id === currentAccountId)?.fullName || 'Claudine Mukamana')}
                onSave={handleSaveLesson}
                onRemove={handleRemoveLesson}
                onShare={handleShareLesson}
              />
            )}

            {currentView === 'training' && role !== 'officer' && (
              <CooperativeTrainingView
                bookings={equipmentBookings}
                members={coopMembers}
                groupRecords={coopGroupRecords}
                onBook={handleBookEquipment}
                onCancelBooking={handleCancelBooking}
                materials={trainingMaterials}
                shares={trainingShares}
              />
            )}

            {currentView === 'calendar' && (
              <CropCalendarView
                cropPhases={farmerCropPhases}
                onSavePlanting={handleSavePlanting}
                calendarItems={farmerCalendarItems}
                dangers={farmerDangers}
                reminders={farmerReminderIds}
                settings={userSettings}
                onToggleReminder={handleToggleReminder}
                onSaveJob={handleSaveFarmJob}
                onRemoveJob={handleRemoveFarmJob}
                pastSeasons={pastSeasons.filter((p) => p.accountId === currentAccountId)}
                onSavePastSeason={handleSavePastSeason}
                onOpenAlerts={() => setCurrentView('warnings')}
                onOpenSettings={() => setCurrentView('settings')}
              />
            )}

            {currentView === 'recommendations' && (
              <RecommendationsView
                advisories={farmerAdvisoriesByUrgency}
                warnings={warnings}
                planItems={farmerPlanItems}
                lessons={farmerLessons.map((l) => l.material)}
                key={openLessonId}
                initialLessonId={openLessonId}
                settings={userSettings}
                onOpenSettingsNotifications={() => setCurrentView('settings')}
                onSelectAdvisory={handleSelectAdvisory}
                savedItemIds={savedItemIds}
                onToggleSaveItem={handleToggleSaveItem}
              />
            )}

            {currentView === 'settings' && (
              role === 'farmer' ? (
                <FarmerSettingsView
                  key={currentAccountId}
                  settings={userSettings}
                  onSaveSettings={handleSaveSettings}
                  onUnsavedStateChange={setHasUnsavedSettings}
                />
              ) : (
                signedInAccount && (
                  <SettingsView
                    key={currentAccountId}
                    account={signedInAccount}
                    accounts={accounts}
                    loginAttempts={loginAttempts}
                    securitySettings={securitySettings}
                    onSaveProfile={handleSaveOwnProfile}
                    onChangePassword={(password) => {
                      handleChangePassword(currentAccountId, password);
                      showToast('Password changed');
                    }}
                    onOpenSafetyRules={
                      role === 'admin'
                        ? () => {
                            setSecurityTab('settings');
                            setCurrentView('security');
                          }
                        : undefined
                    }
                  />
                )
              )
            )}

            {currentView === 'observations' &&
              (role === 'officer' ? (
                <OfficerObservationsView
                  key={reviewReportId}
                  initialReportId={reviewReportId}
                  reports={reports}
                  onOpenReport={(r) => logAudit('Opened farmer report', `${r.farmer} · ${r.title}`)}
                  onVerifyReport={handleOfficerVerifyReport}
                  onAskMoreInfo={handleOfficerAskMoreInfo}
                  onRejectReport={handleOfficerRejectReport}
                  activeWarnings={officerActiveWarnings}
                  onShowToast={(msg) => {
                    setToastMessage(msg);
                    setTimeout(() => setToastMessage(null), 3000);
                  }}
                />
              ) : (
                <ObservationsView
                  reports={reports}
                  onOpenReportModal={handleOpenReportModal}
                  onSelectObservation={handleSelectObservation}
                  onRetrySend={handleRetrySendObservation}
                  farmerReportName={reportNameOf(userSettings.fullName)}
                  sector={farmerSector}
                />
              ))}

            {currentView === 'reports' && (
              <OfficerReportsView
                store={{ warnings, reports, sectorRegister, forecastRisk: sectorForecastRisk, rainForecasts }}
                authorName={reportNameOf(accounts.find((a) => a.id === currentAccountId)?.fullName || 'Claudine Mukamana')}
                reportTypes={
                  role === 'researcher' ? ['Model validation', 'Field data summary', 'Seasonal forecast'] : undefined
                }
                reportsList={generatedReports}
                onReportsListChange={setGeneratedReports}
                schedules={reportSchedules}
                onSchedulesChange={setReportSchedules}
                canDownload={rolePermissions[role].includes('export_data')}
                showChannels={role !== 'admin'}
                onLog={logAudit}
                onShowToast={showToast}
              />
            )}
          </main>
        )}
      </div>

      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-[#1F4A34] text-white text-[13px] font-medium px-4 py-2.5 rounded-full shadow-lg flex items-center gap-2 animate-in fade-in">
          <Check className="w-4 h-4 text-[#E4ECDB]" strokeWidth={2} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Floating Device Switcher with Segmented Role Switcher [Farmer] [Cooperative] [Officer], [Reset demo], and [Simulate timeout] */}
      <FloatingDeviceSwitcher
        role={role}
        onRoleChange={handleRoleChange}
        previewMode={previewMode}
        onPreviewModeChange={setPreviewMode}
        hasUnsavedBar={hasUnsavedSettings && currentView === 'settings'}
        onResetDemo={handleResetDemo}
        onSimulateTimeout={handleSimulateTimeout}
      />

      {/* Slide-over Drawer for Alerts, Crop Advisories, Observations, Coop Groups, and Messages */}
      <DetailDrawer
        content={drawerContent}
        onClose={handleCloseDrawer}
        savedItemIds={savedItemIds}
        onToggleSave={handleToggleSaveItem}
        farmer={role === 'farmer' ? farmerActions : undefined}
        onAddPhoto={handleAddReportPhoto}
        onRetrySendObservation={handleRetrySendObservation}
        farmerSector={farmerSector}
      />

      {/* Message Composer Modal for Officer Sector Broadcasts */}
      <MessageComposerModal
        isOpen={isMessageComposerOpen}
        onClose={() => setIsMessageComposerOpen(false)}
        onSendMessage={(newMsg) => {
          recordNews(newMsg);
          const split = newMsg.channelSplit;
          setToastMessage(
            `Sent to ${newMsg.recipientCount.toLocaleString('en-US')} farmers (SMS ${split.sms.toLocaleString('en-US')} · Voice ${split.voice.toLocaleString('en-US')} · In-app ${split.inApp.toLocaleString('en-US')})`
          );
          setTimeout(() => setToastMessage(null), 4000);
        }}
        audiences={broadcastAudiences}
        prefillAudience={messageComposerPrefill.audience}
        prefillEn={messageComposerPrefill.en}
        prefillRw={messageComposerPrefill.rw}
        senderName={broadcastSender.name}
        senderRole={role}
        senderTitle={broadcastSender.title}
      />

      {/* Schedule meeting (cooperative leader) — shared to members' crop calendars and bells */}
      <ScheduleMeetingModal
        isOpen={isScheduleMeetingOpen}
        onClose={() => setIsScheduleMeetingOpen(false)}
        groupRecords={coopGroupRecords}
        members={coopMembers}
        onSchedule={handleScheduleMeeting}
      />

      {/* Report Observation Modal */}
      <ReportObservationModal
        defaultSector={farmerSector}
        defaultCell={userSettings.cell}
        isOpen={isReportModalOpen}
        onClose={() => setIsReportModalOpen(false)}
        onSubmitSuccess={(r) => handleSubmitObservation(r, { silent: true })}
      />

      {/* Inactivity Timeout Modal (Officer 15 min, Farmer 60 min, or Simulated) */}
      {isTimeoutModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in">
          <div className="bg-[#FBFCF8] rounded-[20px] max-w-[420px] w-full p-6 sm:p-7 border border-[rgba(31,74,52,0.15)] shadow-2xl space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#E4ECDB] flex items-center justify-center text-[#1F4A34] flex-shrink-0">
                <Clock className="w-5 h-5 text-[#1F4A34]" strokeWidth={2} />
              </div>
              <div>
                <h3 className="text-[17px] font-bold text-[#17271D] leading-tight">
                  You'll be signed out in {timeoutCountdown} seconds
                </h3>
                <p className="text-[12px] text-[#5B665E] mt-0.5">
                  Due to inactivity, your secure session will expire soon.
                </p>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#F4F6EF] border border-[rgba(31,74,52,0.08)] flex items-center justify-between text-[12px]">
              <span className="text-[#5B665E]">Current account</span>
              <span className="font-semibold text-[#17271D]">
                {role === 'officer'
                  ? 'Claudine Mukamana · Agricultural Officer'
                  : role === 'admin' || role === 'researcher'
                  ? `${accountName(currentAccountId)} · ${ROLE_LABELS[role]}`
                  : role === 'cooperative'
                  ? 'Aline Uwimana · Cooperative Leader'
                  : 'Jean-Baptiste Ndayisaba · Farmer'}
              </span>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={handleSignOut}
                className="px-4 py-2 rounded-full border border-[rgba(31,74,52,0.20)] text-[#5B665E] hover:text-[#17271D] hover:bg-[#F4F6EF] text-[12.5px] font-medium transition-colors cursor-pointer"
              >
                Sign out
              </button>
              <button
                type="button"
                onClick={handleStaySignedIn}
                className="px-5 py-2 rounded-full bg-[#1F4A34] text-white hover:bg-[#2C6343] text-[12.5px] font-semibold transition-all shadow-xs cursor-pointer active:scale-98"
              >
                Stay signed in
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
