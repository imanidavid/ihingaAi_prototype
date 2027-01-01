import React, { useRef, useState } from 'react';
import { Pause, Play, ShieldCheck } from 'lucide-react';
import { getLanguage } from '../../i18n/translate';
import { sectorPhoto } from '../../data/chatData';
import { RISK_LEVEL_COLORS, farmerRiskWord, farmlandImg } from '../../data/musanzeData';
import type { ChatMessage, RiskLevel, WarningItem } from '../../types';

export const initialsOf = (name: string) =>
  name.split(/[\s-]+/).filter(Boolean).slice(0, 2).map((p) => p[0].toUpperCase()).join('');

/** What a person wrote stays as they wrote it; sample messages have both languages. */
export const Words: React.FC<{ message: Pick<ChatMessage, 'text' | 'textRw'>; className?: string }> = ({ message, className }) => {
  const inRw = getLanguage() === 'rw' && message.textRw;
  return (
    <span lang={inRw ? 'rw' : 'und'} className={className}>
      {inRw ? message.textRw : message.text}
    </span>
  );
};

/** A person's initials in a circle; a sector, its news or a cooperative as a photo with soft corners. */
export const ChatAvatar: React.FC<{ name?: string; sector?: string; kind: 'person' | 'group' | 'coop' | 'news'; officer?: boolean; size?: number }> = ({
  name = '',
  sector = '',
  kind,
  officer = false,
  size = 52,
}) =>
  kind === 'person' ? (
    <span
      lang="und"
      aria-hidden="true"
      style={{ width: size, height: size, fontSize: size * 0.34 }}
      className={`rounded-full font-semibold flex items-center justify-center flex-shrink-0 ${officer ? 'bg-[#1F4A34] text-white' : 'bg-[#E4ECDB] text-[#1F4A34]'}`}
    >
      {officer ? <ShieldCheck style={{ width: size * 0.56, height: size * 0.56 }} strokeWidth={1.75} /> : initialsOf(name)}
    </span>
  ) : (
    <img src={chatPhoto(kind, sector)} alt="" style={{ width: size, height: size }} className="rounded-[12px] object-cover flex-shrink-0" />
  );

export const chatPhoto = (kind: 'group' | 'coop' | 'news', sector: string) => (kind === 'coop' ? farmlandImg : sectorPhoto(sector, kind));

/** Who speaks with authority: a full green mark for the officer, a lighter one for a cooperative's leader. */
export const RoleMark: React.FC<{ role: ChatMessage['senderRole'] }> = ({ role }) =>
  role === 'officer' ? (
    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#1F4A34] text-white text-[12px] font-semibold whitespace-nowrap">
      <ShieldCheck className="w-3.5 h-3.5" strokeWidth={2} />
      <span>Agricultural officer</span>
    </span>
  ) : role === 'cooperative' ? (
    <span className="inline-flex items-center px-2 py-0.5 rounded-full border border-[rgba(31,74,52,0.30)] text-[#1F4A34] text-[11.5px] font-medium whitespace-nowrap">
      Cooperative leader
    </span>
  ) : null;

const RISK_MARK = 'inline-flex px-2 py-0.5 rounded-full text-[12px] font-semibold whitespace-nowrap flex-shrink-0';
export const RiskMark: React.FC<{ level: RiskLevel }> = ({ level }) => (
  <span className={RISK_MARK} style={{ backgroundColor: RISK_LEVEL_COLORS[level], color: level === 'Watch' ? '#17271D' : '#FFFFFF' }}>
    {farmerRiskWord(level)}
  </span>
);

export const warningTitle = (w: WarningItem) => w.farmerTitle ?? w.title;

/** An official warning inside a chat. */
export const WarningCard: React.FC<{ warning: WarningItem; onOpen: () => void }> = ({ warning, onOpen }) => {
  const ended = warning.status !== 'Active';
  return (
    <span className="block my-1 max-w-[440px]">
      <span className="flex flex-wrap items-center gap-2">
        {ended ? <span className="text-[13px] font-medium text-[#5B665E]">This warning has ended</span> : <RiskMark level={warning.severity} />}
      </span>
      <span className="block mt-1.5 text-[16px] font-semibold leading-snug text-[#17271D]">{warningTitle(warning)}</span>
      <span className="block mt-0.5 text-[14px] leading-snug text-[#17271D]">{warning.farmerAction ?? warning.recommendedActions[0]}</span>
      <span className="block mt-1 text-[13px] text-[#5B665E]">{warning.affectedArea}</span>
      {!ended && (
        <button type="button" onClick={onOpen} className="mt-1.5 py-1 text-[14px] font-semibold text-[#1F4A34] underline cursor-pointer">
          Read the warning
        </button>
      )}
    </span>
  );
};

export const REMOVED_TEXT = {
  sender: 'This message was deleted',
  officer: 'Removed by the officer',
  leader: 'Removed by the cooperative leader',
} as const;

/** A message in one line: its words, or what it is. */
export const MessageLine: React.FC<{ message: ChatMessage; warning?: WarningItem; className?: string }> = ({ message, warning, className }) =>
  message.removedBy ? (
    <span className={className}>{REMOVED_TEXT[message.removedBy]}</span>
  ) : message.text ? (
    <Words message={message} className={className} />
  ) : (
    <span className={className}>{warning ? warningTitle(warning) : message.voice ? 'Voice message' : 'Photo'}</span>
  );

/** What happened to a message you sent, in words. */
export const Receipt: React.FC<{ read: boolean; readers?: number }> = ({ read, readers = 0 }) => (
  <span>{!read ? 'Sent' : readers > 0 ? `Read by ${readers}` : 'Seen'}</span>
);

export const clock = (seconds: number) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

/** A voice message: play, progress, length. */
export const VoiceNote: React.FC<{ src: string; seconds: number }> = ({ src, seconds }) => {
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [at, setAt] = useState(0);
  const toggle = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (playing) audio.pause();
    else audio.play().catch(() => setPlaying(false));
  };
  return (
    <span className="flex items-center gap-2.5 min-w-[200px] py-0.5">
      <audio
        ref={audioRef}
        src={src}
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => setAt(0)}
        onTimeUpdate={(e) => setAt(e.currentTarget.currentTime)}
      />
      <button
        type="button"
        onClick={toggle}
        aria-label={playing ? 'Pause' : 'Play the voice message'}
        className="w-9 h-9 rounded-full bg-[#1F4A34] text-white flex items-center justify-center flex-shrink-0 cursor-pointer"
      >
        {playing ? <Pause className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-white ml-0.5" />}
      </button>
      <span className="flex-1 h-1.5 rounded-full bg-[rgba(31,74,52,0.18)] overflow-hidden">
        <span className="block h-full rounded-full bg-[#3E8E55]" style={{ width: `${Math.min(100, (at / Math.max(seconds, 1)) * 100)}%` }} />
      </span>
      <span lang="und" className="text-[12px] text-[#5B665E] tabular-nums">{clock(playing || at > 0 ? at : seconds)}</span>
    </span>
  );
};
