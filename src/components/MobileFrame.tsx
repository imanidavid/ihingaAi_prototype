import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bell,
  CalendarClock,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  Clock,
  CloudDrizzle,
  CloudRain,
  CloudRainWind,
  CloudSun,
  History,
  Home,
  Leaf,
  MapPin,
  MessageSquare,
  Plus,
  Sprout,
  Sun,
  Thermometer,
  ThumbsDown,
  ThumbsUp,
  Wheat,
  X,
} from 'lucide-react';
import {
  CROP_IMAGES,
  CropRiskMatrixRow,
  FarmerCropPhase,
  INITIAL_CROP_ADVISORIES,
  MUSANZE_SEASON_CALENDAR,
  MUSANZE_SEASON_CALENDAR_MONTHS,
  NOW,
  OFFICER_DATA,
  PLAN_ALL_CROPS,
  RISK_LEVEL_COLORS,
  RISK_LEVEL_WEIGHT,
  RainCondition,
  alertImage,
  alertsHeadline,
  alertsHeroImg,
  computeHazardCards,
  computeSeasonOnset,
  cropRowLevel,
  farmerCropRiskLines,
  farmerRiskWord,
  farmlandImg,
  forecastHeroImg,
  formatDayShort,
  formatPlanDue,
  heroImg,
  homeTodoSentence,
  plainForecastSource,
  rainCondition,
  seasonOpenLine,
  seasonPhaseStatus,
} from '../data/musanzeData';
import {
  AlertItem,
  CropAdvisory,
  NotificationItem,
  ObservationItem,
  PlanAheadItem,
  RiskLevel,
  SectorRainForecast,
  ThresholdRuleItem,
  WarningItem,
  WeatherForecastDay,
} from '../types';
import { ReportFlow } from './ReportObservationModal';
import { ListenButton } from './ListenButton';
import { ChatView, type ChatViewProps } from './chat/ChatView';
import { newsChatId } from '../data/chatData';

interface MobileFrameProps {
  /** The farmer's warnings (active and past). */
  alerts?: AlertItem[];
  initialSubView?: 'm1' | 'm2';
  onSubmitObservation?: (report: ObservationItem) => void;
  notifications?: NotificationItem[];
  onNotificationClick?: (item: NotificationItem) => void;
  /** Forecast headline for the home hero, e.g. "Heavy rain expected Tuesday." */
  weatherSummary: string;
  /** The farmer's sector forecast (30 days) from the store, and where it came from. */
  forecastSeries: WeatherForecastDay[];
  forecastSource: string;
  rainForecasts: SectorRainForecast[];
  thresholdRules: ThresholdRuleItem[];
  /** Officer advice for the farmer, most urgent first, and every warning (for the urgency word). */
  advisories: CropAdvisory[];
  warnings: WarningItem[];
  /** The farmer's crops from the crop risk model, plan-ahead jobs and crop growth. */
  cropRisk: CropRiskMatrixRow[];
  planItems: PlanAheadItem[];
  cropPhases: FarmerCropPhase[];
  riskLevel: RiskLevel;
  firstName: string;
  initials: string;
  sector: string;
  cell: string;
  /** Messages: the same chats as on the computer. */
  chat: ChatViewProps;
  unreadChats: number;
}

type Tab = 'home' | 'alerts' | 'advice' | 'season' | 'forecast';
type Icon = React.ComponentType<{ className?: string; strokeWidth?: number }>;

const CONDITION_ICON: Record<RainCondition, Icon> = {
  Dry: Sun,
  'Mostly dry': CloudSun,
  'Light rain': CloudDrizzle,
  Rain: CloudRain,
  'Heavy rain': CloudRainWind,
};
const CONDITION_WORD: Record<RainCondition, string> = {
  Dry: 'Sunny',
  'Mostly dry': 'Cloudy',
  'Light rain': 'Light rain',
  Rain: 'Heavy rain',
  'Heavy rain': 'Very heavy rain',
};

const CARD = 'bg-[#FBFCF8] rounded-[16px] border border-[rgba(31,74,52,0.10)] shadow-[0_2px_10px_rgba(31,74,52,0.05)]';

/** The phone's version of PageHero: the photo fills the card, the page name, the answer, the purpose. */
const PhoneHero: React.FC<{ badge: string; icon: Icon; title: React.ReactNode; sub: React.ReactNode; image: string; children?: React.ReactNode }> = ({
  badge,
  icon: BIcon,
  title,
  sub,
  image,
  children,
}) => (
  <section className="relative rounded-[16px] overflow-hidden bg-[#1F4A34] text-white">
    <img src={image} alt="" className="absolute inset-0 w-full h-full object-cover" />
    <div className="absolute inset-0 bg-gradient-to-br from-[#1F4A34]/95 via-[#1F4A34]/80 to-[#1F4A34]/35" />
    <div className="relative p-4">
      <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white/15 border border-white/20 text-[12px] font-medium">
        <BIcon className="w-3.5 h-3.5 text-[#E4ECDB]" strokeWidth={2} />
        {badge}
      </span>
      <h2 className="mt-2 text-[21px] font-normal leading-tight">{title}</h2>
      <div className="mt-1.5 text-[15px] text-white/90 leading-snug">{sub}</div>
      {children}
    </div>
  </section>
);

const ListenPill: React.FC<{ text: string; label?: string }> = ({ text, label }) => (
  <ListenButton
    text={text}
    label={label}
    className="mt-3 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#17271D] text-[14px] font-semibold cursor-pointer active:scale-98"
  />
);

const RiskChip: React.FC<{ level: RiskLevel }> = ({ level }) => (
  <span
    className="inline-flex items-center px-2.5 py-1 rounded-full text-[12px] font-bold shadow-sm"
    style={{ backgroundColor: RISK_LEVEL_COLORS[level], color: level === 'Watch' ? '#17271D' : '#FFFFFF' }}
  >
    {farmerRiskWord(level)}
  </span>
);

const SectionHead: React.FC<{ title: string; sub?: string }> = ({ title, sub }) => (
  <div>
    <h3 className="text-[18px] font-semibold text-[#17271D]">{title}</h3>
    {sub && <p className="text-[14px] text-[#5B665E]">{sub}</p>}
  </div>
);

/**
 * The farmer's phone (M1 app, M2 advice detail): the same pages as the desktop, one column,
 * each opening with what it is for. Bottom bar: Home · Alerts · Advice · Season · (+) Report.
 */
export const MobileFrame: React.FC<MobileFrameProps> = ({
  alerts,
  initialSubView = 'm1',
  onSubmitObservation,
  notifications = [],
  onNotificationClick,
  weatherSummary,
  forecastSeries,
  forecastSource,
  rainForecasts,
  thresholdRules,
  advisories,
  warnings,
  cropRisk,
  planItems,
  cropPhases,
  riskLevel,
  firstName,
  initials,
  sector,
  cell,
  chat,
  unreadChats,
}) => {
  const [mobileView, setMobileView] = useState<'m1' | 'm2'>(initialSubView);
  const [tab, setTab] = useState<Tab>('home');
  const [previousTab, setPreviousTab] = useState<Tab>('home');
  const [activeAdvisory, setActiveAdvisory] = useState<CropAdvisory>(advisories[0] || INITIAL_CROP_ADVISORIES[0]);
  const [isBellOpen, setIsBellOpen] = useState(false);
  const [isReportOpen, setIsReportOpen] = useState(false);
  // Messages cover the whole phone: null = closed, '' = the list, otherwise the chat to open first
  const [chatOpen, setChatOpen] = useState<string | null>(null);
  const [sheetWarning, setSheetWarning] = useState<AlertItem | null>(null);
  const [acknowledged, setAcknowledged] = useState<string[]>([]);
  const [showPast, setShowPast] = useState(false);
  const [showAllJobs, setShowAllJobs] = useState(false);
  const [showTenDays, setShowTenDays] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  // M2 (advice detail) state
  const [isWhyOpen, setIsWhyOpen] = useState(false);
  const [feedback, setFeedback] = useState<'yes' | 'no' | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 2500);
  };

  const goTab = (t: Tab) => {
    setTab(t);
    setIsBellOpen(false);
  };
  const openAdvisory = (adv: CropAdvisory) => {
    setPreviousTab(tab);
    setActiveAdvisory(adv);
    setFeedback(null);
    setIsWhyOpen(false);
    setMobileView('m2');
  };
  const backFromM2 = () => {
    setMobileView('m1');
    setTab(previousTab);
  };

  // Data, all computed from the store
  const allAlerts = alerts || [];
  const activeAlerts = allAlerts
    .filter((a) => a.status === 'Active')
    .sort((a, b) => RISK_LEVEL_WEIGHT[b.severity as RiskLevel] - RISK_LEVEL_WEIGHT[a.severity as RiskLevel]);
  const pastAlerts = allAlerts.filter((a) => a.status === 'Expired');
  const levelOf = (a: CropAdvisory): RiskLevel => (warnings.find((w) => w.id === a.linkedWarningId)?.severity as RiskLevel) ?? 'Low';
  const todo = advisories.slice(0, 3);
  const unread = notifications.filter((n) => !n.isRead).length;
  const weather = useMemo(
    () => computeHazardCards(sector, thresholdRules, rainForecasts, 10).filter((c) => c.id !== 'total'),
    [sector, thresholdRules, rainForecasts]
  );
  const onset = useMemo(() => computeSeasonOnset(sector, thresholdRules, rainForecasts), [sector, thresholdRules, rainForecasts]);
  const crops = [...cropRisk].sort((a, b) => RISK_LEVEL_WEIGHT[cropRowLevel(b)] - RISK_LEVEL_WEIGHT[cropRowLevel(a)]);
  const cal = MUSANZE_SEASON_CALENDAR;
  const steps = [
    { label: 'Plant', start: cal.plantingWindow.start, end: cal.plantingWindow.end, icon: Sprout },
    { label: 'Grow', start: cal.plantingWindow.end, end: cal.harvestWindow.start, icon: Leaf },
    { label: 'Harvest', start: cal.harvestWindow.start, end: cal.harvestWindow.end, icon: Wheat },
  ].map((st) => ({ ...st, status: seasonPhaseStatus(st.start, st.end) }));
  const thisMonth = MUSANZE_SEASON_CALENDAR_MONTHS.find((m) => m.isCurrent) ?? MUSANZE_SEASON_CALENDAR_MONTHS[0];
  const officerFirst = OFFICER_DATA.profile.fullName.split(' ')[0];

  const onsetTitle =
    onset.date === null ? 'No steady rain yet' : onset.inDays === 0 ? 'Planting rains have started' : `Planting rains start ${formatDayShort(onset.date)}`;

  // ---------- Tab pages ----------

  const homePage = (
    <>
      <PhoneHero
        badge="Your farm today"
        icon={Home}
        image={heroImg}
        title={`Good afternoon, ${firstName}. ${weatherSummary}`}
        sub={homeTodoSentence(todo.length)}
      >
        <div className="flex flex-wrap items-center gap-2">
          <ListenPill
            text={[weatherSummary, homeTodoSentence(todo.length), ...todo.map((a) => `${a.oneLineAdvice} ${a.title}`)].join(' ')}
          />
          <span className="mt-3 inline-flex items-center gap-1.5 text-[13px] text-white/90">
            Your area: <RiskChip level={riskLevel} />
          </span>
        </div>
      </PhoneHero>

      <section className="space-y-3">
        <SectionHead title="What to do today" sub="For your crops. Most urgent first." />
        {todo.length === 0 ? (
          <p className={`${CARD} p-4 text-[15px] text-[#5B665E]`}>Nothing urgent today.</p>
        ) : (
          todo.map((a) => (
            <button key={a.id} type="button" onClick={() => openAdvisory(a)} className={`${CARD} w-full overflow-hidden text-left cursor-pointer`}>
              <div className="relative h-28">
                <img src={a.image} alt={a.crop} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                <span className="absolute top-2.5 left-2.5">
                  <RiskChip level={levelOf(a)} />
                </span>
                <span className="absolute bottom-2 left-3 text-[14px] font-semibold text-white">{a.crop}</span>
              </div>
              <div className="p-3.5">
                <span className="block text-[16px] font-semibold text-[#17271D] leading-snug">{a.oneLineAdvice}</span>
                <span className="block text-[15px] font-semibold text-[#1F4A34] leading-snug mt-0.5">{a.title}</span>
                <span className="mt-2 inline-flex items-center gap-1 text-[14px] font-semibold text-[#1F4A34]">
                  Show me how <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </button>
          ))
        )}
      </section>

      <section className={`${CARD} p-4 space-y-3`}>
        <SectionHead title="Weather" sub={`${sector} · next 3 days`} />
        <div className="grid grid-cols-3 gap-2">
          {forecastSeries.slice(0, 3).map((d, i) => {
            const c = rainCondition(d.rainfallMm, thresholdRules);
            const WIcon = CONDITION_ICON[c];
            return (
              <div key={i} className={`flex flex-col items-center gap-1.5 py-3 rounded-[12px] border ${i === 0 ? 'bg-[#E4ECDB]/60 border-[rgba(31,74,52,0.12)]' : 'bg-white border-[rgba(31,74,52,0.08)]'}`}>
                <span className="text-[13px] font-semibold text-[#17271D]">{i === 0 ? 'Today' : d.day}</span>
                <WIcon className="w-8 h-8 text-[#1F4A34]" strokeWidth={1.5} />
                <span className="text-[12px] font-medium text-[#17271D] text-center leading-tight px-1">{CONDITION_WORD[c]}</span>
              </div>
            );
          })}
        </div>
        {showTenDays && (
          <div className="grid grid-cols-5 gap-1.5">
            {forecastSeries.slice(0, 10).map((d, i) => {
              const c = rainCondition(d.rainfallMm, thresholdRules);
              const WIcon = CONDITION_ICON[c];
              return (
                <div key={i} className="flex flex-col items-center gap-0.5 py-2 rounded-[10px] bg-white border border-[rgba(31,74,52,0.08)]">
                  <span className="text-[11px] font-semibold text-[#17271D]">{i === 0 ? 'Today' : d.day}</span>
                  <WIcon className="w-5 h-5 text-[#1F4A34]" strokeWidth={1.5} />
                  <span className="text-[11px] text-[#5B665E] tabular-nums">{d.temp}°</span>
                </div>
              );
            })}
          </div>
        )}
        <div className="flex items-center justify-between">
          <button type="button" onClick={() => setShowTenDays((v) => !v)} className="text-[14px] font-semibold text-[#1F4A34] cursor-pointer">
            {showTenDays ? 'Show 3 days' : 'See 10 days'}
          </button>
          <button type="button" onClick={() => goTab('forecast')} className="inline-flex items-center gap-0.5 text-[14px] font-semibold text-[#1F4A34] cursor-pointer">
            Risk forecast <ChevronRight className="w-4 h-4" />
          </button>
        </div>
        <p className="text-[12px] text-[#5B665E]">{plainForecastSource(forecastSource)}</p>
      </section>

      <button type="button" onClick={() => goTab('season')} className={`${CARD} w-full p-4 flex items-center gap-3 text-left cursor-pointer`}>
        <span className="w-11 h-11 rounded-full bg-[#E4ECDB] flex items-center justify-center flex-shrink-0">
          <CalendarDays className="w-6 h-6 text-[#1F4A34]" strokeWidth={1.5} />
        </span>
        <span className="flex-1">
          <span className="block text-[14px] text-[#5B665E]">My season plan</span>
          <span className="block text-[16px] font-semibold text-[#17271D]">{seasonOpenLine()}</span>
        </span>
        <ChevronRight className="w-5 h-5 text-[#5B665E]" />
      </button>
    </>
  );

  const alertsPage = (
    <>
      <PhoneHero
        badge="Alerts"
        icon={AlertTriangle}
        image={alertsHeroImg}
        title={alertsHeadline(activeAlerts.length)}
        sub={`Weather and crop disease warnings in ${sector}, and what to do.`}
      >
        {activeAlerts.length > 0 && (
          <ListenPill
            label="Listen to all"
            text={activeAlerts.map((w) => `${w.farmerTitle ?? w.title}. ${w.recommendedActions.join('. ')}`).join(' ')}
          />
        )}
      </PhoneHero>

      {activeAlerts.map((w) => {
        const level = w.severity as RiskLevel;
        const color = RISK_LEVEL_COLORS[level];
        const title = w.farmerTitle ?? w.title;
        const todoSteps = w.recommendedActions.slice(0, 3);
        const when = w.until ? `Until ${w.until}` : w.timeframe;
        return (
          <div key={w.id} className={`${CARD} overflow-hidden border-t-[5px]`} style={{ borderTopColor: color }}>
            <div className="relative h-32">
              <img src={alertImage(w)} alt="" className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/45 to-transparent" />
              <span className="absolute top-2.5 left-2.5">
                <RiskChip level={level} />
              </span>
            </div>
            <div className="p-4" style={{ backgroundColor: `${color}0F` }}>
              <h3 className="text-[18px] font-semibold text-[#17271D] leading-snug">{title}</h3>
              <p className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-[14px] text-[#17271D]">
                {when && (
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-4 h-4 text-[#5B665E]" />
                    <span className="font-semibold">{when}</span>
                  </span>
                )}
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-4 h-4 text-[#5B665E]" />
                  {w.sectors.includes(sector) ? `Your sector, ${sector}` : w.sectors[0] ?? w.affectedArea}
                </span>
              </p>
              {todoSteps.length > 0 ? (
                <ol className="mt-3 space-y-1.5 rounded-[12px] bg-white/80 border border-[rgba(31,74,52,0.08)] p-3">
                  {todoSteps.map((st, i) => (
                    <li key={st} className="flex items-start gap-2 text-[15px] text-[#17271D] leading-snug">
                      <span className="w-5 h-5 rounded-full bg-[#1F4A34] text-white text-[12px] font-semibold flex items-center justify-center flex-shrink-0 mt-0.5">{i + 1}</span>
                      <span>{st.replace(/\.?$/, '.')}</span>
                    </li>
                  ))}
                </ol>
              ) : (
                <p className="mt-2 text-[15px] font-semibold text-[#1F4A34]">{w.farmerAction ?? 'Check your field.'}</p>
              )}
              <div className="mt-3 flex gap-2">
                <ListenButton
                  text={`${title}. ${todoSteps.join('. ')}`}
                  className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#E4ECDB] border border-[rgba(31,74,52,0.15)] text-[#1F4A34] text-[14px] font-semibold cursor-pointer"
                />
                <button
                  type="button"
                  onClick={() => setSheetWarning(w)}
                  className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-[#1F4A34] text-white text-[14px] font-semibold cursor-pointer"
                >
                  {acknowledged.includes(w.id) ? 'Seen' : 'Show me how'} <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        );
      })}

      {pastAlerts.length > 0 && (
        <div>
          <button
            type="button"
            onClick={() => setShowPast((v) => !v)}
            className="w-full flex items-center justify-between px-4 py-2.5 rounded-full bg-[#FBFCF8] border border-[rgba(31,74,52,0.10)] text-[14px] font-medium text-[#5B665E] cursor-pointer"
          >
            <span className="inline-flex items-center gap-2">
              <History className="w-4 h-4" /> See past alerts
            </span>
            {showPast ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>
          {showPast && (
            <div className={`${CARD} mt-2 divide-y divide-[rgba(31,74,52,0.06)]`}>
              {pastAlerts.map((a) => (
                <div key={a.id} className="px-4 py-3">
                  <span className="block text-[15px] font-medium text-[#17271D]">{a.farmerTitle ?? a.title}</span>
                  <span className="block text-[13px] text-[#5B665E]">{a.sectors.includes(sector) ? sector : a.sectors[0] ?? a.affectedArea}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </>
  );

  const advicePage = (
    <>
      <PhoneHero
        badge="Advice"
        icon={Sprout}
        image={OFFICER_DATA.heroPhoto}
        title={advisories.length === 0 ? 'Nothing to do this week' : advisories.length === 1 ? '1 thing to do this week' : `${advisories.length} things to do this week`}
        sub={`From ${officerFirst}, your officer, for your farm in ${sector}.`}
      >
        <ListenPill text={advisories.map((a) => `${a.oneLineAdvice} ${a.title}`).join(' ')} />
      </PhoneHero>

      <section className="space-y-3">
        <SectionHead title="Act this week" sub="Most urgent first." />
        {advisories.map((a) => {
          const level = levelOf(a);
          return (
            <button
              key={a.id}
              type="button"
              onClick={() => openAdvisory(a)}
              className={`${CARD} w-full p-3 flex items-center gap-3 text-left border-l-[5px] cursor-pointer`}
              style={{ borderLeftColor: RISK_LEVEL_COLORS[level] }}
            >
              <img src={a.image} alt={a.crop} className="w-16 h-16 rounded-[12px] object-cover flex-shrink-0" />
              <span className="min-w-0 flex-1">
                <span className="block text-[12px] font-bold" style={{ color: level === 'Low' ? '#1F4A34' : '#17271D' }}>
                  {farmerRiskWord(level)} · {a.crop}
                </span>
                <span className="block text-[15px] font-semibold text-[#17271D] leading-snug">{a.oneLineAdvice}</span>
                <span className="block text-[14px] text-[#1F4A34] font-medium leading-snug">{a.title}</span>
              </span>
              <ChevronRight className="w-5 h-5 text-[#5B665E] flex-shrink-0" />
            </button>
          );
        })}
      </section>

      <section className="space-y-3">
        <SectionHead title="Coming up" sub="Jobs to plan for the next weeks." />
        <div className={`${CARD} divide-y divide-[rgba(31,74,52,0.06)]`}>
          {(showAllJobs ? planItems : planItems.slice(0, 3)).map((item) => (
            <div key={item.id} className="p-3 flex items-center gap-3">
              <div className="w-14 flex-shrink-0 rounded-[12px] bg-[#E4ECDB] text-center py-1.5">
                {item.due.kind !== 'season' ? (
                  <>
                    <span className="block text-[12px] font-semibold text-[#1F4A34]">
                      {item.due.date === NOW.dateFormatted ? 'Today' : formatDayShort(item.due.date).slice(0, 3)}
                    </span>
                    <span className="block text-[15px] font-bold text-[#17271D] tabular-nums">{item.due.date.slice(0, 5)}</span>
                  </>
                ) : (
                  <CalendarClock className="w-6 h-6 text-[#1F4A34] mx-auto my-1" strokeWidth={1.5} />
                )}
              </div>
              <span className="min-w-0">
                <span className="block text-[12px] text-[#5B665E]">{item.crop === PLAN_ALL_CROPS ? 'All crops' : item.crop}</span>
                <span className="block text-[15px] font-semibold text-[#17271D] leading-snug">{item.title}</span>
                {item.due.kind === 'season' && <span className="block text-[14px] font-bold text-[#1F4A34]">{formatPlanDue(item.due)}</span>}
              </span>
            </div>
          ))}
        </div>
        {planItems.length > 3 && (
          <button type="button" onClick={() => setShowAllJobs((v) => !v)} className="text-[14px] font-semibold text-[#1F4A34] cursor-pointer">
            {showAllJobs ? 'Show fewer' : `See all ${planItems.length} jobs`}
          </button>
        )}
      </section>
    </>
  );

  const seasonPage = (
    <>
      <PhoneHero badge="My season plan" icon={CalendarDays} image={farmlandImg} title={seasonOpenLine()} sub="What to do this season, and how your crops are growing.">
        <div className="mt-3 space-y-1.5">
          {steps.map((st, i) => {
            const now = st.status === 'Now';
            const SIcon = st.icon;
            return (
              <div key={st.label} className={`flex items-center gap-2.5 rounded-[12px] px-3 py-2 ${now ? 'bg-[#FBFCF8] text-[#17271D]' : 'bg-white/10 border border-white/20'}`}>
                <SIcon className={`w-5 h-5 ${now ? 'text-[#1F4A34]' : 'text-white'}`} strokeWidth={1.5} />
                <span className="text-[15px] font-semibold">
                  {i + 1}. {st.label}
                </span>
                <span className={`ml-auto text-[13px] ${now ? 'font-bold text-[#1F4A34]' : 'text-white/80'}`}>
                  {now ? 'You are here' : st.status === 'Done' ? 'Done' : formatDayShort(st.start)}
                </span>
              </div>
            );
          })}
        </div>
        <p className="mt-3 text-[14px] text-white/95">
          {thisMonth.month}: {thisMonth.actionAdvice}.
        </p>
      </PhoneHero>

      <section className="space-y-3">
        <SectionHead title="My crops" sub="How each crop is growing." />
        {cropPhases.map(({ crop, planting, phase }) => {
          const img = CROP_IMAGES[crop];
          const growing = phase && phase.day >= 0;
          return (
            <div key={crop} className={`${CARD} overflow-hidden flex`}>
              <div className="relative w-24 flex-shrink-0 bg-[#E4ECDB]">{img && <img src={img} alt={crop} className="absolute inset-0 w-full h-full object-cover" />}</div>
              <div className="p-3 flex-1 min-w-0">
                <span className="block text-[13px] text-[#5B665E]">{crop}</span>
                {!planting || !phase ? (
                  <span className="block text-[14px] text-[#5B665E]">Add your planting day on the computer.</span>
                ) : !growing ? (
                  <span className="block text-[16px] font-semibold text-[#17271D]">Planting in {-phase.day} days</span>
                ) : (
                  <>
                    <span className="block text-[17px] font-semibold text-[#17271D] leading-tight">{phase.stage}</span>
                    <div className="mt-2 h-2 rounded-full bg-[#E4ECDB] overflow-hidden">
                      <div className="h-full rounded-full bg-[#3E8E55]" style={{ width: `${phase.progressPct}%` }} />
                    </div>
                    <span className="mt-1 flex items-center gap-1 text-[13px] text-[#17271D]">
                      <Wheat className="w-3.5 h-3.5 text-[#1F4A34]" />
                      {phase.isHarvestTime ? 'Harvest time now' : `Harvest from ${formatDayShort(phase.harvestFrom)}`}
                    </span>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </section>

      <section className="space-y-3">
        <SectionHead title="Coming months" />
        <div className={`${CARD} divide-y divide-[rgba(31,74,52,0.06)]`}>
          {MUSANZE_SEASON_CALENDAR_MONTHS.slice(0, 3).map((m) => (
            <div key={m.id} className={`p-3 ${m.isCurrent ? 'bg-[#E4ECDB]/50' : ''}`}>
              <span className="flex items-center justify-between">
                <span className="text-[16px] font-semibold text-[#17271D]">{m.month}</span>
                <span className="inline-flex items-center gap-1 text-[13px] text-[#1F4A34]">
                  {/dry/i.test(m.moistureStatus) ? <Sun className="w-4 h-4" /> : <CloudRain className="w-4 h-4" />}
                  {/dry/i.test(m.moistureStatus) ? 'Dry' : 'Wet'}
                </span>
              </span>
              <span className="block text-[14px] text-[#17271D] mt-0.5">{m.actionAdvice}.</span>
            </div>
          ))}
        </div>
      </section>
    </>
  );

  const forecastPage = (
    <>
      <button type="button" onClick={() => goTab('home')} className="inline-flex items-center gap-1 text-[14px] font-semibold text-[#1F4A34] cursor-pointer">
        <ArrowLeft className="w-4 h-4" /> Home
      </button>
      <PhoneHero badge="Risk forecast" icon={CloudRain} image={forecastHeroImg} title={`The next 10 days in ${sector}`} sub="What weather is coming, and what it means for your crops.">
        <ListenPill text={[...weather.map((w) => `${w.farmerText}.`), `${onsetTitle}.`].join(' ')} />
      </PhoneHero>
      <div className="grid grid-cols-2 gap-2.5">
        {weather.map((w) => {
          const WIcon = w.id === 'rain' ? CloudRainWind : w.id === 'dry' ? Sun : Thermometer;
          const level = w.level ?? 'Low';
          return (
            <div key={w.id} className={`${CARD} p-3 border-t-[4px] flex flex-col gap-2`} style={{ borderTopColor: RISK_LEVEL_COLORS[level] }}>
              <WIcon className="w-7 h-7 text-[#1F4A34]" strokeWidth={1.5} />
              <span className="text-[15px] font-semibold text-[#17271D] leading-snug">{w.farmerText}</span>
              <span className="text-[12px] font-bold text-[#17271D]">{farmerRiskWord(level)}</span>
            </div>
          );
        })}
        <div className={`${CARD} p-3 border-t-[4px] border-t-[#1F4A34] flex flex-col gap-2`}>
          <Sprout className="w-7 h-7 text-[#1F4A34]" strokeWidth={1.5} />
          <span className="text-[15px] font-semibold text-[#17271D] leading-snug">{onsetTitle}</span>
          <span className="text-[12px] font-bold text-[#1F4A34]">
            {onset.date === null ? 'Wait before you plant' : `Plant by ${formatDayShort(onset.plantBy)}`}
          </span>
        </div>
      </div>
      <section className="space-y-3">
        <SectionHead title="Your crops" sub="What this weather means for your farm." />
        {crops.map((row) => {
          const level = cropRowLevel(row);
          const lines = farmerCropRiskLines(row);
          const advice = advisories.find((a) => a.crop === row.crop);
          return (
            <div key={row.crop} className={`${CARD} p-3.5 border-l-[5px]`} style={{ borderLeftColor: RISK_LEVEL_COLORS[level] }}>
              <div className="flex items-center justify-between">
                <span className="text-[16px] font-semibold text-[#17271D]">{row.crop}</span>
                <RiskChip level={level} />
              </div>
              {(lines.length === 0 ? [{ hazard: 'none', text: 'No danger in the next 10 days.' }] : lines).map((l) => (
                <p key={l.hazard} className="text-[14px] text-[#17271D] mt-1">
                  {l.text}
                </p>
              ))}
              {advice && lines.length > 0 && (
                <button type="button" onClick={() => openAdvisory(advice)} className="mt-2 inline-flex items-center gap-1 text-[14px] font-semibold text-[#1F4A34] cursor-pointer">
                  What should I do? <ArrowRight className="w-4 h-4" />
                </button>
              )}
            </div>
          );
        })}
      </section>
    </>
  );

  const pages: Record<Tab, React.ReactNode> = { home: homePage, alerts: alertsPage, advice: advicePage, season: seasonPage, forecast: forecastPage };
  const barTabs: { id: Tab; label: string; icon: Icon }[] = [
    { id: 'home', label: 'Home', icon: Home },
    { id: 'alerts', label: 'Alerts', icon: AlertTriangle },
    { id: 'advice', label: 'Advice', icon: Sprout },
    { id: 'season', label: 'Season', icon: CalendarDays },
  ];

  return (
    <div className="flex flex-col items-center justify-center py-4 w-full">
      {/* Frame selector (demo) */}
      <div className="flex items-center gap-2 mb-4 bg-[#FBFCF8] p-1.5 rounded-full border border-[rgba(31,74,52,0.12)] shadow-xs">
        {(
          [
            { id: 'm1', label: 'M1: Farmer app' },
            { id: 'm2', label: 'M2: Advice detail' },
          ] as const
        ).map((o) => (
          <button
            key={o.id}
            type="button"
            onClick={() => setMobileView(o.id)}
            className={`px-4 py-1 rounded-full text-[12px] font-medium transition-all cursor-pointer ${
              mobileView === o.id ? 'bg-[#1F4A34] text-white shadow-xs' : 'text-[#5B665E] hover:text-[#17271D]'
            }`}
          >
            {o.label}
          </button>
        ))}
      </div>

      {/* 390 × 844 phone */}
      <div className="w-[390px] h-[844px] bg-[#F4F6EF] rounded-[48px] shadow-[0_16px_40px_rgba(31,74,52,0.16)] border-[8px] border-[#1F4A34]/90 overflow-hidden flex flex-col relative select-none">
        <div className="absolute top-2.5 left-1/2 -translate-x-1/2 w-28 h-5 bg-black rounded-full z-40 pointer-events-none" />

        {toast && (
          <div className="absolute top-12 left-1/2 -translate-x-1/2 z-50 bg-[#1F4A34] text-white text-[13px] font-medium px-4 py-2 rounded-full shadow-lg flex items-center gap-1.5">
            <Check className="w-4 h-4 text-[#E4ECDB]" strokeWidth={2} />
            <span>{toast}</span>
          </div>
        )}

        {/* ===== M1: the app ===== */}
        {mobileView === 'm1' && (
          <div className="flex-1 flex flex-col overflow-hidden pt-7">
            {/* Top bar */}
            <div className="px-4 py-2.5 flex items-center justify-between border-b border-[rgba(31,74,52,0.06)] relative">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-[#1F4A34] flex items-center justify-center">
                  <Leaf className="w-4 h-4 text-[#E4ECDB]" strokeWidth={2} />
                </div>
                <span className="text-[15px] font-bold text-[#17271D]">IHINGA AI</span>
              </div>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setIsBellOpen(false);
                    setChatOpen('');
                  }}
                  className="relative w-10 h-10 flex items-center justify-center cursor-pointer"
                  aria-label="Messages"
                >
                  <MessageSquare className="w-6 h-6 text-[#17271D]" strokeWidth={1.5} />
                  {unreadChats > 0 && (
                    <span className="absolute top-0.5 right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#1F4A34] text-white text-[11px] font-bold flex items-center justify-center">
                      {unreadChats}
                    </span>
                  )}
                </button>
                <button type="button" onClick={() => setIsBellOpen((v) => !v)} className="relative w-10 h-10 flex items-center justify-center cursor-pointer" aria-label="Notifications">
                  <Bell className="w-6 h-6 text-[#17271D]" strokeWidth={1.5} />
                  {unread > 0 && (
                    <span className="absolute top-0.5 right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#1F4A34] text-white text-[11px] font-bold flex items-center justify-center">
                      {unread}
                    </span>
                  )}
                </button>
                <div className="w-9 h-9 rounded-full bg-[#1F4A34] text-white text-[13px] font-semibold flex items-center justify-center">{initials}</div>
              </div>
              {isBellOpen && (
                <div className="absolute top-14 right-3 w-72 z-50 bg-[#FBFCF8] rounded-2xl shadow-xl border border-[rgba(31,74,52,0.15)] p-3 space-y-2 max-h-80 overflow-y-auto">
                  <div className="flex items-center justify-between pb-1.5 border-b border-[rgba(31,74,52,0.08)]">
                    <span className="text-[15px] font-semibold text-[#17271D]">News for you</span>
                    <button type="button" onClick={() => setIsBellOpen(false)} className="text-[13px] text-[#5B665E] cursor-pointer">
                      Close
                    </button>
                  </div>
                  {notifications.length === 0 ? (
                    <p className="text-[14px] text-[#5B665E] text-center py-2">Nothing new.</p>
                  ) : (
                    notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          setIsBellOpen(false);
                          if (n.type === 'message') setChatOpen(newsChatId([sector]));
                          else onNotificationClick?.(n);
                        }}
                        className="w-full text-left p-2.5 rounded-xl bg-white border border-[rgba(31,74,52,0.08)] cursor-pointer"
                      >
                        <span className="flex items-center justify-between gap-1">
                          <span className="text-[14px] font-semibold text-[#17271D] truncate">{n.title}</span>
                          {!n.isRead && <span className="w-2 h-2 rounded-full bg-[#1F4A34] flex-shrink-0" />}
                        </span>
                        <span className="block text-[13px] text-[#5B665E] line-clamp-2 leading-snug">{n.subtitle}</span>
                      </button>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Page */}
            <div className="flex-1 overflow-y-auto px-4 py-4 space-y-4">{pages[tab]}</div>

            {/* Bottom bar: four pages and the big Report button */}
            <nav className="h-[80px] px-2 pb-3 bg-[#FBFCF8] border-t border-[rgba(31,74,52,0.08)] flex items-center justify-around flex-shrink-0" aria-label="Main">
              {barTabs.map((t) => {
                const on = tab === t.id || (t.id === 'home' && tab === 'forecast');
                const TIcon = t.icon;
                return (
                  <button
                    key={t.id}
                    type="button"
                    onClick={() => goTab(t.id)}
                    aria-current={on ? 'page' : undefined}
                    className={`flex flex-col items-center gap-0.5 w-16 py-1.5 rounded-[12px] cursor-pointer ${on ? 'bg-[#E4ECDB] text-[#1F4A34]' : 'text-[#5B665E]'}`}
                  >
                    <TIcon className="w-6 h-6" strokeWidth={on ? 2 : 1.5} />
                    <span className={`text-[12px] ${on ? 'font-bold' : 'font-medium'}`}>{t.label}</span>
                  </button>
                );
              })}
              <button
                type="button"
                onClick={() => setIsReportOpen(true)}
                className="flex flex-col items-center gap-0.5 cursor-pointer"
                aria-label="Report what you see"
              >
                <span className="w-10 h-10 rounded-full bg-[#1F4A34] text-white flex items-center justify-center shadow-md">
                  <Plus className="w-6 h-6" strokeWidth={2.2} />
                </span>
                <span className="text-[12px] font-bold text-[#1F4A34]">Report</span>
              </button>
            </nav>

            {/* Messages: the whole screen, like a chat app */}
            {chatOpen !== null && (
              <div className="absolute inset-0 z-30 pt-8 bg-[#FBFCF8]">
                <ChatView {...chat} initialChatId={chatOpen || undefined} onClosePhone={() => setChatOpen(null)} />
              </div>
            )}

            {/* Report: the same three steps as on the computer, as a sheet */}
            {isReportOpen && (
              <div className="absolute inset-0 z-50 bg-black/40 flex flex-col justify-end">
                <div className="w-full h-[94%] bg-[#FBFCF8] rounded-t-[24px] overflow-hidden">
                  <ReportFlow
                    narrow
                    defaultSector={sector}
                    defaultCell={cell}
                    onClose={() => setIsReportOpen(false)}
                    onSubmitSuccess={(r) => onSubmitObservation?.(r)}
                  />
                </div>
              </div>
            )}

            {/* Alert detail sheet */}
            {sheetWarning && (
              <div className="absolute inset-0 z-50 bg-black/40 flex flex-col justify-end">
                <div className="w-full h-[88%] bg-[#FBFCF8] rounded-t-[24px] flex flex-col overflow-hidden">
                  <div className="relative h-36 flex-shrink-0">
                    <img src={alertImage(sheetWarning)} alt="" className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                    <span className="absolute bottom-3 left-4">
                      <RiskChip level={sheetWarning.severity as RiskLevel} />
                    </span>
                    <button
                      type="button"
                      onClick={() => setSheetWarning(null)}
                      aria-label="Close"
                      className="absolute top-3 right-3 w-10 h-10 rounded-full bg-white/90 flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-5 h-5 text-[#17271D]" />
                    </button>
                  </div>
                  <div className="flex-1 overflow-y-auto p-4 space-y-3">
                    <h2 className="text-[20px] font-semibold text-[#17271D] leading-snug">{sheetWarning.farmerTitle ?? sheetWarning.title}</h2>
                    <p className="flex flex-wrap gap-x-3 gap-y-1 text-[14px] text-[#17271D]">
                      <span className="inline-flex items-center gap-1">
                        <Clock className="w-4 h-4 text-[#5B665E]" />
                        <span className="font-semibold">{sheetWarning.until ? `Until ${sheetWarning.until}` : sheetWarning.timeframe}</span>
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-4 h-4 text-[#5B665E]" />
                        {sheetWarning.sectors.includes(sector) ? `Your sector, ${sector}` : sheetWarning.affectedArea}
                      </span>
                    </p>
                    <h3 className="text-[16px] font-semibold text-[#17271D] pt-1">What to do</h3>
                    <ol className="space-y-2">
                      {sheetWarning.recommendedActions.map((a, i) => (
                        <li key={a} className="flex items-start gap-2.5 p-3 rounded-xl bg-white border border-[rgba(31,74,52,0.08)] text-[15px] text-[#17271D]">
                          <span className="w-6 h-6 rounded-full bg-[#1F4A34] text-white text-[13px] font-semibold flex items-center justify-center flex-shrink-0">{i + 1}</span>
                          <span className="pt-0.5">{a.replace(/\.?$/, '.')}</span>
                        </li>
                      ))}
                    </ol>
                  </div>
                  <div className="p-4 border-t border-[rgba(31,74,52,0.08)]">
                    <button
                      type="button"
                      disabled={acknowledged.includes(sheetWarning.id)}
                      onClick={() => {
                        setAcknowledged((ids) => [...ids, sheetWarning.id]);
                        showToast('Thank you. Your officer knows you saw it.');
                        setTimeout(() => setSheetWarning(null), 700);
                      }}
                      className="w-full py-3 rounded-full bg-[#1F4A34] text-white text-[15px] font-semibold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-70"
                    >
                      <Check className="w-5 h-5" strokeWidth={2} />
                      {acknowledged.includes(sheetWarning.id) ? 'You said you saw this' : 'I have seen this'}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ===== M2: advice detail ===== */}
        {mobileView === 'm2' && (
          <div className="flex-1 flex flex-col overflow-hidden relative bg-[#FBFCF8]">
            <div className="flex-1 overflow-y-auto pb-24">
              <div className="h-[240px] w-full relative">
                <img src={activeAdvisory.image} alt={activeAdvisory.crop} className="w-full h-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-transparent to-black/60" />
                <button
                  type="button"
                  onClick={backFromM2}
                  className="absolute top-10 left-4 w-10 h-10 rounded-full bg-white/90 flex items-center justify-center shadow-md cursor-pointer"
                  aria-label="Back"
                >
                  <ArrowLeft className="w-5 h-5 text-[#17271D]" strokeWidth={2} />
                </button>
                <span className="absolute bottom-6 left-5">
                  <RiskChip level={levelOf(activeAdvisory)} />
                </span>
              </div>
              <div className="px-5 pt-4 space-y-4 bg-[#FBFCF8] -mt-4 rounded-t-[20px] relative">
                <div>
                  <span className="block text-[13px] text-[#5B665E]">{activeAdvisory.crop}</span>
                  <h2 className="text-[21px] font-semibold text-[#17271D] leading-tight">{activeAdvisory.oneLineAdvice}</h2>
                  <p className="text-[16px] font-semibold text-[#1F4A34] mt-1 leading-snug">{activeAdvisory.title}</p>
                </div>
                <ListenButton
                  text={[activeAdvisory.oneLineAdvice, ...activeAdvisory.mitigationSteps]
                    .map((s) => s.replace(/\.?$/, '.'))
                    .join(' ')}
                  iconClassName="w-5 h-5"
                  className="w-full py-3 px-4 rounded-full bg-[#E4ECDB] border border-[rgba(31,74,52,0.15)] text-[#1F4A34] text-[15px] font-semibold flex items-center gap-2 cursor-pointer"
                />
                <div>
                  <h3 className="text-[16px] font-semibold text-[#17271D] mb-2">What to do</h3>
                  <ol className="space-y-2">
                    {activeAdvisory.mitigationSteps.map((st, i) => (
                      <li key={i} className="flex items-start gap-2.5 p-3 rounded-xl bg-[#F4F6EF] text-[15px] text-[#17271D]">
                        <span className="w-6 h-6 rounded-full bg-[#1F4A34] text-white text-[13px] font-semibold flex items-center justify-center flex-shrink-0">{i + 1}</span>
                        <span className="pt-0.5">{st}</span>
                      </li>
                    ))}
                  </ol>
                </div>
                <p className="flex flex-wrap gap-x-3 gap-y-1 text-[14px] text-[#17271D]">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-4 h-4 text-[#5B665E]" />
                    <span className="font-semibold">{activeAdvisory.timing}</span>
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <MapPin className="w-4 h-4 text-[#5B665E]" />
                    {activeAdvisory.location}
                  </span>
                </p>
                <div className="rounded-xl bg-[#F4F6EF] overflow-hidden">
                  <button type="button" onClick={() => setIsWhyOpen((v) => !v)} className="w-full p-3 flex items-center justify-between text-[15px] font-semibold text-[#17271D] cursor-pointer">
                    Why this advice?
                    {isWhyOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                  </button>
                  {isWhyOpen && <p className="px-3 pb-3 text-[14px] text-[#5B665E] leading-relaxed">{activeAdvisory.whyAdvice}</p>}
                </div>
                <div className="pt-2 flex items-center justify-between border-t border-[rgba(31,74,52,0.08)]">
                  <span className="text-[15px] text-[#17271D]">Did this help?</span>
                  <div className="flex gap-2">
                    {(['yes', 'no'] as const).map((v) => (
                      <button
                        key={v}
                        type="button"
                        onClick={() => {
                          setFeedback(v);
                          showToast('Thank you. Your officer will see this.');
                        }}
                        className={`px-4 py-2 rounded-full text-[14px] font-semibold flex items-center gap-1.5 cursor-pointer ${
                          feedback === v ? 'bg-[#1F4A34] text-white' : 'bg-[#F4F6EF] text-[#17271D]'
                        }`}
                      >
                        {v === 'yes' ? <ThumbsUp className="w-4 h-4" /> : <ThumbsDown className="w-4 h-4" />}
                        {v === 'yes' ? 'Yes' : 'No'}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>
            <div className="absolute bottom-0 inset-x-0 bg-[#FBFCF8]/95 p-4 border-t border-[rgba(31,74,52,0.08)]">
              <button type="button" onClick={backFromM2} className="w-full py-3 rounded-full bg-[#1F4A34] text-white text-[15px] font-semibold flex items-center justify-center gap-2 cursor-pointer">
                <Check className="w-5 h-5" /> Done
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

