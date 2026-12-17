import React, { useState } from 'react';
import {
  AlertTriangle,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  CloudRain,
  Sprout,
  Volume2,
  ArrowRight,
  History,
  Clock,
  MapPin,
} from 'lucide-react';
import { AlertItem, RiskLevel } from '../types';
import {
  RISK_LEVEL_COLORS,
  RISK_LEVEL_WEIGHT,
  alertsHeadline,
  alertsHeroImg,
  alertImage,
  farmerRiskWord,
} from '../data/musanzeData';

interface EarlyWarningsViewProps {
  alerts?: AlertItem[];
  onSelectAlert: (alert: AlertItem) => void;
  /** The signed-in farmer's sector, to show "Affects your sector, Kinigi." */
  farmerSector?: string;
}

/** "25 min ago" or "Today", never both a clock time and a "x ago". */
function shortAgo(timestamp?: string): string {
  if (!timestamp) return 'Today';
  const m = timestamp.match(/\(([^)]+)\)/);
  if (m) return m[1].replace(/\b1h\b/, '1 h');
  const cleaned = timestamp.replace(/^\d{1,2}:\d{2}\s*/, '').trim();
  return cleaned || 'Today';
}

/** Where, in a few words. Only the farmer's sector is named. */
function placeWords(w: AlertItem, sector?: string): string {
  return sector && w.sectors.includes(sector) ? `Your sector, ${sector}` : w.sectors[0] ?? w.affectedArea;
}

/** When, in a few words: "Until Monday", else the warning's own timeframe. */
function whenWords(w: AlertItem): string {
  if (w.until) return `Until ${w.until}`;
  return w.timeframe ? w.timeframe.replace(/^Heavy rain on /i, 'Rain on ') : '';
}

function WarningIcon({ warning, className, color }: { warning: AlertItem; className?: string; color?: string }) {
  const Icon = warning.riskGroup === 'pest_disease' ? Sprout : warning.riskGroup === 'weather' ? CloudRain : AlertTriangle;
  return <Icon className={className} strokeWidth={1.75} color={color} />;
}

export const EarlyWarningsView: React.FC<EarlyWarningsViewProps> = ({
  alerts,
  onSelectAlert,
  farmerSector,
}) => {
  const [historyOpen, setHistoryOpen] = useState(false);

  const allAlerts = alerts || [];
  // Most urgent first: Critical > High > Watch > Low
  const activeWarnings = allAlerts
    .filter((a) => a.status === 'Active')
    .sort((a, b) => RISK_LEVEL_WEIGHT[b.severity as RiskLevel] - RISK_LEVEL_WEIGHT[a.severity as RiskLevel]);
  const warningHistory = allAlerts.filter((a) => a.status === 'Expired');

  const speak = (e: React.MouseEvent, text: string) => {
    e.stopPropagation();
    say(text);
  };
  const say = (text: string) => {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en';
      window.speechSynthesis.speak(u);
    }
  };

  return (
    <div className="space-y-6">
      {/* Hero: what this page is for, answered right away */}
      <section className="relative w-full rounded-[16px] overflow-hidden shadow-[0_2px_12px_rgba(31,74,52,0.08)] bg-gradient-to-r from-[#1F4A34] via-[#24543B] to-[#2C6343] min-h-[200px] flex items-center">
        <div className="absolute right-0 top-0 bottom-0 w-[45%] pointer-events-none select-none overflow-hidden">
          <img src={alertsHeroImg} alt="Farm valley under clouds" className="w-full h-full object-cover object-center" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#24543B] via-[#24543B]/70 to-transparent" />
          <div className="absolute inset-0 bg-[#1F4A34]/30 mix-blend-multiply" />
        </div>
        <div className="relative z-10 p-6 md:p-8 text-white max-w-2xl">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-[12px] font-medium mb-3">
            <AlertTriangle className="w-3.5 h-3.5 text-[#E4ECDB]" strokeWidth={2} />
            <span>Alerts</span>
          </div>
          <h1 className="text-[26px] md:text-[28px] font-normal leading-tight tracking-tight">{alertsHeadline(activeWarnings.length)}</h1>
          <p className="mt-2 text-[16px] text-white/90 leading-snug">
            Warnings about weather and crop disease{farmerSector ? ` in ${farmerSector}` : ''}, and what to do.
          </p>
          {activeWarnings.length > 0 && (
            <button
              type="button"
              onClick={() =>
                say(
                  activeWarnings
                    .map((w) => `${w.farmerTitle ?? w.title}. ${w.farmerAction ?? w.recommendedActions[0] ?? ''}`)
                    .join(' ')
                )
              }
              className="mt-5 inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white text-[#17271D] text-[14px] font-semibold hover:bg-[#F4F6EF] transition-all shadow-xs cursor-pointer active:scale-98"
            >
              <Volume2 className="w-4 h-4" strokeWidth={1.75} />
              <span>Listen to all</span>
            </button>
          )}
        </div>
      </section>

      {/* One list, sorted by urgency */}
      <div className="space-y-4">
        {activeWarnings.length === 0 && (
          <div className="bg-[#FBFCF8] rounded-[16px] p-5 border border-[rgba(31,74,52,0.10)] text-[15px] text-[#5B665E]">
            We will tell you when something changes.
          </div>
        )}

        <div className="grid grid-cols-1 gap-4">
          {activeWarnings.map((warning) => {
            const severity = warning.severity as RiskLevel;
            const color = RISK_LEVEL_COLORS[severity] ?? '#D9A032';
            const title = warning.farmerTitle ?? warning.title;
            const action = warning.farmerAction ?? warning.recommendedActions[0] ?? 'Check your field.';
            const when = whenWords(warning);
            const place = placeWords(warning, farmerSector);

            const steps = warning.recommendedActions.slice(0, 3);
            const cropName = warning.crops?.[0];
            return (
              <div
                key={warning.id}
                onClick={() => onSelectAlert(warning)}
                className="relative bg-[#FBFCF8] rounded-[16px] overflow-hidden border border-[rgba(31,74,52,0.12)] border-l-[6px] shadow-[0_2px_12px_rgba(31,74,52,0.05)] hover:shadow-[0_4px_18px_rgba(31,74,52,0.10)] transition-all cursor-pointer group flex flex-col md:flex-row"
                style={{ borderLeftColor: color }}
              >
                {/* Photo: what it is about, with the urgency on it */}
                <div className="relative md:w-[34%] h-44 md:h-auto flex-shrink-0 bg-[#E4ECDB]">
                  <img src={alertImage(warning)} alt={cropName ?? 'Farmland'} className="absolute inset-0 w-full h-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-transparent" />
                  <span
                    className="absolute top-3 left-3 inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[13px] font-bold shadow-sm"
                    style={{ backgroundColor: color, color: severity === 'Watch' ? '#17271D' : '#FFFFFF' }}
                  >
                    <WarningIcon warning={warning} className="w-5 h-5" />
                    {farmerRiskWord(severity)}
                  </span>
                  <span className="absolute bottom-3 left-3 text-[13px] font-medium text-white">
                    {cropName ? `${cropName} · ` : ''}
                    {shortAgo(warning.timestamp)}
                  </span>
                </div>

                {/* What's wrong, what to do, when and where, the steps */}
                <div className="flex-1 p-5 md:p-6 flex flex-col" style={{ backgroundColor: `${color}0F` }}>
                  <h3 className="text-[20px] font-semibold text-[#17271D] leading-snug">{title}</h3>
                  {/* The steps carry the action; without steps, the one action line */}
                  {steps.length === 0 && <p className="text-[16px] font-semibold text-[#1F4A34] leading-snug mt-1">{action}</p>}
                  <p className="mt-2.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[14px] text-[#17271D]">
                    {when && (
                      <span className="inline-flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-[#5B665E]" strokeWidth={1.75} />
                        <span className="font-semibold">{when}</span>
                      </span>
                    )}
                    <span className="inline-flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-[#5B665E]" strokeWidth={1.75} />
                      {place}
                    </span>
                  </p>

                  {steps.length > 0 && (
                    <div className="mt-4 rounded-[12px] bg-white/80 border border-[rgba(31,74,52,0.08)] p-3.5">
                      <p className="text-[14px] font-semibold text-[#17271D] mb-2">What to do</p>
                      <ol className="space-y-2">
                        {steps.map((step, i) => (
                          <li key={step} className="flex items-start gap-2.5 text-[15px] text-[#17271D] leading-snug">
                            <span className="w-6 h-6 rounded-full bg-[#1F4A34] text-white text-[13px] font-semibold flex items-center justify-center flex-shrink-0">
                              {i + 1}
                            </span>
                            <span className="pt-0.5">{step.replace(/\.?$/, '.')}</span>
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}

                  <div className="mt-4 flex flex-col sm:flex-row gap-2.5">
                    <button
                      type="button"
                      onClick={(e) => speak(e, `${title}. ${steps.length ? steps.join('. ') : action}`)}
                      className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full bg-[#E4ECDB] border border-[rgba(31,74,52,0.15)] text-[#1F4A34] text-[14px] font-semibold hover:bg-[#d8e3ce] transition-colors cursor-pointer"
                    >
                      <Volume2 className="w-4 h-4" strokeWidth={1.5} />
                      <span>Listen</span>
                    </button>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectAlert(warning);
                      }}
                      className="inline-flex items-center justify-center gap-1.5 px-5 py-2.5 rounded-full bg-[#1F4A34] text-white text-[14px] font-semibold hover:bg-[#2C6343] transition-all shadow-xs cursor-pointer active:scale-98"
                    >
                      <span>Show me how</span>
                      <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Past alerts hidden from farmers behind a tap */}
      {warningHistory.length > 0 && (
        <div className="pt-2">
          <button
            onClick={() => setHistoryOpen((v) => !v)}
            className="w-full flex items-center justify-between gap-3 px-4 py-2.5 rounded-full bg-[#F4F6EF] border border-[rgba(31,74,52,0.08)] text-[14px] font-medium text-[#5B665E] hover:text-[#17271D] cursor-pointer"
          >
            <span className="flex items-center gap-2">
              <History className="w-4 h-4" strokeWidth={1.5} />
              <span>See past alerts</span>
            </span>
            {historyOpen ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </button>

          {historyOpen && (
            <div className="mt-3 bg-[#FBFCF8] rounded-[16px] p-4 border border-[rgba(31,74,52,0.08)] shadow-xs divide-y divide-[rgba(31,74,52,0.06)]">
              {warningHistory.map((item) => (
                <div
                  key={item.id}
                  onClick={() => onSelectAlert(item)}
                  className="py-3 first:pt-1 last:pb-1 flex items-center justify-between gap-4 cursor-pointer hover:bg-[rgba(31,74,52,0.02)] -mx-2 px-2 rounded-lg transition-colors opacity-75 hover:opacity-100"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#5B665E]/40 flex-shrink-0" />
                    <div className="min-w-0">
                      <h4 className="text-[14px] font-medium text-[#17271D]">{item.farmerTitle ?? item.title}</h4>
                      <span className="text-[11px] text-[#5B665E]">
                        {(item.sectors.includes(farmerSector ?? '') ? farmerSector : item.sectors[0]) ?? item.affectedArea}
                      </span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 flex-shrink-0">
                    <span className="text-[11px] text-[#5B665E]">{shortAgo(item.timestamp)}</span>
                    <ChevronRight className="w-4 h-4 text-[#5B665E]" />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
