import React, { useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Download, EyeOff, Lock, Table2 } from 'lucide-react';
import { PermissionId, ReportItem } from '../types';
import {
  AnonymisedReport,
  FieldReportCheck,
  REPORT_TYPES,
  anonymiseReports,
  farmlandImg,
  fieldReportsToCsv,
} from '../data/musanzeData';
import { MUSANZE_SECTORS } from '../data/rwandaAdminData';
import { PillSelect } from './PillSelect';
import { PageHero } from './PageHero';
import { CARD_CLASS, EmptyState, PRIMARY_BUTTON, SECONDARY_BUTTON } from './coop/CoopUi';
import { ResultMark } from './research/ResultMark';
import { REPORT_TYPE_ICON } from './reportTypeIcons';

const PAGE_SIZE = 10;

const CHECK: Record<FieldReportCheck, { label: string; mark: 'right' | 'wrong' | 'early' }> = {
  agrees: { label: 'Agrees', mark: 'right' },
  differs: { label: 'Does not agree', mark: 'wrong' },
  not_checked: { label: 'Not checked yet', mark: 'early' },
};

interface ResearcherFieldDataViewProps {
  reports: ReportItem[];
  /** Permissions of the signed-in role (set by the administrator's permission matrix). */
  permissions: PermissionId[];
  onExport: (rows: number) => void;
}

const PageArrow: React.FC<{ label: string; disabled: boolean; onClick: () => void; children: React.ReactNode }> = ({ label, disabled, onClick, children }) => (
  <button
    type="button"
    disabled={disabled}
    onClick={onClick}
    aria-label={label}
    className="w-10 h-10 rounded-full flex items-center justify-center text-[#1F4A34] hover:bg-[#E4ECDB] disabled:opacity-30 disabled:cursor-not-allowed cursor-pointer"
  >
    {children}
  </button>
);

/** Field data: choose farmers' reports, see them without names, download exactly those. */
export const ResearcherFieldDataView: React.FC<ResearcherFieldDataViewProps> = ({ reports, permissions, onExport }) => {
  const [type, setType] = useState('all');
  const [sector, setSector] = useState('all');
  const [check, setCheck] = useState('all');
  const [page, setPage] = useState(1);

  const canView = permissions.includes('view_research_data');
  const canExport = permissions.includes('export_data');

  const all = useMemo(() => anonymiseReports(reports), [reports]);

  if (!canView) {
    return (
      <PageHero
        badge="Field data"
        badgeIcon={Lock}
        title="This page is locked for researchers."
        subtitle="Here you choose farmers' reports for your research. Ask the administrator to switch on “See research data”."
        image={farmlandImg}
        imageAlt="Farmland in Musanze"
      />
    );
  }

  // The type buttons count what the other two filters leave, so each shows what a tap will give
  const inPlace = all.filter((r) => (sector === 'all' || r.sector === sector) && (check === 'all' || r.check === check));
  const rows = inPlace.filter((r) => type === 'all' || r.type === type);
  const isFiltered = type !== 'all' || sector !== 'all' || check !== 'all';
  const hasUnchecked = all.some((r) => r.check === 'not_checked');

  const pageCount = Math.max(1, Math.ceil(rows.length / PAGE_SIZE));
  const current = Math.min(page, pageCount);
  const shown: AnonymisedReport[] = rows.slice((current - 1) * PAGE_SIZE, current * PAGE_SIZE);

  /** Change one filter and go back to the first page. */
  const choose = (setter: (v: string) => void) => (v: string) => {
    setter(v);
    setPage(1);
  };
  const showAll = () => {
    setType('all');
    setSector('all');
    setCheck('all');
    setPage(1);
  };

  const download = () => {
    const url = URL.createObjectURL(new Blob([fieldReportsToCsv(rows)], { type: 'text/csv' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = 'ihinga-field-data-anonymised.csv';
    a.click();
    URL.revokeObjectURL(url);
    onExport(rows.length);
  };

  const reportWord = (n: number) => (n === 1 ? 'report' : 'reports');

  return (
    <div className="space-y-6">
      <PageHero
        badge="Field data"
        badgeIcon={Table2}
        title={`${all.length} farmer ${reportWord(all.length)} ready for your research.`}
        subtitle="Here you choose the reports you need and download them. All reports are simulated."
        image={farmlandImg}
        imageAlt="Farmland in Musanze"
      >
        <p className="mt-4 inline-flex items-start gap-2 text-[14px] text-white/90 max-w-2xl">
          <EyeOff className="w-4 h-4 mt-0.5 flex-shrink-0" strokeWidth={1.75} />
          Farmers stay private: no names, phone numbers, cells, photos or written descriptions.
        </p>
      </PageHero>

      <section className={`${CARD_CLASS} p-5 md:p-6`} aria-labelledby="field-choose">
        <h2 id="field-choose" className="text-[19px] font-semibold text-[#17271D]">Which reports do you need?</h2>

        <div role="group" aria-label="What farmers reported" className="mt-4 grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
          {['all', ...REPORT_TYPES].map((t) => {
            const TypeIcon = t === 'all' ? Table2 : REPORT_TYPE_ICON[t as ReportItem['type']];
            const count = t === 'all' ? inPlace.length : inPlace.filter((r) => r.type === t).length;
            const isOn = type === t;
            return (
              <button
                key={t}
                type="button"
                aria-pressed={isOn}
                disabled={count === 0 && !isOn}
                onClick={() => choose(setType)(t)}
                className={`p-3.5 rounded-[12px] border text-left transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed ${
                  isOn ? 'bg-[#1F4A34] border-[#1F4A34] text-white' : 'bg-white border-[rgba(31,74,52,0.18)] text-[#17271D] enabled:hover:bg-[#E4ECDB]'
                }`}
              >
                <span className="flex items-center justify-between gap-2">
                  <TypeIcon className={`w-5 h-5 ${isOn ? 'text-white' : 'text-[#1F4A34]'}`} strokeWidth={1.5} />
                  <span className="text-[19px] font-semibold tabular-nums leading-none">{count}</span>
                </span>
                <span className="mt-2.5 block text-[14px] font-medium">{t === 'all' ? 'All types' : t}</span>
              </button>
            );
          })}
        </div>

        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 gap-3">
          <PillSelect
            label="Sector"
            value={sector}
            onChange={choose(setSector)}
            options={[{ value: 'all', label: 'All sectors' }, ...MUSANZE_SECTORS.map((s) => ({ value: s, label: s }))]}
          />
          <PillSelect
            label="Does it agree with our forecast?"
            value={check}
            onChange={choose(setCheck)}
            options={[
              { value: 'all', label: 'All reports' },
              { value: 'agrees', label: CHECK.agrees.label },
              { value: 'differs', label: CHECK.differs.label },
              ...(hasUnchecked || check === 'not_checked' ? [{ value: 'not_checked', label: CHECK.not_checked.label }] : []),
            ]}
          />
        </div>

        <div className="mt-5 pt-5 border-t border-[rgba(31,74,52,0.08)] flex flex-wrap items-center justify-between gap-3">
          <p className="text-[17px] font-semibold text-[#17271D] tabular-nums" aria-live="polite">
            {rows.length} {reportWord(rows.length)} chosen
          </p>
          <div className="flex flex-wrap items-center gap-2">
            {isFiltered && (
              <button type="button" onClick={showAll} className={SECONDARY_BUTTON}>
                Show all
              </button>
            )}
            {canExport ? (
              <button type="button" disabled={rows.length === 0} onClick={download} className={PRIMARY_BUTTON}>
                <Download className="w-4 h-4" strokeWidth={1.75} />
                Download (Excel, CSV)
              </button>
            ) : (
              <span className="inline-flex items-center gap-1.5 text-[13.5px] text-[#5B665E]">
                <Lock className="w-4 h-4" strokeWidth={1.5} />
                To download, ask the administrator for access
              </span>
            )}
          </div>
        </div>

        {rows.length === 0 ? (
          <EmptyState icon={Table2} text="No report fits these choices. Try another sector or show all." />
        ) : (
          <div className="mt-3 overflow-x-auto">
            <table className="w-full text-left text-[14px] border-collapse tabular-nums">
              <thead>
                <tr className="border-b border-[rgba(31,74,52,0.12)] text-[13.5px] text-[#5B665E]">
                  <th scope="col" className="py-3 pr-3 font-semibold">What was reported</th>
                  <th scope="col" className="py-3 px-3 font-semibold">Sector</th>
                  <th scope="col" className="py-3 px-3 font-semibold">Date</th>
                  <th scope="col" className="py-3 px-3 font-semibold">Officer's check</th>
                  <th scope="col" className="py-3 px-3 font-semibold">Our forecast</th>
                  <th scope="col" className="py-3 pl-3 font-semibold">Report number</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[rgba(31,74,52,0.08)]">
                {shown.map((r) => {
                  const TypeIcon = REPORT_TYPE_ICON[r.type];
                  return (
                    <tr key={r.id}>
                      <td className="py-2.5 pr-3 font-semibold text-[#17271D]">
                        <span className="flex items-center gap-2.5 whitespace-nowrap">
                          <TypeIcon className="w-5 h-5 text-[#1F4A34] flex-shrink-0" strokeWidth={1.5} />
                          {r.type}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-[#17271D]">{r.sector}</td>
                      <td className="py-2.5 px-3 text-[#17271D] whitespace-nowrap">{r.date}</td>
                      <td className="py-2.5 px-3 text-[#17271D] whitespace-nowrap">{r.status}</td>
                      <td className="py-2.5 px-3 text-[#17271D]">
                        <span className="flex items-center gap-2.5 whitespace-nowrap">
                          <ResultMark result={CHECK[r.check].mark} />
                          {CHECK[r.check].label}
                        </span>
                      </td>
                      <td className="py-2.5 pl-3 text-[#5B665E]">{r.id}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}

        {rows.length > PAGE_SIZE && (
          <div className="flex items-center justify-end gap-1 pt-3 border-t border-[rgba(31,74,52,0.08)] text-[14px] text-[#5B665E]">
            <PageArrow label="Previous page" disabled={current === 1} onClick={() => setPage(current - 1)}>
              <ChevronLeft className="w-5 h-5" strokeWidth={1.5} />
            </PageArrow>
            <span className="px-2 tabular-nums">
              Page {current} of {pageCount}
            </span>
            <PageArrow label="Next page" disabled={current === pageCount} onClick={() => setPage(current + 1)}>
              <ChevronRight className="w-5 h-5" strokeWidth={1.5} />
            </PageArrow>
          </div>
        )}
      </section>
    </div>
  );
};
