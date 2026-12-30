import React, { useMemo } from 'react';
import { CheckCircle2, FileText, Users } from 'lucide-react';
import { CoopGroup, CoopMember } from '../../types';
import { FIELD_REPORT_WINDOW_DAYS, QUIET_MEMBER_DAYS, computeCoopPerformance } from '../../data/musanzeData';
import { CARD_CLASS } from './CoopUi';

/** How the cooperative is doing: members active each week, then three facts. Group by group is on the dashboard. */
export const PerformanceTab: React.FC<{
  members: CoopMember[];
  groups: CoopGroup[];
}> = ({ members, groups }) => {
  const perf = useMemo(() => computeCoopPerformance(members, groups), [members, groups]);
  const reports7d = groups.reduce((sum, g) => sum + g.reports7Days, 0);
  const firstWeek = perf.weeklyActive[0];
  const lastWeek = perf.weeklyActive[perf.weeklyActive.length - 1];
  const change = lastWeek.count - firstWeek.count;

  const facts = [
    {
      icon: Users,
      value: `${perf.active30} of ${perf.totalMembers} members active`,
      text: `At least once in the last ${QUIET_MEMBER_DAYS} days (${perf.active30Pct}%).`,
    },
    {
      icon: CheckCircle2,
      value: perf.ackPct === null ? 'No active warnings' : `${perf.ackPct}% of warnings confirmed`,
      text:
        perf.ackPct === null
          ? 'Nothing for your members to confirm now.'
          : `${perf.acknowledged} of ${perf.deliveries}. A member with two warnings counts twice.`,
    },
    {
      icon: FileText,
      value: `${perf.reportsThisSeason} farm reports this season`,
      text: `${reports7d} of them in the last ${FIELD_REPORT_WINDOW_DAYS} days.`,
    },
  ];

  return (
    <section className={`${CARD_CLASS} p-5 md:p-6`} aria-labelledby="coop-performance">
      <h2 id="coop-performance" className="text-[19px] font-semibold text-[#17271D]">
        {change > 0 ? 'More members are active each week' : change < 0 ? 'Fewer members are active each week' : 'As many members are active as before'}
      </h2>
      <p className="text-[13.5px] text-[#5B665E]">
        {firstWeek.count} in the week from {firstWeek.startsOn.slice(0, 5)}, {lastWeek.count} in the week from {lastWeek.startsOn.slice(0, 5)}.
      </p>
      <div className="mt-2 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        <div className="lg:col-span-7">
          <WeeklyActiveChart data={perf.weeklyActive} />
        </div>
        <ul className="lg:col-span-5 divide-y divide-[rgba(31,74,52,0.08)]">
          {facts.map(({ icon: FIcon, value, text }) => (
            <li key={value} className="py-4 flex items-start gap-3">
              <span className="w-10 h-10 rounded-full bg-[#E4ECDB] text-[#1F4A34] flex items-center justify-center flex-shrink-0">
                <FIcon className="w-5 h-5" strokeWidth={1.5} />
              </span>
              <span className="min-w-0">
                <span className="block text-[17px] font-semibold text-[#17271D] leading-snug">{value}</span>
                <span className="block text-[14px] text-[#5B665E]">{text}</span>
              </span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

const WeeklyActiveChart: React.FC<{ data: { label: string; startsOn: string; count: number }[] }> = ({ data }) => {
  const width = 560;
  const height = 220;
  const padL = 44;
  const padR = 28;
  const padT = 20;
  const padB = 40;
  const step = 50;
  const maxY = Math.max(step, Math.ceil(Math.max(...data.map((d) => d.count)) / step) * step);
  const ticks = Array.from({ length: maxY / step + 1 }, (_, i) => i * step);
  const chartW = width - padL - padR;
  const chartH = height - padT - padB;
  const points = data.map((d, i) => ({
    x: padL + (data.length === 1 ? chartW / 2 : (i / (data.length - 1)) * chartW),
    y: padT + chartH - (d.count / maxY) * chartH,
    d,
  }));
  const line = points.reduce((acc, p, i, arr) => {
    if (i === 0) return `M ${p.x},${p.y}`;
    const prev = arr[i - 1];
    const mid = (prev.x + p.x) / 2;
    return `${acc} C ${mid},${prev.y} ${mid},${p.y} ${p.x},${p.y}`;
  }, '');
  const area = `${line} L ${points[points.length - 1].x},${padT + chartH} L ${points[0].x},${padT + chartH} Z`;

  return (
    <svg viewBox={`0 0 ${width} ${height}`} className="w-full h-auto mt-3" role="img" aria-label={`Active members per week: ${data.map((d) => `from ${d.startsOn.slice(0, 5)} ${d.count}`).join('; ')}`}>
      <defs>
        <linearGradient id="weeklyActiveFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#3E8E55" stopOpacity="0.22" />
          <stop offset="100%" stopColor="#3E8E55" stopOpacity="0" />
        </linearGradient>
      </defs>
      {ticks.map((t) => {
        const y = padT + chartH - (t / maxY) * chartH;
        return (
          <g key={t}>
            <line x1={padL} x2={width - padR} y1={y} y2={y} stroke="rgba(31,74,52,0.12)" strokeDasharray="3 4" />
            <text x={padL - 8} y={y + 4} textAnchor="end" fontSize="14" fill="#5B665E" className="tabular-nums">
              {t}
            </text>
          </g>
        );
      })}
      <path d={area} fill="url(#weeklyActiveFill)" />
      <path d={line} fill="none" stroke="#3E8E55" strokeWidth="2.5" strokeLinecap="round" />
      {points.map((p) => (
        <g key={p.d.label}>
          <circle cx={p.x} cy={p.y} r="4" fill="#FBFCF8" stroke="#3E8E55" strokeWidth="2" />
          <text x={p.x} y={p.y - 10} textAnchor="middle" fontSize="14" fontWeight="600" fill="#17271D" className="tabular-nums">
            {p.d.count}
          </text>
          <text x={p.x} y={height - 12} textAnchor="middle" fontSize="14" fill="#5B665E" className="tabular-nums">
            {p.d.startsOn.slice(0, 5)}
          </text>
        </g>
      ))}
    </svg>
  );
};
