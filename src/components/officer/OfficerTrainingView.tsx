import React, { useEffect, useState } from 'react';
import { BookOpen, Eye, GraduationCap, Pencil, Plus, Send, Trash2 } from 'lucide-react';
import { CoopAudience, CoopGroupRecord, TrainingMaterial, TrainingShare } from '../../types';
import { OFFICER_DATA, TRAINING_FORMATS, formatDayShort } from '../../data/musanzeData';
import { FORMAT_ICON, LessonBody, LessonModal, MaterialThumb } from '../TrainingUi';
import { PillSelect } from '../PillSelect';
import {
  CARD_CLASS,
  ConfirmModal,
  CoopModal,
  EmptyState,
  NeutralChip,
  PRIMARY_BUTTON,
  SECONDARY_BUTTON,
  TEXT_INPUT,
} from '../coop/CoopUi';

const MAX_TITLE_WORDS = 10;
const wordCount = (t: string) => t.trim().split(/\s+/).filter(Boolean).length;

const chip = (on: boolean) =>
  `px-3 h-9 rounded-full text-[12.5px] border cursor-pointer transition-colors ${
    on ? 'bg-[#1F4A34] text-white border-[#1F4A34]' : 'bg-white text-[#17271D] border-[rgba(31,74,52,0.18)] hover:border-[#1F4A34]'
  }`;

/** Officer writes the lessons farmers open from Recommendations or their bell. */
export const OfficerTrainingView: React.FC<{
  materials: TrainingMaterial[];
  shares: TrainingShare[];
  /** Cooperative groups, used to publish a lesson to the farmers of one sector. */
  groupRecords: CoopGroupRecord[];
  authorName: string;
  onSave: (material: TrainingMaterial) => void;
  onRemove: (id: string) => void;
  /** Publish a lesson so farmers get a bell item and a "Learn" row. */
  onShare: (material: TrainingMaterial, audience: CoopAudience) => void;
}> = ({ materials, shares, groupRecords, authorName, onSave, onRemove, onShare }) => {
  const [editing, setEditing] = useState<TrainingMaterial | 'new' | null>(null);
  const [reading, setReading] = useState<TrainingMaterial | null>(null);
  const [toRemove, setToRemove] = useState<TrainingMaterial | null>(null);
  const [shareFor, setShareFor] = useState<TrainingMaterial | null>(null);
  const [shareSector, setShareSector] = useState('All farmers');

  // Who got each lesson, in words: "All farmers" or the group names
  const audienceText = (aud: CoopAudience) =>
    aud === 'all' ? 'all farmers' : aud.map((id) => groupRecords.find((g) => g.id === id)?.name ?? id).join(', ');
  const sharesOf = (id: string) => shares.filter((s) => s.materialId === id);
  const neverShared = materials.filter((m) => sharesOf(m.id).length === 0);
  // Not shared yet first, so the lessons that need a step are on top
  const ordered = [...neverShared, ...materials.filter((m) => sharesOf(m.id).length > 0)];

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
            <GraduationCap className="w-3.5 h-3.5 text-[#E4ECDB]" strokeWidth={2} />
            <span>Training · Musanze</span>
          </div>
          <h1 className="text-[26px] md:text-[28px] font-normal leading-tight tracking-tight max-w-3xl">
            {materials.length === 0
              ? 'No lessons yet.'
              : `${materials.length} ${materials.length === 1 ? 'lesson' : 'lessons'}. ${
                  neverShared.length === 0 ? 'Every one has reached farmers.' : `${neverShared.length} not shared with farmers yet.`
                }`}
          </h1>
          <p className="mt-2 text-[15px] text-white/90 max-w-3xl">
            Write short lessons farmers open on their phone. Publish one to a sector and those farmers get it in their bell and under Advice.
          </p>
          <button
            type="button"
            onClick={() => setEditing('new')}
            className="mt-5 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-[#17271D] text-[13px] font-semibold hover:bg-[#F4F6EF] transition-all shadow-xs cursor-pointer"
          >
            <Plus className="w-4 h-4 text-[#1F4A34]" strokeWidth={2} />
            Add a lesson
          </button>
        </div>
      </div>

      {materials.length === 0 ? (
        <div className={CARD_CLASS}>
          <EmptyState icon={BookOpen} text="No lessons yet. Use “Add a lesson” to write the first one." />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
          {ordered.map((m) => {
            const Icon = FORMAT_ICON[m.format];
            const mine = sharesOf(m.id);
            const stepCount = m.content.split('\n').filter((x) => x.trim()).length;
            return (
              <div key={m.id} className={`${CARD_CLASS} overflow-hidden flex flex-col`}>
                <button type="button" onClick={() => setReading(m)} className="relative block cursor-pointer" aria-label={`Preview ${m.title}`}>
                  <MaterialThumb material={m} />
                  <span className="absolute top-3 left-3">
                    <NeutralChip>
                      <Icon className="w-3.5 h-3.5" strokeWidth={1.5} />
                      {m.format} · {m.length}
                    </NeutralChip>
                  </span>
                </button>
                <div className="p-4 flex flex-col gap-2 flex-1">
                  <span className="text-[12.5px] text-[#5B665E]">
                    {m.language} · {stepCount} {stepCount === 1 ? 'step' : 'steps'}
                  </span>
                  <h3 className="text-[16px] font-semibold text-[#17271D] leading-snug">{m.title}</h3>
                  <p className="text-[13.5px] text-[#5B665E] leading-snug flex-1">{m.summary}</p>
                  {mine.length === 0 ? (
                    <span className="text-[13px] font-semibold text-[#17271D]">Not shared with farmers yet</span>
                  ) : (
                    <span className="text-[13px] text-[#1F4A34]">
                      <span className="font-semibold">Shared</span> with {audienceText(mine[0].audience)} on {formatDayShort(mine[0].sharedOn)}
                      {mine.length > 1 ? ` (+${mine.length - 1} more)` : ''}
                    </span>
                  )}
                  <div className="mt-2 flex flex-wrap items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setShareFor(m);
                        setShareSector('All farmers');
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-full bg-[#1F4A34] text-white text-[13px] font-semibold hover:bg-[#2C6343] cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" strokeWidth={1.75} />
                      {mine.length === 0 ? 'Publish' : 'Publish again'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setReading(m)}
                      className="inline-flex items-center gap-1.5 px-3 h-9 rounded-full bg-white border border-[rgba(31,74,52,0.18)] text-[13px] font-medium text-[#1F4A34] hover:bg-[#E4ECDB] cursor-pointer"
                    >
                      <Eye className="w-3.5 h-3.5" strokeWidth={1.75} />
                      Preview
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditing(m)}
                      aria-label={`Edit ${m.title}`}
                      className="w-9 h-9 rounded-full flex items-center justify-center text-[#1F4A34] border border-[rgba(31,74,52,0.18)] hover:bg-[#E4ECDB] cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" strokeWidth={1.75} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setToRemove(m)}
                      aria-label={`Remove ${m.title}`}
                      className="w-9 h-9 rounded-full flex items-center justify-center text-[#5B665E] hover:text-[#17271D] hover:bg-[#E4ECDB] cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" strokeWidth={1.75} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <LessonEditor
        item={editing}
        authorName={authorName}
        onClose={() => setEditing(null)}
        onSave={(m) => {
          onSave(m);
          setEditing(null);
        }}
      />
      <LessonModal material={reading} onClose={() => setReading(null)} />
      <CoopModal
        isOpen={!!shareFor}
        onClose={() => setShareFor(null)}
        title={shareFor ? `Publish “${shareFor.title}”` : 'Publish lesson'}
        subtitle="Farmers see it in their bell and under Advice → Listen and learn."
        icon={Send}
        footer={
          <>
            <button type="button" onClick={() => setShareFor(null)} className={SECONDARY_BUTTON}>
              Cancel
            </button>
            <button
              type="button"
              className={PRIMARY_BUTTON}
              onClick={() => {
                if (!shareFor) return;
                const audience: CoopAudience =
                  shareSector === 'All farmers'
                    ? 'all'
                    : groupRecords.filter((g) => g.sector === shareSector).map((g) => g.id);
                onShare(shareFor, audience);
                setShareFor(null);
              }}
            >
              <Send className="w-3.5 h-3.5" />
              Publish
            </button>
          </>
        }
      >
        <div className="space-y-2">
          <span className="text-[12px] font-semibold text-[#17271D]">Who should see it?</span>
          <PillSelect
            value={shareSector}
            onChange={setShareSector}
            options={[
              { value: 'All farmers', label: 'All farmers' },
              ...[...new Set(groupRecords.map((g) => g.sector))].map((sector) => ({
                value: sector,
                label: `${sector} growers`,
              })),
            ]}
          />
        </div>
      </CoopModal>
      <ConfirmModal
        isOpen={!!toRemove}
        title="Remove lesson?"
        body={
          toRemove
            ? `Farmers will no longer be able to open "${toRemove.title}".${
                shares.some((s) => s.materialId === toRemove.id)
                  ? ` It was shared on ${formatDayShort(shares.find((s) => s.materialId === toRemove.id)!.sharedOn)}.`
                  : ''
              }`
            : ''
        }
        confirmLabel="Remove"
        icon={Trash2}
        onConfirm={() => {
          if (toRemove) onRemove(toRemove.id);
          setToRemove(null);
        }}
        onClose={() => setToRemove(null)}
      />
    </div>
  );
};

const LessonEditor: React.FC<{
  item: TrainingMaterial | 'new' | null;
  authorName: string;
  onClose: () => void;
  onSave: (m: TrainingMaterial) => void;
}> = ({ item, authorName, onClose, onSave }) => {
  const [title, setTitle] = useState('');
  const [format, setFormat] = useState<TrainingMaterial['format']>('Guide');
  const [language, setLanguage] = useState<TrainingMaterial['language']>('Kinyarwanda');
  const [length, setLength] = useState('');
  const [summary, setSummary] = useState('');
  const [content, setContent] = useState('');

  useEffect(() => {
    if (!item) return;
    const m = item === 'new' ? null : item;
    setTitle(m?.title || '');
    setFormat(m?.format || 'Guide');
    setLanguage(m?.language || 'Kinyarwanda');
    setLength(m?.length || '');
    setSummary(m?.summary || '');
    setContent(m?.content || '');
  }, [item]);

  if (!item) return null;
  const isEdit = item !== 'new';
  const words = wordCount(title);
  const canSave = words > 0 && words <= MAX_TITLE_WORDS && summary.trim() !== '' && content.trim() !== '' && length.trim() !== '';

  return (
    <CoopModal
      isOpen
      onClose={onClose}
      title={isEdit ? 'Edit lesson' : 'Add a lesson'}
      subtitle="Short and plain: farmers read or hear it on a phone"
      icon={BookOpen}
      footer={
        <>
          <button type="button" onClick={onClose} className={SECONDARY_BUTTON}>
            Cancel
          </button>
          <button
            type="button"
            disabled={!canSave}
            onClick={() =>
              onSave({
                ...(isEdit ? item : {}),
                id: isEdit ? item.id : `tm-demo-${Date.now()}`,
                title: title.trim(),
                format,
                language,
                length: length.trim(),
                summary: summary.trim(),
                content: content.trim(),
                authorName: isEdit ? item.authorName || authorName : authorName,
              })
            }
            className={`${PRIMARY_BUTTON} disabled:opacity-50`}
          >
            {isEdit ? 'Save changes' : 'Add lesson'}
          </button>
        </>
      }
    >
      <label className="block">
        <span className="flex items-center justify-between mb-1.5">
          <span className="text-[12px] font-semibold text-[#17271D]">Title</span>
          <span className="text-[11.5px] text-[#5B665E] tabular-nums">
            {words}/{MAX_TITLE_WORDS} words
          </span>
        </span>
        <input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Storing seed potatoes" className={TEXT_INPUT} />
      </label>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <span className="block text-[12px] font-semibold text-[#17271D] mb-1.5">Format</span>
          <div className="flex flex-wrap gap-2">
            {TRAINING_FORMATS.map((f) => (
              <button key={f} type="button" aria-pressed={format === f} onClick={() => setFormat(f)} className={chip(format === f)}>
                {f}
              </button>
            ))}
          </div>
        </div>
        <div>
          <span className="block text-[12px] font-semibold text-[#17271D] mb-1.5">Language</span>
          <div className="flex flex-wrap gap-2">
            {(['Kinyarwanda', 'English'] as const).map((l) => (
              <button key={l} type="button" aria-pressed={language === l} onClick={() => setLanguage(l)} className={chip(language === l)}>
                {l}
              </button>
            ))}
          </div>
        </div>
      </div>
      <label className="block">
        <span className="block text-[12px] font-semibold text-[#17271D] mb-1.5">Length</span>
        <input value={length} onChange={(e) => setLength(e.target.value)} placeholder={format === 'Guide' ? 'e.g. 2 pages' : 'e.g. 4 min'} className={TEXT_INPUT} />
      </label>
      <label className="block">
        <span className="block text-[12px] font-semibold text-[#17271D] mb-1.5">What farmers learn (one line)</span>
        <input value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="e.g. Keep seed dry and dark so it sprouts well." className={TEXT_INPUT} />
      </label>
      <label className="block">
        <span className="block text-[12px] font-semibold text-[#17271D] mb-1.5">
          Steps (one per line{format === 'Guide' ? '' : '; also the script of the recording'})
        </span>
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          rows={5}
          placeholder={'Choose healthy tubers.\nStore them in a dry, dark place.'}
          className="w-full px-4 py-3 rounded-[16px] bg-white border border-[rgba(31,74,52,0.18)] text-[13px] text-[#17271D] placeholder:text-[#5B665E] focus:outline-none focus:border-[#1F4A34]"
        />
      </label>
      {/* How it looks to farmers, as you write */}
      <div className="space-y-1.5">
        <span className="block text-[12px] font-semibold text-[#17271D]">What farmers will see</span>
        <div className="p-3.5 rounded-[14px] bg-[#F4F6EF] border border-[rgba(31,74,52,0.10)] space-y-2">
          <span className="block text-[15px] font-semibold text-[#17271D]">{title.trim() || 'Lesson title'}</span>
          <LessonBody
            material={{
              id: 'preview',
              title: title.trim() || 'Lesson title',
              format,
              language,
              length: length.trim(),
              summary: summary.trim() || 'What farmers learn, in one line.',
              content: content.trim() || 'Your steps appear here, one per line.',
            }}
          />
        </div>
      </div>
    </CoopModal>
  );
};
