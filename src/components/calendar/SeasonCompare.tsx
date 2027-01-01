import React, { useState } from 'react';
import { History, Pencil } from 'lucide-react';
import { PastSeason } from '../../types';
import { FarmerCropPhase, NOW, formatDMY, parseDMY } from '../../data/musanzeData';
import { SEASON_AXIS_MONTHS, plantingShiftDays, plantingShiftSentence, seasonBar } from '../../data/farmCalendar';
import { CARD_CLASS, CoopModal, EmptyState, PRIMARY_BUTTON, SECONDARY_BUTTON } from '../coop/CoopUi';
import { DatePicker } from '../DatePicker';

const Bar: React.FC<{ label: string; planted: string; harvest: string; now?: boolean }> = ({ label, planted, harvest, now }) => {
  const { left, width } = seasonBar(planted, harvest);
  return (
    <div className="grid grid-cols-[92px_1fr] items-center gap-3">
      <span className={`text-[14px] ${now ? 'font-semibold text-[#17271D]' : 'text-[#5B665E]'}`}>{label}</span>
      <div>
        <div className="relative h-4 rounded-full bg-[#F4F6EF]">
          <div
            className={`absolute inset-y-0 rounded-full ${now ? 'bg-[#3E8E55]' : 'bg-[#E4ECDB] border border-[#1F4A34]/40'}`}
            style={{ left: `${left}%`, width: `${width}%` }}
          />
        </div>
        <span className="mt-1 block text-[14px] text-[#17271D] tabular-nums">
          {now ? `Planted ${planted}, harvest from ${harvest}` : `Planted ${planted}, harvested ${harvest}`}
        </span>
      </div>
    </div>
  );
};

/** Each crop this season against last season: when it was planted and when the harvest starts. */
export const SeasonCompare: React.FC<{
  cropPhases: FarmerCropPhase[];
  pastSeasons: PastSeason[];
  onSave: (crop: string, plantedDate: string, harvestDate: string) => void;
}> = ({ cropPhases, pastSeasons, onSave }) => {
  const [edit, setEdit] = useState<{ crop: string; planted: string; harvest: string } | null>(null);
  const wrongOrder = !!edit?.planted && !!edit.harvest && parseDMY(edit.harvest).getTime() <= parseDMY(edit.planted).getTime();
  const aYearAgo = formatDMY(new Date(parseDMY(NOW.dateFormatted).getFullYear() - 1, 11, 31));

  return (
    <section className="space-y-4" aria-labelledby="season-compare">
      <div>
        <h2 id="season-compare" className="text-[20px] font-semibold text-[#17271D]">This season and last season</h2>
        <p className="text-[15px] text-[#5B665E]">When you planted, and when you harvest.</p>
      </div>
      <div className={`${CARD_CLASS} p-5 md:p-6`}>
        {cropPhases.length === 0 ? (
          <EmptyState icon={History} text="Add the crops you grow in Settings to compare seasons." />
        ) : (
          <>
            <div className="grid grid-cols-[92px_1fr] gap-3 pb-2" aria-hidden="true">
              <span />
              <div className="grid grid-cols-6 text-[13px] text-[#5B665E]">
                {SEASON_AXIS_MONTHS.map((m) => <span key={m}>{m}</span>)}
              </div>
            </div>
            <ul className="divide-y divide-[rgba(31,74,52,0.08)]">
              {cropPhases.map(({ crop, planting, phase }) => {
                const past = pastSeasons.find((p) => p.crop === crop);
                return (
                  <li key={crop} className="py-4 space-y-3">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div>
                        <h3 className="text-[17px] font-semibold text-[#17271D]">{crop}</h3>
                        {past && planting && <p className="text-[15px] text-[#17271D]">{plantingShiftSentence(plantingShiftDays(planting.plantedDate, past.plantedDate))}</p>}
                      </div>
                      <button
                        type="button"
                        onClick={() => setEdit({ crop, planted: past?.plantedDate ?? '', harvest: past?.harvestDate ?? '' })}
                        className="inline-flex items-center gap-1.5 px-3.5 h-9 rounded-full bg-white border border-[rgba(31,74,52,0.22)] text-[14px] font-semibold text-[#1F4A34] hover:bg-[#E4ECDB] cursor-pointer"
                      >
                        <Pencil className="w-4 h-4" strokeWidth={1.75} />
                        {past ? 'Change last season' : 'Add last season'}
                      </button>
                    </div>
                    {planting && phase ? (
                      <Bar label="This season" planted={planting.plantedDate} harvest={phase.harvestFrom} now />
                    ) : (
                      <p className="text-[14px] text-[#5B665E]">{planting ? 'No growth data for this crop yet.' : 'Add the day you planted to see how it is growing.'}</p>
                    )}
                    {past ? (
                      <Bar label="Last season" planted={past.plantedDate} harvest={past.harvestDate} />
                    ) : (
                      <p className="text-[14px] text-[#5B665E]">You have not added last season yet.</p>
                    )}
                  </li>
                );
              })}
            </ul>
          </>
        )}
      </div>

      <CoopModal
        isOpen={!!edit}
        onClose={() => setEdit(null)}
        title={edit ? `${edit.crop}, last season` : ''}
        subtitle="If you do not know the exact day, choose one close to it."
        icon={History}
        footer={
          <>
            {wrongOrder && <span className="text-[14px] text-[#17271D]">The harvest must be after planting.</span>}
            <button type="button" onClick={() => setEdit(null)} className={SECONDARY_BUTTON}>Cancel</button>
            <button
              type="button"
              disabled={!edit?.planted || !edit.harvest || wrongOrder}
              onClick={() => {
                if (edit) onSave(edit.crop, edit.planted, edit.harvest);
                setEdit(null);
              }}
              className={PRIMARY_BUTTON}
            >
              Save
            </button>
          </>
        }
      >
        {edit && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <DatePicker label="Planted on" value={edit.planted} maxDate={aYearAgo} onChange={(planted) => setEdit({ ...edit, planted })} />
            <DatePicker label="Harvest started on" value={edit.harvest} maxDate={NOW.dateFormatted} onChange={(harvest) => setEdit({ ...edit, harvest })} />
          </div>
        )}
      </CoopModal>
    </section>
  );
};
