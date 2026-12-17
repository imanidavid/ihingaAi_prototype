import React, { useMemo } from 'react';
import { ArrowRight, CloudRain, CloudRainWind, Sprout, Sun, Thermometer, Volume2 } from 'lucide-react';
import { CropAdvisory, RiskLevel, SectorRainForecast, ThresholdRuleItem } from '../types';
import {
  CROP_IMAGES,
  CropRiskMatrixRow,
  RISK_LEVEL_COLORS,
  RISK_LEVEL_WEIGHT,
  computeHazardCards,
  computeSeasonOnset,
  cropRowLevel,
  farmerCropRiskLines,
  farmerRiskWord,
  forecastHeroImg,
  formatDayShort,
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

type Icon = React.ComponentType<{ className?: string; strokeWidth?: number }>;
const WEATHER_ICON: Record<string, Icon> = { rain: CloudRainWind, dry: Sun, temp: Thermometer };

const RiskWord: React.FC<{ level: RiskLevel; solid?: boolean }> = ({ level, solid }) => {
  const color = RISK_LEVEL_COLORS[level];
  return (
    <span
      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[13px] font-bold border whitespace-nowrap"
      style={
        solid
          ? { backgroundColor: color, color: level === 'Watch' ? '#17271D' : '#FFFFFF', borderColor: color }
          : { backgroundColor: `${color}26`, color: '#17271D', borderColor: `${color}66` }
      }
    >
      {!solid && <span className="w-2 h-2 rounded-full" style={{ backgroundColor: color }} />}
      {farmerRiskWord(level)}
    </span>
  );
};

/** "13 days later than usual" for the onset tile. */
function vsUsual(days: number | null): string | null {
  if (days === null || Math.abs(days) < 3) return null;
  return `${Math.abs(days)} days ${days > 0 ? 'later' : 'earlier'} than usual`;
}

function speak(text: string) {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  window.speechSynthesis.cancel();
  window.speechSynthesis.speak(new SpeechSynthesisUtterance(text));
}

/**
 * Farmer risk forecast. The page says what it is for at the top ("The next 10 days in Kinigi"),
 * answers it in four weather tiles (heavy rain, dry days, heat, planting rains), then shows what
 * that means for each of the farmer's crops, most at risk first, with the officer's advice one tap away.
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
  const onset = useMemo(() => computeSeasonOnset(sector, thresholdRules, rainForecasts), [sector, thresholdRules, rainForecasts]);
  const crops = useMemo(
    () => [...cropRisk].sort((a, b) => RISK_LEVEL_WEIGHT[cropRowLevel(b)] - RISK_LEVEL_WEIGHT[cropRowLevel(a)]),
    [cropRisk]
  );

  const onsetTitle =
    onset.date === null
      ? 'No steady rain yet'
      : onset.inDays === 0
      ? 'Planting rains have started'
      : `Planting rains start ${formatDayShort(onset.date)}`;
  const onsetSub =
    onset.date === null ? 'Wait before you plant.' : `Plant by ${formatDayShort(onset.plantBy)}.`;
  const onsetNote = vsUsual(onset.vsUsualDays);

  const listenText = [`The next 10 days in ${sector}.`, ...weather.map((w) => `${w.farmerText}.`), `${onsetTitle}. ${onsetSub}`].join(' ');

  return (
    <div className="space-y-6 pb-20">
      {/* Hero: what this page is for, answered right away */}
      <section className="relative w-full rounded-[16px] overflow-hidden shadow-[0_2px_12px_rgba(31,74,52,0.08)] bg-gradient-to-r from-[#1F4A34] via-[#24543B] to-[#2C6343]">
        <div className="absolute right-0 top-0 bottom-0 w-[45%] pointer-events-none select-none overflow-hidden">
          <img src={forecastHeroImg} alt="Misty farm hills at dawn" className="w-full h-full object-cover object-center" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#24543B] via-[#24543B]/70 to-transparent" />
          <div className="absolute inset-0 bg-[#1F4A34]/30 mix-blend-multiply" />
        </div>

        <div className="relative z-10 p-6 md:p-8 text-white">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-[12px] font-medium mb-3">
            <CloudRain className="w-3.5 h-3.5 text-[#E4ECDB]" strokeWidth={2} />
            <span>Risk forecast</span>
          </div>
          <h1 className="text-[26px] md:text-[28px] font-normal leading-tight tracking-tight">The next 10 days in {sector}</h1>
          <p className="mt-2 text-[16px] text-white/90 leading-snug max-w-xl">
            What weather is coming, and what it means for your crops.
          </p>
          <button
            type="button"
            onClick={() => speak(listenText)}
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/15 border border-white/25 text-white text-[13px] font-semibold hover:bg-white/25 transition-colors cursor-pointer"
          >
            <Volume2 className="w-4 h-4" strokeWidth={1.75} />
            <span>Listen</span>
          </button>

          {/* Four weather tiles */}
          {weather.length === 0 ? (
            <p className="mt-6 text-[15px] text-white/90">No forecast for {sector} yet.</p>
          ) : (
            <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
              {weather.map((w) => {
                const WIcon = WEATHER_ICON[w.id] ?? CloudRain;
                const level = w.level ?? 'Low';
                const color = RISK_LEVEL_COLORS[level];
                return (
                  <div
                    key={w.id}
                    className="bg-[#FBFCF8] rounded-[14px] p-4 border-t-[5px] flex flex-col gap-3"
                    style={{ borderTopColor: color }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <span className="w-12 h-12 rounded-full bg-[#E4ECDB] flex items-center justify-center">
                        <WIcon className="w-7 h-7 text-[#1F4A34]" strokeWidth={1.5} />
                      </span>
                      <RiskWord level={level} />
                    </div>
                    <span className="text-[17px] font-semibold text-[#17271D] leading-snug">{w.farmerText}</span>
                  </div>
                );
              })}

              {/* Planting rains (season onset): good news or wait, not a risk level */}
              <div className="bg-[#FBFCF8] rounded-[14px] p-4 border-t-[5px] border-t-[#1F4A34] flex flex-col gap-3">
                <span className="w-12 h-12 rounded-full bg-[#E4ECDB] flex items-center justify-center">
                  <Sprout className="w-7 h-7 text-[#1F4A34]" strokeWidth={1.5} />
                </span>
                <div>
                  <span className="block text-[17px] font-semibold text-[#17271D] leading-snug">{onsetTitle}</span>
                  <span className="block text-[15px] font-semibold text-[#1F4A34] mt-1">{onsetSub}</span>
                  {onsetNote && <span className="block text-[13px] text-[#5B665E] mt-0.5">{onsetNote}</span>}
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* Crops: most at risk first, photo, plain reason, the officer's advice one tap away */}
      <section>
        <div className="mb-3">
          <h2 className="text-[20px] font-semibold text-[#17271D]">Your crops</h2>
          <p className="text-[15px] text-[#5B665E]">What this weather means for your farm.</p>
        </div>
        {crops.length === 0 ? (
          <p className="text-[15px] text-[#5B665E]">Add your crops in Settings to see their risk.</p>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {crops.map((row) => {
              const level = cropRowLevel(row);
              const lines = farmerCropRiskLines(row);
              const advice = advisories.find((a) => a.crop === row.crop);
              const img = CROP_IMAGES[row.crop];
              return (
                <div
                  key={row.crop}
                  className="bg-[#FBFCF8] rounded-[16px] overflow-hidden border border-[rgba(31,74,52,0.10)] border-t-[5px] shadow-[0_2px_12px_rgba(31,74,52,0.05)] flex flex-col"
                  style={{ borderTopColor: RISK_LEVEL_COLORS[level] }}
                >
                  <div className="relative h-32 bg-[#E4ECDB]">
                    {img && <img src={img} alt={row.crop} className="w-full h-full object-cover" />}
                    <span className="absolute top-3 right-3">
                      <RiskWord level={level} solid />
                    </span>
                  </div>
                  <div className="p-4 flex flex-col gap-2 flex-1">
                    <span className="text-[18px] font-semibold text-[#17271D]">{row.crop}</span>
                    <ul className="space-y-1 flex-1">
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
                        className="mt-2 w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-[#1F4A34] text-white text-[14px] font-semibold hover:bg-[#2C6343] transition-all shadow-xs cursor-pointer active:scale-98"
                      >
                        <span>What should I do?</span>
                        <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
};
