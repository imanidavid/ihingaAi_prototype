import React from 'react';
import { ArrowRight, CheckCircle2 } from 'lucide-react';
import { CropAdvisory, WarningItem } from '../types';
import { RISK_LEVEL_COLORS, farmerRiskWord } from '../data/musanzeData';

interface CropAdvisoriesSectionProps {
  /** The farmer's advice, already sorted by urgency. */
  advisories: CropAdvisory[];
  /** Every warning in the store; the linked warning gives the risk word and colour. */
  warnings: WarningItem[];
  onSelectAdvisory: (advisory: CropAdvisory) => void;
  onViewAll?: () => void;
  /** How many to show on the home screen (2–3). */
  limit?: number;
}

/**
 * The farmer's one action list: every active alert that has something to do, in plain words.
 * An alert without an action is left out — it would only worry the farmer.
 */
export const CropAdvisoriesSection: React.FC<CropAdvisoriesSectionProps> = ({
  advisories,
  warnings,
  onSelectAdvisory,
  onViewAll,
  limit = 3,
}) => {
  const shown = advisories.slice(0, limit);

  return (
    <section className="space-y-4">
      {/* Section header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-[20px] font-semibold text-[#17271D]">What to do today</h2>
          <p className="text-[15px] text-[#5B665E]">For your crops. Most urgent first.</p>
        </div>
        {onViewAll && advisories.length > shown.length && (
          <button
            onClick={onViewAll}
            className="text-[12px] font-medium text-[#1F4A34] hover:underline flex items-center gap-0.5 cursor-pointer"
          >
            <span>See all</span>
            <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
          </button>
        )}
      </div>

      {shown.length === 0 && (
        <div className="bg-[#FBFCF8] rounded-[16px] border border-[rgba(31,74,52,0.10)] shadow-[0_2px_12px_rgba(31,74,52,0.05)] p-8 flex flex-col items-center text-center gap-2">
          <div className="w-10 h-10 rounded-full bg-[#E4ECDB] border border-[rgba(31,74,52,0.12)] flex items-center justify-center">
            <CheckCircle2 className="w-4 h-4 text-[#1F4A34]" strokeWidth={1.5} />
          </div>
          <p className="text-[13px] text-[#5B665E]">Nothing to do right now. We will tell you when that changes.</p>
        </div>
      )}

      {/* One card per action */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {shown.map((advisory) => {
          const warning = warnings.find((w) => w.id === advisory.linkedWarningId);
          const level = warning?.severity ?? 'Low';
          return (
            <div
              key={advisory.id}
              onClick={() => onSelectAdvisory(advisory)}
              className="bg-[#FBFCF8] rounded-[16px] p-3.5 border border-[rgba(31,74,52,0.10)] shadow-[0_2px_12px_rgba(31,74,52,0.05)] flex flex-col hover:border-[rgba(31,74,52,0.22)] transition-all group cursor-pointer"
            >
              {/* Photo with the crop name and the risk word */}
              <div className="relative w-full h-[150px] rounded-[12px] overflow-hidden mb-3.5 bg-[#E4ECDB]/40">
                <img
                  src={advisory.image}
                  alt={advisory.crop}
                  className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />

                {/* Traffic-light risk word */}
                <div className="absolute top-2.5 left-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#FBFCF8]/95 backdrop-blur-xs text-[11px] font-semibold text-[#17271D] border border-[rgba(31,74,52,0.12)] shadow-xs">
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ backgroundColor: RISK_LEVEL_COLORS[level] }}
                  />
                  {farmerRiskWord(level)}
                </div>

                {/* Crop name */}
                <div className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-full bg-[#FBFCF8]/95 backdrop-blur-xs text-[11px] font-medium text-[#17271D] border border-[rgba(31,74,52,0.12)] shadow-xs">
                  {advisory.crop}
                </div>
              </div>

              {/* What may happen, then the exact action */}
              <h3 className="text-[15px] font-semibold text-[#17271D] leading-snug">
                {advisory.oneLineAdvice}
              </h3>
              <p className="mt-1 text-[13px] text-[#1F4A34] font-medium leading-snug">
                {advisory.title}
              </p>

              {/* One clear button */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectAdvisory(advisory);
                }}
                className="mt-3 inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-[#1F4A34] text-white text-[12.5px] font-semibold hover:bg-[#2C6343] transition-colors shadow-xs group-hover:scale-[1.01] cursor-pointer"
              >
                <span>Show me how</span>
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
};
