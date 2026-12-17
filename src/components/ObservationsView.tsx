import React, { useMemo, useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowRight,
  Bug,
  Check,
  ChevronDown,
  ChevronRight,
  Clock,
  CloudRain,
  Eye,
  FileText,
  Map as MapIcon,
  Plus,
  RotateCw,
  Sprout,
  X,
} from 'lucide-react';
import { ObservationItem } from '../types';
import {
  FIELD_REPORT_WINDOW_DAYS,
  NOW_DATE,
  REPORT_TYPES,
  computeReportValidation,
  formatDayShort,
  reportsInLastDays,
  reportsThisSeason,
  rwandaHillsImg,
} from '../data/musanzeData';
import { CommunityObservationMap } from './CommunityObservationMap';

interface ObservationsViewProps {
  reports: ObservationItem[];
  onOpenReportModal: () => void;
  onSelectObservation: (report: ObservationItem) => void;
  onRetrySend?: (id: string) => void;
  /** The signed-in farmer's name as reports carry it ("Jean-Baptiste N.") and their sector. */
  farmerReportName: string;
  sector: string;
}

type Icon = React.ComponentType<{ className?: string; strokeWidth?: number }>;

/** Report types in a farmer's words, with an icon. */
const TYPE_INFO: Record<ObservationItem['type'], { word: string; icon: Icon }> = {
  Rainfall: { word: 'Rain', icon: CloudRain },
  'Flood / damage': { word: 'Flooding', icon: AlertTriangle },
  'Crop condition': { word: 'Crops', icon: Sprout },
  'Pest / disease': { word: 'Pests', icon: Bug },
  Other: { word: 'Other', icon: FileText },
};

/** Where each report is, in plain words. Never risk colours: a status is not a risk. */
const STATUS_INFO: Record<string, { word: string; icon: Icon; tone: 'done' | 'wait' | 'muted' }> = {
  Verified: { word: 'Checked by your officer', icon: Check, tone: 'done' },
  'Under review': { word: 'Officer is checking', icon: Clock, tone: 'wait' },
  Submitted: { word: 'Officer is checking', icon: Clock, tone: 'wait' },
  Rejected: { word: 'Not used', icon: X, tone: 'muted' },
};

const needsAction = (r: ObservationItem) =>
  r.status === 'Not sent' || r.status === 'Waiting to send' || r.status === 'Needs more info';

/** "Mon 28/09" from a report's "28/09 13:40". */
const reportDay = (date: string) => formatDayShort(`${date.slice(0, 5)}/${NOW_DATE.getFullYear()}`);

/**
 * Farmer Observations. The page says what it is for ("Tell us what you see in your field"), puts the
 * one action (report) in the hero, shows reports that need the farmer first with a button on the
 * card, then the rest in plain words. What farmers near you saw is a row of counts; the map is one tap away.
 */
export const ObservationsView: React.FC<ObservationsViewProps> = ({
  reports,
  onOpenReportModal,
  onSelectObservation,
  onRetrySend,
  farmerReportName,
  sector,
}) => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const [localToast, setLocalToast] = useState<string | null>(null);
  const [showAllReports, setShowAllReports] = useState(false);
  const [showMap, setShowMap] = useState(false);

  const myReports = reports.filter((r) => r.farmer === farmerReportName);
  const mySeasonReports = reportsThisSeason(myReports);
  const checkedCount = myReports.filter((r) => r.status === 'Verified').length;
  // Same rule the research page uses: sent rainfall and flood reports are checked against the forecast
  const validation = computeReportValidation(myReports);
  const toDo = myReports.filter(needsAction);
  const done = myReports.filter((r) => !needsAction(r));
  const visibleDone = showAllReports ? done : done.slice(0, 3);

  const nearYou = useMemo(() => reportsInLastDays(reports).filter((r) => r.sector === sector), [reports, sector]);
  const nearByType = REPORT_TYPES.map((t) => ({ t, n: nearYou.filter((r) => r.type === t).length })).filter((x) => x.n > 0);

  const thanks =
    myReports.length === 0
      ? 'You have not sent a report yet.'
      : [
          `You sent ${mySeasonReports.length} ${mySeasonReports.length === 1 ? 'report' : 'reports'} this season.`,
          checkedCount > 0 ? `Your officer checked ${checkedCount}.` : '',
          validation.matched > 0 ? `The forecast used ${validation.matched} of them.` : '',
        ]
          .filter(Boolean)
          .join(' ');

  const handleRetry = (id: string) => {
    if (onRetrySend) {
      onRetrySend(id);
    } else {
      setLocalToast('Report sent');
      setTimeout(() => setLocalToast(null), 2500);
    }
  };

  const typeIcon = (r: ObservationItem, size = 'w-5 h-5') => {
    const I = TYPE_INFO[r.type]?.icon ?? FileText;
    return <I className={`${size} text-[#1F4A34]`} strokeWidth={1.5} />;
  };

  const thumb = (r: ObservationItem) =>
    r.photoUrl && !failedImages[r.id] ? (
      <img
        src={r.photoUrl}
        alt=""
        onError={() => setFailedImages((prev) => ({ ...prev, [r.id]: true }))}
        className="w-12 h-12 rounded-[10px] object-cover border border-[rgba(31,74,52,0.10)] flex-shrink-0"
      />
    ) : null;

  return (
    <div className="space-y-6 pb-20">
      {localToast && (
        <div className="fixed top-20 right-6 z-50 bg-[#1F4A34] text-white text-[13px] font-medium px-4 py-2.5 rounded-full shadow-lg flex items-center gap-2 animate-in fade-in">
          <Check className="w-4 h-4 text-[#E4ECDB]" strokeWidth={2} />
          <span>{localToast}</span>
        </div>
      )}

      {/* Hero: what this page is for, and its one action */}
      <section className="relative w-full rounded-[16px] overflow-hidden shadow-[0_2px_12px_rgba(31,74,52,0.08)] bg-gradient-to-r from-[#1F4A34] via-[#24543B] to-[#2C6343] min-h-[220px] flex items-center">
        <div className="absolute right-0 top-0 bottom-0 w-[45%] pointer-events-none select-none overflow-hidden">
          <img src={rwandaHillsImg} alt="Terraced farm hills" className="w-full h-full object-cover object-center" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#24543B] via-[#24543B]/70 to-transparent" />
          <div className="absolute inset-0 bg-[#1F4A34]/30 mix-blend-multiply" />
        </div>
        <div className="relative z-10 p-6 md:p-8 text-white max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-[12px] font-medium mb-3">
            <Eye className="w-3.5 h-3.5 text-[#E4ECDB]" strokeWidth={2} />
            <span>Observations</span>
          </div>
          <h1 className="text-[26px] md:text-[28px] font-normal leading-tight tracking-tight">Tell us what you see in your field</h1>
          <p className="mt-2 text-[16px] text-white/90 leading-snug">
            Your reports warn farmers near you and make the forecast better.
          </p>
          <button
            type="button"
            onClick={onOpenReportModal}
            className="mt-5 inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white text-[#17271D] text-[15px] font-semibold hover:bg-[#F4F6EF] transition-all shadow-xs cursor-pointer active:scale-98"
          >
            <Plus className="w-5 h-5" strokeWidth={2} />
            <span>Report what you see</span>
          </button>
          <p className="mt-3 text-[14px] text-white/85">{thanks}</p>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* My reports: the ones that need the farmer first */}
        <section className="lg:col-span-7 space-y-4">
          <div>
            <h2 className="text-[20px] font-semibold text-[#17271D]">My reports</h2>
            <p className="text-[15px] text-[#5B665E]">What happened to the reports you sent.</p>
          </div>

          {myReports.length === 0 && (
            <div className="bg-[#FBFCF8] rounded-[16px] p-6 border border-[rgba(31,74,52,0.10)] text-center">
              <p className="text-[16px] font-semibold text-[#17271D]">No reports yet</p>
              <p className="text-[15px] text-[#5B665E] mt-1">Seen rain, flooding, pests or sick plants? Tell us.</p>
            </div>
          )}

          {/* Needs you: one card each, the action on the card */}
          {toDo.map((r) => {
            const notSent = r.status !== 'Needs more info';
            const ask = r.officerFeedback?.message ?? r.officerFeedbackMessage;
            return (
              <div
                key={r.id}
                className="bg-[#FBFCF8] rounded-[16px] p-5 border border-[rgba(31,74,52,0.14)] border-l-[6px] border-l-[#1F4A34] shadow-[0_2px_12px_rgba(31,74,52,0.05)]"
              >
                <div className="flex items-start gap-3">
                  <span className="w-11 h-11 rounded-full bg-[#E4ECDB] flex items-center justify-center flex-shrink-0">
                    {typeIcon(r, 'w-6 h-6')}
                  </span>
                  <div className="min-w-0 flex-1">
                    <span className="inline-flex items-center gap-1.5 text-[13px] font-bold text-[#1F4A34]">
                      {notSent ? <Clock className="w-4 h-4" strokeWidth={2} /> : <AlertCircle className="w-4 h-4" strokeWidth={2} />}
                      {notSent ? 'Not sent yet' : 'Your officer needs more'}
                    </span>
                    <p className="text-[17px] font-semibold text-[#17271D] leading-snug mt-0.5">{r.title}</p>
                    <p className="text-[15px] text-[#17271D] mt-1">
                      {notSent ? 'There was no network. Send it again now.' : ask ? `“${ask}”` : 'Open it to see what your officer asked.'}
                    </p>
                    <p className="text-[13px] text-[#5B665E] mt-1">{reportDay(r.date)}</p>
                  </div>
                  {thumb(r)}
                </div>
                <div className="mt-4 flex flex-col sm:flex-row gap-2.5">
                  <button
                    type="button"
                    onClick={() => (notSent ? handleRetry(r.id) : onSelectObservation(r))}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-[#1F4A34] text-white text-[14px] font-semibold hover:bg-[#2C6343] transition-all shadow-xs cursor-pointer active:scale-98"
                  >
                    {notSent ? <RotateCw className="w-4 h-4" strokeWidth={1.75} /> : <Plus className="w-4 h-4" strokeWidth={2} />}
                    <span>{notSent ? 'Send again' : r.officerFeedback?.hasAddPhotoButton ? 'Add a photo' : 'Answer your officer'}</span>
                  </button>
                  {notSent && (
                    <button
                      type="button"
                      onClick={() => onSelectObservation(r)}
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-[#E4ECDB] border border-[rgba(31,74,52,0.15)] text-[#1F4A34] text-[14px] font-semibold hover:bg-[#d8e3ce] transition-colors cursor-pointer"
                    >
                      <span>See report</span>
                    </button>
                  )}
                </div>
              </div>
            );
          })}

          {/* The rest: newest first, status in plain words */}
          {done.length > 0 && (
            <div className="bg-[#FBFCF8] rounded-[16px] p-2 border border-[rgba(31,74,52,0.10)] shadow-[0_2px_12px_rgba(31,74,52,0.05)]">
              <ul className="divide-y divide-[rgba(31,74,52,0.06)]">
                {visibleDone.map((r) => {
                  const s = STATUS_INFO[r.status] ?? { word: r.status, icon: Clock, tone: 'wait' as const };
                  const SIcon = s.icon;
                  return (
                    <li key={r.id}>
                      <button
                        type="button"
                        onClick={() => onSelectObservation(r)}
                        className="w-full flex items-center gap-3 p-3 rounded-[12px] text-left hover:bg-[rgba(31,74,52,0.03)] transition-colors cursor-pointer group"
                      >
                        <span className="w-11 h-11 rounded-full bg-[#E4ECDB] flex items-center justify-center flex-shrink-0">
                          {typeIcon(r)}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block text-[16px] font-semibold text-[#17271D] truncate">{r.title}</span>
                          <span
                            className={`mt-0.5 inline-flex items-center gap-1 text-[14px] ${
                              s.tone === 'done' ? 'text-[#1F4A34] font-semibold' : 'text-[#5B665E]'
                            }`}
                          >
                            <SIcon className="w-4 h-4" strokeWidth={2} />
                            {s.word} · {reportDay(r.date)}
                          </span>
                        </span>
                        {thumb(r)}
                        <ChevronRight className="w-5 h-5 text-[#5B665E] group-hover:text-[#1F4A34] flex-shrink-0" strokeWidth={1.75} />
                      </button>
                    </li>
                  );
                })}
              </ul>
              {done.length > 3 && (
                <button
                  type="button"
                  onClick={() => setShowAllReports((v) => !v)}
                  className="w-full py-2.5 text-[14px] font-semibold text-[#1F4A34] hover:underline cursor-pointer"
                  aria-expanded={showAllReports}
                >
                  {showAllReports ? 'Show fewer' : `See all ${done.length} reports`}
                </button>
              )}
            </div>
          )}
        </section>

        {/* What farmers near you saw: counts in words; the map one tap away */}
        <section className="lg:col-span-5 bg-[#FBFCF8] rounded-[16px] p-5 border border-[rgba(31,74,52,0.10)] shadow-[0_2px_12px_rgba(31,74,52,0.05)]">
          <h2 className="text-[20px] font-semibold text-[#17271D]">What farmers near you saw</h2>
          <p className="text-[15px] text-[#5B665E]">
            {sector} · last {FIELD_REPORT_WINDOW_DAYS} days · {nearYou.length} {nearYou.length === 1 ? 'report' : 'reports'}
          </p>

          {nearByType.length === 0 ? (
            <p className="mt-4 text-[15px] text-[#5B665E]">No reports from {sector} this week.</p>
          ) : (
            <div className="mt-4 grid grid-cols-2 gap-3">
              {nearByType.map(({ t, n }) => {
                const I = TYPE_INFO[t].icon;
                return (
                  <div key={t} className="flex items-center gap-3 p-3 rounded-[12px] bg-white border border-[rgba(31,74,52,0.08)]">
                    <span className="w-11 h-11 rounded-full bg-[#E4ECDB] flex items-center justify-center flex-shrink-0">
                      <I className="w-6 h-6 text-[#1F4A34]" strokeWidth={1.5} />
                    </span>
                    <span className="flex flex-col leading-tight">
                      <span className="text-[22px] font-semibold text-[#17271D] tabular-nums">{n}</span>
                      <span className="text-[14px] text-[#5B665E]">{TYPE_INFO[t].word}</span>
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          <button
            type="button"
            onClick={() => setShowMap((v) => !v)}
            className="mt-4 inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#1F4A34] hover:underline cursor-pointer"
            aria-expanded={showMap}
          >
            <MapIcon className="w-4 h-4" strokeWidth={1.75} />
            <span>{showMap ? 'Hide the map' : 'See the map of Musanze'}</span>
            <ChevronDown className={`w-4 h-4 transition-transform ${showMap ? 'rotate-180' : ''}`} strokeWidth={1.75} />
          </button>
          {showMap && (
            <div className="mt-3">
              <CommunityObservationMap reports={reports} homeSector={sector} />
            </div>
          )}
          {!showMap && nearYou.length > 0 && (
            <button
              type="button"
              onClick={onOpenReportModal}
              className="mt-4 w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-[#E4ECDB] border border-[rgba(31,74,52,0.15)] text-[#1F4A34] text-[14px] font-semibold hover:bg-[#d8e3ce] transition-colors cursor-pointer"
            >
              <span>Seen the same? Report it</span>
              <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
            </button>
          )}
        </section>
      </div>
    </div>
  );
};
