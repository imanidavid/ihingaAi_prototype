import React from 'react';
import { ArrowRight, Leaf } from 'lucide-react';
import { farmerRiskWord, heroImg, MUSANZE_RECORD } from '../data/musanzeData';
import { RiskLevel } from '../types';

interface HeroBannerProps {
  riskLevel?: RiskLevel;
  /** Farmer's first name and sector, and the weather line computed from the forecast. */
  firstName: string;
  sector: string;
  /** The one headline: what is happening, e.g. "Heavy rain expected Tuesday." */
  headline: string;
  /** The one plain action, e.g. "Spray today or Monday. Do not spray on Tuesday." */
  actionSentence: string;
  /** The single button's label. */
  actionLabel: string;
  onAction: () => void;
}

/**
 * The farmer home screen's single, dominant card: one headline, one plain action sentence and
 * one button. Everything else on the dashboard is secondary to this.
 */
export const HeroBanner: React.FC<HeroBannerProps> = ({
  riskLevel,
  firstName,
  sector,
  headline,
  actionSentence,
  actionLabel,
  onAction,
}) => {
  const lvl = riskLevel || MUSANZE_RECORD.riskLevel;
  const chipClass =
    lvl === 'Critical'
      ? 'bg-[#C93B3B] text-white'
      : lvl === 'High'
      ? 'bg-[#D9772F] text-white'
      : lvl === 'Watch'
      ? 'bg-[#D9A032] text-[#17271D]'
      : 'bg-[#3E8E55] text-white';

  return (
    <div className="relative w-full rounded-[16px] overflow-hidden shadow-[0_2px_12px_rgba(31,74,52,0.08)] bg-gradient-to-r from-[#1F4A34] via-[#24543B] to-[#2C6343] min-h-[240px] flex items-center">
      {/* Right side photo fading into the green gradient */}
      <div className="absolute right-0 top-0 bottom-0 w-[45%] pointer-events-none select-none overflow-hidden">
        <img
          src={heroImg}
          alt="Musanze volcanic terraced farmland"
          className="w-full h-full object-cover object-center"
        />
        {/* Soft gradient blend masks */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#24543B] via-[#24543B]/60 to-transparent" />
        <div className="absolute inset-0 bg-[#1F4A34]/20 mix-blend-multiply" />
      </div>

      {/* Hero Content */}
      <div className="relative z-10 p-6 md:p-8 flex flex-col justify-between h-full max-w-2xl text-white">
        <div>
          {/* Badge */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-xs border border-white/20 text-[12px] font-medium text-white mb-3">
            <Leaf className="w-3.5 h-3.5 text-[#E4ECDB]" strokeWidth={2} />
            <span>
              {MUSANZE_RECORD.districtName} · {MUSANZE_RECORD.season}
            </span>
          </div>

          {/* One headline */}
          <h1 className="text-[26px] md:text-[28px] font-normal text-white leading-tight tracking-tight max-w-xl">
            Good afternoon, {firstName}. {headline}
          </h1>

          {/* One plain action sentence */}
          <p className="mt-2.5 text-[15px] md:text-[17px] text-white/90 leading-snug max-w-xl">
            {actionSentence}
          </p>
        </div>

        {/* One button, plus the current risk as a status chip */}
        <div className="flex flex-wrap items-center gap-3 mt-5">
          <button
            onClick={onAction}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white text-[#17271D] text-[13px] font-semibold hover:bg-[#F4F6EF] transition-all shadow-xs cursor-pointer active:scale-98"
          >
            <span>{actionLabel}</span>
            <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
          </button>
          <span className="inline-flex items-center gap-2 text-[12.5px] text-white/80">
            <span className="text-white/70">Your area:</span>
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold ${chipClass}`}>
              {farmerRiskWord(lvl)}
            </span>
            <span className="text-white/70">{sector} sector</span>
          </span>
        </div>
      </div>
    </div>
  );
};
