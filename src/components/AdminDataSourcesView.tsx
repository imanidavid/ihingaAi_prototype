import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  Check,
  CheckCircle2,
  Clock,
  CloudRain,
  Database,
  FileSpreadsheet,
  Lock,
  Phone,
  Plug,
  RefreshCw,
  Satellite,
  XCircle,
} from 'lucide-react';
import { DataSourceStatus, PermissionId, ProcessingRun, UserAccount } from '../types';
import { FORECAST_MODEL, NOW, PROCESSING_LABELS, PROCESSING_SCHEDULE, farmlandImg, plainWhen } from '../data/musanzeData';
import { MUSANZE_SECTORS } from '../data/rwandaAdminData';
import { PageHero } from './PageHero';
import { PillSelect } from './PillSelect';
import { CARD_CLASS, CoopModal, EmptyState, PRIMARY_BUTTON, SECONDARY_BUTTON, TEXT_INPUT } from './coop/CoopUi';

type Icon = React.ComponentType<{ className?: string; strokeWidth?: number }>;

/** Each kind of source: its icon, plain name, what it is, and what one record is. */
const KIND_INFO: Record<DataSourceStatus['kind'], { icon: Icon; label: string; about: string; unit: string }> = {
  'Station network': { icon: CloudRain, label: 'Weather stations', about: 'Send rain and temperature by themselves', unit: 'readings' },
  Satellite: { icon: Satellite, label: 'Satellite', about: 'Pictures and rain estimates from space', unit: 'sectors' },
  'Crop data': { icon: Database, label: 'Crop data', about: 'Crop calendars and planting data', unit: 'sectors' },
  'File upload': { icon: FileSpreadsheet, label: 'Files from an officer', about: 'An officer uploads them by hand', unit: 'readings' },
};

const lowerFirst = (s: string) => s.charAt(0).toLowerCase() + s.slice(1);

interface AdminDataSourcesViewProps {
  dataSources: DataSourceStatus[];
  permissions: PermissionId[];
  /** Checks every source that sends by itself (officers send the uploaded files). */
  onCheckAll: () => void;
  onAddSource: (source: DataSourceStatus) => void;
  /** Officers who can sign in, to call about a late file. */
  officers: UserAccount[];
  /** Latest processing run (= latest forecast update) and how many sectors have a forecast. */
  lastRun?: ProcessingRun;
  sectorsForecast: number;
  onOpenProcessing: () => void;
}

export const AdminDataSourcesView: React.FC<AdminDataSourcesViewProps> = ({
  dataSources,
  permissions,
  onCheckAll,
  onAddSource,
  officers,
  lastRun,
  sectorsForecast,
  onOpenProcessing,
}) => {
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [check, setCheck] = useState<'idle' | 'checking' | 'done'>('idle');

  useEffect(() => {
    if (check !== 'checking') return;
    const t = setTimeout(() => {
      onCheckAll();
      setCheck('done');
    }, 900);
    return () => clearTimeout(t);
  }, [check, onCheckAll]);

  if (!permissions.includes('manage_data_sources')) {
    return (
      <div className={CARD_CLASS}>
        <EmptyState icon={Lock} text="Your role can no longer manage data sources. An administrator can switch it back on in Users & access." />
      </div>
    );
  }

  const late = dataSources.filter((d) => d.status !== 'Healthy');
  const onTime = dataSources.filter((d) => d.status === 'Healthy');
  const automatic = dataSources.filter((d) => d.kind !== 'File upload');
  const stationsWork = dataSources.some((d) => d.kind === 'Station network' && d.status === 'Healthy');

  return (
    <div className="space-y-6">
      <PageHero
        badge="Data sources"
        badgeIcon={Database}
        title={
          late.length === 0
            ? `All ${dataSources.length} data sources are up to date.`
            : `${late.length} of ${dataSources.length} data sources ${late.length === 1 ? 'needs' : 'need'} a check.`
        }
        subtitle="The forecast is made from this weather and crop data. Here you check that it keeps coming in."
        image={farmlandImg}
        imageAlt="Farmland from above at dusk"
      >
        <div className="mt-5 flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            disabled={check === 'checking'}
            onClick={() => setCheck('checking')}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white text-[#17271D] text-[14px] font-semibold hover:bg-[#F4F6EF] transition-all shadow-xs cursor-pointer disabled:cursor-wait"
          >
            <RefreshCw className={`w-4 h-4 text-[#1F4A34] ${check === 'checking' ? 'animate-spin' : ''}`} strokeWidth={1.75} />
            {check === 'checking' ? 'Checking…' : 'Check for new data'}
          </button>
          <button
            type="button"
            onClick={() => setIsWizardOpen(true)}
            className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full text-white border border-white/40 text-[14px] font-semibold hover:bg-white/10 transition-all cursor-pointer"
          >
            <Plug className="w-4 h-4" strokeWidth={1.75} />
            Add a source
          </button>
        </div>
      </PageHero>

      {check === 'done' && (
        <div role="status" className="p-4 rounded-xl bg-[#E4ECDB] text-[14px] text-[#17271D] flex items-start gap-3">
          <CheckCircle2 className="w-5 h-5 text-[#3E8E55] flex-shrink-0" strokeWidth={1.75} />
          <span>
            Checked {automatic.length} sources {plainWhen(`${NOW.dateFormatted} ${NOW.timeFormatted}`)}. They are up to date (simulated).
            {late.some((d) => d.kind === 'File upload') ? ' Files from an officer only arrive when an officer uploads them.' : ''}
          </span>
        </div>
      )}

      {late.length > 0 && (
        <section className="space-y-3" aria-labelledby="sources-late">
          <h2 id="sources-late" className="text-[19px] font-semibold text-[#17271D]">Needs a check</h2>
          {late.map((d) => {
            const info = KIND_INFO[d.kind];
            const StatusIcon = d.status === 'Error' ? XCircle : Clock;
            const isUpload = d.kind === 'File upload';
            return (
              <article key={d.id} className={`${CARD_CLASS} p-5 flex items-start gap-4`}>
                <span className="w-11 h-11 rounded-full bg-[#1F4A34] text-white flex items-center justify-center flex-shrink-0">
                  <StatusIcon className="w-5 h-5" strokeWidth={1.5} />
                </span>
                <div className="min-w-0 flex-1 space-y-3">
                  <div>
                    <h3 className="text-[16px] font-semibold text-[#17271D] leading-snug">
                      {d.name}: {PROCESSING_LABELS.sourceStatus[d.status].toLowerCase()}
                    </h3>
                    <p className="mt-1 text-[14px] text-[#17271D] leading-relaxed">
                      {d.note}. Last data came {plainWhen(d.lastSync)}.
                      {isUpload && stationsWork ? ' The weather stations still send their own readings.' : ''}
                    </p>
                  </div>
                  {d.expectedToday > 0 && (
                    <div className="max-w-md">
                      <div className="h-2.5 rounded-full bg-[rgba(31,74,52,0.12)] overflow-hidden">
                        <div className="h-full rounded-full bg-[#3E8E55]" style={{ width: `${(d.recordsToday / d.expectedToday) * 100}%` }} />
                      </div>
                      <span className="mt-1 block text-[13.5px] text-[#5B665E] tabular-nums">
                        {d.recordsToday} of {d.expectedToday} {info.unit} have arrived
                      </span>
                    </div>
                  )}
                  {isUpload && officers.length > 0 && (
                    <div className="p-3 rounded-xl bg-[#F4F6EF] text-[14px] text-[#17271D] flex items-start gap-2">
                      <Phone className="w-4 h-4 mt-0.5 text-[#1F4A34] flex-shrink-0" strokeWidth={1.5} />
                      <div>
                        Ask an officer to upload it on their Weather data page:
                        {officers.map((o) => (
                          <span key={o.id} className="block">
                            {o.fullName}: {o.phone}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              </article>
            );
          })}
        </section>
      )}

      <section className="space-y-3" aria-labelledby="sources-on-time">
        <div>
          <h2 id="sources-on-time" className="text-[19px] font-semibold text-[#17271D]">Working well</h2>
          <p className="text-[13.5px] text-[#5B665E]">Simulated: the prototype does not contact any outside system.</p>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {onTime.map((d) => {
            const info = KIND_INFO[d.kind];
            const KindIcon = info.icon;
            return (
              <article key={d.id} className={`${CARD_CLASS} p-5 flex items-start gap-4`}>
                <span className="w-11 h-11 rounded-full bg-[#E4ECDB] text-[#1F4A34] flex items-center justify-center flex-shrink-0">
                  <KindIcon className="w-5 h-5" strokeWidth={1.5} />
                </span>
                <div className="min-w-0 flex-1">
                  <h3 className="text-[16px] font-semibold text-[#17271D] leading-snug">{d.name}</h3>
                  <p className="text-[14px] text-[#17271D]">{d.note}</p>
                  <p className="mt-2 flex items-start gap-1.5 text-[13.5px] text-[#5B665E]">
                    <CheckCircle2 className="w-4 h-4 mt-0.5 text-[#3E8E55] flex-shrink-0" strokeWidth={1.75} />
                    <span>
                      {d.expectedToday > 0 ? 'Last came' : 'Added'} {plainWhen(d.lastSync)}
                      {d.expectedToday > 0 ? ` · ${d.recordsToday} of ${d.expectedToday} ${info.unit}` : ''}
                      <span className="block">Comes {lowerFirst(d.schedule)}</span>
                    </span>
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className={`${CARD_CLASS} p-5 md:p-6 space-y-4`} aria-labelledby="sources-forecast">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 id="sources-forecast" className="text-[19px] font-semibold text-[#17271D]">What the forecast does with it</h2>
            <p className="text-[14px] text-[#17271D]">
              {lastRun ? `Last forecast: ${plainWhen(lastRun.startedAt)}` : 'No forecast yet'}, for {sectorsForecast} of {MUSANZE_SECTORS.length} sectors.
              Next one at {PROCESSING_SCHEDULE.nextAt.slice(11)}.
            </p>
          </div>
          <button type="button" onClick={onOpenProcessing} className={SECONDARY_BUTTON}>
            Open data processing
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
        <div>
          <h3 className="text-[14.5px] font-semibold text-[#17271D]">It learned from earlier years</h3>
          <ul className="mt-2 grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2.5">
            {FORECAST_MODEL.trainedOn.map((t) => (
              <li key={t.what} className="text-[14px] text-[#17271D] flex items-start gap-2">
                <Check className="w-4 h-4 mt-0.5 text-[#3E8E55] flex-shrink-0" strokeWidth={2} />
                <span>
                  {t.what}
                  <span className="block text-[13px] text-[#5B665E]">
                    {t.source} · {t.years}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </div>
        <p className="text-[13px] text-[#5B665E]">
          The forecast and its data are simulated and the years are illustrative. Naming a data owner does not mean they support IHINGA AI.
        </p>
      </section>

      <ConnectionWizard
        isOpen={isWizardOpen}
        onClose={() => setIsWizardOpen(false)}
        existingNames={dataSources.map((d) => d.name.toLowerCase())}
        onSave={(source) => {
          onAddSource(source);
          setIsWizardOpen(false);
        }}
      />
    </div>
  );
};

// ---------------------------------------------------------------------------
const WIZARD_STEPS = ['What is it?', 'Where does it come from?', 'Try it'] as const;
const KINDS = Object.keys(KIND_INFO) as DataSourceStatus['kind'][];
const SCHEDULES = ['Every 15 minutes', 'Every hour', 'Every 6 hours', 'Daily at 12:00', 'Weekly on Sunday'];
/** People cannot send a file every few minutes. */
const UPLOAD_SCHEDULES = ['Every day', 'Every week', 'Every month'];
const FIELD_LABEL = 'block text-[13px] font-semibold text-[#17271D] mb-1.5';

/** Connect a source in three steps: what it is → where it comes from → try it and save. */
const ConnectionWizard: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  existingNames: string[];
  onSave: (source: DataSourceStatus) => void;
}> = ({ isOpen, onClose, existingNames, onSave }) => {
  const [step, setStep] = useState(0);
  const [kind, setKind] = useState<DataSourceStatus['kind']>('Station network');
  const [name, setName] = useState('');
  const [endpoint, setEndpoint] = useState('');
  const [username, setUsername] = useState('');
  const [secret, setSecret] = useState('');
  const [schedule, setSchedule] = useState(SCHEDULES[1]);
  const [tested, setTested] = useState<'idle' | 'testing' | 'ok'>('idle');

  useEffect(() => {
    if (!isOpen) return;
    setStep(0);
    setKind('Station network');
    setName('');
    setEndpoint('');
    setUsername('');
    setSecret('');
    setSchedule(SCHEDULES[1]);
    setTested('idle');
  }, [isOpen]);

  useEffect(() => {
    if (tested !== 'testing') return;
    const t = setTimeout(() => setTested('ok'), 900);
    return () => clearTimeout(t);
  }, [tested]);

  const isUpload = kind === 'File upload';
  const schedules = isUpload ? UPLOAD_SCHEDULES : SCHEDULES;
  const nameTaken = existingNames.includes(name.trim().toLowerCase());
  // What still stops the next step, so the button is never greyed out without a reason
  const missing = (
    step === 0
      ? [name.trim() === '' && 'a name']
      : step === 1 && !isUpload
      ? [endpoint.trim() === '' && 'web address', username.trim() === '' && 'user name', secret.trim() === '' && 'access key']
      : step === 2 && !isUpload
      ? [tested !== 'ok' && 'try the connection']
      : []
  ).filter(Boolean) as string[];
  const canNext = missing.length === 0 && !nameTaken;

  return (
    <CoopModal
      isOpen={isOpen}
      onClose={onClose}
      title="Add a source"
      subtitle={`Step ${step + 1} of ${WIZARD_STEPS.length}: ${WIZARD_STEPS[step]}`}
      icon={Plug}
      footer={
        <>
          {missing.length > 0 && <span className="mr-auto text-[13px] text-[#5B665E]">Still needed: {missing.join(', ')}</span>}
          <button type="button" onClick={step === 0 ? onClose : () => setStep(step - 1)} className={SECONDARY_BUTTON}>
            {step === 0 ? 'Cancel' : 'Back'}
          </button>
          {step < WIZARD_STEPS.length - 1 ? (
            <button type="button" disabled={!canNext} onClick={() => setStep(step + 1)} className={PRIMARY_BUTTON}>
              Next
            </button>
          ) : (
            <button
              type="button"
              disabled={!canNext}
              onClick={() =>
                onSave({
                  id: `ds-demo-${Date.now()}`,
                  name: name.trim(),
                  kind,
                  status: 'Healthy',
                  lastSync: `${NOW.dateFormatted.slice(0, 5)} ${NOW.timeFormatted}`,
                  note: isUpload ? 'Waiting for the first file' : 'Waiting for the first data',
                  endpoint: isUpload ? 'Officer upload (Weather data page)' : endpoint.trim(),
                  schedule,
                  recordsToday: 0,
                  expectedToday: 0,
                  isDemo: true,
                })
              }
              className={PRIMARY_BUTTON}
            >
              Save source
            </button>
          )}
        </>
      }
    >
      <div className="flex gap-1.5" aria-hidden="true">
        {WIZARD_STEPS.map((s, i) => (
          <div key={s} className={`h-1.5 flex-1 rounded-full ${i <= step ? 'bg-[#3E8E55]' : 'bg-[#E4ECDB]'}`} />
        ))}
      </div>

      {step === 0 && (
        <>
          <div role="radiogroup" aria-label="Type of source" className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            {KINDS.map((k) => {
              const info = KIND_INFO[k];
              const KindIcon = info.icon;
              const on = kind === k;
              return (
                <button
                  key={k}
                  type="button"
                  role="radio"
                  aria-checked={on}
                  onClick={() => {
                    setKind(k);
                    setSchedule(k === 'File upload' ? UPLOAD_SCHEDULES[1] : SCHEDULES[1]);
                  }}
                  className={`p-3.5 rounded-[16px] border text-left flex items-start gap-3 cursor-pointer transition-colors ${
                    on ? 'bg-[#1F4A34] border-[#1F4A34] text-white' : 'bg-white border-[rgba(31,74,52,0.18)] text-[#17271D] hover:border-[#1F4A34]'
                  }`}
                >
                  <KindIcon className="w-5 h-5 mt-0.5 flex-shrink-0" strokeWidth={1.5} />
                  <span>
                    <span className="block text-[14.5px] font-semibold">{info.label}</span>
                    <span className={`block text-[13px] ${on ? 'text-white/85' : 'text-[#5B665E]'}`}>{info.about}</span>
                  </span>
                </button>
              );
            })}
          </div>
          <label className="block">
            <span className={FIELD_LABEL}>Name it</span>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Cyuve rain gauges" className={TEXT_INPUT} />
            {nameTaken && <span className="block mt-1 text-[13px] font-medium text-[#17271D]">A source with this name already exists.</span>}
          </label>
        </>
      )}

      {step === 1 && (
        <>
          {isUpload ? (
            <p className="text-[14px] text-[#17271D]">
              No connection is needed. An officer adds the files on their Weather data page.
            </p>
          ) : (
            <>
              <label className="block">
                <span className={FIELD_LABEL}>Web address of the data</span>
                <input value={endpoint} onChange={(e) => setEndpoint(e.target.value)} placeholder="e.g. gauges.ihinga.demo/cyuve" className={TEXT_INPUT} />
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <label className="block">
                  <span className={FIELD_LABEL}>User name</span>
                  <input value={username} onChange={(e) => setUsername(e.target.value)} className={TEXT_INPUT} autoComplete="off" />
                </label>
                <label className="block">
                  <span className={FIELD_LABEL}>Access key</span>
                  <input type="password" value={secret} onChange={(e) => setSecret(e.target.value)} className={TEXT_INPUT} autoComplete="new-password" />
                </label>
              </div>
              <p className="text-[13px] text-[#5B665E]">The data owner gives you these. The key stays hidden and is not saved in this prototype.</p>
            </>
          )}
          <PillSelect
            label={isUpload ? 'How often should a file come?' : 'How often should we check it?'}
            value={schedule}
            onChange={setSchedule}
            options={schedules.map((s) => ({ value: s, label: s }))}
          />
        </>
      )}

      {step === 2 && (
        <>
          <div className="p-3.5 rounded-xl bg-[#F4F6EF] text-[14px] text-[#17271D]">
            <span className="block font-semibold">{name}</span>
            <span className="block text-[#5B665E]">
              {KIND_INFO[kind].label} · {lowerFirst(schedule)}
            </span>
            {!isUpload && <span className="block text-[#5B665E] break-all">{endpoint}</span>}
          </div>
          {isUpload ? (
            <p className="text-[14px] text-[#17271D]">Ready to save. Then tell your officers to start uploading.</p>
          ) : tested === 'ok' ? (
            <p role="status" className="flex items-center gap-2 text-[14px] text-[#17271D]">
              <CheckCircle2 className="w-5 h-5 text-[#3E8E55]" strokeWidth={1.75} />
              It works (simulated). Save to start.
            </p>
          ) : (
            <button type="button" disabled={tested === 'testing'} onClick={() => setTested('testing')} className={PRIMARY_BUTTON}>
              <RefreshCw className={`w-3.5 h-3.5 ${tested === 'testing' ? 'animate-spin' : ''}`} />
              {tested === 'testing' ? 'Trying…' : 'Try the connection'}
            </button>
          )}
        </>
      )}
    </CoopModal>
  );
};
