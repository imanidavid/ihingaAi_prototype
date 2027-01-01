import React from 'react';
import { CloudRain } from 'lucide-react';
import { CropAdvisory, SectorRainForecast, ThresholdRuleItem } from '../types';
import { CropRiskMatrixRow, forecastHeroImg } from '../data/musanzeData';
import { CropActionList, WeatherFacts, useFarmerForecast } from './FarmerForecastParts';
import { HeroListenButton, PageHero } from './PageHero';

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

/**
 * Farmer risk forecast. The heading is the answer ("Heavy rain is coming tomorrow"), then what to do
 * for each crop, most at risk first, with the rest of the weather as one short list beside it.
 */
export const FarmerRiskForecastView: React.FC<FarmerRiskForecastViewProps> = ({
  sector,
  rainForecasts,
  thresholdRules,
  cropRisk,
  advisories,
  onSelectAdvisory,
}) => {
  const forecast = useFarmerForecast(sector, thresholdRules, rainForecasts);
  const hasWeather = forecast.weather.length > 0;

  return (
    <div className="space-y-8 pb-20">
      <PageHero
        badge="Risk forecast"
        badgeIcon={CloudRain}
        title={forecast.headline}
        subtitle={forecast.purpose}
        image={forecastHeroImg}
        imageAlt="Misty farm hills at dawn"
      >
        <HeroListenButton text={forecast.listenText} />
      </PageHero>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-8 xl:gap-6">
        <section aria-labelledby="forecast-crops" className={`flex flex-col ${hasWeather ? 'xl:col-span-2' : 'xl:col-span-3'}`}>
          <div className="mb-4">
            <h2 id="forecast-crops" className="text-[20px] font-semibold text-[#17271D]">What to do for your crops</h2>
            <p className="text-[15px] text-[#5B665E]">Most urgent first.</p>
          </div>
          <CropActionList rows={cropRisk} advisories={advisories} onOpen={onSelectAdvisory} />
        </section>

        {hasWeather && (
          <section aria-labelledby="forecast-weather" className="flex flex-col">
            <div className="mb-4">
              <h2 id="forecast-weather" className="text-[20px] font-semibold text-[#17271D]">The weather</h2>
              <p className="text-[15px] text-[#5B665E]">In the next 10 days.</p>
            </div>
            <WeatherFacts forecast={forecast} className="flex-1" />
          </section>
        )}
      </div>
    </div>
  );
};
