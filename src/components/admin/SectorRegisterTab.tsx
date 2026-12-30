import React, { useEffect, useState } from 'react';
import { Users } from 'lucide-react';
import { SectorRegisterEntry } from '../../types';
import { plainWhen, stampSortKey } from '../../data/musanzeData';
import { CARD_CLASS, ConfirmModal, PRIMARY_BUTTON, SECONDARY_BUTTON } from '../coop/CoopUi';

/**
 * Registered farmers per sector. The administrator owns these numbers; the officer's dashboard,
 * warning reach and reports all read them from the store.
 */
export const SectorRegisterTab: React.FC<{
  sectorRegister: SectorRegisterEntry[];
  onSave: (farmersBySector: Record<string, number>) => void;
}> = ({ sectorRegister, onSave }) => {
  const toDraft = (entries: SectorRegisterEntry[]) =>
    Object.fromEntries(entries.map((e) => [e.sector, String(e.farmers)])) as Record<string, string>;
  const [draft, setDraft] = useState<Record<string, string>>(() => toDraft(sectorRegister));
  const [isConfirmOpen, setIsConfirmOpen] = useState(false);

  useEffect(() => setDraft(toDraft(sectorRegister)), [sectorRegister]);

  const parsed = (sector: string) => Number(draft[sector] || 0);
  const changed = sectorRegister.filter((e) => parsed(e.sector) !== e.farmers);
  const invalid = sectorRegister.some((e) => !draft[e.sector] || parsed(e.sector) <= 0);
  const draftTotal = sectorRegister.reduce((sum, e) => sum + parsed(e.sector), 0);

  const latest = [...sectorRegister].sort((a, b) => stampSortKey(b.updatedAt) - stampSortKey(a.updatedAt))[0];

  return (
    <div className={`${CARD_CLASS} p-5 md:p-6 space-y-5`}>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-[19px] font-semibold text-[#17271D]">
            <span className="tabular-nums">{draftTotal.toLocaleString()}</span> farmers in {sectorRegister.length} sectors
          </h2>
          <p className="text-[13.5px] text-[#5B665E] max-w-xl">
            New warnings are sent to these numbers of farmers, so keep them right. Last changed {plainWhen(latest.updatedAt)} by{' '}
            {latest.updatedBy}.
          </p>
        </div>
        {changed.length > 0 && (
          <div className="flex items-center gap-2">
            <button type="button" onClick={() => setDraft(toDraft(sectorRegister))} className={SECONDARY_BUTTON}>
              Undo
            </button>
            <button type="button" disabled={invalid} onClick={() => setIsConfirmOpen(true)} className={PRIMARY_BUTTON}>
              Save {changed.length} {changed.length === 1 ? 'change' : 'changes'}
            </button>
          </div>
        )}
      </div>

      {invalid && (
        <p role="alert" className="text-[14px] font-medium text-[#17271D]">
          Each sector needs at least 1 farmer.
        </p>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
        {sectorRegister.map((e) => {
          const isChanged = parsed(e.sector) !== e.farmers;
          return (
            <label
              key={e.sector}
              className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 ${
                isChanged ? 'bg-[#E4ECDB] border-[#3E8E55]' : 'bg-white border-[rgba(31,74,52,0.12)]'
              }`}
            >
              <span className="min-w-0">
                <span className="block text-[14.5px] font-semibold text-[#17271D]">{e.sector}</span>
                <span className="block text-[13px] text-[#5B665E]">{isChanged ? `was ${e.farmers.toLocaleString()}` : 'farmers'}</span>
              </span>
              <input
                type="text"
                inputMode="numeric"
                aria-label={`Farmers in ${e.sector}`}
                value={draft[e.sector] ?? ''}
                onChange={(ev) => setDraft((prev) => ({ ...prev, [e.sector]: ev.target.value.replace(/[^0-9]/g, '').slice(0, 5) }))}
                className="w-24 h-11 px-3 rounded-full bg-white border border-[rgba(31,74,52,0.18)] text-[15px] text-right text-[#17271D] tabular-nums focus:outline-none focus:border-[#1F4A34] focus:ring-1 focus:ring-[#1F4A34]"
              />
            </label>
          );
        })}
      </div>

      <ConfirmModal
        isOpen={isConfirmOpen}
        icon={Users}
        title="Save the farmer numbers?"
        body={`${changed.map((e) => `${e.sector}: ${e.farmers.toLocaleString()} becomes ${parsed(e.sector).toLocaleString()}`).join(', ')}. New warnings use the new numbers. Warnings already sent do not change.`}
        confirmLabel="Save numbers"
        onClose={() => setIsConfirmOpen(false)}
        onConfirm={() => {
          onSave(Object.fromEntries(sectorRegister.map((e) => [e.sector, parsed(e.sector)])));
          setIsConfirmOpen(false);
        }}
      />
    </div>
  );
};
