import React, { useState } from 'react';
import { INITIAL_CERTIFIED_PARTNERS } from '../data/partnersData';
import { OfficialPartnerBadge } from './OfficialPartnerBadge';
import { ShieldCheck, Search, CheckCircle, AlertTriangle, MapPin, ArrowUpRight } from 'lucide-react';
import { CertifiedPartner } from '../types';

interface PartnerVerificationBoxProps {
  onOpenFullModal?: (code?: string) => void;
}

export const PartnerVerificationBox: React.FC<PartnerVerificationBoxProps> = ({
  onOpenFullModal
}) => {
  const [partnerIdInput, setPartnerIdInput] = useState('MSME-PT-8421');
  const [searchResult, setSearchResult] = useState<CertifiedPartner | null>(
    INITIAL_CERTIFIED_PARTNERS[0]
  );
  const [hasSearched, setHasSearched] = useState(true);

  const performSearch = (code: string) => {
    const clean = code.trim().toUpperCase();
    const found = INITIAL_CERTIFIED_PARTNERS.find(
      (p) =>
        p.partnerCode.toUpperCase() === clean ||
        p.companyName.toLowerCase().includes(code.trim().toLowerCase())
    );
    setSearchResult(found || null);
    setHasSearched(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    performSearch(partnerIdInput);
  };

  return (
    <section
      id="verify-partner"
      className="py-16 lg:py-20 bg-slate-50 dark:bg-[#04183A] border-t border-slate-200 dark:border-blue-900/60 transition-colors"
    >
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white dark:bg-[#072457] rounded-3xl p-6 sm:p-10 shadow-xl border border-slate-200 dark:border-blue-800 relative transition-colors">
          <div className="text-center mb-6">
            <div className="w-12 h-12 bg-blue-50 dark:bg-[#061F4A] text-[#0A3981] dark:text-[#8CE600] rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-sm border border-blue-100 dark:border-blue-800">
              <ShieldCheck className="w-6 h-6 text-[#0A3981] dark:text-[#8CE600]" />
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#0A3981] dark:text-white tracking-tight">
              Official Partner Verification
            </h2>
            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1.5 max-w-md mx-auto">
              Confirm authentic MsmeBooks partnership credentials, membership tier, and certified implementation authority.
            </p>
          </div>

          {/* Verification Search Bar */}
          <form onSubmit={handleSubmit} className="mb-6">
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 dark:text-sky-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={partnerIdInput}
                  onChange={(e) => setPartnerIdInput(e.target.value)}
                  placeholder="Enter Partner ID (e.g. MSME-PT-8421)"
                  className="w-full pl-10 pr-3 py-3 text-xs sm:text-sm bg-slate-50 dark:bg-[#061F4A] border border-slate-300 dark:border-blue-800 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 focus:ring-2 focus:ring-[#0A3981] dark:focus:ring-[#8CE600] focus:outline-none uppercase font-mono"
                />
              </div>
              <button
                type="submit"
                className="py-3 px-6 text-xs sm:text-sm font-bold text-white dark:text-[#061F4A] bg-[#0A3981] dark:bg-[#8CE600] hover:bg-[#072c66] dark:hover:bg-[#9be81c] rounded-xl shadow transition-colors cursor-pointer shrink-0"
              >
                Verify
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2 mt-2.5 text-[11px] text-slate-500 dark:text-slate-400">
              <span>Try sample IDs:</span>
              {(['MSME-PT-8421', 'MSME-PT-5012', 'MSME-PT-9934'] as const).map((sample, idx) => (
                <React.Fragment key={sample}>
                  {idx > 0 && <span>·</span>}
                  <button
                    type="button"
                    onClick={() => {
                      setPartnerIdInput(sample);
                      performSearch(sample);
                    }}
                    className="text-[#0A3981] dark:text-[#8CE600] font-mono font-semibold hover:underline cursor-pointer"
                  >
                    {sample}
                  </button>
                </React.Fragment>
              ))}
            </div>
          </form>

          {/* Verification Result */}
          {hasSearched && searchResult ? (
            <div className="border border-emerald-300 dark:border-emerald-800/80 bg-emerald-50/40 dark:bg-[#042033] rounded-2xl p-5 mb-5">
              <div className="flex items-center gap-2 text-emerald-800 dark:text-[#8CE600] text-xs font-bold uppercase tracking-wider mb-4 pb-3 border-b border-emerald-200 dark:border-emerald-900/60">
                <CheckCircle className="w-4 h-4 text-emerald-600 dark:text-[#8CE600] shrink-0" />
                <span>Official Record Verified &amp; Active in Central Registry</span>
              </div>

              <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
                <div className="shrink-0">
                  <OfficialPartnerBadge
                    tier={searchResult.tier}
                    size="sm"
                    partnerCode={searchResult.partnerCode}
                    showId={false}
                  />
                </div>

                <div className="space-y-2 text-xs sm:text-sm flex-1 text-center sm:text-left">
                  <div>
                    <div className="text-[11px] text-slate-500 dark:text-slate-400">
                      Registered Practice Name:
                    </div>
                    <div className="text-base sm:text-lg font-black text-slate-900 dark:text-white">
                      {searchResult.companyName}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-xs pt-1">
                    <div>
                      <span className="text-slate-500 dark:text-slate-400">Partner Code:</span>
                      <div className="font-mono font-bold text-[#0A3981] dark:text-[#8CE600]">
                        {searchResult.partnerCode}
                      </div>
                    </div>
                    <div>
                      <span className="text-slate-500 dark:text-slate-400">Accredited Tier:</span>
                      <div className="font-bold text-slate-900 dark:text-white uppercase">
                        {searchResult.tier} Partner
                      </div>
                    </div>
                  </div>

                  <div className="text-xs text-slate-600 dark:text-slate-300 flex items-center justify-center sm:justify-start gap-1.5 pt-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 dark:text-sky-400" />
                    <span>
                      {searchResult.city}, {searchResult.country}
                    </span>
                  </div>

                  <div className="text-xs text-slate-600 dark:text-slate-300 pt-1">
                    <span className="text-slate-500 dark:text-slate-400">Accreditation:</span>{' '}
                    <span className="font-semibold text-slate-800 dark:text-slate-100">
                      {searchResult.category}
                    </span>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-emerald-200 dark:border-emerald-900/60 text-[11px] text-emerald-900 dark:text-emerald-300 flex flex-wrap justify-between gap-2">
                <span>
                  Issuing Body: <strong className="dark:text-white">MsmeBooks Inc.</strong>
                </span>
                <span>
                  Registry Validation: <strong className="dark:text-white">2026 Secured</strong>
                </span>
              </div>
            </div>
          ) : hasSearched && !searchResult ? (
            <div className="border border-rose-200 dark:border-rose-900/60 bg-rose-50/50 dark:bg-rose-950/30 rounded-2xl p-6 text-center text-xs sm:text-sm text-slate-600 dark:text-slate-300 mb-5">
              <AlertTriangle className="w-8 h-8 text-rose-500 dark:text-rose-400 mx-auto mb-2" />
              <div className="font-bold text-slate-900 dark:text-white mb-1">
                No Matching Record Found
              </div>
              <p>
                The Partner ID &quot;{partnerIdInput}&quot; could not be validated in the official MsmeBooks registry.
              </p>
            </div>
          ) : null}

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-1">
            {onOpenFullModal && (
              <button
                type="button"
                onClick={() => onOpenFullModal(partnerIdInput)}
                className="w-full sm:w-auto flex-1 py-2.5 px-4 text-xs sm:text-sm font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-[#0A2552] hover:bg-slate-200 dark:hover:bg-[#0d2d63] rounded-xl transition-colors cursor-pointer"
              >
                Open Full Verification Console
              </button>
            )}
            <a
              href="/partner-registry"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 py-2.5 px-5 text-xs sm:text-sm font-bold text-[#0A3981] dark:text-[#8CE600] bg-blue-50 dark:bg-blue-950/70 hover:bg-blue-100 dark:hover:bg-blue-900/60 border border-blue-200 dark:border-blue-800 rounded-xl transition-colors"
            >
              <span>Browse Global Partner Registry</span>
              <ArrowUpRight className="w-4 h-4" />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
