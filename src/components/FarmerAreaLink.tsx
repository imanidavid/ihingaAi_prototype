import React from 'react';
import { ArrowRight, MapPin } from 'lucide-react';
import { RiskLevel } from '../types';
import { RISK_LEVEL_COLORS, farmerRiskWord } from '../data/musanzeData';

interface FarmerAreaLinkProps {
  sector: string;
  riskLevel: RiskLevel;
  onOpen: () => void;
}

/**
 * A small home-screen card that replaces the full risk map. The map, legend and map credit
 * live on the "My area" page behind this link.
 */
export const FarmerAreaLink: React.FC<FarmerAreaLinkProps> = ({ sector, riskLevel, onOpen }) => {
  return (
    <div className="bg-[#FBFCF8] rounded-[16px] p-5 border border-[rgba(31,74,52,0.10)] shadow-[0_2px_12px_rgba(31,74,52,0.05)] flex flex-col justify-between h-full">
      <div>
        <div className="flex items-center gap-2 mb-2">
          <MapPin className="w-4 h-4 text-[#1F4A34]" strokeWidth={1.5} />
          <h3 className="text-[16px] font-semibold text-[#17271D]">My area</h3>
        </div>
        <p className="flex items-center gap-2 text-[15px] font-semibold text-[#17271D] leading-snug">
          <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: RISK_LEVEL_COLORS[riskLevel] }} />
          {sector} · {farmerRiskWord(riskLevel)}
        </p>
      </div>
      <button
        type="button"
        onClick={onOpen}
        className="mt-3 self-start inline-flex items-center gap-1 text-[12px] font-medium text-[#1F4A34] hover:underline cursor-pointer"
      >
        <span>See my area</span>
        <ArrowRight className="w-3.5 h-3.5" strokeWidth={1.5} />
      </button>
    </div>
  );
};
