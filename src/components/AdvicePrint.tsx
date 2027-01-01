import React from 'react';
import { CropAdvisory } from '../types';
import { NOW } from '../data/musanzeData';
import { PrintSheet } from './PrintSheet';

/** One piece of advice on paper, for the farmer to keep or show to someone without a phone. */
export const AdvicePrint: React.FC<{ advice: CropAdvisory; onClose: () => void }> = ({ advice, onClose }) => (
  <PrintSheet label="Print this advice" onClose={onClose}>
    <header className="border-b border-[#17271D]/15 pb-4">
      <p className="text-[13px] text-[#5B665E]">IHINGA AI</p>
      <h1 className="mt-1 text-[26px] font-semibold leading-tight">{advice.farmerTitle ?? advice.oneLineAdvice}</h1>
      <p className="mt-1 text-[17px] font-semibold text-[#1F4A34]">{advice.farmerAction ?? advice.title}</p>
      <p className="mt-2 text-[14px] text-[#5B665E]">
        <span>{advice.crop}</span> · <span>{advice.timing}</span>
      </p>
    </header>
    <section>
      <h2 className="text-[18px] font-semibold">What to do</h2>
      <ol className="mt-2 space-y-2">
        {advice.mitigationSteps.map((step, i) => (
          <li key={step} className="flex items-start gap-3 text-[16px]">
            <span className="w-7 font-semibold tabular-nums">{i + 1}.</span>
            <span>{step}</span>
          </li>
        ))}
      </ol>
    </section>
    <section>
      <h2 className="text-[18px] font-semibold">Why this advice</h2>
      <p className="mt-1 text-[15px] leading-relaxed">{advice.whyAdvice}</p>
    </section>
    <footer className="pt-3 border-t border-[#17271D]/15 text-[13px] text-[#5B665E]">
      {advice.authorName && <p>Advice from {advice.authorName}, your officer</p>}
      <p>Printed {NOW.dateFormatted}. Advice can change with the weather: look at the app or listen to your officer.</p>
      <p>IHINGA AI prototype · simulated data</p>
    </footer>
  </PrintSheet>
);
