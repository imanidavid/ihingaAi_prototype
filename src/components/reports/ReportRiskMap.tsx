import React from 'react';
import { RiskLevel } from '../../types';
import { RISK_LEVEL_COLORS } from '../../data/musanzeData';
import sectorBoundaries from '../../data/musanzeSectorBoundaries.json';

const WIDTH = 640;
const rings = sectorBoundaries.features.map((f) => ({
  sector: f.properties.sector as string,
  ring: (f.geometry.coordinates as number[][][])[0],
}));
const all = rings.flatMap((r) => r.ring);
const minX = Math.min(...all.map((p) => p[0]));
const maxX = Math.max(...all.map((p) => p[0]));
const minY = Math.min(...all.map((p) => p[1]));
const maxY = Math.max(...all.map((p) => p[1]));
const scale = WIDTH / (maxX - minX);
const HEIGHT = Math.round((maxY - minY) * scale);
const project = ([x, y]: number[]) => [(x - minX) * scale, (maxY - y) * scale];

const shapes = rings.map(({ sector, ring }) => {
  const points = ring.map(project);
  // Area centroid, so the name sits inside the sector
  let area = 0;
  let cx = 0;
  let cy = 0;
  points.forEach(([x0, y0], i) => {
    const [x1, y1] = points[(i + 1) % points.length];
    const cross = x0 * y1 - x1 * y0;
    area += cross;
    cx += (x0 + x1) * cross;
    cy += (y0 + y1) * cross;
  });
  return { sector, d: `M${points.map((p) => p.map((n) => n.toFixed(1)).join(',')).join('L')}Z`, x: cx / (3 * area), y: cy / (3 * area) };
});

/** Musanze's sectors coloured by climate risk, drawn as plain shapes so it prints. Sectors outside the report stay blank. */
export const ReportRiskMap: React.FC<{ risks: Record<string, RiskLevel> }> = ({ risks }) => {
  const levels = (['Low', 'Watch', 'High', 'Critical'] as RiskLevel[]).filter((l) => Object.values(risks).includes(l));
  return (
    <figure className="space-y-2">
      <svg
        viewBox={`-4 -4 ${WIDTH + 8} ${HEIGHT + 8}`}
        className="w-full max-h-[420px]"
        role="img"
        aria-label={`Map of risk today: ${Object.entries(risks).map(([s, l]) => `${s} ${l}`).join(', ')}`}
      >
        {shapes.map((s) => (
          <path
            key={s.sector}
            d={s.d}
            fill={risks[s.sector] ? RISK_LEVEL_COLORS[risks[s.sector]] : '#F4F6EF'}
            fillOpacity={risks[s.sector] ? 0.45 : 1}
            stroke="#1F4A34"
            strokeWidth={1}
          />
        ))}
        {shapes
          .filter((s) => risks[s.sector])
          .map((s) => (
            <text key={s.sector} x={s.x} y={s.y} textAnchor="middle" dominantBaseline="middle" fontSize={15} fontWeight={600} fill="#17271D">
              {s.sector}
            </text>
          ))}
      </svg>
      <figcaption className="flex flex-wrap items-center gap-x-4 gap-y-1 text-[13px] text-[#17271D]">
        {levels.map((l) => (
          <span key={l} className="inline-flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 rounded-sm border border-[#1F4A34]/40" style={{ backgroundColor: `${RISK_LEVEL_COLORS[l]}73` }} />
            {l}
          </span>
        ))}
        <span className="text-[#5B665E]">Sector shapes: geoBoundaries, CC BY 4.0</span>
      </figcaption>
    </figure>
  );
};
