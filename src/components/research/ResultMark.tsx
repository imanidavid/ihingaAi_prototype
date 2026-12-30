import React from 'react';
import { Check, Hourglass, X } from 'lucide-react';

/** Right (green tick), wrong (white cross) or too early to tell (hourglass). Never a risk colour. */
export const ResultMark: React.FC<{ result: 'right' | 'wrong' | 'early' }> = ({ result }) => {
  const MIcon = result === 'right' ? Check : result === 'wrong' ? X : Hourglass;
  return (
    <span
      aria-hidden="true"
      className={`w-7 h-7 rounded-full border flex items-center justify-center flex-shrink-0 ${
        result === 'right' ? 'bg-[#3E8E55] border-[#3E8E55] text-white' : 'bg-white border-[#17271D]/50 text-[#17271D]'
      }`}
    >
      <MIcon className="w-4 h-4" strokeWidth={result === 'early' ? 1.75 : 2.5} />
    </span>
  );
};
