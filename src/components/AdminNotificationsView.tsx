import { getLanguage } from '../i18n/translate';
import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  Bell,
  CalendarDays,
  CheckCircle2,
  Clock,
  HelpCircle,
  MessageSquare,
  Pencil,
  Phone,
  PhoneCall,
  Plus,
  Trash2,
  Smartphone,
  UserX,
} from 'lucide-react';
import {
  CoopGroupRecord,
  CoopMeeting,
  CoopMember,
  CoopMessage,
  MessageTemplate,
  RemovedMessage,
  SmsOptOut,
  UserAccount,
  UserProfileSettings,
  VoiceSettings,
  WarningItem,
  WarningReminder,
} from '../types';
import {
  NOW,
  NOW_DATE,
  SCHEDULED_MESSAGES,
  SMS_MAX_CHARS,
  SMS_OPT_OUTS,
  SMS_REPLIES,
  SMS_REPLY_CODES,
  TEMPLATE_BLANKS,
  computeSmsQuestions,
  formatDMY,
  formatDayShort,
  meetingAudienceLabel,
  meetingInviteeCount,
  parseDMY,
  plainWhen,
  rwandaHillsImg,
} from '../data/musanzeData';
import { chatKind, chatTarget } from '../data/chatData';
import { VoiceNote, Words, warningTitle } from './chat/ChatParts';
import { maskPhone } from '../data/rwandaAdminData';
import { PageHero } from './PageHero';
import { PillSelect } from './PillSelect';
import { UnsavedChangesBar } from './admin/UnsavedChangesBar';
import { CARD_CLASS, CoopModal, EmptyState, PRIMARY_BUTTON, SECONDARY_BUTTON, SegmentedTabs, Toggle } from './coop/CoopUi';

type NotifTab = 'messages' | 'farmers' | 'removed' | 'wording';
type SentKind = 'warning' | 'message' | 'meeting';
type Channel = 'SMS' | 'Voice' | 'In-app';

interface SentRow {
  id: string;
  sortKey: number;
  /** Empty for meeting invitations: the meeting does not record when they went out. */
  when: string;
  kind: SentKind;
  title: string;
  audience: string;
  sent: number;
  /** Missing for meeting invitations: their delivery is not recorded. */
  arrived?: Record<Channel, number>;
}

const KIND: Record<SentKind, { label: string; icon: typeof Bell }> = {
  warning: { label: 'Warnings', icon: AlertTriangle },
  message: { label: 'Messages', icon: MessageSquare },
  meeting: { label: 'Meeting invitations', icon: CalendarDays },
};
const CHANNELS: { id: Channel; label: string; icon: typeof Bell }[] = [
  { id: 'SMS', label: 'SMS', icon: Smartphone },
  { id: 'Voice', label: 'Phone calls', icon: PhoneCall },
  { id: 'In-app', label: 'In the app', icon: Bell },
];
const PAGE_SIZE = 6;

const num = (n: number) => n.toLocaleString('en-US');
const plural = (n: number, one: string, many: string) => `${num(n)} ${n === 1 ? one : many}`;
const arrivedTotal = (r: SentRow) => (r.arrived ? CHANNELS.reduce((s, c) => s + r.arrived![c.id], 0) : 0);

/** 'DD/MM HH:MM' or 'DD/MM(/YYYY)' -> sortable number */
const dmKey = (s?: string) => {
  const m = s?.match(/(\d{2})\/(\d{2})(?:\/\d{4})?(?:\s+(\d{2}):(\d{2}))?/);
  return m ? Number(`${m[2]}${m[1]}${m[3] || '00'}${m[4] || '00'}`) : 0;
};

const chipClass = (on: boolean) =>
  `px-3.5 h-9 rounded-full text-[13px] border cursor-pointer inline-flex items-center gap-1.5 transition-colors ${
    on
      ? 'bg-[#1F4A34] text-white border-[#1F4A34] font-semibold'
      : 'bg-white text-[#17271D] border-[rgba(31,74,52,0.18)] hover:border-[#1F4A34]'
  }`;

interface AdminNotificationsViewProps {
  /** Messages an officer or a cooperative leader took out of a group, newest first. */
  removedMessages: RemovedMessage[];
  /** The bell opens the page on the removed messages. */
  openRemoved?: boolean;
  /** Reminders the officer sent to farmers who had not confirmed a warning. */
  warningReminders: WarningReminder[];
  warnings: WarningItem[];
  messages: CoopMessage[];
  meetings: CoopMeeting[];
  members: CoopMember[];
  groupRecords: CoopGroupRecord[];
  userSettings: UserProfileSettings;
  templates: MessageTemplate[];
  voiceSettings: VoiceSettings;
  /** Calendar jobs a farmer asked to be reminded of. */
  farmJobReminders: { id: string; at: string; title: string; channel: string }[];
  /** Questions farmers sent by SMS, with who answered them. */
  questions: ReturnType<typeof computeSmsQuestions>;
  /** Officers who can sign in: they answer the questions. */
  officers: UserAccount[];
  onSaveTemplate: (t: MessageTemplate) => void;
  /** `changes`: each change as a sentence, written into the record. */
  onSaveVoiceSettings: (v: VoiceSettings, changes: string[]) => void;
  /** Left out when the role may not message farmers. */
  onOpenComposer?: () => void;
}

export const AdminNotificationsView: React.FC<AdminNotificationsViewProps> = (props) => {
  const [tab, setTab] = useState<NotifTab>(props.openRemoved ? 'removed' : 'messages');
  const activeWarnings = props.warnings.filter((w) => w.status === 'Active');
  const sent = activeWarnings.reduce((s, w) => s + (w.totalSent ?? 0), 0);
  const arrived = activeWarnings.reduce((s, w) => s + (w.totalDelivered ?? 0), 0);
  const waiting = props.questions.filter((q) => !q.answered).length;

  return (
    <div className="space-y-6">
      <PageHero
        badge="Notifications"
        badgeIcon={Bell}
        title={
          sent === 0
            ? 'No warning is being sent right now.'
            : `${num(arrived)} of ${num(sent)} active warning messages reached farmers.`
        }
        subtitle="Here you see what farmers received and what they answered, and you set the wording and the calls."
        image={rwandaHillsImg}
        imageAlt="Terraced farm hills"
      >
        <div className="mt-5 flex flex-wrap items-center gap-3">
          {props.onOpenComposer && (
            <button
              type="button"
              onClick={props.onOpenComposer}
              className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-full bg-white text-[#17271D] text-[14px] font-semibold hover:bg-[#F4F6EF] transition-all shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#1F4A34]" strokeWidth={2} />
              New message
            </button>
          )}
          <span className="text-[14px] text-white/90">
            {props.onOpenComposer ? '' : 'Your role can no longer message farmers. '}Sending is simulated: no real SMS or call goes out.
          </span>
        </div>
      </PageHero>
      <SegmentedTabs<NotifTab>
        value={tab}
        onChange={setTab}
        tabs={[
          { id: 'messages', label: 'Messages' },
          { id: 'farmers', label: waiting > 0 ? `From farmers · ${plural(waiting, 'question', 'questions')}` : 'From farmers' },
          { id: 'removed', label: props.removedMessages.length > 0 ? `Removed messages · ${props.removedMessages.length}` : 'Removed messages' },
          { id: 'wording', label: 'Wording and calls' },
        ]}
      />
      {tab === 'messages' && <MessagesTab {...props} activeWarnings={activeWarnings} />}
      {tab === 'farmers' && <FromFarmersTab {...props} />}
      {tab === 'removed' && <RemovedTab {...props} />}
      {tab === 'wording' && <WordingTab {...props} />}
    </div>
  );
};

// ---------------------------------------------------------------------------
const MessagesTab: React.FC<AdminNotificationsViewProps & { activeWarnings: WarningItem[] }> = ({
  warnings,
  messages,
  meetings,
  members,
  groupRecords,
  farmJobReminders,
  warningReminders,
  activeWarnings,
}) => {
  const [kind, setKind] = useState<'all' | SentKind>('all');
  const [limit, setLimit] = useState(PAGE_SIZE);
  useEffect(() => setLimit(PAGE_SIZE), [kind]);

  const rows = useMemo<SentRow[]>(() => {
    const fromWarnings: SentRow[] = warnings.map((w) => {
      const by = (c: Channel) => w.channels?.find((x) => x.channel === c)?.delivered ?? 0;
      return {
        id: w.id,
        sortKey: dmKey(w.issuedAt || w.issuedDate),
        when: w.issuedAt || w.issuedDate || '',
        kind: 'warning',
        title: w.title,
        audience: (w.sectors ?? []).length > 5 ? 'All sectors' : (w.sectors ?? []).join(', ') || w.affectedArea,
        sent: w.totalSent ?? w.farmersReached ?? 0,
        arrived: w.channels ? { SMS: by('SMS'), Voice: by('Voice'), 'In-app': by('In-app') } : undefined,
      };
    });
    const fromMessages: SentRow[] = messages.map((m) => ({
      id: m.id,
      sortKey: dmKey(m.sentAt),
      when: m.sentAt,
      kind: 'message',
      title: getLanguage() === 'rw' ? m.messageRw : m.messageEn,
      audience: m.sectors.join(', '),
      sent: m.recipientCount,
      arrived: { SMS: m.channelSplit.sms, Voice: m.channelSplit.voice, 'In-app': m.channelSplit.inApp },
    }));
    const fromMeetings: SentRow[] = meetings
      .filter((m) => m.smsInvite)
      .map((m) => ({
        id: m.id,
        sortKey: 0,
        when: '',
        kind: 'meeting',
        title: `${m.title}, ${formatDayShort(m.date)} at ${m.time}`,
        audience: meetingAudienceLabel(m, groupRecords),
        sent: meetingInviteeCount(m, members),
      }));
    const fromReminders: SentRow[] = warningReminders.map((r) => ({
      id: r.id,
      sortKey: dmKey(r.at),
      when: r.at,
      kind: 'warning',
      title: `${r.kind === 'call' ? 'Voice call' : 'Reminder'}: ${warnings.find((w) => w.id === r.warningId)?.title ?? ''}`,
      audience: r.sectors.join(', '),
      sent: r.farmers,
    }));
    return [...fromReminders, ...fromWarnings, ...fromMessages, ...fromMeetings].sort((a, b) => b.sortKey - a.sortKey);
  }, [warnings, warningReminders, messages, meetings, members, groupRecords]);

  // A warning's reminder is only sent while the warning is active; meeting reminders go out at 18:00 the day before
  const next = useMemo(() => {
    const reminders = SCHEDULED_MESSAGES.flatMap((s) => {
      const w = activeWarnings.find((x) => x.id === s.warningId);
      return w ? [{ ...s, audience: `${(w.sectors ?? []).join(', ')} · ${plural(w.totalSent ?? 0, 'farmer', 'farmers')}` }] : [];
    });
    const forMeetings = meetings
      .filter((m) => m.smsInvite)
      .map((m) => {
        const dayBefore = parseDMY(m.date);
        dayBefore.setDate(dayBefore.getDate() - 1);
        return {
          id: `rem-${m.id}`,
          at: `${formatDMY(dayBefore)} 18:00`,
          title: `Meeting reminder: ${m.title}`,
          audience: `${meetingAudienceLabel(m, groupRecords)} · ${plural(meetingInviteeCount(m, members), 'member', 'members')}`,
          channel: 'SMS',
        };
      })
      .filter((r) => parseDMY(r.at.slice(0, 10), r.at.slice(11)).getTime() > NOW_DATE.getTime());
    const forFarmJobs = farmJobReminders.map((r) => ({ ...r, title: `Farm job reminder: ${r.title}`, audience: '1 farmer' }));
    return [...reminders, ...forMeetings, ...forFarmJobs].sort((a, b) => dmKey(a.at) - dmKey(b.at));
  }, [activeWarnings, meetings, members, groupRecords, farmJobReminders]);

  const shown = rows.filter((r) => kind === 'all' || r.kind === kind);
  const recorded = shown.filter((r) => r.arrived);
  const allArrived = recorded.reduce((s, r) => s + arrivedTotal(r), 0);

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
      <section className={`${CARD_CLASS} p-5 md:p-6 lg:col-span-8 space-y-4`} aria-labelledby="sent-title">
        <h2 id="sent-title" className="text-[19px] font-semibold text-[#17271D]">Already sent</h2>
        <div className="flex flex-wrap gap-2" role="group" aria-label="Show">
          {(['all', 'warning', 'message', 'meeting'] as const).map((k) => (
            <button key={k} type="button" aria-pressed={kind === k} onClick={() => setKind(k)} className={chipClass(kind === k)}>
              {k === 'all' ? 'Everything' : KIND[k].label}{' '}
              <span className="tabular-nums">{k === 'all' ? rows.length : rows.filter((r) => r.kind === k).length}</span>
            </button>
          ))}
        </div>
        {allArrived > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {CHANNELS.map((c) => {
              const n = recorded.reduce((s, r) => s + r.arrived![c.id], 0);
              const ChannelIcon = c.icon;
              return (
                <div key={c.id} className="p-3.5 rounded-xl bg-[#F4F6EF] flex items-center gap-3">
                  <ChannelIcon className="w-5 h-5 text-[#1F4A34] flex-shrink-0" strokeWidth={1.5} />
                  <span className="text-[13.5px] text-[#5B665E]">
                    {c.label}
                    <span className="block text-[17px] font-semibold text-[#17271D] tabular-nums leading-tight">{num(n)} arrived</span>
                  </span>
                </div>
              );
            })}
          </div>
        )}
        {shown.length === 0 ? (
          <EmptyState icon={MessageSquare} text="Nothing sent yet." />
        ) : (
          <ul className="divide-y divide-[rgba(31,74,52,0.08)]">
            {shown.slice(0, limit).map((r) => {
              const RowIcon = KIND[r.kind].icon;
              return (
                <li key={r.id} className="py-3.5 flex items-start gap-4">
                  <span className="w-9 h-9 rounded-full bg-[#E4ECDB] text-[#1F4A34] flex items-center justify-center flex-shrink-0">
                    <RowIcon className="w-4 h-4" strokeWidth={1.5} />
                  </span>
                  <div className="min-w-0 flex-1 sm:flex sm:items-start sm:justify-between sm:gap-6">
                    <div className="min-w-0">
                      <span className="block text-[14.5px] font-semibold text-[#17271D] leading-snug">{r.title}</span>
                      <span className="block text-[13.5px] text-[#5B665E]">
                        {r.audience}
                        {r.when ? ` · sent ${r.when.includes(':') ? plainWhen(r.when) : plainWhen(`${r.when} 00:00`)}` : ''}
                      </span>
                    </div>
                    <span className="block sm:text-right text-[13.5px] text-[#17271D] tabular-nums sm:whitespace-nowrap">
                      {r.arrived ? `${num(arrivedTotal(r))} of ${num(r.sent)} arrived` : `${num(r.sent)} ${r.kind === 'meeting' ? 'invited' : 'farmers'}`}
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
        {shown.length > limit && (
          <button type="button" onClick={() => setLimit((n) => n + PAGE_SIZE)} className={SECONDARY_BUTTON}>
            Show {Math.min(PAGE_SIZE, shown.length - limit)} more
          </button>
        )}
      </section>

      <section className={`${CARD_CLASS} p-5 md:p-6 lg:col-span-4`} aria-labelledby="next-title">
        <h2 id="next-title" className="text-[19px] font-semibold text-[#17271D]">Going out next</h2>
        <p className="text-[13.5px] text-[#5B665E]">These are sent by themselves.</p>
        {next.length === 0 ? (
          <EmptyState icon={Clock} text="Nothing is waiting to be sent." />
        ) : (
          <ul className="mt-2 divide-y divide-[rgba(31,74,52,0.08)]">
            {next.map((s) => (
              <li key={s.id} className="py-3">
                <span className="block text-[13.5px] font-semibold text-[#1F4A34] tabular-nums">
                  {formatDayShort(s.at.slice(0, 10))} at {s.at.slice(11)}
                </span>
                <span className="block text-[14.5px] font-semibold text-[#17271D] leading-snug">{s.title}</span>
                <span className="block text-[13.5px] text-[#5B665E]">
                  {s.audience} · {s.channel}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
};

// ---------------------------------------------------------------------------
/** What was in each message that an officer or a leader removed. Read only: the group never sees it again. */
const RemovedTab: React.FC<AdminNotificationsViewProps> = ({ removedMessages, warnings }) => (
  <section className={`${CARD_CLASS} p-5 md:p-6`} aria-labelledby="removed-title">
    <h2 id="removed-title" className="text-[19px] font-semibold text-[#17271D]">Removed from the groups</h2>
    <p className="text-[13.5px] text-[#5B665E]">Only you can read these. Officers and cooperative leaders remove messages that are wrong or rude.</p>
    {removedMessages.length === 0 ? (
      <EmptyState icon={Trash2} text="No message was removed." />
    ) : (
      <ul className="mt-2 divide-y divide-[rgba(31,74,52,0.08)]">
        {removedMessages.map(({ message: m, removedByName, removedAt }) => {
          const warning = warnings.find((w) => w.id === m.warningId);
          return (
            <li key={m.id} className="py-4 space-y-1.5">
              <p className="text-[14px] text-[#5B665E]">
                <span lang="und" className="font-semibold text-[#17271D]">{m.senderName}</span>
                <span> · {chatKind(m.chatId) === 'group' ? `${chatTarget(m.chatId)} farmers` : chatTarget(m.chatId)}</span>
                <span> · {plainWhen(m.sentAt)}</span>
              </p>
              {m.photo && <img src={m.photo} alt="Photo from the chat" className="w-[240px] max-w-full max-h-[220px] rounded-[12px] object-cover" />}
              {m.voice && <div className="max-w-[300px]"><VoiceNote src={m.voice.src} seconds={m.voice.seconds} /></div>}
              {warning && <p className="text-[15px] text-[#17271D]">Shared warning: {warningTitle(warning)}</p>}
              {m.text && <Words message={m} className="block text-[16px] leading-snug text-[#17271D] whitespace-pre-wrap break-words" />}
              <p className="text-[13.5px] text-[#5B665E]">
                Removed by {removedByName} {plainWhen(removedAt)}
                {m.reportedBy?.length ? ` · reported by ${plural(m.reportedBy.length, 'member', 'members')}` : ''}
              </p>
            </li>
          );
        })}
      </ul>
    )}
  </section>
);

// ---------------------------------------------------------------------------
const FromFarmersTab: React.FC<AdminNotificationsViewProps> = ({ questions, officers, userSettings }) => {
  // One line per warning: who replied 1
  const confirmed = SMS_REPLIES.filter((r) => r.meaning === 'Acknowledged');
  const byWarning = Array.from(new Set(confirmed.map((r) => r.relatedTo))).map((title) => ({
    title,
    names: confirmed.filter((r) => r.relatedTo === title).map((r) => r.fromName),
  }));
  // The farmer who switched SMS off in Settings joins the list
  const stopped: SmsOptOut[] = userSettings.isSmsStopped
    ? [
        {
          id: 'opt-current-farmer',
          name: userSettings.fullName,
          phone: userSettings.phone,
          sector: userSettings.sector,
          since: NOW.dateFormatted,
          via: 'Stopped SMS in Settings',
        },
        ...SMS_OPT_OUTS,
      ]
    : SMS_OPT_OUTS;

  return (
    <div className="space-y-4">
      {questions.map(({ reply, answered }) => (
        <article key={reply.id} className={`${CARD_CLASS} p-5 flex items-start gap-4`}>
          <span
            className={`w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0 ${
              answered ? 'bg-[#E4ECDB] text-[#1F4A34]' : 'bg-[#1F4A34] text-white'
            }`}
          >
            {answered ? <CheckCircle2 className="w-5 h-5" strokeWidth={1.5} /> : <HelpCircle className="w-5 h-5" strokeWidth={1.5} />}
          </span>
          <div className="min-w-0 flex-1 space-y-3">
            <div>
              <h2 className="text-[16px] font-semibold text-[#17271D] leading-snug">
                {reply.fromName} asks: “{reply.text}”
              </h2>
              <p className="mt-1 text-[14px] text-[#5B665E]">
                {reply.sector} · {plainWhen(reply.at)} · after the warning {reply.relatedTo}
              </p>
            </div>
            {answered ? (
              <p className="text-[14px] text-[#17271D]">
                Answered by {answered.actor} {plainWhen(answered.at)}.
              </p>
            ) : (
              <div className="p-3 rounded-xl bg-[#F4F6EF] text-[14px] text-[#17271D] flex items-start gap-2">
                <Phone className="w-4 h-4 mt-0.5 text-[#1F4A34] flex-shrink-0" strokeWidth={1.5} />
                <div>
                  Waiting for an officer. The question is on their Messages page. To hurry it, call:
                  {officers.map((o) => (
                    <span key={o.id} className="block">
                      {o.fullName}: {o.phone}
                    </span>
                  ))}
                </div>
              </div>
            )}
          </div>
        </article>
      ))}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 items-start">
        <section className={`${CARD_CLASS} p-5 md:p-6`} aria-labelledby="got-it-title">
          <h2 id="got-it-title" className="text-[19px] font-semibold text-[#17271D]">Replied “I got the warning”</h2>
          <p className="text-[13.5px] text-[#5B665E]">Today by SMS (simulated).</p>
          <ul className="mt-2 divide-y divide-[rgba(31,74,52,0.08)]">
            {byWarning.map((w) => (
              <li key={w.title} className="py-3 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 mt-0.5 text-[#3E8E55] flex-shrink-0" strokeWidth={1.5} />
                <span className="text-[13.5px] text-[#5B665E]">
                  <span className="block text-[14.5px] font-semibold text-[#17271D]">
                    {w.title}: {plural(w.names.length, 'farmer', 'farmers')}
                  </span>
                  {w.names.join(', ')}
                </span>
              </li>
            ))}
          </ul>
          <div className="mt-3 p-4 rounded-xl bg-[#F4F6EF]">
            <h3 className="text-[14.5px] font-semibold text-[#17271D]">What a farmer can reply</h3>
            <dl className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5 text-[14px]">
              {SMS_REPLY_CODES.map((c) => (
                <React.Fragment key={c.code}>
                  <dt className="font-semibold text-[#17271D]">{c.code}</dt>
                  <dd className="text-[#17271D]">{c.means}</dd>
                </React.Fragment>
              ))}
            </dl>
          </div>
        </section>

        <section className={`${CARD_CLASS} p-5 md:p-6`} aria-labelledby="stopped-title">
          <h2 id="stopped-title" className="text-[19px] font-semibold text-[#17271D]">
            {plural(stopped.length, 'farmer', 'farmers')} stopped SMS
          </h2>
          <p className="text-[13.5px] text-[#5B665E]">
            They still see warnings in the app. A farmer starts SMS again by replying START or in Settings.
          </p>
          <ul className="mt-2 divide-y divide-[rgba(31,74,52,0.08)]">
            {stopped.map((o) => (
              <li key={o.id} className="py-3 flex items-start gap-3">
                <UserX className="w-5 h-5 mt-0.5 text-[#17271D] flex-shrink-0" strokeWidth={1.5} />
                <span className="text-[13.5px] text-[#5B665E]">
                  <span className="block text-[14.5px] font-semibold text-[#17271D]">{o.name}</span>
                  {o.sector} · {maskPhone(o.phone)}
                  <span className="block">
                    {o.via} on {o.since}
                  </span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
};

// ---------------------------------------------------------------------------
/** The message with its blanks shown as words ("{sector}" -> a marked "sector"). */
const TemplateText: React.FC<{ text: string; lang: 'rw' | 'en' }> = ({ text, lang }) => (
  <>
    {text.split(/(\{\w+\})/).map((part, i) => {
      const key = part.match(/^\{(\w+)\}$/)?.[1];
      return key ? (
        <span key={i} className="px-1.5 py-0.5 rounded-md bg-[#E4ECDB] font-semibold text-[#1F4A34]">
          {TEMPLATE_BLANKS[key] ?? key}
        </span>
      ) : (
        <span key={i} lang={lang}>{part}</span>
      );
    })}
  </>
);

const LANGS = [
  { id: 'rw' as const, label: 'Kinyarwanda' },
  { id: 'en' as const, label: 'English' },
];
const CALL_HOURS = ['06:00–20:00', '07:00–19:00', '08:00–18:00'];
const againLabel = (n: number) => (n === 0 ? 'Do not call again' : `Call ${n} more ${n === 1 ? 'time' : 'times'}`);

const WordingTab: React.FC<AdminNotificationsViewProps> = ({ templates, voiceSettings, onSaveTemplate, onSaveVoiceSettings }) => {
  const [lang, setLang] = useState<'rw' | 'en'>('rw');
  const [editing, setEditing] = useState<MessageTemplate | null>(null);
  const [voice, setVoice] = useState(voiceSettings);
  useEffect(() => setVoice(voiceSettings), [voiceSettings]);

  const changes = [
    voice.enabled !== voiceSettings.enabled && (voice.enabled ? 'Farmers who chose calls are called' : 'Nobody is called'),
    voice.voice !== voiceSettings.voice && `The message is read by a ${voice.voice.toLowerCase()}`,
    voice.retries !== voiceSettings.retries && `If nobody answers: ${againLabel(voice.retries).toLowerCase()}`,
    voice.callWindow !== voiceSettings.callWindow && `Calls are made ${voice.callWindow}`,
  ].filter(Boolean) as string[];

  return (
    <div className="space-y-6">
      <p className="p-4 rounded-xl bg-[#E4ECDB] text-[14px] text-[#17271D]">
        In this prototype these choices are only saved. Warnings and messages still use the words typed when they are sent.
      </p>

      <section className="space-y-4" aria-labelledby="texts-title">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="texts-title" className="text-[19px] font-semibold text-[#17271D]">What the SMS says</h2>
            <p className="text-[13.5px] text-[#5B665E]">The marked words are filled in for each farmer when the SMS is sent.</p>
          </div>
          <div className="flex gap-2" role="group" aria-label="Language">
            {LANGS.map((l) => (
              <button key={l.id} type="button" aria-pressed={lang === l.id} onClick={() => setLang(l.id)} className={chipClass(lang === l.id)}>
                {l.label}
              </button>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {templates.map((t) => (
            <article key={t.id} className={`${CARD_CLASS} p-5 space-y-3`}>
              <div className="flex items-center justify-between gap-3">
                <h3 className="text-[16px] font-semibold text-[#17271D]">{t.name}</h3>
                <button type="button" onClick={() => setEditing(t)} aria-label={`Change ${t.name}`} className={SECONDARY_BUTTON}>
                  <Pencil className="w-3.5 h-3.5" />
                  Change
                </button>
              </div>
              <p lang={lang} className="p-3.5 rounded-[16px] rounded-tl-none bg-[#F4F6EF] text-[14.5px] leading-7 text-[#17271D]">
                <TemplateText text={t[lang]} lang={lang} />
              </p>
            </article>
          ))}
        </div>
      </section>

      <section className="space-y-4" aria-labelledby="calls-title">
        <div>
          <h2 id="calls-title" className="text-[19px] font-semibold text-[#17271D]">Calls for farmers who prefer to listen</h2>
          <p className="text-[13.5px] text-[#5B665E]">The phone rings and the message is read aloud in Kinyarwanda.</p>
        </div>
        <UnsavedChangesBar changes={changes} onUndo={() => setVoice(voiceSettings)} onSave={() => onSaveVoiceSettings(voice, changes)} />
        <div className={`${CARD_CLASS} p-5 md:p-6 space-y-4`}>
          <div className="flex items-center justify-between gap-4">
            <span className="text-[15px] font-semibold text-[#17271D]">Call farmers who chose calls</span>
            <Toggle checked={voice.enabled} onChange={(v) => setVoice((s) => ({ ...s, enabled: v }))} label="Call farmers who chose calls" />
          </div>
          {voice.enabled && (
            <>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <PillSelect
                  label="Who reads it?"
                  value={voice.voice}
                  onChange={(v) => setVoice((s) => ({ ...s, voice: v as VoiceSettings['voice'] }))}
                  options={(['Female voice', 'Male voice'] as const).map((v) => ({ value: v, label: v }))}
                />
                <PillSelect
                  label="If nobody answers"
                  value={String(voice.retries)}
                  onChange={(v) => setVoice((s) => ({ ...s, retries: Number(v) }))}
                  options={[0, 1, 2, 3].map((n) => ({ value: String(n), label: againLabel(n) }))}
                />
                <PillSelect
                  label="When may we call?"
                  value={voice.callWindow}
                  onChange={(v) => setVoice((s) => ({ ...s, callWindow: v }))}
                  options={CALL_HOURS.map((v) => ({ value: v, label: v }))}
                />
              </div>
              <p className="text-[13.5px] text-[#5B665E]">High and Critical warnings call at any hour.</p>
            </>
          )}
        </div>
      </section>

      <EditTextModal
        template={editing}
        onClose={() => setEditing(null)}
        onSave={(t) => {
          onSaveTemplate(t);
          setEditing(null);
        }}
      />
    </div>
  );
};

const blanksIn = (text: string) => Array.from(new Set(text.match(/\{\w+\}/g) ?? []));

const EditTextModal: React.FC<{ template: MessageTemplate | null; onClose: () => void; onSave: (t: MessageTemplate) => void }> = ({
  template,
  onClose,
  onSave,
}) => {
  const [draft, setDraft] = useState<MessageTemplate | null>(template);
  useEffect(() => setDraft(template), [template]);
  if (!template || !draft) return null;

  // Every blank must stay in both languages, otherwise part of the message is lost for some farmers
  const problems = LANGS.flatMap((l) => {
    const now = blanksIn(draft[l.id]);
    const before = blanksIn(template[l.id]);
    const lost = before.filter((b) => !now.includes(b));
    const unknown = now.filter((b) => !before.includes(b));
    return [
      draft[l.id].trim() === '' && `${l.label}: write a message`,
      draft[l.id].trim() !== '' && lost.length > 0 && `${l.label}: put back ${lost.join(', ')}`,
      unknown.length > 0 && `${l.label}: ${unknown.join(', ')} cannot be filled in`,
    ].filter(Boolean) as string[];
  });
  const isChanged = draft.en !== template.en || draft.rw !== template.rw;

  return (
    <CoopModal
      isOpen
      onClose={onClose}
      title={`Change: ${template.name}`}
      subtitle="Keep the words in {braces}: they are filled in for each farmer."
      icon={MessageSquare}
      footer={
        <>
          <button type="button" onClick={onClose} className={SECONDARY_BUTTON}>
            Cancel
          </button>
          <button type="button" disabled={!isChanged || problems.length > 0} onClick={() => onSave(draft)} className={PRIMARY_BUTTON}>
            Save
          </button>
        </>
      }
    >
      {LANGS.map((l) => (
        <label key={l.id} className="block">
          <span className="flex items-center justify-between mb-1.5 text-[13px]">
            <span className="font-semibold text-[#17271D]">{l.label}</span>
            <span className="text-[#5B665E] tabular-nums">
              {draft[l.id].length} letters{draft[l.id].length > SMS_MAX_CHARS ? `, over ${SMS_MAX_CHARS}: sent as 2 SMS` : ''}
            </span>
          </span>
          <textarea
            lang={l.id}
            value={draft[l.id]}
            onChange={(e) => setDraft((d) => (d ? { ...d, [l.id]: e.target.value } : d))}
            rows={4}
            className="w-full p-3.5 rounded-[16px] bg-white border border-[rgba(31,74,52,0.18)] text-[14px] text-[#17271D] focus:outline-none focus:border-[#1F4A34] focus:ring-1 focus:ring-[#1F4A34] resize-none"
          />
        </label>
      ))}
      {problems.length > 0 && (
        <div role="alert" className="p-3 rounded-xl bg-[#F4F6EF] text-[14px] text-[#17271D]">
          {problems.map((p) => (
            <span key={p} className="block">{p}</span>
          ))}
        </div>
      )}
    </CoopModal>
  );
};
