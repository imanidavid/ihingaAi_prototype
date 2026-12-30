import React, { useMemo } from 'react';
import { Droplets, LineChart, Ruler, Scale } from 'lucide-react';
import { ReportItem, WarningItem } from '../types';
import {
  FORECAST_HIT_MM,
  FORECAST_HIT_SHARE,
  FORECAST_VS_OBSERVED,
  LONG_HORIZON_ACCURACY,
  RISK_LEVEL_COLORS,
  WET_DAY_MM,
  computeForecastSkill,
  computeReportValidation,
  computeWarningHitRate,
  computeWetDayBias,
  forecastHeroImg,
  isWarningTooEarly,
} from '../data/musanzeData';
import { CARD_CLASS } from './coop/CoopUi';
import { PageHero } from './PageHero';
import { ForecastObservedChart } from './research/ForecastObservedChart';
import { ResultMark } from './research/ResultMark';

type Icon = React.ComponentType<{ className?: string; strokeWidth?: number }>;

interface ResearcherModelViewProps {
  warnings: WarningItem[];
  reports: ReportItem[];
}

const Heading: React.FC<{ id: string; title: string; about: string }> = ({ id, title, about }) => (
  <div>
    <h2 id={id} className="text-[19px] font-semibold text-[#17271D]">{title}</h2>
    <p className="text-[13.5px] text-[#5B665E]">{about}</p>
  </div>
);

const Bar: React.FC<{ pct: number; isExample?: boolean }> = ({ pct, isExample }) => (
  <div className="h-2.5 rounded-full bg-[rgba(31,74,52,0.12)] overflow-hidden">
    <div className={`h-full rounded-full ${isExample ? 'bg-[#3E8E55]/40' : 'bg-[#3E8E55]'}`} style={{ width: `${pct}%` }} />
  </div>
);

const Fact: React.FC<{ icon: Icon; value: string; children: React.ReactNode }> = ({ icon: FIcon, value, children }) => (
  <li className="py-4 flex items-start gap-3">
    <span className="w-10 h-10 rounded-full bg-[#E4ECDB] text-[#1F4A34] flex items-center justify-center flex-shrink-0">
      <FIcon className="w-5 h-5" strokeWidth={1.5} />
    </span>
    <span className="min-w-0">
      <span className="block text-[17px] font-semibold text-[#17271D] leading-snug">{value}</span>
      <span className="block text-[14px] text-[#5B665E]">{children}</span>
    </span>
  </li>
);

/** "2.1 mm too little" / "2.1 mm too much" / "about right" */
const biasWords = (mm: number) => (Math.abs(mm) < 0.5 ? 'about right' : `${Math.abs(mm)} mm too ${mm < 0 ? 'little' : 'much'}`);
const dayMonth = (dmy: string) => dmy.slice(0, 5);

/**
 * Model performance: how far off the forecast is and when, how far ahead to trust it, whether the
 * warnings came true, and whether farmers' reports agree. The list of recent mistakes is on the dashboard.
 */
export const ResearcherModelView: React.FC<ResearcherModelViewProps> = ({ warnings, reports }) => {
  const skill = useMemo(() => computeForecastSkill(FORECAST_VS_OBSERVED), []);
  const bias = useMemo(() => computeWetDayBias(FORECAST_VS_OBSERVED), []);
  const hitRate = useMemo(() => computeWarningHitRate(warnings), [warnings]);
  const validation = useMemo(() => computeReportValidation(reports), [reports]);

  const bySector = useMemo(() => {
    const map = new Map<string, { used: number; matched: number }>();
    validation.reports.forEach((r) => {
      const row = map.get(r.sector) || { used: 0, matched: 0 };
      map.set(r.sector, { used: row.used + 1, matched: row.matched + (r.isConsistent ? 1 : 0) });
    });
    return Array.from(map.entries());
  }, [validation]);
  const sectorsThatDiffer = bySector.filter(([, r]) => r.matched < r.used).sort((a, b) => a[1].matched / a[1].used - b[1].matched / b[1].used);
  const sectorsThatAgree = bySector.length - sectorsThatDiffer.length;

  const isWeakOnWetDays = bias.wetDays > 0 && Math.abs(bias.wetBiasMm) >= 2 && Math.abs(bias.otherBiasMm) < 1;
  const first = FORECAST_VS_OBSERVED[0].date;
  const last = FORECAST_VS_OBSERVED[FORECAST_VS_OBSERVED.length - 1].date;

  // The daily check compares with the forecast made the day before, so it says nothing about 10 days ahead
  const horizons = [
    { horizon: 'Tomorrow', pct: skill.pct, basis: `Right on ${skill.hits} of the last ${skill.days} days, Kinigi rain gauge`, illustrative: false },
    ...LONG_HORIZON_ACCURACY,
  ];

  return (
    <div className="space-y-6">
      <PageHero
        badge="Model performance"
        badgeIcon={LineChart}
        title={
          isWeakOnWetDays
            ? `The forecast is good on normal days, but says too ${bias.wetBiasMm < 0 ? 'little' : 'much'} rain on wet days.`
            : `The forecast usually misses by ${skill.meanAbsErrorMm} mm a day.`
        }
        subtitle="Here you check the forecast and the warnings against what really happened. All results are simulated."
        image={forecastHeroImg}
        imageAlt="Misty farm hills at dawn"
      />

      <section className={`${CARD_CLASS} p-5 md:p-6`} aria-labelledby="model-rain">
        <Heading
          id="model-rain"
          title="Did the rain fall as we said?"
          about={`Kinigi rain gauge, ${dayMonth(first)} to ${last}. A day is right when we miss by ${FORECAST_HIT_MM} mm or less, or by ${FORECAST_HIT_SHARE * 100}% or less.`}
        />
        <div className="mt-4 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-8">
            <ForecastObservedChart data={FORECAST_VS_OBSERVED} />
          </div>
          <ul className="lg:col-span-4 divide-y divide-[rgba(31,74,52,0.08)]">
            <Fact icon={Ruler} value={`Misses by ${skill.meanAbsErrorMm} mm a day`}>
              On average. 9 days in 10 it misses by {skill.nineInTenMm} mm or less.
            </Fact>
            <Fact icon={Droplets} value={`Wet days: ${biasWords(bias.wetBiasMm)}`}>
              {bias.wetDays} days with {WET_DAY_MM} mm or more. On the other {bias.otherDays} days: {biasWords(bias.otherBiasMm)}.
            </Fact>
            <Fact icon={Scale} value={`${skill.observedTotal} mm fell in ${skill.checkedDays} days`}>
              We said {skill.forecastTotal} mm in total.
            </Fact>
          </ul>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className={`${CARD_CLASS} p-5 md:p-6 lg:col-span-7`} aria-labelledby="model-warnings">
          <Heading
            id="model-warnings"
            title="Did the warnings come true?"
            about={`Farmers' reports say ${hitRate.confirmed} of ${hitRate.total} did. "Seen" means the farmer confirmed the warning.`}
          />
          <ul className="mt-2 divide-y divide-[rgba(31,74,52,0.08)]">
            {warnings.map((w) => {
              const result = w.confirmedByReports ? 'right' : isWarningTooEarly(w) ? 'early' : 'wrong';
              return (
                <li key={w.id} className="py-3.5 flex items-start gap-3">
                  <ResultMark result={result} />
                  <div className="min-w-0 flex-1 sm:flex sm:items-start sm:justify-between sm:gap-4">
                    <div className="min-w-0">
                      <p className="text-[15px] font-semibold text-[#17271D]">{w.title}</p>
                      <p className="text-[13.5px] text-[#5B665E]">
                        <span className="inline-block w-2.5 h-2.5 mr-1.5 rounded-full" style={{ backgroundColor: RISK_LEVEL_COLORS[w.severity] }} aria-hidden="true" />
                        {w.severity} · {w.affectedArea} · {w.status === 'Active' ? 'active now' : `ended ${w.endedDate || ''}`}
                      </p>
                    </div>
                    <p className="mt-1 sm:mt-0 sm:text-right text-[14px] font-semibold text-[#17271D] flex-shrink-0">
                      {result === 'right' ? 'Came true' : result === 'early' ? 'Too early to tell' : 'No sign it happened'}
                      {!!w.totalSent && !!w.totalAcknowledged && (
                        <span className="block text-[13.5px] font-normal text-[#5B665E] tabular-nums">Seen by {w.acknowledgedPct ?? 0}%</span>
                      )}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <div className="lg:col-span-5 space-y-6">
          <section className={`${CARD_CLASS} p-5 md:p-6`} aria-labelledby="model-ahead">
            <Heading id="model-ahead" title="How far ahead can you trust it?" about="How often the forecast was right." />
            <ul className="mt-4 space-y-4">
              {horizons.map((h) => (
                <li key={h.horizon} className="space-y-1.5">
                  <p className="flex items-baseline justify-between gap-3 text-[15px] font-semibold text-[#17271D]">
                    <span>
                      {h.horizon}
                      {h.illustrative && <span className="font-normal text-[13.5px] text-[#5B665E]"> · illustrative</span>}
                    </span>
                    <span className="tabular-nums">{h.pct}%</span>
                  </p>
                  <Bar pct={h.pct} isExample={h.illustrative} />
                  <p className="text-[13.5px] text-[#5B665E]">{h.basis}</p>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-[13.5px] text-[#5B665E]">Only “Tomorrow” is checked against the gauge. The others are examples: this prototype has no past seasons.</p>
          </section>

          <section className={`${CARD_CLASS} p-5 md:p-6`} aria-labelledby="model-reports">
            <Heading
              id="model-reports"
              title="Do farmers' reports agree?"
              about={`${validation.matched} of ${validation.used} rain and flood reports agree with the forecast for that day and sector.`}
            />
            <ul className="mt-4 space-y-4">
              {sectorsThatDiffer.map(([sector, r]) => (
                <li key={sector} className="space-y-1.5">
                  <p className="flex items-baseline justify-between gap-3 text-[15px] font-semibold text-[#17271D]">
                    {sector}
                    <span className="tabular-nums">
                      {r.matched} of {r.used}
                    </span>
                  </p>
                  <Bar pct={(r.matched / r.used) * 100} />
                </li>
              ))}
              {sectorsThatAgree > 0 && (
                <li className="flex items-center gap-3 text-[14.5px] text-[#17271D]">
                  <ResultMark result="right" />
                  {sectorsThatDiffer.length > 0 ? `In the other ${sectorsThatAgree} sectors with reports, all agree.` : `In all ${sectorsThatAgree} sectors with reports, all agree.`}
                </li>
              )}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
};
