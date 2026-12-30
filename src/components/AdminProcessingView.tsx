import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  Calculator,
  CheckCircle2,
  Eraser,
  Filter,
  Inbox,
  Loader2,
  PencilLine,
  RefreshCw,
  RotateCcw,
  Scale,
  TrendingUp,
  Workflow,
} from 'lucide-react';
import { ProcessingRun, ProcessingSettings } from '../types';
import {
  ODD_READINGS_SET_ASIDE,
  PROCESSING_LABELS,
  PROCESSING_SCHEDULE,
  PROCESSING_STAGES,
  RAINFALL_NORMAL_MM_PER_DAY,
  STATION_SECTOR,
  forecastHeroImg,
  plainWhen,
  stampSortKey,
} from '../data/musanzeData';
import { MUSANZE_SECTORS } from '../data/rwandaAdminData';
import { PageHero } from './PageHero';
import { PillSelect } from './PillSelect';
import { UnsavedChangesBar } from './admin/UnsavedChangesBar';
import { CARD_CLASS, ConfirmModal, EmptyState, SECONDARY_BUTTON } from './coop/CoopUi';

const STEP_MS = 450;

type StageId = (typeof PROCESSING_STAGES)[number]['id'];

const STAGE_ICON: Record<StageId, typeof Inbox> = {
  ingest: Inbox,
  clean: Eraser,
  gaps: PencilLine,
  outliers: Filter,
  aggregate: Calculator,
  normals: Scale,
  ready: TrendingUp,
};

const SECTORS_WITHOUT_STATION = MUSANZE_SECTORS.length - new Set(Object.values(STATION_SECTOR)).size;

interface AdminProcessingViewProps {
  runs: ProcessingRun[];
  settings: ProcessingSettings;
  sectorsForecast: number;
  onRun: (trigger: ProcessingRun['trigger']) => void;
  /** `changes`: each change as a sentence, written into the record. */
  onSaveSettings: (next: ProcessingSettings, changes: string[]) => void;
}

export const AdminProcessingView: React.FC<AdminProcessingViewProps> = ({ runs, settings, sectorsForecast, onRun, onSaveSettings }) => {
  // The step being done; null = no update running
  const [running, setRunning] = useState<{ stage: number; trigger: ProcessingRun['trigger'] } | null>(null);
  const [justFinished, setJustFinished] = useState(false);

  const newestFirst = useMemo(
    () =>
      runs
        .map((run, i) => ({ run, i }))
        .sort((a, b) => stampSortKey(b.run.startedAt) - stampSortKey(a.run.startedAt) || b.i - a.i)
        .map(({ run }) => run),
    [runs]
  );
  const last = newestFirst[0];
  const earlier = newestFirst.slice(1);

  useEffect(() => {
    if (!running) return;
    if (running.stage >= PROCESSING_STAGES.length) {
      onRun(running.trigger);
      setRunning(null);
      setJustFinished(true);
      return;
    }
    const t = setTimeout(() => setRunning((x) => (x ? { ...x, stage: x.stage + 1 } : x)), STEP_MS);
    return () => clearTimeout(t);
  }, [running]);

  const start = (trigger: ProcessingRun['trigger']) => {
    setJustFinished(false);
    setRunning({ stage: 0, trigger });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  /** What the last update found at this step, in a few words. */
  const stageResult = (id: StageId): string => {
    if (!last) return '';
    switch (id) {
      case 'ingest':
        return `${last.recordsIn} readings`;
      case 'gaps':
        return `${last.gapsFilled} filled in`;
      case 'outliers':
        return `${last.outliersFlagged} set aside`;
      case 'aggregate':
        return `Per ${PROCESSING_LABELS.aggregation[last.rules.aggregation].toLowerCase()}`;
      case 'normals':
        return `Usual: ${RAINFALL_NORMAL_MM_PER_DAY} mm a day`;
      case 'ready':
        return `${sectorsForecast} of ${MUSANZE_SECTORS.length} sectors`;
      default:
        return '';
    }
  };

  const title = running
    ? 'Updating the forecast…'
    : !last
    ? 'The forecast has not been updated yet.'
    : last.status === 'Completed'
    ? `The forecast was updated ${plainWhen(last.startedAt)}.`
    : `The forecast was updated ${plainWhen(last.startedAt)}, but some data was missing.`;

  return (
    <div className="space-y-6">
      <PageHero
        badge="Data processing"
        badgeIcon={Workflow}
        title={title}
        subtitle="New weather data is cleaned here before it becomes a forecast. Here you check that it works and set the rules."
        image={forecastHeroImg}
        imageAlt="Misty farm hills at dawn"
      >
        <div className="mt-5 flex flex-wrap items-center gap-3">
          <button
            type="button"
            disabled={!!running}
            onClick={() => start('Run now')}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white text-[#17271D] text-[14px] font-semibold hover:bg-[#F4F6EF] transition-all shadow-xs cursor-pointer disabled:cursor-wait"
          >
            <RefreshCw className={`w-4 h-4 text-[#1F4A34] ${running ? 'animate-spin' : ''}`} strokeWidth={1.75} />
            {running ? `Step ${Math.min(running.stage + 1, PROCESSING_STAGES.length)} of ${PROCESSING_STAGES.length}` : 'Update now'}
          </button>
          <span className="text-[14px] text-white/90">
            It updates by itself {PROCESSING_SCHEDULE.every.toLowerCase()}. Next at {PROCESSING_SCHEDULE.nextAt.slice(11)}.
          </span>
        </div>
      </PageHero>

      {justFinished && last && (
        <div role="status" className="p-4 rounded-xl bg-[#E4ECDB] text-[14px] text-[#17271D] flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-[#3E8E55] flex-shrink-0" strokeWidth={1.75} />
          <span>
            Update finished: {last.recordsIn} readings used, {last.gapsFilled} filled in, {last.outliersFlagged} set aside. This is simulated, so the
            forecast numbers stay the same.
          </span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        <section className={`${CARD_CLASS} p-5 md:p-6 lg:col-span-7`} aria-labelledby="steps-title">
          <h2 id="steps-title" className="text-[19px] font-semibold text-[#17271D]">How the data becomes a forecast</h2>
          <p className="text-[13.5px] text-[#5B665E]">
            {running ? 'Working through the steps now.' : 'The numbers are from the last update (simulated).'}
          </p>
          <ol className="mt-4">
            {PROCESSING_STAGES.map((st, i) => {
              const StageIcon = STAGE_ICON[st.id];
              const isNow = running?.stage === i;
              const isWaiting = !!running && i > running.stage;
              return (
                <li key={st.id} className={`relative flex items-start gap-4 ${i < PROCESSING_STAGES.length - 1 ? 'pb-5' : ''}`}>
                  {i < PROCESSING_STAGES.length - 1 && (
                    <span className="absolute left-[21px] top-11 bottom-0 w-px bg-[rgba(31,74,52,0.18)]" aria-hidden="true" />
                  )}
                  <span
                    className={`w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0 ${
                      isNow ? 'bg-[#1F4A34] text-white' : isWaiting ? 'bg-[#F4F6EF] text-[#5B665E]' : 'bg-[#E4ECDB] text-[#1F4A34]'
                    }`}
                  >
                    {isNow ? <Loader2 className="w-5 h-5 animate-spin" strokeWidth={1.75} /> : <StageIcon className="w-5 h-5" strokeWidth={1.5} />}
                  </span>
                  <div className="min-w-0 flex-1 sm:flex sm:items-start sm:justify-between sm:gap-4">
                    <div>
                      <h3 className="text-[15px] font-semibold text-[#17271D]">
                        {i + 1}. {st.label}
                      </h3>
                      <p className="text-[13.5px] text-[#5B665E]">{st.detail}</p>
                    </div>
                    {!running && (
                      <span className="text-[14px] font-semibold text-[#17271D] tabular-nums whitespace-nowrap">{stageResult(st.id)}</span>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
        </section>

        <section className={`${CARD_CLASS} p-5 md:p-6 lg:col-span-5`} aria-labelledby="earlier-title">
          <h2 id="earlier-title" className="text-[19px] font-semibold text-[#17271D]">Earlier updates</h2>
          {earlier.length === 0 ? (
            <EmptyState icon={RefreshCw} text="No earlier updates yet." />
          ) : (
            <ul className="mt-2 divide-y divide-[rgba(31,74,52,0.08)]">
              {earlier.map((run) => {
                const isComplete = run.status === 'Completed';
                const ResultIcon = isComplete ? CheckCircle2 : AlertCircle;
                const when = plainWhen(run.startedAt);
                return (
                  <li key={run.id} className="py-3 flex items-start gap-3">
                    <ResultIcon className={`w-5 h-5 mt-0.5 flex-shrink-0 ${isComplete ? 'text-[#3E8E55]' : 'text-[#17271D]'}`} strokeWidth={1.5} />
                    <div className="min-w-0 text-[13.5px] text-[#5B665E] tabular-nums">
                      <span className="block text-[14.5px] font-semibold text-[#17271D]">
                        {when.charAt(0).toUpperCase() + when.slice(1)}
                        {isComplete ? '' : ': some data was missing'}
                      </span>
                      <span className="block">
                        {run.recordsIn} readings, {run.gapsFilled} filled in, {run.outliersFlagged} set aside
                      </span>
                      {run.trigger !== 'Scheduled' && <span className="block">{PROCESSING_LABELS.trigger[run.trigger]}</span>}
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </section>
      </div>

      <DataRules settings={settings} usedByLast={last?.rules} isBusy={!!running} onSave={onSaveSettings} onRedo={() => start('Reprocess')} />
    </div>
  );
};

// ---------------------------------------------------------------------------
const Rule: React.FC<{ title: string; help: string; children: React.ReactNode }> = ({ title, help, children }) => (
  <div className={`${CARD_CLASS} p-5 space-y-3`}>
    <h3 className="text-[16px] font-semibold text-[#17271D]">{title}</h3>
    {children}
    <p className="text-[13.5px] text-[#5B665E]">{help}</p>
  </div>
);

/** One question per rule, each with what the choice means. Redoing today's update belongs here: it only makes sense after a rule changed. */
const DataRules: React.FC<{
  settings: ProcessingSettings;
  /** The rules the last update used: when they differ, today's data can be redone with the saved ones. */
  usedByLast?: ProcessingSettings;
  isBusy: boolean;
  onSave: (next: ProcessingSettings, changes: string[]) => void;
  onRedo: () => void;
}> = ({ settings, usedByLast, isBusy, onSave, onRedo }) => {
  const [draft, setDraft] = useState<ProcessingSettings>(settings);
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);
  useEffect(() => setDraft(settings), [settings]);

  const L = PROCESSING_LABELS;
  const isNotUsedYet =
    !!usedByLast && (Object.keys(settings) as (keyof ProcessingSettings)[]).some((k) => settings[k] !== usedByLast[k]);
  const changes = [
    draft.gapMethod !== settings.gapMethod && `Missing reading: ${L.gapMethod[draft.gapMethod].toLowerCase()}`,
    draft.outlierThresholdSd !== settings.outlierThresholdSd && `Odd readings: ${L.outlier[draft.outlierThresholdSd].toLowerCase()}`,
    draft.interpolation !== settings.interpolation && `Sectors without a station: ${L.interpolation[draft.interpolation].toLowerCase()}`,
    draft.aggregation !== settings.aggregation && `Rain is added up per ${L.aggregation[draft.aggregation].toLowerCase()}`,
  ].filter(Boolean) as string[];
  const oddCount = ODD_READINGS_SET_ASIDE[draft.outlierThresholdSd];
  const options = <K extends string>(labels: Record<K, string>) =>
    (Object.keys(labels) as K[]).map((value) => ({ value, label: labels[value] }));

  return (
    <section className="space-y-4" aria-labelledby="rules-title">
      <div>
        <h2 id="rules-title" className="text-[19px] font-semibold text-[#17271D]">Rules for cleaning the data</h2>
        <p className="text-[13.5px] text-[#5B665E]">
          The rules are simulated: they change this page, not the forecast farmers see.
        </p>
      </div>
      <UnsavedChangesBar changes={changes} onUndo={() => setDraft(settings)} onSave={() => onSave(draft, changes)} />
      {changes.length === 0 && isNotUsedYet && (
        <div role="status" className="p-4 rounded-xl bg-[#E4ECDB] flex flex-wrap items-center justify-between gap-3">
          <p className="text-[14px] text-[#17271D]">
            Your new rules start with the next update at {PROCESSING_SCHEDULE.nextAt.slice(11)}. Need them sooner?
          </p>
          <button type="button" disabled={isBusy} onClick={() => setIsConfirmOpen(true)} className={SECONDARY_BUTTON}>
            <RotateCcw className="w-3.5 h-3.5" />
            Redo today's data now
          </button>
        </div>
      )}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Rule title="What if a reading is missing?" help={`Example: ${L.gapExample[draft.gapMethod]}`}>
          <PillSelect
            ariaLabel="When a reading is missing"
            value={draft.gapMethod}
            onChange={(v) => setDraft((d) => ({ ...d, gapMethod: v as ProcessingSettings['gapMethod'] }))}
            options={options(L.gapMethod)}
          />
        </Rule>
        <Rule
          title="How strict with odd readings?"
          help={`With today's data this sets aside ${oddCount === 0 ? 'no readings' : oddCount === 1 ? '1 reading' : `${oddCount} readings`}.`}
        >
          <PillSelect
            ariaLabel="How strict with odd readings"
            value={String(draft.outlierThresholdSd)}
            onChange={(v) => setDraft((d) => ({ ...d, outlierThresholdSd: Number(v) }))}
            options={options(L.outlier as Record<string, string>)}
          />
        </Rule>
        <Rule
          title="What if a sector has no station?"
          help={`${SECTORS_WITHOUT_STATION} of ${MUSANZE_SECTORS.length} sectors have no weather station of their own.`}
        >
          <PillSelect
            ariaLabel="Sectors without a station"
            value={draft.interpolation}
            onChange={(v) => setDraft((d) => ({ ...d, interpolation: v as ProcessingSettings['interpolation'] }))}
            options={options(L.interpolation)}
          />
        </Rule>
        <Rule title="Add up rain for how long?" help="Short totals show heavy rain. Long totals show a dry or wet season.">
          <PillSelect
            ariaLabel="Add up rain per"
            value={draft.aggregation}
            onChange={(v) => setDraft((d) => ({ ...d, aggregation: v as ProcessingSettings['aggregation'] }))}
            options={options(L.aggregation)}
          />
        </Rule>
      </div>
      <ConfirmModal
        isOpen={isConfirmOpen}
        icon={RotateCcw}
        title="Redo today's data?"
        body="All of today's readings go through every step again with the saved rules."
        confirmLabel="Redo today's data"
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={() => {
          setIsConfirmOpen(false);
          onRedo();
        }}
      />
    </section>
  );
};
