import React from 'react';
import { AlertTriangle, Bell, Check, ChevronRight, HelpCircle, Clock, MapPin, MessageSquare, PhoneCall, Plus, Smartphone } from 'lucide-react';
import { CoopMessage, SmsReply } from '../types';
import { NOW, OFFICER_DATA, computeSmsQuestions, plainWhen } from '../data/musanzeData';
import { CARD_CLASS, PRIMARY_BUTTON } from './coop/CoopUi';

interface OfficerMessagesViewProps {
  messages: CoopMessage[];
  /** Left out when the role may not message farmers. */
  onOpenMessageComposer?: () => void;
  /** Questions farmers sent by SMS; the officer answers them by phone. */
  questions: ReturnType<typeof computeSmsQuestions>;
  onQuestionAnswered: (reply: SmsReply) => void;
  onSelectMessage: (msg: CoopMessage) => void;
  /** Opens the Warnings page (for a danger, a warning is the right tool, not a message). */
  onOpenWarnings?: () => void;
}

/**
 * The officer's messages to farmers (sidebar Messages): news, meeting notices and reminders by
 * sector. The hero answers "what have I sent, and did it reach farmers?"; the list is grouped
 * Today / Earlier, Kinyarwanda first (the language most farmers read), with what was delivered.
 */
export const OfficerMessagesView: React.FC<OfficerMessagesViewProps> = ({
  messages,
  onOpenMessageComposer,
  questions,
  onQuestionAnswered,
  onSelectMessage,
  onOpenWarnings,
}) => {
  const today = NOW.dateFormatted.slice(0, 5);
  const delivered = messages.reduce((n, m) => n + (m.deliveredCount || 0), 0);
  const groups = [
    { title: 'Today', rows: messages.filter((m) => m.sentAt.startsWith(today)) },
    { title: 'Earlier', rows: messages.filter((m) => !m.sentAt.startsWith(today)) },
  ];

  return (
    <div className="space-y-6 pb-16">
      {/* Hero: the answer first */}
      <div className="relative w-full rounded-[16px] overflow-hidden shadow-[0_2px_12px_rgba(31,74,52,0.08)] bg-[#1F4A34]">
        <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
          <img src={OFFICER_DATA.heroPhoto} alt="Musanze farms from above" className="w-full h-full object-cover object-center" />
          <div className="absolute inset-0 bg-gradient-to-r from-[#1F4A34]/95 via-[#1F4A34]/75 to-[#1F4A34]/10" />
          <div className="absolute inset-0 bg-[#1F4A34]/20 mix-blend-multiply" />
        </div>
        <div className="relative z-10 p-6 md:p-8 text-white">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 border border-white/20 text-[12px] font-medium mb-3">
            <MessageSquare className="w-3.5 h-3.5 text-[#E4ECDB]" strokeWidth={2} />
            <span>Messages · Musanze</span>
          </div>
          <h1 className="text-[26px] md:text-[28px] font-normal leading-tight tracking-tight max-w-3xl">
            {messages.length === 0
              ? 'No message sent yet.'
              : `${messages.length} ${messages.length === 1 ? 'message' : 'messages'} sent, delivered to ${delivered.toLocaleString('en-US')} farmer phones.`}
          </h1>
          <p className="mt-2 text-[15px] text-white/90 max-w-3xl">
            Send news, meeting notices and reminders to farmers by sector. For a danger coming, issue a warning instead: farmers can confirm it and you can follow who saw it.
          </p>
          <div className="mt-5 flex flex-wrap gap-2.5">
            {onOpenMessageComposer && <button
              type="button"
              onClick={onOpenMessageComposer}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#17271D] text-[13px] font-semibold hover:bg-[#F4F6EF] transition-all shadow-xs cursor-pointer"
            >
              <Plus className="w-4 h-4 text-[#1F4A34]" strokeWidth={2} />
              New message
            </button>}
            {onOpenWarnings && (
              <button
                type="button"
                onClick={onOpenWarnings}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-white border border-white/40 text-[13px] font-semibold hover:bg-white/10 transition-all cursor-pointer"
              >
                <AlertTriangle className="w-4 h-4 text-[#E4ECDB]" strokeWidth={1.75} />
                Issue a warning
              </button>
            )}
          </div>
        </div>
      </div>

      {questions
        .filter((q) => !q.answered)
        .map(({ reply }) => (
          <article key={reply.id} className={`${CARD_CLASS} p-5 flex items-start gap-4`}>
            <span className="w-11 h-11 rounded-full bg-[#1F4A34] text-white flex items-center justify-center flex-shrink-0">
              <HelpCircle className="w-5 h-5" strokeWidth={1.5} />
            </span>
            <div className="min-w-0 flex-1 space-y-3">
              <div>
                <h2 className="text-[16px] font-semibold text-[#17271D] leading-snug">
                  {reply.fromName} asks: “{reply.text}”
                </h2>
                <p className="mt-1 text-[14px] text-[#5B665E]">
                  {reply.sector} · by SMS {plainWhen(reply.at)} · after the warning {reply.relatedTo}
                </p>
              </div>
              <p className="p-3 rounded-xl bg-[#F4F6EF] text-[14px] text-[#17271D] flex items-start gap-2">
                <PhoneCall className="w-4 h-4 mt-0.5 text-[#1F4A34] flex-shrink-0" strokeWidth={1.5} />
                Call {reply.fromName.split(' ')[0]} to answer: {reply.phone}
              </p>
              <button type="button" onClick={() => onQuestionAnswered(reply)} className={PRIMARY_BUTTON}>
                <Check className="w-3.5 h-3.5" />I called {reply.fromName.split(' ')[0]}
              </button>
            </div>
          </article>
        ))}

      {messages.length === 0 && (
        <div className="bg-[#FBFCF8] rounded-[16px] p-8 border border-[rgba(31,74,52,0.10)] text-center text-[14px] text-[#5B665E]">
          {onOpenMessageComposer
            ? 'Use “New message” to write to one sector or to all of Musanze.'
            : 'Your role can no longer message farmers. An administrator can switch it back on.'}
        </div>
      )}

      {groups.map((g) =>
        g.rows.length === 0 ? null : (
          <section key={g.title} className="space-y-3">
            <h2 className="text-[17px] font-semibold text-[#17271D]">{g.title}</h2>
            {g.rows.map((msg) => {
              const split = msg.channelSplit;
              const pct = msg.recipientCount > 0 ? Math.round(((msg.deliveredCount || 0) / msg.recipientCount) * 100) : 0;
              return (
                <button
                  key={msg.id}
                  type="button"
                  onClick={() => onSelectMessage(msg)}
                  className="w-full text-left bg-[#FBFCF8] rounded-[16px] p-5 border border-[rgba(31,74,52,0.10)] shadow-[0_2px_12px_rgba(31,74,52,0.04)] hover:shadow-[0_4px_18px_rgba(31,74,52,0.10)] transition-all cursor-pointer group grid grid-cols-1 md:grid-cols-12 gap-4"
                >
                  {/* What was said: Kinyarwanda first, English under it */}
                  <span className="md:col-span-8 min-w-0">
                    <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-[#5B665E]">
                      <span className="inline-flex items-center gap-1 font-semibold text-[#1F4A34]">
                        <MapPin className="w-3.5 h-3.5" />
                        {msg.sectors.join(', ')}
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock className="w-3.5 h-3.5" />
                        {msg.sentAt}
                      </span>
                      <span>{msg.senderName}</span>
                    </span>
                    <span lang="rw" className="block mt-2 text-[15.5px] font-semibold text-[#17271D] leading-snug group-hover:text-[#1F4A34]">{msg.messageRw}</span>
                    <span lang="en" className="block mt-1 text-[13.5px] text-[#5B665E] leading-snug">{msg.messageEn}</span>
                  </span>

                  {/* Did it arrive: delivered bar and channels */}
                  <span className="md:col-span-4 flex flex-col justify-between gap-2">
                    <span>
                      <span className="flex items-baseline justify-between gap-2">
                        <span className="text-[22px] font-semibold text-[#17271D] tabular-nums leading-none">
                          {(msg.deliveredCount || 0).toLocaleString('en-US')}
                        </span>
                        <span className="text-[12.5px] text-[#5B665E] tabular-nums">
                          of {msg.recipientCount.toLocaleString('en-US')} delivered
                        </span>
                      </span>
                      <span className="mt-1.5 block h-2 rounded-full bg-[rgba(31,74,52,0.12)] overflow-hidden">
                        <span className="block h-full rounded-full bg-[#3E8E55]" style={{ width: `${pct}%` }} />
                      </span>
                    </span>
                    <span className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[12.5px] text-[#17271D]">
                      <span className="inline-flex items-center gap-1" title="SMS">
                        <Smartphone className="w-3.5 h-3.5 text-[#1F4A34]" />
                        {split.sms.toLocaleString('en-US')}
                      </span>
                      <span className="inline-flex items-center gap-1" title="Voice call">
                        <PhoneCall className="w-3.5 h-3.5 text-[#1F4A34]" />
                        {split.voice.toLocaleString('en-US')}
                      </span>
                      <span className="inline-flex items-center gap-1" title="In the app">
                        <Bell className="w-3.5 h-3.5 text-[#1F4A34]" />
                        {split.inApp.toLocaleString('en-US')}
                      </span>
                      <span className="ml-auto inline-flex items-center gap-0.5 font-semibold text-[#1F4A34]">
                        Receipt <ChevronRight className="w-4 h-4" />
                      </span>
                    </span>
                  </span>
                </button>
              );
            })}
          </section>
        )
      )}
    </div>
  );
};
