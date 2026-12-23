import React, { useState, useEffect, useMemo } from 'react';
import { X, Send, MessageSquare, Smartphone, PhoneCall, Bell, Check, Info } from 'lucide-react';
import { AppRole, CoopMessage } from '../types';
import { NOW, computeChannelSplit } from '../data/musanzeData';
import { useDialog } from './a11y';

export interface BroadcastAudience {
  /** Sector name. */
  name: string;
  /** Registered farmers in that sector. */
  farmers: number;
}

interface MessageComposerModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSendMessage: (message: CoopMessage) => void;
  /** Sectors with their registered farmer counts; "All sectors" is added automatically. */
  audiences: BroadcastAudience[];
  prefillAudience?: string;
  prefillEn?: string;
  prefillRw?: string;
  /** Who is sending: the signed-in officer or administrator. */
  senderName: string;
  senderRole: AppRole;
  senderTitle: string;
}

/** One SMS holds 160 characters; longer text goes as more than one SMS. */
const SMS_LENGTH = 160;
type Channel = 'SMS' | 'Voice' | 'In-app';
const CHANNELS: { id: Channel; label: string; hint: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'SMS', label: 'SMS', hint: 'Text message', icon: Smartphone },
  { id: 'Voice', label: 'Voice call', hint: 'Read out by phone', icon: PhoneCall },
  { id: 'In-app', label: 'In the app', hint: 'Bell in IHINGA AI', icon: Bell },
];

/** Step title used in the composer: a number circle and a short question (W3C COGA: show the steps). */
const Step: React.FC<{ n: number; title: string; aside?: React.ReactNode; children: React.ReactNode; id?: string }> = ({
  n,
  title,
  aside,
  children,
  id,
}) => (
  <fieldset className="space-y-2.5 min-w-0">
    <legend className="w-full flex items-center justify-between gap-2 mb-2.5">
      <span id={id} className="flex items-center gap-2 text-[14px] font-semibold text-[#17271D]">
        <span className="w-6 h-6 rounded-full bg-[#E4ECDB] border border-[rgba(31,74,52,0.12)] text-[#1F4A34] text-[12px] flex items-center justify-center tabular-nums">
          {n}
        </span>
        {title}
      </span>
      {aside}
    </legend>
    {children}
  </fieldset>
);

const LengthNote: React.FC<{ text: string; id: string }> = ({ text, id }) => {
  const parts = Math.max(1, Math.ceil(text.length / SMS_LENGTH));
  return (
    <span id={id} className={`text-[12.5px] tabular-nums ${parts > 1 ? 'font-semibold text-[#17271D]' : 'text-[#5B665E]'}`}>
      {text.length} of {SMS_LENGTH} letters{parts > 1 ? ` · goes as ${parts} SMS` : ''}
    </span>
  );
};

export const MessageComposerModal: React.FC<MessageComposerModalProps> = ({
  isOpen,
  onClose,
  onSendMessage,
  audiences,
  prefillAudience = 'All sectors',
  prefillEn = '',
  prefillRw = '',
  senderName,
  senderRole,
  senderTitle,
}) => {
  const ALL_SECTORS = 'All sectors';
  const TOTAL_FARMERS = audiences.reduce((sum, a) => sum + a.farmers, 0);
  const AUDIENCE_LIST = [{ name: ALL_SECTORS, farmers: TOTAL_FARMERS }, ...audiences];

  const [selectedSectors, setSelectedSectors] = useState<string[]>([ALL_SECTORS]);
  const [messageEn, setMessageEn] = useState('');
  const [messageRw, setMessageRw] = useState('');
  const [selectedChannels, setSelectedChannels] = useState<Channel[]>(['SMS', 'Voice', 'In-app']);
  const [previewTab, setPreviewTab] = useState<'rw' | 'en'>('rw');
  const [channelHint, setChannelHint] = useState(false);
  const [confirmDiscard, setConfirmDiscard] = useState(false);

  // Sync prefills when opening or props change
  useEffect(() => {
    if (isOpen) {
      setSelectedSectors(
        !prefillAudience || prefillAudience === ALL_SECTORS || prefillAudience.toLowerCase().includes('all')
          ? [ALL_SECTORS]
          : [prefillAudience]
      );
      setMessageEn(prefillEn || '');
      setMessageRw(prefillRw || '');
      setSelectedChannels(['SMS', 'Voice', 'In-app']);
      setChannelHint(false);
      setConfirmDiscard(false);
    }
  }, [isOpen, prefillAudience, prefillEn, prefillRw]);

  const reachedCount = useMemo(() => {
    if (selectedSectors.includes(ALL_SECTORS)) return TOTAL_FARMERS;
    return audiences.filter((a) => selectedSectors.includes(a.name)).reduce((sum, a) => sum + a.farmers, 0);
  }, [selectedSectors, audiences, TOTAL_FARMERS]);

  const channelSplit = useMemo(() => computeChannelSplit(reachedCount), [reachedCount]);
  const channelCount: Record<Channel, number> = { SMS: channelSplit.sms, Voice: channelSplit.voice, 'In-app': channelSplit.inApp };

  // Typed something the officer would lose by closing (COGA: help users avoid mistakes)
  const hasChanges = messageEn.trim() !== (prefillEn || '').trim() || messageRw.trim() !== (prefillRw || '').trim();
  const requestClose = () => {
    if (hasChanges && !confirmDiscard) {
      setConfirmDiscard(true);
      return;
    }
    onClose();
  };
  // Escape on the "Close without sending?" question goes back to writing
  const panelRef = useDialog<HTMLDivElement>(isOpen, confirmDiscard ? () => setConfirmDiscard(false) : requestClose);

  if (!isOpen) return null;

  const handleToggleSector = (sector: string) => {
    if (sector === ALL_SECTORS) {
      setSelectedSectors([ALL_SECTORS]);
      return;
    }
    let next = selectedSectors.filter((s) => s !== ALL_SECTORS);
    if (next.includes(sector)) {
      next = next.filter((s) => s !== sector);
      if (next.length === 0) next = [ALL_SECTORS];
    } else {
      next.push(sector);
      if (next.length >= audiences.length) next = [ALL_SECTORS];
    }
    setSelectedSectors(next);
  };

  const handleToggleChannel = (channel: Channel) => {
    if (selectedChannels.includes(channel)) {
      if (selectedChannels.length === 1) {
        setChannelHint(true); // say why nothing happened instead of ignoring the click
        return;
      }
      setSelectedChannels(selectedChannels.filter((c) => c !== channel));
    } else {
      setSelectedChannels([...selectedChannels, channel]);
    }
    setChannelHint(false);
  };

  const en = messageEn.trim();
  const rw = messageRw.trim();
  const isSendDisabled = !en && !rw;
  const missingLanguage = !isSendDisabled && (!en || !rw) ? (!rw ? 'Kinyarwanda' : 'English') : null;

  const handleSend = () => {
    if (isSendDisabled) return;
    // A missing language gets the other text, so nobody receives an empty or made-up message
    const newMessage: CoopMessage = {
      id: `msg-broadcast-demo-${Date.now()}`,
      senderName,
      senderRole,
      senderCoop: senderTitle,
      sectors: selectedSectors,
      recipientCount: reachedCount,
      deliveredCount: reachedCount,
      channelSplit,
      channels: selectedChannels,
      sentAt: `${NOW.dateFormatted.slice(0, 5)} ${NOW.timeFormatted}`,
      messageEn: en || rw,
      messageRw: rw || en,
      isDemo: true,
    };
    onSendMessage(newMessage);
    onClose();
  };

  const previewText = previewTab === 'rw' ? rw || en : en || rw;
  const audienceLabel = selectedSectors.includes(ALL_SECTORS) ? 'all sectors' : selectedSectors.join(', ');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in">
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="composer-title"
        className="bg-[#FBFCF8] rounded-[24px] max-w-[620px] w-full border border-[rgba(31,74,52,0.15)] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header */}
        <div className="p-5 md:p-6 pb-4 border-b border-[rgba(31,74,52,0.10)] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-full bg-[#E4ECDB] border border-[rgba(31,74,52,0.12)] flex items-center justify-center text-[#1F4A34]">
              <MessageSquare className="w-4 h-4" strokeWidth={1.5} />
            </div>
            <div>
              <h2 id="composer-title" className="text-[17px] font-semibold text-[#17271D] leading-tight">
                Message farmers
              </h2>
              <p className="text-[12.5px] text-[#5B665E]">
                From {senderName} · {senderTitle}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={requestClose}
            aria-label="Close"
            className="w-8 h-8 rounded-full hover:bg-[#F4F6EF] flex items-center justify-center text-[#5B665E] hover:text-[#17271D] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form body: four numbered steps */}
        <div className="p-5 md:p-6 overflow-y-auto space-y-6 flex-1 text-[13px]">
          <Step
            n={1}
            title="Who gets it?"
            aside={
              <span className="text-[12.5px] font-semibold text-[#1F4A34] bg-[#E4ECDB] px-2.5 py-0.5 rounded-full tabular-nums" aria-live="polite">
                {reachedCount.toLocaleString('en-US')} farmers
              </span>
            }
          >
            <div className="flex flex-wrap gap-2">
              {AUDIENCE_LIST.map((a) => {
                const isSelected = selectedSectors.includes(a.name);
                return (
                  <button
                    key={a.name}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => handleToggleSector(a.name)}
                    className={`px-3 py-1.5 rounded-full text-[13px] font-medium border transition-all cursor-pointer flex items-center gap-1.5 ${
                      isSelected
                        ? 'bg-[#1F4A34] text-white border-[#1F4A34] shadow-xs'
                        : 'bg-white text-[#17271D] border-[rgba(31,74,52,0.18)] hover:bg-[#F4F6EF]'
                    }`}
                  >
                    {isSelected && <Check className="w-3.5 h-3.5" strokeWidth={2.5} />}
                    <span>{a.name}</span>
                    <span className={`text-[11.5px] tabular-nums ${isSelected ? 'text-white/85' : 'text-[#5B665E]'}`}>
                      {a.farmers.toLocaleString('en-US')}
                    </span>
                  </button>
                );
              })}
            </div>
            <p className="text-[12.5px] text-[#5B665E]">Tap sectors to add or remove them.</p>
          </Step>

          <Step n={2} title="What does it say?">
            <div className="space-y-3">
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="composer-rw" className="font-semibold text-[#17271D]">
                    In Kinyarwanda
                  </label>
                  <LengthNote text={messageRw} id="composer-rw-length" />
                </div>
                <textarea
                  id="composer-rw"
                  aria-describedby="composer-rw-length"
                  value={messageRw}
                  onChange={(e) => setMessageRw(e.target.value)}
                  placeholder="Andika ubutumwa"
                  rows={3}
                  className="w-full p-3 rounded-xl bg-white border border-[rgba(31,74,52,0.18)] focus:border-[#1F4A34] focus:ring-1 focus:ring-[#1F4A34] text-[13.5px] text-[#17271D] placeholder:text-[#5B665E] transition-colors resize-y"
                />
              </div>
              <div className="space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="composer-en" className="font-semibold text-[#17271D]">
                    In English
                  </label>
                  <LengthNote text={messageEn} id="composer-en-length" />
                </div>
                <textarea
                  id="composer-en"
                  aria-describedby="composer-en-length"
                  value={messageEn}
                  onChange={(e) => setMessageEn(e.target.value)}
                  placeholder="Write the message"
                  rows={3}
                  className="w-full p-3 rounded-xl bg-white border border-[rgba(31,74,52,0.18)] focus:border-[#1F4A34] focus:ring-1 focus:ring-[#1F4A34] text-[13.5px] text-[#17271D] placeholder:text-[#5B665E] transition-colors resize-y"
                />
              </div>
              <p className="text-[12.5px] text-[#5B665E]">Short sentences work best. One SMS holds {SMS_LENGTH} letters.</p>
            </div>
          </Step>

          <Step n={3} title="How is it sent?">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
              {CHANNELS.map((c) => {
                const on = selectedChannels.includes(c.id);
                const Icon = c.icon;
                return (
                  <button
                    key={c.id}
                    type="button"
                    role="checkbox"
                    aria-checked={on}
                    onClick={() => handleToggleChannel(c.id)}
                    className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                      on ? 'bg-[#E4ECDB]/60 border-[#1F4A34] text-[#17271D]' : 'bg-white border-[rgba(31,74,52,0.18)] text-[#5B665E]'
                    }`}
                  >
                    <span className="flex items-center justify-between w-full font-semibold text-[13px]">
                      <span className="flex items-center gap-1.5">
                        <Icon className="w-4 h-4 text-[#1F4A34]" />
                        {c.label}
                      </span>
                      <span
                        className={`w-4 h-4 rounded border flex items-center justify-center ${
                          on ? 'bg-[#1F4A34] border-[#1F4A34]' : 'bg-white border-[rgba(31,74,52,0.35)]'
                        }`}
                      >
                        {on && <Check className="w-3 h-3 text-white" strokeWidth={3} />}
                      </span>
                    </span>
                    <span className="block text-[12px] mt-1">{c.hint}</span>
                    <span className="block text-[12px] mt-0.5 tabular-nums">
                      {on ? `${channelCount[c.id].toLocaleString('en-US')} farmers use it` : 'Not used'}
                    </span>
                  </button>
                );
              })}
            </div>
            {channelHint && (
              <p role="status" className="text-[12.5px] text-[#17271D] flex items-center gap-1.5">
                <Info className="w-4 h-4 text-[#1F4A34]" />
                Keep at least one way to send.
              </p>
            )}
          </Step>

          <Step
            n={4}
            title="Check what farmers will see"
            aside={
              <div role="tablist" aria-label="Preview language" className="inline-flex gap-1 p-0.5 rounded-full bg-[#E4ECDB]/60 border border-[rgba(31,74,52,0.08)] text-[12px]">
                {(['rw', 'en'] as const).map((t) => (
                  <button
                    key={t}
                    type="button"
                    role="tab"
                    aria-selected={previewTab === t}
                    onClick={() => setPreviewTab(t)}
                    className={`px-3 py-0.5 rounded-full cursor-pointer ${
                      previewTab === t ? 'bg-[#FBFCF8] text-[#17271D] font-semibold shadow-xs' : 'text-[#5B665E] hover:text-[#17271D]'
                    }`}
                  >
                    {t === 'rw' ? 'Kinyarwanda' : 'English'}
                  </button>
                ))}
              </div>
            }
          >
            <div className="bg-[#F4F6EF] rounded-2xl p-3.5 border border-[rgba(31,74,52,0.12)] flex items-start gap-2.5">
              <div className="w-7 h-7 rounded-full bg-[#1F4A34] text-white flex items-center justify-center flex-shrink-0 text-[10px] font-semibold" aria-hidden="true">
                IA
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[12px] font-semibold text-[#1F4A34] flex items-center justify-between gap-2">
                  <span>IHINGA AI · Musanze</span>
                  <span className="text-[11.5px] text-[#5B665E] font-normal">Now</span>
                </div>
                <p className={`text-[13px] mt-1 leading-snug whitespace-pre-wrap ${previewText ? 'text-[#17271D]' : 'text-[#5B665E] italic'}`}>
                  {previewText || 'Your message will show here.'}
                </p>
              </div>
            </div>
            {missingLanguage && (
              <p className="text-[12.5px] text-[#17271D] flex items-start gap-1.5">
                <Info className="w-4 h-4 text-[#1F4A34] flex-shrink-0 mt-0.5" />
                No {missingLanguage} text. Farmers who read {missingLanguage} get the other text.
              </p>
            )}
          </Step>
        </div>

        {/* Footer: closing with typed text asks first */}
        <div className="p-4 md:p-5 border-t border-[rgba(31,74,52,0.10)] bg-[#F4F6EF]/50">
          {confirmDiscard ? (
            <div role="alert" className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-[13px] font-semibold text-[#17271D]">Close without sending? Your text will be lost.</span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  data-autofocus
                  onClick={() => setConfirmDiscard(false)}
                  className="px-4 py-2 rounded-full bg-[#1F4A34] text-white text-[13px] font-semibold hover:bg-[#2C6343] cursor-pointer"
                >
                  Keep writing
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 rounded-full border border-[rgba(31,74,52,0.25)] text-[#17271D] hover:bg-white text-[13px] font-medium cursor-pointer"
                >
                  Close and lose text
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="text-[12.5px] text-[#5B665E]">
                {isSendDisabled ? 'Write the message in step 2 to send it.' : `Goes to ${audienceLabel}. You can undo for a few seconds.`}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={requestClose}
                  className="px-4 py-2 rounded-full border border-[rgba(31,74,52,0.20)] text-[#5B665E] hover:text-[#17271D] hover:bg-white text-[13px] font-medium transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSend}
                  disabled={isSendDisabled}
                  className="px-5 py-2 rounded-full text-white text-[13px] font-semibold transition-all shadow-xs flex items-center gap-2 cursor-pointer active:scale-98 bg-[#1F4A34] hover:bg-[#2C6343] disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send to {reachedCount.toLocaleString('en-US')} farmers</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
