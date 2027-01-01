import React, { useEffect, useMemo, useState } from 'react';
import { AlertTriangle, ArrowLeft, ArrowRight, BellOff, Check, ChevronDown, Handshake, Megaphone, MessageSquare, Plus, Search, UserRound, Users, X } from 'lucide-react';
import {
  ALL_SECTORS,
  COOP_CHAT,
  ChatBubble,
  ChatRow,
  ChatStore,
  ChatViewer,
  chatBubbles,
  chatContact,
  chatKind,
  chatTarget,
  chatTime,
  computeChatRows,
  coopChatSize,
  findChatBubble,
  groupSize,
  isBubbleUnread,
  isModerator,
  newsAudience,
  newsChatId,
  newsNotificationId,
  newsSectors,
  pinnedWarnings,
} from '../../data/chatData';
import { MUSANZE_RECORD, OFFICER_DATA, alertImage, heroImg, reportNameOf, warningCoversSector } from '../../data/musanzeData';
import { t } from '../../i18n/translate';
import type { ChatJoin, ChatMute, CoopMember, CoopMessage, SectorRegisterEntry, UserAccount, WarningItem } from '../../types';
import { CARD_CLASS, PRIMARY_BUTTON, SECONDARY_BUTTON } from '../coop/CoopUi';
import type { ChatDraft } from './ChatComposer';
import { ChatAvatar, MessageLine, RiskMark, warningTitle } from './ChatParts';
import { ChatThread, channelLine } from './ChatThread';

export interface ChatViewProps {
  viewer: ChatViewer;
  store: ChatStore;
  joins: ChatJoin[];
  mutes: ChatMute[];
  coopMembers: CoopMember[];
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
  onRemove: (bubble: ChatBubble) => void;
  onReport: (bubble: ChatBubble) => void;
  onKeep: (bubble: ChatBubble) => void;
  onMute: (chatId: string, personId: string, name: string) => void;
  /** Chats this person silenced: no number on the menu. */
  silenced: string[];
  onSilence: (chatId: string) => void;
  onJoin: (sector: string) => void;
  onLeave: (sector: string) => void;
  onOpenWarning: (w: WarningItem) => void;
  onOpenReceipt: (m: CoopMessage) => void;
  onOpenWarnings?: () => void;
}

const CIRCLE_SECTORS = [ALL_SECTORS, ...MUSANZE_RECORD.allSectors];

/**
 * Messages: the people you can write to on the left, grouped by who they are (sector groups, the
 * officer, the cooperative), and the open chat on the right. With no chat open, the right side says
 * what is new and which warnings your groups are about. On a small screen and in the phone frame the
 * open chat covers the list.
 */
export const ChatView: React.FC<ChatViewProps> = ({
  viewer,
  store,
  joins,
  mutes,
  coopMembers,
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
  onRemove,
  onReport,
  onKeep,
  onMute,
  silenced,
  onSilence,
  onJoin,
  onLeave,
  onOpenWarning,
  onOpenReceipt,
  onOpenWarnings,
}) => {
  const isOfficer = viewer.role === 'officer';
  const { chatMessages } = store;
  const [chosenId, setOpenId] = useState<string | null>(initialChatId ?? null);
  const [replyFromNews, setReplyFromNews] = useState<string | undefined>();
  const [search, setSearch] = useState('');
  const [showQuiet, setShowQuiet] = useState(false);
  const [onlyNew, setOnlyNew] = useState(false);
  const [joining, setJoining] = useState(false); // the list of groups to join covers the chats
  const [picking, setPicking] = useState<string[] | null>(null); // sectors ticked for a new news message

  const rows = useMemo(
    () => computeChatRows(viewer, store, readNotificationIds),
    [viewer, store, readNotificationIds]
  );
  // A group is open only to its members (also after leaving it in another tab)
  const openId = chosenId && (isOfficer || rows.some((r) => r.id === chosenId)) ? chosenId : null;
  const bubbles = useMemo(() => (openId ? chatBubbles(openId, store) : []), [openId, store]);
  const unreadHere = bubbles.filter((b) => isBubbleUnread(b, viewer, readNotificationIds)).length;
  useEffect(() => {
    if (openId && unreadHere > 0) onRead(openId);
    // onRead is a new function on every render; the count is what matters
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [openId, unreadHere]);

  const open = (id: string, replyTo?: string) => {
    setReplyFromNews(replyTo);
    setPicking(null);
    setJoining(false);
    setOpenId(id);
  };
  const newsReads = (m: CoopMessage) => (m.appReads ?? 0) + (readNotificationIds.includes(newsNotificationId(m.id)) ? 1 : 0);
  const officerName = OFFICER_DATA.profile.fullName;
  const n = (x: number) => x.toLocaleString('en-US');

  const titleOf = (id: string) => {
    const target = chatTarget(id);
    if (chatKind(id) === 'group') return `${target} farmers`;
    if (chatKind(id) === 'coop') return target;
    if (chatKind(id) === 'news') return newsSectors(id).includes(ALL_SECTORS) ? 'News for all of Musanze' : `${newsSectors(id).join(', ')} news`;
    return isOfficer ? chatContact(id, chatMessages, accounts).name : officerName;
  };

  // ------------------------------------------------------------------ an open chat
  const openChat = (openId: string) => {
    const kind = chatKind(openId);
    const target = chatTarget(openId);
    const contact = kind === 'private' && isOfficer ? chatContact(openId, chatMessages, accounts) : undefined;
    const subtitle =
      kind === 'group'
        ? `${n(groupSize(register, target, joins))} members · everyone can write`
        : kind === 'coop'
        ? `${n(coopChatSize(coopMembers))} members · your cooperative's group`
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
        <ChatThread
          key={openId}
          chatId={openId}
          viewerId={viewer.id}
          isOfficer={isOfficer}
          isModerator={isModerator(viewer, openId)}
          title={titleOf(openId)}
          subtitle={subtitle}
          sector={kind === 'group' ? target : kind === 'news' ? newsSectors(openId)[0] : ''}
          smsPhone={contact?.smsPhone}
          bubbles={bubbles}
          findBubble={(id) => findChatBubble(id, store)}
          canWrite={canWrite}
          emptyText={
            kind === 'group'
              ? `No questions yet. Farmers in ${target} can ask and answer here.`
              : kind === 'coop'
              ? 'No messages yet.'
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
          besideList={!onClosePhone}
          silenced={silenced.includes(openId)}
          onSilence={() => onSilence(openId)}
          onSend={(draft) => onSend(openId, draft)}
          onSendNews={(words) => onSendNews(newsSectors(openId), words)}
          onAnswerPrivately={(id) => open(`private:${viewer.id}`, id)}
          onCheck={onCheck}
          onRemove={onRemove}
          onReport={onReport}
          onKeep={onKeep}
          mutes={mutes.filter((m) => m.chatId === openId)}
          onMute={(personId, name) => onMute(openId, personId, name)}
          onLeave={kind === 'group' && !isOfficer ? () => onLeave(target) : undefined}
          warnings={store.warnings}
          pinned={pinnedWarnings(openId, store.warnings)}
          onOpenWarning={onOpenWarning}
          newsReads={newsReads}
          onOpenReceipt={onOpenReceipt}
          onOpenWarnings={onOpenWarnings}
        />
    );
  };

  // ------------------------------------------------------------------ choose sectors for news
  const sectorPicker = (picking: string[]) => {
    const toggle = (s: string) =>
      setPicking((prev) => {
        const now = prev ?? [];
        if (s === ALL_SECTORS) return now.includes(s) ? [] : [s];
        const rest = now.filter((x) => x !== ALL_SECTORS);
        return rest.includes(s) ? rest.filter((x) => x !== s) : [...rest, s];
      });
    return (
      <>
        <header className="flex-shrink-0 flex items-center gap-3 px-3 py-3 border-b border-[rgba(31,74,52,0.10)]">
          <button type="button" onClick={() => setPicking(null)} aria-label="Back to all chats" className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-[#E4ECDB] cursor-pointer">
            <ArrowLeft className="w-5 h-5" strokeWidth={2} />
          </button>
          <div>
            <h2 className="text-[17px] font-semibold text-[#17271D] leading-tight">Who gets the news?</h2>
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
      </>
    );
  };

  // ------------------------------------------------------------------ the list
  // Groups this person is not in yet: their own sector first, the others behind a button
  const notJoined = isOfficer ? [] : MUSANZE_RECORD.allSectors.filter((s) => !viewer.joined.includes(s));
  const ownToJoin = notJoined.filter((s) => s === viewer.sector);
  const othersToJoin = notJoined.filter((s) => s !== viewer.sector);
  const joinRow = (s: string) => (
    <li key={s} className="flex items-center gap-3 p-3 rounded-[14px] border border-[rgba(31,74,52,0.10)] bg-white">
      <ChatAvatar kind="group" sector={s} size={48} />
      <span className="flex-1 min-w-0">
        <span className="block text-[15.5px] font-medium text-[#17271D] leading-tight">{s} farmers</span>
        <span className="block mt-0.5 text-[14px] text-[#5B665E]">{n(groupSize(register, s, joins))} members</span>
        {s === viewer.sector && <span className="block text-[14px] text-[#5B665E]">Your sector</span>}
      </span>
      <button
        type="button"
        onClick={() => {
          onJoin(s);
          open(`group:${s}`);
        }}
        aria-label={`Join ${s} farmers`}
        className={s === viewer.sector ? PRIMARY_BUTTON : SECONDARY_BUTTON}
      >
        Join
      </button>
    </li>
  );
  const query = search.trim().toLowerCase();
  const matches = (r: ChatRow) => titleOf(r.id).toLowerCase().includes(query) || t(titleOf(r.id)).toLowerCase().includes(query);
  const shown = rows.filter((r) => (!query || matches(r)) && (!onlyNew || r.unread > 0 || r.id === openId));
  const newCount = rows.reduce((sum, r) => sum + r.unread, 0);

  const row = (r: ChatRow) => {
    const last = r.last;
    const target = chatTarget(r.id);
    const mine = last && !last.isWarning && (last.news ? isOfficer : last.senderId === viewer.id);
    const chosen = r.id === openId;
    const warning = pinnedWarnings(r.id, store.warnings)[0];
    return (
      <li key={r.id}>
        <button
          type="button"
          onClick={() => open(r.id)}
          aria-current={chosen || undefined}
          className={`w-full flex items-start gap-3 p-3 rounded-[14px] border text-left cursor-pointer transition-colors ${
            chosen ? 'bg-[#E4ECDB]/70 border-[#1F4A34]' : 'bg-white border-[rgba(31,74,52,0.10)] hover:border-[#1F4A34]/50'
          }`}
        >
          <ChatAvatar kind={r.kind === 'private' ? 'person' : r.kind} name={titleOf(r.id)} officer={r.kind === 'private' && !isOfficer} sector={r.kind === 'private' ? '' : target} size={48} />
          <span className="flex-1 min-w-0">
            <span className="flex items-start justify-between gap-2">
              <span className="text-[15.5px] font-semibold text-[#17271D] leading-snug">{titleOf(r.id)}</span>
              {warning && <RiskMark level={warning.severity} />}
            </span>
            <span className="mt-0.5 flex gap-1 text-[14px] text-[#5B665E]">
              {!last ? (
                <span>
                  {r.kind === 'private' ? 'Write to your agricultural officer.' : r.kind === 'news' ? 'No news yet.' : isOfficer ? 'No questions yet.' : 'Ask the farmers near you.'}
                </span>
              ) : (
                <>
                  {mine ? <span className="flex-shrink-0">You:</span> : (r.kind === 'group' || r.kind === 'coop') && <span lang="und" className="flex-shrink-0">{reportNameOf(last.senderName)}:</span>}
                  <MessageLine message={last} warning={store.warnings.find((w) => w.id === last.warningId)} className="truncate min-w-0" />
                </>
              )}
            </span>
            {last && (
              <span className="mt-1 flex items-center gap-2 text-[13px] text-[#5B665E] tabular-nums">
                <span>{chatTime(last.sentAt)}</span>
                {r.unread > 0 && <span className="px-2 py-0.5 rounded-full bg-[#1F4A34] text-white text-[12px] font-semibold">{r.unread} new</span>}
                {silenced.includes(r.id) && <BellOff role="img" aria-label="Silenced" className="w-4 h-4" strokeWidth={1.75} />}
              </span>
            )}
          </span>
        </button>
      </li>
    );
  };

  // Who you can write to, in the order each person needs them
  const groupRows = shown.filter((r) => r.kind === 'group');
  const privateRows = shown.filter((r) => r.kind === 'private');
  const newsRows = shown.filter((r) => r.kind === 'news');
  const sections: { title: string; rows: ChatRow[] }[] = isOfficer
    ? [
        { title: 'Farmers who wrote to you', rows: privateRows },
        { title: 'Sector groups', rows: groupRows.filter((r) => r.last || query) },
        { title: 'Your news', rows: newsRows },
      ]
    : [
        { title: 'Sector groups', rows: groupRows },
        { title: 'Your officer', rows: [...privateRows, ...newsRows] },
        { title: 'Your cooperative', rows: shown.filter((r) => r.kind === 'coop') },
      ];
  const quiet = isOfficer && !query && !onlyNew ? groupRows.filter((r) => !r.last) : [];
  const showJoin = !query && !onlyNew && notJoined.length > 0;

  const canAdd = isOfficer ? canWrite : notJoined.length > 0;
  const addLabel = isOfficer ? 'Write news' : 'Join a group';
  const add = () => (isOfficer ? setPicking([]) : setJoining(true));

  const chatList = (
    <>
      <header className="flex-shrink-0 p-4 pb-3 space-y-3">
        <div className="flex items-center gap-2">
          {onClosePhone && (
            <button type="button" onClick={onClosePhone} aria-label="Back to the app" className="w-10 h-10 -ml-2 rounded-full flex items-center justify-center hover:bg-[#E4ECDB] cursor-pointer">
              <ArrowLeft className="w-5 h-5" strokeWidth={2} />
            </button>
          )}
          <h1 className="flex-1 min-w-0 text-[22px] font-semibold text-[#17271D] leading-tight">Messages</h1>
          {canAdd && (
            <button type="button" onClick={add} className={PRIMARY_BUTTON}>
              {isOfficer ? <Megaphone className="w-4 h-4" strokeWidth={1.75} /> : <Plus className="w-4 h-4" strokeWidth={2} />}
              <span>{addLabel}</span>
            </button>
          )}
        </div>
        <div className="relative">
          <Search className="absolute left-4 top-[13px] w-4 h-4 text-[#5B665E]" strokeWidth={1.75} />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={isOfficer ? 'Search a sector or a farmer' : 'Search your chats'}
            aria-label={isOfficer ? 'Search a sector or a farmer' : 'Search your chats'}
            className="w-full h-11 pl-11 pr-11 rounded-full bg-white border border-[rgba(31,74,52,0.18)] text-[14px] placeholder:text-[#5B665E] focus:outline-none focus:border-[#1F4A34]"
          />
          {search && (
            <button type="button" onClick={() => setSearch('')} aria-label="Clear the search" className="absolute right-2 top-1.5 w-8 h-8 rounded-full flex items-center justify-center cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      </header>
      <div className="flex-1 overflow-y-auto px-4 pb-4 space-y-5">
        {(newCount > 0 || onlyNew) && (
          <label className="flex items-center gap-2.5 text-[14px] text-[#17271D] cursor-pointer">
            <input type="checkbox" checked={onlyNew} onChange={(e) => setOnlyNew(e.target.checked)} className="w-5 h-5 accent-[#1F4A34]" />
            <span>Show only what is new</span>
          </label>
        )}
        {sections.map(
          ({ title, rows: list }) =>
            (list.length > 0 || (title === 'Sector groups' && (showJoin || quiet.length > 0))) && (
              <section key={title}>
                <h2 className="mb-2 text-[15px] font-semibold text-[#17271D]">{title}</h2>
                <ul className="space-y-2">
                  {title === 'Sector groups' && showJoin && ownToJoin.map(joinRow)}
                  {list.map(row)}
                  {title === 'Sector groups' && showQuiet && quiet.map(row)}
                </ul>
                {title === 'Sector groups' && showJoin && othersToJoin.length > 0 && (
                  <button type="button" onClick={() => setJoining(true)} className="mt-1 py-2 inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#1F4A34] hover:underline cursor-pointer">
                    <span>See {othersToJoin.length} other sectors</span>
                    <ArrowRight className="w-4 h-4" strokeWidth={1.75} />
                  </button>
                )}
                {title === 'Sector groups' && quiet.length > 0 && (
                  <button type="button" onClick={() => setShowQuiet((v) => !v)} aria-expanded={showQuiet} className="mt-1 py-2 inline-flex items-center gap-1.5 text-[14px] font-semibold text-[#1F4A34] cursor-pointer">
                    <span>{showQuiet ? 'Hide the quiet groups' : `Show ${quiet.length} quiet groups`}</span>
                    <ChevronDown className={`w-4 h-4 transition-transform ${showQuiet ? 'rotate-180' : ''}`} />
                  </button>
                )}
              </section>
            )
        )}
        {shown.length === 0 && <p className="py-6 text-center text-[14px] text-[#5B665E]">{query ? `Nothing found for “${search}”.` : 'You have read everything.'}</p>}
        {viewer.role === 'farmer' && !viewer.sector && <p className="text-[14px] text-[#5B665E]">Add your farm in Settings to see your sector's group first.</p>}
      </div>
    </>
  );

  const joinList = (
    <>
      <header className="flex-shrink-0 flex items-center gap-3 px-3 py-3 border-b border-[rgba(31,74,52,0.10)]">
        <button type="button" onClick={() => setJoining(false)} aria-label="Back to all chats" className="w-10 h-10 rounded-full flex items-center justify-center hover:bg-[#E4ECDB] cursor-pointer flex-shrink-0">
          <ArrowLeft className="w-5 h-5" strokeWidth={2} />
        </button>
        <div>
          <h2 className="text-[17px] font-semibold text-[#17271D] leading-tight">Groups you can join</h2>
          <p className="text-[13px] text-[#5B665E]">Each sector has one group. You can be in more than one.</p>
        </div>
      </header>
      <ul className="flex-1 overflow-y-auto p-4 space-y-2">{[...ownToJoin, ...othersToJoin].map(joinRow)}</ul>
    </>
  );

  // ------------------------------------------------------------------ no chat open: what is new, and the warnings your groups are about
  const mySectors = isOfficer ? MUSANZE_RECORD.allSectors : viewer.joined;
  const warningsHere = store.warnings.filter((w) => w.status === 'Active' && mySectors.some((s) => warningCoversSector(w, s)));
  const HERO_BUTTON = 'inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white text-[#17271D] text-[14px] font-semibold hover:bg-[#F4F6EF] shadow-xs cursor-pointer';
  const home = (
    <div className="flex-1 overflow-y-auto space-y-5">
      <section className="relative rounded-[16px] overflow-hidden bg-[#1F4A34] text-white shadow-[0_2px_12px_rgba(31,74,52,0.08)]">
        <img src={heroImg} alt="" className="absolute inset-0 w-full h-full object-cover" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#1F4A34]/95 via-[#1F4A34]/80 to-[#1F4A34]/20" />
        <div className="relative p-6 md:p-7">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-[12px] font-medium">
            <MessageSquare className="w-3.5 h-3.5" strokeWidth={2} />
            <span>Messages</span>
          </span>
          <h2 className="mt-3 text-[26px] font-normal leading-tight">
            {newCount === 0 ? 'You have read everything.' : newCount === 1 ? 'You have 1 new message.' : `You have ${newCount} new messages.`}
          </h2>
          <p className="mt-2 text-[16px] text-white/90 leading-snug">
            {isOfficer
              ? 'Send news to farmers and answer their questions.'
              : viewer.role === 'cooperative'
              ? 'Write to your members, and join the groups of their sectors.'
              : 'Ask the farmers in your groups, or write to your officer.'}
          </p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            {viewer.role === 'farmer' && (
              <button type="button" onClick={() => open(`private:${viewer.id}`)} className={HERO_BUTTON}>
                <UserRound className="w-4 h-4 text-[#1F4A34]" strokeWidth={1.75} />
                <span>Write to your officer</span>
              </button>
            )}
            {viewer.role === 'cooperative' && (
              <button type="button" onClick={() => open(COOP_CHAT)} className={HERO_BUTTON}>
                <Handshake className="w-4 h-4 text-[#1F4A34]" strokeWidth={1.75} />
                <span>Write to your members</span>
              </button>
            )}
            {isOfficer && onOpenWarnings && (
              <button type="button" onClick={onOpenWarnings} className={HERO_BUTTON}>
                <AlertTriangle className="w-4 h-4 text-[#1F4A34]" strokeWidth={1.75} />
                <span>Issue a warning</span>
              </button>
            )}
          </div>
        </div>
      </section>
      {warningsHere.length > 0 && (
        <section>
          <h2 className="text-[19px] font-semibold text-[#17271D]">Warnings in your groups</h2>
          <p className="text-[14px] text-[#5B665E]">Open a group to ask or answer about them.</p>
          <ul className="mt-3 space-y-3">
            {warningsHere.map((w) => (
              <li key={w.id} className={`${CARD_CLASS} p-4 flex items-start gap-4`}>
                <img src={alertImage(w)} alt="" className="w-20 h-20 rounded-[12px] object-cover flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-[16px] font-semibold text-[#17271D] leading-snug">{warningTitle(w)}</h3>
                    <RiskMark level={w.severity} />
                  </div>
                  <p className="mt-0.5 text-[14px] text-[#17271D] leading-snug">{w.farmerAction ?? w.recommendedActions[0]}</p>
                  <div className="mt-2.5 flex flex-wrap gap-2">
                    {mySectors.filter((s) => warningCoversSector(w, s)).slice(0, 4).map((s) => (
                      <button key={s} type="button" onClick={() => open(`group:${s}`)} className={SECONDARY_BUTTON}>
                        <Users className="w-4 h-4" strokeWidth={1.75} />
                        <span>{s} farmers</span>
                      </button>
                    ))}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );

  const left = picking ? sectorPicker(picking) : joining ? joinList : chatList;
  const showsChat = openId && !picking && !joining;
  if (onClosePhone) {
    return <div className="relative flex flex-col h-full w-full bg-[#F4F6EF] overflow-hidden">{showsChat ? openChat(openId) : left}</div>;
  }
  return (
    <div className="w-full h-[calc(100vh-216px)] min-h-[520px] flex gap-5">
      <section aria-label="Chats" className={`${CARD_CLASS} ${showsChat ? 'hidden lg:flex' : 'flex'} w-full lg:w-[370px] flex-shrink-0 flex-col min-h-0 overflow-hidden`}>
        {left}
      </section>
      <section
        aria-label="Open chat"
        className={`${showsChat ? 'flex' : 'hidden lg:flex'} relative flex-1 min-w-0 min-h-0 flex-col ${openId ? `${CARD_CLASS} overflow-hidden` : ''}`}
      >
        {openId ? openChat(openId) : home}
      </section>
    </div>
  );
};
