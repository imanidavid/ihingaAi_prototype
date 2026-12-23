import React, { useEffect, useState } from 'react';
import {
  ChevronDown,
  AlertTriangle,
  Clock,
  MapPin,
  ShieldAlert,
  Send,
  Download,
  Plus,
  RotateCcw,
  Check,
  X,
  ChevronRight,
  Sliders,
  History as HistoryIcon,
  MessageSquare,
  PhoneCall,
  Smartphone,
  Eye,
  Edit2,
  Calendar,
  Users,
  CheckCircle2,
  XCircle,
  CalendarClock,
} from 'lucide-react';
import {
  OfficerActiveWarning,
  WarningHistoryItem,
  ThresholdRuleItem,
  RiskLevel,
  CropAdvisory,
  SectorRainForecast,
  RiskTypeItem,
  RiskTypeGroup,
  SectorRegisterEntry,
  ChannelDelivery,
  PlanAheadItem,
} from '../types';
import {
  RISK_LEVEL_WEIGHT,
  RISK_LEVEL_COLORS,
  computeSectorForecastRisk,
  FORECAST_RISK_DAYS,
  NOW,
  LOW_RESPONSE_PCT,
  RISK_TYPE_GROUP_LABELS,
  registeredFarmers,
  NOW_STAMP,
  stampHoursFromNow,
  formatTimeframe,
  isRangeValid,
  computeSectorDayGrid,
  ruleImpact,
  formatDayShort,
  alertsHeroImg,
  RISK_LEVEL_MEANING,
} from '../data/musanzeData';
import { PageHelp, useDialog } from './a11y';
import { OFFICER_HELP } from './officer/officerHelp';
import { CropAdviceModal } from './officer/CropAdviceModal';
import { PlanAheadTab } from './officer/PlanAheadTab';
import { DateTimeRangePicker } from './DateTimeRangePicker';

interface OfficerWarningsViewProps {
  activeWarnings: OfficerActiveWarning[];
  warningHistory: WarningHistoryItem[];
  thresholdRules: ThresholdRuleItem[];
  /** Delivery records are created by the store from the sector register and these channels. */
  onIssueWarning: (newWarning: OfficerActiveWarning, channels: ChannelDelivery['channel'][]) => void;
  onEndWarning: (warningId: string) => void;
  onUpdateWarning: (warning: OfficerActiveWarning) => void;
  onSaveRules: (updatedRules: ThresholdRuleItem[]) => void;
  onShowToast: (message: string) => void;
  /** Crop advice written by officers, each linked to a warning. */
  cropAdvisories: CropAdvisory[];
  onSaveAdvice: (advice: CropAdvisory) => void;
  onRemoveAdvice: (adviceId: string) => void;
  /** Season tasks for farmers (Plan ahead tab). */
  planAheadItems: PlanAheadItem[];
  onSavePlanItem: (item: PlanAheadItem) => void;
  onRemovePlanItem: (itemId: string) => void;
  authorName: string;
  /** Forecast series, so the thresholds tab can preview which sectors each setting puts at risk. */
  rainForecasts: SectorRainForecast[];
  /** Risk types the officer can issue (built in + added by officers). */
  riskTypes: RiskTypeItem[];
  onAddRiskType: (type: RiskTypeItem) => void;
  /** Registered farmers per sector (administrator's sector register). */
  sectorRegister: SectorRegisterEntry[];
}

const PREFILL_MESSAGES: Record<string, string> = {
  // Plain words farmers can act on (W3C COGA: clear language); the officer edits them in the form
  'Excess rain': 'Heavy rain is coming. Clear water channels. Do not spray until it is dry.',
  'Dry spell': 'Dry days are coming. Cover the soil around plants. Wait to plant open fields.',
  Temperature: 'Hot days are coming. Shade young plants. Check the soil every day.',
  'Pest / disease': 'Potato blight can spread in this damp weather. Check the lower leaves for dark spots.',
};

/** A numbered step header inside the issue form. */
const FormStep: React.FC<{ n: number; title: string; hint: string }> = ({ n, title, hint }) => (
  <div className="flex items-start gap-3 pt-2">
    <span className="w-7 h-7 rounded-full bg-[#1F4A34] text-white text-[13px] font-semibold flex items-center justify-center flex-shrink-0">{n}</span>
    <div>
      <h3 className="text-[15px] font-semibold text-[#17271D] leading-tight">{title}</h3>
      <p className="text-[12.5px] text-[#5B665E]">{hint}</p>
    </div>
  </div>
);

export const OfficerWarningsView: React.FC<OfficerWarningsViewProps> = ({
  activeWarnings,
  warningHistory,
  thresholdRules,
  onIssueWarning,
  onEndWarning,
  onUpdateWarning,
  onSaveRules,
  onShowToast,
  cropAdvisories,
  onSaveAdvice,
  onRemoveAdvice,
  planAheadItems,
  onSavePlanItem,
  onRemovePlanItem,
  authorName,
  rainForecasts,
  riskTypes,
  onAddRiskType,
  sectorRegister,
}) => {
  const sectorNames = sectorRegister.map((r) => r.sector);
  const [adviceFor, setAdviceFor] = useState<OfficerActiveWarning | null>(null);
  const [openDelivery, setOpenDelivery] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'active' | 'history' | 'thresholds' | 'plan'>('active');

  // Edit warning: timeframe picker values (seeded warnings have text only until the officer changes it)
  const [editRange, setEditRange] = useState<{ start: string; end: string } | null>(null);
  // Modals & Drawers state
  const [isIssueModalOpen, setIsIssueModalOpen] = useState(false);
  const [editingWarning, setEditingWarning] = useState<OfficerActiveWarning | null>(null);
  const [warningToEnd, setWarningToEnd] = useState<OfficerActiveWarning | null>(null);
  const [selectedHistoryItem, setSelectedHistoryItem] = useState<WarningHistoryItem | null>(null);

  // Issue Warning Modal State
  const [riskType, setRiskType] = useState<string>('Excess rain');
  const [level, setLevel] = useState<RiskLevel>('Watch');
  const [selectedSectors, setSelectedSectors] = useState<string[]>(['Kinigi']);
  const [warningTitle, setWarningTitle] = useState<string>('Excess rain — Kinigi');
  // Add risk type (inline in the issue form)
  const [isAddingType, setIsAddingType] = useState(false);
  const [newTypeName, setNewTypeName] = useState('');
  const [newTypeGroup, setNewTypeGroup] = useState<RiskTypeGroup>('weather');
  const newTypeNameTrimmed = newTypeName.trim();
  const newTypeError =
    newTypeNameTrimmed.length === 0
      ? null
      : riskTypes.some((t) => t.name.toLowerCase() === newTypeNameTrimmed.toLowerCase())
      ? `${newTypeNameTrimmed} is already a risk type.`
      : newTypeNameTrimmed.length > 30
      ? 'Use 30 characters or fewer.'
      : null;
  const selectedRiskType = riskTypes.find((t) => t.name === riskType);
  // Timeframe is picked as start/end values (default: next 48 h from NOW); the text is built from them
  const [startsAt, setStartsAt] = useState<string>(NOW_STAMP);
  const [endsAt, setEndsAt] = useState<string>(stampHoursFromNow(48));
  const timeframeValid = isRangeValid(startsAt, endsAt);

  // Opening a new Issue form starts again at "next 48 h"; opening Edit loads the warning's picked values
  useEffect(() => {
    if (isIssueModalOpen) {
      setStartsAt(NOW_STAMP);
      setEndsAt(stampHoursFromNow(48));
    }
  }, [isIssueModalOpen]);
  useEffect(() => {
    setEditRange(
      editingWarning?.startsAt && editingWarning?.endsAt
        ? { start: editingWarning.startsAt, end: editingWarning.endsAt }
        : null
    );
  }, [editingWarning?.id]);
  const [messageEn, setMessageEn] = useState<string>(PREFILL_MESSAGES['Excess rain']);
  const [messageRw, setMessageRw] = useState<string>('');
  // Plain language, max 10 words, no technical terms
  const [action1, setAction1] = useState<string>('Clear drainage channels before Tuesday.');
  const [action2, setAction2] = useState<string>('Strengthen bean stakes today.');
  const [action3, setAction3] = useState<string>('Wait to add fertilizer until the soil drains.');
  const [channels, setChannels] = useState<{ sms: boolean; voice: boolean; inApp: boolean }>({
    sms: true,
    voice: true,
    inApp: true,
  });

  // Duplicate warning detection: a selected sector already has an active warning of the same risk type
  const duplicateWarning = activeWarnings.find(
    (w) => w.status === 'Active' && w.riskType === riskType && selectedSectors.some((sec) => w.sectors.includes(sec))
  );

  const duplicateSector = duplicateWarning
    ? selectedSectors.find((sec) => duplicateWarning.sectors.includes(sec))
    : null;

  // Threshold Rules Local State
  const [rulesState, setRulesState] = useState<ThresholdRuleItem[]>(thresholdRules);

  // Sync rulesState when props change
  React.useEffect(() => {
    setRulesState(thresholdRules);
  }, [thresholdRules]);

  // Farmers reached = registered farmers in the chosen sectors (sector register)
  const farmersReachedCount = selectedSectors.reduce((acc, secName) => acc + registeredFarmers(sectorRegister, secName), 0);

  const handleRiskTypeChange = (newType: string) => {
    setRiskType(newType);
    setMessageEn(PREFILL_MESSAGES[newType] || '');
    setWarningTitle(`${newType} — ${selectedSectors[0] || 'Musanze'}`);
    if (newType === 'Excess rain') {
      setLevel('Watch');
      setAction1('Clear drainage channels before Tuesday.');
      setAction2('Strengthen bean stakes today.');
      setAction3('Wait to add fertilizer until the soil drains.');
    } else if (newType === 'Pest / disease') {
      setLevel('High');
      setAction1('Inspect lower leaves for dark spots.');
      setAction2('Spray fungicide on a dry afternoon.');
      setAction3('Clean spray equipment before and after use.');
    } else if (newType === 'Dry spell') {
      setLevel('Watch');
      setAction1('Mulch soil around plants to retain moisture.');
      setAction2('Water seedbeds during early evening.');
      setAction3('Hold off planting unshaded plots.');
    } else if (newType === 'Temperature') {
      setLevel('Watch');
      setAction1('Provide shade to young vegetable seedlings.');
      setAction2('Check soil moisture levels daily.');
      setAction3('Harvest ripe crops before peak heat.');
    } else {
      // A risk type added by an officer: the officer writes the message and actions
      setLevel('Watch');
      setAction1('');
      setAction2('');
      setAction3('');
    }
  };

  const handleSaveRiskType = () => {
    if (!newTypeNameTrimmed || newTypeError) return;
    const type: RiskTypeItem = {
      id: `rt-custom-${Date.now()}`,
      name: newTypeNameTrimmed,
      group: newTypeGroup,
      isCustom: true,
      createdBy: authorName,
    };
    onAddRiskType(type);
    handleRiskTypeChange(type.name);
    setIsAddingType(false);
    setNewTypeName('');
    setNewTypeGroup('weather');
    onShowToast(
      type.group === 'weather'
        ? `${type.name} added. Its warnings raise sector climate risk.`
        : `${type.name} added. Its warnings do not change climate risk.`
    );
  };

  const handleToggleSector = (secName: string) => {
    setSelectedSectors((prev) => {
      const next = prev.includes(secName) ? prev.filter((s) => s !== secName) : [...prev, secName];
      if (next.length > 0 && warningTitle.startsWith(riskType)) {
        setWarningTitle(`${riskType} — ${next[0]}`);
      }
      return next;
    });
  };

  const handleSelectAllSectors = () => {
    if (selectedSectors.length === sectorNames.length) {
      setSelectedSectors([]);
    } else {
      setSelectedSectors([...sectorNames]);
    }
  };

  const handleSendWarning = (e: React.FormEvent) => {
    e.preventDefault();
    if (selectedSectors.length === 0) {
      onShowToast('Please select at least one sector');
      return;
    }
    if (duplicateWarning) {
      onShowToast(`${duplicateSector} already has an active ${riskType} warning`);
      return;
    }
    if (!timeframeValid) {
      onShowToast('The warning must end after it starts');
      return;
    }

    const title = warningTitle.trim() || `${riskType} — ${selectedSectors[0]}`;
    const actions = [action1, action2, action3].filter((a) => a.trim().length > 0);
    const chosenChannels: ChannelDelivery['channel'][] = [
      ...(channels.sms ? (['SMS'] as const) : []),
      ...(channels.voice ? (['Voice'] as const) : []),
      ...(channels.inApp ? (['In-app'] as const) : []),
    ];
    const issuedStamp = `${NOW.dateFormatted.slice(0, 5)} ${NOW.timeFormatted}`;

    // Delivery (sent, delivered, acknowledged per sector) is stored by the app from the sector register
    const newWarning: OfficerActiveWarning = {
      id: `alert-${Date.now()}`,
      title,
      severity: level,
      riskType,
      riskGroup: selectedRiskType ? selectedRiskType.group : 'weather',
      affectedArea: selectedSectors.length === sectorNames.length ? 'All sectors' : selectedSectors.join(', '),
      sectors: [...selectedSectors],
      timeframe: formatTimeframe(startsAt, endsAt),
      startsAt,
      endsAt,
      sourceRule: `Issued by ${authorName} · ${issuedStamp}`,
      recommendedActions: actions,
      issuedAt: issuedStamp,
      status: 'Active',
      messageEn,
      messageRw,
    };

    onIssueWarning(newWarning, chosenChannels);
    setIsIssueModalOpen(false);
    onShowToast(`Warning issued to ${farmersReachedCount.toLocaleString()} farmers`);
  };

  // Why Send is off, said next to the button (W3C COGA: tell users how to fix a problem)
  const sendBlockers: string[] = [
    ...(!warningTitle.trim() ? ['Write a title in step 1.'] : []),
    ...(selectedSectors.length === 0 ? ['Pick at least one sector in step 2.'] : []),
    ...(!timeframeValid ? ['Make the end time later than the start in step 2.'] : []),
    ...(!messageEn.trim() && !messageRw.trim() ? ['Write the message in step 3.'] : []),
    ...(!channels.sms && !channels.voice && !channels.inApp ? ['Pick at least one way to send in step 4.'] : []),
  ];
  // Closing the form after changing it asks first, so work is not lost by mistake
  const [issueTouched, setIssueTouched] = useState(false);
  const [confirmCloseIssue, setConfirmCloseIssue] = useState(false);
  useEffect(() => {
    if (isIssueModalOpen) {
      setIssueTouched(false);
      setConfirmCloseIssue(false);
    }
  }, [isIssueModalOpen]);
  const requestCloseIssue = () => {
    if (issueTouched && !confirmCloseIssue) {
      setConfirmCloseIssue(true);
      return;
    }
    setIsIssueModalOpen(false);
  };
  const issueDialogRef = useDialog<HTMLDivElement>(
    isIssueModalOpen,
    confirmCloseIssue ? () => setConfirmCloseIssue(false) : requestCloseIssue
  );
  const editDialogRef = useDialog<HTMLDivElement>(!!editingWarning, () => setEditingWarning(null));
  const endDialogRef = useDialog<HTMLDivElement>(!!warningToEnd, () => setWarningToEnd(null));
  const historyDialogRef = useDialog<HTMLDivElement>(!!selectedHistoryItem, () => setSelectedHistoryItem(null));

  const handleConfirmEndWarning = () => {
    if (!warningToEnd) return;
    onEndWarning(warningToEnd.id);
    onShowToast(`Warning "${warningToEnd.title}" ended and moved to History`);
    setWarningToEnd(null);
  };

  /** Numeric thresholds must rise with the level (Watch < High < Critical). */
  const ruleError = (rule: ThresholdRuleItem): string | null => {
    const numeric = rule.thresholdsList
      .filter((t) => typeof t.value === 'number')
      .sort((a, b) => RISK_LEVEL_WEIGHT[a.level] - RISK_LEVEL_WEIGHT[b.level]);
    for (let i = 1; i < numeric.length; i++) {
      if ((numeric[i].value as number) <= (numeric[i - 1].value as number)) {
        return `${numeric[i].level} must be more than ${numeric[i - 1].level} (${numeric[i - 1].value} ${numeric[i - 1].unit || ''}).`;
      }
    }
    if (numeric.some((t) => (t.value as number) <= 0)) return 'Each number must be more than 0.';
    return null;
  };
  const rulesInvalid = rulesState.some((r) => ruleError(r) !== null);

  const handleSaveThresholdRules = () => {
    if (rulesInvalid) return;
    onSaveRules(rulesState);
    onShowToast('Rules saved. Sector forecast risk is updated now.');
  };

  const getLevelChip = (lvl: RiskLevel) => {
    switch (lvl) {
      case 'High':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#D9772F]/20 text-[#B85718] border border-[#D9772F]/30">
            <span className="w-1.5 h-1.5 rounded-full bg-[#D9772F]" />
            <span>High</span>
          </span>
        );
      case 'Critical':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#C93B3B]/15 text-[#C93B3B] border border-[#C93B3B]/30">
            <span className="w-1.5 h-1.5 rounded-full bg-[#C93B3B]" />
            <span>Critical</span>
          </span>
        );
      case 'Watch':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#D9A032]/20 text-[#9E6905] border border-[#D9A032]/30">
            <span className="w-1.5 h-1.5 rounded-full bg-[#D9A032]" />
            <span>Watch</span>
          </span>
        );
      case 'Low':
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#3E8E55]/15 text-[#2E6B40] border border-[#3E8E55]/25">
            <span className="w-1.5 h-1.5 rounded-full bg-[#3E8E55]" />
            <span>Low</span>
          </span>
        );
    }
  };

  // Totals across the active warnings, and the sectors the forecast puts at Watch with no weather warning
  const totalSent = activeWarnings.reduce((n, w) => n + (w.totalSent ?? 0), 0);
  const totalConfirmed = activeWarnings.reduce((n, w) => n + (w.totalAcknowledged ?? 0), 0);
  const totalPct = totalSent > 0 ? Math.round((totalConfirmed / totalSent) * 100) : 0;
  const dayGrid = computeSectorDayGrid(rainForecasts, thresholdRules, activeWarnings);
  const unwarned = dayGrid.filter((r) => r.peak !== 'Low' && !r.warned);
  const forecastLevelBySector: Record<string, RiskLevel> = Object.fromEntries(dayGrid.map((r) => [r.sector, r.peak]));

  return (
    <div className="space-y-6 pb-16">
      {/* Hero: the answer first — what is out, how many saw it, and what the forecast says still needs a warning */}
      <div className="relative w-full rounded-[16px] overflow-hidden shadow-[0_2px_12px_rgba(31,74,52,0.08)] bg-[#1F4A34]">
        <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
          <img src={alertsHeroImg} alt="Farm valley under clouds" className="w-full h-full object-cover object-center" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#1F4A34]/95 via-[#1F4A34]/75 to-[#1F4A34]/10" />
          <div className="absolute inset-0 bg-[#1F4A34]/20 mix-blend-multiply" />
        </div>
        <div className="relative z-10 p-6 md:p-8 text-white">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-[12px] font-medium mb-3">
            <ShieldAlert className="w-3.5 h-3.5 text-[#E4ECDB]" strokeWidth={2} />
            <span>Warnings · Musanze</span>
          </div>
          <h1 className="text-[26px] md:text-[28px] font-normal leading-tight tracking-tight max-w-3xl">
            {activeWarnings.length === 0
              ? 'No active warnings.'
              : `${activeWarnings.length} active ${activeWarnings.length === 1 ? 'warning' : 'warnings'}. ${totalConfirmed.toLocaleString()} of ${totalSent.toLocaleString()} farmers confirmed (${totalPct}%).`}
          </h1>
          <p className="mt-2 text-[15px] text-white/90 max-w-3xl">
            {unwarned.length > 0
              ? `${unwarned.map((r) => `${r.sector} (${r.firstAlertDate ? formatDayShort(r.firstAlertDate) : ''})`).join(', ')} ${unwarned.length === 1 ? 'reaches' : 'reach'} Watch in the forecast with no weather warning yet.`
              : 'Every sector the forecast puts at Watch or above is already warned.'}{' '}
            Issue warnings, follow who has seen them, and set the rules that raise them.
          </p>
          <PageHelp help={OFFICER_HELP.warnings} tone="dark" />
          <div className="mt-5 flex flex-wrap gap-2.5">
            <button
              onClick={() => {
                if (unwarned.length > 0) {
                  setSelectedSectors(unwarned.map((r) => r.sector));
                  setWarningTitle(`${riskType} — ${unwarned.map((r) => r.sector).join(', ')}`);
                }
                setIsIssueModalOpen(true);
              }}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#17271D] text-[13px] font-semibold hover:bg-[#F4F6EF] transition-all shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#1F4A34]" strokeWidth={2} />
              {unwarned.length > 0 ? `Issue warning for ${unwarned.map((r) => r.sector).join(', ')}` : 'Issue warning'}
            </button>
            <button
              onClick={() => onShowToast('Warning report exported (PDF & CSV)')}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-white border border-white/40 text-[13px] font-semibold hover:bg-white/10 transition-all cursor-pointer"
            >
              <Download className="w-4 h-4 text-[#E4ECDB]" strokeWidth={1.75} />
              Export report
            </button>
          </div>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* SEGMENTED CONTROL: [Active (X)] [History] [Thresholds & rules] */}
      {/* ========================================================================= */}
      <div className="space-y-2">
      <div role="tablist" aria-label="Warnings pages" className="flex flex-wrap items-center bg-[#FBFCF8] p-1 rounded-full border border-[rgba(31,74,52,0.12)] w-fit shadow-xs">
        <button
          role="tab"
          aria-selected={activeTab === 'active'}
          onClick={() => setActiveTab('active')}
          className={`px-4 py-1.5 text-[13px] font-medium rounded-full transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'active'
              ? 'bg-[#1F4A34] text-white shadow-xs font-semibold'
              : 'text-[#5B665E] hover:text-[#17271D]'
          }`}
        >
          <ShieldAlert className="w-3.5 h-3.5" strokeWidth={1.75} />
          <span>Active ({activeWarnings.length})</span>
        </button>

        <button
          role="tab"
          aria-selected={activeTab === 'history'}
          onClick={() => setActiveTab('history')}
          className={`px-4 py-1.5 text-[13px] font-medium rounded-full transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'history'
              ? 'bg-[#1F4A34] text-white shadow-xs font-semibold'
              : 'text-[#5B665E] hover:text-[#17271D]'
          }`}
        >
          <HistoryIcon className="w-3.5 h-3.5" strokeWidth={1.75} />
          <span>History</span>
        </button>

        <button
          role="tab"
          aria-selected={activeTab === 'thresholds'}
          onClick={() => setActiveTab('thresholds')}
          className={`px-4 py-1.5 text-[13px] font-medium rounded-full transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'thresholds'
              ? 'bg-[#1F4A34] text-white shadow-xs font-semibold'
              : 'text-[#5B665E] hover:text-[#17271D]'
          }`}
        >
          <Sliders className="w-3.5 h-3.5" strokeWidth={1.75} />
          <span>Rules</span>
        </button>

        <button
          role="tab"
          aria-selected={activeTab === 'plan'}
          onClick={() => setActiveTab('plan')}
          className={`px-4 py-1.5 text-[13px] font-medium rounded-full transition-all cursor-pointer flex items-center gap-1.5 ${
            activeTab === 'plan'
              ? 'bg-[#1F4A34] text-white shadow-xs font-semibold'
              : 'text-[#5B665E] hover:text-[#17271D]'
          }`}
        >
          <CalendarClock className="w-3.5 h-3.5" strokeWidth={1.75} />
          <span>Plan ahead ({planAheadItems.length})</span>
        </button>
      </div>
      {/* One line on what the open tab is for */}
      <p className="text-[13px] text-[#5B665E] pl-1">
        {activeTab === 'active'
          ? 'Warnings farmers are getting now. Open one to see who has seen it, add crop advice or end it.'
          : activeTab === 'history'
          ? 'Ended warnings, and whether what they warned about really happened.'
          : activeTab === 'thresholds'
          ? 'The numbers that make IHINGA AI suggest a warning. Changes show their effect before you save.'
          : 'Season tasks for farmers, grouped by when they are due.'}
      </p>
      </div>

      {/* ========================================================================= */}
      {/* TAB: ACTIVE WARNINGS */}
      {/* ========================================================================= */}
      {activeTab === 'active' && (
        <div className="space-y-6">
          {activeWarnings.length === 0 ? (
            <div className="bg-[#FBFCF8] rounded-[16px] p-8 text-center border border-[rgba(31,74,52,0.10)] text-[#5B665E]">
              <ShieldAlert className="w-10 h-10 text-[#3E8E55] mx-auto mb-2 opacity-60" />
              <h3 className="text-[16px] font-semibold text-[#17271D]">No active warnings</h3>
              <p className="text-[13px] mt-1">
                Farmers in Musanze have no warning right now. Issue one from the top of this page.
              </p>
            </div>
          ) : (
            activeWarnings.map((warning) => {
              const pct = warning.acknowledgedPct ?? 0;
              const linked = cropAdvisories.filter((a) => a.linkedWarningId === warning.id);
              const lowSectors = (warning.sectorBreakdown || []).filter(
                (sec) => (warning.totalAcknowledged ?? 0) > 0 && sec.percentage < LOW_RESPONSE_PCT
              );
              const open = openDelivery === warning.id;
              return (
              <div
                key={warning.id}
                className="bg-[#FBFCF8] rounded-[16px] p-6 border border-[rgba(31,74,52,0.10)] border-l-[6px] shadow-[0_2px_12px_rgba(31,74,52,0.05)] space-y-5"
                style={{ borderLeftColor: RISK_LEVEL_COLORS[warning.severity] }}
              >
                {/* What, where, when — and how many confirmed */}
                <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2.5">
                      {getLevelChip(warning.severity)}
                      <h2 className="text-[19px] font-semibold text-[#17271D]">{warning.title}</h2>
                    </div>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-[#17271D]">
                      <span className="flex items-center gap-1.5">
                        <MapPin className="w-4 h-4 text-[#1F4A34]" />
                        {warning.affectedArea}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-[#1F4A34]" />
                        {warning.timeframe}
                      </span>
                    </div>
                    <p className="text-[12px] text-[#5B665E]">{warning.sourceRule}</p>
                  </div>
                  <div className="md:text-right flex-shrink-0">
                    <span className="block text-[28px] font-semibold text-[#17271D] leading-none tabular-nums">{pct}%</span>
                    <span className="block text-[12.5px] text-[#5B665E] mt-1 tabular-nums">
                      {(warning.totalAcknowledged ?? 0).toLocaleString()} of {(warning.totalSent ?? 0).toLocaleString()} confirmed
                    </span>
                    <div className="mt-2 w-44 md:ml-auto h-2 rounded-full bg-[rgba(31,74,52,0.12)] overflow-hidden">
                      <div className="h-full rounded-full bg-[#3E8E55]" style={{ width: `${pct}%` }} />
                    </div>
                    {lowSectors.length > 0 && (
                      <span className="mt-1.5 inline-flex items-center gap-1 text-[12px] font-semibold text-[#17271D]">
                        <AlertTriangle className="w-3.5 h-3.5 text-[#5B665E]" strokeWidth={1.5} />
                        Low in {lowSectors.map((x) => `${x.sector} (${x.percentage}%)`).join(', ')}
                      </span>
                    )}
                  </div>
                </div>

                {/* What farmers get: the steps and the crop advice, side by side */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
                  <div className="space-y-2">
                    <h3 className="text-[14px] font-semibold text-[#17271D]">Steps sent to farmers</h3>
                    {warning.recommendedActions.length === 0 ? (
                      <p className="text-[13px] text-[#5B665E]">No steps were added to this warning.</p>
                    ) : (
                      <ol className="space-y-1.5">
                        {warning.recommendedActions.map((action, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-[13.5px] text-[#17271D]">
                            <span className="w-5 h-5 rounded-full bg-[#1F4A34] text-white text-[11px] font-semibold flex items-center justify-center flex-shrink-0 mt-0.5">
                              {idx + 1}
                            </span>
                            <span>{action}</span>
                          </li>
                        ))}
                      </ol>
                    )}
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-[14px] font-semibold text-[#17271D]">Crop advice ({linked.length})</h3>
                      <button
                        type="button"
                        onClick={() => setAdviceFor(warning)}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white text-[#1F4A34] border border-[#1F4A34]/40 hover:bg-[#E4ECDB] text-[12.5px] font-semibold transition-colors cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" strokeWidth={2} />
                        Add
                      </button>
                    </div>
                    {linked.length === 0 ? (
                      <p className="text-[13px] text-[#5B665E]">No crop advice yet. Farmers only see the warning.</p>
                    ) : (
                      <div className="space-y-1.5">
                        {linked.map((a) => (
                          <div key={a.id} className="px-3 py-2 rounded-xl bg-[#F4F6EF]/70 border border-[rgba(31,74,52,0.06)] flex items-start justify-between gap-2">
                            <span className="min-w-0">
                              <span className="block text-[13.5px] font-semibold text-[#17271D]">{a.title}</span>
                              <span className="block text-[12px] text-[#5B665E]">
                                {a.crop} · {a.sectors.join(', ')}
                              </span>
                            </span>
                            <button
                              type="button"
                              onClick={() => onRemoveAdvice(a.id)}
                              aria-label={`Remove advice ${a.title}`}
                              title="Remove advice"
                              className="p-1 rounded-full text-[#5B665E] hover:text-[#17271D] hover:bg-[#E4ECDB] cursor-pointer flex-shrink-0"
                            >
                              <X className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Delivery detail on tap: by channel and by sector */}
                {open && (
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-1">
                    <div className="lg:col-span-5 space-y-2">
                      <h3 className="text-[13px] font-semibold text-[#17271D]">By channel</h3>
                      <div className="border border-[rgba(31,74,52,0.08)] rounded-xl overflow-hidden bg-white">
                        <table className="w-full text-left border-collapse text-[12.5px]">
                          <thead>
                            <tr className="bg-[#F4F6EF]/80 text-[#5B665E] border-b border-[rgba(31,74,52,0.08)]">
                              <th className="py-2 px-3 font-semibold">Channel</th>
                              <th className="py-2 px-2 font-semibold">Sent</th>
                              <th className="py-2 px-2 font-semibold">Delivered</th>
                              <th className="py-2 px-3 font-semibold text-right">Failed</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[rgba(31,74,52,0.06)] tabular-nums">
                            {(warning.channels || []).map((ch) => (
                              <tr key={ch.channel} className="text-[#17271D]">
                                <td className="py-2 px-3 font-medium flex items-center gap-1.5">
                                  {ch.channel === 'SMS' && <MessageSquare className="w-3.5 h-3.5 text-[#1F4A34]" />}
                                  {ch.channel === 'Voice' && <PhoneCall className="w-3.5 h-3.5 text-[#1F4A34]" />}
                                  {ch.channel === 'In-app' && <Smartphone className="w-3.5 h-3.5 text-[#1F4A34]" />}
                                  <span>{ch.channel}</span>
                                </td>
                                <td className="py-2 px-2">{ch.sent.toLocaleString()}</td>
                                <td className="py-2 px-2 font-semibold">{ch.delivered.toLocaleString()}</td>
                                <td className="py-2 px-3 text-right">{ch.failed}</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                    <div className="lg:col-span-7 space-y-2">
                      <h3 className="text-[13px] font-semibold text-[#17271D]">By sector</h3>
                      <div className="space-y-2.5 bg-[#F4F6EF]/50 p-3.5 rounded-xl border border-[rgba(31,74,52,0.06)]">
                        {(warning.sectorBreakdown || []).map((sec) => (
                          <div key={sec.sector} className="flex items-center gap-3 text-[12.5px]">
                            <span className="w-20 font-semibold text-[#17271D]">{sec.sector}</span>
                            <div className="flex-1 h-2 rounded-full bg-[rgba(31,74,52,0.10)] overflow-hidden">
                              <div className="h-full rounded-full bg-[#3E8E55]" style={{ width: `${sec.percentage}%` }} />
                            </div>
                            <span className="w-28 text-right tabular-nums text-[#5B665E]">
                              {sec.acknowledgedCount}/{sec.totalCount} ({sec.percentage}%)
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                )}

                {/* Actions: one row */}
                <div className="flex flex-wrap items-center gap-2 pt-4 border-t border-[rgba(31,74,52,0.08)]">
                  {(warning.unacknowledgedCount ?? 0) > 0 && (
                    <button
                      onClick={() =>
                        onShowToast(`Reminder queued for ${(warning.unacknowledgedCount || 0).toLocaleString()} farmers who have not confirmed`)
                      }
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#1F4A34] text-white text-[13px] font-semibold hover:bg-[#2C6343] transition-all shadow-xs cursor-pointer"
                    >
                      <Send className="w-4 h-4" strokeWidth={1.75} />
                      Remind {(warning.unacknowledgedCount ?? 0).toLocaleString()} who have not confirmed
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setOpenDelivery(open ? null : warning.id)}
                    aria-expanded={open}
                    className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full text-[#1F4A34] text-[13px] font-semibold hover:bg-[#E4ECDB] cursor-pointer"
                  >
                    <ChevronDown className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} />
                    {open ? 'Hide delivery details' : 'Delivery details'}
                  </button>
                  <span className="flex-1" />
                  <button
                    onClick={() => setEditingWarning(warning)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-white text-[#17271D] border border-[rgba(31,74,52,0.20)] text-[13px] font-medium hover:bg-[#F4F6EF] cursor-pointer"
                  >
                    <Edit2 className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    onClick={() => setWarningToEnd(warning)}
                    className="px-3.5 py-2 rounded-full bg-white text-[#17271D] border border-[rgba(31,74,52,0.20)] text-[13px] font-medium hover:bg-[#F4F6EF] cursor-pointer"
                  >
                    End warning
                  </button>
                </div>
              </div>
              );
            })
          )}
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB: HISTORY */}
      {/* ========================================================================= */}
      {activeTab === 'history' && (() => {
        const all = [...activeWarnings, ...warningHistory];
        // Warnings issued in this demo have no replies yet, so they don't count towards the average
        const measured = all.filter((w) => (w.totalAcknowledged ?? 0) > 0);
        const avg = measured.length ? Math.round(measured.reduce((sum, w) => sum + (w.acknowledgedPct ?? 0), 0) / measured.length) : 0;
        const confirmed = all.filter((w) => w.confirmedByReports).length;
        const tiles = [
          { big: `${all.length}`, label: 'warnings this season', sub: `${activeWarnings.length} still active, ${warningHistory.length} ended` },
          { big: `${avg}%`, label: 'of farmers confirmed', sub: 'average across warnings with replies' },
          { big: `${confirmed} of ${all.length}`, label: 'came true', sub: 'confirmed by farmers\u2019 field reports' },
        ];
        return (
          <div className="space-y-5">
            <div>
              <h2 className="text-[19px] font-semibold text-[#17271D]">Did our warnings work?</h2>
              <p className="text-[13.5px] text-[#5B665E]">Past warnings this season: who saw them, and whether the weather really came. Click one for the full record.</p>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {tiles.map((t) => (
                <div key={t.label} className="bg-[#FBFCF8] rounded-[16px] p-5 border border-[rgba(31,74,52,0.10)] shadow-[0_2px_12px_rgba(31,74,52,0.05)]">
                  <span className="block text-[28px] font-semibold text-[#17271D] leading-none tabular-nums">{t.big}</span>
                  <span className="block text-[14px] font-semibold text-[#17271D] mt-1.5">{t.label}</span>
                  <span className="block text-[12.5px] text-[#5B665E]">{t.sub}</span>
                </div>
              ))}
            </div>

            <div className="space-y-3">
              {warningHistory.length === 0 && (
                <div className="p-5 rounded-[16px] bg-[#FBFCF8] border border-[rgba(31,74,52,0.10)] text-[14px] text-[#5B665E]">No warning has ended yet this season.</div>
              )}
              {warningHistory.map((item) => {
                const lvl = (item.level || item.severity) as RiskLevel;
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedHistoryItem(item)}
                    className="w-full text-left bg-[#FBFCF8] rounded-[16px] p-4 md:p-5 border border-[rgba(31,74,52,0.10)] border-l-[6px] shadow-[0_2px_12px_rgba(31,74,52,0.05)] hover:shadow-[0_4px_18px_rgba(31,74,52,0.10)] transition-all cursor-pointer group grid grid-cols-1 md:grid-cols-12 gap-3 md:items-center"
                    style={{ borderLeftColor: RISK_LEVEL_COLORS[lvl] }}
                  >
                    <span className="md:col-span-5 min-w-0">
                      <span className="flex items-center gap-2">
                        {getLevelChip(lvl)}
                        <span className="text-[15.5px] font-semibold text-[#17271D] group-hover:text-[#1F4A34] truncate">{item.title}</span>
                      </span>
                      <span className="mt-1 flex flex-wrap items-center gap-x-3 text-[12.5px] text-[#5B665E]">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#1F4A34]" />
                          {item.area}
                        </span>
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Clock className="w-3.5 h-3.5 text-[#1F4A34]" />
                          {item.issuedDate} → {item.endedDate}
                        </span>
                      </span>
                    </span>
                    <span className="md:col-span-4">
                      <span className="flex items-center justify-between text-[12.5px] tabular-nums">
                        <span className="text-[#5B665E]">{(item.farmersReached || 0).toLocaleString()} farmers reached</span>
                        <span className="font-semibold text-[#17271D]">{item.acknowledgedPct}% confirmed</span>
                      </span>
                      <span className="mt-1.5 block h-2 rounded-full bg-[rgba(31,74,52,0.12)] overflow-hidden">
                        <span className="block h-full rounded-full bg-[#3E8E55]" style={{ width: `${item.acknowledgedPct ?? 0}%` }} />
                      </span>
                    </span>
                    <span className="md:col-span-3 flex items-center md:justify-end gap-2">
                      {item.confirmedByReports ? (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12.5px] font-semibold bg-[#E4ECDB] text-[#1F4A34]">
                          <Check className="w-4 h-4" strokeWidth={2} />
                          Came true
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[12.5px] font-semibold bg-[#F4F6EF] text-[#5B665E] border border-[rgba(31,74,52,0.12)]">
                          <X className="w-4 h-4" />
                          Not confirmed
                        </span>
                      )}
                      <ChevronRight className="w-4 h-4 text-[#5B665E] group-hover:translate-x-0.5 transition-transform" />
                    </span>
                  </button>
                );
              })}
            </div>
          </div>
        );
      })()}

      {/* ========================================================================= */}
      {/* TAB: THRESHOLDS & RULES */}
      {/* ========================================================================= */}
      {activeTab === 'plan' && (
        <PlanAheadTab items={planAheadItems} authorName={authorName} onSave={onSavePlanItem} onRemove={onRemovePlanItem} />
      )}

      {activeTab === 'thresholds' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 className="text-[19px] font-semibold text-[#17271D]">When should IHINGA AI suggest a warning?</h2>
              <p className="text-[13.5px] text-[#5B665E] max-w-3xl">
                Each rule turns the forecast into a level. Change a number and the “Right now” line shows which sectors it would flag. Nothing is sent to farmers until you issue a warning.
              </p>
            </div>
          <div className="flex items-center gap-3 flex-shrink-0">
            {JSON.stringify(rulesState) !== JSON.stringify(thresholdRules) && (
              <span className="px-3 py-1.5 rounded-full bg-[#FBFCF8] border border-[rgba(31,74,52,0.15)] text-[13px] font-medium text-[#17271D] shadow-xs">
                You have changes that are not saved
              </span>
            )}
            <button
              onClick={handleSaveThresholdRules}
              disabled={rulesInvalid}
              className="px-6 py-2.5 rounded-full bg-[#1F4A34] text-white text-[13px] font-medium hover:bg-[#2C6343] transition-all shadow-xs cursor-pointer active:scale-98 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              Save rules
            </button>
          </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {rulesState.map((rule, idx) => (
              <div
                key={rule.id}
                className="bg-[#FBFCF8] rounded-[16px] p-5 border border-[rgba(31,74,52,0.10)] shadow-[0_2px_12px_rgba(31,74,52,0.05)] flex flex-col justify-between space-y-4"
              >
                <div>
                  {/* Top line: Name + On/Off toggle */}
                  <div className="flex items-center justify-between pb-3 border-b border-[rgba(31,74,52,0.06)]">
                    <h3 className="text-[15.5px] font-semibold text-[#17271D]">{rule.name}</h3>
                    <label className="relative inline-flex items-center cursor-pointer">
                      <input
                        type="checkbox"
                        checked={rule.isEnabled}
                        onChange={() => {
                          const updated = [...rulesState];
                          updated[idx] = { ...rule, isEnabled: !rule.isEnabled };
                          setRulesState(updated);
                        }}
                        className="sr-only peer"
                      />
                      <div className="w-11 h-6 bg-[#E4ECDB] peer-focus:outline-hidden rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-[rgba(31,74,52,0.2)] after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#1F4A34]" />
                    </label>
                  </div>

                  <p className="text-[13.5px] text-[#17271D] mt-2 leading-relaxed">
                    {rule.description}
                  </p>

                  {/* Threshold trigger chips & editable inputs */}
                  <div className="mt-3.5 space-y-2">
                    <span className="text-[12px] font-semibold text-[#5B665E] block">
                      Levels
                    </span>
                    <div className="space-y-2">
                      {rule.thresholdsList.map((th, thIdx) => (
                        <div
                          key={thIdx}
                          className="flex items-center justify-between p-2.5 rounded-xl bg-[#F4F6EF]/70 border border-[rgba(31,74,52,0.06)] text-[12.5px]"
                        >
                          {typeof th.value === 'number' ? (
                            <span className="flex items-center gap-2 font-medium text-[#17271D]">
                              <input
                                type="text"
                                inputMode="numeric"
                                aria-label={`${rule.name}: ${th.level} from`}
                                value={String(th.value)}
                                onChange={(e) => {
                                  const n = Number(e.target.value.replace(/[^0-9]/g, '') || 0);
                                  const updated = [...rulesState];
                                  updated[idx] = {
                                    ...rule,
                                    thresholdsList: rule.thresholdsList.map((t, j) =>
                                      j === thIdx ? { ...t, value: n, label: `${n} ${t.unit || ''} → ${t.level}`.replace('  ', ' ') } : t
                                    ),
                                  };
                                  setRulesState(updated);
                                }}
                                className="w-16 h-8 px-3 rounded-full bg-white border border-[rgba(31,74,52,0.18)] text-[12.5px] text-[#17271D] tabular-nums focus:outline-none focus:border-[#1F4A34]"
                              />
                              <span>{th.unit} or more → {th.level}</span>
                            </span>
                          ) : (
                            <span className="font-medium text-[#17271D]">{th.label}</span>
                          )}
                          {getLevelChip(th.level)}
                        </div>
                      ))}
                    </div>
                    {ruleError(rule) && <p className="text-[12px] text-[#17271D] font-medium">{ruleError(rule)}</p>}
                    {/* Right now: which sectors this rule flags with the numbers on screen */}
                    {(() => {
                      const hits = rule.isEnabled ? ruleImpact(rule.id, rulesState, rainForecasts) : [];
                      return (
                        <div className="mt-1 p-3 rounded-xl bg-[#E4ECDB]/50 border border-[rgba(31,74,52,0.10)]">
                          <span className="block text-[12px] font-semibold text-[#1F4A34]">Right now, next {FORECAST_RISK_DAYS} days</span>
                          {!rule.isEnabled ? (
                            <span className="block text-[13px] text-[#5B665E]">This rule is off. It flags nothing.</span>
                          ) : hits.length === 0 ? (
                            <span className="block text-[13px] text-[#17271D]">No sector is flagged with these numbers.</span>
                          ) : (
                            <span className="mt-1 flex flex-wrap gap-1.5">
                              {hits.map((h) => (
                                <span key={h.sector} className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white border border-[rgba(31,74,52,0.12)] text-[12.5px] font-medium text-[#17271D]">
                                  <span className="w-2 h-2 rounded-full" style={{ backgroundColor: RISK_LEVEL_COLORS[h.level] }} />
                                  {h.sector} · {h.level}
                                </span>
                              ))}
                            </span>
                          )}
                        </div>
                      );
                    })()}
                  </div>
                </div>

                {/* Footer: Last triggered */}
                <div className="pt-3 border-t border-[rgba(31,74,52,0.06)] flex items-center justify-between text-[12px]">
                  <span className="text-[#5B665E]">Last raised a warning:</span>
                  <span className="font-medium text-[#17271D]">{rule.lastTriggered}</span>
                </div>
              </div>
            ))}
          </div>

        </div>
      )}

      {/* ========================================================================= */}
      {/* ISSUE WARNING MODAL */}
      {/* ========================================================================= */}
      {isIssueModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in">
          <div
            ref={issueDialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="issue-warning-title"
            className="bg-[#FBFCF8] rounded-[20px] max-w-2xl w-full shadow-2xl border border-[rgba(31,74,52,0.15)] max-h-[90vh] overflow-y-auto"
          >
            {/* Header: what this form does */}
            <div className="sticky top-0 z-10 bg-[#FBFCF8] px-6 md:px-8 pt-6 pb-3 flex items-center justify-between border-b border-[rgba(31,74,52,0.08)]">
              <div>
                <h2 id="issue-warning-title" className="text-[20px] font-semibold text-[#17271D]">Issue early warning</h2>
                <p className="text-[13px] text-[#5B665E]">
                  Tell farmers in the chosen sectors what is coming and what to do. Four short steps.
                </p>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={requestCloseIssue}
                className="w-8 h-8 rounded-full bg-[#F4F6EF] flex items-center justify-center text-[#5B665E] hover:text-[#17271D] hover:bg-[#E4ECDB] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={handleSendWarning}
              onChangeCapture={() => setIssueTouched(true)}
              onClickCapture={(e) => {
                if ((e.target as HTMLElement).closest('[data-form-field]')) setIssueTouched(true);
              }}
              className="space-y-4 px-6 md:px-8 pt-4"
            >
              {/* Duplicate check inline notice */}
              {duplicateWarning && duplicateSector && (
                <div className="p-3.5 rounded-xl bg-[#F4F6EF] border border-[rgba(31,74,52,0.20)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-[12.5px] animate-in fade-in">
                  <div className="flex items-center gap-2 text-[#17271D]">
                    <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                    <span>
                      <strong>{duplicateSector}</strong> already has an active {riskType} warning ({duplicateWarning.severity}).
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setIsIssueModalOpen(false);
                      setEditingWarning(duplicateWarning);
                    }}
                    className="px-3 py-1 rounded-full bg-white text-[#1F4A34] border border-[rgba(31,74,52,0.25)] hover:bg-[#E4ECDB] text-[11.5px] font-semibold transition-all flex-shrink-0 cursor-pointer shadow-2xs self-start sm:self-auto"
                  >
                    Update that warning instead
                  </button>
                </div>
              )}

              <FormStep n={1} title="What is coming" hint="Name it, pick the kind of risk and how serious it is." />

              {/* Title field (Required, prefilled from risk type + first sector) */}
              <div>
                <label htmlFor="warning-title" className="block text-[12.5px] font-semibold text-[#17271D] mb-1.5">
                  Title <span className="font-normal text-[#5B665E]">(required)</span>
                </label>
                <input
                  id="warning-title"
                  type="text"
                  required
                  value={warningTitle}
                  onChange={(e) => setWarningTitle(e.target.value)}
                  placeholder="For example: Excess rain — Muhoza"
                  className="w-full px-3 py-2 rounded-xl bg-white border border-[rgba(31,74,52,0.18)] text-[13px] text-[#17271D] focus:outline-hidden focus:ring-1 focus:ring-[#1F4A34]"
                />
              </div>

              {/* Row 1: Risk Type Custom Pill Selector & Severity Level */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <span id="risk-type-label" className="block text-[12.5px] font-semibold text-[#17271D] mb-1.5">
                    Risk type
                  </span>
                  {/* Custom pill selector (no native select): built-in types + types added by officers */}
                  <div data-form-field role="group" aria-labelledby="risk-type-label" className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-[#F4F6EF]/80 border border-[rgba(31,74,52,0.12)]">
                    {riskTypes.map((t) => (
                      <button
                        key={t.id}
                        type="button"
                        onClick={() => handleRiskTypeChange(t.name)}
                        aria-pressed={riskType === t.name}
                        title={`${RISK_TYPE_GROUP_LABELS[t.group]}${t.isCustom ? ' · added by an officer' : ''}`}
                        className={`px-2 py-1.5 rounded-lg text-[12.5px] font-medium transition-all text-center cursor-pointer ${
                          riskType === t.name
                            ? 'bg-[#1F4A34] text-white font-semibold shadow-xs'
                            : 'bg-white text-[#17271D] hover:bg-[#E4ECDB] border border-[rgba(31,74,52,0.08)]'
                        }`}
                      >
                        {t.name}
                      </button>
                    ))}
                    {!isAddingType && (
                      <button
                        type="button"
                        onClick={() => setIsAddingType(true)}
                        className="px-2 py-1.5 rounded-lg text-[12.5px] font-medium text-center cursor-pointer bg-white text-[#1F4A34] border border-dashed border-[#1F4A34]/40 hover:bg-[#E4ECDB] flex items-center justify-center gap-1"
                      >
                        <Plus className="w-3 h-3" strokeWidth={2} />
                        <span>Add risk type</span>
                      </button>
                    )}
                  </div>
                  {selectedRiskType && (
                    <p className="mt-1.5 text-[12.5px] text-[#5B665E]">
                      {RISK_TYPE_GROUP_LABELS[selectedRiskType.group]} ·{' '}
                      {selectedRiskType.group === 'weather'
                        ? 'raises sector climate risk'
                        : 'does not change climate risk'}
                    </p>
                  )}
                  {isAddingType && (
                    <div className="mt-2 p-3 rounded-xl bg-white border border-[rgba(31,74,52,0.15)] space-y-2.5">
                      <div>
                        <label htmlFor="new-risk-type-name" className="block text-[11.5px] font-semibold text-[#5B665E] mb-1">
                          Risk type name
                        </label>
                        <input
                          id="new-risk-type-name"
                          type="text"
                          value={newTypeName}
                          onChange={(e) => setNewTypeName(e.target.value)}
                          placeholder="For example: Hail"
                          className="w-full h-9 px-3 rounded-full bg-white border border-[rgba(31,74,52,0.18)] text-[12.5px] text-[#17271D] focus:outline-hidden focus:border-[#1F4A34]"
                        />
                        {newTypeError && <p className="mt-1 text-[11.5px] text-[#17271D] font-medium">{newTypeError}</p>}
                      </div>
                      <div>
                        <span className="block text-[11.5px] font-semibold text-[#5B665E] mb-1">Group</span>
                        <div className="flex items-center bg-[#F4F6EF] p-1 rounded-full border border-[rgba(31,74,52,0.12)] w-fit">
                          {(['weather', 'pest_disease'] as RiskTypeGroup[]).map((g) => (
                            <button
                              key={g}
                              type="button"
                              onClick={() => setNewTypeGroup(g)}
                              className={`px-3 py-1 rounded-full text-[11.5px] font-medium cursor-pointer ${
                                newTypeGroup === g ? 'bg-[#1F4A34] text-white' : 'text-[#5B665E] hover:text-[#17271D]'
                              }`}
                            >
                              {RISK_TYPE_GROUP_LABELS[g]}
                            </button>
                          ))}
                        </div>
                        <p className="mt-1 text-[11.5px] text-[#5B665E]">
                          {newTypeGroup === 'weather'
                            ? 'Weather warnings raise the climate risk of the sectors they cover.'
                            : 'Pest and disease warnings do not change climate risk.'}
                        </p>
                      </div>
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setIsAddingType(false);
                            setNewTypeName('');
                          }}
                          className="px-3 py-1 rounded-full bg-[#F4F6EF] text-[#5B665E] hover:text-[#17271D] text-[11.5px] font-medium cursor-pointer"
                        >
                          Cancel
                        </button>
                        <button
                          type="button"
                          onClick={handleSaveRiskType}
                          disabled={!newTypeNameTrimmed || !!newTypeError}
                          className="px-3 py-1 rounded-full bg-[#1F4A34] text-white text-[11.5px] font-medium hover:bg-[#2C6343] cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          Add risk type
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <span id="warning-level-label" className="block text-[12.5px] font-semibold text-[#17271D] mb-1.5">
                    Level
                  </span>
                  <div data-form-field role="group" aria-labelledby="warning-level-label" aria-describedby="warning-level-meaning" className="grid grid-cols-4 gap-1.5">
                    {(['Low', 'Watch', 'High', 'Critical'] as RiskLevel[]).map((lvl) => (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setLevel(lvl)}
                        aria-pressed={level === lvl}
                        className={`py-1.5 px-2 rounded-lg text-[12.5px] font-semibold border flex items-center justify-center gap-1 transition-all cursor-pointer ${
                          level === lvl
                            ? 'bg-[#1F4A34] text-white border-[#1F4A34] shadow-xs'
                            : 'bg-white text-[#5B665E] border-[rgba(31,74,52,0.15)] hover:border-[#1F4A34]'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            lvl === 'Critical'
                              ? 'bg-[#C93B3B]'
                              : lvl === 'High'
                              ? 'bg-[#D9772F]'
                              : lvl === 'Watch'
                              ? 'bg-[#D9A032]'
                              : 'bg-[#3E8E55]'
                          }`}
                        />
                        <span>{lvl}</span>
                      </button>
                    ))}
                  </div>
                  {/* What the chosen level means, so the officer does not have to remember it */}
                  <p id="warning-level-meaning" className="mt-1.5 text-[12.5px] text-[#17271D]">
                    <span className="font-semibold">{level}:</span> {RISK_LEVEL_MEANING[level]}
                  </p>
                </div>
              </div>

              <FormStep n={2} title="Where and when" hint="Sectors with a dot reach Watch or above in the 10-day forecast." />

              {/* Sectors Multi-Select */}
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span id="warning-sectors-label" className="text-[12.5px] font-semibold text-[#17271D]">
                    Affected sectors
                  </span>
                  <button
                    type="button"
                    data-form-field
                    onClick={handleSelectAllSectors}
                    className="text-[12.5px] font-medium text-[#1F4A34] hover:underline cursor-pointer"
                  >
                    {selectedSectors.length === sectorNames.length
                      ? 'Deselect all'
                      : `Select all (${sectorNames.length})`}
                  </button>
                </div>

                <div data-form-field role="group" aria-labelledby="warning-sectors-label" className="grid grid-cols-3 sm:grid-cols-5 gap-1.5 p-3 rounded-xl bg-[#F4F6EF]/60 border border-[rgba(31,74,52,0.08)]">
                  {sectorRegister.map((sec) => {
                    const isSelected = selectedSectors.includes(sec.sector);
                    return (
                      <button
                        key={sec.sector}
                        type="button"
                        onClick={() => handleToggleSector(sec.sector)}
                        aria-pressed={isSelected}
                        aria-label={`${sec.sector}, ${sec.farmers} farmers${(forecastLevelBySector[sec.sector] ?? 'Low') !== 'Low' ? `, forecast ${forecastLevelBySector[sec.sector]}` : ''}`}
                        className={`py-1.5 px-2 rounded-lg text-[12px] font-medium transition-all text-center cursor-pointer ${
                          isSelected
                            ? 'bg-[#1F4A34] text-white font-semibold shadow-xs'
                            : 'bg-white text-[#17271D] border border-[rgba(31,74,52,0.10)] hover:bg-[#E4ECDB]'
                        }`}
                      >
                        <span className="inline-flex items-center gap-1">
                          {(forecastLevelBySector[sec.sector] ?? 'Low') !== 'Low' && (
                            <span
                              className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                              title={`Forecast: ${forecastLevelBySector[sec.sector]}`}
                              style={{ backgroundColor: RISK_LEVEL_COLORS[forecastLevelBySector[sec.sector]] }}
                            />
                          )}
                          {sec.sector} ({sec.farmers})
                        </span>
                      </button>
                    );
                  })}
                </div>

                {/* Live farmers count line */}
                <div className="mt-1.5 flex items-center justify-between text-[12.5px]" aria-live="polite">
                  <span className="text-[#1F4A34] font-semibold">
                    Will reach {farmersReachedCount.toLocaleString()} farmers
                  </span>
                  <span className="text-[#5B665E]">
                    {selectedSectors.length} of {sectorNames.length} sectors selected
                  </span>
                </div>
              </div>

              {/* Starts / Ends picked, timeframe text built from them */}
              <div data-form-field>
                <DateTimeRangePicker
                  start={startsAt}
                  end={endsAt}
                  minDate={NOW_STAMP.slice(0, 10)}
                  onChange={(st, en) => {
                    setStartsAt(st);
                    setEndsAt(en);
                  }}
                />
              </div>

              <FormStep n={3} title="What farmers read" hint="One short message in each language (160 characters) and up to 3 steps." />

              {/* Messages: English & Kinyarwanda */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="warning-message-en" className="text-[12.5px] font-semibold text-[#17271D]">
                      Message in English
                    </label>
                    <span
                      className={`text-[12px] tabular-nums ${
                        messageEn.length > 160 ? 'text-[#17271D] font-bold underline' : 'text-[#5B665E]'
                      }`}
                    >
                      {messageEn.length} of 160{messageEn.length > 160 ? ` · goes as ${Math.ceil(messageEn.length / 160)} SMS` : ''}
                    </span>
                  </div>
                  <textarea
                    id="warning-message-en"
                    rows={3}
                    value={messageEn}
                    onChange={(e) => setMessageEn(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-white border border-[rgba(31,74,52,0.18)] text-[13px] text-[#17271D] focus:outline-hidden focus:ring-1 focus:ring-[#1F4A34] resize-y"
                    placeholder="Write the message"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="warning-message-rw" className="text-[12.5px] font-semibold text-[#17271D]">
                      Message in Kinyarwanda
                    </label>
                    <span
                      className={`text-[12px] tabular-nums ${
                        messageRw.length > 160 ? 'text-[#17271D] font-bold underline' : 'text-[#5B665E]'
                      }`}
                    >
                      {messageRw.length} of 160{messageRw.length > 160 ? ` · goes as ${Math.ceil(messageRw.length / 160)} SMS` : ''}
                    </span>
                  </div>
                  <textarea
                    id="warning-message-rw"
                    rows={3}
                    value={messageRw}
                    onChange={(e) => setMessageRw(e.target.value)}
                    className="w-full p-2.5 rounded-xl bg-white border border-[rgba(31,74,52,0.18)] text-[13px] text-[#17271D] focus:outline-hidden focus:ring-1 focus:ring-[#1F4A34] resize-y"
                    placeholder="Write the Kinyarwanda message"
                  />
                </div>
              </div>

              {/* Recommended Actions (up to 3) */}
              <div>
                <span id="warning-actions-label" className="block text-[12.5px] font-semibold text-[#17271D] mb-1.5">
                  Steps for farmers <span className="font-normal text-[#5B665E]">(up to 3, at most 10 words each)</span>
                </span>
                <div className="space-y-2">
                  <input
                    type="text"
                    value={action1}
                    onChange={(e) => setAction1(e.target.value)}
                    placeholder="Step 1"
                    aria-label="Step 1 for farmers"
                    aria-describedby="warning-actions-label"
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[rgba(31,74,52,0.18)] text-[13px] text-[#17271D]"
                  />
                  <input
                    type="text"
                    value={action2}
                    onChange={(e) => setAction2(e.target.value)}
                    placeholder="Step 2"
                    aria-label="Step 2 for farmers"
                    aria-describedby="warning-actions-label"
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[rgba(31,74,52,0.18)] text-[13px] text-[#17271D]"
                  />
                  <input
                    type="text"
                    value={action3}
                    onChange={(e) => setAction3(e.target.value)}
                    placeholder="Step 3"
                    aria-label="Step 3 for farmers"
                    aria-describedby="warning-actions-label"
                    className="w-full px-3 py-2 rounded-xl bg-white border border-[rgba(31,74,52,0.18)] text-[13px] text-[#17271D]"
                  />
                </div>
              </div>

              <FormStep n={4} title="How to send" hint="Voice reaches farmers who cannot read; the app reaches smartphones." />

              {/* Channels checkboxes */}
              <div>
                <div role="group" aria-label="Ways to send" className="flex flex-wrap items-center gap-2">
                  <label className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-white border border-[rgba(31,74,52,0.15)] text-[13px] font-medium text-[#17271D] cursor-pointer hover:bg-[#E4ECDB]">
                    <input
                      type="checkbox"
                      checked={channels.sms}
                      onChange={(e) => setChannels({ ...channels, sms: e.target.checked })}
                      className="rounded-sm text-[#1F4A34] focus:ring-[#1F4A34]"
                    />
                    <span>SMS</span>
                  </label>
                  <label className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-white border border-[rgba(31,74,52,0.15)] text-[13px] font-medium text-[#17271D] cursor-pointer hover:bg-[#E4ECDB]">
                    <input
                      type="checkbox"
                      checked={channels.voice}
                      onChange={(e) => setChannels({ ...channels, voice: e.target.checked })}
                      className="rounded-sm text-[#1F4A34] focus:ring-[#1F4A34]"
                    />
                    <span>Voice call</span>
                  </label>
                  <label className="flex items-center gap-2 px-3.5 py-2 rounded-full bg-white border border-[rgba(31,74,52,0.15)] text-[13px] font-medium text-[#17271D] cursor-pointer hover:bg-[#E4ECDB]">
                    <input
                      type="checkbox"
                      checked={channels.inApp}
                      onChange={(e) => setChannels({ ...channels, inApp: e.target.checked })}
                      className="rounded-sm text-[#1F4A34] focus:ring-[#1F4A34]"
                    />
                    <span>In the app</span>
                  </label>
                </div>
              </div>

              {/* SMS Preview Bubble */}
              <div>
                <span className="block text-[12.5px] font-semibold text-[#17271D] mb-1">
                  What farmers will get
                </span>
                <div className="p-3.5 rounded-xl bg-[#E4ECDB]/60 border border-[rgba(31,74,52,0.10)] flex items-start gap-2.5">
                  <MessageSquare className="w-4 h-4 text-[#1F4A34] mt-0.5 flex-shrink-0" />
                  <div className="flex-1 bg-white p-3 rounded-xl border border-[rgba(31,74,52,0.08)] shadow-2xs space-y-1.5 text-[12.5px]">
                    <span className="flex items-center gap-1.5 font-semibold text-[#17271D]">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: RISK_LEVEL_COLORS[level] }} />
                      IHINGA AI · {warningTitle || 'Warning'}
                    </span>
                    <p className={messageEn || messageRw ? 'text-[#17271D]' : 'text-[#5B665E] italic'}>{messageEn || messageRw || 'Your message will show here.'}</p>
                    {[action1, action2, action3].filter((a) => a.trim()).length > 0 && (
                      <ol className="list-decimal pl-4 text-[#17271D] space-y-0.5">
                        {[action1, action2, action3]
                          .filter((a) => a.trim())
                          .map((a) => (
                            <li key={a}>{a}</li>
                          ))}
                      </ol>
                    )}
                    <span className="block text-[11.5px] text-[#5B665E]">{formatTimeframe(startsAt, endsAt)}</span>
                  </div>
                </div>
              </div>

              {/* Modal buttons stay in view */}
              <div className="sticky bottom-0 -mx-6 md:-mx-8 px-6 md:px-8 py-4 bg-[#FBFCF8] border-t border-[rgba(31,74,52,0.08)] flex flex-col sm:flex-row sm:items-center justify-end gap-2.5">
                {/* Why Send is off, right next to it */}
                {duplicateWarning && duplicateSector && (
                  <div className="sm:mr-auto flex flex-wrap items-center gap-2 text-[12px] text-[#17271D]" role="status">
                    <AlertTriangle className="w-3.5 h-3.5 text-[#5B665E] flex-shrink-0" strokeWidth={1.75} />
                    <span>
                      Send is off: {duplicateSector} already has an active {riskType} warning.
                    </span>
                    <button
                      type="button"
                      onClick={() => {
                        setIsIssueModalOpen(false);
                        setEditingWarning(duplicateWarning);
                      }}
                      className="px-3 py-1 rounded-full bg-white text-[#1F4A34] border border-[#1F4A34]/40 hover:bg-[#E4ECDB] text-[11.5px] font-semibold cursor-pointer"
                    >
                      Update that warning instead
                    </button>
                  </div>
                )}
                {!duplicateWarning && sendBlockers.length > 0 && !confirmCloseIssue && (
                  <div className="sm:mr-auto text-[12.5px] text-[#17271D]" role="status">
                    <span className="font-semibold">To send: </span>
                    {sendBlockers.join(' ')}
                  </div>
                )}
                {confirmCloseIssue ? (
                  <div role="alert" className="w-full flex flex-wrap items-center justify-between gap-3">
                    <span className="text-[13px] font-semibold text-[#17271D]">Close without sending? Your changes will be lost.</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        data-autofocus
                        onClick={() => setConfirmCloseIssue(false)}
                        className="px-4 py-2 rounded-full bg-[#1F4A34] text-white text-[13px] font-semibold hover:bg-[#2C6343] cursor-pointer"
                      >
                        Keep editing
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsIssueModalOpen(false)}
                        className="px-4 py-2 rounded-full border border-[rgba(31,74,52,0.25)] text-[#17271D] hover:bg-white text-[13px] font-medium cursor-pointer"
                      >
                        Close and lose changes
                      </button>
                    </div>
                  </div>
                ) : (
                <>
                <button
                  type="button"
                  onClick={requestCloseIssue}
                  className="px-4 py-2 whitespace-nowrap rounded-full bg-[#F4F6EF] text-[#5B665E] hover:text-[#17271D] text-[13px] font-medium transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={sendBlockers.length > 0 || !!duplicateWarning}
                  title={duplicateWarning ? `${duplicateSector} already has an active ${riskType} warning` : undefined}
                  className="px-6 py-2 whitespace-nowrap rounded-full bg-[#1F4A34] text-white text-[12.5px] font-medium hover:bg-[#2C6343] transition-all shadow-xs cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Send to {farmersReachedCount.toLocaleString()} farmers
                </button>
                </>
                )}
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* EDIT WARNING MODAL */}
      {/* ========================================================================= */}
      {editingWarning && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in">
          <div
            ref={editDialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={`Edit warning: ${editingWarning.title}`}
            className="bg-[#FBFCF8] rounded-[20px] max-w-lg w-full p-6 shadow-2xl border border-[rgba(31,74,52,0.15)] space-y-4"
          >
            <div className="flex items-center justify-between pb-3 border-b border-[rgba(31,74,52,0.08)]">
              <h3 className="text-[18px] font-semibold text-[#17271D]">
                Edit warning: {editingWarning.title}
              </h3>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setEditingWarning(null)}
                className="w-8 h-8 rounded-full bg-[#F4F6EF] flex items-center justify-center text-[#5B665E] hover:text-[#17271D]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-[13px]">
              <div>
                <span className="block text-[12px] font-semibold text-[#5B665E] mb-1">Level</span>
                <div className="grid grid-cols-4 gap-1.5">
                  {(['Low', 'Watch', 'High', 'Critical'] as RiskLevel[]).map((lvl) => (
                    <button
                      key={lvl}
                      type="button"
                      onClick={() => setEditingWarning({ ...editingWarning, severity: lvl })}
                      className={`py-1.5 px-2 rounded-lg text-[11px] font-semibold border flex items-center justify-center gap-1 transition-all cursor-pointer ${
                        editingWarning.severity === lvl
                          ? 'bg-[#1F4A34] text-white border-[#1F4A34] shadow-xs'
                          : 'bg-white text-[#5B665E] border-[rgba(31,74,52,0.15)] hover:border-[#1F4A34]'
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          lvl === 'Critical'
                            ? 'bg-[#C93B3B]'
                            : lvl === 'High'
                            ? 'bg-[#D9772F]'
                            : lvl === 'Watch'
                            ? 'bg-[#D9A032]'
                            : 'bg-[#3E8E55]'
                        }`}
                      />
                      <span>{lvl}</span>
                    </button>
                  ))}
                </div>
              </div>
              <div>
                {editRange ? (
                  <DateTimeRangePicker
                    start={editRange.start}
                    end={editRange.end}
                    onChange={(st, en) => setEditRange({ start: st, end: en })}
                  />
                ) : (
                  <div className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-[#F4F6EF]/70 border border-[rgba(31,74,52,0.06)] text-[12.5px]">
                    <span className="text-[#17271D]">{editingWarning.timeframe}</span>
                    <button
                      type="button"
                      onClick={() => setEditRange({ start: NOW_STAMP, end: stampHoursFromNow(24) })}
                      className="px-3 py-1 rounded-full bg-white text-[#1F4A34] border border-[#1F4A34]/40 hover:bg-[#E4ECDB] text-[12px] font-semibold cursor-pointer"
                    >
                      Change dates
                    </button>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-[#5B665E] mb-1">
                  English advisory text
                </label>
                <textarea
                  rows={3}
                  value={editingWarning.messageEn || ''}
                  onChange={(e) =>
                    setEditingWarning({ ...editingWarning, messageEn: e.target.value })
                  }
                  className="w-full p-2.5 rounded-xl bg-white border border-[rgba(31,74,52,0.18)] text-[12.5px]"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-[rgba(31,74,52,0.08)] flex justify-end gap-2">
              <button
                onClick={() => setEditingWarning(null)}
                className="px-4 py-2 rounded-full bg-[#F4F6EF] text-[#5B665E] text-[12px] font-medium"
              >
                Cancel
              </button>
              <button
                disabled={!!editRange && !isRangeValid(editRange.start, editRange.end)}
                onClick={() => {
                  onUpdateWarning(
                    editRange
                      ? {
                          ...editingWarning,
                          startsAt: editRange.start,
                          endsAt: editRange.end,
                          timeframe: formatTimeframe(editRange.start, editRange.end),
                        }
                      : editingWarning
                  );
                  onShowToast('Warning updated');
                  setEditingWarning(null);
                }}
                className="px-5 py-2 rounded-full bg-[#1F4A34] text-white text-[12px] font-medium hover:bg-[#2C6343] disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Save changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* END WARNING CONFIRM DIALOG */}
      {/* ========================================================================= */}
      {warningToEnd && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/45 backdrop-blur-xs animate-in fade-in">
          <div
            ref={endDialogRef}
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="end-warning-title"
            aria-describedby="end-warning-body"
            className="bg-[#FBFCF8] rounded-[20px] max-w-md w-full p-6 shadow-2xl border border-[rgba(31,74,52,0.15)] space-y-4"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-[#E4ECDB] border border-[rgba(31,74,52,0.12)] flex items-center justify-center flex-shrink-0 text-[#1F4A34]">
                <AlertTriangle className="w-5 h-5" strokeWidth={1.5} />
              </div>
              <div>
                <h3 id="end-warning-title" className="text-[17px] font-semibold text-[#17271D]">
                  End “{warningToEnd.title}”?
                </h3>
                <p id="end-warning-body" className="text-[13px] text-[#5B665E] mt-0.5">
                  Farmers in {warningToEnd.affectedArea} stop seeing it, and its crop advice is hidden. It moves to History.
                  {warningToEnd.riskGroup !== 'pest_disease' ? ' Sector climate risk goes back to the forecast.' : ''}
                </p>
              </div>
            </div>

            <div className="pt-2 border-t border-[rgba(31,74,52,0.08)] flex items-center justify-end gap-2.5">
              <button
                type="button"
                data-autofocus
                onClick={() => setWarningToEnd(null)}
                className="px-4 py-2 rounded-full bg-white border border-[#1F4A34]/40 text-[#1F4A34] hover:bg-[#E4ECDB] text-[13px] font-semibold transition-colors cursor-pointer"
              >
                Keep it active
              </button>
              <button
                type="button"
                onClick={handleConfirmEndWarning}
                className="px-4 py-2 rounded-full bg-[#1F4A34] text-white text-[13px] font-semibold hover:bg-[#2C6343] transition-colors shadow-xs cursor-pointer"
              >
                End warning
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* HISTORY DETAIL DRAWER (READ-ONLY) */}
      {/* ========================================================================= */}
      {selectedHistoryItem && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs animate-in fade-in"
          onClick={() => setSelectedHistoryItem(null)}
        >
          <div
            ref={historyDialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={selectedHistoryItem.title}
            className="w-full max-w-md bg-[#FBFCF8] h-full shadow-2xl p-6 flex flex-col justify-between overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-5">
              {/* Header */}
              <div className="flex items-center justify-between pb-3 border-b border-[rgba(31,74,52,0.08)]">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-[19px] font-semibold text-[#17271D]">
                      {selectedHistoryItem.title}
                    </h3>
                    {getLevelChip(selectedHistoryItem.level || selectedHistoryItem.severity)}
                  </div>
                  <p className="text-[12px] text-[#5B665E] mt-0.5">
                    Historical hazard record · Musanze District
                  </p>
                </div>
                <button
                  onClick={() => setSelectedHistoryItem(null)}
                  className="w-8 h-8 rounded-full bg-[#F4F6EF] flex items-center justify-center text-[#5B665E] hover:text-[#17271D]"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Stats Grid */}
              <div className="grid grid-cols-2 gap-2.5">
                <div className="p-3 rounded-xl bg-[#F4F6EF]/80 border border-[rgba(31,74,52,0.06)]">
                  <span className="text-[11px] text-[#5B665E] block">Area affected</span>
                  <span className="text-[14px] font-semibold text-[#17271D]">
                    {selectedHistoryItem.area}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-[#F4F6EF]/80 border border-[rgba(31,74,52,0.06)]">
                  <span className="text-[11px] text-[#5B665E] block">Farmers reached</span>
                  <span className="text-[14px] font-semibold text-[#17271D]">
                    {(selectedHistoryItem.farmersReached || 0).toLocaleString()}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-[#F4F6EF]/80 border border-[rgba(31,74,52,0.06)]">
                  <span className="text-[11px] text-[#5B665E] block">Issued – Ended</span>
                  <span className="text-[14px] font-semibold text-[#17271D]">
                    {selectedHistoryItem.issuedDate} – {selectedHistoryItem.endedDate}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-[#F4F6EF]/80 border border-[rgba(31,74,52,0.06)]">
                  <span className="text-[11px] text-[#5B665E] block">Acknowledged</span>
                  <span className="text-[14px] font-semibold text-[#1F4A34]">
                    {selectedHistoryItem.acknowledgedPct}%
                  </span>
                </div>
              </div>

              {/* Confirmation status */}
              <div className="p-3.5 rounded-xl bg-[#F4F6EF]/70 border border-[rgba(31,74,52,0.06)] space-y-1">
                <div className="flex items-center justify-between text-[12.5px]">
                  <span className="text-[#5B665E]">Confirmed by field reports:</span>
                  <span className="font-semibold text-[#17271D]">
                    {selectedHistoryItem.confirmedByReports ? 'Yes' : 'No'}
                  </span>
                </div>
                {selectedHistoryItem.sourceRule && (
                  <div className="text-[12px] text-[#5B665E] pt-1">
                    <span className="font-medium text-[#17271D]">Source rule: </span>
                    <span>{selectedHistoryItem.sourceRule}</span>
                  </div>
                )}
              </div>

              {/* Recommended Actions */}
              {selectedHistoryItem.recommendedActions && selectedHistoryItem.recommendedActions.length > 0 && (
                <div className="space-y-2">
                  <h4 className="text-[13px] font-semibold text-[#17271D]">
                    Recommended actions sent
                  </h4>
                  <div className="space-y-2">
                    {selectedHistoryItem.recommendedActions.map((act, i) => (
                      <div
                        key={i}
                        className="p-2.5 rounded-xl bg-white border border-[rgba(31,74,52,0.08)] text-[12.5px] text-[#17271D] flex items-start gap-2"
                      >
                        <span className="w-4 h-4 rounded-full bg-[#E4ECDB] text-[#1F4A34] text-[10px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                          {i + 1}
                        </span>
                        <span>{act}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="pt-4 border-t border-[rgba(31,74,52,0.08)] flex justify-end">
              <button
                onClick={() => setSelectedHistoryItem(null)}
                className="px-5 py-2 rounded-full bg-[#1F4A34] text-white text-[12.5px] font-medium hover:bg-[#2C6343] transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
      <CropAdviceModal
        warning={adviceFor}
        authorName={authorName}
        onClose={() => setAdviceFor(null)}
        onSave={(advice) => {
          onSaveAdvice(advice);
          setAdviceFor(null);
        }}
      />
    </div>
  );
};
