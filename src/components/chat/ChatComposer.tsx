import React, { useEffect, useRef, useState } from 'react';
import { AlertTriangle, ImagePlus, Languages, Mic, Send, X } from 'lucide-react';
import { SMS_LIMIT } from '../../data/chatData';
import { getLanguage } from '../../i18n/translate';
import type { WarningItem } from '../../types';
import { RiskMark, clock, warningTitle } from './ChatParts';

const MAX_VOICE_SECONDS = 60;
const MAX_PHOTO_SIDE = 1024;

export interface ChatDraft {
  text: string;
  photo?: string;
  voice?: { src: string; seconds: number };
  /** An official warning to share. */
  warningId?: string;
}

/** A phone photo is several MB: make it small enough to share between open tabs. */
async function shrinkPhoto(file: File): Promise<string> {
  const image = await createImageBitmap(file);
  const scale = Math.min(1, MAX_PHOTO_SIDE / Math.max(image.width, image.height));
  const canvas = document.createElement('canvas');
  canvas.width = Math.round(image.width * scale);
  canvas.height = Math.round(image.height * scale);
  canvas.getContext('2d')!.drawImage(image, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL('image/jpeg', 0.8);
}

const toDataUrl = (blob: Blob) =>
  new Promise<string>((resolve) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.readAsDataURL(blob);
  });

const ROUND = 'w-11 h-11 rounded-full flex items-center justify-center flex-shrink-0 cursor-pointer transition-colors';
const ADD = 'h-10 px-2 rounded-full inline-flex items-center gap-1 text-[13.5px] font-semibold text-[#1F4A34] hover:bg-[#E4ECDB] cursor-pointer';

interface ChatComposerProps {
  placeholder: string;
  onSend: (draft: ChatDraft) => void;
  /** News to a sector: text only, in one or two languages (it also goes out by SMS and call). */
  onSendNews?: (words: { en: string; rw: string }) => void;
  /** The text travels as an SMS: 160 characters, no photo or voice. */
  bySms?: boolean;
  /** Active warnings a person can share in this chat. */
  warnings?: WarningItem[];
}

/** The box at the bottom of a chat: your words, then what you can add, and Send. */
export const ChatComposer: React.FC<ChatComposerProps> = ({ placeholder, onSend, onSendNews, bySms = false, warnings = [] }) => {
  const textOnly = bySms || !!onSendNews;
  const [text, setText] = useState('');
  const [otherText, setOtherText] = useState('');
  const [twoLanguages, setTwoLanguages] = useState(false);
  const [photo, setPhoto] = useState<string | null>(null);
  const [warning, setWarning] = useState<WarningItem | null>(null);
  const [choosingWarning, setChoosingWarning] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [seconds, setSeconds] = useState<number | null>(null); // set while recording
  const recorderRef = useRef<MediaRecorder | null>(null);
  const keepRef = useRef(false);
  const secondsRef = useRef(0);
  const fileRef = useRef<HTMLInputElement>(null);
  const areaRef = useRef<HTMLTextAreaElement>(null);
  const recording = seconds !== null;

  const finish = (keep: boolean) => {
    keepRef.current = keep;
    recorderRef.current?.stop();
  };
  // Leaving the chat drops a recording that was not sent
  useEffect(() => () => {
    keepRef.current = false;
    if (recorderRef.current?.state === 'recording') recorderRef.current.stop();
  }, []);
  useEffect(() => {
    if (!recording) return;
    const timer = setInterval(() => {
      secondsRef.current += 1;
      setSeconds(secondsRef.current);
      if (secondsRef.current >= MAX_VOICE_SECONDS) finish(true);
    }, 1000);
    return () => clearInterval(timer);
  }, [recording]);
  // The box grows with the words, up to about five lines
  useEffect(() => {
    const area = areaRef.current;
    if (!area) return;
    area.style.height = 'auto';
    area.style.height = `${Math.min(area.scrollHeight, 120)}px`;
  }, [text]);

  const record = async () => {
    setProblem(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const parts: Blob[] = [];
      recorder.ondataavailable = (e) => parts.push(e.data);
      recorder.onstop = async () => {
        stream.getTracks().forEach((track) => track.stop());
        const length = secondsRef.current;
        setSeconds(null);
        if (!keepRef.current) return;
        if (length < 1) setProblem('Too short. Talk for at least one second.');
        else onSend({ text: '', voice: { src: await toDataUrl(new Blob(parts, { type: recorder.mimeType })), seconds: length } });
      };
      recorderRef.current = recorder;
      secondsRef.current = 0;
      recorder.start();
      setSeconds(0);
    } catch {
      setProblem('The microphone is off. Allow it in your browser and try again.');
    }
  };

  const choosePhoto = async (file?: File) => {
    if (!file) return;
    setProblem(null);
    try {
      setPhoto(await shrinkPhoto(file));
    } catch {
      setProblem('This file is not a photo we can open.');
    }
  };

  const canSend = text.trim() !== '' || photo !== null || warning !== null;
  const send = () => {
    if (!canSend) return;
    const words = text.trim();
    if (onSendNews) {
      const other = (twoLanguages && otherText.trim()) || words;
      onSendNews(getLanguage() === 'rw' ? { rw: words, en: other } : { en: words, rw: other });
    } else {
      onSend({ text: words, photo: photo ?? undefined, warningId: warning?.id });
    }
    setText('');
    setOtherText('');
    setTwoLanguages(false);
    setPhoto(null);
    setWarning(null);
    setProblem(null);
  };

  const boxClass =
    'w-full resize-none bg-transparent text-[15px] leading-snug text-[#17271D] placeholder:text-[#5B665E] focus:outline-none';
  const otherLanguage = getLanguage() === 'rw' ? 'English' : 'Kinyarwanda';

  return (
    <div className="flex-shrink-0 border-t border-[rgba(31,74,52,0.10)] bg-[#FBFCF8] px-3 py-3 space-y-2">
      {problem && <p role="alert" className="px-2 text-[13px] text-[#17271D]">{problem}</p>}
      {photo && (
        <div className="relative w-24">
          <img src={photo} alt="Photo to send" className="w-24 h-24 rounded-[12px] object-cover" />
          <button
            type="button"
            onClick={() => setPhoto(null)}
            aria-label="Remove the photo"
            className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-[#1F4A34] text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {warning && (
        <div className="flex items-center gap-2 pl-3 pr-1 py-1 rounded-[12px] bg-[#F4F6EF]">
          <RiskMark level={warning.severity} />
          <span className="flex-1 min-w-0 truncate text-[14px] font-semibold text-[#17271D]">{warningTitle(warning)}</span>
          <button type="button" onClick={() => setWarning(null)} aria-label="Do not share this warning" className="w-9 h-9 rounded-full flex items-center justify-center hover:bg-[#E4ECDB] cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
      {choosingWarning && (
        <div className="rounded-[12px] border border-[rgba(31,74,52,0.18)] bg-white p-2">
          <p className="px-2 py-1 text-[13px] font-semibold text-[#5B665E]">Which warning do you want to share?</p>
          {warnings.map((w) => (
            <button
              key={w.id}
              type="button"
              onClick={() => {
                setWarning(w);
                setChoosingWarning(false);
              }}
              className="w-full flex items-center gap-2 px-2 py-2 rounded-[10px] text-left hover:bg-[#F4F6EF] cursor-pointer"
            >
              <RiskMark level={w.severity} />
              <span className="flex-1 min-w-0">
                <span className="block text-[14.5px] font-semibold text-[#17271D] leading-tight">{warningTitle(w)}</span>
                <span className="block text-[13px] text-[#5B665E]">{w.affectedArea}</span>
              </span>
            </button>
          ))}
        </div>
      )}

      {recording ? (
        <div className="flex items-center gap-2">
          <button type="button" onClick={() => finish(false)} aria-label="Delete the recording" className={`${ROUND} text-[#5B665E] hover:bg-[#E4ECDB]`}>
            <X className="w-5 h-5" />
          </button>
          <div className="flex-1 h-11 px-4 rounded-full bg-[#E4ECDB] flex items-center gap-2 text-[15px] text-[#17271D]" role="status">
            <Mic className="w-4 h-4 text-[#1F4A34] animate-pulse" strokeWidth={2} />
            <span className="flex-1">Recording…</span>
            <span lang="und" className="tabular-nums">{clock(seconds ?? 0)}</span>
          </div>
          <button type="button" onClick={() => finish(true)} aria-label="Send the voice message" className={`${ROUND} bg-[#1F4A34] text-white hover:bg-[#2C6343]`}>
            <Send className="w-5 h-5" strokeWidth={1.75} />
          </button>
        </div>
      ) : (
        <div className="rounded-[14px] bg-white border border-[rgba(31,74,52,0.18)] focus-within:border-[#1F4A34]">
          <div className="px-4 pt-3 pb-1">
            <textarea
              ref={areaRef}
              rows={1}
              value={text}
              maxLength={textOnly ? SMS_LIMIT : 1000}
              onChange={(e) => setText(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
                  e.preventDefault();
                  send();
                }
              }}
              placeholder={placeholder}
              aria-label={placeholder}
              className={`${boxClass} block`}
            />
            {twoLanguages && (
              <textarea
                rows={2}
                value={otherText}
                maxLength={SMS_LIMIT}
                onChange={(e) => setOtherText(e.target.value)}
                placeholder={`The same news in ${otherLanguage}`}
                aria-label={`The same news in ${otherLanguage}`}
                className={`${boxClass} mt-2 pt-2 border-t border-[rgba(31,74,52,0.10)]`}
              />
            )}
          </div>
          <div className="flex items-center flex-wrap gap-x-0.5 px-1.5 pb-1.5">
            {!textOnly && (
              <>
              <input
                ref={fileRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  choosePhoto(e.target.files?.[0]);
                  e.target.value = '';
                }}
              />
                <button type="button" onClick={() => fileRef.current?.click()} aria-label="Add a photo" className={ADD}>
                  <ImagePlus className="w-5 h-5" strokeWidth={1.5} />
                  <span>Photo</span>
                </button>
                <button type="button" onClick={record} aria-label="Record a voice message" className={ADD}>
                  <Mic className="w-5 h-5" strokeWidth={1.5} />
                  <span>Talk</span>
                </button>
                {warnings.length > 0 && (
                  <button type="button" onClick={() => setChoosingWarning((v) => !v)} aria-expanded={choosingWarning} aria-label="Share a warning" className={ADD}>
                    <AlertTriangle className="w-5 h-5" strokeWidth={1.5} />
                    <span>Warning</span>
                  </button>
                )}
              </>
            )}
            <button
              type="button"
              onClick={send}
              disabled={!canSend}
              className="ml-auto h-10 px-4 rounded-full bg-[#1F4A34] text-white text-[14px] font-semibold inline-flex items-center gap-1.5 hover:bg-[#2C6343] cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <Send className="w-4 h-4" strokeWidth={1.75} />
              <span>Send</span>
            </button>
          </div>
        </div>
      )}

      {textOnly && (
        <div className="px-2 flex items-center justify-between gap-3 text-[12.5px] text-[#5B665E]">
          {onSendNews ? (
            <button
              type="button"
              onClick={() => setTwoLanguages((v) => !v)}
              aria-pressed={twoLanguages}
              className="inline-flex items-center gap-1.5 font-semibold text-[#1F4A34] cursor-pointer hover:underline"
            >
              <Languages className="w-4 h-4" strokeWidth={1.5} />
              <span>{twoLanguages ? 'Use one language' : `Add it in ${otherLanguage} too`}</span>
            </button>
          ) : (
            <span>Goes out as an SMS.</span>
          )}
          <span className="tabular-nums">{text.length} of {SMS_LIMIT} letters</span>
        </div>
      )}
    </div>
  );
};
