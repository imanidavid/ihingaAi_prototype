import React from 'react';
import { Plus, Smartphone, PhoneCall, Bell, ChevronRight, MessageSquare } from 'lucide-react';
import { CoopMessage } from '../types';
import { computeChannelSplit } from '../data/musanzeData';
import { CARD_CLASS, EmptyState, PageHeader, PRIMARY_BUTTON } from './coop/CoopUi';
import { OFFICER_HELP } from './officer/officerHelp';

interface OfficerMessagesViewProps {
  messages: CoopMessage[];
  onOpenMessageComposer: () => void;
  onSelectMessage: (msg: CoopMessage) => void;
}

/**
 * The officer's messages to farmers (sidebar Messages). Every message was sent from here to one or
 * more Musanze sectors; cooperative leaders no longer broadcast. Answer first (how many sent, to how
 * many farmers), then one list; each message opens its delivery details.
 */
export const OfficerMessagesView: React.FC<OfficerMessagesViewProps> = ({
  messages,
  onOpenMessageComposer,
  onSelectMessage,
}) => {
  const reached = messages.reduce((n, m) => n + (m.deliveredCount || m.recipientCount || 0), 0);

  return (
    <div className="space-y-6">
      <PageHeader
        title={
          messages.length === 0
            ? 'No messages sent yet.'
            : `${messages.length} ${messages.length === 1 ? 'message' : 'messages'} sent, ${reached.toLocaleString('en-US')} deliveries.`
        }
        subtitle="Send short news and advice to farmers by sector. Newest first; press a message to see who got it."
        help={OFFICER_HELP.messages}
        actions={
          <button type="button" onClick={onOpenMessageComposer} className={`${PRIMARY_BUTTON} h-10 px-5 text-[13px] whitespace-nowrap`}>
            <Plus className="w-4 h-4" strokeWidth={2} />
            Message farmers
          </button>
        }
      />

      {messages.length === 0 ? (
        <div className={CARD_CLASS}>
          <EmptyState icon={MessageSquare} text="Nothing sent yet. Press “Message farmers” to write the first one." />
        </div>
      ) : (
        <ul className="space-y-3.5" aria-label="Messages sent">
          {messages.map((msg) => {
            // Older seed messages carry no split: use the same channel model as new messages
            const split = msg.channelSplit || computeChannelSplit(msg.deliveredCount || msg.recipientCount || 0);
            const delivered = msg.deliveredCount || msg.recipientCount;
            return (
              <li key={msg.id}>
                <button
                  type="button"
                  onClick={() => onSelectMessage(msg)}
                  className={`${CARD_CLASS} w-full text-left p-5 hover:border-[rgba(31,74,52,0.25)] transition-all cursor-pointer group`}
                >
                  <span className="flex flex-col md:flex-row md:items-start justify-between gap-3">
                    <span className="space-y-2 flex-1 min-w-0">
                      <span className="flex flex-wrap items-center gap-x-2 gap-y-1 text-[12.5px]">
                        <span className="font-semibold text-[#1F4A34] bg-[#E4ECDB] px-2.5 py-0.5 rounded-full border border-[rgba(31,74,52,0.10)]">
                          {msg.sectors.join(', ')}
                        </span>
                        <span className="text-[#5B665E]">Sent {msg.sentAt}</span>
                        <span className="text-[#5B665E]" aria-hidden="true">
                          ·
                        </span>
                        <span className="text-[#17271D] font-semibold tabular-nums">{delivered.toLocaleString('en-US')} delivered</span>
                      </span>

                      <span className="block space-y-1.5 pt-1">
                        <span className="block">
                          <span className="block text-[11.5px] font-semibold text-[#5B665E]">Kinyarwanda</span>
                          <span lang="rw" className="block text-[14px] font-medium text-[#17271D] leading-snug group-hover:text-[#1F4A34]">
                            {msg.messageRw}
                          </span>
                        </span>
                        <span className="block">
                          <span className="block text-[11.5px] font-semibold text-[#5B665E]">English</span>
                          <span lang="en" className="block text-[13px] text-[#17271D] leading-relaxed">
                            {msg.messageEn}
                          </span>
                        </span>
                      </span>
                    </span>

                    <span className="flex md:flex-col items-end gap-2 flex-shrink-0 pt-1">
                      <span className="inline-flex flex-wrap items-center gap-x-3 gap-y-1 px-3 py-1.5 rounded-xl bg-[#F4F6EF] border border-[rgba(31,74,52,0.08)] text-[12px] font-medium text-[#17271D] tabular-nums">
                        <span className="flex items-center gap-1">
                          <Smartphone className="w-3.5 h-3.5 text-[#1F4A34]" aria-hidden="true" />
                          SMS {split.sms.toLocaleString('en-US')}
                        </span>
                        <span className="flex items-center gap-1">
                          <PhoneCall className="w-3.5 h-3.5 text-[#1F4A34]" aria-hidden="true" />
                          Voice {split.voice.toLocaleString('en-US')}
                        </span>
                        <span className="flex items-center gap-1">
                          <Bell className="w-3.5 h-3.5 text-[#1F4A34]" aria-hidden="true" />
                          App {split.inApp.toLocaleString('en-US')}
                        </span>
                      </span>
                      <span className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#1F4A34]">
                        Who got it
                        <ChevronRight className="w-4 h-4" aria-hidden="true" />
                      </span>
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
};
