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
  ShieldAlert,
} from 'lucide-react';
import { AlertItem, RiskLevel } from '../types';
import {
  RISK_LEVEL_COLORS,
  RISK_LEVEL_WEIGHT,
  farmerRiskWord,
} from '../data/musanzeData';

interface EarlyWarningsViewProps {
  alerts?: AlertItem[];
  onSelectAlert: (alert: AlertItem) => void;
  /** The signed-in farmer's sector, to show "Affects your sector, Kinigi." */
  farmerSector?: string;
  /** Unread notifications in the bell, to explain why its badge can differ from active warnings. */
  unreadNotificationCount?: number;
}

/** "25 min ago" or "Today", never both a clock time and a "x ago". */
function shortAgo(timestamp?: string): string {
  if (!timestamp) return 'Today';
  const m = timestamp.match(/\(([^)]+)\)/);
  if (m) return m[1].replace(/\b1h\b/, '1 h');
  const cleaned = timestamp.replace(/^\d{1,2}:\d{2}\s*/, '').trim();
  return cleaned || 'Today';
}

/** One sentence replacing the grey Affected area / Timeframe box. Only the farmer's sector is named. */
function affectedSentence(w: AlertItem, sector?: string): string {
  const named = sector && w.sectors.includes(sector)
    ? `Affects your sector, ${sector}.`
    : `Affects ${w.sectors[0] ?? w.affectedArea}.`;
  const time = w.timeframe ? w.timeframe.replace(/^Heavy rain on /i, 'Rain on ') : '';
  return `${named} ${time}`.trim();
}

function WarningIcon({ warning, className, color }: { warning: AlertItem; className?: string; color?: string }) {
  const Icon = warning.riskGroup === 'pest_disease' ? Sprout : warning.riskGroup === 'weather' ? CloudRain : AlertTriangle;
  return <Icon className={className} strokeWidth={1.75} color={color} />;
}

export const EarlyWarningsView: React.FC<EarlyWarningsViewProps> = ({
  alerts,
  onSelectAlert,
  farmerSector,
  unreadNotificationCount = 0,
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
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
      const u = new SpeechSynthesisUtterance(text);
      u.lang = 'en';
      window.speechSynthesis.speak(u);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header: one count, no duplicate */}
      <div>
        <h1 className="text-[24px] font-semibold text-[#17271D]">Alerts</h1>
        <p className="text-[13px] text-[#5B665E] mt-1">
          {activeWarnings.length} active.{' '}
          {unreadNotificationCount > 0
            ? `The bell shows ${unreadNotificationCount} unread notifications, not just active alerts.`
            : 'What may happen near you, and what to do.'}
        </p>
      </div>

      {/* One list, sorted by urgency */}
      <div className="space-y-4">
        <h2 className="text-[16px] font-semibold text-[#17271D] flex items-center gap-2">
          <ShieldAlert className="w-4 h-4 text-[#D9772F]" strokeWidth={1.5} />
          <span>Advice</span>
        </h2>

        {activeWarnings.length === 0 && (
          <div className="bg-[#FBFCF8] rounded-[16px] p-5 border border-[rgba(31,74,52,0.10)] text-[13px] text-[#5B665E]">
            No active alerts for you right now. We will tell you when something changes.
          </div>
        )}

        <div className="grid grid-cols-1 gap-4">
          {activeWarnings.map((warning) => {
            const severity = warning.severity as RiskLevel;
            const color = RISK_LEVEL_COLORS[severity] ?? '#D9A032';
            const title = warning.farmerTitle ?? warning.title;
            const action = warning.farmerAction ?? warning.recommendedActions[0] ?? 'Check your field.';
            const sentence = affectedSentence(warning, farmerSector);
            const reassure = warning.until ? `You have until ${warning.until}.` : null;

            return (
              <div
                key={warning.id}
                onClick={() => onSelectAlert(warning)}
                className="relative bg-[#FBFCF8] rounded-[16px] p-5 border border-[rgba(31,74,52,0.12)] border-l-[6px] shadow-[0_2px_12px_rgba(31,74,52,0.05)] flex flex-col justify-between hover:border-[rgba(31,74,52,0.25)] transition-all cursor-pointer group"
                style={{
                  borderLeftColor: color,
                  backgroundColor: `${color}14`,
                }}
              >
                {/* Top line: large urgency pill + large icon + short time */}
                <div className="flex items-start justify-between gap-3 mb-3">
                  <span
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-[12px] font-bold border"
                    style={{ backgroundColor: `${color}26`, color: '#17271D', borderColor: `${color}66` }}
                  >
                    <WarningIcon warning={warning} className="w-5 h-5" color={color} />
                    {farmerRiskWord(severity)}
                  </span>
                  <span className="text-[12px] text-[#5B665E] whitespace-nowrap">{shortAgo(warning.timestamp)}</span>
                </div>

                {/* What's wrong, then what to do, then when */}
                <h3 className="text-[17px] font-semibold text-[#17271D] leading-snug">
                  {title}
                </h3>
                <p className="text-[14px] font-medium text-[#1F4A34] leading-snug mt-1.5">
                  {action}
                </p>
                {reassure && (
                  <p className="text-[12px] text-[#5B665E] mt-1.5">{reassure}</p>
                )}
                <p className="text-[12px] text-[#5B665E] leading-snug mt-2">
                  {sentence}
                </p>

                {/* Two large buttons: Listen + Show me how. Whole card is tappable too. */}
                <div className="mt-4 flex flex-col sm:flex-row gap-2.5">
                  <button
                    type="button"
                    onClick={(e) => speak(e, `${title}. ${action}`)}
                    className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-[#E4ECDB] border border-[rgba(31,74,52,0.15)] text-[#1F4A34] text-[12.5px] font-semibold hover:bg-[#d8e3ce] transition-colors cursor-pointer"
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
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-full bg-[#1F4A34] text-white text-[12.5px] font-semibold hover:bg-[#2C6343] transition-all shadow-xs cursor-pointer active:scale-98"
                  >
                    <span>Show me how</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={1.5} />
                  </button>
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
            className="w-full flex items-center justify-between gap-3 px-4 py-2.5 rounded-full bg-[#F4F6EF] border border-[rgba(31,74,52,0.08)] text-[13px] font-medium text-[#5B665E] hover:text-[#17271D] cursor-pointer"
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
