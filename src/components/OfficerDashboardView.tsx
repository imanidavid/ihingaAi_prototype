import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bug,
  CloudRain,
  Eye,
  ShieldCheck,
  ChevronRight,
  ChevronDown,
  PhoneCall,
  X,
  MapPin,
  Send,
  CheckCircle2,
} from 'lucide-react';
import { NavView, OfficerActiveWarning, ReportItem, RiskLevel, SectorRegisterEntry } from '../types';
import {
  OFFICER_DATA,
  NOW_DATE,
  LOW_RESPONSE_PCT,
  RISK_LEVEL_COLORS,
  FIELD_REPORT_WINDOW_DAYS,
  computeDistrictClimateRisk,
  computeSectorOverview,
  computeOfficerAttention,
  reportsInLastDays,
  totalRegisteredFarmers,
  reportTypeLabel,
} from '../data/musanzeData';
import { PageHelp, useDialog } from './a11y';
import { OFFICER_HELP } from './officer/officerHelp';

interface OfficerDashboardViewProps {
  /** Active warnings with delivery totals computed from `warningDeliveries`. */
  activeWarnings: OfficerActiveWarning[];
  reports: ReportItem[];
  /** Registered farmers per sector (administrator's sector register). */
  sectorRegister: SectorRegisterEntry[];
  firstName: string;
  onNavigateView: (view: NavView) => void;
  onShowToast: (message: string) => void;
  /** Open one report on Observations → To review (so the officer does not have to find it again). */
  onOpenReport?: (reportId: string) => void;
  /** Each sector's forecast risk (forecast series + threshold rules). */
  forecastRisk: Record<string, RiskLevel>;
}

const LEVELS_HIGH_FIRST: RiskLevel[] = ['Critical', 'High', 'Watch', 'Low'];

export const OfficerDashboardView: React.FC<OfficerDashboardViewProps> = ({
  activeWarnings,
  reports,
  sectorRegister,
  firstName,
  onNavigateView,
  onShowToast,
  forecastRisk,
  onOpenReport,
}) => {
  const [selectedSectorName, setSelectedSectorName] = useState<string | null>(null);
  const sectorDialogRef = useDialog<HTMLDivElement>(!!selectedSectorName, () => setSelectedSectorName(null));

  // Every number on this page is computed from the store: warnings + delivery records, reports,
  // the sector register and the forecast risk.
  const sectors = useMemo(
    () => computeSectorOverview(sectorRegister, activeWarnings, reports, forecastRisk),
    [sectorRegister, activeWarnings, reports, forecastRisk]
  );
  const selectedSector = sectors.find((s) => s.name === selectedSectorName) || null;
  const districtRisk = computeDistrictClimateRisk(
    sectors.map((s) => s.name),
    activeWarnings,
    forecastRisk
  );
  const riskCountLine = LEVELS_HIGH_FIRST.map((lvl) => ({ lvl, n: sectors.filter((s) => s.risk === lvl).length }))
    .filter((x) => x.n > 0)
    .map((x) => `${x.n} ${x.lvl}`)
    .join(' · ');
  const sectorsUnderWarning = sectors.filter((s) => s.warnings.length > 0);
  const affectedSectors = sectors.filter((s) => s.risk !== 'Low');
  const affectedFarmers = affectedSectors.reduce((sum, s) => sum + s.farmersCount, 0);
  const totalFarmers = totalRegisteredFarmers(sectorRegister);
  const reportsWaitingList = reports.filter((r) => r.status === 'Under review');
  const reports7Days = reportsInLastDays(reports).length;
  const attention = useMemo(() => computeOfficerAttention(activeWarnings, reports), [activeWarnings, reports]);
  const reportSortKey = (d: string) => `${d.slice(3, 5)}${d.slice(0, 2)}${d.slice(6)}`;
  const sectorRecentReports = selectedSector
    ? reportsInLastDays(reports)
        .filter((r) => r.sector === selectedSector.name)
        .sort((x, y) => reportSortKey(y.date).localeCompare(reportSortKey(x.date)))
    : [];
  const hour = NOW_DATE.getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const heroHeading =
    activeWarnings.length === 0
      ? `${greeting}, ${firstName}. No active warnings in Musanze.`
      : `${greeting}, ${firstName}. ${activeWarnings.length} active ${activeWarnings.length === 1 ? 'warning' : 'warnings'} across ${sectorsUnderWarning.length} ${sectorsUnderWarning.length === 1 ? 'sector' : 'sectors'}.`;

  const getRiskChip = (risk: RiskLevel) => {
    const styles: Record<RiskLevel, string> = {
      Critical: 'bg-[#C93B3B]/15 text-[#C93B3B] border-[#C93B3B]/30',
      High: 'bg-[#D9772F]/20 text-[#B85718] border-[#D9772F]/30',
      Watch: 'bg-[#D9A032]/20 text-[#9E6905] border-[#D9A032]/30',
      Low: 'bg-[#3E8E55]/15 text-[#2E6B40] border-[#3E8E55]/25',
    };
    return (
      <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${styles[risk]}`}>
        <span className="w-1.5 h-1.5 rounded-full" style={{ backgroundColor: RISK_LEVEL_COLORS[risk] }} />
        <span>{risk}</span>
      </span>
    );
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'Rainfall':
        return <CloudRain className="w-4 h-4 text-[#1F4A34]" strokeWidth={1.5} />;
      case 'Flood / damage':
        return <AlertTriangle className="w-4 h-4 text-[#1F4A34]" strokeWidth={1.5} />;
      case 'Crop condition':
        return <Eye className="w-4 h-4 text-[#1F4A34]" strokeWidth={1.5} />;
      case 'Pest / disease':
      default:
        return <AlertTriangle className="w-4 h-4 text-[#1F4A34]" strokeWidth={1.5} />;
    }
  };

  // What needs the officer: sectors where too few farmers saw a warning, and reports to review
  const lowSectors = attention.filter((a) => a.kind === 'low_response');
  const needCount = lowSectors.length + reportsWaitingList.length;
  const pestFirst = [...reportsWaitingList].sort(
    (x, y) => Number(y.type === 'Pest / disease') - Number(x.type === 'Pest / disease')
  );
  const [showAllSectors, setShowAllSectors] = useState(false);
  const [showAllReports, setShowAllReports] = useState(false);
  const watchedSectors = sectors.filter((s) => s.risk !== 'Low' || s.warnings.length > 0);
  const shownSectors = showAllSectors ? sectors : watchedSectors;
  const statusPills: { label: string; dot?: string }[] = [
    { label: `District risk: ${districtRisk}`, dot: RISK_LEVEL_COLORS[districtRisk] },
    { label: `${activeWarnings.length} active ${activeWarnings.length === 1 ? 'warning' : 'warnings'}` },
    {
      label: `${affectedSectors.length} of ${sectors.length} sectors at Watch or above · ${affectedFarmers.toLocaleString()} of ${totalFarmers.toLocaleString()} farmers`,
    },
    { label: `${reports7Days} field reports in ${FIELD_REPORT_WINDOW_DAYS} days` },
  ];

  return (
    <div className="space-y-6">
      {/* Hero: the answer first ("N things need you today"), the district status as one row of pills */}
      <div className="relative w-full rounded-[16px] overflow-hidden shadow-[0_2px_12px_rgba(31,74,52,0.08)] bg-[#1F4A34]">
        <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
          <img src={OFFICER_DATA.heroPhoto} alt="Aerial view of terraced farmland around Musanze" className="w-full h-full object-cover object-center" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#1F4A34]/95 via-[#1F4A34]/75 to-[#1F4A34]/10" />
          <div className="absolute inset-0 bg-[#1F4A34]/20 mix-blend-multiply" />
        </div>
        <div className="relative z-10 p-6 md:p-8 text-white">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-[12px] font-medium mb-3">
            <ShieldCheck className="w-3.5 h-3.5 text-[#E4ECDB]" strokeWidth={2} />
            <span>{OFFICER_DATA.heroBadge}</span>
          </div>
          <h1 className="text-[26px] md:text-[28px] font-normal leading-tight tracking-tight max-w-2xl">
            {greeting}, {firstName}.{' '}
            {needCount === 0 ? 'Nothing needs you right now.' : `${needCount} ${needCount === 1 ? 'thing needs' : 'things need'} you today.`}
          </h1>
          <p className="mt-2 text-[15px] text-white/90 max-w-2xl">
            {heroHeading.replace(`${greeting}, ${firstName}. `, '')} Below: who has not seen them, the reports to check, and each sector.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {statusPills.map((p) => (
              <span key={p.label} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/12 border border-white/20 text-[13px] text-white">
                {p.dot && <span className="w-2 h-2 rounded-full" style={{ backgroundColor: p.dot }} />}
                {p.label}
              </span>
            ))}
          </div>
          <div className="mt-5 flex flex-wrap gap-2.5">
            <button
              onClick={() => onNavigateView('warnings')}
              className="px-4 py-2 rounded-full bg-white text-[#17271D] text-[13px] font-semibold hover:bg-[#F4F6EF] transition-all shadow-xs cursor-pointer flex items-center gap-1.5"
            >
              <AlertTriangle className="w-4 h-4 text-[#1F4A34]" strokeWidth={1.5} />
              Warnings
            </button>
            <button
              onClick={() => onNavigateView('forecast')}
              className="px-4 py-2 rounded-full text-white border border-white/40 text-[13px] font-semibold hover:bg-white/10 transition-all cursor-pointer flex items-center gap-1.5"
            >
              <CloudRain className="w-4 h-4 text-[#E4ECDB]" strokeWidth={1.5} />
              Risk forecast
            </button>
          </div>
          <PageHelp help={OFFICER_HELP.dashboard} tone="dark" />
        </div>
      </div>

      <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Who has seen each warning: one card per warning, sector by sector, low sectors flagged with a call button */}
        <div className="lg:col-span-7 space-y-4">
          <div>
            <h2 className="text-[19px] font-semibold text-[#17271D]">Who has seen the warnings</h2>
            <p className="text-[13.5px] text-[#5B665E]">
              Farmers who pressed “I have seen it”, by sector. Under {LOW_RESPONSE_PCT}% needs a reminder.
            </p>
          </div>
          {activeWarnings.length === 0 && (
            <div className="p-5 rounded-[16px] bg-[#FBFCF8] border border-[rgba(31,74,52,0.10)] text-[14px] text-[#5B665E] flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-[#3E8E55]" strokeWidth={1.5} />
              No active warnings to follow up.
            </div>
          )}
          {activeWarnings.map((warn) => {
            const pct = warn.acknowledgedPct ?? 0;
            const breakdown = [...(warn.sectorBreakdown || [])].sort((x, y) => x.percentage - y.percentage);
            return (
              <div
                key={warn.id}
                className="bg-[#FBFCF8] rounded-[16px] p-5 border border-[rgba(31,74,52,0.10)] border-l-[6px] shadow-[0_2px_12px_rgba(31,74,52,0.05)] space-y-4"
                style={{ borderLeftColor: RISK_LEVEL_COLORS[warn.severity] }}
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      {getRiskChip(warn.severity)}
                      <h3 className="text-[16px] font-semibold text-[#17271D]">{warn.title}</h3>
                    </div>
                    <p className="mt-1 text-[13px] text-[#5B665E] flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#1F4A34]" />
                      {warn.affectedArea}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="block text-[24px] font-semibold text-[#17271D] tabular-nums leading-none">{pct}%</span>
                    <span className="block text-[12.5px] text-[#5B665E] tabular-nums mt-1">
                      {(warn.totalAcknowledged ?? 0).toLocaleString()} of {(warn.totalSent ?? 0).toLocaleString()} confirmed
                    </span>
                  </div>
                </div>

                {/* Sector by sector, lowest first (greens: progress, not risk) */}
                <div className="space-y-2.5">
                  {breakdown.map((b) => {
                    const low = b.totalCount > 0 && (warn.totalAcknowledged ?? 0) > 0 && b.percentage < LOW_RESPONSE_PCT;
                    return (
                      <div key={b.sector} className="flex items-center gap-3">
                        <span className="w-24 text-[13.5px] font-medium text-[#17271D] flex-shrink-0">{b.sector}</span>
                        <div className="flex-1 h-2.5 rounded-full bg-[rgba(31,74,52,0.12)] overflow-hidden">
                          <div className="h-full rounded-full bg-[#3E8E55]" style={{ width: `${b.percentage}%` }} />
                        </div>
                        <span className={`w-12 text-right text-[13.5px] tabular-nums ${low ? 'font-bold text-[#17271D]' : 'text-[#5B665E]'}`}>
                          {b.percentage}%
                        </span>
                        {low ? (
                          <button
                            onClick={() =>
                              onShowToast(
                                `Voice call queued for ${(b.totalCount - b.acknowledgedCount).toLocaleString()} farmers in ${b.sector}`
                              )
                            }
                            className="w-28 flex-shrink-0 inline-flex items-center justify-center gap-1 px-3 py-1.5 rounded-full bg-[#1F4A34] text-white text-[12.5px] font-semibold hover:bg-[#2C6343] cursor-pointer"
                          >
                            <PhoneCall className="w-3.5 h-3.5" strokeWidth={1.75} />
                            Call {(b.totalCount - b.acknowledgedCount).toLocaleString()}
                          </button>
                        ) : (
                          <span className="w-28 flex-shrink-0" />
                        )}
                      </div>
                    );
                  })}
                </div>

                {(warn.unacknowledgedCount ?? 0) > 0 && (
                  <button
                    onClick={() =>
                      onShowToast(`SMS and voice reminder queued for ${(warn.unacknowledgedCount ?? 0).toLocaleString()} farmers`)
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#1F4A34] border border-[rgba(31,74,52,0.22)] text-[13px] font-semibold hover:bg-[#E4ECDB] cursor-pointer"
                  >
                    <Send className="w-4 h-4" strokeWidth={1.75} />
                    Remind all {(warn.unacknowledgedCount ?? 0).toLocaleString()} who have not confirmed
                  </button>
                )}
              </div>
            );
          })}
        </div>

        {/* Reports to review: pest and disease first */}
        <div className="lg:col-span-5 bg-[#FBFCF8] rounded-[16px] p-5 border border-[rgba(31,74,52,0.10)] shadow-[0_2px_12px_rgba(31,74,52,0.05)] space-y-3">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-[19px] font-semibold text-[#17271D]">Reports to review</h2>
              <p className="text-[13.5px] text-[#5B665E]">From farmers. Pest and disease first.</p>
            </div>
            <span className="px-2.5 py-0.5 rounded-full bg-[#1F4A34] text-white text-[13px] font-semibold">{reportsWaitingList.length}</span>
          </div>
          {reportsWaitingList.length === 0 ? (
            <div className="p-4 rounded-xl bg-[#F4F6EF] text-[14px] text-[#5B665E] flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-[#3E8E55]" strokeWidth={1.5} />
              No reports are waiting.
            </div>
          ) : (
            <div className="divide-y divide-[rgba(31,74,52,0.06)]">
              {(showAllReports ? pestFirst : pestFirst.slice(0, 4)).map((rep) => {
                const pest = rep.type === 'Pest / disease';
                const linked = attention.find((a) => a.reportId === rep.id);
                return (
                  <button
                    key={rep.id}
                    type="button"
                    onClick={() => (onOpenReport ? onOpenReport(rep.id) : onNavigateView('observations'))}
                    className="w-full py-3 flex items-start gap-3 text-left hover:bg-[#F4F6EF]/60 -mx-2 px-2 rounded-xl transition-colors cursor-pointer group"
                  >
                    <span className="w-9 h-9 rounded-full bg-[#E4ECDB] flex items-center justify-center flex-shrink-0">
                      {pest ? <Bug className="w-4.5 h-4.5 text-[#1F4A34]" strokeWidth={1.5} /> : getTypeIcon(rep.type)}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-[14.5px] font-semibold text-[#17271D] leading-snug group-hover:text-[#1F4A34]">{rep.title}</span>
                      <span className="block text-[12.5px] text-[#5B665E]">
                        {rep.farmer} · {rep.sector}, {rep.cell} · {rep.date}
                      </span>
                      {linked && linked.level !== 'Low' && (
                        <span className="mt-1 inline-flex items-center gap-1.5 text-[12px] font-semibold text-[#17271D]">
                          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: RISK_LEVEL_COLORS[linked.level] }} />
                          Under an active {linked.level} warning
                        </span>
                      )}
                    </span>
                    <ChevronRight className="w-4 h-4 text-[#5B665E] mt-2 flex-shrink-0" />
                  </button>
                );
              })}
            </div>
          )}
          {reportsWaitingList.length > 4 && (
            <button
              type="button"
              onClick={() => setShowAllReports((v) => !v)}
              className="text-[13.5px] font-semibold text-[#1F4A34] hover:underline cursor-pointer"
            >
              {showAllReports ? 'Show fewer' : `See all ${reportsWaitingList.length}`}
            </button>
          )}
          <button
            onClick={() => onNavigateView('observations')}
            className="w-full py-2.5 rounded-full bg-[#1F4A34] text-white text-[13.5px] font-semibold hover:bg-[#2C6343] cursor-pointer flex items-center justify-center gap-1.5"
          >
            <Eye className="w-4 h-4" strokeWidth={1.5} />
            Open the review page
          </button>
        </div>
      </section>

      {/* Sectors: those at Watch or above, all 15 on tap */}
      <section className="bg-[#FBFCF8] rounded-[16px] p-5 md:p-6 border border-[rgba(31,74,52,0.10)] shadow-[0_2px_12px_rgba(31,74,52,0.05)] space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <h2 className="text-[19px] font-semibold text-[#17271D]">Sectors</h2>
            <p className="text-[13.5px] text-[#5B665E]">
              {showAllSectors ? `All ${sectors.length} sectors, highest risk first.` : `The ${watchedSectors.length} sectors at Watch or above, or under a warning.`} Press a sector for its warnings and reports.
            </p>
          </div>
          <span className="text-[12.5px] font-medium text-[#1F4A34] bg-[#E4ECDB] px-3 py-1 rounded-full">{riskCountLine}</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[rgba(31,74,52,0.08)] text-[12px] font-semibold text-[#5B665E]">
                <th className="pb-2.5 pl-2">Sector</th>
                <th className="pb-2.5">Climate risk</th>
                <th className="pb-2.5">Active warnings</th>
                <th className="pb-2.5 text-right">Farmers</th>
                <th className="pb-2.5 pr-2 text-right">Reports, last {FIELD_REPORT_WINDOW_DAYS} days</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[rgba(31,74,52,0.06)] text-[13.5px]">
              {shownSectors.map((sec) => (
                <tr key={sec.name} onClick={() => setSelectedSectorName(sec.name)} className="hover:bg-[#F4F6EF]/70 transition-colors cursor-pointer group">
                  <td className="py-3 pl-2 font-semibold text-[#17271D]">
                    {/* The name is the real button, so the row also works with the keyboard */}
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedSectorName(sec.name);
                      }}
                      aria-label={`${sec.name}: open its warnings and reports`}
                      className="inline-flex items-center gap-1 group-hover:text-[#1F4A34] cursor-pointer rounded-full"
                    >
                      {sec.name}
                      <ChevronRight className="w-3.5 h-3.5 text-[#5B665E]" />
                    </button>
                  </td>
                  <td className="py-3">{getRiskChip(sec.risk)}</td>
                  <td className="py-3 text-[#17271D]">
                    {sec.warnings.length > 0 ? (
                      <span className="flex flex-wrap gap-x-3 gap-y-1">
                        {sec.warnings.map((w) => (
                          <span key={w.id} className="inline-flex items-center gap-1.5 text-[13px]">
                            <span className="w-2 h-2 rounded-full" style={{ backgroundColor: RISK_LEVEL_COLORS[w.level] }} />
                            {w.title}
                          </span>
                        ))}
                      </span>
                    ) : (
                      <span className="text-[#5B665E]">—</span>
                    )}
                  </td>
                  <td className="py-3 text-right tabular-nums">{sec.farmersCount.toLocaleString()}</td>
                  <td className="py-3 pr-2 text-right tabular-nums">{sec.reports7Days}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {sectors.length > watchedSectors.length && (
          <button
            type="button"
            onClick={() => setShowAllSectors((v) => !v)}
            className="inline-flex items-center gap-1 text-[13.5px] font-semibold text-[#1F4A34] hover:underline cursor-pointer"
          >
            <ChevronDown className={`w-4 h-4 transition-transform ${showAllSectors ? 'rotate-180' : ''}`} />
            {showAllSectors ? 'Show only sectors at risk' : `Show all ${sectors.length} sectors`}
          </button>
        )}
      </section>

      {/* ========================================================================= */}
      {/* SECTOR DETAIL DRAWER (FIX 4: Late Blight uses High #D9772F, real cell names) */}
      {/* ========================================================================= */}
      {selectedSector && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/40 backdrop-blur-xs animate-in fade-in"
          onClick={() => setSelectedSectorName(null)}
        >
          <div
            ref={sectorDialogRef}
            role="dialog"
            aria-modal="true"
            aria-label={`${selectedSector.name} sector`}
            className="w-full max-w-md bg-[#FBFCF8] h-full shadow-2xl p-6 flex flex-col justify-between overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="space-y-5">
              {/* Drawer Header */}
              <div className="flex items-center justify-between pb-3 border-b border-[rgba(31,74,52,0.08)]">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-[20px] font-semibold text-[#17271D]">
                      {selectedSector.name} sector
                    </h3>
                    {getRiskChip(selectedSector.risk)}
                  </div>
                  <p className="text-[12px] text-[#5B665E] mt-0.5">
                    Musanze District · warnings and farmer reports
                  </p>
                </div>
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => setSelectedSectorName(null)}
                  className="w-8 h-8 rounded-full bg-[#F4F6EF] flex items-center justify-center text-[#5B665E] hover:text-[#17271D] hover:bg-[#E4ECDB] transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Stats Summary */}
              <div className="grid grid-cols-3 gap-2.5">
                <div className="p-3 rounded-xl bg-[#F4F6EF]/80 border border-[rgba(31,74,52,0.06)] text-center">
                  <span className="block text-[12px] text-[#5B665E]">Farmers</span>
                  <span className="text-[16px] font-semibold text-[#17271D]">
                    {selectedSector.farmersCount.toLocaleString()}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-[#F4F6EF]/80 border border-[rgba(31,74,52,0.06)] text-center">
                  <span className="block text-[12px] text-[#5B665E]">Active warnings</span>
                  <span className="text-[16px] font-semibold text-[#17271D]">
                    {selectedSector.warnings.length}
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-[#F4F6EF]/80 border border-[rgba(31,74,52,0.06)] text-center">
                  <span className="block text-[12px] text-[#5B665E]">Confirmed</span>
                  <span className="text-[14px] font-semibold text-[#17271D]">
                    {selectedSector.acknowledgement.length > 0
                      ? selectedSector.acknowledgement.map((a) => `${a.pct}%`).join(' / ')
                      : '—'}
                  </span>
                </div>
              </div>

              {/* Warnings List (FIX 4: Late Blight row uses High #D9772F) */}
              <div className="space-y-2">
                <h4 className="text-[13px] font-semibold text-[#17271D]">Active warnings</h4>
                {selectedSector.warnings.length > 0 ? (
                  <div className="space-y-2">
                    {selectedSector.warnings.map((w) => {
                      const ack = selectedSector.acknowledgement.find((a) => a.warningId === w.id);
                      return (
                        <div
                          key={w.id}
                          className="p-3 rounded-xl border bg-[#F4F6EF]/70 border-[rgba(31,74,52,0.10)] flex items-center justify-between gap-2 text-[13px] text-[#17271D]"
                        >
                          <div className="space-y-0.5">
                            <span className="font-medium block">{w.title}</span>
                            {ack && (
                              <span className="text-[11.5px] text-[#5B665E] tabular-nums">
                                {ack.acknowledged.toLocaleString()} of {ack.sent.toLocaleString()} confirmed ({ack.pct}%)
                              </span>
                            )}
                          </div>
                          {getRiskChip(w.level)}
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-[#F4F6EF] text-[12.5px] text-[#5B665E]">
                    No active warnings for this sector.
                  </div>
                )}
              </div>

              {/* Recent Field Reports (FIX 4: Jean-Baptiste reports attributed to Bisoke cell) */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-[13px] font-semibold text-[#17271D]">
                    Recent reports (last {FIELD_REPORT_WINDOW_DAYS} days)
                  </h4>
                  <span className="text-[11.5px] text-[#5B665E]">
                    {selectedSector.reports7Days} reported
                  </span>
                </div>

                <div className="divide-y divide-[rgba(31,74,52,0.06)] border border-[rgba(31,74,52,0.08)] rounded-xl overflow-hidden bg-white">
                  {sectorRecentReports.length > 0 ? (
                    sectorRecentReports.map((r) => (
                      <div key={r.id} className="p-3 space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="text-[13px] font-medium text-[#17271D]">{r.title}</span>
                          <span className="text-[11px] text-[#5B665E] tabular-nums">{r.date}</span>
                        </div>
                        <div className="text-[11.5px] text-[#5B665E] flex items-center gap-1.5">
                          <span className="font-medium text-[#17271D]">{r.farmer}</span>
                          <span>·</span>
                          <span>{r.cell}</span>
                          <span>·</span>
                          <span>{reportTypeLabel(r)}</span>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="p-4 text-center text-[12px] text-[#5B665E]">
                      No reports in the last {FIELD_REPORT_WINDOW_DAYS} days.
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Drawer Footer (Sentence case) */}
            <div className="pt-4 border-t border-[rgba(31,74,52,0.08)] flex items-center justify-end gap-2">
              <button
                onClick={() => setSelectedSectorName(null)}
                className="px-5 py-2 rounded-full bg-[#1F4A34] text-white text-[12.5px] font-medium hover:bg-[#2C6343] transition-colors shadow-xs cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
