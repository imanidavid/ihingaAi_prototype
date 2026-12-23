import React, { useMemo, useRef, useState } from 'react';
import { AlertCircle, Check, CloudRain, FileSpreadsheet, Upload } from 'lucide-react';
import { SectorRainForecast } from '../../types';
import { SAMPLE_FORECAST_CSV, SAMPLE_RAIN_GAUGE_CSV, parseForecastCsv, parseRainGaugeCsv } from '../../data/musanzeData';
import { CARD_CLASS, EmptyState, NeutralChip, PRIMARY_BUTTON, SECONDARY_BUTTON } from '../coop/CoopUi';

/**
 * Officer weather-data uploads: station readings and rain forecast days (CSV, checked row by row).
 * W3C COGA: the three steps are named on the card, the file columns are listed one per line, the
 * check says how many rows are ready and why others are not, and a chosen file can be cleared.
 */

const StepsLine: React.FC<{ action: string }> = ({ action }) => (
  <ol className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[12.5px] text-[#17271D]">
    {['Choose a file', 'Check the rows below', action].map((t, i) => (
      <li key={t} className="flex items-center gap-1.5">
        <span className="w-5 h-5 rounded-full bg-[#E4ECDB] border border-[rgba(31,74,52,0.12)] text-[#1F4A34] text-[11px] font-semibold flex items-center justify-center tabular-nums">
          {i + 1}
        </span>
        {t}
      </li>
    ))}
  </ol>
);

const ColumnsList: React.FC<{ columns: { name: string; meaning: string; optional?: boolean }[] }> = ({ columns }) => (
  <details className="text-[12.5px] text-[#17271D]">
    <summary className="cursor-pointer font-semibold text-[#1F4A34] w-fit">What the file needs</summary>
    <p className="mt-1.5 text-[#5B665E]">One row per line. Columns in this order, split by commas:</p>
    <ul className="mt-1 grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-0.5">
      {columns.map((c) => (
        <li key={c.name}>
          <span className="font-semibold">{c.name}</span> — {c.meaning}
          {c.optional ? ' (can be empty)' : ''}
        </li>
      ))}
    </ul>
  </details>
);

const CheckSummary: React.FC<{ ready: number; total: number; onClear: () => void }> = ({ ready, total, onClear }) => (
  <div role="status" className="flex flex-wrap items-center justify-between gap-2 p-3 rounded-xl bg-[#F4F6EF] border border-[rgba(31,74,52,0.08)] text-[13px] text-[#17271D]">
    <span>
      <span className="font-semibold tabular-nums">
        {ready} of {total} rows ready.
      </span>{' '}
      {ready < total ? 'Rows that need fixing are left out. Fix them in the file and choose it again.' : 'All rows can be added.'}
    </span>
    <button type="button" onClick={onClear} className="text-[13px] font-semibold text-[#1F4A34] hover:underline cursor-pointer">
      Clear file
    </button>
  </div>
);


// ---------------------------------------------------------------------------
export const ManualUploadCard: React.FC<{ onUpload: (rows: ReturnType<typeof parseRainGaugeCsv>['rows']) => void }> = ({ onUpload }) => {
  const [csv, setCsv] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const parsed = useMemo(() => (csv === null ? null : parseRainGaugeCsv(csv)), [csv]);
  const valid = parsed ? parsed.rows.filter((r) => r.errors.length === 0) : [];

  return (
    <div className={`${CARD_CLASS} p-5 md:p-6 space-y-4`}>
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[rgba(31,74,52,0.08)]">
        <div>
          <h2 className="text-[16px] font-semibold text-[#17271D]">Add station readings</h2>
          <p className="text-[13px] text-[#5B665E] max-w-2xl">The newest reading for a sector is the weather farmers there see on their home page.</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            ref={fileRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => {
              e.target.files?.[0]?.text().then(setCsv);
              e.target.value = '';
            }}
          />
          <button type="button" onClick={() => fileRef.current?.click()} className={SECONDARY_BUTTON}>
            <Upload className="w-3.5 h-3.5" />
            <span>Choose CSV file</span>
          </button>
          <button type="button" onClick={() => setCsv(SAMPLE_RAIN_GAUGE_CSV)} className={SECONDARY_BUTTON}>
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Use sample file</span>
          </button>
          <button
            type="button"
            disabled={valid.length === 0}
            onClick={() => {
              onUpload(valid);
              setCsv(null);
            }}
            className={PRIMARY_BUTTON}
          >
            <Check className="w-3.5 h-3.5" />
            <span>{valid.length === 0 ? 'Add readings' : `Add ${valid.length} ${valid.length === 1 ? 'reading' : 'readings'}`}</span>
          </button>
        </div>
      </div>
      <StepsLine action="Press “Add readings”" />
      <ColumnsList
        columns={[
          { name: 'station', meaning: 'station name' },
          { name: 'date', meaning: 'DD/MM/YYYY' },
          { name: 'time', meaning: 'HH:MM, 24-hour clock' },
          { name: 'rain_mm', meaning: 'rain in millimetres' },
          { name: 'temp_c', meaning: 'temperature in °C' },
          { name: 'humidity_pct', meaning: 'humidity in %' },
          { name: 'wind_kmh', meaning: 'wind in km/h', optional: true },
        ]}
      />
      {!parsed ? (
        <EmptyState icon={FileSpreadsheet} text="No file chosen yet. Press “Choose CSV file” or try the sample file." />
      ) : parsed.headerError ? (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-[#17271D]">
          <span className="flex items-start gap-1.5"><AlertCircle className="w-4 h-4 mt-0.5 text-[#1F4A34]" strokeWidth={1.5} />{parsed.headerError}</span>
          <button type="button" onClick={() => setCsv(null)} className="text-[13px] font-semibold text-[#1F4A34] hover:underline cursor-pointer">Clear file</button>
        </div>
      ) : (
        <>
        <CheckSummary ready={valid.length} total={parsed.rows.length} onClear={() => setCsv(null)} />
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[12.5px] border-collapse tabular-nums">
            <thead>
              <tr className="border-b border-[rgba(31,74,52,0.08)] text-[12px] text-[#5B665E]">
                <th className="py-2.5 pr-3 font-semibold">Line</th>
                <th className="py-2.5 px-3 font-semibold">Station</th>
                <th className="py-2.5 px-3 font-semibold">Date</th>
                <th className="py-2.5 px-3 font-semibold">Rain</th>
                <th className="py-2.5 px-3 font-semibold">Temperature</th>
                <th className="py-2.5 px-3 font-semibold">Humidity</th>
                <th className="py-2.5 px-3 font-semibold">Wind</th>
                <th className="py-2.5 pl-3 font-semibold">Check</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(31,74,52,0.06)]">
              {parsed.rows.map((r) => (
                <tr key={r.line}>
                  <td className="py-2.5 pr-3 text-[#5B665E]">{r.line}</td>
                  <td className="py-2.5 px-3 text-[#17271D]">{r.station}</td>
                  <td className="py-2.5 px-3 text-[#17271D] whitespace-nowrap">
                    {r.date} {r.time}
                  </td>
                  <td className="py-2.5 px-3 text-[#17271D]">{Number.isNaN(r.rainMm) ? '—' : `${r.rainMm} mm`}</td>
                  <td className="py-2.5 px-3 text-[#17271D]">{Number.isNaN(r.tempC) ? '—' : `${r.tempC}°C`}</td>
                  <td className="py-2.5 px-3 text-[#17271D]">{Number.isNaN(r.humidityPct) ? '—' : `${r.humidityPct}%`}</td>
                  <td className="py-2.5 px-3 text-[#17271D]">{r.windKmh === undefined || Number.isNaN(r.windKmh) ? '—' : `${r.windKmh} km/h`}</td>
                  <td className="py-2.5 pl-3">
                    {r.errors.length === 0 ? (
                      <NeutralChip>
                        <Check className="w-3 h-3" strokeWidth={2} />
                        Ready
                      </NeutralChip>
                    ) : (
                      <span className="flex items-start gap-1.5 text-[12px] text-[#17271D]">
                        <AlertCircle className="w-3.5 h-3.5 mt-0.5" strokeWidth={1.5} />
                        {r.errors.join(' · ')}
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        </>
      )}
    </div>
  );
};

// ---------------------------------------------------------------------------
/** Forecast upload: replaces days of the 30-day series in the store (rainfall outlook + sector forecast risk). */
export const ForecastUploadCard: React.FC<{
  forecasts: SectorRainForecast[];
  onUpload: (updates: { sector: string; dayIndex: number; rainMm: number; tempMaxC?: number; tempMinC?: number }[]) => void;
}> = ({ forecasts, onUpload }) => {
  const [csv, setCsv] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const parsed = useMemo(() => (csv === null ? null : parseForecastCsv(csv, forecasts)), [csv, forecasts]);
  const valid = parsed ? parsed.rows.filter((r) => r.errors.length === 0) : [];
  const sources = Array.from(new Set(forecasts.map((f) => f.source)));

  return (
    <div className={`${CARD_CLASS} p-5 md:p-6 space-y-4`}>
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[rgba(31,74,52,0.08)]">
        <div>
          <h2 className="text-[16px] font-semibold text-[#17271D]">Change rain forecast days</h2>
          <p className="text-[13px] text-[#5B665E] max-w-2xl">
            Replaces those days in the 30-day forecast. Sector risk and suggested warnings update at once.
          </p>
          <p className="text-[12.5px] text-[#5B665E]">Forecast in use now: {sources.join(' · ')}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <input
            ref={fileRef}
            type="file"
            accept=".csv,text/csv"
            className="hidden"
            onChange={(e) => {
              e.target.files?.[0]?.text().then(setCsv);
              e.target.value = '';
            }}
          />
          <button type="button" onClick={() => fileRef.current?.click()} className={SECONDARY_BUTTON}>
            <Upload className="w-3.5 h-3.5" />
            <span>Choose CSV file</span>
          </button>
          <button type="button" onClick={() => setCsv(SAMPLE_FORECAST_CSV)} className={SECONDARY_BUTTON}>
            <FileSpreadsheet className="w-3.5 h-3.5" />
            <span>Use sample file</span>
          </button>
          <button
            type="button"
            disabled={valid.length === 0}
            onClick={() => {
              onUpload(
                valid.map((r) => ({ sector: r.sector, dayIndex: r.dayIndex, rainMm: r.rainMm, tempMaxC: r.tempMaxC, tempMinC: r.tempMinC }))
              );
              setCsv(null);
            }}
            className={PRIMARY_BUTTON}
          >
            <Check className="w-3.5 h-3.5" />
            <span>{valid.length === 0 ? 'Replace forecast days' : `Replace ${valid.length} forecast ${valid.length === 1 ? 'day' : 'days'}`}</span>
          </button>
        </div>
      </div>
      <StepsLine action="Press “Replace forecast days”" />
      <ColumnsList
        columns={[
          { name: 'sector', meaning: 'one of the 15 Musanze sectors' },
          { name: 'date', meaning: 'DD/MM/YYYY' },
          { name: 'rain_mm', meaning: 'rain in millimetres' },
          { name: 'temp_max_c', meaning: 'highest temperature in °C', optional: true },
          { name: 'temp_min_c', meaning: 'lowest temperature in °C', optional: true },
        ]}
      />
      {!parsed ? (
        <EmptyState icon={CloudRain} text="No file chosen yet. Press “Choose CSV file” or try the sample file." />
      ) : parsed.headerError ? (
        <div role="alert" className="flex flex-wrap items-center justify-between gap-2 text-[13px] text-[#17271D]">
          <span className="flex items-start gap-1.5"><AlertCircle className="w-4 h-4 mt-0.5 text-[#1F4A34]" strokeWidth={1.5} />{parsed.headerError}</span>
          <button type="button" onClick={() => setCsv(null)} className="text-[13px] font-semibold text-[#1F4A34] hover:underline cursor-pointer">Clear file</button>
        </div>
      ) : (
        <>
        <CheckSummary ready={valid.length} total={parsed.rows.length} onClear={() => setCsv(null)} />
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[12.5px] border-collapse tabular-nums">
            <thead>
              <tr className="border-b border-[rgba(31,74,52,0.08)] text-[12px] text-[#5B665E]">
                <th className="py-2.5 pr-3 font-semibold">Line</th>
                <th className="py-2.5 px-3 font-semibold">Sector</th>
                <th className="py-2.5 px-3 font-semibold">Date</th>
                <th className="py-2.5 px-3 font-semibold">Now</th>
                <th className="py-2.5 px-3 font-semibold">New</th>
                <th className="py-2.5 px-3 font-semibold">High / low</th>
                <th className="py-2.5 pl-3 font-semibold">Check</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(31,74,52,0.06)]">
              {parsed.rows.map((r) => {
                const current = forecasts.find((f) => f.sector === r.sector)?.dailyMm[r.dayIndex];
                return (
                  <tr key={r.line}>
                    <td className="py-2.5 pr-3 text-[#5B665E]">{r.line}</td>
                    <td className="py-2.5 px-3 text-[#17271D]">{r.sector}</td>
                    <td className="py-2.5 px-3 text-[#17271D]">{r.date}</td>
                    <td className="py-2.5 px-3 text-[#5B665E]">{current === undefined ? '—' : `${current} mm`}</td>
                    <td className="py-2.5 px-3 text-[#17271D] font-semibold">{Number.isNaN(r.rainMm) ? '—' : `${r.rainMm} mm`}</td>
                    <td className="py-2.5 px-3 text-[#17271D] whitespace-nowrap">
                      {r.tempMaxC === undefined || Number.isNaN(r.tempMaxC) ? '—' : `${r.tempMaxC}°C`} /{' '}
                      {r.tempMinC === undefined || Number.isNaN(r.tempMinC) ? '—' : `${r.tempMinC}°C`}
                    </td>
                    <td className="py-2.5 pl-3">
                      {r.errors.length === 0 ? (
                        <NeutralChip>
                          <Check className="w-3 h-3" strokeWidth={2} />
                          Ready
                        </NeutralChip>
                      ) : (
                        <span className="flex items-start gap-1.5 text-[12px] text-[#17271D]">
                          <AlertCircle className="w-3.5 h-3.5 mt-0.5" strokeWidth={1.5} />
                          {r.errors.join(' · ')}
                        </span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        </>
      )}
    </div>
  );
};
