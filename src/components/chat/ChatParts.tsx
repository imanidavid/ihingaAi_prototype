import React, { useEffect, useRef, useState } from 'react';
import { Check, CheckCheck, Megaphone, Pause, Play, Users } from 'lucide-react';
import { getLanguage } from '../../i18n/translate';
import { sectorPhoto } from '../../data/chatData';
import type { ChatMessage } from '../../types';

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

/** Round picture: a person's initials, or the photo of a sector with what kind of chat it is. */
export const ChatAvatar: React.FC<{ name?: string; sector?: string; kind: 'person' | 'group' | 'news'; size?: number }> = ({
  name = '',
  sector = '',
  kind,
  size = 52,
}) => {
  if (kind === 'person') {
    return (
      <span
        lang="und"
        aria-hidden="true"
        style={{ width: size, height: size, fontSize: size * 0.34 }}
        className="rounded-full bg-[#1F4A34] text-white font-semibold flex items-center justify-center flex-shrink-0"
      >
        {initialsOf(name)}
      </span>
    );
  }
  const KindIcon = kind === 'news' ? Megaphone : Users;
  return (
    <span className="relative block flex-shrink-0" style={{ width: size, height: size }} aria-hidden="true">
      <img src={sectorPhoto(sector, kind)} alt="" className="block w-full h-full rounded-full object-cover" />
      <span className="absolute -bottom-0.5 -right-0.5 w-5 h-5 rounded-full bg-[#1F4A34] border-2 border-[#FBFCF8] text-white flex items-center justify-center">
        <KindIcon className="w-2.5 h-2.5" strokeWidth={2.5} />
      </span>
    </span>
  );
};

/** One tick: sent. Two ticks: delivered. Two green ticks: read. */
export const Ticks: React.FC<{ messageId: string; read: boolean; label?: string }> = ({ messageId, read, label }) => {
  // A message written just now shows one tick for a moment, then two
  const sentAt = Number(messageId.match(/-(\d{13})/)?.[1] ?? 0);
  const [delivered, setDelivered] = useState(Date.now() - sentAt > 1200);
  useEffect(() => {
    if (delivered) return;
    const timer = setTimeout(() => setDelivered(true), 1200);
    return () => clearTimeout(timer);
  }, [delivered]);
  const TickIcon = delivered ? CheckCheck : Check;
  const word = !delivered ? 'Message sent' : read ? 'Message read' : 'Message delivered';
  return (
    <span className="inline-flex items-center gap-1">
      {label && delivered && <span>{label}</span>}
      <span role="img" aria-label={word} title={word} className={read && delivered ? 'text-[#3E8E55]' : 'text-[#5B665E]'}>
        <TickIcon className="w-4 h-4" strokeWidth={2} />
      </span>
    </span>
  );
};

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
