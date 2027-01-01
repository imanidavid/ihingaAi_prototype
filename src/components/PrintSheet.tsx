import React, { useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Printer, X } from 'lucide-react';

const BAR_BUTTON = 'px-3.5 h-9 rounded-full text-[13px] font-semibold inline-flex items-center gap-1.5 cursor-pointer transition-colors';

/** A page shown as it looks on paper, with one button to print it or save it as a PDF. */
export const PrintSheet: React.FC<{ label: string; onClose: () => void; children: React.ReactNode }> = ({ label, onClose, children }) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);

  return createPortal(
    // `report-print-root` is the page that index.css prints without the app around it
    <div id="report-print-root" className="fixed inset-0 z-50 overflow-y-auto bg-black/50">
      <div role="dialog" aria-modal="true" aria-label={label} className="max-w-[860px] mx-auto p-3 md:p-6">
        <div className="no-print sticky top-3 z-10 mb-3 p-2.5 pl-5 rounded-full bg-[#1F4A34] text-white flex flex-wrap items-center gap-2 shadow-md">
          <span className="mr-auto text-[14px]">This is how it looks on paper</span>
          <button type="button" autoFocus onClick={() => window.print()} className={`${BAR_BUTTON} bg-white text-[#1F4A34] hover:bg-[#E4ECDB]`}>
            <Printer className="w-4 h-4" strokeWidth={1.75} />
            Print or save as PDF
          </button>
          <button type="button" onClick={onClose} aria-label="Close" className="w-9 h-9 rounded-full hover:bg-white/15 flex items-center justify-center cursor-pointer">
            <X className="w-4 h-4" />
          </button>
        </div>

        <article className="report-paper bg-white rounded-[16px] shadow-xl p-6 md:p-12 space-y-7 text-[#17271D]">{children}</article>
      </div>
    </div>,
    document.body
  );
};
