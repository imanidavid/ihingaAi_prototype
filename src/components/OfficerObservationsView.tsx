import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  Bug,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  CloudRain,
  Eye,
  FileText,
  HelpCircle,
  MapPin,
  Sprout,
  X,
} from 'lucide-react';
import { DistrictFieldReportItem, ObservationStatus, RiskLevel, WarningItem } from '../types';
import {
  FIELD_REPORT_WINDOW_DAYS,
  RISK_LEVEL_COLORS,
  computeReportValidation,
  reportTypeLabel,
  reportsInLastDays,
  rwandaHillsImg,
  warningCoversSector,
} from '../data/musanzeData';
import { CommunityObservationMap } from './CommunityObservationMap';

interface OfficerObservationsViewProps {
  reports: DistrictFieldReportItem[];
  onVerifyReport: (reportId: string, feedbackMessage?: string, checkForecast?: boolean) => void;
  onAskMoreInfo: (reportId: string, message: string) => void;
  onRejectReport: (reportId: string, reason: string) => void;
  onShowToast: (message: string) => void;
  /** Called when the officer opens a farmer's report (data access tracking). */
  onOpenReport?: (report: DistrictFieldReportItem) => void;
  /** Report to show first in To review (opened from the dashboard or the bell). */
  initialReportId?: string;
  /** Active warnings: a report under an active pest/disease warning is flagged and reviewed first. */
  activeWarnings?: WarningItem[];
}

/** One-tap answers to the farmer, plain words. */
const QUICK_REPLIES = [
  'Thank you. This matches what we expected.',
  'Please add a photo of the affected rows.',
  'Thank you. We already sent a warning for this.',
];

type Icon = React.ComponentType<{ className?: string; strokeWidth?: number }>;
/** Report-type icons: greens only (a report type is not a risk level). */
const TYPE_ICON: Record<DistrictFieldReportItem['type'], Icon> = {
  Rainfall: CloudRain,
  'Flood / damage': AlertTriangle,
  'Crop condition': Sprout,
  'Pest / disease': Bug,
  Other: FileText,
};

const STATUS_FILTERS: ('All' | ObservationStatus)[] = ['All', 'Under review', 'Verified', 'Needs more info', 'Rejected'];

/**
 * Officer Observations: "Which farmer reports need me, and what do they tell us?" The hero answers
 * it, To review is a list plus one review panel, All reports is the record, and Map & accuracy shows
 * where reports come from and how often they matched the forecast — all computed from `reports`.
 */
export const OfficerObservationsView: React.FC<OfficerObservationsViewProps> = ({
  reports,
  onVerifyReport,
  onAskMoreInfo,
  onRejectReport,
  onShowToast,
  onOpenReport,
  initialReportId,
  activeWarnings = [],
}) => {
  const [activeTab, setActiveTab] = useState<'review' | 'all' | 'map'>('review');

  /** The active pest/disease warning covering a report's sector, if any. */
  const warningFor = (r: DistrictFieldReportItem) =>
    r.type === 'Pest / disease' || r.type === 'Crop condition'
      ? activeWarnings.find((w) => w.status === 'Active' && w.riskGroup === 'pest_disease' && warningCoversSector(w, r.sector))
      : undefined;

  // To review: pest and disease first, then reports under an active warning, then newest
  const toReview = useMemo(
    () =>
      reports
        .filter((r) => r.status === 'Under review')
        .sort(
          (a, b) =>
            Number(b.type === 'Pest / disease') - Number(a.type === 'Pest / disease') ||
            Number(!!warningFor(b)) - Number(!!warningFor(a))
        ),
    [reports, activeWarnings]
  );
  const [selectedId, setSelectedId] = useState<string>(
    initialReportId && toReview.some((r) => r.id === initialReportId) ? initialReportId : toReview[0]?.id || ''
  );
  const active = toReview.find((r) => r.id === selectedId) || toReview[0];
  const [reply, setReply] = useState('');
  const [useForForecast, setUseForForecast] = useState(true);
  const [replyError, setReplyError] = useState<string | null>(null);

  const select = (r: DistrictFieldReportItem) => {
    setSelectedId(r.id);
    setReply('');
    setReplyError(null);
    onOpenReport?.(r);
  };

  // All reports
  const [statusFilter, setStatusFilter] = useState<'All' | ObservationStatus>('All');
  const [page, setPage] = useState(1);
  const pageSize = 10;
  const filtered = reports.filter((r) => statusFilter === 'All' || r.status === statusFilter);
  const totalPages = Math.ceil(filtered.length / pageSize) || 1;
  const pageRows = filtered.slice((page - 1) * pageSize, page * pageSize);

  // Map & accuracy, all computed
  const recent = reportsInLastDays(reports);
  const validation = computeReportValidation(reports);
  const sectorCounts = recent.reduce<Record<string, number>>((m, r) => ({ ...m, [r.sector]: (m[r.sector] ?? 0) + 1 }), {});
  const busiest = Object.entries(sectorCounts).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 'Kinigi';
  const sectorsReporting = Object.keys(sectorCounts).length;

  const typeIcon = (r: DistrictFieldReportItem, cls = 'w-4 h-4') => {
    const I = TYPE_ICON[r.type] ?? FileText;
    return <I className={`${cls} text-[#1F4A34]`} strokeWidth={1.5} />;
  };

  const statusChip = (status: ObservationStatus) => {
    const map: Record<string, { icon: Icon; text: string; cls: string }> = {
      Verified: { icon: Check, text: 'Verified', cls: 'bg-[#E4ECDB] text-[#1F4A34] border-[rgba(31,74,52,0.12)]' },
      'Needs more info': { icon: AlertCircle, text: 'Asked for more', cls: 'bg-white text-[#17271D] border-[#17271D]/40' },
      Rejected: { icon: X, text: 'Not used', cls: 'bg-white text-[#5B665E] border-[rgba(31,74,52,0.22)]' },
    };
    const m = map[status] ?? { icon: Clock, text: 'To review', cls: 'bg-[#F4F6EF] text-[#17271D] border-[rgba(31,74,52,0.22)]' };
    const I = m.icon;
    return (
      <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[12px] font-medium border ${m.cls}`}>
        <I className="w-3.5 h-3.5" strokeWidth={1.75} />
        {m.text}
      </span>
    );
  };

  const decide = (kind: 'verify' | 'ask' | 'reject') => {
    if (!active) return;
    const text = reply.trim();
    if (kind !== 'verify' && !text) {
      setReplyError(kind === 'ask' ? 'Write what the farmer should add before asking.' : 'Write why the report is not used, so the farmer understands.');
      return;
    }
    if (kind === 'verify') {
      onVerifyReport(active.id, text || 'Thank you. Your report was checked.', useForForecast);
      onShowToast(`Report from ${active.farmer} verified`);
    } else if (kind === 'ask') {
      onAskMoreInfo(active.id, text);
      onShowToast(`Asked ${active.farmer} for more`);
    } else {
      onRejectReport(active.id, text);
      onShowToast(`Report from ${active.farmer} not used`);
    }
    setReply('');
    setReplyError(null);
  };

  const tabs: { id: 'review' | 'all' | 'map'; label: string }[] = [
    { id: 'review', label: `To review (${toReview.length})` },
    { id: 'all', label: `All reports (${reports.length})` },
    { id: 'map', label: 'Map & accuracy' },
  ];

  return (
    <div className="space-y-6 pb-20">
      {/* Hero: the answer first */}
      <div className="relative w-full rounded-[16px] overflow-hidden shadow-[0_2px_12px_rgba(31,74,52,0.08)] bg-[#1F4A34]">
        <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
          <img src={rwandaHillsImg} alt="Terraced farm hills" className="w-full h-full object-cover object-center" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#1F4A34]/95 via-[#1F4A34]/75 to-[#1F4A34]/10" />
          <div className="absolute inset-0 bg-[#1F4A34]/20 mix-blend-multiply" />
        </div>
        <div className="relative z-10 p-6 md:p-8 text-white">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-[12px] font-medium mb-3">
            <Eye className="w-3.5 h-3.5 text-[#E4ECDB]" strokeWidth={2} />
            <span>Observations · Musanze</span>
          </div>
          <h1 className="text-[26px] md:text-[28px] font-normal leading-tight tracking-tight max-w-3xl">
            {toReview.length === 0
              ? 'All caught up. No report is waiting.'
              : `${toReview.length} ${toReview.length === 1 ? 'report is' : 'reports are'} waiting for you.${toReview.some((r) => r.type === 'Pest / disease') ? ' Pest and disease first.' : ''}`}
          </h1>
          <p className="mt-2 text-[15px] text-white/90 max-w-3xl">
            Check what farmers saw in their fields, answer them, and use their reports to test the forecast.
          </p>
          <div className="mt-4 flex flex-wrap gap-2">
            {[
              `${recent.length} reports in ${FIELD_REPORT_WINDOW_DAYS} days`,
              `${sectorsReporting} of 15 sectors reporting`,
              `Forecast matched ${validation.matched} of ${validation.used} checked (${validation.pct}%)`,
            ].map((p) => (
              <span key={p} className="px-3 py-1 rounded-full bg-white/12 border border-white/20 text-[13px]">
                {p}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="inline-flex p-1 rounded-full bg-[#FBFCF8] border border-[rgba(31,74,52,0.12)] shadow-xs">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`px-4 py-1.5 rounded-full text-[13px] font-medium transition-all cursor-pointer ${
              activeTab === t.id ? 'bg-[#1F4A34] text-white font-semibold shadow-xs' : 'text-[#5B665E] hover:text-[#17271D]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* TO REVIEW: list + one review panel */}
      {activeTab === 'review' &&
        (toReview.length === 0 ? (
          <div className="bg-[#FBFCF8] rounded-[16px] p-10 text-center border border-[rgba(31,74,52,0.10)] shadow-[0_2px_12px_rgba(31,74,52,0.05)] space-y-2">
            <span className="w-12 h-12 rounded-full bg-[#E4ECDB] flex items-center justify-center mx-auto">
              <CheckCircle2 className="w-6 h-6 text-[#1F4A34]" strokeWidth={1.75} />
            </span>
            <h2 className="text-[18px] font-semibold text-[#17271D]">Every report has an answer.</h2>
            <p className="text-[14px] text-[#5B665E]">New reports from farmers appear here as they come in.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-7 space-y-3">
              <p className="text-[13.5px] text-[#5B665E]">Pest and disease first. Click a report to check it on the right.</p>
              {toReview.map((r) => {
                const selected = r.id === active?.id;
                const w = warningFor(r);
                return (
                  <button
                    key={r.id}
                    type="button"
                    onClick={() => select(r)}
                    aria-pressed={selected}
                    className={`w-full text-left p-4 rounded-[16px] border transition-all cursor-pointer flex items-start gap-3 ${
                      selected ? 'bg-[#E4ECDB]/55 border-[#1F4A34] shadow-xs' : 'bg-[#FBFCF8] border-[rgba(31,74,52,0.10)] hover:border-[rgba(31,74,52,0.25)]'
                    }`}
                  >
                    {r.photoUrl ? (
                      <img src={r.photoUrl} alt="" className="w-14 h-14 rounded-[12px] object-cover flex-shrink-0 bg-[#E4ECDB]" onError={(e) => (e.currentTarget.style.display = 'none')} />
                    ) : (
                      <span className="w-14 h-14 rounded-[12px] bg-[#E4ECDB] flex items-center justify-center flex-shrink-0">{typeIcon(r, 'w-6 h-6')}</span>
                    )}
                    <span className="min-w-0 flex-1">
                      <span className="block text-[12.5px] text-[#5B665E]">{reportTypeLabel(r)}</span>
                      <span className="block text-[15.5px] font-semibold text-[#17271D] leading-snug">{r.title}</span>
                      <span className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-0.5 text-[12.5px] text-[#5B665E]">
                        <span className="font-semibold text-[#17271D]">{r.farmer}</span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3.5 h-3.5 text-[#1F4A34]" />
                          {r.sector} · {r.cell}
                        </span>
                        <span className="inline-flex items-center gap-1 tabular-nums">
                          <Clock className="w-3.5 h-3.5" />
                          {r.date}
                        </span>
                      </span>
                      {w && (
                        <span className="mt-1.5 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-[#17271D]">
                          <span className="w-2 h-2 rounded-full" style={{ backgroundColor: RISK_LEVEL_COLORS[w.severity as RiskLevel] }} />
                          Under the active {w.severity} warning: {w.title}
                        </span>
                      )}
                    </span>
                    <ChevronRight className={`w-5 h-5 flex-shrink-0 mt-4 ${selected ? 'text-[#1F4A34]' : 'text-[#5B665E]/50'}`} />
                  </button>
                );
              })}
            </div>

            {active && (
              <div className="lg:col-span-5 bg-[#FBFCF8] rounded-[16px] border border-[rgba(31,74,52,0.12)] shadow-[0_2px_12px_rgba(31,74,52,0.06)] sticky top-24 max-h-[calc(100vh-140px)] flex flex-col overflow-hidden">
                <div className="p-5 overflow-y-auto space-y-4 flex-1">
                  <div>
                    <span className="block text-[12.5px] text-[#5B665E]">
                      {active.farmer} · {active.sector}, {active.cell} · {active.date}
                    </span>
                    <h2 className="text-[19px] font-semibold text-[#17271D] leading-snug mt-0.5">{active.title}</h2>
                  </div>
                  {active.photoUrl && (
                    <img
                      src={active.photoUrl}
                      alt={active.title}
                      className="w-full max-h-48 rounded-xl object-cover border border-[rgba(31,74,52,0.10)]"
                      onError={(e) => (e.currentTarget.style.display = 'none')}
                    />
                  )}
                  <div>
                    <span className="block text-[12.5px] font-semibold text-[#5B665E] mb-1">What the farmer saw</span>
                    <p className="text-[14px] text-[#17271D] leading-relaxed p-3 rounded-xl bg-white border border-[rgba(31,74,52,0.08)]">{active.description}</p>
                  </div>
                  <div className="p-3 rounded-xl bg-[#E4ECDB]/60 border border-[rgba(31,74,52,0.15)] flex items-start gap-2 text-[13px]">
                    <CheckCircle2 className="w-4 h-4 text-[#1F4A34] flex-shrink-0 mt-0.5" />
                    <span>
                      <span className="font-semibold text-[#1F4A34]">Against the forecast: </span>
                      {active.forecastCheck || 'No forecast check for this report yet.'}
                    </span>
                  </div>

                  <div className="space-y-2">
                    <label htmlFor="officer-reply" className="block text-[12.5px] font-semibold text-[#17271D]">
                      Your answer to {active.farmer.split(' ')[0]}
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {QUICK_REPLIES.map((q) => (
                        <button
                          key={q}
                          type="button"
                          onClick={() => {
                            setReply(q);
                            setReplyError(null);
                          }}
                          className={`px-3 py-1.5 rounded-full text-[12.5px] border cursor-pointer ${
                            reply === q ? 'bg-[#1F4A34] text-white border-[#1F4A34]' : 'bg-white text-[#17271D] border-[rgba(31,74,52,0.18)] hover:bg-[#E4ECDB]'
                          }`}
                        >
                          {q}
                        </button>
                      ))}
                    </div>
                    <textarea
                      id="officer-reply"
                      rows={3}
                      value={reply}
                      onChange={(e) => {
                        setReply(e.target.value);
                        setReplyError(null);
                      }}
                      aria-invalid={!!replyError}
                      placeholder="Or write your own words. Needed to ask for more or to not use a report."
                      className="w-full p-3 rounded-xl bg-white border border-[rgba(31,74,52,0.18)] text-[13.5px] text-[#17271D] focus:outline-hidden focus:ring-1 focus:ring-[#1F4A34] resize-none"
                    />
                    {replyError && (
                      <p role="alert" className="text-[13px] font-medium text-[#17271D] flex items-center gap-1.5">
                        <AlertCircle className="w-4 h-4 text-[#5B665E]" />
                        {replyError}
                      </p>
                    )}
                  </div>
                  <label className="flex items-start gap-2 text-[13px] text-[#17271D] cursor-pointer">
                    <input
                      type="checkbox"
                      checked={useForForecast}
                      onChange={(e) => setUseForForecast(e.target.checked)}
                      className="rounded-sm text-[#1F4A34] focus:ring-[#1F4A34] mt-0.5"
                    />
                    <span>Use this report to check how good the forecast is</span>
                  </label>
                </div>
                <div className="p-4 bg-[#FBFCF8] border-t border-[rgba(31,74,52,0.10)] space-y-2 flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => decide('verify')}
                    className="w-full py-2.5 rounded-full bg-[#1F4A34] text-white text-[14px] font-semibold hover:bg-[#2C6343] shadow-xs cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <Check className="w-4 h-4" />
                    Verify
                  </button>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => decide('ask')}
                      className="py-2 rounded-full bg-white text-[#17271D] border border-[rgba(31,74,52,0.22)] hover:bg-[#F4F6EF] text-[13px] font-medium cursor-pointer flex items-center justify-center gap-1"
                    >
                      <HelpCircle className="w-4 h-4 text-[#5B665E]" />
                      Ask for more
                    </button>
                    <button
                      type="button"
                      onClick={() => decide('reject')}
                      className="py-2 rounded-full bg-white text-[#17271D] border border-[rgba(31,74,52,0.22)] hover:bg-[#F4F6EF] text-[13px] font-medium cursor-pointer flex items-center justify-center gap-1"
                    >
                      <X className="w-4 h-4 text-[#5B665E]" />
                      Don’t use
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        ))}

      {/* ALL REPORTS: the record, filter by status */}
      {activeTab === 'all' && (
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {STATUS_FILTERS.map((f) => {
              const n = f === 'All' ? reports.length : reports.filter((r) => r.status === f).length;
              const label = f === 'Under review' ? 'To review' : f === 'Needs more info' ? 'Asked for more' : f === 'Rejected' ? 'Not used' : f;
              return (
                <button
                  key={f}
                  type="button"
                  onClick={() => {
                    setStatusFilter(f);
                    setPage(1);
                  }}
                  aria-pressed={statusFilter === f}
                  className={`px-3.5 py-1.5 rounded-full text-[13px] font-medium border cursor-pointer ${
                    statusFilter === f ? 'bg-[#1F4A34] text-white border-[#1F4A34]' : 'bg-white text-[#17271D] border-[rgba(31,74,52,0.18)] hover:bg-[#E4ECDB]'
                  }`}
                >
                  {label} <span className="tabular-nums opacity-80">{n}</span>
                </button>
              );
            })}
          </div>
          <div className="bg-[#FBFCF8] rounded-[16px] border border-[rgba(31,74,52,0.10)] shadow-[0_2px_12px_rgba(31,74,52,0.05)] overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-[#F4F6EF]/80 border-b border-[rgba(31,74,52,0.08)] text-[12px] font-semibold text-[#5B665E]">
                    <th className="py-3 px-4">Report</th>
                    <th className="py-3 px-3">Farmer</th>
                    <th className="py-3 px-3">Where</th>
                    <th className="py-3 px-3">When</th>
                    <th className="py-3 px-4 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[rgba(31,74,52,0.06)] text-[13.5px]">
                  {pageRows.map((r) => (
                    <tr key={r.id} className="hover:bg-[#F4F6EF]/50">
                      <td className="py-3 px-4">
                        <span className="flex items-center gap-2.5">
                          <span className="w-8 h-8 rounded-full bg-[#E4ECDB] flex items-center justify-center flex-shrink-0">{typeIcon(r)}</span>
                          <span>
                            <span className="block font-semibold text-[#17271D]">{r.title}</span>
                            <span className="block text-[12px] text-[#5B665E]">{reportTypeLabel(r)}</span>
                          </span>
                        </span>
                      </td>
                      <td className="py-3 px-3 text-[#17271D]">{r.farmer}</td>
                      <td className="py-3 px-3 text-[#17271D]">
                        {r.sector} <span className="text-[#5B665E]">· {r.cell}</span>
                      </td>
                      <td className="py-3 px-3 text-[#5B665E] tabular-nums">{r.date}</td>
                      <td className="py-3 px-4 text-right">
                        {r.status === 'Under review' ? (
                          <button
                            type="button"
                            onClick={() => {
                              setActiveTab('review');
                              select(r);
                            }}
                            className="px-3 py-1 rounded-full bg-[#1F4A34] text-white text-[12px] font-semibold hover:bg-[#2C6343] cursor-pointer"
                          >
                            Review
                          </button>
                        ) : (
                          statusChip(r.status)
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="p-3.5 border-t border-[rgba(31,74,52,0.08)] flex items-center justify-between text-[13px] text-[#5B665E]">
              <span className="tabular-nums">
                Page {page} of {totalPages} · {filtered.length} reports
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  disabled={page === 1}
                  className="px-3 py-1.5 rounded-full bg-[#F4F6EF] text-[#17271D] hover:bg-[#E4ECDB] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer flex items-center gap-1"
                >
                  <ChevronLeft className="w-4 h-4" />
                  Previous
                </button>
                <button
                  type="button"
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  disabled={page === totalPages}
                  className="px-3 py-1.5 rounded-full bg-[#F4F6EF] text-[#17271D] hover:bg-[#E4ECDB] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer flex items-center gap-1"
                >
                  Next
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* MAP & ACCURACY: where reports come from, and how often they matched the forecast */}
      {activeTab === 'map' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-4 space-y-4">
            <div className="bg-[#FBFCF8] rounded-[16px] p-5 border border-[rgba(31,74,52,0.10)] shadow-[0_2px_12px_rgba(31,74,52,0.05)]">
              <span className="block text-[13px] font-semibold text-[#1F4A34]">Did farmers see what we forecast?</span>
              <span className="block text-[36px] font-semibold text-[#17271D] leading-none mt-2 tabular-nums">{validation.pct}%</span>
              <span className="block text-[14px] text-[#17271D] mt-1.5">
                {validation.matched} of {validation.used} rain and flood reports matched the forecast this season.
              </span>
              <div className="mt-3 h-2.5 rounded-full bg-[rgba(31,74,52,0.12)] overflow-hidden">
                <div className="h-full rounded-full bg-[#3E8E55]" style={{ width: `${validation.pct}%` }} />
              </div>
              <span className="block text-[12.5px] text-[#5B665E] mt-2">
                Only reports you keep for checking the forecast count. The researcher sees the same number.
              </span>
            </div>
            <div className="bg-[#FBFCF8] rounded-[16px] p-5 border border-[rgba(31,74,52,0.10)] shadow-[0_2px_12px_rgba(31,74,52,0.05)]">
              <span className="block text-[13px] font-semibold text-[#1F4A34]">Last {FIELD_REPORT_WINDOW_DAYS} days</span>
              <span className="block text-[15px] text-[#17271D] mt-1">
                <span className="font-semibold">{recent.length} reports</span> from {sectorsReporting} of 15 sectors. Most from{' '}
                <span className="font-semibold">{busiest}</span> ({sectorCounts[busiest] ?? 0}).
              </span>
            </div>
          </div>
          <div className="lg:col-span-8 bg-[#FBFCF8] rounded-[16px] p-5 border border-[rgba(31,74,52,0.10)] shadow-[0_2px_12px_rgba(31,74,52,0.05)]">
            <h2 className="text-[17px] font-semibold text-[#17271D] mb-1">Where reports come from</h2>
            <p className="text-[13px] text-[#5B665E] mb-3">Tap a type to re-count the map; tap a sector for its counts by type.</p>
            <CommunityObservationMap reports={reports} homeSector={busiest} homeLabel="most reports" />
          </div>
        </div>
      )}
    </div>
  );
};
