import React from 'react';
import { FarmerCropPhase, MONTH_NAMES, MUSANZE_SEASON_CALENDAR, NOW, farmerRiskWord, formatDayShort } from '../../data/musanzeData';
import { CalendarDanger, CalendarItem, dangerDays, isUpcoming } from '../../data/farmCalendar';
import { PrintSheet } from '../PrintSheet';
import { CALENDAR_KIND, ItemTitle } from './CalendarRows';

const TH = 'py-2 pr-3 text-left text-[13px] font-semibold text-[#5B665E]';
const TD = 'py-2 pr-3 align-top text-[14px]';

/** The calendar on paper: dangers, then the dates month by month with a box to tick for each job, then the crops. */
export const CalendarPrint: React.FC<{
  farmerName: string;
  place: string;
  items: CalendarItem[];
  dangers: CalendarDanger[];
  cropPhases: FarmerCropPhase[];
  onClose: () => void;
}> = ({ farmerName, place, items, dangers, cropPhases, onClose }) => {
  const coming = items.filter(isUpcoming);
  const months = [...new Set(coming.map((i) => i.date.slice(3)))];
  const planted = cropPhases.filter((c) => c.planting && c.phase);

  return (
    <PrintSheet label="Print my calendar" onClose={onClose}>
      <header className="border-b border-[#17271D]/15 pb-4">
        <p className="text-[13px] text-[#5B665E]">IHINGA AI</p>
        <h1 className="mt-1 text-[26px] font-semibold leading-tight">My season calendar</h1>
        <p className="mt-1 text-[14px] text-[#5B665E]">
          <span>{farmerName}</span> · <span>{place}</span> · <span>{MUSANZE_SEASON_CALENDAR.seasonName}</span>
        </p>
      </header>

      {dangers.length > 0 && (
        <section>
          <h2 className="text-[18px] font-semibold">Days with danger</h2>
          <ul className="mt-2 space-y-1.5">
            {dangers.map((d) => (
              <li key={d.id} className="text-[15px]">
                <span className="font-semibold">{dangerDays(d)}</span> · <span>{d.title}</span> · <span>{farmerRiskWord(d.level)}</span>
              </li>
            ))}
          </ul>
        </section>
      )}

      {coming.length === 0 && <p className="text-[15px]">Nothing is planned yet.</p>}
      {months.map((m) => (
        <section key={m}>
          <h2 className="text-[18px] font-semibold">{`${MONTH_NAMES[Number(m.slice(0, 2)) - 1]} ${m.slice(3)}`}</h2>
          <table className="mt-1 w-full table-fixed">
            <thead>
              <tr className="border-b border-[#17271D]/20">
                <th scope="col" className={`${TH} w-[15%]`}>Day</th>
                <th scope="col" className={TH}>What to do</th>
                <th scope="col" className={`${TH} w-[21%]`}>Crop</th>
                <th scope="col" className={`${TH} w-[21%]`}>From</th>
                <th scope="col" className={`${TH} w-[11%]`}>Done</th>
              </tr>
            </thead>
            <tbody>
              {coming.filter((i) => i.date.slice(3) === m).map((i) => (
                <tr key={i.id} className="border-b border-[#17271D]/10">
                  <td className={`${TD} tabular-nums font-semibold`}>{formatDayShort(i.date)}</td>
                  <td className={TD}>
                    <ItemTitle item={i} />
                    {(i.time || i.note) && (
                      <span className="block text-[13px] text-[#5B665E]">
                        {i.time && <span>{i.time} </span>}
                        {i.note && <span>{i.note}</span>}
                      </span>
                    )}
                  </td>
                  <td className={TD}>{i.crop ?? (i.kind === 'coop' ? '' : 'All crops')}</td>
                  <td className={TD}>{CALENDAR_KIND[i.kind].label}</td>
                  <td className={TD}>
                    {i.canRemind && <span className="inline-block w-5 h-5 border border-[#17271D]/60 rounded-[4px]" />}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ))}

      {planted.length > 0 && (
        <section>
          <h2 className="text-[18px] font-semibold">My crops</h2>
          <table className="mt-1 w-full table-fixed">
            <thead>
              <tr className="border-b border-[#17271D]/20">
                {['Crop', 'Planted on', 'Now', 'Harvest'].map((h) => <th key={h} scope="col" className={TH}>{h}</th>)}
              </tr>
            </thead>
            <tbody>
              {planted.map(({ crop, phase }) => (
                <tr key={crop} className="border-b border-[#17271D]/10">
                  <td className={`${TD} font-semibold`}>{crop}</td>
                  <td className={`${TD} tabular-nums`}>{phase!.plantedDate}</td>
                  <td className={TD}>{phase!.stage}</td>
                  <td className={`${TD} tabular-nums`}>{phase!.harvestFrom} – {phase!.harvestTo}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}

      <footer className="pt-3 border-t border-[#17271D]/15 text-[13px] text-[#5B665E]">
        <p>Printed {NOW.dateFormatted}. Danger days can change: look at the app or listen to your officer.</p>
        <p>IHINGA AI prototype · simulated data</p>
      </footer>
    </PrintSheet>
  );
};
