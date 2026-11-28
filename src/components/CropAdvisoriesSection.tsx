import React from 'react';
import { ArrowRight, ChevronRight } from 'lucide-react';
import { CropAdvisory } from '../types';

interface CropAdvisoriesSectionProps {
  /** The farmer's most urgent advice, already sorted by urgency. */
  advisories: CropAdvisory[];
  onSelectAdvisory: (advisory: CropAdvisory) => void;
  onViewAll?: () => void;
  /** How many to show on the home screen (2–3). */
  limit?: number;
}

/**
 * The farmer's best section: plain, actionable advice with a photo. Only the most urgent
 * 2–3 pieces are shown. Officer-only detail (windows, stats, progress) is left off.
 */
export const CropAdvisoriesSection: React.FC<CropAdvisoriesSectionProps> = ({
  advisories,
  onSelectAdvisory,
  onViewAll,
  limit = 3,
}) => {
  const shown = advisories.slice(0, limit);

  return (
    <section className="space-y-4">
      {/* Section Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-[16px] font-semibold text-[#17271D]">Crop advisories</h2>
          <p className="text-[12px] text-[#5B665E]">What to do for your crops right now</p>
        </div>
        {onViewAll && advisories.length > shown.length && (
          <button
            onClick={onViewAll}
            className="text-[12px] font-medium text-[#1F4A34] hover:underline flex items-center gap-0.5 cursor-pointer"
          >
            <span>View all</span>
            <ChevronRight className="w-3.5 h-3.5" strokeWidth={1.5} />
          </button>
        )}
      </div>

      {shown.length === 0 && (
        <div className="bg-[#FBFCF8] rounded-[16px] border border-[rgba(31,74,52,0.10)] shadow-[0_2px_12px_rgba(31,74,52,0.05)] p-8 flex flex-col items-center text-center gap-2">
          <div className="w-10 h-10 rounded-full bg-[#E4ECDB] border border-[rgba(31,74,52,0.12)] flex items-center justify-center">
            <ArrowRight className="w-4 h-4 text-[#1F4A34]" strokeWidth={1.5} />
          </div>
          <p className="text-[13px] text-[#5B665E]">No crop advice right now. You will see it here when there is a warning.</p>
        </div>
      )}

      {/* Photo cards: one per piece of advice */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {shown.map((advisory) => (
          <div
            key={advisory.id}
            onClick={() => onSelectAdvisory(advisory)}
            className="bg-[#FBFCF8] rounded-[16px] p-3.5 border border-[rgba(31,74,52,0.10)] shadow-[0_2px_12px_rgba(31,74,52,0.05)] flex flex-col hover:border-[rgba(31,74,52,0.22)] transition-all group cursor-pointer"
          >
            {/* Photo Inset Top with 12px radius */}
            <div className="relative w-full h-[150px] rounded-[12px] overflow-hidden mb-3.5 bg-[#E4ECDB]/40">
              <img
                src={advisory.image}
                alt={advisory.crop}
                className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-300"
              />
              {/* Soft gradient overlay at bottom of photo for chip contrast */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent pointer-events-none" />

              {/* Cream chip over photo bottom-left */}
              <div className="absolute bottom-2.5 left-2.5 px-2.5 py-1 rounded-full bg-[#FBFCF8]/95 backdrop-blur-xs text-[11px] font-medium text-[#17271D] border border-[rgba(31,74,52,0.12)] shadow-xs">
                {advisory.badgeLabel}
              </div>
            </div>

            {/* Title row with circular 32px dark green arrow button */}
            <div className="flex items-start justify-between gap-2 mb-1.5">
              <h3 className="text-[15px] font-semibold text-[#17271D] group-hover:text-[#1F4A34] transition-colors leading-snug">
                {advisory.title}
              </h3>
              <button
                type="button"
                aria-label="Open detail"
                onClick={(e) => {
                  e.stopPropagation();
                  onSelectAdvisory(advisory);
                }}
                className="w-8 h-8 rounded-full bg-[#1F4A34] text-white flex items-center justify-center hover:bg-[#2C6343] transition-colors flex-shrink-0 shadow-xs group-hover:scale-105"
              >
                <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
              </button>
            </div>

            {/* One line advice */}
            <p className="text-[12.5px] text-[#5B665E] leading-relaxed">{advisory.oneLineAdvice}</p>
          </div>
        ))}
      </div>
    </section>
  );
};
