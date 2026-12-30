import React, { useState, useEffect, useMemo } from 'react';
import {
  X,
  Send,
  MessageSquare,
  Smartphone,
  PhoneCall,
  Bell,
  Check,
  Users,
  Info,
} from 'lucide-react';
import { AppRole, CoopMessage } from '../types';
import { NOW, computeChannelSplit } from '../data/musanzeData';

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
  const [selectedChannels, setSelectedChannels] = useState<('SMS' | 'Voice' | 'In-app')[]>([
    'SMS',
    'Voice',
    'In-app',
  ]);
  const [previewTab, setPreviewTab] = useState<'rw' | 'en'>('rw');

  // Sync prefills when opening or props change
  useEffect(() => {
    if (isOpen) {
      if (prefillAudience) {
        setSelectedSectors(
          prefillAudience === ALL_SECTORS || prefillAudience.toLowerCase().includes('all')
            ? [ALL_SECTORS]
            : [prefillAudience]
        );
      } else {
        setSelectedSectors([ALL_SECTORS]);
      }
      setMessageEn(prefillEn || '');
      setMessageRw(prefillRw || '');
      setSelectedChannels(['SMS', 'Voice', 'In-app']);
    }
  }, [isOpen, prefillAudience, prefillEn, prefillRw]);

  // Compute total reached farmers
  const reachedCount = useMemo(() => {
    if (selectedSectors.includes(ALL_SECTORS)) return TOTAL_FARMERS;
    return audiences
      .filter((a) => selectedSectors.includes(a.name))
      .reduce((sum, a) => sum + a.farmers, 0);
  }, [selectedSectors, audiences, TOTAL_FARMERS]);

  const sharePct = (n: number) => (reachedCount > 0 ? Math.round((n / reachedCount) * 100) : 0);

  // Compute live channel delivery split
  // Each farmer's usual channel; a channel that is switched off reaches nobody
  const fullSplit = useMemo(() => computeChannelSplit(reachedCount), [reachedCount]);
  const channelSplit = {
    sms: selectedChannels.includes('SMS') ? fullSplit.sms : 0,
    voice: selectedChannels.includes('Voice') ? fullSplit.voice : 0,
    inApp: selectedChannels.includes('In-app') ? fullSplit.inApp : 0,
  };
  const deliverCount = channelSplit.sms + channelSplit.voice + channelSplit.inApp;

  if (!isOpen) return null;

  const handleToggleSector = (sector: string) => {
    if (sector === ALL_SECTORS) {
      setSelectedSectors([ALL_SECTORS]);
      return;
    }

    let next = selectedSectors.filter((s) => s !== ALL_SECTORS);
    if (next.includes(sector)) {
      next = next.filter((s) => s !== sector);
      if (next.length === 0) {
        next = [ALL_SECTORS];
      }
    } else {
      next.push(sector);
      // If every individual sector is selected, collapse into All sectors
      if (next.length >= audiences.length) {
        next = [ALL_SECTORS];
      }
    }
    setSelectedSectors(next);
  };

  const handleToggleChannel = (channel: 'SMS' | 'Voice' | 'In-app') => {
    if (selectedChannels.includes(channel)) {
      if (selectedChannels.length === 1) return; // Keep at least one
      setSelectedChannels(selectedChannels.filter((c) => c !== channel));
    } else {
      setSelectedChannels([...selectedChannels, channel]);
    }
  };

  const handleSend = () => {
    // One language written: the same words go out in both
    const finalEn = messageEn.trim() || messageRw.trim();
    const finalRw = messageRw.trim() || messageEn.trim();

    const newMessage: CoopMessage = {
      id: `msg-broadcast-demo-${Date.now()}`,
      senderName,
      senderRole,
      senderCoop: senderTitle,
      sectors: selectedSectors,
      recipientCount: reachedCount,
      deliveredCount: deliverCount,
      channelSplit,
      channels: selectedChannels,
      sentAt: `${NOW.dateFormatted.slice(0, 5)} ${NOW.timeFormatted}`,
      messageEn: finalEn,
      messageRw: finalRw,
      isDemo: true,
    };

    onSendMessage(newMessage);
    onClose();
  };

  const isSendDisabled = !messageEn.trim() && !messageRw.trim();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-xs animate-in fade-in">
      <div className="bg-[#FBFCF8] rounded-[24px] max-w-[620px] w-full border border-[rgba(31,74,52,0.15)] shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-5 md:p-6 pb-4 border-b border-[rgba(31,74,52,0.10)] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-full bg-[#E4ECDB] flex items-center justify-center text-[#1F4A34]">
              <MessageSquare className="w-4 h-4 text-[#1F4A34]" strokeWidth={2} />
            </div>
            <div>
              <h2 className="text-[19px] font-semibold text-[#17271D] leading-tight">
                Send a message to farmers
              </h2>
              <p className="text-[13px] text-[#5B665E]">
                News, meeting notices and reminders.{senderRole === 'officer' ? ' For a danger, issue a warning instead.' : ''}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full hover:bg-[#F4F6EF] flex items-center justify-center text-[#5B665E] hover:text-[#17271D] transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <div className="p-5 md:p-6 overflow-y-auto space-y-5 flex-1 text-[13px]">
          {/* 1. To: sector chips */}
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <label className="font-semibold text-[#17271D] flex items-center gap-2 text-[14px]">
                <span className="w-6 h-6 rounded-full bg-[#1F4A34] text-white text-[12px] flex items-center justify-center">1</span>
                <Users className="w-4 h-4 text-[#1F4A34]" />
                <span>Who gets it</span>
              </label>
              <span className="text-[11.5px] font-semibold text-[#1F4A34] bg-[#E4ECDB]/70 px-2.5 py-0.5 rounded-full">
                Will reach {reachedCount.toLocaleString('en-US')} farmers
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {AUDIENCE_LIST.map((a) => {
                const isSelected = selectedSectors.includes(a.name);
                return (
                  <button
                    key={a.name}
                    type="button"
                    onClick={() => handleToggleSector(a.name)}
                    className={`px-3 py-1.5 rounded-full text-[12px] font-medium border transition-all cursor-pointer flex items-center gap-1.5 ${
                      isSelected
                        ? 'bg-[#1F4A34] text-white border-[#1F4A34] shadow-xs'
                        : 'bg-white text-[#5B665E] border-[rgba(31,74,52,0.15)] hover:bg-[#F4F6EF]'
                    }`}
                  >
                    <span>{a.name}</span>
                    <span
                      className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                        isSelected ? 'bg-white/20 text-white' : 'bg-[#F4F6EF] text-[#5B665E]'
                      }`}
                    >
                      {a.farmers.toLocaleString('en-US')}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Message: English & Kinyarwanda fields */}
          <div className="space-y-4">
            <div className="font-semibold text-[#17271D] flex items-center gap-2 text-[14px]">
              <span className="w-6 h-6 rounded-full bg-[#1F4A34] text-white text-[12px] flex items-center justify-center">2</span>
              <span>What they read</span>
              <span className="font-normal text-[12.5px] text-[#5B665E]">· write one language or both; 160 characters each</span>
            </div>
            {/* English Field */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11.5px]">
                <label className="font-semibold text-[#17271D]">Message (English)</label>
                <span
                  className={`tabular-nums ${
                    messageEn.length > 160 ? 'text-[#17271D] font-bold underline' : 'text-[#5B665E]'
                  }`}
                >
                  {messageEn.length}/160 characters
                </span>
              </div>
              <textarea
                value={messageEn}
                onChange={(e) => setMessageEn(e.target.value)}
                placeholder="Write the English message to farmers..."
                rows={3}
                className="w-full p-3 rounded-xl bg-white border border-[rgba(31,74,52,0.18)] focus:border-[#1F4A34] focus:ring-1 focus:ring-[#1F4A34] text-[12.5px] text-[#17271D] placeholder:text-[#5B665E]/60 transition-colors resize-none"
              />
            </div>

            {/* Kinyarwanda Field */}
            <div className="space-y-1">
              <div className="flex items-center justify-between text-[11.5px]">
                <label className="font-semibold text-[#17271D]">
                  Message (Kinyarwanda)
                </label>
                <span
                  className={`tabular-nums ${
                    messageRw.length > 160 ? 'text-[#17271D] font-bold underline' : 'text-[#5B665E]'
                  }`}
                >
                  {messageRw.length}/160 characters
                </span>
              </div>
              <textarea
                value={messageRw}
                onChange={(e) => setMessageRw(e.target.value)}
                placeholder="Write the Kinyarwanda message"
                rows={3}
                className="w-full p-3 rounded-xl bg-white border border-[rgba(31,74,52,0.18)] focus:border-[#1F4A34] focus:ring-1 focus:ring-[#1F4A34] text-[12.5px] text-[#17271D] placeholder:text-[#5B665E]/60 transition-colors resize-none"
              />
            </div>
          </div>

          {/* 3. Channels & Delivery Split */}
          <div className="space-y-2 pt-1 border-t border-[rgba(31,74,52,0.08)]">
            <label className="font-semibold text-[#17271D] flex items-center gap-2 text-[14px]">
              <span className="w-6 h-6 rounded-full bg-[#1F4A34] text-white text-[12px] flex items-center justify-center">3</span>
              <span>How it is sent</span>
              <span className="font-normal text-[12.5px] text-[#5B665E]">· each farmer gets it on the channel they use</span>
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              {/* SMS */}
              <button
                type="button"
                onClick={() => handleToggleChannel('SMS')}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  selectedChannels.includes('SMS')
                    ? 'bg-[#1F4A34]/8 border-[#1F4A34] text-[#1F4A34]'
                    : 'bg-white border-[rgba(31,74,52,0.12)] text-[#5B665E] opacity-70'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-1.5 font-semibold text-[12px]">
                    <Smartphone className="w-3.5 h-3.5" />
                    <span>SMS</span>
                  </div>
                  {selectedChannels.includes('SMS') && (
                    <Check className="w-3.5 h-3.5 text-[#1F4A34]" strokeWidth={2.5} />
                  )}
                </div>
                <div className="text-[11px] font-medium mt-1 tabular-nums">
                  {channelSplit.sms.toLocaleString('en-US')} farmers ({sharePct(channelSplit.sms)}%)
                </div>
              </button>

              {/* Voice */}
              <button
                type="button"
                onClick={() => handleToggleChannel('Voice')}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  selectedChannels.includes('Voice')
                    ? 'bg-[#1F4A34]/8 border-[#1F4A34] text-[#1F4A34]'
                    : 'bg-white border-[rgba(31,74,52,0.12)] text-[#5B665E] opacity-70'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-1.5 font-semibold text-[12px]">
                    <PhoneCall className="w-3.5 h-3.5" />
                    <span>Voice</span>
                  </div>
                  {selectedChannels.includes('Voice') && (
                    <Check className="w-3.5 h-3.5 text-[#1F4A34]" strokeWidth={2.5} />
                  )}
                </div>
                <div className="text-[11px] font-medium mt-1 tabular-nums">
                  {channelSplit.voice.toLocaleString('en-US')} farmers ({sharePct(channelSplit.voice)}%)
                </div>
              </button>

              {/* In-app */}
              <button
                type="button"
                onClick={() => handleToggleChannel('In-app')}
                className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between ${
                  selectedChannels.includes('In-app')
                    ? 'bg-[#1F4A34]/8 border-[#1F4A34] text-[#1F4A34]'
                    : 'bg-white border-[rgba(31,74,52,0.12)] text-[#5B665E] opacity-70'
                }`}
              >
                <div className="flex items-center justify-between w-full">
                  <div className="flex items-center gap-1.5 font-semibold text-[12px]">
                    <Bell className="w-3.5 h-3.5" />
                    <span>In-app</span>
                  </div>
                  {selectedChannels.includes('In-app') && (
                    <Check className="w-3.5 h-3.5 text-[#1F4A34]" strokeWidth={2.5} />
                  )}
                </div>
                <div className="text-[11px] font-medium mt-1 tabular-nums">
                  {channelSplit.inApp.toLocaleString('en-US')} farmers ({sharePct(channelSplit.inApp)}%)
                </div>
              </button>
            </div>
          </div>

          {/* 4. SMS Preview Bubble */}
          <div className="space-y-1.5 pt-1 border-t border-[rgba(31,74,52,0.08)]">
            <div className="flex items-center justify-between">
              <label className="font-semibold text-[#17271D]">What farmers will get</label>
              <div className="flex items-center gap-1 text-[11px]">
                <button
                  type="button"
                  onClick={() => setPreviewTab('rw')}
                  className={`px-2 py-0.5 rounded cursor-pointer ${
                    previewTab === 'rw'
                      ? 'bg-[#1F4A34] text-white font-semibold'
                      : 'text-[#5B665E] hover:text-[#17271D]'
                  }`}
                >
                  Kinyarwanda
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTab('en')}
                  className={`px-2 py-0.5 rounded cursor-pointer ${
                    previewTab === 'en'
                      ? 'bg-[#1F4A34] text-white font-semibold'
                      : 'text-[#5B665E] hover:text-[#17271D]'
                  }`}
                >
                  English
                </button>
              </div>
            </div>

            <div className="bg-[#EAEFE6] rounded-2xl p-3.5 border border-[rgba(31,74,52,0.12)] flex items-start gap-2.5">
              <div className="w-7 h-7 rounded-full bg-[#1F4A34] text-white flex items-center justify-center flex-shrink-0 text-[10px] font-bold">
                IA
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-[11px] font-semibold text-[#1F4A34] flex items-center justify-between gap-2">
                  <span>IHINGA AI · Musanze</span>
                  <span className="text-[10px] text-[#5B665E] font-normal">Now</span>
                </div>
                <p lang={previewTab} className="text-[12px] text-[#17271D] mt-1 leading-snug whitespace-pre-wrap">
                  {(previewTab === 'rw' ? messageRw.trim() || messageEn.trim() : messageEn.trim() || messageRw.trim()) || (
                    <span className="text-[#5B665E]">Your message appears here as you write it.</span>
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Actions */}
        <div className="p-4 md:p-5 border-t border-[rgba(31,74,52,0.10)] bg-[#F4F6EF]/50 flex items-center justify-between">
          <div className="text-[11px] text-[#5B665E] flex items-center gap-1.5">
            <Info className="w-3.5 h-3.5 text-[#1F4A34]" />
            <span>
              {deliverCount < reachedCount
                ? `${(reachedCount - deliverCount).toLocaleString('en-US')} farmers use a channel you switched off.`
                : `${senderName} · ${senderTitle}`}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-full border border-[rgba(31,74,52,0.20)] text-[#5B665E] hover:text-[#17271D] hover:bg-white text-[12.5px] font-medium transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleSend}
              disabled={isSendDisabled}
              className={`px-5 py-2 rounded-full text-white text-[12.5px] font-semibold transition-all shadow-xs flex items-center gap-2 cursor-pointer active:scale-98 ${
                isSendDisabled
                  ? 'bg-[#1F4A34]/50 cursor-not-allowed opacity-60'
                  : 'bg-[#1F4A34] hover:bg-[#2C6343]'
              }`}
            >
              <Send className="w-3.5 h-3.5" />
              <span>Send to {deliverCount.toLocaleString('en-US')} farmers</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
