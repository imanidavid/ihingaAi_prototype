import React, { useMemo, useState } from 'react';
import { ChevronRight, CloudRain, CloudUpload, Lock, Thermometer } from 'lucide-react';
import { DataSourceStatus, PermissionId, SectorRainForecast, StationReading, ThresholdRuleItem } from '../types';
import { OFFICER_DATA, parseRainGaugeCsv, plainForecastSource, sourceCompleteness, stampSortKey } from '../data/musanzeData';
import { CARD_CLASS, EmptyState, NeutralChip, PageHeader } from './coop/CoopUi';
import { ForecastUploadCard, ManualUploadCard } from './officer/WeatherUploadCards';

interface OfficerWeatherDataViewProps {
  permissions: PermissionId[];
  dataSources: DataSourceStatus[];
  stationReadings: StationReading[];
  rainForecasts: SectorRainForecast[];
  /** The officer's rules, to show which sectors a forecast upload would change. */
  thresholdRules: ThresholdRuleItem[];
  onUploadReadings: (rows: ReturnType<typeof parseRainGaugeCsv>['rows']) => void;
  onUploadForecast: (updates: { sector: string; dayIndex: number; rainMm: number }[]) => void;
}

type Choice = 'readings' | 'forecast' | null;

/**
 * Officer Weather data: "Is the weather data complete, and what do I upload when it is not?"
 * The hero answers it; two choices say what each upload changes for farmers and open only that
 * upload; "What farmers see now" lists the newest reading per sector. The administrator keeps the feeds.
 */
export const OfficerWeatherDataView: React.FC<OfficerWeatherDataViewProps> = ({
  permissions,
  dataSources,
  stationReadings,
  rainForecasts,
  thresholdRules,
  onUploadReadings,
  onUploadForecast,
}) => {
  const [choice, setChoice] = useState<Choice>(null);
  const canUpload = permissions.includes('upload_weather_data');
  const manualSources = dataSources.filter((d) => d.kind === 'File upload');
  const received = manualSources.reduce((n, d) => n + d.recordsToday, 0);
  const expected = manualSources.reduce((n, d) => n + d.expectedToday, 0);
  const missing = Math.max(0, expected - received);
  const forecastSource = rainForecasts[0]?.source ?? '';

  // What farmers see now: the newest reading in each sector
  const newestPerSector = useMemo(() => {
    const sorted = stationReadings
      .map((r, i) => ({ r, i }))
      .sort((a, b) => stampSortKey(`${b.r.date} ${b.r.time}`) - stampSortKey(`${a.r.date} ${a.r.time}`) || b.i - a.i)
      .map(({ r }) => r);
    const seen = new Set<string>();
    return sorted.filter((r) => (seen.has(r.sector) ? false : (seen.add(r.sector), true)));
  }, [stationReadings]);

  if (!canUpload) {
    return (
      <div className="space-y-6">
        <PageHeader title="Weather data" subtitle="Station readings and rain forecasts" />
        <div className={CARD_CLASS}>
          <EmptyState icon={Lock} text="Your role no longer has the “Upload weather data” permission. Ask the administrator." />
        </div>
      </div>
    );
  }

  const choices: { id: Exclude<Choice, null>; icon: typeof Thermometer; title: string; what: string; changes: string }[] = [
    {
      id: 'readings',
      icon: Thermometer,
      title: 'Station readings',
      what: 'Rain, temperature, humidity and wind measured at a station.',
      changes: 'Changes the weather farmers in that sector see right now.',
    },
    {
      id: 'forecast',
      icon: CloudRain,
      title: 'Rain forecast days',
      what: 'Expected rain (and high / low) for some sectors and days.',
      changes: 'Changes the risk forecast and which warnings are suggested.',
    },
  ];

  return (
    <div className="space-y-6 pb-16">
      {/* Hero: the answer first */}
      <div className="relative w-full rounded-[16px] overflow-hidden shadow-[0_2px_12px_rgba(31,74,52,0.08)] bg-[#1F4A34]">
        <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
          <img src={OFFICER_DATA.heroPhoto} alt="Musanze farms from above" className="w-full h-full object-cover object-center" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#1F4A34]/95 via-[#1F4A34]/75 to-[#1F4A34]/10" />
          <div className="absolute inset-0 bg-[#1F4A34]/20 mix-blend-multiply" />
        </div>
        <div className="relative z-10 p-6 md:p-8 text-white">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-[12px] font-medium mb-3">
            <CloudUpload className="w-3.5 h-3.5 text-[#E4ECDB]" strokeWidth={2} />
            <span>Weather data · Musanze</span>
          </div>
          <h1 className="text-[26px] md:text-[28px] font-normal leading-tight tracking-tight max-w-3xl">
            {expected === 0
              ? 'No hand uploads are expected this week.'
              : missing === 0
              ? `All ${expected} hand-uploaded readings are in for this week.`
              : `${received} of ${expected} hand-uploaded readings are in for this week. ${missing} still to upload.`}
          </h1>
          <p className="mt-2 text-[15px] text-white/90 max-w-3xl">
            The station network sends most readings by itself. Upload the ones it cannot send, and forecast days when needed. Farmers&rsquo; weather and sector risk change as soon as you import.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {manualSources.map((d) => (
              <span key={d.id} className="px-3 py-1 rounded-full bg-white/12 border border-white/20 text-[13px] tabular-nums">
                {d.name}: {d.expectedToday > 0 ? `${sourceCompleteness(d)}% · last upload ${d.lastSync}` : 'waiting for the first file'}
              </span>
            ))}
            <span className="px-3 py-1 rounded-full bg-white/12 border border-white/20 text-[13px]">{plainForecastSource(forecastSource)}</span>
          </div>
        </div>
      </div>

      {/* What to upload: two choices, each opens only its own upload */}
      <section className="space-y-3">
        <h2 className="text-[19px] font-semibold text-[#17271D]">What do you want to upload?</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {choices.map((c) => {
            const on = choice === c.id;
            const CIcon = c.icon;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => setChoice(on ? null : c.id)}
                aria-expanded={on}
                className={`text-left p-5 rounded-[16px] border transition-all cursor-pointer flex items-start gap-4 ${
                  on ? 'bg-[#E4ECDB]/60 border-[#1F4A34] shadow-xs' : 'bg-[#FBFCF8] border-[rgba(31,74,52,0.10)] hover:border-[rgba(31,74,52,0.25)] shadow-[0_2px_12px_rgba(31,74,52,0.05)]'
                }`}
              >
                <span className="w-12 h-12 rounded-full bg-[#E4ECDB] flex items-center justify-center flex-shrink-0">
                  <CIcon className="w-6 h-6 text-[#1F4A34]" strokeWidth={1.5} />
                </span>
                <span className="flex-1">
                  <span className="block text-[16px] font-semibold text-[#17271D]">{c.title}</span>
                  <span className="block text-[13.5px] text-[#5B665E] mt-0.5">{c.what}</span>
                  <span className="block text-[13.5px] font-semibold text-[#1F4A34] mt-1">{c.changes}</span>
                </span>
                <ChevronRight className={`w-5 h-5 text-[#5B665E] mt-1 transition-transform ${on ? 'rotate-90' : ''}`} />
              </button>
            );
          })}
        </div>
        {choice === 'readings' && <ManualUploadCard onUpload={onUploadReadings} />}
        {choice === 'forecast' && <ForecastUploadCard forecasts={rainForecasts} rules={thresholdRules} onUpload={onUploadForecast} />}
      </section>

      {/* What farmers see now: the newest reading per sector */}
      <section className={`${CARD_CLASS} p-5 md:p-6 space-y-3`}>
        <div>
          <h2 className="text-[17px] font-semibold text-[#17271D]">What farmers see now</h2>
          <p className="text-[13px] text-[#5B665E]">
            The newest reading in each sector is the weather on that sector&rsquo;s farmer dashboards. {newestPerSector.length} of 15 sectors have a reading.
          </p>
        </div>
        {newestPerSector.length === 0 ? (
          <EmptyState icon={Thermometer} text="No station readings yet." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-[13px] border-collapse tabular-nums">
              <thead>
                <tr className="border-b border-[rgba(31,74,52,0.08)] text-[12px] text-[#5B665E]">
                  <th className="py-2.5 pr-3 font-semibold">Sector</th>
                  <th className="py-2.5 px-3 font-semibold">Weather now</th>
                  <th className="py-2.5 px-3 font-semibold">Rain</th>
                  <th className="py-2.5 px-3 font-semibold">Wind</th>
                  <th className="py-2.5 px-3 font-semibold">Measured</th>
                  <th className="py-2.5 pl-3 font-semibold">From</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(31,74,52,0.06)]">
                {newestPerSector.map((r) => (
                  <tr key={r.id}>
                    <td className="py-2.5 pr-3 font-semibold text-[#17271D]">{r.sector}</td>
                    <td className="py-2.5 px-3 text-[#17271D]">
                      {r.tempC}°C · {r.humidityPct}% humidity
                    </td>
                    <td className="py-2.5 px-3 text-[#17271D]">{r.rainMm === undefined ? '—' : `${r.rainMm} mm`}</td>
                    <td className="py-2.5 px-3 text-[#17271D]">{r.windKmh === undefined ? '—' : `${r.windKmh} km/h`}</td>
                    <td className="py-2.5 px-3 text-[#5B665E] whitespace-nowrap">
                      {r.station} · {r.date.slice(0, 5)} {r.time}
                    </td>
                    <td className="py-2.5 pl-3">
                      <NeutralChip tone={r.source === 'Manual upload' ? 'tint' : 'outline'}>{r.source === 'Manual upload' ? 'Your upload' : r.source}</NeutralChip>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
};
