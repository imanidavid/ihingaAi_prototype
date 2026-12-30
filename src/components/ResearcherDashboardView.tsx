import React, { useMemo } from 'react';
import { ArrowRight, Check, CloudRain, Download, FlaskConical, Hourglass, Lock, MessageSquareText, ShieldCheck, Table2, X } from 'lucide-react';
import { NavView, PermissionId, ReportItem, SectorRainForecast, WarningItem } from '../types';
import {
  FORECAST_VS_OBSERVED,
  computeForecastSkill,
  computeReportValidation,
  computeWarningHitRate,
  forecastDayHit,
  forecastsToCsv,
  formatDayShort,
  heroImg,
  reportTypeLabel,
} from '../data/musanzeData';
import { CARD_CLASS, PRIMARY_BUTTON, SECONDARY_BUTTON } from './coop/CoopUi';
import { PageHero } from './PageHero';

type Icon = React.ComponentType<{ className?: string; strokeWidth?: number }>;

interface ResearcherDashboardViewProps {
  warnings: WarningItem[];
  reports: ReportItem[];
  rainForecasts: SectorRainForecast[];
  permissions: PermissionId[];
  onNavigateView: (view: NavView) => void;
  onExport: (what: string) => void;
}

const IconSpot: React.FC<{ icon: Icon }> = ({ icon: SIcon }) => (
  <span className="w-11 h-11 rounded-full bg-[#E4ECDB] text-[#1F4A34] flex items-center justify-center flex-shrink-0">
    <SIcon className="w-5 h-5" strokeWidth={1.5} />
  </span>
);

/** Right (green tick), wrong (white cross) or too early (hourglass). Never a risk colour. */
const Mark: React.FC<{ result: 'right' | 'wrong' | 'early' }> = ({ result }) => {
  const MIcon = result === 'right' ? Check : result === 'wrong' ? X : Hourglass;
  return (
    <span
      className={`w-7 h-7 rounded-full border flex items-center justify-center flex-shrink-0 ${
        result === 'right' ? 'bg-[#3E8E55] border-[#3E8E55] text-white' : 'bg-white border-[#17271D]/50 text-[#17271D]'
      }`}
    >
      <MIcon className="w-4 h-4" strokeWidth={result === 'early' ? 1.75 : 2.5} />
    </span>
  );
};

/** One check: what was checked, the result, and what went wrong. */
const CheckBlock: React.FC<{ icon: Icon; title: string; result: string; children: React.ReactNode }> = ({ icon, title, result, children }) => (
  <div className="py-5 flex items-start gap-4">
    <IconSpot icon={icon} />
    <div className="min-w-0 flex-1">
      <h3 className="text-[14px] text-[#5B665E]">{title}</h3>
      <p className="text-[17px] font-semibold text-[#17271D] leading-snug">{result}</p>
      <div className="mt-3 space-y-2 text-[14px] text-[#17271D]">{children}</div>
    </div>
  </div>
);

/**
 * Research desk: how well the system works, and above all where it went wrong, then the data to take.
 * Averages, the chart and every warning are on Model performance; they are not repeated here.
 */
export const ResearcherDashboardView: React.FC<ResearcherDashboardViewProps> = ({
  warnings,
  reports,
  rainForecasts,
  permissions,
  onNavigateView,
  onExport,
}) => {
  const skill = useMemo(() => computeForecastSkill(FORECAST_VS_OBSERVED), []);
  const hitRate = useMemo(() => computeWarningHitRate(warnings), [warnings]);
  const validation = useMemo(() => computeReportValidation(reports), [reports]);
  const canExport = permissions.includes('export_data');
  const canSeeReports = permissions.includes('view_research_data');

  const days = FORECAST_VS_OBSERVED.slice(-skill.days);
  const missedDays = days.filter((d) => !forecastDayHit(d));
  const allTooDry = missedDays.length > 0 && missedDays.every((d) => d.observedMm > d.forecastMm);
  const allTooWet = missedDays.length > 0 && missedDays.every((d) => d.observedMm < d.forecastMm);
  const disagreeing = validation.reports.filter((r) => !r.isConsistent);
  const receivedReports = reports.filter((r) => !['Not sent', 'Waiting to send'].includes(r.status)).length;

  const downloadForecasts = () => {
    const url = URL.createObjectURL(new Blob([forecastsToCsv(rainForecasts)], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ihinga-forecast-musanze.csv';
    a.click();
    URL.revokeObjectURL(url);
    onExport(`Forecast data CSV · ${rainForecasts.length} sectors`);
  };

  const locked = (
    <span className="inline-flex items-center gap-1.5 text-[13.5px] text-[#5B665E]">
      <Lock className="w-4 h-4" strokeWidth={1.5} />
      Ask the administrator for access
    </span>
  );

  return (
    <div className="space-y-6">
      <PageHero
        badge="Research desk"
        badgeIcon={FlaskConical}
        title={`The rain forecast was right on ${skill.hits} of the last ${skill.days} days.`}
        subtitle="Here you see where IHINGA AI gets it right or wrong, and take the data for your research. All results are simulated."
        image={heroImg}
        imageAlt="Terraced fields in Musanze"
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className={`${CARD_CLASS} p-5 md:p-6 lg:col-span-7`} aria-labelledby="research-check">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h2 id="research-check" className="text-[19px] font-semibold text-[#17271D]">Where was it right, and where wrong?</h2>
              <p className="text-[13.5px] text-[#5B665E]">Checked against the Kinigi rain gauge and farmers' reports.</p>
            </div>
            <button type="button" onClick={() => onNavigateView('model_performance')} className={SECONDARY_BUTTON}>
              See the details
              <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
            </button>
          </div>

          <div className="divide-y divide-[rgba(31,74,52,0.08)]">
            <CheckBlock icon={CloudRain} title="Rain forecast" result={`${missedDays.length === 0 ? 'No day' : `${missedDays.length} ${missedDays.length === 1 ? 'day' : 'days'}`} wrong in the last ${skill.days}`}>
              <ol className="grid grid-cols-5 sm:grid-cols-10 gap-2" aria-label="Forecast, day by day">
                {days.map((d) => {
                  const hit = forecastDayHit(d);
                  return (
                    <li key={d.date} className="flex flex-col items-center gap-1 text-[12.5px] text-[#5B665E] tabular-nums" aria-label={`${formatDayShort(d.date)}: ${hit ? 'right' : 'wrong'}`}>
                      <Mark result={hit ? 'right' : 'wrong'} />
                      {d.date.slice(0, 5)}
                    </li>
                  );
                })}
              </ol>
              {missedDays.map((d) => (
                <p key={d.date}>
                  <span className="font-semibold">{formatDayShort(d.date)}:</span> we said {d.forecastMm} mm, {d.observedMm} mm fell.
                </p>
              ))}
              {(allTooDry || allTooWet) && (
                <p className="text-[#5B665E]">
                  {missedDays.length > 1 ? 'Each time, ' : ''}
                  {allTooDry ? 'more' : 'less'} rain fell than we said.
                </p>
              )}
            </CheckBlock>

            <CheckBlock
              icon={ShieldCheck}
              title="Warnings"
              result={hitRate.total === 0 ? 'No warning can be judged yet' : `${hitRate.confirmed} of ${hitRate.total} warnings confirmed by farmers' reports`}
            >
              {hitRate.missed.map((w) => (
                <p key={w.id} className="flex items-center gap-2.5">
                  <Mark result="wrong" />
                  <span>
                    <span className="font-semibold">{w.title}:</span> no farmer report shows it happened.
                  </span>
                </p>
              ))}
              {hitRate.tooEarly.map((w) => (
                <p key={w.id} className="flex items-center gap-2.5">
                  <Mark result="early" />
                  <span>
                    <span className="font-semibold">{w.title}:</span> still active, too early to tell.
                  </span>
                </p>
              ))}
              {hitRate.missed.length === 0 && hitRate.tooEarly.length === 0 && <p>None was wrong.</p>}
            </CheckBlock>

            <CheckBlock icon={MessageSquareText} title="Farmers' rain and flood reports" result={`${validation.matched} of ${validation.used} agree with the forecast`}>
              {!canSeeReports
                ? disagreeing.length > 0 && <p>{disagreeing.length === 1 ? '1 does' : `${disagreeing.length} do`} not agree.</p>
                : disagreeing.slice(0, 3).map((r) => (
                    <p key={r.id} className="flex items-center gap-2.5">
                      <Mark result="wrong" />
                      <span>
                        <span className="font-semibold">
                          {reportTypeLabel(r)} in {r.sector}, {r.date.slice(0, 5)}:
                        </span>{' '}
                        the forecast did not show it.
                      </span>
                    </p>
                  ))}
              {disagreeing.length === 0 && <p>None disagrees.</p>}
            </CheckBlock>
          </div>
        </section>

        <section className={`${CARD_CLASS} p-5 md:p-6 lg:col-span-5`} aria-labelledby="research-data">
          <h2 id="research-data" className="text-[19px] font-semibold text-[#17271D]">Data for your research</h2>
          <p className="text-[13.5px] text-[#5B665E]">Each download is written in the audit log.</p>
          <div className="divide-y divide-[rgba(31,74,52,0.08)]">
            <div className="py-5 flex items-start gap-4">
              <IconSpot icon={CloudRain} />
              <div className="min-w-0">
                <h3 className="text-[16px] font-semibold text-[#17271D]">Forecast data</h3>
                <p className="mb-3 text-[14px] text-[#5B665E]">
                  Rain, warmest and coolest temperature per day. {rainForecasts.length} sectors, {rainForecasts[0]?.dailyMm.length ?? 0} days.
                </p>
                {canExport ? (
                  <button type="button" onClick={downloadForecasts} className={PRIMARY_BUTTON}>
                    <Download className="w-4 h-4" strokeWidth={1.75} />
                    Download (Excel, CSV)
                  </button>
                ) : (
                  locked
                )}
              </div>
            </div>
            <div className="py-5 flex items-start gap-4">
              <IconSpot icon={Table2} />
              <div className="min-w-0">
                <h3 className="text-[16px] font-semibold text-[#17271D]">Farmers' reports</h3>
                <p className="mb-3 text-[14px] text-[#5B665E]">
                  {receivedReports} reports, without names or phone numbers. Choose the ones you need.
                </p>
                {canSeeReports ? (
                  <button type="button" onClick={() => onNavigateView('field_data')} className={SECONDARY_BUTTON}>
                    Open field data
                    <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                  </button>
                ) : (
                  locked
                )}
              </div>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
};
