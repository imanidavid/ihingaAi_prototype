import React, { useMemo } from 'react';
import { ArrowRight, CircleCheck, CloudRainWind, Sprout, Sun, Thermometer, TriangleAlert } from 'lucide-react';
import { CropAdvisory, RiskLevel, SectorRainForecast, ThresholdRuleItem } from '../types';
import {
  CROP_IMAGES,
  CropRiskMatrixRow,
  RISK_LEVEL_COLORS,
  RISK_LEVEL_WEIGHT,
  computeHazardCards,
  computeSeasonOnset,
  cropRowLevel,
  daysBeforeNow,
  farmerCropRiskLines,
  farmerForecastHeadline,
  farmerRiskWord,
  formatDayShort,
  plainForecastSource,
} from '../data/musanzeData';

/**
 * The farmer's Risk forecast, shared by the computer page and the phone. It follows W3C's
 * "Making content usable for people with cognitive and learning disabilities": the answer is the
 * heading, what to do is on the page (not behind a tap), dates also say "tomorrow" or how many days
 * are left, text never sits on a photo, and every level is a shape and a word, never only a colour.
 */

type Icon = React.ComponentType<{ className?: string; strokeWidth?: number }>;
const WEATHER_ICON: Record<string, Icon> = { rain: CloudRainWind, dry: Sun, temp: Thermometer };

const CARD = 'bg-[#FBFCF8] rounded-[16px] border border-[rgba(31,74,52,0.10)] shadow-[0_2px_12px_rgba(31,74,52,0.05)]';

/** Everything the page says about the weather, computed once from the sector's forecast. */
export function useFarmerForecast(sector: string, rules: ThresholdRuleItem[], forecasts: SectorRainForecast[]) {
  return useMemo(() => {
    const weather = computeHazardCards(sector, rules, forecasts, 10).filter((c) => c.id !== 'total');
    const onset = computeSeasonOnset(sector, rules, forecasts);
    const daysLeft = -daysBeforeNow(onset.plantBy);
    const planting = {
      title:
        onset.date === null
          ? 'No steady rain yet'
          : onset.inDays === 0
            ? 'Planting rains have started'
            : `Planting rains start ${formatDayShort(onset.date)}`,
      action: onset.date === null ? 'Wait before you plant.' : `Plant by ${formatDayShort(onset.plantBy)}.`,
      /** The days are counted for the farmer, so nobody has to work them out. */
      timeLeft: onset.date !== null && daysLeft > 1 ? `You have ${daysLeft} days.` : null,
    };
    const headline = weather.length === 0 ? `No forecast for ${sector} yet.` : farmerForecastHeadline(weather);
    const purpose = `The next 10 days in ${sector}, and what to do for your crops.`;
    const source = forecasts.find((f) => f.sector === sector)?.source ?? '';
    const spoken = weather.length === 0 ? [] : [...weather.map((w) => `${w.farmerText}.`), `${planting.title}.`, planting.action];
    return { weather, planting, headline, purpose, source, listenText: [headline, ...spoken].join(' ') };
  }, [sector, rules, forecasts]);
}

/** How serious it is: a shape and a word. The colour only repeats them. */
const LevelMark: React.FC<{ level: RiskLevel }> = ({ level }) => (
  <span className="inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#17271D] whitespace-nowrap">
    {level === 'Low' ? (
      <CircleCheck className="w-[18px] h-[18px] text-[#3E8E55]" strokeWidth={2} aria-hidden />
    ) : (
      <TriangleAlert className="w-[18px] h-[18px]" strokeWidth={1.75} fill={RISK_LEVEL_COLORS[level]} aria-hidden />
    )}
    {farmerRiskWord(level)}
  </span>
);

interface CropActionListProps {
  rows: CropRiskMatrixRow[];
  advisories: CropAdvisory[];
  onOpen: (advisory: CropAdvisory) => void;
  /** One column, for the phone. */
  narrow?: boolean;
}

/** One card per crop, most at risk first: how serious, what may happen, what to do. */
export const CropActionList: React.FC<CropActionListProps> = ({ rows, advisories, onOpen, narrow }) => {
  const crops = [...rows].sort((a, b) => RISK_LEVEL_WEIGHT[cropRowLevel(b)] - RISK_LEVEL_WEIGHT[cropRowLevel(a)]);
  if (crops.length === 0) {
    return <p className={`${CARD} p-5 text-[16px] text-[#5B665E]`}>Add your crops in Settings to see their risk.</p>;
  }
  return (
    <ul className={narrow ? 'space-y-3' : 'space-y-4'}>
      {crops.map((row) => {
        const lines = farmerCropRiskLines(row);
        const advice = lines.length > 0 ? advisories.find((a) => a.crop === row.crop) : undefined;
        const img = CROP_IMAGES[row.crop];
        const photo = `rounded-[12px] overflow-hidden bg-[#E4ECDB] flex items-center justify-center shrink-0 ${
          narrow ? 'w-16 h-16' : 'w-20 h-20 sm:w-32 sm:h-32'
        }`;
        const words = (
          <>
            {lines.length === 0 ? (
              <p className="text-[16px] text-[#5B665E] leading-snug">No danger in the next 10 days.</p>
            ) : (
              lines.map((l) => (
                <p key={l.hazard} className="text-[15px] text-[#5B665E] leading-snug">
                  {l.text}
                </p>
              ))
            )}
            {lines.length > 0 && (
              <p className="mt-2 text-[17px] font-semibold text-[#17271D] leading-snug">
                {advice ? advice.title : 'Your officer has not sent advice yet.'}
              </p>
            )}
          </>
        );
        const button = advice && (
          <button
            type="button"
            onClick={() => onOpen(advice)}
            aria-label={`Show me how: ${row.crop}`}
            className={`h-11 px-5 inline-flex items-center justify-center gap-1.5 rounded-full bg-[#1F4A34] text-white text-[15px] font-semibold whitespace-nowrap hover:bg-[#2C6343] transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1F4A34] ${
              narrow ? 'w-full mt-3' : 'w-full sm:w-auto'
            }`}
          >
            <span>Show me how</span>
            <ArrowRight className="w-4 h-4" strokeWidth={1.75} aria-hidden />
          </button>
        );
        const head = (
          <div className={narrow ? 'space-y-1' : 'flex flex-wrap items-center gap-x-4 gap-y-1 mb-1'}>
            <h3 className="text-[18px] font-semibold text-[#17271D] leading-tight">{row.crop}</h3>
            <LevelMark level={cropRowLevel(row)} />
          </div>
        );
        const picture = (
          <span className={photo}>
            {img ? <img src={img} alt="" className="w-full h-full object-cover" /> : <Sprout className="w-7 h-7 text-[#1F4A34]" strokeWidth={1.5} />}
          </span>
        );
        return narrow ? (
          <li key={row.crop} className={`${CARD} p-4`}>
            <div className="flex items-center gap-3 mb-3">
              {picture}
              {head}
            </div>
            {words}
            {button}
          </li>
        ) : (
          <li key={row.crop} className={`${CARD} p-4 flex flex-wrap sm:flex-nowrap items-center gap-4 sm:gap-5`}>
            {picture}
            <div className="flex-1 min-w-0">
              {head}
              {words}
            </div>
            {button}
          </li>
        );
      })}
    </ul>
  );
};

const FactIcon: React.FC<{ icon: Icon }> = ({ icon: I }) => (
  <span className="w-10 h-10 rounded-full bg-[#E4ECDB] border border-[rgba(31,74,52,0.12)] flex items-center justify-center shrink-0">
    <I className="w-[22px] h-[22px] text-[#1F4A34]" strokeWidth={1.5} />
  </span>
);

/** The weather as one list: rain, dry days, heat, and when to plant. */
export const WeatherFacts: React.FC<{ forecast: ReturnType<typeof useFarmerForecast>; className?: string }> = ({ forecast, className = '' }) => (
  <div className={`${CARD} px-5 pb-4 flex flex-col ${className}`}>
    <ul className="flex-1 flex flex-col divide-y divide-[rgba(31,74,52,0.10)]">
      {forecast.weather.map((w) => (
        <li key={w.id} className="flex-1 flex items-center gap-3.5 py-4">
          <FactIcon icon={WEATHER_ICON[w.id] ?? CloudRainWind} />
          <div className="space-y-1">
            <p className="text-[16px] font-semibold text-[#17271D] leading-snug">{w.farmerText}</p>
            <LevelMark level={w.level ?? 'Low'} />
          </div>
        </li>
      ))}
      {/* When to plant is a job with a date, not a danger level */}
      <li className="flex-1 flex items-center gap-3.5 py-4">
        <FactIcon icon={Sprout} />
        <div className="space-y-1">
          <p className="text-[16px] font-semibold text-[#17271D] leading-snug">{forecast.planting.title}</p>
          <p className="text-[15px] text-[#17271D] leading-snug">{forecast.planting.action}</p>
          {forecast.planting.timeLeft && <p className="text-[15px] text-[#5B665E] leading-snug">{forecast.planting.timeLeft}</p>}
        </div>
      </li>
    </ul>
    <p className="pt-3 border-t border-[rgba(31,74,52,0.10)] text-[13px] text-[#5B665E]">{plainForecastSource(forecast.source)}</p>
  </div>
);
