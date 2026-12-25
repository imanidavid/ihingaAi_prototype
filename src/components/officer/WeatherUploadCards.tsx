import React, { useMemo, useRef, useState } from 'react';
import { AlertCircle, Check, CloudRain, FileSpreadsheet, Upload } from 'lucide-react';
import { SectorRainForecast, ThresholdRuleItem } from '../../types';
import {
  RISK_LEVEL_COLORS,
  SAMPLE_FORECAST_CSV,
  SAMPLE_RAIN_GAUGE_CSV,
  computeSectorForecastRisk,
  parseForecastCsv,
  parseRainGaugeCsv,
} from '../../data/musanzeData';
import { CARD_CLASS, EmptyState, NeutralChip, PRIMARY_BUTTON, SECONDARY_BUTTON } from '../coop/CoopUi';

/** Officer weather-data uploads: station readings and rain forecast days (CSV, checked row by row). */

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
          <h3 className="text-[16px] font-semibold text-[#17271D]">Upload station readings</h3>
          <p className="text-[13px] text-[#5B665E]">1 Choose a CSV file (or the sample) · 2 check each line below · 3 import the lines marked Ready.</p>
          <p className="text-[12.5px] text-[#5B665E]">Columns: station, date (DD/MM/YYYY), time (HH:MM), rain_mm, temp_c, humidity_pct, wind_kmh (optional).</p>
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
            <span>Upload CSV</span>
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
            <span>{valid.length === 0 ? 'Import valid rows' : `Import ${valid.length} valid rows`}</span>
          </button>
        </div>
      </div>
      {!parsed ? (
        <EmptyState icon={FileSpreadsheet} text="No file chosen yet. Try “Use sample file” to see how it works." />
      ) : parsed.headerError ? (
        <p role="alert" className="text-[12.5px] text-[#17271D]">{parsed.headerError}</p>
      ) : (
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
      )}
    </div>
  );
};

// ---------------------------------------------------------------------------
/** Forecast upload: replaces days of the 30-day series in the store (rainfall outlook + sector forecast risk). */
export const ForecastUploadCard: React.FC<{
  forecasts: SectorRainForecast[];
  /** The officer's rules, to show which sectors' forecast risk the upload would change. */
  rules: ThresholdRuleItem[];
  onUpload: (updates: { sector: string; dayIndex: number; rainMm: number; tempMaxC?: number; tempMinC?: number }[]) => void;
}> = ({ forecasts, rules, onUpload }) => {
  const [csv, setCsv] = useState<string | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const parsed = useMemo(() => (csv === null ? null : parseForecastCsv(csv, forecasts)), [csv, forecasts]);
  const valid = parsed ? parsed.rows.filter((r) => r.errors.length === 0) : [];
  // What would change: each sector's forecast risk before and after the valid rows
  const changes = useMemo(() => {
    if (valid.length === 0) return [];
    const after = forecasts.map((f) => {
      const rows = valid.filter((r) => r.sector === f.sector);
      if (rows.length === 0) return f;
      const dailyMm = [...f.dailyMm];
      rows.forEach((r) => (dailyMm[r.dayIndex] = r.rainMm));
      return { ...f, dailyMm };
    });
    const before = computeSectorForecastRisk(rules, forecasts);
    const now = computeSectorForecastRisk(rules, after);
    return Object.keys(now)
      .filter((sec) => now[sec] !== before[sec])
      .map((sec) => ({ sector: sec, from: before[sec], to: now[sec] }));
  }, [valid, forecasts, rules]);

  return (
    <div className={`${CARD_CLASS} p-5 md:p-6 space-y-4`}>
      <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-[rgba(31,74,52,0.08)]">
        <div>
          <h3 className="text-[16px] font-semibold text-[#17271D]">Upload rain forecast days</h3>
          <p className="text-[13px] text-[#5B665E]">1 Choose a CSV file (or the sample) · 2 check each line and what it changes · 3 replace those days.</p>
          <p className="text-[12.5px] text-[#5B665E]">Columns: sector, date (DD/MM/YYYY), rain_mm, temp_max_c and temp_min_c (optional).</p>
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
            <span>Upload CSV</span>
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
            <span>{valid.length === 0 ? 'Replace forecast days' : `Replace ${valid.length} forecast days`}</span>
          </button>
        </div>
      </div>
      {!parsed ? (
        <EmptyState icon={CloudRain} text="No file chosen yet. Try “Use sample file” to see how it works." />
      ) : parsed.headerError ? (
        <p role="alert" className="text-[12.5px] text-[#17271D]">{parsed.headerError}</p>
      ) : (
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
          {valid.length > 0 && (
            <div className="mt-3 p-3 rounded-xl bg-[#E4ECDB]/50 border border-[rgba(31,74,52,0.10)]">
              <span className="block text-[12.5px] font-semibold text-[#1F4A34]">What this changes in the risk forecast</span>
              {changes.length === 0 ? (
                <span className="block text-[13px] text-[#17271D]">No sector changes level with these days.</span>
              ) : (
                <span className="mt-1 flex flex-wrap gap-1.5">
                  {changes.map((c) => (
                    <span key={c.sector} className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-white border border-[rgba(31,74,52,0.12)] text-[12.5px] text-[#17271D]">
                      <span className="w-2 h-2 rounded-full" style={{ backgroundColor: RISK_LEVEL_COLORS[c.to] }} />
                      {c.sector}: {c.from} → <span className="font-semibold">{c.to}</span>
                    </span>
                  ))}
                </span>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
