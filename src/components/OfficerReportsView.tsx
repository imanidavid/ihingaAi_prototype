import React, { useMemo, useState } from 'react';
import { CalendarClock, CheckCircle2, FileText, Pencil, Plus } from 'lucide-react';
import { GeneratedReport, GeneratedReportType, ScheduledReportItem } from '../types';
import { NOW, OFFICER_DATA, SEASON_START_DATE, formatDMY, formatDayShort } from '../data/musanzeData';
import {
  REPORT_TYPE_INFO,
  ReportStore,
  buildReportContent,
  nextScheduleDate,
  periodWords,
  reportToCsv,
  scheduleWords,
  scopeWords,
} from '../data/reportsModuleData';
import { PageHero } from './PageHero';
import { CARD_CLASS, EmptyState, PRIMARY_BUTTON, SECONDARY_BUTTON, SegmentedTabs, Toggle } from './coop/CoopUi';
import { NewReport, NewReportModal, ScheduleModal, SendReportModal } from './reports/ReportModals';
import { ReportPreview } from './reports/ReportPreview';
import { SeasonNumbers } from './reports/SeasonNumbers';

type ReportsTab = 'library' | 'automatic' | 'season';
const PAGE_SIZE = 6;

const DISTRICT_REPORT_TYPES: GeneratedReportType[] = [
  'District risk summary',
  'Situation report',
  'Warning effectiveness',
  'Farmer engagement',
  'Seasonal forecast',
];

interface OfficerReportsViewProps {
  store: ReportStore;
  reportsList: GeneratedReport[];
  onReportsListChange: React.Dispatch<React.SetStateAction<GeneratedReport[]>>;
  schedules: ScheduledReportItem[];
  onSchedulesChange: React.Dispatch<React.SetStateAction<ScheduledReportItem[]>>;
  /** Report types offered (officer and administrator: the district types; researcher: research types). */
  reportTypes?: GeneratedReportType[];
  /** Short name of the signed-in author, e.g. "Claudine M.". */
  authorName: string;
  /** "Download data" permission: without it reports can be read and sent, not saved as files. */
  canDownload: boolean;
  /** How warnings arrived (SMS, call, app). Off for the administrator, who has it on Notifications. */
  showChannels: boolean;
  /** Writes to the audit log. */
  onLog: (action: string, target: string) => void;
  onShowToast: (message: string) => void;
}

/** Reports for officers, administrators and researchers: make one, read it, send it. */
export const OfficerReportsView: React.FC<OfficerReportsViewProps> = ({
  store,
  reportsList,
  onReportsListChange,
  schedules,
  onSchedulesChange,
  reportTypes = DISTRICT_REPORT_TYPES,
  authorName,
  canDownload,
  showChannels,
  onLog,
  onShowToast,
}) => {
  const [tab, setTab] = useState<ReportsTab>('library');
  const [isMaking, setIsMaking] = useState(false);
  const [openId, setOpenId] = useState<string | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [editing, setEditing] = useState<ScheduledReportItem | 'new' | null>(null);
  const [limit, setLimit] = useState(PAGE_SIZE);

  const open = reportsList.find((r) => r.id === openId) ?? null;
  const content = useMemo(() => (open ? buildReportContent(open, store) : null), [open, store]);
  const season = useMemo(() => buildReportContent({ from: SEASON_START_DATE, to: NOW.dateFormatted, sectors: ['All'] }, store), [store]);

  const drafts = reportsList.filter((r) => r.status === 'Draft');
  const sent = reportsList.filter((r) => r.status === 'Sent');
  const next = schedules
    .filter((s) => s.enabled)
    .map((s) => ({ s, at: nextScheduleDate(s) }))
    .sort((a, b) => a.at.getTime() - b.at.getTime())[0];

  const make = (r: NewReport) => {
    const report: GeneratedReport = { ...r, id: `rep-demo-${Date.now()}`, createdBy: authorName, date: NOW.dateFormatted, status: 'Draft' };
    onReportsListChange((prev) => [report, ...prev]);
    onLog('Made district report', report.title);
    setIsMaking(false);
    setTab('library');
    setOpenId(report.id);
  };

  const saveExcel = () => {
    if (!open || !content) return;
    const url = URL.createObjectURL(new Blob(['\uFEFF' + reportToCsv(open, content)], { type: 'text/csv;charset=utf-8;' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${open.title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    onLog('Exported report', `${open.title} · Excel`);
    onShowToast('Excel file saved');
  };

  const savePdf = () => {
    if (!open) return;
    onLog('Exported report', `${open.title} · PDF`);
    window.print();
  };

  const card = (r: GeneratedReport) => (
    <article key={r.id} className={`${CARD_CLASS} p-5 flex items-start gap-4`}>
      <span
        className={`w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0 ${
          r.status === 'Draft' ? 'bg-[#1F4A34] text-white' : 'bg-[#E4ECDB] text-[#1F4A34]'
        }`}
      >
        {r.status === 'Draft' ? <Pencil className="w-5 h-5" strokeWidth={1.5} /> : <CheckCircle2 className="w-5 h-5" strokeWidth={1.5} />}
      </span>
      <div className="min-w-0 flex-1 sm:flex sm:items-center sm:justify-between sm:gap-6">
        <div className="min-w-0">
          <h3 className="text-[16px] font-semibold text-[#17271D] leading-snug">{r.title}</h3>
          <p className="text-[14px] text-[#17271D]">{REPORT_TYPE_INFO[r.type].about}</p>
          <p className="text-[13.5px] text-[#5B665E]">
            {periodWords(r)} · {scopeWords(r.sectors)} · by {r.createdBy}
            {r.sentTo && r.sentTo.length > 0 && <span className="block">Sent to {r.sentTo.join(', ')}</span>}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpenId(r.id)}
          aria-label={`Open ${r.title}`}
          className={`${r.status === 'Draft' ? PRIMARY_BUTTON : SECONDARY_BUTTON} mt-3 sm:mt-0 flex-shrink-0`}
        >
          {r.status === 'Draft' ? 'Read and send' : 'Open'}
        </button>
      </div>
    </article>
  );

  return (
    <div className="space-y-6">
      <PageHero
        badge="Reports"
        badgeIcon={FileText}
        title={
          drafts.length > 0
            ? `${drafts.length} ${drafts.length === 1 ? 'report is' : 'reports are'} waiting to be sent.`
            : reportsList.length > 0
            ? 'All reports are sent.'
            : 'No report made yet.'
        }
        subtitle="Here you turn the season's numbers into a report, read it, and send it to district leaders and partners."
        image={OFFICER_DATA.heroPhoto}
        imageAlt="Musanze farms from above"
      >
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            onClick={() => setIsMaking(true)}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white text-[#17271D] text-[14px] font-semibold hover:bg-[#F4F6EF] transition-all shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#1F4A34]" strokeWidth={2} />
            New report
          </button>
          {next && (
            <span className="text-[14px] text-white/90">
              Next one by itself: {next.s.type}, {formatDayShort(formatDMY(next.at))} at {next.s.time}.
            </span>
          )}
        </div>
      </PageHero>

      <SegmentedTabs<ReportsTab>
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'library', label: 'All reports' },
          { id: 'automatic', label: 'Sent by themselves' },
          { id: 'season', label: 'This season in numbers' },
        ]}
      />

      {tab === 'library' && (
        <div className="space-y-6">
          {reportsList.length === 0 && (
            <div className={CARD_CLASS}>
              <EmptyState icon={FileText} text="No report yet. Use “New report” to make the first one." />
            </div>
          )}
          {drafts.length > 0 && (
            <section className="space-y-3" aria-labelledby="drafts-title">
              <h2 id="drafts-title" className="text-[19px] font-semibold text-[#17271D]">Not sent yet</h2>
              {drafts.map(card)}
            </section>
          )}
          {sent.length > 0 && (
            <section className="space-y-3" aria-labelledby="sent-reports-title">
              <h2 id="sent-reports-title" className="text-[19px] font-semibold text-[#17271D]">Already sent</h2>
              {sent.slice(0, limit).map(card)}
              {sent.length > limit && (
                <button type="button" onClick={() => setLimit((n) => n + PAGE_SIZE)} className={SECONDARY_BUTTON}>
                  Show {Math.min(PAGE_SIZE, sent.length - limit)} more
                </button>
              )}
            </section>
          )}
        </div>
      )}

      {tab === 'automatic' && (
        <section className="space-y-3" aria-labelledby="automatic-title">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <h2 id="automatic-title" className="text-[19px] font-semibold text-[#17271D]">Reports that send themselves</h2>
              <p className="text-[13.5px] text-[#5B665E]">Made and sent on a fixed day (simulated: no real email).</p>
            </div>
            <button type="button" onClick={() => setEditing('new')} className={SECONDARY_BUTTON}>
              <Plus className="w-3.5 h-3.5" />
              Add one
            </button>
          </div>
          {schedules.length === 0 && (
            <div className={CARD_CLASS}>
              <EmptyState icon={CalendarClock} text="No report sends itself yet." />
            </div>
          )}
          {schedules.map((s) => (
            <article key={s.id} className={`${CARD_CLASS} p-5 flex items-start gap-4`}>
              <span className="w-11 h-11 rounded-full bg-[#E4ECDB] text-[#1F4A34] flex items-center justify-center flex-shrink-0">
                <CalendarClock className="w-5 h-5" strokeWidth={1.5} />
              </span>
              <div className="min-w-0 flex-1 sm:flex sm:items-center sm:justify-between sm:gap-6">
                <div className="min-w-0">
                  <h3 className="text-[16px] font-semibold text-[#17271D] leading-snug">{s.type}</h3>
                  <p className="text-[14px] text-[#17271D]">
                    {scheduleWords(s)}. {s.enabled ? `Next: ${formatDayShort(formatDMY(nextScheduleDate(s)))}.` : 'Paused.'}
                  </p>
                  <p className="text-[13.5px] text-[#5B665E]">
                    To {s.recipients.map((r) => r.name).join(', ')} · {s.format === 'PDF + Excel' ? 'PDF and Excel' : s.format}
                  </p>
                </div>
                <div className="mt-3 sm:mt-0 flex items-center gap-4 flex-shrink-0">
                  <span className="inline-flex items-center gap-2 text-[14px] text-[#17271D]">
                    <Toggle
                      checked={s.enabled}
                      label={`${s.type} sends itself`}
                      onChange={(enabled) => {
                        onSchedulesChange((prev) => prev.map((x) => (x.id === s.id ? { ...x, enabled } : x)));
                        onLog(enabled ? 'Turned on automatic district report' : 'Paused automatic district report', s.type);
                      }}
                    />
                    {s.enabled ? 'On' : 'Paused'}
                  </span>
                  <button type="button" onClick={() => setEditing(s)} aria-label={`Change ${s.type}`} className={SECONDARY_BUTTON}>
                    Change
                  </button>
                </div>
              </div>
            </article>
          ))}
        </section>
      )}

      {tab === 'season' && <SeasonNumbers content={season} showChannels={showChannels} />}

      {isMaking && (
        <NewReportModal types={reportTypes} sectorNames={store.sectorRegister.map((s) => s.sector)} onClose={() => setIsMaking(false)} onMake={make} />
      )}
      {editing && (
        <ScheduleModal
          types={reportTypes}
          schedule={editing === 'new' ? null : editing}
          onClose={() => setEditing(null)}
          onSave={(s) => {
            onSchedulesChange((prev) => (prev.some((x) => x.id === s.id) ? prev.map((x) => (x.id === s.id ? s : x)) : [...prev, s]));
            onLog(editing === 'new' ? 'Added automatic district report' : 'Changed automatic district report', `${s.type} · ${scheduleWords(s)}`);
            onShowToast('Saved');
            setEditing(null);
          }}
        />
      )}
      {open && content && (
        <ReportPreview
          report={open}
          content={content}
          canDownload={canDownload}
          onPdf={savePdf}
          onExcel={saveExcel}
          onSend={() => setIsSending(true)}
          onClose={() => {
            setOpenId(null);
            setIsSending(false);
          }}
        />
      )}
      {open && isSending && (
        <SendReportModal
          report={open}
          onClose={() => setIsSending(false)}
          onSend={(to) => {
            const names = to.map((p) => p.name);
            onReportsListChange((prev) =>
              prev.map((r) => (r.id === open.id ? { ...r, status: 'Sent' as const, sentTo: Array.from(new Set([...(r.sentTo ?? []), ...names])) } : r))
            );
            onLog('Sent district report', `${open.title} · to ${names.join(', ')}`);
            onShowToast(`Sent to ${names.length} ${names.length === 1 ? 'person' : 'people'} (simulated)`);
            setIsSending(false);
            setOpenId(null);
          }}
        />
      )}
    </div>
  );
};
