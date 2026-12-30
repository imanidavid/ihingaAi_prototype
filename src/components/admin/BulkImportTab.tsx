import React, { useMemo, useRef, useState } from 'react';
import { AlertCircle, Check, CheckCircle2, FileSpreadsheet, Upload } from 'lucide-react';
import { UserAccount } from '../../types';
import { NOW } from '../../data/musanzeData';
import {
  COOPERATIVE_OPTIONS,
  SAMPLE_MEMBER_IMPORT_CSV,
  parseMemberCsv,
} from '../../data/rwandaAdminData';
import { PillSelect } from '../PillSelect';
import { CARD_CLASS, PRIMARY_BUTTON, SECONDARY_BUTTON } from '../coop/CoopUi';

const Step: React.FC<{ n: number; title: string; children: React.ReactNode }> = ({ n, title, children }) => (
  <section className="flex items-start gap-4">
    <span className="w-8 h-8 rounded-full bg-[#1F4A34] text-white text-[14px] font-semibold flex items-center justify-center flex-shrink-0">{n}</span>
    <div className="min-w-0 flex-1 space-y-3">
      <h3 className="text-[16px] font-semibold text-[#17271D] pt-1">{title}</h3>
      {children}
    </div>
  </section>
);

/** Add a cooperative's members from a list (CSV): choose cooperative → choose file → check and add. */
export const BulkImportTab: React.FC<{
  accounts: UserAccount[];
  onImport: (accounts: UserAccount[], cooperative: string) => void;
}> = ({ accounts, onImport }) => {
  const [cooperative, setCooperative] = useState('Musanze Potato Growers Cooperative');
  const [csv, setCsv] = useState<string | null>(null);
  const [fileName, setFileName] = useState('');
  /** The last import, so the page says it worked. */
  const [added, setAdded] = useState<{ count: number; cooperative: string } | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  const parsed = useMemo(() => (csv === null ? null : parseMemberCsv(csv, accounts)), [csv, accounts]);
  const valid = parsed ? parsed.rows.filter((r) => r.errors.length === 0) : [];
  const invalid = parsed ? parsed.rows.filter((r) => r.errors.length > 0) : [];

  const handleFile = (file: File | undefined) => {
    if (!file) return;
    file.text().then((text) => {
      setCsv(text);
      setFileName(file.name);
      setAdded(null);
    });
  };

  const handleImport = () => {
    const stamp = Date.now();
    const imported: UserAccount[] = valid.map((r, i) => ({
      id: `acc-import-${stamp}-${i}`,
      role: 'farmer',
      fullName: r.fullName,
      phone: r.phone,
      district: 'Musanze',
      preferredLanguage: 'rw',
      status: 'active',
      createdAt: NOW.dateFormatted,
      twoStepEnabled: false,
      scope: { district: 'Musanze', sectors: [r.sector], cooperative },
      farmerDetails: {
        sector: r.sector,
        cell: r.cell,
        farmSizeHa: 0,
        cropsGrown: r.crops.length > 0 ? r.crops : ['Irish Potato'],
        cooperative,
      },
    }));
    onImport(imported, cooperative);
    setAdded({ count: imported.length, cooperative });
    setCsv(null);
    setFileName('');
  };

  const farmers = (n: number) => `${n} ${n === 1 ? 'farmer' : 'farmers'}`;

  return (
    <div className={`${CARD_CLASS} p-5 md:p-6 space-y-7`}>
      <div>
        <h2 className="text-[19px] font-semibold text-[#17271D]">Add a cooperative's farmers from a list</h2>
        <p className="text-[13.5px] text-[#5B665E]">
          They can sign in with their phone straight away. Their cooperative leader then places them in a group.
        </p>
      </div>

      {added && (
        <div role="status" className="p-4 rounded-xl bg-[#E4ECDB] text-[14px] text-[#17271D] flex items-center gap-3">
          <CheckCircle2 className="w-5 h-5 text-[#3E8E55] flex-shrink-0" strokeWidth={1.75} />
          {farmers(added.count)} added to {added.cooperative}. You can see them under People.
        </div>
      )}

      <Step n={1} title="Which cooperative?">
        <PillSelect
          className="max-w-md"
          value={cooperative}
          onChange={setCooperative}
          options={COOPERATIVE_OPTIONS.filter((c) => c !== 'None / Individual' && c !== 'Other cooperative').map((c) => ({
            value: c,
            label: c,
          }))}
        />
      </Step>

      <Step n={2} title="Choose the list">
        <p className="text-[14px] text-[#17271D]">
          A spreadsheet saved as CSV, one farmer per line: name, phone, sector, cell and crops.
        </p>
        <input
          ref={fileRef}
          type="file"
          accept=".csv,text/csv"
          className="hidden"
          onChange={(e) => {
            handleFile(e.target.files?.[0]);
            e.target.value = '';
          }}
        />
        <div className="flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => fileRef.current?.click()} className={parsed ? SECONDARY_BUTTON : PRIMARY_BUTTON}>
            <Upload className="w-3.5 h-3.5" />
            {parsed ? 'Choose another file' : 'Choose file'}
          </button>
          <button
            type="button"
            onClick={() => {
              setCsv(SAMPLE_MEMBER_IMPORT_CSV);
              setFileName('sample-members.csv');
              setAdded(null);
            }}
            className={SECONDARY_BUTTON}
          >
            <FileSpreadsheet className="w-3.5 h-3.5" />
            Try a sample list
          </button>
        </div>
        <details className="text-[13.5px] text-[#5B665E]">
          <summary className="cursor-pointer font-semibold text-[#1F4A34]">What should the first line look like?</summary>
          <code className="mt-2 block p-3 rounded-xl bg-[#F4F6EF] text-[#17271D] break-all">{SAMPLE_MEMBER_IMPORT_CSV.split('\n').slice(0, 2).map((l) => (
            <span key={l} className="block">{l}</span>
          ))}</code>
          <span className="mt-1.5 block">Put a “;” between crops.</span>
        </details>
      </Step>

      {parsed && (
        <Step n={3} title="Check and add">
          {parsed.headerError || parsed.rows.length === 0 ? (
            <div role="alert" className="flex items-start gap-2 p-3.5 rounded-xl bg-white border border-[#17271D]/40 text-[14px] text-[#17271D]">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" strokeWidth={1.5} />
              <span>
                {parsed.headerError || 'The list has no farmers in it.'} Fix {fileName} and choose it again.
              </span>
            </div>
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-3">
                <button type="button" disabled={valid.length === 0} onClick={handleImport} className={PRIMARY_BUTTON}>
                  <Check className="w-3.5 h-3.5" />
                  Add {farmers(valid.length)}
                </button>
                <span className="text-[14px] text-[#17271D]">
                  {valid.length} of {parsed.rows.length} in {fileName} are ready.
                  {invalid.length > 0 ? ` ${invalid.length} will be left out until you fix them.` : ''}
                </span>
              </div>
              <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 items-start">
                {invalid.length > 0 && (
                  <div className="p-4 rounded-xl bg-white border border-[#17271D]/30">
                    <h4 className="text-[14.5px] font-semibold text-[#17271D] flex items-center gap-2">
                      <AlertCircle className="w-4 h-4" strokeWidth={1.75} />
                      {invalid.length} to fix in your file
                    </h4>
                    <ul className="mt-2 divide-y divide-[rgba(31,74,52,0.08)]">
                      {invalid.map((r) => (
                        <li key={r.line} className="py-2.5 text-[14px]">
                          <span className="block font-medium text-[#17271D]">
                            {r.fullName || 'No name'} <span className="font-normal text-[#5B665E]">· line {r.line}</span>
                          </span>
                          <span className="block text-[#17271D]">{r.errors.join('. ')}.</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
                {valid.length > 0 && (
                  <div className="p-4 rounded-xl bg-[#F4F6EF]">
                    <h4 className="text-[14.5px] font-semibold text-[#17271D] flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#3E8E55]" strokeWidth={1.75} />
                      {valid.length} ready to add
                    </h4>
                    <ul className="mt-2 divide-y divide-[rgba(31,74,52,0.08)]">
                      {valid.map((r) => (
                        <li key={r.line} className="py-2.5 text-[14px]">
                          <span className="block font-medium text-[#17271D]">{r.fullName}</span>
                          <span className="block text-[13px] text-[#5B665E]">
                            {r.phone} · {r.sector}, {r.cell} · {r.crops.join(', ') || 'Irish Potato'}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </>
          )}
        </Step>
      )}
    </div>
  );
};
