import React, { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, BadgeCheck, Ban, Bell, BellOff, ChevronDown, Ellipsis, Flag, Info, MicOff, Phone, Pin, Reply, Trash2, X } from 'lucide-react';
import { ALL_SECTORS, ChatBubble, chatDayLabel, chatKind, warningNotificationId } from '../../data/chatData';
import { computeChannelSplit, reportNameOf } from '../../data/musanzeData';
import type { ChatMute, CoopMessage, WarningItem } from '../../types';
import { useDialog } from '../a11y';
import { PRIMARY_BUTTON, SECONDARY_BUTTON } from '../coop/CoopUi';
import { ChatComposer, ChatDraft } from './ChatComposer';
import { ChatAvatar, chatPhoto, MessageLine, REMOVED_TEXT, RiskMark, Receipt, RoleMark, VoiceNote, WarningCard, Words, warningTitle } from './ChatParts';

const LINK = 'inline-flex items-center gap-1 py-1 text-[13px] font-semibold text-[#1F4A34] cursor-pointer hover:underline';
const HEADER_BUTTON =
  'w-10 h-10 rounded-full bg-white/15 border border-white/20 text-white flex items-center justify-center flex-shrink-0 hover:bg-white/25 cursor-pointer';

interface ChatThreadProps {
  chatId: string;
  viewerId: string;
  isOfficer: boolean;
  /** Keeps this group in order: removes messages and mutes people. */
  isModerator: boolean;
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
  /** The list of chats is beside this one on a wide screen, so there is no way back to show. */
  besideList: boolean;
  silenced: boolean;
  onSilence: () => void;
  onSend: (draft: ChatDraft & { replyTo?: string }) => void;
  onSendNews: (words: { en: string; rw: string }) => void;
  onAnswerPrivately: (messageId: string) => void;
  onCheck: (bubble: ChatBubble) => void;
  /** Moderator: take a message out of the group (the administrator gets a copy). Sender: delete it. */
  onRemove: (bubble: ChatBubble) => void;
  /** A member reports a message, or the moderator keeps a reported one. */
  onReport: (bubble: ChatBubble) => void;
  onKeep: (bubble: ChatBubble) => void;
  /** People who may not write in this group. */
  mutes: ChatMute[];
  onMute: (personId: string, name: string) => void;
  /** Left out when this person cannot leave (the officer, a cooperative's group). */
  onLeave?: () => void;
  warnings: WarningItem[];
  /** Active warnings for this sector, on top of the group. */
  pinned: WarningItem[];
  onOpenWarning: (w: WarningItem) => void;
  newsReads: (m: CoopMessage) => number;
  onOpenReceipt: (m: CoopMessage) => void;
  onOpenWarnings?: () => void;
}

const nameFor = (b: ChatBubble) => (b.senderRole === 'officer' ? b.senderName : reportNameOf(b.senderName));

/** A small window inside the chat, so it also fits the phone. */
const Sheet: React.FC<{ title: string; onClose: () => void; children: React.ReactNode }> = ({ title, onClose, children }) => {
  const ref = useDialog(true, onClose);
  return (
    <div className="absolute inset-0 z-20 bg-[#17271D]/50 flex items-end sm:items-center justify-center p-4" onClick={onClose}>
      <div ref={ref} role="dialog" aria-modal="true" aria-label={title} onClick={(e) => e.stopPropagation()} className="w-full max-w-[440px] max-h-full overflow-y-auto rounded-[16px] bg-[#FBFCF8] p-5 space-y-3">
        <div className="flex items-start justify-between gap-3">
          <h2 className="text-[18px] font-semibold text-[#17271D] leading-snug">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="w-9 h-9 -mt-1 -mr-1 rounded-full flex items-center justify-center hover:bg-[#E4ECDB] cursor-pointer flex-shrink-0">
            <X className="w-5 h-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

/** One open chat: who it is with, each question with its answers, and the box to write in. */
export const ChatThread: React.FC<ChatThreadProps> = ({
  chatId,
  viewerId,
  isOfficer,
  isModerator,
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
  besideList,
  silenced,
  onSilence,
  onSend,
  onSendNews,
  onAnswerPrivately,
  onCheck,
  onRemove,
  onReport,
  onKeep,
  mutes,
  onMute,
  onLeave,
  warnings,
  pinned,
  onOpenWarning,
  newsReads,
  onOpenReceipt,
  onOpenWarnings,
}) => {
  const kind = chatKind(chatId);
  const isGroup = kind === 'group' || kind === 'coop';
  const [menuFor, setMenuFor] = useState<string | null>(null);
  const [removing, setRemoving] = useState<ChatBubble | null>(null);
  const [showInfo, setShowInfo] = useState(false);
  const [showPinned, setShowPinned] = useState(false);
  const isMuted = (personId: string) => mutes.some((m) => m.personId === personId);
  const findWarning = (id?: string) => warnings.find((w) => w.id === id);
  const [replyTo, setReplyTo] = useState<string | undefined>(initialReplyTo);
  const [openPhoto, setOpenPhoto] = useState<string | null>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const toBottom = () => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  };
  useEffect(toBottom, [bubbles.length, chatId]);

  const answering = replyTo ? findBubble(replyTo) : undefined;
  // In a group every question keeps its answers under it; the question answered last is at the bottom
  const posts = useMemo(() => {
    const byId = new Map(bubbles.map((b) => [b.id, b]));
    const topOf = (b: ChatBubble): string => (isGroup && b.replyTo && byId.has(b.replyTo) ? topOf(byId.get(b.replyTo)!) : b.id);
    const out = new Map<string, ChatBubble[]>();
    for (const b of bubbles) {
      const top = topOf(b);
      const post = [...(out.get(top) ?? []), b];
      out.delete(top);
      out.set(top, post);
    }
    return [...out.values()];
  }, [bubbles, isGroup]);

  const quote = (b: ChatBubble) => (
    <span className="block min-w-0">
      <span lang="und" className="block text-[12.5px] font-semibold text-[#1F4A34]">{nameFor(b)}</span>
      <MessageLine message={b} warning={findWarning(b.warningId)} className="block text-[13px] text-[#5B665E] line-clamp-2" />
    </span>
  );

  const message = (b: ChatBubble, top: ChatBubble) => {
    const mine = b.news ? isOfficer : !b.isWarning && b.senderId === viewerId;
    // The question above it needs no repeating
    const target = b.replyTo && b.replyTo !== top.id ? findBubble(b.replyTo) : undefined;
    const warning = findWarning(b.warningId);
    const fromOfficer = b.senderRole === 'officer' && isGroup && !b.removedBy;
    const othersRead = b.readBy.filter((id) => id !== b.senderId).length + (b.otherReads ?? 0);
    const gone = !!b.removedBy;
    const moderate = isModerator && canWrite && !b.isWarning;
    const reports = b.reportedBy?.length ?? 0;
    // What is behind the three dots
    const canRemove = moderate && !gone;
    const canMute = moderate && !mine;
    const canDelete = !isModerator && !isOfficer && mine && !gone && !b.news;
    const canReport = isGroup && !isModerator && !mine && !gone && b.senderRole !== 'officer';
    const hasMenu = canRemove || canMute || canDelete || canReport;
    return (
      <div
        key={b.id}
        id={`bubble-${b.id}`}
        className={`flex gap-3 px-4 py-3.5 ${fromOfficer ? 'bg-[#EEF4E8]' : b === top ? '' : 'bg-[#F4F6EF]/70'} ${b === top ? '' : 'border-t border-[rgba(31,74,52,0.08)] sm:pl-12'}`}
      >
        <ChatAvatar kind="person" name={b.senderName} officer={b.senderRole === 'officer'} size={b === top ? 38 : 32} />
        <div className="flex-1 min-w-0">
            <p className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[14px] font-semibold text-[#17271D]">
              {mine ? <span>You</span> : <span lang="und">{nameFor(b)}</span>}
              {isGroup && <RoleMark role={b.senderRole} />}
              <span className="ml-auto flex items-center gap-1.5 text-[12.5px] font-normal text-[#5B665E] tabular-nums">
                {(b.smsReplyId || (mine && smsPhone)) && <span>By SMS</span>}
                <span>{chatDayLabel(b.sentAt)}</span>
                <span lang="und">{b.sentAt.split(' ')[1]}</span>
              </span>
            </p>
            {gone ? (
              <p className="flex items-center gap-1.5 text-[14px] text-[#5B665E]">
                <Ban className="w-4 h-4 flex-shrink-0" strokeWidth={1.5} />
                <span>{REMOVED_TEXT[b.removedBy!]}</span>
              </p>
            ) : (
              <>
                {target && <span className="block my-1.5 px-3 py-2 rounded-[10px] bg-[#E4ECDB]/60">{quote(target)}</span>}
                {b.photo && (
                  <button type="button" onClick={() => setOpenPhoto(b.photo!)} aria-label="Open the photo" className="block my-1.5 cursor-pointer">
                    <img src={b.photo} onLoad={toBottom} alt="Photo from the chat" className="w-[320px] max-w-full max-h-[240px] rounded-[12px] object-cover" />
                  </button>
                )}
                {warning && <WarningCard warning={warning} onOpen={() => onOpenWarning(warning)} />}
                {b.voice && <VoiceNote src={b.voice.src} seconds={b.voice.seconds} />}
                {b.text && <Words message={b} className="block text-[15px] leading-snug text-[#17271D] whitespace-pre-wrap break-words" />}
                {b.checkedBy && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-[13px] font-semibold text-[#1F4A34]">
                    <BadgeCheck className="w-4 h-4 text-[#3E8E55]" strokeWidth={2} />
                    <span>Checked by the officer</span>
                  </p>
                )}
                {isModerator && reports > 0 && (
                  <p className="mt-1.5 flex items-center gap-1.5 text-[13px] font-semibold text-[#17271D]">
                    <Flag className="w-4 h-4 text-[#1F4A34]" strokeWidth={2} />
                    <span>{reports === 1 ? 'Reported by 1 member' : `Reported by ${reports} members`}</span>
                  </p>
                )}
              </>
            )}

        {/* What you can do with this message */}
        <div className="mt-0.5 flex flex-wrap items-center gap-x-4 text-[13px] text-[#5B665E]">
          {mine && !gone && !smsPhone && !b.news && <Receipt read={othersRead > 0} readers={isGroup ? othersRead : 0} />}
          {b.news && isOfficer && (
            <button type="button" onClick={() => onOpenReceipt(b.news!)} className={`${LINK} text-left font-medium`}>
              Went to {b.news.deliveredCount.toLocaleString('en-US')} farmers · {newsReads(b.news).toLocaleString('en-US')} of {b.news.channelSplit.inApp.toLocaleString('en-US')} read it in the app
            </button>
          )}
          {b.news && !isOfficer && (
            <button type="button" onClick={() => onAnswerPrivately(b.id)} className={LINK}>
              <Reply className="w-4 h-4" strokeWidth={1.75} />
              <span>Answer privately</span>
            </button>
          )}
          {isGroup && canWrite && !isMuted(viewerId) && !gone && !mine && (
            <button type="button" onClick={() => setReplyTo(b.id)} className={LINK}>
              <Reply className="w-4 h-4" strokeWidth={1.75} />
              <span>Answer</span>
            </button>
          )}
          {moderate && kind === 'group' && b.senderRole === 'farmer' && b.replyTo && !gone && (
            <button type="button" onClick={() => onCheck(b)} className={LINK}>
              <BadgeCheck className="w-4 h-4" strokeWidth={1.75} />
              <span>{b.checkedBy ? 'Remove the check' : 'Good answer'}</span>
            </button>
          )}
          {moderate && reports > 0 && (
            <button type="button" onClick={() => onKeep(b)} className={LINK}>
              <Flag className="w-4 h-4" strokeWidth={1.75} />
              <span>Keep it</span>
            </button>
          )}
          {hasMenu && (
            <button
              type="button"
              onClick={() => setMenuFor((id) => (id === b.id ? null : b.id))}
              aria-expanded={menuFor === b.id}
              aria-label="More for this message"
              title="More for this message"
              className={`${LINK} px-1`}
            >
              <Ellipsis className="w-5 h-5" strokeWidth={1.75} />
            </button>
          )}
          {hasMenu && menuFor === b.id && (
            <>
              {(canRemove || canDelete) && (
                <button type="button" onClick={() => setRemoving(b)} className={LINK}>
                  <Trash2 className="w-4 h-4" strokeWidth={1.75} />
                  <span>{canRemove ? 'Remove' : 'Delete'}</span>
                </button>
              )}
              {canMute && (
                <button type="button" onClick={() => onMute(b.senderId, b.senderName)} className={LINK}>
                  <MicOff className="w-4 h-4" strokeWidth={1.75} />
                  <span>{isMuted(b.senderId) ? `Let ${nameFor(b)} write again` : `Mute ${nameFor(b)}`}</span>
                </button>
              )}
              {canReport &&
                (b.reportedBy?.includes(viewerId) ? (
                  <span className="py-1 text-[13px] text-[#5B665E]">You reported this. {kind === 'coop' ? 'The leader' : 'The officer'} will look at it.</span>
                ) : (
                  <button type="button" onClick={() => onReport(b)} className={LINK}>
                    <Flag className="w-4 h-4" strokeWidth={1.75} />
                    <span>Report this message</span>
                  </button>
                ))}
            </>
          )}
        </div>
        </div>
      </div>
    );
  };

  const writesNews = kind === 'news' && isOfficer;
  return (
    <>
      {/* The same green band and photo as the top of the other pages */}
      <header className="relative flex-shrink-0 overflow-hidden bg-gradient-to-r from-[#1F4A34] to-[#2C6343] text-white">
        {kind !== 'private' && (
          <>
            <img src={chatPhoto(kind, sector)} alt="" className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-r from-[#1F4A34]/95 via-[#1F4A34]/80 to-[#1F4A34]/40" />
          </>
        )}
        <div className="relative flex items-center gap-3 px-4 py-4">
          <button type="button" onClick={onBack} aria-label="Back to all chats" className={`${HEADER_BUTTON} ${besideList ? 'lg:hidden' : ''}`}>
            <ArrowLeft className="w-5 h-5" strokeWidth={2} />
          </button>
          <div className="min-w-0 flex-1">
            <h2 className="text-[21px] font-normal leading-tight">{title}</h2>
            <p className="mt-0.5 text-[14px] text-white/90 leading-snug">{subtitle}</p>
          </div>
          {!(kind === 'news' && isOfficer) && (
            <button
              type="button"
              onClick={onSilence}
              aria-pressed={silenced}
              aria-label={silenced ? 'Count new messages again' : 'Silence this chat'}
              title={silenced ? 'Count new messages again' : 'Silence this chat'}
              className={HEADER_BUTTON}
            >
              {silenced ? <BellOff className="w-5 h-5" strokeWidth={1.75} /> : <Bell className="w-5 h-5" strokeWidth={1.75} />}
            </button>
          )}
          {isGroup && (
            <button type="button" onClick={() => setShowInfo(true)} aria-label="About this group" title="About this group" className={HEADER_BUTTON}>
              <Info className="w-5 h-5" strokeWidth={1.75} />
            </button>
          )}
          {smsPhone && (
            <a href={`tel:${smsPhone.replace(/\s/g, '')}`} aria-label={`Call ${title}`} title={smsPhone} className={HEADER_BUTTON}>
              <Phone className="w-5 h-5" strokeWidth={1.5} />
            </a>
          )}
        </div>
      </header>

      {pinned.length > 0 && (
        <section aria-label="Pinned warnings" className="flex-shrink-0 flex items-start gap-2 pl-4 pr-3 py-1.5 border-b border-[rgba(31,74,52,0.10)] bg-white">
          <Pin className="w-4 h-4 mt-3 text-[#1F4A34] flex-shrink-0" strokeWidth={1.75} />
          <ul className="flex-1 min-w-0">
            {(showPinned ? pinned : pinned.slice(0, 1)).map((w) => (
              <li key={w.id}>
                <button
                  type="button"
                  onClick={() => document.getElementById(`bubble-${warningNotificationId(w.id)}`)?.scrollIntoView({ block: 'center' })}
                  className="w-full min-h-10 py-1 flex items-center gap-2 text-left cursor-pointer hover:underline"
                >
                  <span className="flex-1 min-w-0 truncate text-[14px] font-semibold text-[#17271D]">{warningTitle(w)}</span>
                  <RiskMark level={w.severity} />
                </button>
              </li>
            ))}
          </ul>
          {pinned.length > 1 && (
            <button type="button" onClick={() => setShowPinned((v) => !v)} aria-expanded={showPinned} className="h-10 px-1 inline-flex items-center gap-1 text-[13px] font-semibold text-[#1F4A34] whitespace-nowrap cursor-pointer">
              <span>{showPinned ? 'Show less' : `${pinned.length - 1} more`}</span>
              <ChevronDown className={`w-4 h-4 ${showPinned ? 'rotate-180' : ''}`} />
            </button>
          )}
        </section>
      )}

      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F4F6EF]" aria-live="polite">
        {bubbles.length === 0 && <p className="mt-10 mx-auto max-w-xs text-center text-[15px] text-[#5B665E]">{emptyText}</p>}
        {posts.map((post) => (
          <article key={post[0].id} className="rounded-[14px] bg-[#FBFCF8] border border-[rgba(31,74,52,0.10)] overflow-hidden">
            {post.map((b) => message(b, post[0]))}
          </article>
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
      {kind === 'news' && !isOfficer ? null : isMuted(viewerId) ? (
        <p role="status" className="flex-shrink-0 px-5 py-4 border-t border-[rgba(31,74,52,0.10)] text-[14px] text-[#17271D]">
          {kind === 'coop' ? 'The cooperative leader' : 'The officer'} stopped your writing in this group. You can still read.
          {kind === 'group' && ' You can write to the officer privately.'}
        </p>
      ) : canWrite ? (
        <ChatComposer
          key={chatId}
          placeholder={placeholder}
          bySms={!!smsPhone}
          warnings={warnings.filter((w) => w.status === 'Active' && !pinned.includes(w))}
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

      {removing && (
        <Sheet
          title={isModerator ? 'Remove this message?' : 'Delete this message?'}
          onClose={() => setRemoving(null)}
        >
          <div className="p-3 rounded-[12px] bg-[#F4F6EF]">{quote(removing)}</div>
          <p className="text-[14px] text-[#5B665E]">
            {isModerator
              ? 'Nobody in the group can read it after this. The administrator gets a copy. You cannot undo it.'
              : 'Nobody can read it after this. You cannot undo it.'}
          </p>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setRemoving(null)} className={SECONDARY_BUTTON}>Cancel</button>
            <button
              type="button"
              onClick={() => {
                onRemove(removing);
                setRemoving(null);
                setMenuFor(null);
              }}
              className={PRIMARY_BUTTON}
            >
              {isModerator ? 'Remove' : 'Delete'}
            </button>
          </div>
        </Sheet>
      )}

      {showInfo && (
        <Sheet title={title} onClose={() => setShowInfo(false)}>
          <p className="text-[14px] text-[#5B665E]">{subtitle}</p>
          <ul className="list-disc pl-5 space-y-1 text-[14.5px] text-[#17271D]">
            <li>Phone numbers are hidden from other members.</li>
            <li>{kind === 'coop' ? 'The cooperative leader can remove messages and mute people.' : 'The officer can remove messages and mute people.'}</li>
            {!isModerator && <li>If a message is wrong or rude, press the three dots under it and report it.</li>}
          </ul>
          {isModerator && canWrite && (
            <div>
              <h3 className="text-[14.5px] font-semibold text-[#17271D]">Muted people</h3>
              {mutes.length === 0 ? (
                <p className="text-[14px] text-[#5B665E]">Nobody is muted.</p>
              ) : (
                <ul>
                  {mutes.map((m) => (
                    <li key={m.personId} className="flex items-center justify-between gap-3 py-1">
                      <span lang="und" className="text-[14.5px] text-[#17271D]">{reportNameOf(m.name)}</span>
                      <button type="button" onClick={() => onMute(m.personId, m.name)} className={LINK}>Let them write again</button>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}
          {onLeave && (
            <div className="flex items-center justify-between gap-3 pt-1">
              <span className="text-[13px] text-[#5B665E]">You can join again later.</span>
              <button type="button" onClick={onLeave} className={SECONDARY_BUTTON}>Leave the group</button>
            </div>
          )}
        </Sheet>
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
