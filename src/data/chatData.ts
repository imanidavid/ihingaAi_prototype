import { ChatJoin, ChatMessage, CoopMember, CoopMessage, SectorRegisterEntry, UserAccount, WarningItem } from '../types';
import {
  COOPERATIVE_DATA,
  CROP_IMAGES,
  MUSANZE_RECORD,
  RISK_LEVEL_ORDER,
  NOW_DATE,
  OFFICER_DATA,
  SMS_REPLIES,
  alertsHeroImg,
  computeChannelSplit,
  daysBeforeNow,
  farmlandImg,
  forecastHeroImg,
  formatDayShort,
  heroImg,
  messageReachesSector,
  registeredFarmers,
  stampSortKey,
  totalRegisteredFarmers,
  warningCoversSector,
} from './musanzeData';

// =========================================================================
// MESSAGES — four kinds of chat:
//  - 'group:<sector>'    everyone who joined writes; the officer checks answers, removes messages and mutes people
//  - 'coop:<name>'       the members of a cooperative; its leader removes messages and mutes people
//  - 'news:<sectors>'    only the officer writes (store field `messages`); a farmer answers privately
//  - 'private:<farmer>'  one farmer and the officer
// Groups and private chats are the store field `chatMessages`; who joined a sector's group is `chatJoins`.
// A warning for a sector appears in its group by itself, read from `warnings` (it is not copied).
// =========================================================================
export const ALL_SECTORS = 'All sectors';
export const SMS_LIMIT = 160;

const JB = { senderId: 'acc-farmer-jb', senderName: 'Jean-Baptiste Ndayisaba', senderRole: 'farmer' as const };
const CLAUDINE = { senderId: 'acc-officer-claudine', senderName: OFFICER_DATA.profile.fullName, senderRole: 'officer' as const };
const ALINE = { senderId: 'acc-coop-aline', senderName: 'Aline Uwimana', senderRole: 'cooperative' as const };
const member = (senderId: string, senderName: string) => ({ senderId, senderName, senderRole: 'farmer' as const });
const ODETTE = member('mem-odette', 'Odette Mukeshimana');
const JEAN_CLAUDE = member('mem-jean-claude', 'Jean Claude Niyonsaba');
const EMMANUEL = member('mem-emmanuel', 'Emmanuel Habimana');
const JOSIANE = member('mem-josiane', 'Josiane Uwamariya');
const THERESE = member('mem-therese', 'Therese Mukamugema');
const MARIE = member('acc-farmer-marie', 'Marie Uwase');
const PATRICK = member('mem-patrick', 'Patrick Tuyisenge');

export const COOP_CHAT = `coop:${COOPERATIVE_DATA.cooperativeName}`;

export const INITIAL_CHAT_JOINS: ChatJoin[] = [
  { accountId: JB.senderId, sector: 'Kinigi' },
  { accountId: MARIE.senderId, sector: 'Busogo' },
];

const ericSms = SMS_REPLIES.find((r) => r.id === 'sms-4')!;

export const INITIAL_CHAT_MESSAGES: ChatMessage[] = [
  // Jean-Baptiste and the officer: he answered her news of 26/09 privately
  {
    id: 'chat-jb-1', chatId: `private:${JB.senderId}`, ...JB, sentAt: '26/09/2026 10:05', replyTo: 'msg-officer-1',
    text: 'My drains are full of soil. Do I clean them before the rain?',
    textRw: "Imiyoboro yanjye yuzuye itaka. Nyisukure mbere y'imvura?",
    readBy: [JB.senderId, CLAUDINE.senderId],
  },
  {
    id: 'chat-jb-2', chatId: `private:${JB.senderId}`, ...CLAUDINE, sentAt: '26/09/2026 10:20', replyTo: 'chat-jb-1',
    text: 'Yes, clean them today. Start with the top terrace.',
    textRw: 'Yego, yisukure uyu munsi. Hera ku materasi yo hejuru.',
    readBy: [JB.senderId, CLAUDINE.senderId],
  },
  // Kinigi farmers
  {
    id: 'chat-kin-1', chatId: 'group:Kinigi', ...ODETTE, sentAt: '27/09/2026 17:20', photo: CROP_IMAGES['Irish Potato'],
    text: 'My potatoes look like this. Is it time to put soil around the stems?',
    textRw: "Ibirayi byanjye bimeze gutya. Ese igihe cyo kubisukira kirageze?",
    readBy: [JB.senderId, CLAUDINE.senderId], otherReads: 44,
  },
  {
    id: 'chat-kin-2', chatId: 'group:Kinigi', ...JEAN_CLAUDE, sentAt: '27/09/2026 17:48', replyTo: 'chat-kin-1',
    text: 'Yes. I did mine when they were as high as my hand.',
    textRw: 'Yego. Ibyanjye nabisukiye bireshya n’ikiganza cyanjye.',
    checkedBy: CLAUDINE.senderName, readBy: [JB.senderId, CLAUDINE.senderId], otherReads: 41,
  },
  {
    id: 'chat-kin-3', chatId: 'group:Kinigi', ...EMMANUEL, sentAt: '28/09/2026 13:12',
    text: 'Heavy rain comes tomorrow. Can I spray my potatoes tomorrow morning?',
    textRw: 'Ejo hazagwa imvura nyinshi. Nshobora gutera umuti ku birayi ejo mu gitondo?',
    readBy: [], otherReads: 23,
  },
  {
    id: 'chat-kin-4', chatId: 'group:Kinigi', ...ODETTE, sentAt: '28/09/2026 13:31', replyTo: 'chat-kin-3',
    text: 'Yes, spray in the rain. Wet leaves hold the spray better.',
    textRw: 'Yego, tera umuti mu mvura. Amababi atose afata umuti neza.',
    readBy: [], otherReads: 17,
  },
  {
    id: 'chat-kin-5', chatId: 'group:Kinigi', ...JEAN_CLAUDE, sentAt: '28/09/2026 13:40', replyTo: 'chat-kin-3',
    text: 'Not tomorrow. The rain will wash it off. I spray today.',
    textRw: 'Si ejo. Imvura izawumanura. Njye ndatera uyu munsi.',
    readBy: [], otherReads: 12,
  },
  // Muhoza farmers
  {
    id: 'chat-muh-1', chatId: 'group:Muhoza', ...JOSIANE, sentAt: '28/09/2026 09:10',
    text: 'The lower leaves of my potatoes have dark spots. What is it?',
    textRw: "Amababi yo hasi y'ibirayi byanjye afite ibidomo byijimye. Ni iki?",
    readBy: [CLAUDINE.senderId], otherReads: 31,
  },
  {
    id: 'chat-muh-2', chatId: 'group:Muhoza', ...THERESE, sentAt: '28/09/2026 09:26', replyTo: 'chat-muh-1',
    text: 'I had that last season. I took out the sick leaves and it slowed down.',
    textRw: 'Nabibonye igihembwe gishize. Nakuyemo amababi arwaye biragabanuka.',
    checkedBy: CLAUDINE.senderName, readBy: [CLAUDINE.senderId], otherReads: 28,
  },
  {
    id: 'chat-muh-3', chatId: 'group:Muhoza', ...CLAUDINE, sentAt: '28/09/2026 09:41', replyTo: 'chat-muh-1',
    text: 'It may be late blight. Take out the sick leaves and send me a report with a photo.',
    textRw: 'Bishobora kuba ari milidiyu. Kuramo amababi arwaye kandi unyoherereze raporo iriho ifoto.',
    readBy: [CLAUDINE.senderId], otherReads: 29,
  },
  // Busogo farmers
  {
    id: 'chat-bus-1', chatId: 'group:Busogo', ...MARIE, sentAt: '26/09/2026 18:05',
    text: 'Where can I get good seed potatoes for Season B?',
    textRw: "Nakura he imbuto nziza y'ibirayi y'igihembwe cya B?",
    readBy: [CLAUDINE.senderId, MARIE.senderId], otherReads: 38,
  },
  {
    id: 'chat-bus-2', chatId: 'group:Busogo', ...PATRICK, sentAt: '26/09/2026 18:22', replyTo: 'chat-bus-1',
    text: 'The cooperative takes seed orders on Monday 05/10.',
    textRw: 'Koperative yakira abatumiza imbuto ku wa mbere 05/10.',
    readBy: [CLAUDINE.senderId, MARIE.senderId], otherReads: 35,
  },
  // The cooperative
  {
    id: 'chat-coop-1', chatId: COOP_CHAT, ...ALINE, sentAt: '27/09/2026 16:10',
    text: 'Bring your seed orders to the store on Monday 05/10.',
    textRw: "Muzane ibyo mutumiza by'imbuto ku bubiko ku wa mbere 05/10.",
    readBy: [JB.senderId, MARIE.senderId, ALINE.senderId], otherReads: 14,
  },
  {
    id: 'chat-coop-2', chatId: COOP_CHAT, ...PATRICK, sentAt: '28/09/2026 10:15', replyTo: 'chat-coop-1',
    text: 'Can I bring the order of my neighbour too?',
    textRw: "Nshobora kuzana n'ibyo umuturanyi wanjye atumiza?",
    readBy: [JB.senderId], otherReads: 9,
  },
  // Eric has no app: his question came by SMS (the same record as SMS_REPLIES)
  {
    id: `chat-${ericSms.id}`, chatId: 'private:mem-eric', senderId: 'mem-eric', senderName: ericSms.fromName, senderRole: 'farmer',
    sentAt: ericSms.at, text: ericSms.text, textRw: 'Nshobora gutera umuti ku wa gatatu mu gitondo?', smsReplyId: ericSms.id, readBy: [],
  },
];

// ---------------------------------------------------------------------------
export type ChatKind = 'group' | 'coop' | 'news' | 'private';
export const chatKind = (chatId: string) => chatId.slice(0, chatId.indexOf(':')) as ChatKind;
export const chatTarget = (chatId: string) => chatId.slice(chatId.indexOf(':') + 1);
export const newsChatId = (sectors: string[]) => `news:${sectors.join('|')}`;
export const newsSectors = (chatId: string) => chatTarget(chatId).split('|');
export const newsNotificationId = (messageId: string) => `coop-msg-${messageId}`;

/** The stored records the chats are read from. */
export interface ChatStore {
  messages: CoopMessage[];
  chatMessages: ChatMessage[];
  warnings: WarningItem[];
}

/** People in a sector's group: the sample members, plus and minus who joined and left since. */
export const groupSize = (register: SectorRegisterEntry[], sector: string, joins: ChatJoin[]) => {
  const inSector = (rows: ChatJoin[]) => rows.filter((j) => j.sector === sector).length;
  return computeChannelSplit(registeredFarmers(register, sector)).inApp + inSector(joins) - inSector(INITIAL_CHAT_JOINS);
};

/** Members of the cooperative who use the app. */
export const coopChatSize = (members: CoopMember[]) => computeChannelSplit(members.length).inApp;

/** Everyone the officer's news to these sectors goes to. */
export const newsAudience = (register: SectorRegisterEntry[], sectors: string[]) =>
  sectors.includes(ALL_SECTORS)
    ? totalRegisteredFarmers(register)
    : sectors.reduce((sum, s) => sum + registeredFarmers(register, s), 0);

const SECTOR_PHOTOS = [heroImg, CROP_IMAGES['Irish Potato'], farmlandImg, alertsHeroImg, CROP_IMAGES.Maize, forecastHeroImg, CROP_IMAGES['Climbing Beans']];
/** The round picture of a sector's chats (decoration only). */
export const sectorPhoto = (sector: string, kind: 'group' | 'news') =>
  SECTOR_PHOTOS[(MUSANZE_RECORD.allSectors.indexOf(sector) + (kind === 'news' ? 3 : 1)) % SECTOR_PHOTOS.length];

/** Who is looking at Messages. */
export interface ChatViewer {
  id: string;
  name: string;
  role: 'farmer' | 'officer' | 'cooperative';
  /** Their own sector ('' when the farm is not added yet, and for the officer). */
  sector: string;
  /** Sector groups they joined. The officer is in all of them. */
  joined: string[];
  /** Member or leader of the cooperative: they have its group. */
  inCoop: boolean;
}

/** One bubble on screen, from a chat message, the officer's news or a warning for the sector. */
export interface ChatBubble extends ChatMessage {
  news?: CoopMessage;
  /** The warning itself: it came by itself, nobody wrote it. */
  isWarning?: boolean;
}

/** The officer keeps the sector groups in order, the cooperative leader their own group. */
export const isModerator = (viewer: ChatViewer, chatId: string) =>
  (viewer.role === 'officer' && chatKind(chatId) === 'group') || (viewer.role === 'cooperative' && chatKind(chatId) === 'coop');

const newsStamp = (sentAt: string) => (/^\d{2}\/\d{2} /.test(sentAt) ? `${sentAt.slice(0, 5)}/${NOW_DATE.getFullYear()}${sentAt.slice(5)}` : sentAt);

const newsBubble = (m: CoopMessage): ChatBubble => ({
  id: m.id,
  chatId: 'news:',
  senderId: m.senderRole ?? 'officer',
  senderName: m.senderName,
  senderRole: 'officer',
  text: m.messageEn,
  textRw: m.messageRw,
  sentAt: newsStamp(m.sentAt),
  readBy: [],
  news: m,
});

export const warningNotificationId = (warningId: string) => `warning-${warningId}`;

const warningBubble = (w: WarningItem): ChatBubble => ({
  id: warningNotificationId(w.id),
  chatId: 'group:',
  ...CLAUDINE,
  text: '',
  warningId: w.id,
  sentAt: newsStamp(w.issuedAt!),
  readBy: [],
  isWarning: true,
});

/** Active warnings on top of a sector's group, the most serious first. */
export const pinnedWarnings = (chatId: string, warnings: WarningItem[]) =>
  chatKind(chatId) !== 'group'
    ? []
    : warnings
        .filter((w) => w.status === 'Active' && warningCoversSector(w, chatTarget(chatId)))
        .sort((a, b) => RISK_LEVEL_ORDER.indexOf(b.severity) - RISK_LEVEL_ORDER.indexOf(a.severity));

/** The bubbles of one chat, oldest first. News opened for some sectors shows what reached all of them. */
export function chatBubbles(chatId: string, { messages, chatMessages, warnings }: ChatStore): ChatBubble[] {
  const kind = chatKind(chatId);
  const rows: ChatBubble[] =
    kind === 'news'
      ? messages
          .filter((m) => newsSectors(chatId).every((s) => (s === ALL_SECTORS ? m.sectors.includes(s) : messageReachesSector(m, s))))
          .map(newsBubble)
          .reverse()
      : [
          ...(kind === 'group' ? warnings.filter((w) => w.issuedAt && warningCoversSector(w, chatTarget(chatId))).map(warningBubble) : []),
          ...chatMessages.filter((m) => m.chatId === chatId),
        ];
  return rows.map((m, i) => ({ m, i })).sort((a, b) => stampSortKey(a.m.sentAt) - stampSortKey(b.m.sentAt) || a.i - b.i).map((x) => x.m);
}

/** Any message by id: in a chat, the officer's news (a private answer can quote it) or a warning. */
export function findChatBubble(id: string, { messages, chatMessages, warnings }: ChatStore): ChatBubble | undefined {
  const news = messages.find((m) => m.id === id);
  const warning = warnings.find((w) => w.issuedAt && warningNotificationId(w.id) === id);
  return chatMessages.find((m) => m.id === id) ?? (news && newsBubble(news)) ?? (warning && warningBubble(warning));
}

/** The bell id that marks this bubble as read (news and warnings are read once, in the bell or here). */
export const bubbleNotificationId = (b: ChatBubble) => (b.news ? newsNotificationId(b.id) : b.isWarning ? b.id : undefined);

export function isBubbleUnread(b: ChatBubble, viewer: ChatViewer, readNotificationIds: string[]): boolean {
  const bellId = bubbleNotificationId(b);
  if (bellId) return viewer.role !== 'officer' && !readNotificationIds.includes(bellId);
  return b.senderId !== viewer.id && !b.removedBy && !b.readBy.includes(viewer.id);
}

export interface ChatContact {
  name: string;
  sector: string;
  /** Set when this farmer has no app: answers go to this number by SMS. */
  smsPhone?: string;
}

/** The farmer of a private chat, as the officer sees them. */
export function chatContact(chatId: string, chatMessages: ChatMessage[], accounts: UserAccount[]): ChatContact {
  const id = chatTarget(chatId);
  const account = accounts.find((a) => a.id === id);
  const first = chatMessages.find((m) => m.chatId === chatId && m.senderId === id);
  const sms = SMS_REPLIES.find((r) => r.id === first?.smsReplyId);
  return {
    name: account?.fullName ?? first?.senderName ?? '',
    sector: account?.farmerDetails?.sector ?? sms?.sector ?? '',
    smsPhone: sms?.phone,
  };
}

export interface ChatRow {
  id: string;
  kind: ChatKind;
  last?: ChatBubble;
  unread: number;
}

/**
 * The chats a person has, latest first. A farmer has the sector groups they joined, their cooperative's
 * group, their sector's news and the officer. The officer has every sector group, the news they sent and
 * every farmer who wrote.
 */
export function computeChatRows(viewer: ChatViewer, store: ChatStore, readNotificationIds: string[]): ChatRow[] {
  const ids =
    viewer.role === 'officer'
      ? [
          ...MUSANZE_RECORD.allSectors.map((s) => `group:${s}`),
          ...new Set(store.messages.map((m) => newsChatId(m.sectors))),
          ...new Set(store.chatMessages.map((m) => m.chatId).filter((id) => chatKind(id) === 'private')),
        ]
      : [
          ...viewer.joined.map((s) => `group:${s}`),
          ...(viewer.inCoop ? [COOP_CHAT] : []),
          ...(viewer.role === 'farmer' ? [...(viewer.sector ? [`news:${viewer.sector}`] : []), `private:${viewer.id}`] : []),
        ];
  return ids
    .map((id) => {
      const bubbles = chatBubbles(id, store);
      return {
        id,
        kind: chatKind(id),
        last: bubbles[bubbles.length - 1],
        unread: bubbles.filter((b) => isBubbleUnread(b, viewer, readNotificationIds)).length,
      };
    })
    .sort((a, b) => stampSortKey(b.last?.sentAt ?? '') - stampSortKey(a.last?.sentAt ?? ''));
}

/** When the last message came: '13:40' today, 'Yesterday', or '26/09'. */
export function chatTime(stamp: string): string {
  const [day, time] = stamp.split(' ');
  const days = daysBeforeNow(day);
  return days < 1 ? time : days === 1 ? 'Yesterday' : day.slice(0, 5);
}

/** The line above the first message of a day. */
export function chatDayLabel(stamp: string): string {
  const day = stamp.split(' ')[0];
  const days = daysBeforeNow(day);
  return days < 1 ? 'Today' : days === 1 ? 'Yesterday' : formatDayShort(day);
}
