import React, { useState } from 'react';
import {
  AlertCircle,
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  Bug,
  Camera,
  Check,
  CloudRain,
  HelpCircle,
  MapPin,
  Send,
  Sprout,
  X,
} from 'lucide-react';
import { ObservationItem } from '../types';
import {
  MUSANZE_RECORD,
  MUSANZE_SECTORS_CELLS,
  NOW,
  NOW_DATE,
  REPORT_QUICK_PHRASES,
  formatDMY,
  formatDayShort,
} from '../data/musanzeData';
import { PillSelect } from './PillSelect';

interface ReportObservationModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmitSuccess: (report: ObservationItem) => void;
  /** The farmer's own sector and cell (the default place). */
  defaultSector: string;
  defaultCell: string;
}

type ReportType = ObservationItem['type'];
type Icon = React.ComponentType<{ className?: string; strokeWidth?: number }>;

/** The five report types as a farmer says them. */
const TYPE_TILES: { type: ReportType; word: string; hint: string; icon: Icon }[] = [
  { type: 'Rainfall', word: 'Rain', hint: 'Rain, hail or no rain', icon: CloudRain },
  { type: 'Flood / damage', word: 'Flooding or damage', hint: 'Water, washed soil, fallen plants', icon: AlertTriangle },
  { type: 'Crop condition', word: 'My crops look bad', hint: 'Yellow, wilting, not growing', icon: Sprout },
  { type: 'Pest / disease', word: 'Pests or disease', hint: 'Insects, spots, rot', icon: Bug },
  { type: 'Other', word: 'Something else', hint: 'Tell us in your words', icon: HelpCircle },
];

const STEPS = ['What did you see?', 'Tell us more', 'When and where?'];

/** The last 7 days as chips: Today, Yesterday, then "Fri 25/09". */
const DAY_CHIPS = Array.from({ length: 7 }, (_, i) => {
  const d = new Date(NOW_DATE.getFullYear(), NOW_DATE.getMonth(), NOW_DATE.getDate() - i);
  const dmy = formatDMY(d);
  return { dmy, label: i === 0 ? 'Today' : i === 1 ? 'Yesterday' : formatDayShort(dmy) };
});

/**
 * Farmer report flow: three short steps, one question each, big tiles instead of typing.
 * 1. What did you see? (one tap moves on) 2. Photo + one-tap phrase or own words
 * 3. When (day chips, today by default) and where (my farm by default). Then a thank-you screen.
 */
export const ReportObservationModal: React.FC<ReportObservationModalProps> = ({ isOpen, onClose, ...rest }) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
      <div onClick={onClose} className="fixed inset-0 bg-black/40 backdrop-blur-xs transition-opacity" />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="report-title"
        className="relative bg-[#FBFCF8] rounded-[20px] max-w-xl w-full shadow-2xl border border-[rgba(31,74,52,0.12)] z-10 max-h-[92vh] overflow-y-auto"
      >
        <ReportFlow onClose={onClose} {...rest} />
      </div>
    </div>
  );
};

/**
 * The report flow itself, used in the desktop modal and in the phone's bottom sheet (`narrow`:
 * one column, no breakpoints, since the phone frame is drawn on a desktop screen).
 */
export const ReportFlow: React.FC<Omit<ReportObservationModalProps, 'isOpen'> & { narrow?: boolean }> = ({
  onClose,
  onSubmitSuccess,
  defaultSector,
  defaultCell,
  narrow = false,
}) => {
  const cols2 = narrow ? 'grid-cols-1' : 'grid-cols-1 sm:grid-cols-2';
  const [step, setStep] = useState(0);
  const [sent, setSent] = useState(false);
  const [reportType, setReportType] = useState<ReportType | null>(null);
  const [otherType, setOtherType] = useState('');
  const [phrase, setPhrase] = useState<string | null>(null);
  const [description, setDescription] = useState('');
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [day, setDay] = useState(DAY_CHIPS[0].dmy);
  const [atMyFarm, setAtMyFarm] = useState(true);
  const [sector, setSector] = useState(defaultSector);
  const [cell, setCell] = useState(defaultCell);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const reset = () => {
    setStep(0);
    setSent(false);
    setReportType(null);
    setOtherType('');
    setPhrase(null);
    setDescription('');
    setPhotoPreview(null);
    setDay(DAY_CHIPS[0].dmy);
    setAtMyFarm(true);
    setSector(defaultSector);
    setCell(defaultCell);
    setErrorMsg(null);
  };

  const close = () => {
    reset();
    onClose();
  };

  const tile = TYPE_TILES.find((t) => t.type === reportType);
  const phrases = reportType ? REPORT_QUICK_PHRASES[reportType] : [];
  const words = [phrase, description.trim()].filter(Boolean).join('. ');
  const placeSector = atMyFarm ? defaultSector : sector;
  const placeCell = atMyFarm ? defaultCell : cell;

  const handlePhoto = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) setPhotoPreview(URL.createObjectURL(file));
  };

  const pickType = (t: ReportType) => {
    setReportType(t);
    setPhrase(null);
    setErrorMsg(null);
    setStep(1);
  };

  const next = () => {
    if (step === 1) {
      if (reportType === 'Other' && !otherType.trim()) {
        setErrorMsg('Say what you saw, for example "Hail".');
        return;
      }
      if (!words && !photoPreview) {
        setErrorMsg('Tap what you saw, write a few words, or add a photo.');
        return;
      }
    }
    setErrorMsg(null);
    setStep((s) => s + 1);
  };

  const handleSend = () => {
    if (!reportType) return;
    if (!placeSector || !placeCell) {
      setErrorMsg('Choose the sector and cell.');
      return;
    }
    const typeWord = reportType === 'Other' ? otherType.trim() : tile?.word ?? reportType;
    const text = words || `${typeWord} (photo)`;
    const stamp = `${day.slice(0, 5)} ${NOW.timeFormatted}`;
    const report: ObservationItem = {
      id: `obs-${Date.now()}`,
      farmer: '', // App stamps the signed-in farmer's name
      type: reportType,
      ...(reportType === 'Other' ? { otherType: otherType.trim() } : {}),
      title: (phrase ?? text).length > 40 ? `${(phrase ?? text).slice(0, 40)}…` : phrase ?? text,
      sector: placeSector,
      cell: placeCell,
      location: `${placeSector} · ${placeCell}`,
      date: stamp,
      status: 'Submitted',
      photoUrl: photoPreview || undefined,
      description: text,
      timeline: [
        { step: 'Submitted', time: stamp, status: 'completed' },
        { step: 'Received by officer', status: 'current' },
        { step: 'Verified', status: 'upcoming' },
      ],
    };
    onSubmitSuccess(report);
    setSent(true);
  };

  const big = 'text-[16px] font-semibold text-[#17271D]';

  return (
    <div className={narrow ? 'h-full overflow-y-auto bg-[#FBFCF8]' : ''}>
        {/* Header: the form's job + where you are in it */}
        <div className="px-6 pt-5 pb-4 border-b border-[rgba(31,74,52,0.08)]">
          <div className="flex items-start justify-between gap-3">
            <div>
              <h3 id="report-title" className="text-[20px] font-semibold text-[#17271D]">
                {sent ? 'Thank you' : 'Report what you see'}
              </h3>
              {!sent && <p className="text-[14px] text-[#5B665E] mt-0.5">It takes one minute. Your officer will check it.</p>}
            </div>
            <button
              type="button"
              onClick={close}
              aria-label="Close"
              className="w-10 h-10 rounded-full bg-[#F4F6EF] border border-[rgba(31,74,52,0.10)] flex items-center justify-center text-[#5B665E] hover:text-[#17271D] hover:bg-[#E4ECDB] transition-all cursor-pointer flex-shrink-0"
            >
              <X className="w-5 h-5" strokeWidth={1.5} />
            </button>
          </div>
          {!sent && (
            <div className="mt-4 flex items-center gap-2" aria-label={`Step ${step + 1} of ${STEPS.length}`}>
              {STEPS.map((label, i) => (
                <span
                  key={label}
                  className={`h-1.5 flex-1 rounded-full ${i <= step ? 'bg-[#1F4A34]' : 'bg-[#E4ECDB]'}`}
                />
              ))}
              <span className="text-[13px] font-medium text-[#5B665E] ml-1 whitespace-nowrap">
                Step {step + 1} of {STEPS.length}
              </span>
            </div>
          )}
        </div>

        <div className="px-6 py-5 space-y-4">
          {errorMsg && (
            <div className="p-3 bg-[#F4F6EF] border border-[rgba(31,74,52,0.20)] rounded-xl flex items-center gap-2 text-[#17271D] text-[14px]">
              <AlertCircle className="w-5 h-5 flex-shrink-0 text-[#1F4A34]" strokeWidth={1.75} />
              <span>{errorMsg}</span>
            </div>
          )}

          {/* Sent */}
          {sent && (
            <div className="text-center py-4">
              <span className="mx-auto w-16 h-16 rounded-full bg-[#E4ECDB] flex items-center justify-center">
                <Check className="w-9 h-9 text-[#1F4A34]" strokeWidth={2} />
              </span>
              <p className="mt-4 text-[18px] font-semibold text-[#17271D]">Your report is sent.</p>
              <p className="mt-1 text-[15px] text-[#5B665E]">
                Your officer will check it. You can see it in Observations.
              </p>
              <button
                type="button"
                onClick={close}
                className="mt-6 w-full inline-flex items-center justify-center px-6 py-3 rounded-full bg-[#1F4A34] text-white text-[15px] font-semibold hover:bg-[#2C6343] transition-all shadow-xs cursor-pointer"
              >
                Done
              </button>
            </div>
          )}

          {/* Step 1: one tap picks the type and moves on */}
          {!sent && step === 0 && (
            <>
              <p className={big}>{STEPS[0]}</p>
              <div className={`grid ${cols2} gap-3`}>
                {TYPE_TILES.map((t) => {
                  const TIcon = t.icon;
                  return (
                    <button
                      key={t.type}
                      type="button"
                      onClick={() => pickType(t.type)}
                      className={`flex items-center gap-3 p-4 rounded-[14px] border text-left transition-all cursor-pointer hover:border-[#1F4A34] hover:bg-[#E4ECDB]/40 ${
                        reportType === t.type ? 'border-[#1F4A34] bg-[#E4ECDB]/60' : 'border-[rgba(31,74,52,0.14)] bg-white'
                      }`}
                    >
                      <span className="w-12 h-12 rounded-full bg-[#E4ECDB] flex items-center justify-center flex-shrink-0">
                        <TIcon className="w-7 h-7 text-[#1F4A34]" strokeWidth={1.5} />
                      </span>
                      <span>
                        <span className="block text-[16px] font-semibold text-[#17271D] leading-snug">{t.word}</span>
                        <span className="block text-[13px] text-[#5B665E] leading-snug">{t.hint}</span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </>
          )}

          {/* Step 2: photo + one-tap phrase or own words */}
          {!sent && step === 1 && tile && (
            <>
              <div className="flex items-center gap-2.5">
                <span className="w-10 h-10 rounded-full bg-[#E4ECDB] flex items-center justify-center">
                  <tile.icon className="w-6 h-6 text-[#1F4A34]" strokeWidth={1.5} />
                </span>
                <p className={big}>{tile.word}</p>
              </div>

              {reportType === 'Other' && (
                <input
                  value={otherType}
                  onChange={(e) => setOtherType(e.target.value)}
                  placeholder="What did you see? For example: hail"
                  aria-label="What did you see?"
                  maxLength={40}
                  className="w-full h-12 px-4 rounded-full bg-white text-[#17271D] text-[15px] border border-[rgba(31,74,52,0.16)] focus:outline-none focus:border-[#1F4A34]"
                />
              )}

              {/* Photo first: easiest for anyone who does not like typing */}
              {photoPreview ? (
                <div className="relative">
                  <img src={photoPreview} alt="Your photo" className="w-full h-44 rounded-[14px] object-cover" />
                  <button
                    type="button"
                    onClick={() => setPhotoPreview(null)}
                    className="absolute top-2 right-2 inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/95 text-[#17271D] text-[13px] font-semibold shadow-sm cursor-pointer"
                  >
                    <X className="w-4 h-4" strokeWidth={1.75} />
                    Remove
                  </button>
                </div>
              ) : (
                <label className="flex items-center justify-center gap-2.5 w-full py-5 rounded-[14px] border-2 border-dashed border-[rgba(31,74,52,0.25)] bg-[#F4F6EF]/60 hover:bg-[#E4ECDB]/50 transition-colors cursor-pointer">
                  <Camera className="w-7 h-7 text-[#1F4A34]" strokeWidth={1.5} />
                  <span className="text-[16px] font-semibold text-[#1F4A34]">Take a photo</span>
                  <input type="file" accept="image/*" capture="environment" onChange={handlePhoto} className="hidden" />
                </label>
              )}

              {phrases.length > 0 && (
                <div>
                  <p className="text-[15px] font-medium text-[#17271D] mb-2">What is it? Tap one.</p>
                  <div className="flex flex-wrap gap-2">
                    {phrases.map((p) => (
                      <button
                        key={p}
                        type="button"
                        onClick={() => setPhrase((cur) => (cur === p ? null : p))}
                        aria-pressed={phrase === p}
                        className={`px-4 py-2.5 rounded-full text-[14px] font-medium border transition-all cursor-pointer ${
                          phrase === p
                            ? 'bg-[#1F4A34] text-white border-[#1F4A34]'
                            : 'bg-white text-[#17271D] border-[rgba(31,74,52,0.18)] hover:bg-[#E4ECDB]'
                        }`}
                      >
                        {phrase === p && <Check className="inline w-4 h-4 mr-1 -mt-0.5" strokeWidth={2} />}
                        {p}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <div>
                <label htmlFor="report-words" className="block text-[15px] font-medium text-[#17271D] mb-1.5">
                  Anything else? <span className="font-normal text-[#5B665E]">(you can skip this)</span>
                </label>
                <textarea
                  id="report-words"
                  rows={2}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="For example: water in the potato rows since this morning"
                  className="w-full bg-white text-[#17271D] placeholder-[#5B665E] text-[15px] rounded-2xl p-3.5 border border-[rgba(31,74,52,0.16)] focus:outline-none focus:border-[#1F4A34]"
                />
              </div>
            </>
          )}

          {/* Step 3: when and where, with the usual answers already chosen */}
          {!sent && step === 2 && (
            <>
              <div>
                <p className={`${big} mb-2`}>When did you see it?</p>
                <div className="flex flex-wrap gap-2">
                  {DAY_CHIPS.map((d) => (
                    <button
                      key={d.dmy}
                      type="button"
                      onClick={() => setDay(d.dmy)}
                      aria-pressed={day === d.dmy}
                      className={`px-4 py-2.5 rounded-full text-[14px] font-medium border transition-all cursor-pointer ${
                        day === d.dmy
                          ? 'bg-[#1F4A34] text-white border-[#1F4A34]'
                          : 'bg-white text-[#17271D] border-[rgba(31,74,52,0.18)] hover:bg-[#E4ECDB]'
                      }`}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <p className={`${big} mb-2`}>Where?</p>
                <div className={`grid ${cols2} gap-3`}>
                  {[
                    { mine: true, word: 'On my farm', hint: `${defaultSector} · ${defaultCell}` },
                    { mine: false, word: 'Somewhere else', hint: 'Choose the place' },
                  ].map((o) => (
                    <button
                      key={o.word}
                      type="button"
                      onClick={() => setAtMyFarm(o.mine)}
                      aria-pressed={atMyFarm === o.mine}
                      className={`flex items-center gap-3 p-4 rounded-[14px] border text-left transition-all cursor-pointer ${
                        atMyFarm === o.mine ? 'border-[#1F4A34] bg-[#E4ECDB]/60' : 'border-[rgba(31,74,52,0.14)] bg-white hover:bg-[#E4ECDB]/40'
                      }`}
                    >
                      <MapPin className="w-6 h-6 text-[#1F4A34] flex-shrink-0" strokeWidth={1.5} />
                      <span>
                        <span className="block text-[16px] font-semibold text-[#17271D]">{o.word}</span>
                        <span className="block text-[13px] text-[#5B665E]">{o.hint}</span>
                      </span>
                    </button>
                  ))}
                </div>
                {!atMyFarm && (
                  <div className={`mt-3 grid ${cols2} gap-3`}>
                    <PillSelect
                      label="Sector"
                      value={sector}
                      onChange={(v) => {
                        setSector(v);
                        setCell((MUSANZE_SECTORS_CELLS[v] || [])[0] ?? '');
                      }}
                      options={MUSANZE_RECORD.allSectors.map((s) => ({ value: s, label: s }))}
                    />
                    <PillSelect
                      label="Cell"
                      value={cell}
                      onChange={setCell}
                      disabled={!sector}
                      options={(MUSANZE_SECTORS_CELLS[sector] || []).map((c) => ({ value: c, label: c }))}
                    />
                  </div>
                )}
              </div>

              <p className="text-[13px] text-[#5B665E]">No network? We keep your report and send it later.</p>
            </>
          )}
        </div>

        {/* Footer: Back + the one next action */}
        {!sent && step > 0 && (
          <div className="px-6 pb-6 flex items-center gap-3">
            <button
              type="button"
              onClick={() => {
                setErrorMsg(null);
                setStep((s) => s - 1);
              }}
              className="inline-flex items-center gap-1.5 px-5 py-3 rounded-full bg-white text-[#17271D] border border-[rgba(31,74,52,0.20)] text-[15px] font-semibold hover:bg-[#F4F6EF] transition-all cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" strokeWidth={1.75} />
              Back
            </button>
            <button
              type="button"
              onClick={step === 2 ? handleSend : next}
              className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3 rounded-full bg-[#1F4A34] text-white text-[15px] font-semibold hover:bg-[#2C6343] transition-all shadow-xs cursor-pointer active:scale-98"
            >
              {step === 2 ? (
                <>
                  <Send className="w-4 h-4" strokeWidth={1.75} />
                  Send report
                </>
              ) : (
                <>
                  Next
                  <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                </>
              )}
            </button>
          </div>
        )}
    </div>
  );
};
