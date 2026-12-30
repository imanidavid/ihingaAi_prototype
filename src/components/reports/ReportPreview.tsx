import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { CheckCircle2, Download, Printer, Send, X } from 'lucide-react';
import { GeneratedReport, RiskLevel } from '../../types';
import { CHANNEL_WORDS, CROP_LOSS_ILLUSTRATIVE, ReportContent, periodWords, scopeWords } from '../../data/reportsModuleData';
import { FORECAST_RISK_DAYS, NOW, RISK_LEVEL_COLORS } from '../../data/musanzeData';
import { ReportRiskMap } from './ReportRiskMap';

const num = (n: number) => n.toLocaleString('en-US');

const Level: React.FC<{ level: RiskLevel }> = ({ level }) => (
  <span className="inline-flex items-center gap-1.5 whitespace-nowrap">
    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: RISK_LEVEL_COLORS[level] }} />
    {level}
  </span>
);

const Part: React.FC<{ title: string; about?: string; children: React.ReactNode }> = ({ title, about, children }) => (
  <section className="space-y-3">
    <div>
      <h2 className="text-[17px] font-semibold text-[#17271D]">{title}</h2>
      {about && <p className="text-[13px] text-[#5B665E]">{about}</p>}
    </div>
    {children}
  </section>
);

const Table: React.FC<{ head: string[]; rows: React.ReactNode[][] }> = ({ head, rows }) => (
  <div className="overflow-x-auto">
    <table className="w-full text-left text-[13px] border-collapse tabular-nums">
      <thead>
        <tr className="border-b border-[#17271D]/25">
          {head.map((h, i) => (
            <th key={h} className={`py-2 font-semibold text-[#17271D] align-bottom ${i === 0 ? 'pr-3' : 'px-3'}`}>{h}</th>
          ))}
        </tr>
      </thead>
      <tbody className="divide-y divide-[rgba(31,74,52,0.10)]">
        {rows.map((cells, i) => (
          <tr key={i}>
            {cells.map((c, j) => (
              <td key={j} className={`py-2 text-[#17271D] ${j === 0 ? 'pr-3 font-semibold' : 'px-3'}`}>{c}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  </div>
);

const BAR_BUTTON =
  'px-3.5 h-9 rounded-full text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors';

/** The report as a page: read it, then send or save it. Drawn next to the app so only the page is printed. */
export const ReportPreview: React.FC<{
  report: GeneratedReport;
  content: ReportContent;
  canDownload: boolean;
  onPdf: () => void;
  onExcel: () => void;
  onSend: () => void;
  onClose: () => void;
}> = ({ report, content: c, canDownload, onPdf, onExcel, onSend, onClose }) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && !document.querySelector('[data-report-send]') && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  const on = report.sections;

  return createPortal(
    <div id="report-print-root" className="fixed inset-0 z-50 overflow-y-auto bg-black/50">
      <div role="dialog" aria-modal="true" aria-label={report.title} className="max-w-[860px] mx-auto p-3 md:p-6">
        <div className="no-print sticky top-3 z-10 mb-3 p-2.5 pl-5 rounded-full bg-[#1F4A34] text-white flex flex-wrap items-center gap-2 shadow-md">
          <span className="mr-auto text-[13.5px]">{report.status === 'Sent' ? 'Already sent' : 'Draft: read it, then send it'}</span>
          {canDownload && (
            <>
              <button type="button" onClick={onPdf} className={`${BAR_BUTTON} bg-white/15 hover:bg-white/25`}>
                <Printer className="w-4 h-4" strokeWidth={1.75} />
                Save as PDF
              </button>
              <button type="button" onClick={onExcel} className={`${BAR_BUTTON} bg-white/15 hover:bg-white/25`}>
                <Download className="w-4 h-4" strokeWidth={1.75} />
                Excel
              </button>
            </>
          )}
          <button type="button" onClick={onSend} className={`${BAR_BUTTON} bg-white text-[#1F4A34] hover:bg-[#E4ECDB]`}>
            <Send className="w-4 h-4" strokeWidth={1.75} />
            {report.status === 'Sent' ? 'Send again' : 'Send'}
          </button>
          <button type="button" onClick={onClose} aria-label="Close" className="w-9 h-9 rounded-full hover:bg-white/15 flex items-center justify-center cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <article className="report-paper bg-white rounded-[16px] shadow-xl p-6 md:p-12 space-y-8 text-[#17271D]">
          <header className="border-b border-[#17271D]/15 pb-5">
            <p className="text-[13px] text-[#5B665E]">IHINGA AI · Musanze District</p>
            <h1 className="mt-1 text-[26px] font-semibold leading-tight">{report.title}</h1>
            <p className="mt-2 text-[13.5px] text-[#5B665E]">
              {periodWords(report)} · {scopeWords(report.sectors)}
              <span className="block">
                Made by {report.createdBy} on {report.date}
              </span>
            </p>
          </header>

          {on.executiveSummary && (
            <Part title="Summary">
              <p className="text-[15px] leading-relaxed">{c.summary}</p>
            </Part>
          )}

          {on.riskBySector && (
            <Part title="Risk per sector" about={`Risk and rain are as of today, ${NOW.dateFormatted}.`}>
              <ReportRiskMap risks={Object.fromEntries(c.sectors.map((s) => [s.name, s.risk]))} />
              <Table
                head={['Sector', 'Risk today', `Rain, next ${FORECAST_RISK_DAYS} days`, 'Active warnings', 'Farmer reports', 'Farmers']}
                rows={c.sectors.map((s) => [s.name, <Level level={s.risk} />, `${s.rainMm} mm`, s.activeWarnings, s.reports, num(s.farmers)])}
              />
            </Part>
          )}

          {on.warnings && (
            <Part title="Warnings" about="Sent in this period. Confirmed means the farmer said they saw it.">
              {c.warnings.length === 0 ? (
                <p className="text-[14px]">No warning was sent in this period.</p>
              ) : (
                <Table
                  head={['Warning', 'Level', 'Where', 'Now', 'Came true', 'Confirmed']}
                  rows={c.warnings.map((w) => [
                    w.title,
                    <Level level={w.severity} />,
                    c.isAll && w.area.length === c.names.length ? 'All sectors' : w.area.join(', '),
                    w.isActive ? 'Active' : 'Ended',
                    w.cameTrue ? 'Yes' : 'Not known',
                    w.confirmedPct === null ? 'Too early to tell' : `${num(w.confirmed)} of ${num(w.sent)} (${w.confirmedPct}%)`,
                  ])}
                />
              )}
            </Part>
          )}

          {on.fieldReports && (
            <Part title="What farmers reported" about={`${num(c.fieldReports.total)} reports from ${num(c.fieldReports.farmers)} farmers in this period.`}>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {c.fieldReports.byType.map((t) => (
                  <div key={t.type} className="p-3 rounded-xl bg-[#F4F6EF]">
                    <span className="block text-[20px] font-semibold tabular-nums">{t.count}</span>
                    <span className="block text-[13px]">{t.type}</span>
                  </div>
                ))}
              </div>
            </Part>
          )}

          {on.engagement && (
            <Part title="Farmers who take part">
              <ul className="space-y-2 text-[14px]">
                {[
                  c.confirmations.sent > 0
                    ? `Farmers confirmed ${num(c.confirmations.confirmed)} of the ${num(c.confirmations.sent)} warnings they received in this period.`
                    : 'No warning from this period has been confirmed yet.',
                  `${num(c.fieldReports.farmers)} of ${num(c.farmers)} registered farmers sent a report.`,
                  ...(c.channels ? [`Warnings arrived by ${c.channels.map((x) => `${CHANNEL_WORDS[x.channel] === 'SMS' ? 'SMS' : CHANNEL_WORDS[x.channel].toLowerCase()} (${x.pct}%)`).join(', ')}.`] : []),
                ].map((line) => (
                  <li key={line} className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 mt-0.5 text-[#3E8E55] flex-shrink-0" strokeWidth={1.75} />
                    {line}
                  </li>
                ))}
              </ul>
            </Part>
          )}

          {on.cropLossEstimate && (
            <Part title="Crop loss" about="Illustrative: an example for the whole district, not measured.">
              <Table head={['Crop', 'Area', 'Risk', 'Why']} rows={CROP_LOSS_ILLUSTRATIVE.map((x) => [x.crop, <span className="whitespace-nowrap">{x.areaHa} ha</span>, <Level level={x.level} />, x.note])} />
            </Part>
          )}

          <footer className="pt-4 border-t border-[#17271D]/15 text-[12.5px] text-[#5B665E]">
            IHINGA AI prototype. All data is simulated.
          </footer>
        </article>
      </div>
    </div>,
    document.body
  );
};
