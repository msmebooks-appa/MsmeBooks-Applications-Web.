import React, { useState } from 'react';
import { Footer as HomeFooter } from '../../../home/src/components/Footer';
import { LanguageProvider as HomeLanguageProvider } from '../../../home/src/context/LanguageContext';
import type { CurrencyCode } from '../../../home/src/types';

interface FooterProps {
  onSelectTab?: (tab: string) => void;
}

export const Footer: React.FC<FooterProps> = () => {
  const [currentCurrency, setCurrentCurrency] = useState<CurrencyCode>('NGN');

  return (
    <>
      {/* Top Value Banner */}
      <div className="bg-[#073B75] text-white py-10 px-4 sm:px-6 lg:px-8 border-b border-blue-900">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1">
            <h3 className="text-xl sm:text-2xl font-extrabold text-white">
              Ready to Accelerate Your Business &amp; Career with MsmeBooks?
            </h3>
            <p className="text-xs sm:text-sm text-slate-200 max-w-2xl">
              Join over 12,500 accountants, retail cashiers, and implementation partners across Africa. Start with our free foundation modules today.
            </p>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <a
              href="/get-started?screen=signup-personal"
              className="px-5 py-2.5 text-xs font-bold text-slate-950 bg-[#72B01D] hover:bg-[#5B8D17] rounded-lg transition-colors cursor-pointer shadow-sm"
            >
              Start Learning Today
            </a>
            <a
              href="/contact"
              className="px-4 py-2.5 text-xs font-semibold text-white bg-white/10 hover:bg-white/20 rounded-lg transition-colors cursor-pointer"
            >
              Corporate Inquiries
            </a>
          </div>
        </div>
      </div>

      {/* Corrected Home page footer */}
      <HomeLanguageProvider>
        <HomeFooter
          currentCurrency={currentCurrency}
          onSelectCurrency={setCurrentCurrency}
        />
      </HomeLanguageProvider>
    </>
  );
};
