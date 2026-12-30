import React from 'react';
import { Building2, MapPin, Sprout, Users } from 'lucide-react';
import { CoopGroupRecord } from '../../types';
import { COOP_DIRECTORY } from '../../data/musanzeData';
import { CARD_CLASS } from './CoopUi';

/** The other cooperatives in Musanze, those that farm in the same sectors first. */
export const DirectoryTab: React.FC<{ groupRecords: CoopGroupRecord[] }> = ({ groupRecords }) => {
  const ownSectors = new Set(groupRecords.map((g) => g.sector));
  const others = COOP_DIRECTORY.filter((c) => c.members !== null)
    .map((c) => ({ ...c, isNear: c.sectors.split(', ').some((s) => ownSectors.has(s)) }))
    .sort((a, b) => Number(b.isNear) - Number(a.isNear));

  return (
    <section className="space-y-4" aria-labelledby="coop-others">
      <div>
        <h2 id="coop-others" className="text-[19px] font-semibold text-[#17271D]">Other cooperatives in Musanze</h2>
        <p className="text-[13.5px] text-[#5B665E]">Those that farm in the same sectors as your groups come first. Simulated list for the prototype.</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {others.map((c) => (
          <article key={c.id} className={`${CARD_CLASS} p-5`}>
            <div className="flex items-start gap-3">
              <span className="w-11 h-11 rounded-full bg-[#E4ECDB] text-[#1F4A34] flex items-center justify-center flex-shrink-0">
                <Building2 className="w-5 h-5" strokeWidth={1.5} />
              </span>
              <h3 className="text-[16px] font-semibold text-[#17271D] leading-snug pt-1.5">{c.name}</h3>
            </div>
            <ul className="mt-3 space-y-2 text-[14px] text-[#17271D]">
              <li className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#1F4A34] flex-shrink-0" strokeWidth={1.5} />
                {c.sectors}
                {c.isNear && <span className="text-[#5B665E]">· near your members</span>}
              </li>
              <li className="flex items-center gap-2">
                <Sprout className="w-4 h-4 text-[#1F4A34] flex-shrink-0" strokeWidth={1.5} />
                {c.mainCrops}
              </li>
              <li className="flex items-center gap-2">
                <Users className="w-4 h-4 text-[#1F4A34] flex-shrink-0" strokeWidth={1.5} />
                {c.members} members
              </li>
            </ul>
          </article>
        ))}
      </div>
    </section>
  );
};
