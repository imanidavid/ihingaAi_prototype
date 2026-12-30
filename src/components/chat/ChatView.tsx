import React, { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, ChevronDown, PenSquare, Search, X } from 'lucide-react';
import {
  ALL_SECTORS,
  ChatBubble,
  ChatRow,
  ChatViewer,
  chatBubbles,
  chatContact,
  chatKind,
  chatTarget,
  computeChatRows,
  findChatBubble,
  groupSize,
  isBubbleUnread,
  newsAudience,
  newsChatId,
  newsNotificationId,
  newsSectors,
  shortAgo,
} from '../../data/chatData';
import { MUSANZE_RECORD, OFFICER_DATA, reportNameOf } from '../../data/musanzeData';
import { t } from '../../i18n/translate';
import type { ChatMessage, CoopMessage, SectorRegisterEntry, UserAccount } from '../../types';
import { PRIMARY_BUTTON } from '../coop/CoopUi';
import type { ChatDraft } from './ChatComposer';
import { ChatAvatar, Words } from './ChatParts';
import { ChatThread, channelLine } from './ChatThread';

export interface ChatViewProps {
  viewer: ChatViewer;
  messages: CoopMessage[];
  chatMessages: ChatMessage[];
  readNotificationIds: string[];
  register: SectorRegisterEntry[];
  accounts: UserAccount[];
  /** False when the administrator took "Message farmers" away from this role. */
  canWrite: boolean;
  /** A chat to open straight away (from the bell). */
  initialChatId?: string;
  /** In the phone frame: fills the screen, with a way back to the app. */
  onClosePhone?: () => void;
  onRead: (chatId: string) => void;
  onSend: (chatId: string, draft: ChatDraft & { replyTo?: string }) => void;
  onSendNews: (sectors: string[], words: { en: string; rw: string }) => void;
  onCheck: (bubble: ChatBubble) => void;
  onHide: (bubble: ChatBubble) => void;
  onOpenReceipt: (m: CoopMessage) => void;
  onOpenWarnings?: () => void;
}

const CIRCLE_SECTORS = [ALL_SECTORS, ...MUSANZE_RECORD.allSectors];

/**
 * Messages, laid out like the chat apps farmers already use: circles on top (the officer's news per
 * sector), the list of chats under them, and an open chat covers the list.
 */
export const ChatView: React.FC<ChatViewProps> = ({
  viewer,
  messages,
  chatMessages,
  readNotificationIds,
  register,
  accounts,
  canWrite,
  initialChatId,
  onClosePhone,
  onRead,
  onSend,
  onSendNews,
  onCheck,
  onHide,
  onOpenReceipt,
  onOpenWarnings,
}) => {
  const isOfficer = viewer.role === 'officer';
  const [openId, setOpenId] = useState<string | null>(initialChatId ?? null);
  const [replyFromNews, setReplyFromNews] = useState<string | undefined>();
  const [search, setSearch] = useState('');
  const [showQuiet, setShowQuiet] = useState(false);
  const [picking, setPicking] = useState<string[] | null>(null); // sectors ticked for a new news message

  const rows = useMemo(
    () => computeChatRows(viewer, messages, chatMessages, readNotificationIds),
    [viewer, messages, chatMessages, readNotificationIds]
  );
  const bubbles = useMemo(() => (openId ? chatBubbles(openId, messages, chatMessages) : []), [openId, messages, chatMessages]);
  const unreadHere = bubbles.filter((b) => isBubbleUnread(b, viewer, readNotificationIds)).length;
  useEffect(() => {
    if (openId && unreadHere > 0) onRead(openId);
    // onRead is a new function on every render; the count is what matters
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openId, unreadHere]);

  const open = (id: string, replyTo?: string) => {
    setReplyFromNews(replyTo);
    setPicking(null);
    setOpenId(id);
  };
  const newsReads = (m: CoopMessage) => (m.appReads ?? 0) + (readNotificationIds.includes(newsNotificationId(m.id)) ? 1 : 0);
  const officerName = OFFICER_DATA.profile.fullName;
  const n = (x: number) => x.toLocaleString('en-US');

  const titleOf = (id: string) => {
    const target = chatTarget(id);
    if (chatKind(id) === 'group') return `${target} farmers`;
    if (chatKind(id) === 'news') return newsSectors(id).includes(ALL_SECTORS) ? 'News for all of Musanze' : `${newsSectors(id).join(', ')} news`;
    return isOfficer ? chatContact(id, chatMessages, accounts).name : officerName;
  };

  const shell = `relative flex flex-col bg-[#FBFCF8] overflow-hidden ${
    onClosePhone
      ? 'h-full w-full'
      : 'mx-auto w-full max-w-[760px] h-[calc(100vh-216px)] min-h-[480px] rounded-[16px] border border-[rgba(31,74,52,0.10)] shadow-[0_2px_12px_rgba(31,74,52,0.05)]'
  }`;

  // ------------------------------------------------------------------ an open chat
  if (openId) {
    const kind = chatKind(openId);
    const target = chatTarget(openId);
    const contact = kind === 'private' && isOfficer ? chatContact(openId, chatMessages, accounts) : undefined;
    const subtitle =
      kind === 'group'
        ? `${n(groupSize(register, target))} farmers with the app · everyone can answer`
        : kind === 'news'
        ? isOfficer
          ? channelLine(newsAudience(register, newsSectors(openId)))
          : 'Only your agricultural officer writes here'
        : contact
        ? contact.smsPhone
          ? `${contact.sector} · has no app, answers by SMS`
          : `${contact.sector} · private chat`
        : 'Your agricultural officer · private chat';
    return (
      <div className={shell}>
        <ChatThread
          key={openId}
          chatId={openId}
          viewerId={viewer.id}
          isOfficer={isOfficer}
          title={titleOf(openId)}
          subtitle={subtitle}
          sector={kind === 'group' ? target : kind === 'news' ? newsSectors(openId)[0] : ''}
          smsPhone={contact?.smsPhone}
          bubbles={bubbles}
          findBubble={(id) => findChatBubble(id, messages, chatMessages)}
          canWrite={canWrite}
          emptyText={
            kind === 'group'
              ? `No questions yet. Farmers in ${target} can ask and answer here.`
              : kind === 'news'
              ? 'No news yet.'
              : `Write to ${officerName.split(' ')[0]}. Only the two of you see it.`
          }
          placeholder={kind === 'group' && !isOfficer ? 'Ask or answer…' : kind === 'news' ? 'Write the news…' : 'Write a message…'}
          initialReplyTo={replyFromNews}
          onBack={() => {
            // Opened from the bell: back goes to the list, like in other chat apps
            setOpenId(null);
            setReplyFromNews(undefined);
          }}
          onSend={(draft) => onSend(openId, draft)}
          onSendNews={(words) => onSendNews(newsSectors(openId), words)}
          onAnswerPrivately={(id) => open(`private:${viewer.id}`, id)}
          onCheck={onCheck}
          onHide={onHide}
          newsReads={newsReads}
          onOpenReceipt={onOpenReceipt}
          onOpenWarnings={onOpenWarnings}
        />
      </div>
    );
  }

  // ------------------------------------------------------------------ choose sectors for news
  if (picking) {
    const toggle = (s: string) =>
      setPicking((prev) => {
        const now = prev ?? [];
        if (s === ALL_SECTORS) return now.includes(s) ? [] : [s];
        const rest = now.filter((x) => x !== ALL_SECTORS);
        return rest.includes(s) ? rest.filter((x) => x !== s) : [...rest, s];
      });
    return (
      <div className={shell}>
        <header className="flex-shrink-0 flex items-center gap-3 px-3 py-3 border-b border-[rgba(31,74,52,0.10)]">
          <button type="button" onClick={() => setPicking(null)} aria-label="Back to all chats" className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-[#E4ECDB] cursor-pointer">
            <ArrowLeft className="w-5 h-5" strokeWidth={2} />
          </button>
          <div>
            <h1 className="text-[17px] font-semibold text-[#17271D] leading-tight">Who gets the news?</h1>
            <p className="text-[13px] text-[#5B665E]">Choose one sector or more.</p>
          </div>
        </header>
        <div className="flex-1 overflow-y-auto p-2">
          {CIRCLE_SECTORS.map((s) => {
            const on = picking.includes(s);
            return (
              <button key={s} type="button" role="checkbox" aria-checked={on} onClick={() => toggle(s)} className="w-full flex items-center gap-3 px-3 py-2 rounded-[12px] hover:bg-[#F4F6EF] text-left cursor-pointer">
                <ChatAvatar kind="news" sector={s} size={44} />
                <span className="flex-1">
                  <span className="block text-[15px] font-semibold text-[#17271D]">{s === ALL_SECTORS ? 'All of Musanze' : s}</span>
                  <span className="block text-[13px] text-[#5B665E]">{n(newsAudience(register, [s]))} farmers</span>
                </span>
                <span className={`w-6 h-6 rounded-full border flex items-center justify-center ${on ? 'bg-[#1F4A34] border-[#1F4A34] text-white' : 'border-[rgba(31,74,52,0.30)]'}`}>
                  {on && <Check className="w-4 h-4" strokeWidth={2.5} />}
                </span>
              </button>
            );
          })}
        </div>
        <div className="flex-shrink-0 p-4 border-t border-[rgba(31,74,52,0.10)] flex items-center justify-between gap-3">
          <span className="text-[14px] text-[#5B665E]">
            {picking.length === 0 ? 'Nobody chosen yet.' : `${n(newsAudience(register, picking))} farmers will get it.`}
          </span>
          <button type="button" disabled={picking.length === 0} onClick={() => open(newsChatId(picking))} className={`${PRIMARY_BUTTON} h-11 text-[14px]`}>
            <span>Write the news</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    );
  }

  // ------------------------------------------------------------------ the list
  const query = search.trim().toLowerCase();
  const matches = (r: ChatRow) => titleOf(r.id).toLowerCase().includes(query) || t(titleOf(r.id)).toLowerCase().includes(query);
  const active = rows.filter((r) => (query ? matches(r) : !isOfficer || r.last));
  const quiet = isOfficer && !query ? rows.filter((r) => !r.last) : [];

  const row = (r: ChatRow) => {
    const last = r.last;
    const target = chatTarget(r.id);
    const mine = last && (last.news ? isOfficer : last.senderId === viewer.id);
    return (
      <li key={r.id}>
        <button type="button" onClick={() => open(r.id)} className="w-full flex items-center gap-3 px-4 py-2.5 hover:bg-[#F4F6EF] text-left cursor-pointer">
          <ChatAvatar kind={r.kind === 'private' ? 'person' : r.kind} name={titleOf(r.id)} sector={r.kind === 'private' ? '' : target} />
          <span className="flex-1 min-w-0">
            <span className={`block text-[15.5px] text-[#17271D] leading-tight ${r.unread ? 'font-bold' : 'font-medium'}`}>{titleOf(r.id)}</span>
            <span className={`mt-0.5 flex gap-1 text-[14px] ${r.unread ? 'text-[#17271D] font-semibold' : 'text-[#5B665E]'}`}>
              {!last ? (
                <span>
                  {r.kind === 'private' ? 'Write to your agricultural officer.' : r.kind === 'news' ? 'No news yet.' : isOfficer ? 'No questions yet.' : 'Ask the farmers near you.'}
                </span>
              ) : (
                <>
                  {mine ? <span className="flex-shrink-0">You:</span> : r.kind === 'group' && <span lang="und" className="flex-shrink-0">{reportNameOf(last.senderName)}:</span>}
                  {last.hiddenBy ? (
                    <span>Hidden by the officer</span>
                  ) : last.text ? (
                    <Words message={last} className="truncate min-w-0" />
                  ) : (
                    <span>{last.voice ? 'Voice message' : 'Photo'}</span>
                  )}
                  <span className="flex-shrink-0 font-normal text-[#5B665E]">· {shortAgo(last.sentAt)}</span>
                </>
              )}
            </span>
          </span>
          {r.unread > 0 && (
            <span aria-label={`${r.unread} new`} className="min-w-[22px] h-[22px] px-1.5 rounded-full bg-[#1F4A34] text-white text-[12px] font-semibold flex items-center justify-center tabular-nums flex-shrink-0">
              {r.unread}
            </span>
          )}
        </button>
      </li>
    );
  };

  return (
    <div className={shell}>
      <header className="flex-shrink-0 px-4 pt-4 pb-3 flex items-start gap-3">
        {onClosePhone && (
          <button type="button" onClick={onClosePhone} aria-label="Back to the app" className="w-10 h-10 -ml-2 rounded-full flex items-center justify-center hover:bg-[#E4ECDB] cursor-pointer">
            <ArrowLeft className="w-5 h-5" strokeWidth={2} />
          </button>
        )}
        <div className="flex-1 min-w-0">
          <h1 className="text-[22px] font-semibold text-[#17271D] leading-tight">Messages</h1>
          <p className="mt-0.5 text-[14px] text-[#5B665E]">
            {isOfficer
              ? 'Send news to farmers and answer their questions.'
              : viewer.sector
              ? `Ask farmers in ${viewer.sector}, or write to your officer.`
              : 'Write to your officer. Add your farm in Settings to join your sector.'}
          </p>
        </div>
        {isOfficer && canWrite && (
          <button type="button" onClick={() => setPicking([])} className={PRIMARY_BUTTON}>
            <PenSquare className="w-4 h-4" strokeWidth={1.75} />
            <span>Write news</span>
          </button>
        )}
      </header>

      <div className="flex-1 overflow-y-auto pb-3">
        {isOfficer && (
          <>
            <div className="px-4 pb-3 relative">
              <Search className="absolute left-8 top-[13px] w-4 h-4 text-[#5B665E]" strokeWidth={1.75} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search a sector or a farmer"
                aria-label="Search a sector or a farmer"
                className="w-full h-11 pl-11 pr-11 rounded-full bg-[#F4F6EF] border border-[rgba(31,74,52,0.10)] text-[14px] placeholder:text-[#5B665E] focus:outline-none focus:border-[#1F4A34]"
              />
              {search && (
                <button type="button" onClick={() => setSearch('')} aria-label="Clear the search" className="absolute right-6 top-1.5 w-8 h-8 rounded-full flex items-center justify-center cursor-pointer">
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
            <h2 className="px-4 text-[15px] font-semibold text-[#17271D]">Your news by sector</h2>
            <div className="flex gap-3 overflow-x-auto px-4 pt-2.5 pb-3">
              {CIRCLE_SECTORS.filter((s) => !query || s.toLowerCase().includes(query)).map((s) => (
                <button key={s} type="button" onClick={() => open(newsChatId([s]))} className="flex flex-col items-center gap-1.5 w-[72px] flex-shrink-0 cursor-pointer group">
                  <span className="p-[3px] rounded-full bg-gradient-to-tr from-[#1F4A34] to-[#3E8E55]">
                    <span className="block p-[2px] rounded-full bg-[#FBFCF8]">
                      <ChatAvatar kind="news" sector={s} size={56} />
                    </span>
                  </span>
                  <span className="text-[12.5px] text-[#17271D] group-hover:font-semibold">{s === ALL_SECTORS ? 'All' : s}</span>
                </button>
              ))}
            </div>
            <h2 className="px-4 pt-1 pb-1 text-[15px] font-semibold text-[#17271D]">Farmers' questions</h2>
          </>
        )}
        <ul>{active.map(row)}</ul>
        {query && active.length === 0 && <p className="px-4 py-6 text-center text-[14px] text-[#5B665E]">Nothing found for “{search}”.</p>}
        {quiet.length > 0 && (
          <>
            <button type="button" onClick={() => setShowQuiet((v) => !v)} aria-expanded={showQuiet} className="mx-4 mt-2 inline-flex items-center gap-1.5 py-2 text-[14px] font-semibold text-[#1F4A34] cursor-pointer">
              <span>{showQuiet ? 'Hide the quiet groups' : `Show ${quiet.length} quiet groups`}</span>
              <ChevronDown className={`w-4 h-4 transition-transform ${showQuiet ? 'rotate-180' : ''}`} />
            </button>
            {showQuiet && <ul>{quiet.map(row)}</ul>}
          </>
        )}
      </div>
    </div>
  );
};
