import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, BadgeCheck, EyeOff, Phone, Reply, ShieldCheck, X } from 'lucide-react';
import { ALL_SECTORS, ChatBubble, chatDayLabel, chatKind } from '../../data/chatData';
import { computeChannelSplit, reportNameOf } from '../../data/musanzeData';
import type { CoopMessage } from '../../types';
import { ChatComposer, ChatDraft } from './ChatComposer';
import { ChatAvatar, Ticks, VoiceNote, Words } from './ChatParts';

const LINK = 'inline-flex items-center gap-1 py-1 text-[13px] font-semibold text-[#1F4A34] cursor-pointer hover:underline';

interface ChatThreadProps {
  chatId: string;
  viewerId: string;
  isOfficer: boolean;
  title: string;
  subtitle: React.ReactNode;
  /** News: the sector on the picture. Group: its sector. Private: ''. */
  sector: string;
  /** Private chat with a farmer who has no app. */
  smsPhone?: string;
  bubbles: ChatBubble[];
  /** Finds what a message answers, also when that is a news message. */
  findBubble: (id: string) => ChatBubble | undefined;
  canWrite: boolean;
  emptyText: string;
  placeholder: string;
  /** Private chat opened from a news message: that message, to answer. */
  initialReplyTo?: string;
  onBack: () => void;
  onSend: (draft: ChatDraft & { replyTo?: string }) => void;
  onSendNews: (words: { en: string; rw: string }) => void;
  onAnswerPrivately: (messageId: string) => void;
  onCheck: (bubble: ChatBubble) => void;
  onHide: (bubble: ChatBubble) => void;
  newsReads: (m: CoopMessage) => number;
  onOpenReceipt: (m: CoopMessage) => void;
  onOpenWarnings?: () => void;
}

const nameFor = (b: ChatBubble) => (b.senderRole === 'officer' ? b.senderName : reportNameOf(b.senderName));

/** One open chat: who it is with, the bubbles by day, and the bar to write in. */
export const ChatThread: React.FC<ChatThreadProps> = ({
  chatId,
  viewerId,
  isOfficer,
  title,
  subtitle,
  sector,
  smsPhone,
  bubbles,
  findBubble,
  canWrite,
  emptyText,
  placeholder,
  initialReplyTo,
  onBack,
  onSend,
  onSendNews,
  onAnswerPrivately,
  onCheck,
  onHide,
  newsReads,
  onOpenReceipt,
  onOpenWarnings,
}) => {
  const kind = chatKind(chatId);
  const [replyTo, setReplyTo] = useState<string | undefined>(initialReplyTo);
  const [openPhoto, setOpenPhoto] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const toBottom = () => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  };
  useEffect(toBottom, [bubbles.length, chatId]);

  const answering = replyTo ? findBubble(replyTo) : undefined;
  const days = useMemo(() => {
    const out: { day: string; rows: ChatBubble[] }[] = [];
    for (const b of bubbles) {
      const day = chatDayLabel(b.sentAt);
      if (out[out.length - 1]?.day !== day) out.push({ day, rows: [] });
      out[out.length - 1].rows.push(b);
    }
    return out;
  }, [bubbles]);

  const quote = (b: ChatBubble) => (
    <span className="block min-w-0">
      <span lang="und" className="block text-[12.5px] font-semibold text-[#1F4A34]">{nameFor(b)}</span>
      {b.hiddenBy ? (
        <span className="block text-[13px] text-[#5B665E]">Hidden by the officer</span>
      ) : b.text ? (
        <Words message={b} className="block text-[13px] text-[#5B665E] line-clamp-2" />
      ) : (
        <span className="block text-[13px] text-[#5B665E]">{b.voice ? 'Voice message' : 'Photo'}</span>
      )}
    </span>
  );

  const bubble = (b: ChatBubble) => {
    const mine = b.news ? isOfficer : b.senderId === viewerId;
    const target = b.replyTo ? findBubble(b.replyTo) : undefined;
    const hiddenForMe = !!b.hiddenBy && !isOfficer;
    const othersRead = b.readBy.filter((id) => id !== b.senderId).length + (b.otherReads ?? 0);
    const canModerate = isOfficer && kind === 'group' && b.senderRole === 'farmer' && canWrite;
    return (
      <div key={b.id} className={`flex flex-col ${mine ? 'items-end' : 'items-start'}`}>
        <div className={`flex items-end gap-2 max-w-[86%] ${mine ? 'flex-row-reverse' : ''}`}>
          {!mine && kind !== 'private' && <ChatAvatar kind="person" name={b.senderName} size={32} />}
          <div
            className={`min-w-0 rounded-[18px] px-3.5 py-2.5 border ${
              b.hiddenBy
                ? 'bg-transparent border-dashed border-[rgba(31,74,52,0.30)]'
                : mine
                ? 'bg-[#E4ECDB] border-[#E4ECDB] rounded-br-[6px]'
                : 'bg-white border-[rgba(31,74,52,0.10)] rounded-bl-[6px]'
            }`}
          >
            {!mine && kind !== 'private' && (
              <p className="flex flex-wrap items-center gap-x-1.5 text-[13px] font-semibold text-[#17271D]">
                <span lang="und">{nameFor(b)}</span>
                {b.senderRole === 'officer' && (
                  <span className="inline-flex items-center gap-1 font-medium text-[#1F4A34]">
                    <ShieldCheck className="w-3.5 h-3.5" strokeWidth={1.75} />
                    <span>Agricultural officer</span>
                  </span>
                )}
              </p>
            )}
            {b.hiddenBy && (
              <p className="flex items-center gap-1.5 text-[14px] text-[#5B665E]">
                <EyeOff className="w-4 h-4 flex-shrink-0" strokeWidth={1.5} />
                <span>{isOfficer ? 'You hid this. Farmers cannot read it.' : 'Hidden by the officer. This advice was not right.'}</span>
              </p>
            )}
            {!hiddenForMe && (
              <>
                {target && <span className="block my-1.5 pl-2.5 border-l-[3px] border-[#3E8E55]">{quote(target)}</span>}
                {b.photo && (
                  <button type="button" onClick={() => setOpenPhoto(b.photo!)} aria-label="Open the photo" className="block my-1.5 cursor-pointer">
                    <img src={b.photo} onLoad={toBottom} alt="Photo from the chat" className="w-[240px] max-w-full max-h-[220px] rounded-[12px] object-cover" />
                  </button>
                )}
                {b.voice && <VoiceNote src={b.voice.src} seconds={b.voice.seconds} />}
                {b.text && <Words message={b} className="block text-[15px] leading-snug text-[#17271D] whitespace-pre-wrap break-words" />}
                {b.checkedBy && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-[13px] font-semibold text-[#1F4A34]">
                    <BadgeCheck className="w-4 h-4 text-[#3E8E55]" strokeWidth={2} />
                    <span>Checked by the officer</span>
                  </p>
                )}
              </>
            )}
            <p className="mt-1 flex items-center justify-end gap-2 text-[12px] text-[#5B665E] tabular-nums">
              {b.smsReplyId && <span>By SMS</span>}
              <span lang="und">{b.sentAt.split(' ')[1]}</span>
              {mine && !b.news && (
                <Ticks
                  messageId={b.id}
                  read={othersRead > 0}
                  label={smsPhone ? 'By SMS' : kind === 'group' && othersRead > 0 ? `Read by ${othersRead}` : undefined}
                />
              )}
              {mine && b.news && <Ticks messageId={b.id} read={newsReads(b.news) > 0} />}
            </p>
          </div>
        </div>

        {/* What you can do with this message */}
        <div className={`flex flex-wrap gap-x-4 ${mine ? 'pr-1' : kind === 'private' ? 'pl-1' : 'pl-11'}`}>
          {b.news && isOfficer && (
            <button type="button" onClick={() => onOpenReceipt(b.news!)} className={`${LINK} text-right font-medium`}>
              Went to {b.news.deliveredCount.toLocaleString('en-US')} farmers · {newsReads(b.news).toLocaleString('en-US')} of {b.news.channelSplit.inApp.toLocaleString('en-US')} read it in the app
            </button>
          )}
          {b.news && !isOfficer && (
            <button type="button" onClick={() => onAnswerPrivately(b.id)} className={LINK}>
              <Reply className="w-4 h-4" strokeWidth={1.75} />
              <span>Answer privately</span>
            </button>
          )}
          {kind === 'group' && canWrite && !b.hiddenBy && !mine && (
            <button type="button" onClick={() => setReplyTo(b.id)} className={LINK}>
              <Reply className="w-4 h-4" strokeWidth={1.75} />
              <span>Answer</span>
            </button>
          )}
          {canModerate && b.replyTo && !b.hiddenBy && (
            <button type="button" onClick={() => onCheck(b)} className={LINK}>
              <BadgeCheck className="w-4 h-4" strokeWidth={1.75} />
              <span>{b.checkedBy ? 'Remove the check' : 'Good answer'}</span>
            </button>
          )}
          {canModerate && (
            <button type="button" onClick={() => onHide(b)} className={LINK}>
              <EyeOff className="w-4 h-4" strokeWidth={1.75} />
              <span>{b.hiddenBy ? 'Show it again' : 'Hide'}</span>
            </button>
          )}
        </div>
      </div>
    );
  };

  const writesNews = kind === 'news' && isOfficer;
  return (
    <>
      <header className="flex-shrink-0 flex items-center gap-3 px-3 py-3 border-b border-[rgba(31,74,52,0.10)] bg-[#FBFCF8]">
        <button type="button" onClick={onBack} aria-label="Back to all chats" className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-[#E4ECDB] cursor-pointer flex-shrink-0">
          <ArrowLeft className="w-5 h-5 text-[#17271D]" strokeWidth={2} />
        </button>
        <ChatAvatar kind={kind === 'private' ? 'person' : kind} name={title} sector={sector === ALL_SECTORS ? '' : sector} size={42} />
        <div className="min-w-0 flex-1">
          <h1 className="text-[17px] font-semibold text-[#17271D] leading-tight">{title}</h1>
          <p className="text-[13px] text-[#5B665E] leading-snug">{subtitle}</p>
        </div>
        {smsPhone && (
          <a href={`tel:${smsPhone.replace(/\s/g, '')}`} aria-label={`Call ${title}`} title={smsPhone} className="w-10 h-10 rounded-full bg-[#E4ECDB] text-[#1F4A34] flex items-center justify-center flex-shrink-0">
            <Phone className="w-5 h-5" strokeWidth={1.5} />
          </a>
        )}
      </header>

      <div ref={scrollRef} className="flex-1 overflow-y-auto px-4 py-4 space-y-4 bg-[#F4F6EF]" aria-live="polite">
        {bubbles.length === 0 && <p className="mt-10 mx-auto max-w-xs text-center text-[15px] text-[#5B665E]">{emptyText}</p>}
        {days.map((d) => (
          <section key={d.day} className="space-y-3">
            <h2 className="text-center text-[12.5px] font-medium text-[#5B665E]">{d.day}</h2>
            {d.rows.map(bubble)}
          </section>
        ))}
      </div>

      {answering && canWrite && (
        <div className="flex-shrink-0 px-4 py-2 border-t border-[rgba(31,74,52,0.10)] bg-[#E4ECDB]/60 flex items-center gap-3">
          <Reply className="w-4 h-4 text-[#1F4A34] flex-shrink-0" strokeWidth={1.75} />
          <span className="flex-1 min-w-0">{quote(answering)}</span>
          <button type="button" onClick={() => setReplyTo(undefined)} aria-label="Do not answer this message" className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-white cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {writesNews && canWrite && onOpenWarnings && (
        <p className="flex-shrink-0 px-5 pt-2.5 bg-[#FBFCF8] text-[13px] text-[#5B665E]">
          Is it about a danger?{' '}
          <button type="button" onClick={onOpenWarnings} className="font-semibold text-[#1F4A34] underline cursor-pointer">
            Issue a warning
          </button>
        </p>
      )}
      {kind === 'news' && !isOfficer ? null : canWrite ? (
        <ChatComposer
          key={chatId}
          placeholder={placeholder}
          bySms={!!smsPhone}
          onSendNews={writesNews ? onSendNews : undefined}
          onSend={(draft) => {
            onSend({ ...draft, replyTo });
            setReplyTo(undefined);
          }}
        />
      ) : (
        <p className="flex-shrink-0 px-5 py-4 border-t border-[rgba(31,74,52,0.10)] text-[14px] text-[#5B665E]">
          Your role can no longer message farmers. An administrator can switch it back on.
        </p>
      )}

      {openPhoto && (
        <div className="absolute inset-0 z-20 bg-[#17271D]/95 flex items-center justify-center p-4">
          <img src={openPhoto} alt="Photo from the chat" className="max-w-full max-h-full rounded-[12px] object-contain" />
          <button type="button" autoFocus onClick={() => setOpenPhoto(null)} aria-label="Close the photo" className="absolute top-10 right-4 w-11 h-11 rounded-full bg-white flex items-center justify-center cursor-pointer">
            <X className="w-5 h-5 text-[#17271D]" />
          </button>
        </div>
      )}
    </>
  );
};

/** "508 by SMS · 43 by call · 69 in the app" — each farmer gets news the way they chose. */
export const channelLine = (farmers: number) => {
  const split = computeChannelSplit(farmers);
  const n = (x: number) => x.toLocaleString('en-US');
  return `${n(farmers)} farmers: ${n(split.sms)} by SMS · ${n(split.voice)} by call · ${n(split.inApp)} in the app`;
};
