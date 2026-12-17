import React, { useState } from 'react';
import {
  ArrowRight,
  Shield,
  Sprout,
  Calendar,
  Tag,
  Wheat,
  Check,
  Play,
  Volume2,
  CalendarClock,
} from 'lucide-react';
import { CropAdvisory, PlanAheadCategory, PlanAheadItem, TrainingMaterial, UserProfileSettings, WarningItem } from '../types';
import { FORMAT_ICON, LessonModal } from './TrainingUi';
import {
  formatPlanDue,
  CROP_IMAGES,
  OFFICER_DATA,
  PLAN_ALL_CROPS,
  RISK_LEVEL_COLORS,
  farmerRiskWord,
  formatDayShort,
  NOW,
} from '../data/musanzeData';
import { HeroListenButton, PageHero } from './PageHero';

interface RecommendationsViewProps {
  settings: UserProfileSettings;
  onOpenSettingsNotifications: () => void;
  onSelectAdvisory: (advisory: CropAdvisory) => void;
  /** Bookmarks are kept in the store but not shown to farmers any more. */
  savedItemIds?: string[];
  onToggleSaveItem?: (id: string) => void;
  /** Officer advice for active warnings in the farmer's area. */
  advisories: CropAdvisory[];
  /** Officer's plan-ahead items for the crops this farmer grows. */
  planItems: PlanAheadItem[];
  /** Lessons the farmer's cooperative shared with their group (newest first). */
  lessons: TrainingMaterial[];
  /** Lesson to open straight away (from the bell). */
  initialLessonId?: string;
  /** Every warning in the store: each advice card takes its urgency from its warning. */
  warnings: WarningItem[];
}

export const RecommendationsView: React.FC<RecommendationsViewProps> = ({
  settings,
  advisories: CROP_ADVISORIES,
  planItems: PLAN_AHEAD_ITEMS,
  lessons,
  initialLessonId,
  onOpenSettingsNotifications,
  onSelectAdvisory,
  warnings,
}) => {
  const [showAllPlanAhead, setShowAllPlanAhead] = useState(false);
  const [openLesson, setOpenLesson] = useState<TrainingMaterial | null>(() => lessons.find((l) => l.id === initialLessonId) || null);

  // Farmers only see advice for their own crops; `CROP_ADVISORIES` is already filtered to them.
  const filteredActThisWeek = CROP_ADVISORIES;
  const filteredPlanAhead = PLAN_AHEAD_ITEMS;


/** Open a plan-ahead task in the same "Show me how" detail page as advice. */
function planAheadToAdvisory(item: PlanAheadItem): CropAdvisory {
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

  const getPlanIcon = (category: PlanAheadCategory) => {
    switch (category) {
      case 'Soil':
        return <Sprout className="w-3.5 h-3.5 text-[#1F4A34]" strokeWidth={1.5} />;
      case 'Input timing':
        return <Calendar className="w-3.5 h-3.5 text-[#1F4A34]" strokeWidth={1.5} />;
      case 'Variety':
        return <Tag className="w-3.5 h-3.5 text-[#1F4A34]" strokeWidth={1.5} />;
      case 'Harvest':
        return <Wheat className="w-3.5 h-3.5 text-[#1F4A34]" strokeWidth={1.5} />;
      case 'Risk mitigation':
      default:
        return <Shield className="w-3.5 h-3.5 text-[#1F4A34]" strokeWidth={1.5} />;
    }
  };

  const officerFirst = OFFICER_DATA.profile.fullName.split(' ')[0];
  const levelOf = (a: CropAdvisory) => warnings.find((w) => w.id === a.linkedWarningId)?.severity ?? 'Low';
  const count = filteredActThisWeek.length;
  const listenText = [
    count === 0 ? 'Nothing to do this week.' : `${count} things to do this week.`,
    ...filteredActThisWeek.map((a) => `${a.oneLineAdvice} ${a.title}`),
  ].join(' ');

  return (
    <div className="space-y-8 pb-12">
      {/* Hero: what the page is for, the answer first, the officer named once */}
      <PageHero
        badge="Advice"
        badgeIcon={Sprout}
        title={count === 0 ? 'Nothing to do this week' : count === 1 ? '1 thing to do this week' : `${count} things to do this week`}
        subtitle={
          <span>From {officerFirst}, your officer, for your farm in {settings.sector}.</span>
        }
        image={OFFICER_DATA.heroPhoto}
        imageAlt="Musanze farms from above"
      >
        <HeroListenButton text={listenText} icon={Volume2} />
      </PageHero>

      {/* Act this week: big photo cards, most urgent first */}
      <section className="space-y-4">
        <div>
          <h2 className="text-[20px] font-semibold text-[#17271D]">Act this week</h2>
          <p className="text-[15px] text-[#5B665E]">For the warnings in your area. Most urgent first.</p>
        </div>

        {count === 0 ? (
          <div className="p-6 bg-[#FBFCF8] rounded-[16px] border border-[rgba(31,74,52,0.08)] text-center text-[15px] text-[#5B665E]">
            Nothing to do this week. We will tell you when that changes.
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {filteredActThisWeek.map((advisory) => {
              const level = levelOf(advisory);
              const color = RISK_LEVEL_COLORS[level];
              return (
                <div
                  key={advisory.id}
                  onClick={() => onSelectAdvisory(advisory)}
                  className="bg-[#FBFCF8] rounded-[16px] overflow-hidden border border-[rgba(31,74,52,0.10)] border-t-[5px] shadow-[0_2px_12px_rgba(31,74,52,0.05)] hover:shadow-[0_4px_18px_rgba(31,74,52,0.10)] flex flex-col transition-all group cursor-pointer"
                  style={{ borderTopColor: color }}
                >
                  <div className="relative w-full h-[170px] bg-[#E4ECDB]/40">
                    <img
                      src={advisory.image}
                      alt={advisory.crop}
                      className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />
                    <span
                      className="absolute top-3 left-3 inline-flex items-center px-3 py-1 rounded-full text-[13px] font-bold shadow-sm"
                      style={{ backgroundColor: color, color: level === 'Watch' ? '#17271D' : '#FFFFFF' }}
                    >
                      {farmerRiskWord(level)}
                    </span>
                    <span className="absolute bottom-3 left-3 text-[14px] font-semibold text-white">{advisory.crop}</span>
                  </div>
                  <div className="p-4 flex flex-col flex-1">
                    <h3 className="text-[17px] font-semibold text-[#17271D] leading-snug">{advisory.oneLineAdvice}</h3>
                    <p className="text-[15px] text-[#1F4A34] font-semibold leading-snug mt-1 flex-1">{advisory.title}</p>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectAdvisory(advisory);
                      }}
                      className="mt-4 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-[#1F4A34] text-white text-[14px] font-semibold hover:bg-[#2C6343] transition-colors shadow-xs cursor-pointer"
                    >
                      <span>Show me how</span>
                      <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Listen and learn */}
      {lessons.length > 0 && (
        <section className="space-y-4">
          <div>
            <h2 className="text-[20px] font-semibold text-[#17271D]">Listen and learn</h2>
            <p className="text-[15px] text-[#5B665E]">Short lessons from your cooperative.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {lessons.map((l) => {
              const Icon = FORMAT_ICON[l.format];
              return (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setOpenLesson(l)}
                  className="p-4 flex items-center gap-4 text-left bg-[#FBFCF8] rounded-[16px] border border-[rgba(31,74,52,0.10)] shadow-[0_2px_12px_rgba(31,74,52,0.05)] hover:border-[rgba(31,74,52,0.25)] cursor-pointer group"
                >
                  <span className="w-14 h-14 rounded-full bg-[#1F4A34] text-white flex items-center justify-center flex-shrink-0 group-hover:bg-[#2C6343]">
                    {l.format === 'Audio' ? <Play className="w-6 h-6 fill-white" strokeWidth={1.5} /> : <Icon className="w-6 h-6 text-white" strokeWidth={1.5} />}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block text-[16px] font-semibold text-[#17271D] group-hover:text-[#1F4A34] leading-snug">{l.title}</span>
                    <span className="block text-[14px] text-[#5B665E] mt-0.5">{l.summary}</span>
                    <span className="block text-[14px] font-semibold text-[#1F4A34] mt-1">
                      {l.format === 'Audio' ? 'Listen' : l.format === 'Video' ? 'Watch' : 'Read'} · {l.length} · {l.language}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </section>
      )}

      {/* Coming up: a date block, one instruction, one button */}
      <section className="space-y-4">
        <div>
          <h2 className="text-[20px] font-semibold text-[#17271D]">Coming up</h2>
          <p className="text-[15px] text-[#5B665E]">Jobs to plan for the next weeks.</p>
        </div>

        {filteredPlanAhead.length === 0 ? (
          <div className="p-6 bg-[#FBFCF8] rounded-[16px] border border-[rgba(31,74,52,0.08)] text-center text-[15px] text-[#5B665E]">
            Nothing coming up.
          </div>
        ) : (
          <div className="bg-[#FBFCF8] rounded-[16px] border border-[rgba(31,74,52,0.10)] shadow-[0_2px_12px_rgba(31,74,52,0.05)] divide-y divide-[rgba(31,74,52,0.06)] overflow-hidden">
            {(showAllPlanAhead ? filteredPlanAhead : filteredPlanAhead.slice(0, 3)).map((item) => {
              const dated = item.due.kind !== 'season';
              return (
                <div key={item.id} className="p-4 flex items-center gap-4 min-w-0">
                  {/* Date block: the day to remember, big */}
                  <div className="w-16 flex-shrink-0 rounded-[12px] bg-[#E4ECDB] border border-[rgba(31,74,52,0.10)] text-center py-2">
                    {item.due.kind !== 'season' ? (
                      <>
                        <span className="block text-[13px] font-semibold text-[#1F4A34]">
                          {item.due.date === NOW.dateFormatted ? 'Today' : formatDayShort(item.due.date).slice(0, 3)}
                        </span>
                        <span className="block text-[17px] font-bold text-[#17271D] tabular-nums">{item.due.date.slice(0, 5)}</span>
                      </>
                    ) : (
                      <CalendarClock className="w-7 h-7 text-[#1F4A34] mx-auto my-1" strokeWidth={1.5} />
                    )}
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="flex items-center gap-1.5 text-[13px] text-[#5B665E]">
                      {getPlanIcon(item.category)}
                      {item.crop === PLAN_ALL_CROPS ? 'All crops' : item.crop}
                    </span>
                    <span className="block text-[16px] font-semibold text-[#17271D] leading-snug mt-0.5">{item.title}</span>
                    {!dated && <span className="block text-[15px] font-bold text-[#1F4A34] mt-0.5">{formatPlanDue(item.due)}</span>}
                    {dated && item.due.kind === 'after' && <span className="block text-[15px] font-bold text-[#1F4A34] mt-0.5">Not before this day</span>}
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectAdvisory(planAheadToAdvisory(item));
                    }}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-white text-[#1F4A34] border border-[rgba(31,74,52,0.20)] text-[14px] font-semibold hover:bg-[#E4ECDB] transition-colors cursor-pointer flex-shrink-0"
                  >
                    <span>Show me how</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}
        {filteredPlanAhead.length > 3 && (
          <button
            type="button"
            onClick={() => setShowAllPlanAhead((v) => !v)}
            className="text-[15px] font-semibold text-[#1F4A34] hover:underline cursor-pointer"
          >
            {showAllPlanAhead ? 'Show fewer' : `See all ${filteredPlanAhead.length} jobs`}
          </button>
        )}
      </section>

      {/* One quiet line at the bottom */}
      <div className="flex items-center gap-2 text-[15px] text-[#5B665E]">
        <Check className="w-4 h-4 text-[#1F4A34]" strokeWidth={2} />
        {settings.isSmsStopped || settings.alertChannel === 'In-app only' ? (
          <span>You get advice in the app only.</span>
        ) : (
          <span>
            You also get this advice by {settings.alertChannel === 'Voice call' ? 'voice call' : 'SMS'} in {settings.messageLanguage}.
          </span>
        )}
        <button onClick={onOpenSettingsNotifications} className="font-semibold text-[#1F4A34] hover:underline cursor-pointer">
          Change
        </button>
      </div>

      <LessonModal material={openLesson} onClose={() => setOpenLesson(null)} />

    </div>
  );
};
