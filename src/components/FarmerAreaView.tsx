import React from 'react';
import { ArrowLeft, MapPin } from 'lucide-react';
import { RiskLevel, SectorRainForecast, StationReading, WarningItem } from '../types';
import { MusanzeRiskMapCard } from './MusanzeRiskMapCard';
import { RISK_LEVEL_COLORS, farmerRiskWord } from '../data/musanzeData';

interface FarmerAreaViewProps {
  sector: string;
  riskLevel: RiskLevel;
  warnings: WarningItem[];
  forecastRisk: Record<string, RiskLevel>;
  rainForecasts: SectorRainForecast[];
  stationReadings: StationReading[];
  onBack: () => void;
}

/**
 * The map lives here, behind the home screen's "See my area" link. It keeps the sector
 * boundaries, legend and map credit off the farmer's home screen.
 */
export const FarmerAreaView: React.FC<FarmerAreaViewProps> = ({
  sector,
  riskLevel,
  warnings,
  forecastRisk,
  rainForecasts,
  stationReadings,
  onBack,
}) => {
  return (
    <div className="space-y-6">
      <div>
        <button
          type="button"
          onClick={onBack}
          className="inline-flex items-center gap-1.5 text-[12px] font-medium text-[#1F4A34] hover:underline cursor-pointer mb-2"
        >
          <ArrowLeft className="w-3.5 h-3.5" strokeWidth={1.5} />
          <span>Back to home</span>
        </button>
        <div className="flex flex-wrap items-center gap-2">
          <h1 className="text-[24px] font-semibold text-[#17271D]">My area</h1>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#E4ECDB] text-[#17271D] text-[11px] font-semibold border border-[rgba(31,74,52,0.10)]">
            <MapPin className="w-3.5 h-3.5 text-[#1F4A34]" strokeWidth={1.5} />
            {sector}
          </span>
          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#FBFCF8] text-[#17271D] text-[11px] font-semibold border border-[rgba(31,74,52,0.10)]">
            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: RISK_LEVEL_COLORS[riskLevel] }} />
            {farmerRiskWord(riskLevel)}
          </span>
        </div>
        <p className="text-[13px] text-[#5B665E] mt-1">The risk around {sector} and the sectors next to it.</p>
      </div>

      <MusanzeRiskMapCard
        warnings={warnings}
        forecastRisk={forecastRisk}
        rainForecasts={rainForecasts}
        stationReadings={stationReadings}
        homeSector={sector}
      />
    </div>
  );
};
