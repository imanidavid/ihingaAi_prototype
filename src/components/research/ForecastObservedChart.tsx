import React from 'react';
import { forecastDayHit } from '../../data/musanzeData';

const WIDTH = 680;
const HEIGHT = 270;
const PAD = { left: 40, right: 24, top: 30, bottom: 34 };
const STEP = 10;

/** Two lines: the rain that fell (solid) and the rain we said the day before (dashed). Wrong days are marked. */
export const ForecastObservedChart: React.FC<{
  data: { date: string; forecastMm: number; observedMm: number }[];
}> = ({ data }) => {
  const maxY = Math.max(STEP, Math.ceil(Math.max(...data.flatMap((d) => [d.forecastMm, d.observedMm])) / STEP) * STEP);
  const ticks = Array.from({ length: maxY / STEP + 1 }, (_, i) => i * STEP);
  const chartW = WIDTH - PAD.left - PAD.right;
  const chartH = HEIGHT - PAD.top - PAD.bottom;
  const x = (i: number) => PAD.left + (data.length === 1 ? chartW / 2 : (i / (data.length - 1)) * chartW);
  const y = (v: number) => PAD.top + chartH - (v / maxY) * chartH;
  const path = (key: 'forecastMm' | 'observedMm') =>
    data.reduce((acc, d, i) => {
      if (i === 0) return `M ${x(i)},${y(d[key])}`;
      const mid = (x(i - 1) + x(i)) / 2;
      return `${acc} C ${mid},${y(data[i - 1][key])} ${mid},${y(d[key])} ${x(i)},${y(d[key])}`;
    }, '');
  const observed = path('observedMm');

  return (
    <div>
      <div className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[13.5px] text-[#17271D] mb-1">
        <span className="flex items-center gap-2">
          <span className="w-6 h-[3px] rounded-full bg-[#1F4A34]" /> Rain that fell
        </span>
        <span className="flex items-center gap-2">
          <span className="w-6 border-t-[3px] border-dashed border-[#3E8E55]" /> What we said the day before
        </span>
        <span className="flex items-center gap-2">
          <span className="w-3 h-3 rounded-full border-2 border-[#1F4A34] bg-white" /> Wrong day
        </span>
      </div>
      <svg
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
        className="w-full h-auto"
        role="img"
        aria-label={`Rain per day in mm, said and measured: ${data.map((d) => `${d.date.slice(0, 5)} said ${d.forecastMm}, fell ${d.observedMm}`).join('; ')}`}
      >
        <defs>
          <linearGradient id="observedFill" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#1F4A34" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#1F4A34" stopOpacity="0" />
          </linearGradient>
        </defs>
        {ticks.map((t) => (
          <g key={t}>
            <line x1={PAD.left} x2={WIDTH - PAD.right} y1={y(t)} y2={y(t)} stroke="rgba(31,74,52,0.12)" strokeDasharray="3 4" />
            <text x={PAD.left - 8} y={y(t) + 4} textAnchor="end" fontSize="13" fill="#5B665E">
              {t}
            </text>
          </g>
        ))}
        <text x={PAD.left - 8} y={14} textAnchor="end" fontSize="13" fill="#5B665E">
          mm
        </text>
        <path d={`${observed} L ${x(data.length - 1)},${y(0)} L ${x(0)},${y(0)} Z`} fill="url(#observedFill)" />
        <path d={observed} fill="none" stroke="#1F4A34" strokeWidth="2.5" strokeLinecap="round" />
        <path d={path('forecastMm')} fill="none" stroke="#3E8E55" strokeWidth="2.5" strokeDasharray="6 5" strokeLinecap="round" />
        {data.map((d, i) => {
          const isRight = forecastDayHit(d);
          const diff = d.observedMm - d.forecastMm;
          return (
            <g key={d.date}>
              <circle cx={x(i)} cy={y(d.observedMm)} r={isRight ? 3.5 : 6} fill={isRight ? '#1F4A34' : '#FFFFFF'} stroke="#1F4A34" strokeWidth={isRight ? 1.5 : 2.5}>
                <title>
                  {d.date}: we said {d.forecastMm} mm, {d.observedMm} mm fell
                </title>
              </circle>
              {!isRight && (
                <text x={x(i)} y={y(d.observedMm) - 13} textAnchor="middle" fontSize="13" fontWeight="600" fill="#17271D">
                  {Math.abs(diff)} mm {diff > 0 ? 'more' : 'less'}
                </text>
              )}
              {/* Counted back from the last day, so the newest date always shows */}
              {(data.length - 1 - i) % 2 === 0 && (
                <text x={x(i)} y={HEIGHT - 10} textAnchor="middle" fontSize="13" fill="#5B665E">
                  {d.date.slice(0, 5)}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    </div>
  );
};
