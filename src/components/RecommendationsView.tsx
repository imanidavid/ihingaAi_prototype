import React, { useState } from 'react';
import {
  ArrowRight,
  Shield,
  Sprout,
  Calendar,
  Tag,
  Wheat,
  Bookmark,
  Check,
  Play,
} from 'lucide-react';
import { CropAdvisory, PlanAheadCategory, PlanAheadItem, TrainingMaterial, UserProfileSettings } from '../types';
import { FORMAT_ICON, LessonModal } from './TrainingUi';
import { formatPlanDue, CROP_IMAGES, OFFICER_DATA, PLAN_ALL_CROPS } from '../data/musanzeData';

interface RecommendationsViewProps {
  settings: UserProfileSettings;
  onOpenSettingsNotifications: () => void;
  onSelectAdvisory: (advisory: CropAdvisory) => void;
  savedItemIds: string[];
  onToggleSaveItem: (id: string) => void;
  /** Officer advice for active warnings in the farmer's area. */
  advisories: CropAdvisory[];
  /** Officer's plan-ahead items for the crops this farmer grows. */
  planItems: PlanAheadItem[];
  /** Lessons the farmer's cooperative shared with their group (newest first). */
  lessons: TrainingMaterial[];
  /** Lesson to open straight away (from the bell). */
  initialLessonId?: string;
}

export const RecommendationsView: React.FC<RecommendationsViewProps> = ({
  settings,
  advisories: CROP_ADVISORIES,
  planItems: PLAN_AHEAD_ITEMS,
  lessons,
  initialLessonId,
  onOpenSettingsNotifications,
  onSelectAdvisory,
  savedItemIds,
  onToggleSaveItem,
}) => {
  const [showAllPlanAhead, setShowAllPlanAhead] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [openLesson, setOpenLesson] = useState<TrainingMaterial | null>(() => lessons.find((l) => l.id === initialLessonId) || null);

  const handleSaveToggle = (id: string, e?: React.MouseEvent) => {
    if (e) e.stopPropagation();
    onToggleSaveItem(id);
    const isNowSaved = !savedItemIds.includes(id);
    setToastMessage(isNowSaved ? 'Saved' : 'Removed from saved');
    setTimeout(() => setToastMessage(null), 2200);
  };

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

  // Saved items list
  const allPossibleItems: {
    id: string;
    type: 'card' | 'row';
    cardData?: CropAdvisory;
    rowData?: PlanAheadItem;
  }[] = [
    ...CROP_ADVISORIES.map((adv) => ({
      id: adv.id,
      type: 'card' as const,
      cardData: adv,
    })),
    ...PLAN_AHEAD_ITEMS.map((item) => ({
      id: item.id,
      type: 'row' as const,
      rowData: item,
    })),
  ];

  const savedItems = allPossibleItems.filter((item) =>
    savedItemIds.includes(item.id)
  );

  const getPlanIcon = (category: PlanAheadCategory) => {
    switch (category) {
      case 'Soil':
        return <Sprout className="w-4 h-4 text-[#1F4A34]" strokeWidth={1.5} />;
      case 'Input timing':
        return <Calendar className="w-4 h-4 text-[#1F4A34]" strokeWidth={1.5} />;
      case 'Variety':
        return <Tag className="w-4 h-4 text-[#1F4A34]" strokeWidth={1.5} />;
      case 'Harvest':
        return <Wheat className="w-4 h-4 text-[#1F4A34]" strokeWidth={1.5} />;
      case 'Risk mitigation':
      default:
        return <Shield className="w-4 h-4 text-[#1F4A34]" strokeWidth={1.5} />;
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Toast */}
      {toastMessage && (
        <div className="fixed top-20 right-6 z-50 bg-[#1F4A34] text-white text-[13px] font-medium px-4 py-2.5 rounded-full shadow-lg flex items-center gap-2 animate-in fade-in">
          <Check className="w-4 h-4 text-[#E4ECDB]" strokeWidth={2} />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-[24px] font-semibold text-[#17271D]">Advice</h1>
          <p className="text-[16px] text-[#5B665E] mt-0.5">
            For your farm in {settings.sector}, Musanze
          </p>
        </div>
      </div>

      {/* One quiet officer credit, shown once */}
      <div className="flex items-center gap-3 rounded-[14px] px-4 py-3 bg-[#F4F6EF] border border-[rgba(31,74,52,0.08)]">
        <img src={OFFICER_DATA.heroPhoto} alt="" className="w-9 h-9 rounded-full object-cover border border-[rgba(31,74,52,0.10)]" />
        <div className="min-w-0">
          <span className="block text-[16px] font-semibold text-[#17271D]">Advice from Claudine, your officer</span>
          <span className="block text-[16px] text-[#5B665E]">{OFFICER_DATA.profile.roleTitle}</span>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* ========================================================================= */}
      <div className="space-y-8">
          {/* SECTION 1 — "Act this week": SAME 3 photo cards as dashboard */}
          <section className="space-y-4">
            <div>
              <h2 className="text-[17px] font-semibold text-[#17271D]">Act this week</h2>
              <p className="text-[16px] text-[#5B665E]">
                Your officer's advice for the warnings active in your area
              </p>
            </div>

            {filteredActThisWeek.length === 0 ? (
              <div className="p-6 bg-[#FBFCF8] rounded-[16px] border border-[rgba(31,74,52,0.08)] text-center text-[12.5px] text-[#5B665E]">
                Nothing coming up.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {filteredActThisWeek.map((advisory) => {
                  const isSaved = savedItemIds.includes(advisory.id);
                  return (
                    <div
                      key={advisory.id}
                      onClick={() => onSelectAdvisory(advisory)}
                      className="bg-[#FBFCF8] rounded-[16px] p-3.5 border border-[rgba(31,74,52,0.10)] shadow-[0_2px_12px_rgba(31,74,52,0.05)] flex flex-col justify-between hover:border-[rgba(31,74,52,0.22)] transition-all group cursor-pointer"
                    >
                      <div>
                        {/* Photo Inset Top with 12px radius */}
                        <div className="relative w-full h-[150px] rounded-[12px] overflow-hidden mb-3.5 bg-[#E4ECDB]/40">
                          <img
                            src={advisory.image}
                            alt={advisory.crop}
                            className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />

                          {/* Cream chip over photo bottom-left */}
                          <div className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-full bg-[#FBFCF8]/95 backdrop-blur-xs text-[11px] font-medium text-[#17271D] border border-[rgba(31,74,52,0.12)] shadow-xs">
                            {advisory.badgeLabel}
                          </div>

                          {/* Bookmark Save icon top-right */}
                          <button
                            type="button"
                            onClick={(e) => handleSaveToggle(advisory.id, e)}
                            className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center backdrop-blur-md shadow-xs transition-colors cursor-pointer ${
                              isSaved
                                ? 'bg-[#3E8E55] text-white'
                                : 'bg-white/80 text-[#17271D] hover:bg-white'
                            }`}
                            title={isSaved ? 'Remove bookmark' : 'Save advisory'}
                          >
                            <Bookmark className="w-3.5 h-3.5" strokeWidth={1.5} />
                          </button>
                        </div>

                        {/* What may happen, then the exact action */}
                        <h3 className="text-[15px] font-semibold text-[#17271D] group-hover:text-[#1F4A34] transition-colors leading-snug">
                          {advisory.oneLineAdvice}
                        </h3>
                        <p className="text-[13px] text-[#1F4A34] font-medium leading-snug mt-1">
                          {advisory.title}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectAdvisory(advisory);
                        }}
                        className="mt-3 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-[#1F4A34] text-white text-[12.5px] font-semibold hover:bg-[#2C6343] transition-colors shadow-xs cursor-pointer"
                      >
                        <span>Show me how</span>
                        <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </section>

          {/* SECTION 2 — Listen and learn */}
          {lessons.length > 0 && (
            <section className="space-y-4">
              <div>
                <h2 className="text-[17px] font-semibold text-[#17271D]">Listen and learn</h2>
                <p className="text-[16px] text-[#5B665E]">Short lessons in Kinyarwanda</p>
              </div>
              <div className="bg-[#FBFCF8] rounded-[16px] border border-[rgba(31,74,52,0.10)] shadow-[0_2px_12px_rgba(31,74,52,0.05)] divide-y divide-[rgba(31,74,52,0.06)] overflow-hidden">
                {lessons.map((l) => {
                  const Icon = FORMAT_ICON[l.format];
                  return (
                    <button
                      key={l.id}
                      type="button"
                      onClick={() => setOpenLesson(l)}
                      className="w-full p-4 flex items-center gap-3.5 text-left hover:bg-[rgba(31,74,52,0.02)] cursor-pointer group"
                    >
                      <span className="w-12 h-12 rounded-full bg-[#1F4A34] text-white flex items-center justify-center flex-shrink-0">
                        {l.format === 'Audio' ? <Play className="w-5 h-5 fill-white" strokeWidth={1.5} /> : <Icon className="w-5 h-5 text-white" strokeWidth={1.5} />}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-[16px] text-[#5B665E]">
                          {l.format} · {l.language}
                        </span>
                        <span className="block text-[16px] font-semibold text-[#17271D] group-hover:text-[#1F4A34]">{l.title}</span>
                        <span className="block text-[16px] text-[#5B665E]">{l.summary}</span>
                      </span>
                      <span className="text-[16px] font-semibold text-[#1F4A34] flex-shrink-0">
                        {l.format === 'Audio' ? `Listen · ${l.length}` : l.length}
                      </span>
                    </button>
                  );
                })}
              </div>
            </section>
          )}
          {/* SECTION 2 — Coming up */}
          <section className="space-y-4">
            <div>
              <h2 className="text-[17px] font-semibold text-[#17271D]">Coming up</h2>
              
            </div>

            {filteredPlanAhead.length === 0 ? (
              <div className="p-6 bg-[#FBFCF8] rounded-[16px] border border-[rgba(31,74,52,0.08)] text-center text-[12.5px] text-[#5B665E]">
                Nothing coming up.
              </div>
            ) : (
              <div className="bg-[#FBFCF8] rounded-[16px] border border-[rgba(31,74,52,0.10)] shadow-[0_2px_12px_rgba(31,74,52,0.05)] divide-y divide-[rgba(31,74,52,0.06)] overflow-hidden">
                {(showAllPlanAhead ? filteredPlanAhead : filteredPlanAhead.slice(0, 2)).map((item) => (
                  <div key={item.id} className="p-4 flex items-center gap-3.5 min-w-0">
                    <div className="w-9 h-9 rounded-full bg-[#E4ECDB] border border-[rgba(31,74,52,0.12)] flex items-center justify-center flex-shrink-0">
                      {getPlanIcon(item.category)}
                    </div>
                    <div className="min-w-0 flex-1">
                      <span className="block text-[16px] font-semibold text-[#17271D] leading-snug">{item.title}</span>
                      <span className="block text-[16px] font-bold text-[#1F4A34] mt-1">{formatPlanDue(item.due)}</span>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); onSelectAdvisory(planAheadToAdvisory(item)); }}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-[#1F4A34] text-white text-[16px] font-semibold hover:bg-[#2C6343] transition-colors shadow-xs cursor-pointer flex-shrink-0"
                    >
                      <span>Show me how</span>
                    </button>
                  </div>
                ))}
              </div>
            )}
            {!showAllPlanAhead && filteredPlanAhead.length > 2 && (
              <button type="button" onClick={() => setShowAllPlanAhead(true)} className="mt-3 text-[16px] font-semibold text-[#1F4A34] hover:underline cursor-pointer">See all tasks</button>
            )}
          </section>

      </div>

      {/* One quiet line at the bottom */}
      <div className="text-[16px] text-[#5B665E]">
        {settings.isSmsStopped || settings.alertChannel === 'In-app only' ? (
          <span>You get advice in app only</span>
        ) : (
          <span>You get advice by {settings.alertChannel} in {settings.messageLanguage}</span>
        )}{' '}
        ·{' '}
        <button onClick={onOpenSettingsNotifications} className="font-semibold text-[#1F4A34] hover:underline cursor-pointer">Change</button>
      </div>

      <LessonModal material={openLesson} onClose={() => setOpenLesson(null)} />

    </div>
  );
};
