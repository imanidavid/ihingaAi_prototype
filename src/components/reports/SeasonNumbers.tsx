import React from 'react';
import { Check } from 'lucide-react';
import { CHANNEL_WORDS, CROP_LOSS_ILLUSTRATIVE, ReportContent } from '../../data/reportsModuleData';
import { LOW_RESPONSE_PCT, RISK_LEVEL_COLORS } from '../../data/musanzeData';
import { CARD_CLASS } from '../coop/CoopUi';

const num = (n: number) => n.toLocaleString('en-US');

const Bar: React.FC<{ pct: number }> = ({ pct }) => (
  <div className="h-2.5 rounded-full bg-[rgba(31,74,52,0.12)] overflow-hidden">
    <div className="h-full rounded-full bg-[#3E8E55]" style={{ width: `${pct}%` }} />
  </div>
);

/** The season in numbers: the same content a report is made from. */
export const SeasonNumbers: React.FC<{ content: ReportContent; showChannels: boolean }> = ({ content: c, showChannels }) => (
  <div className="space-y-6">
    <section className={`${CARD_CLASS} p-5 md:p-6`} aria-labelledby="season-summary">
      <h2 id="season-summary" className="text-[19px] font-semibold text-[#17271D]">The season in short</h2>
      <p className="mt-1.5 text-[16px] text-[#17271D] leading-relaxed">{c.summary}</p>
    </section>

    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <section className={`${CARD_CLASS} p-5 md:p-6 lg:col-span-7 space-y-4`} aria-labelledby="season-warnings">
        <div>
          <h2 id="season-warnings" className="text-[19px] font-semibold text-[#17271D]">Did farmers confirm each warning?</h2>
          <p className="text-[13.5px] text-[#5B665E]">
            {c.averageConfirmed !== null ? `${c.averageConfirmed}% on average. ` : ''}Under {LOW_RESPONSE_PCT}% needs a reminder.
          </p>
        </div>
        {c.warnings.map((w) => (
          <div key={w.id} className="space-y-1.5">
            <div className="flex items-baseline justify-between gap-3 text-[14px] text-[#17271D]">
              <span className="min-w-0">
                <span className="inline-block w-2.5 h-2.5 mr-2 rounded-full" style={{ backgroundColor: RISK_LEVEL_COLORS[w.severity] }} aria-hidden="true" />
                <span className="font-semibold">{w.title}</span>
                <span className="text-[#5B665E]">
                  {' '}
                  · {w.severity}
                  {w.isActive ? ' · active' : ''}
                </span>
                {w.cameTrue && (
                  <span className="ml-2 inline-flex items-center gap-0.5 text-[13px] text-[#1F4A34]">
                    <Check className="w-3.5 h-3.5" strokeWidth={2.5} />
                    came true
                  </span>
                )}
              </span>
              <span className="font-semibold tabular-nums flex-shrink-0">{w.confirmedPct === null ? 'Too early to tell' : `${w.confirmedPct}%`}</span>
            </div>
            {w.confirmedPct !== null && <Bar pct={w.confirmedPct} />}
          </div>
        ))}
      </section>

      <div className="lg:col-span-5 space-y-6">
        <section className={`${CARD_CLASS} p-5 md:p-6 space-y-3`} aria-labelledby="season-reports">
          <div>
            <h2 id="season-reports" className="text-[19px] font-semibold text-[#17271D]">What farmers reported</h2>
            <p className="text-[13.5px] text-[#5B665E]">
              {num(c.fieldReports.total)} reports from {num(c.fieldReports.farmers)} farmers this season.
            </p>
          </div>
          {c.fieldReports.byType
            .filter((t) => t.count > 0)
            .sort((a, b) => b.count - a.count)
            .map((t) => (
              <div key={t.type} className="space-y-1">
                <div className="flex justify-between text-[14px] text-[#17271D]">
                  {t.type}
                  <span className="font-semibold tabular-nums">{t.count}</span>
                </div>
                <Bar pct={(t.count / c.fieldReports.total) * 100} />
              </div>
            ))}
        </section>
        {showChannels && c.channels && (
          <section className={`${CARD_CLASS} p-5 md:p-6 space-y-3`} aria-labelledby="season-channels">
            <h2 id="season-channels" className="text-[19px] font-semibold text-[#17271D]">How warnings arrived</h2>
            {c.channels.map((x) => (
              <div key={x.channel} className="space-y-1">
                <div className="flex justify-between text-[14px] text-[#17271D]">
                  {CHANNEL_WORDS[x.channel]}
                  <span className="font-semibold tabular-nums">{x.pct}%</span>
                </div>
                <Bar pct={x.pct} />
              </div>
            ))}
          </section>
        )}
      </div>
    </div>

    <section className={`${CARD_CLASS} p-5 md:p-6 space-y-3`} aria-labelledby="season-loss">
      <div>
        <h2 id="season-loss" className="text-[19px] font-semibold text-[#17271D]">Crops that may be lost</h2>
        <p className="text-[13.5px] text-[#5B665E]">Illustrative: an example, not measured.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        {CROP_LOSS_ILLUSTRATIVE.map((x) => (
          <div key={x.crop} className="p-4 rounded-xl bg-[#F4F6EF] border-l-[5px]" style={{ borderLeftColor: RISK_LEVEL_COLORS[x.level] }}>
            <span className="flex items-center justify-between text-[14.5px] font-semibold text-[#17271D]">
              {x.crop}
              <span className="text-[13px]">{x.level}</span>
            </span>
            <span className="block mt-1 text-[20px] font-semibold text-[#17271D] tabular-nums">{x.areaHa} ha</span>
            <span className="block text-[13.5px] text-[#5B665E]">{x.note}</span>
          </div>
        ))}
      </div>
    </section>
  </div>
);
