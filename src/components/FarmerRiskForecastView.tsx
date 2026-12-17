import React, { useMemo } from 'react';
import { ArrowRight, CloudRainWind, Sprout, Sun, Thermometer } from 'lucide-react';
import { CropAdvisory, RiskLevel, SectorRainForecast, ThresholdRuleItem } from '../types';
import {
  CropRiskMatrixRow,
  RISK_LEVEL_COLORS,
  RISK_LEVEL_WEIGHT,
  computeHazardCards,
  cropRowLevel,
  farmerCropRiskLines,
  farmerRiskWord,
} from '../data/musanzeData';

interface FarmerRiskForecastViewProps {
  sector: string;
  rainForecasts: SectorRainForecast[];
  thresholdRules: ThresholdRuleItem[];
  /** The farmer's crops in their sector, from the crop risk model. */
  cropRisk: CropRiskMatrixRow[];
  /** Officer advice visible to this farmer. */
  advisories: CropAdvisory[];
  onSelectAdvisory: (advisory: CropAdvisory) => void;
}

const WEATHER_ICON = { rain: CloudRainWind, dry: Sun, temp: Thermometer } as const;

const RiskWord: React.FC<{ level: RiskLevel }> = ({ level }) => {
  const color = RISK_LEVEL_COLORS[level];
  return (
    <span
      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[13px] font-bold border whitespace-nowrap"
      style={{ backgroundColor: `${color}26`, color: '#17271D', borderColor: `${color}66` }}
    >
      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />
      {farmerRiskWord(level)}
    </span>
  );
};

/**
 * Farmer risk forecast: one question, "Is bad weather coming, and which of my crops is at risk?"
 * The day-by-day rain stays on the home screen; the chart, sector ranking and matrix are for officers.
 */
export const FarmerRiskForecastView: React.FC<FarmerRiskForecastViewProps> = ({
  sector,
  rainForecasts,
  thresholdRules,
  cropRisk,
  advisories,
  onSelectAdvisory,
}) => {
  const weather = useMemo(
    () => computeHazardCards(sector, thresholdRules, rainForecasts, 10).filter((c) => c.id !== 'total'),
    [sector, thresholdRules, rainForecasts]
  );
  const crops = useMemo(
    () => [...cropRisk].sort((a, b) => RISK_LEVEL_WEIGHT[cropRowLevel(b)] - RISK_LEVEL_WEIGHT[cropRowLevel(a)]),
    [cropRisk]
  );

  return (
    <div className="space-y-6 pb-20 max-w-3xl">
      <div>
        <h1 className="text-[24px] font-semibold text-[#17271D]">Risk forecast</h1>
        <p className="text-[14px] text-[#5B665E] mt-0.5">{sector} · next 10 days</p>
      </div>

      {/* Weather: one line per danger */}
      <section className="bg-[#FBFCF8] rounded-[16px] p-5 border border-[rgba(31,74,52,0.10)] shadow-[0_2px_12px_rgba(31,74,52,0.05)]">
        <h2 className="text-[18px] font-semibold text-[#17271D] mb-3">Weather</h2>
        {weather.length === 0 ? (
          <p className="text-[15px] text-[#5B665E]">No forecast for {sector} yet.</p>
        ) : (
          <ul className="divide-y divide-[rgba(31,74,52,0.08)]">
            {weather.map((w) => {
              const Icon = WEATHER_ICON[w.id as keyof typeof WEATHER_ICON];
              const level = w.level ?? 'Low';
              return (
                <li key={w.id} className="flex items-center gap-4 py-3.5">
                  <span className="w-12 h-12 rounded-full bg-[#E4ECDB] flex items-center justify-center flex-shrink-0">
                    <Icon className="w-7 h-7 text-[#1F4A34]" strokeWidth={1.5} />
                  </span>
                  <span className="flex-1 text-[16px] font-semibold text-[#17271D]">{w.farmerText}</span>
                  <RiskWord level={level} />
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {/* Crops: worst first, plain reason, the officer's advice one tap away */}
      <section className="bg-[#FBFCF8] rounded-[16px] p-5 border border-[rgba(31,74,52,0.10)] shadow-[0_2px_12px_rgba(31,74,52,0.05)]">
        <h2 className="text-[18px] font-semibold text-[#17271D] mb-3">Your crops</h2>
        {crops.length === 0 ? (
          <p className="text-[15px] text-[#5B665E]">Add your crops in Settings to see their risk.</p>
        ) : (
          <div className="space-y-3">
            {crops.map((row) => {
              const level = cropRowLevel(row);
              const color = RISK_LEVEL_COLORS[level];
              const lines = farmerCropRiskLines(row);
              const advice = advisories.find((a) => a.crop === row.crop);
              return (
                <div
                  key={row.crop}
                  className="rounded-[14px] p-4 border border-[rgba(31,74,52,0.10)] border-l-[6px]"
                  style={{ borderLeftColor: color, backgroundColor: level === 'Low' ? '#FFFFFF' : `${color}14` }}
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="flex items-center gap-2.5">
                      <Sprout className="w-6 h-6 text-[#1F4A34]" strokeWidth={1.5} />
                      <span className="text-[17px] font-semibold text-[#17271D]">{row.crop}</span>
                    </span>
                    <RiskWord level={level} />
                  </div>
                  <ul className="mt-2 space-y-1 pl-[34px]">
                    {lines.length === 0 ? (
                      <li className="text-[15px] text-[#5B665E]">No danger in the next 10 days.</li>
                    ) : (
                      lines.map((l) => (
                        <li key={l.hazard} className="text-[15px] text-[#17271D] leading-snug">
                          {l.text}
                        </li>
                      ))
                    )}
                  </ul>
                  {advice && lines.length > 0 && (
                    <button
                      type="button"
                      onClick={() => onSelectAdvisory(advice)}
                      className="mt-3 ml-[34px] inline-flex items-center gap-1.5 px-4 py-2.5 rounded-full bg-[#1F4A34] text-white text-[14px] font-semibold hover:bg-[#2C6343] transition-all shadow-xs cursor-pointer active:scale-98"
                    >
                      <span>What should I do?</span>
                      <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
