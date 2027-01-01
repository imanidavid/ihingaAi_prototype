import React, { useState } from 'react';
import {
  X,
  Download,
  Share2,
  Bookmark,
  Check,
  Clock,
  MapPin,
  Calendar,
  ThumbsUp,
  ThumbsDown,
  ShieldCheck,
  Camera,
  AlertCircle,
  MessageSquare,
  Smartphone,
  PhoneCall,
  Bell,
  CheckCircle2,
} from 'lucide-react';
import {
  AlertItem,
  CropAdvisory,
  ObservationItem,
  CoopMessage,
} from '../types';
import { AdvicePrint } from './AdvicePrint';
import { farmerRiskWord, reportTypeLabel } from '../data/musanzeData';

export type DrawerContent =
  | { type: 'alert'; data: AlertItem }
  | { type: 'advisory'; data: CropAdvisory }
  | { type: 'observation'; data: ObservationItem }
  | { type: 'coop_message'; data: CoopMessage }
  | null;

/** What the signed-in farmer did with warnings and advice, and how to change it. */
export interface FarmerActions {
  /** Warnings this farmer confirmed. */
  confirmedIds: string[];
  onConfirm: (warningId: string) => void;
  /** Advice id → was it helpful. */
  feedback: Record<string, boolean>;
  onFeedback: (adviceId: string, helpful: boolean) => void;
  /** Left out for farmers outside a cooperative. */
  share?: { cooperative: string; sharedIds: string[]; onShare: (adviceId: string) => void };
}

interface DetailDrawerProps {
  content: DrawerContent;
  onClose: () => void;
  savedItemIds?: string[];
  onToggleSave?: (id: string) => void;
  onRetrySendObservation?: (id: string) => void;
  /** Left out for other roles: they read, they do not confirm or answer. */
  farmer?: FarmerActions;
  onAddPhoto: (report: ObservationItem, photoUrl: string) => void;
  /** The signed-in farmer's sector, to name only their sector. */
  farmerSector?: string;
}

export const DetailDrawer: React.FC<DetailDrawerProps> = ({
  content,
  onClose,
  savedItemIds,
  onToggleSave,
  onRetrySendObservation,
  farmer,
  onAddPhoto,
  farmerSector,
}) => {
  const [internalSaved, setInternalSaved] = useState(false);
  const [printing, setPrinting] = useState(false);
  const [savedToast, setSavedToast] = useState(false);

  if (!content) return null;

  const isAlert = content.type === 'alert';
  const isAdvisory = content.type === 'advisory';
  const isObservation = content.type === 'observation';
  const isCoopMessage = content.type === 'coop_message';
  const alertData = isAlert ? (content.data as AlertItem) : null;
  const advisoryData = isAdvisory ? (content.data as CropAdvisory) : null;
  const observationData = isObservation ? (content.data as ObservationItem) : null;
  const messageData = isCoopMessage ? (content.data as CoopMessage) : null;

  const isItemSaved = advisoryData
    ? savedItemIds
      ? savedItemIds.includes(advisoryData.id)
      : internalSaved
    : false;

  const handleToggleSave = () => {
    if (advisoryData) {
      if (onToggleSave) {
        onToggleSave(advisoryData.id);
      } else {
        setInternalSaved(!internalSaved);
      }
      setSavedToast(true);
      setTimeout(() => setSavedToast(false), 2200);
    }
  };

  const isAcknowledged = !!alertData && !!farmer?.confirmedIds.includes(alertData.id);
  const feedback = advisoryData ? farmer?.feedback[advisoryData.id] : undefined;
  const isShared = !!advisoryData && !!farmer?.share?.sharedIds.includes(advisoryData.id);

  const getSeverityStyle = (severity: string) => {
    switch (severity) {
      case 'Critical':
        return { bg: 'bg-[#C93B3B]/15', text: 'text-[#C93B3B]', dot: 'bg-[#C93B3B]' };
      case 'High':
        return { bg: 'bg-[#D9772F]/15', text: 'text-[#D9772F]', dot: 'bg-[#D9772F]' };
      case 'Watch':
        return { bg: 'bg-[#D9A032]/20', text: 'text-[#9E6905]', dot: 'bg-[#D9A032]' };
      case 'Low':
      default:
        return { bg: 'bg-[#3E8E55]/15', text: 'text-[#3E8E55]', dot: 'bg-[#3E8E55]' };
    }
  };

  const renderObservationStatusChip = (status: ObservationItem['status']) => {
    switch (status) {
      case 'Verified':
        return (
          <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold bg-[#E4ECDB] text-[#1F4A34] border border-[rgba(31,74,52,0.12)]">
            <Check className="w-3.5 h-3.5 text-[#1F4A34]" strokeWidth={2} />
            <span>Verified</span>
          </span>
        );
      case 'Needs more info':
        return (
          <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium bg-white text-[#17271D] border border-[#17271D]/40">
            <AlertCircle className="w-3.5 h-3.5 text-[#17271D]" strokeWidth={1.5} />
            <span>Needs more info</span>
          </span>
        );
      case 'Not sent':
      case 'Waiting to send':
        return (
          <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium bg-[#F4F6EF] text-[#5B665E] border border-[rgba(31,74,52,0.12)]">
            <Clock className="w-3.5 h-3.5 text-[#5B665E]" strokeWidth={1.5} />
            <span>{status === 'Not sent' ? 'Not sent' : 'Waiting to send'}</span>
          </span>
        );
      case 'Rejected':
        return (
          <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium bg-white text-[#5B665E] border border-[rgba(31,74,52,0.22)]">
            <X className="w-3.5 h-3.5 text-[#5B665E]" strokeWidth={1.5} />
            <span>Rejected</span>
          </span>
        );
      case 'Under review':
      case 'Submitted':
      default:
        return (
          <span className="flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium bg-white text-[#17271D] border border-[rgba(31,74,52,0.22)]">
            <span>{status}</span>
          </span>
        );
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-hidden">
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="absolute inset-0 bg-black/35 backdrop-blur-xs transition-opacity animate-in fade-in"
      />

      {/* Slide-over panel */}
      <div className="fixed inset-y-0 right-0 max-w-full flex pl-10">
        <div className="w-screen max-w-md bg-[#FBFCF8] shadow-2xl flex flex-col border-l border-[rgba(31,74,52,0.12)]">
          {/* Header (sentence case) */}
          <div className="p-5 border-b border-[rgba(31,74,52,0.08)] bg-[#F4F6EF]/70 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-[13px] font-semibold text-[#1F4A34]">
                {isAlert
                  ? 'Early warning detail'
                  : isObservation
                  ? 'Observation report'
                  : isCoopMessage
                  ? 'Sector broadcast'
                  : 'Agronomic advisory'}
              </span>
            </div>
            <button
              onClick={onClose}
              className="w-8 h-8 rounded-full bg-[#FBFCF8] border border-[rgba(31,74,52,0.12)] flex items-center justify-center text-[#5B665E] hover:text-[#17271D] hover:bg-[#E4ECDB] transition-all cursor-pointer"
            >
              <X className="w-4 h-4" strokeWidth={1.5} />
            </button>
          </div>

          {/* Scrollable Body */}
          <div className="flex-1 overflow-y-auto p-6 space-y-6">
            {/* VARIANT 1: ALERT DRAWER */}
            {isAlert && alertData && (
              <>
                {/* Severity indicator */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span
                      className={`w-3 h-3 rounded-full ${
                        getSeverityStyle(alertData.severity).dot
                      }`}
                    />
                    <span
                      className={`px-3 py-1 rounded-full text-[12px] font-semibold ${
                        getSeverityStyle(alertData.severity).bg
                      } ${getSeverityStyle(alertData.severity).text}`}
                    >
                      {farmerRiskWord(alertData.severity)}
                    </span>
                  </div>
                  <span className="text-[16px] text-[#5B665E]">
                    {alertData.timestamp}
                  </span>
                </div>

                {/* Title + exact action */}
                <div>
                  <h2 className="text-[20px] font-semibold text-[#17271D] leading-snug">
                    {alertData.farmerTitle ?? alertData.title}
                  </h2>
                  {alertData.farmerAction && (
                    <p className="text-[14px] font-medium text-[#1F4A34] mt-1.5 leading-snug">
                      {alertData.farmerAction}
                    </p>
                  )}
                  {alertData.until && (
                    <p className="text-[16px] text-[#5B665E] mt-1.5">You have until {alertData.until}.</p>
                  )}
                </div>

                {/* One sentence replacing Affected area / Timeframe */}
                <p className="text-[13px] text-[#5B665E] leading-snug">
                  {farmerSector && alertData.sectors.includes(farmerSector)
                    ? `Affects your sector, ${farmerSector}.`
                    : `Affects ${alertData.sectors[0] ?? alertData.affectedArea}.`}{' '}
                  {alertData.timeframe.replace(/^Heavy rain on /i, 'Rain on ')}
                </p>

                {/* Recommended Actions List */}
                <div>
                  <h4 className="text-[16px] font-semibold text-[#17271D] mb-3">
                    Recommended actions
                  </h4>
                  <ul className="space-y-2.5">
                    {alertData.recommendedActions.map((action, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2.5 text-[13px] text-[#17271D] bg-[#FBFCF8] p-3 rounded-xl border border-[rgba(31,74,52,0.10)]"
                      >
                        <ShieldCheck className="w-4 h-4 text-[#3E8E55] mt-0.5 flex-shrink-0" strokeWidth={1.5} />
                        <span>{action}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </>
            )}

            {/* VARIANT 2: ADVISORY DRAWER */}
            {!isAlert && advisoryData && (
              <>
                {/* Photo Header */}
                <div className="relative w-full h-[180px] rounded-[16px] overflow-hidden bg-[#E4ECDB]/40">
                  <img
                    src={advisoryData.image}
                    alt={advisoryData.crop}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent pointer-events-none" />
                  <div className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-[#FBFCF8] text-[11px] font-semibold text-[#17271D] shadow-xs">
                    {advisoryData.badgeLabel}
                  </div>
                </div>

                {/* What may happen, then the exact action */}
                <div>
                  <h2 className="text-[20px] font-semibold text-[#17271D] leading-snug">
                    {advisoryData.farmerTitle ?? advisoryData.oneLineAdvice}
                  </h2>
                  <p className="text-[16px] font-medium text-[#1F4A34] mt-1 leading-snug">
                    {advisoryData.farmerAction ?? advisoryData.title}
                  </p>
                  {advisoryData.until && (
                    <p className="text-[16px] text-[#5B665E] mt-1.5">You have until {advisoryData.until}.</p>
                  )}
                </div>

                {/* Dropped from the simple row: category, crop, officer */}
                <div className="text-[16px] text-[#5B665E] space-y-1">
                  <span className="block">Category: {advisoryData.category} · {advisoryData.crop}</span>
                  {advisoryData.authorName && <span className="block">Advice from {advisoryData.authorName}, your officer</span>}
                </div>

                {/* Why this advice */}
                <div className="space-y-1.5">
                  <h4 className="text-[16px] font-semibold text-[#17271D]">
                    Why this advice
                  </h4>
                  <p className="text-[16px] text-[#5B665E] leading-relaxed">
                    {advisoryData.whyAdvice}
                  </p>
                </div>

                {/* Context details */}
                <div className="bg-[#F4F6EF] rounded-xl p-3.5 space-y-2 border border-[rgba(31,74,52,0.06)] text-[12px]">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-[#1F4A34]" strokeWidth={1.5} />
                    <span className="text-[#5B665E]">Location:</span>
                    <span className="font-medium text-[#17271D]">{advisoryData.location}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="w-3.5 h-3.5 text-[#1F4A34]" strokeWidth={1.5} />
                    <span className="text-[#5B665E]">When:</span>
                    <span className="font-medium text-[#17271D]">{advisoryData.timing}</span>
                  </div>
                </div>

                {/* What to do */}
                <div>
                  <h4 className="text-[16px] font-semibold text-[#17271D] mb-2.5">
                    What to do
                  </h4>
                  <ul className="space-y-2">
                    {advisoryData.mitigationSteps.map((step, i) => (
                      <li
                        key={i}
                        className="flex items-start gap-2.5 text-[12px] text-[#17271D] bg-[#FBFCF8] p-2.5 rounded-lg border border-[rgba(31,74,52,0.08)]"
                      >
                        <span className="w-4 h-4 rounded-full bg-[#E4ECDB] text-[#1F4A34] text-[10px] font-bold flex items-center justify-center flex-shrink-0 mt-0.5">
                          {i + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Was this helpful? Yes / No row */}
                {farmer && <div className="pt-2 border-t border-[rgba(31,74,52,0.08)] flex items-center justify-between">
                  <span className="text-[12px] font-medium text-[#5B665E]">
                    Was this helpful?
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      aria-pressed={feedback === true}
                      onClick={() => farmer.onFeedback(advisoryData.id, true)}
                      className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium transition-all ${
                        feedback === true
                          ? 'bg-[#3E8E55] text-white'
                          : 'bg-[#F4F6EF] text-[#5B665E] hover:text-[#17271D]'
                      }`}
                    >
                      <ThumbsUp className="w-3 h-3" strokeWidth={1.5} />
                      <span>Yes</span>
                    </button>
                    <button
                      aria-pressed={feedback === false}
                      onClick={() => farmer.onFeedback(advisoryData.id, false)}
                      className={`flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-medium transition-all ${
                        feedback === false
                          ? 'bg-[#1F4A34] text-white'
                          : 'bg-[#F4F6EF] text-[#5B665E] hover:text-[#17271D]'
                      }`}
                    >
                      <ThumbsDown className="w-3 h-3" strokeWidth={1.5} />
                      <span>No</span>
                    </button>
                  </div>
                </div>}
              </>
            )}

            {/* VARIANT 3: OBSERVATION DRAWER */}
            {isObservation && observationData && (
              <>
                {/* Photo if any */}
                {observationData.photoUrl && (
                  <div className="relative rounded-2xl overflow-hidden border border-[rgba(31,74,52,0.12)]">
                    <img
                      src={observationData.photoUrl}
                      alt={observationData.title}
                      onError={(e) => {
                        e.currentTarget.parentElement?.classList.add('hidden');
                      }}
                      className="w-full h-48 object-cover"
                    />
                  </div>
                )}

                {/* Type & Status Chips */}
                <div className="flex items-center justify-between gap-2">
                  <span className="px-3 py-1 rounded-full text-[12px] font-semibold bg-[#F4F6EF] text-[#17271D] border border-[rgba(31,74,52,0.12)]">
                    {reportTypeLabel(observationData)}
                  </span>
                  {renderObservationStatusChip(observationData.status)}
                </div>

                {/* Title */}
                <div>
                  <h3 className="text-[18px] font-semibold text-[#17271D]">
                    {observationData.title}
                  </h3>
                  {observationData.statusCaption && (
                    <p className="text-[16px] text-[#5B665E] mt-1">
                      {observationData.statusCaption}
                    </p>
                  )}
                </div>

                {/* Context Details */}
                <div className="bg-[#F4F6EF] rounded-xl p-3.5 space-y-2 border border-[rgba(31,74,52,0.06)] text-[12px]">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-3.5 h-3.5 text-[#1F4A34]" strokeWidth={1.5} />
                    <span className="text-[#5B665E]">Location:</span>
                    <span className="font-medium text-[#17271D]">{observationData.location}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Calendar className="w-3.5 h-3.5 text-[#1F4A34]" strokeWidth={1.5} />
                    <span className="text-[#5B665E]">Observed:</span>
                    <span className="font-medium text-[#17271D]">{observationData.date}</span>
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-1.5">
                  <h4 className="text-[16px] font-semibold text-[#17271D]">
                    Field description
                  </h4>
                  <p className="text-[16px] text-[#5B665E] leading-relaxed bg-[#FBFCF8] p-3.5 rounded-xl border border-[rgba(31,74,52,0.08)]">
                    {observationData.description}
                  </p>
                </div>

                {/* Vertical status timeline: Saved on your phone -> Sent -> Received by officer -> Verified */}
                <div>
                  <h4 className="text-[16px] font-semibold text-[#17271D] mb-3">
                    Observation timeline
                  </h4>
                  <div className="space-y-4 relative pl-6 before:content-[''] before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-[1.5px] before:bg-[rgba(31,74,52,0.15)]">
                    {(observationData.timeline || []).map((step, idx) => {
                      const isCompleted = step.status === 'completed';
                      const isCurrent = step.status === 'current';
                      const isSentStep = step.step === 'Sent';
                      return (
                        <div key={idx} className="relative flex items-start gap-3">
                          <div
                            className={`w-5 h-5 rounded-full flex items-center justify-center -ml-6 border ${
                              isCompleted
                                ? 'bg-[#1F4A34] text-white border-[#1F4A34]'
                                : isCurrent
                                ? 'bg-[#E4ECDB] text-[#1F4A34] border-[#1F4A34]'
                                : 'bg-white text-[#5B665E] border-[rgba(31,74,52,0.20)]'
                            }`}
                          >
                            {isCompleted ? (
                              <Check className="w-3 h-3 text-white" strokeWidth={2.5} />
                            ) : (
                              <span className="w-1.5 h-1.5 rounded-full bg-[#1F4A34]" />
                            )}
                          </div>
                          <div>
                            <div className="text-[13px] font-medium text-[#17271D] flex items-center gap-2">
                              <span>{step.step}</span>
                              {isSentStep && observationData.status === 'Not sent' && onRetrySendObservation && (
                                <button
                                  type="button"
                                  onClick={() => onRetrySendObservation(observationData.id)}
                                  className="text-[11px] font-semibold text-[#1F4A34] underline hover:text-[#2C6343] cursor-pointer"
                                >
                                  Retry now
                                </button>
                              )}
                            </div>
                            {step.time && (
                              <div className="text-[11.5px] text-[#5B665E]">{step.time}</div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Officer feedback message box when present */}
                {observationData.officerFeedback && (
                  <div className="bg-[#E4ECDB]/45 rounded-xl p-4 border border-[rgba(31,74,52,0.16)] space-y-2">
                    <div className="flex items-center gap-2 text-[#1F4A34] font-semibold text-[13px]">
                      <ShieldCheck className="w-4 h-4 text-[#1F4A34]" strokeWidth={1.5} />
                      <span>Officer feedback</span>
                    </div>
                    <p className="text-[13px] text-[#17271D] leading-snug">
                      "{observationData.officerFeedback.message}"
                    </p>
                    {observationData.officerFeedback.officer && (
                      <div className="text-[11.5px] text-[#5B665E]">
                        — {observationData.officerFeedback.officer}
                      </div>
                    )}
                    {farmer && observationData.officerFeedback.hasAddPhotoButton && (
                      <label
                        className="mt-2 w-fit focus-within:ring-2 focus-within:ring-[#1F4A34] focus-within:ring-offset-2 px-4 py-2 rounded-full bg-[#1F4A34] text-white text-[12px] font-medium hover:bg-[#2C6343] transition-all flex items-center gap-1.5 shadow-xs cursor-pointer"
                      >
                        <Camera className="w-3.5 h-3.5" strokeWidth={1.5} />
                        <span>Add photo</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="sr-only"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) onAddPhoto(observationData, URL.createObjectURL(file));
                          }}
                        />
                      </label>
                    )}
                  </div>
                )}
              </>
            )}

            {/* VARIANT 5: COOPERATIVE MESSAGE DETAIL */}
            {isCoopMessage && messageData && (
              <div className="space-y-6">
                <div className="space-y-1">
                  <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E4ECDB] text-[#1F4A34] text-[11px] font-semibold">
                    <MessageSquare className="w-3.5 h-3.5" />
                    <span>Broadcast message</span>
                  </div>
                  <h2 className="text-[20px] font-bold text-[#17271D] tracking-tight">
                    {messageData.senderCoop}
                  </h2>
                  <p className="text-[16px] text-[#5B665E]">
                    Sent by {messageData.senderName} · {messageData.sentAt}
                  </p>
                </div>

                {/* Delivery stats card */}
                <div className="p-4 rounded-xl bg-[#F4F6EF] border border-[rgba(31,74,52,0.08)] space-y-2 text-[12px]">
                  <div className="flex justify-between">
                    <span className="text-[#5B665E]">Target sectors:</span>
                    <span className="font-semibold text-[#17271D]">{messageData.sectors.join(', ')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-[#5B665E]">Delivered count:</span>
                    <span className="font-semibold text-[#1F4A34]">
                      {messageData.deliveredCount || messageData.recipientCount} farmers
                    </span>
                  </div>
                  <div className="pt-2 border-t border-[rgba(31,74,52,0.06)] flex items-center justify-between text-[11px]">
                    <span className="flex items-center gap-1">
                      <Smartphone className="w-3.5 h-3.5 text-[#1F4A34]" />
                      <span>SMS {messageData.channelSplit?.sms ?? Math.round((messageData.recipientCount || 82) * 0.82)}</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <PhoneCall className="w-3.5 h-3.5 text-[#1F4A34]" />
                      <span>Voice {messageData.channelSplit?.voice ?? Math.round((messageData.recipientCount || 82) * 0.07)}</span>
                    </span>
                    <span className="flex items-center gap-1">
                      <Bell className="w-3.5 h-3.5 text-[#1F4A34]" />
                      <span>In-app {messageData.channelSplit?.inApp ?? Math.round((messageData.recipientCount || 82) * 0.11)}</span>
                    </span>
                  </div>
                </div>

                {/* Message in Kinyarwanda */}
                <div className="space-y-1.5">
                  <label className="text-[12px] font-semibold text-[#17271D]">
                    Message (Kinyarwanda)
                  </label>
                  <div className="p-3.5 rounded-xl bg-white border border-[rgba(31,74,52,0.12)] text-[12.5px] leading-relaxed text-[#17271D] whitespace-pre-wrap" lang="rw">
                    {messageData.messageRw}
                  </div>
                </div>

                {/* Message in English */}
                <div className="space-y-1.5">
                  <label className="text-[12px] font-semibold text-[#17271D]">
                    Message (English)
                  </label>
                  <div className="p-3.5 rounded-xl bg-white border border-[rgba(31,74,52,0.12)] text-[12.5px] leading-relaxed text-[#17271D] whitespace-pre-wrap" lang="en">
                    {messageData.messageEn}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Drawer Sticky Footer Action Buttons */}
          <div className="p-4 border-t border-[rgba(31,74,52,0.08)] bg-[#F4F6EF]/70 flex flex-wrap items-center gap-2.5">
            {/* What the farmer just did, where it is always in sight */}
            {feedback !== undefined && <p className="w-full text-[14px] text-[#1F4A34]">Thank you. Your officer will see this.</p>}
            {isShared && <p className="w-full text-[14px] text-[#1F4A34]">Shared with {farmer?.share?.cooperative}</p>}
            {isCoopMessage ? (
              <button
                type="button"
                onClick={onClose}
                className="w-full py-2.5 px-4 rounded-full bg-[#1F4A34] text-white text-[13px] font-medium hover:bg-[#2C6343] transition-colors flex items-center justify-center gap-2 shadow-xs cursor-pointer"
              >
                <span>Close</span>
              </button>
            ) : isAlert && farmer && alertData?.status === 'Active' ? (
              <button
                onClick={() => {
                  farmer.onConfirm(alertData.id);
                  setTimeout(() => onClose(), 800);
                }}
                disabled={isAcknowledged}
                className="w-full py-2.5 px-4 rounded-full bg-[#1F4A34] text-white text-[13px] font-medium hover:bg-[#2C6343] transition-colors flex items-center justify-center gap-2 shadow-xs cursor-pointer"
              >
                {isAcknowledged ? (
                  <>
                    <Check className="w-4 h-4 text-[#E4ECDB]" strokeWidth={2} />
                    <span>Warning acknowledged</span>
                  </>
                ) : (
                  <span>Acknowledge warning</span>
                )}
              </button>
            ) : isObservation || isAlert ? (
              <button
                onClick={onClose}
                className="w-full py-2.5 px-4 rounded-full bg-[#1F4A34] text-white text-[13px] font-medium hover:bg-[#2C6343] transition-colors flex items-center justify-center gap-2 shadow-xs cursor-pointer"
              >
                <span>Close</span>
              </button>
            ) : (
              <>
                {farmer && <button
                  onClick={handleToggleSave}
                  className={`flex-1 whitespace-nowrap py-2.5 px-4 rounded-full text-[13px] font-medium transition-all flex items-center justify-center gap-2 shadow-xs cursor-pointer ${
                    isItemSaved
                      ? 'bg-[#3E8E55] text-white'
                      : 'bg-[#1F4A34] text-white hover:bg-[#2C6343]'
                  }`}
                >
                  <Bookmark className="w-4 h-4" strokeWidth={1.5} />
                  <span>{isItemSaved ? 'Advisory saved' : 'Save advisory'}</span>
                </button>}
                <button
                  onClick={() => setPrinting(true)}
                  className="py-2.5 px-4 rounded-full bg-[#FBFCF8] text-[#1F4A34] border border-[rgba(31,74,52,0.20)] text-[12px] font-medium hover:bg-[#E4ECDB] transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Download className="w-4 h-4" strokeWidth={1.5} />
                  <span>Download</span>
                </button>
                {farmer?.share && advisoryData && !isShared && <button
                  onClick={() => farmer.share?.onShare(advisoryData.id)}
                  title="Share with cooperative"
                  className="py-2.5 px-4 rounded-full bg-[#FBFCF8] text-[#1F4A34] border border-[rgba(31,74,52,0.20)] text-[12px] font-medium hover:bg-[#E4ECDB] transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <Share2 className="w-4 h-4" strokeWidth={1.5} />
                  <span>Share</span>
                </button>}
              </>
            )}
          </div>
        </div>
      </div>
      {printing && advisoryData && <AdvicePrint advice={advisoryData} onClose={() => setPrinting(false)} />}
    </div>
  );
};
