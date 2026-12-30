import React from 'react';
import { CARD_CLASS, PRIMARY_BUTTON, SECONDARY_BUTTON } from '../coop/CoopUi';

/** Shown only while something is changed: each change as a sentence, then Undo or Save (safety rules, data rules). */
export const UnsavedChangesBar: React.FC<{ changes: string[]; onUndo: () => void; onSave: () => void }> = ({ changes, onUndo, onSave }) =>
  changes.length === 0 ? null : (
    <div role="status" className={`${CARD_CLASS} p-4 flex flex-wrap items-center justify-between gap-3 border-[#1F4A34]/40`}>
      <div className="min-w-0 text-[14px] text-[#17271D]">
        <span className="block font-semibold">
          {changes.length} {changes.length === 1 ? 'change' : 'changes'} not saved yet
        </span>
        {changes.map((c) => (
          <span key={c} className="block">{c}</span>
        ))}
      </div>
      <div className="flex items-center gap-2">
        <button type="button" onClick={onUndo} className={SECONDARY_BUTTON}>
          Undo
        </button>
        <button type="button" onClick={onSave} className={PRIMARY_BUTTON}>
          Save
        </button>
      </div>
    </div>
  );
