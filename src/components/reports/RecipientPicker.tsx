import React, { useState } from 'react';
import { Check, Plus } from 'lucide-react';
import { REPORT_CONTACTS } from '../../data/reportsModuleData';
import { SECONDARY_BUTTON, TEXT_INPUT } from '../coop/CoopUi';

export interface Recipient {
  name: string;
  email: string;
}

/** Tick who gets the report, or add someone (send window and schedule window). */
export const RecipientPicker: React.FC<{ value: Recipient[]; onChange: (next: Recipient[]) => void }> = ({ value, onChange }) => {
  const [isAdding, setIsAdding] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  // Contacts everyone can pick, plus people added to this report
  const [added, setAdded] = useState<Recipient[]>(() => value.filter((v) => !REPORT_CONTACTS.some((c) => c.email === v.email)));
  const people = [...REPORT_CONTACTS, ...added];
  const isPicked = (p: Recipient) => value.some((v) => v.email === p.email);
  const cleanEmail = email.trim().toLowerCase();
  const isTaken = people.some((p) => p.email === cleanEmail);
  const canAdd = name.trim() !== '' && /^\S+@\S+\.\S+$/.test(cleanEmail) && !isTaken;

  return (
    <fieldset className="space-y-2">
      <legend className="mb-1.5 text-[13px] font-semibold text-[#17271D]">Who gets it?</legend>
      {people.map((p) => {
        const on = isPicked(p);
        return (
          <button
            key={p.email}
            type="button"
            role="checkbox"
            aria-checked={on}
            onClick={() => onChange(on ? value.filter((v) => v.email !== p.email) : [...value, p])}
            className={`w-full p-3 rounded-[16px] border text-left flex items-center gap-3 cursor-pointer transition-colors ${
              on ? 'bg-[#E4ECDB] border-[#1F4A34]' : 'bg-white border-[rgba(31,74,52,0.18)] hover:border-[#1F4A34]'
            }`}
          >
            <span className={`w-6 h-6 rounded-full border flex items-center justify-center flex-shrink-0 ${on ? 'bg-[#1F4A34] border-[#1F4A34] text-white' : 'border-[#5B665E]'}`}>
              {on && <Check className="w-3.5 h-3.5" strokeWidth={2.5} />}
            </span>
            <span className="min-w-0">
              <span className="block text-[14px] font-semibold text-[#17271D]">{p.name}</span>
              <span className="block text-[13px] text-[#5B665E] break-all">{p.email}</span>
            </span>
          </button>
        );
      })}
      {isAdding ? (
        <div className="p-3 rounded-[16px] bg-[#F4F6EF] space-y-2">
          <input aria-label="Name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Name" className={TEXT_INPUT} />
          <input aria-label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="Email" className={TEXT_INPUT} />
          {isTaken && <p className="text-[13px] text-[#17271D]">This email is already in the list.</p>}
          <button
            type="button"
            disabled={!canAdd}
            onClick={() => {
              const person = { name: name.trim(), email: cleanEmail };
              setAdded((a) => [...a, person]);
              onChange([...value, person]);
              setName('');
              setEmail('');
              setIsAdding(false);
            }}
            className={SECONDARY_BUTTON}
          >
            Add this person
          </button>
        </div>
      ) : (
        <button type="button" onClick={() => setIsAdding(true)} className="inline-flex items-center gap-1.5 h-9 px-2 text-[13.5px] font-semibold text-[#1F4A34] hover:underline cursor-pointer">
          <Plus className="w-4 h-4" />
          Someone else
        </button>
      )}
    </fieldset>
  );
};
