import React, { useState, useMemo } from 'react';
import { Plus, ArrowRight, Search, X, LogOut, LogIn, ExternalLink } from 'lucide-react';
import { CompanyCard } from './SelectionCards';
import { PrimaryButton } from '../common/Buttons';
import { MsmeBooksLogo } from '../common/MsmeBooksLogo';
import { ThemeToggle } from '../common/ThemeToggle';
import { Company } from '../../types';
import { MOCK_COMPANIES } from '../../data/mockData';

interface CompanySelectionViewProps {
  companies?: Company[];
  selectedCompanyId?: string;
  userName?: string;
  onSelectCompany: (company: Company) => void;
  onRegisterNewBusiness: () => void;
  onSignOut: () => void;
  /** Explore Demo mode: cards open live demo workspaces in a new tab */
  demoMode?: boolean;
}

export const CompanySelectionView: React.FC<CompanySelectionViewProps> = ({
  companies = MOCK_COMPANIES,
  selectedCompanyId = MOCK_COMPANIES[0].id,
  userName = 'John',
  onSelectCompany,
  onRegisterNewBusiness,
  onSignOut,
  demoMode = false,
}) => {
  const [selectedId, setSelectedId] = useState<string>(selectedCompanyId);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredCompanies = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return companies;

    return companies.filter((comp) => {
      const searchable = [
        comp.name,
        comp.industry,
        comp.location,
        comp.country,
        comp.currency,
        comp.taxNumber || '',
        comp.id,
        comp.userRole.replace('_', ' '),
      ]
        .join(' ')
        .toLowerCase();
      return searchable.includes(q);
    });
  }, [companies, searchQuery]);

  const selectedCompany =
    companies.find((c) => c.id === selectedId) ||
    filteredCompanies[0] ||
    companies[0];

  const handleContinue = () => {
    if (selectedCompany) {
      onSelectCompany(selectedCompany);
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto bg-white dark:bg-[#0A1F36] rounded-2xl shadow-xl shadow-slate-900/5 dark:shadow-black/30 border border-slate-200 dark:border-slate-800 overflow-hidden transition-colors">
      {/* Clean Mobile-Safe Top Bar (No Clipped Right Controls) */}
      <div className="px-3 sm:px-6 py-2.5 sm:py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 bg-white dark:bg-[#0A1F36]">
        <div className="min-w-0 shrink">
          <MsmeBooksLogo size="sm" showTagline={false} />
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <ThemeToggle variant="icon" />
          <button
            type="button"
            id="btn-company-sign-out"
            onClick={onSignOut}
            className="min-h-[40px] px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-rose-50 dark:hover:bg-rose-950/30 text-slate-700 dark:text-slate-200 hover:text-rose-600 dark:hover:text-rose-400 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            {demoMode ? <LogIn className="w-3.5 h-3.5" /> : <LogOut className="w-3.5 h-3.5" />}
            <span>{demoMode ? 'Sign In' : 'Sign Out'}</span>
          </button>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="p-3 sm:p-6 md:p-8 space-y-3 sm:space-y-5 text-left">
        {/* Step Header */}
        <div className="space-y-1">
          {demoMode ? (
            <>
              <p className="text-xs font-bold text-[#0866FF] dark:text-[#9AE61C]">Explore Demo · Live Workspaces</p>
              <h2 className="text-xl sm:text-3xl font-extrabold text-[#072644] dark:text-white tracking-tight">
                Choose a Demo Company
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-snug sm:leading-relaxed">
                Pick the business closest to yours. Its live MsmeBooks workspace opens in a new tab.
              </p>
            </>
          ) : (
            <>
              <p className="text-xs font-bold text-[#0866FF] dark:text-[#9AE61C]">
                Step 1 of 2 · Organization Context
              </p>
              <h2 className="text-xl sm:text-3xl font-extrabold text-[#072644] dark:text-white tracking-tight">
                Select Business
              </h2>
              <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-snug sm:leading-relaxed">
                Welcome, <strong className="text-[#072644] dark:text-white">{userName}</strong>. Choose the registered company entity or workspace you want to manage in this session.
              </p>
            </>
          )}
        </div>

        {/* Full-Width Register New Business Button (Mobile Ergonomic 44px+) */}
        <button
          type="button"
          id="btn-register-new-business"
          onClick={onRegisterNewBusiness}
          className="w-full min-h-[44px] px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#071626] hover:bg-slate-100 dark:hover:bg-slate-800 text-[#072644] dark:text-white text-xs sm:text-sm font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
        >
          <Plus className="w-4 h-4 text-[#65A30D] dark:text-[#84CC16]" />
          <span>Register New Business</span>
        </button>

        <div className="border-t border-slate-100 dark:border-slate-800" />

        {/* Company / Workspace Search Input */}
        <div className="space-y-2.5">
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              id="search-company-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by business name, industry, country, or code..."
              aria-label="Search company or workspace"
              className="w-full min-h-[46px] pl-10 pr-11 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#071626] text-base sm:text-sm text-[#072644] dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0866FF] dark:focus:ring-[#84CC16] transition-all"
            />
            {searchQuery && (
              <button
                type="button"
                id="btn-clear-company-search"
                onClick={() => setSearchQuery('')}
                aria-label="Clear business search"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
            Showing <strong className="text-[#072644] dark:text-white">{filteredCompanies.length}</strong> of{' '}
            <strong className="text-[#072644] dark:text-white">{companies.length}</strong>{' '}
            {demoMode ? 'demo companies' : companies.length === 1 ? 'authorized business' : 'authorized businesses'}
          </p>
        </div>

        {/* Companies List / Grid */}
        {filteredCompanies.length === 0 ? (
          <div className="p-5 sm:p-8 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-center space-y-2.5 sm:space-y-3 bg-slate-50/50 dark:bg-[#071626]/50">
            <p className="text-sm font-bold text-[#072644] dark:text-white">
              No businesses match "{searchQuery}"
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Try searching by company name, industry, city, country, or currency code.
            </p>
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0866FF] text-white text-xs font-bold cursor-pointer hover:bg-[#072644] transition-colors"
            >
              Reset Search
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3.5">
            {filteredCompanies.map((comp) => (
              <CompanyCard
                key={comp.id}
                company={comp}
                isSelected={comp.id === selectedId}
                onSelect={(c) => setSelectedId(c.id)}
                onConfirmSelect={(c) => onSelectCompany(c)}
              />
            ))}
          </div>
        )}

        {/* Primary Continue CTA */}
        <div className="pt-2">
          <PrimaryButton
            onClick={handleContinue}
            className="min-h-[48px]"
            rightIcon={demoMode ? <ExternalLink className="w-4 h-4" /> : <ArrowRight className="w-4 h-4" />}
          >
            {demoMode ? 'Open Selected Demo' : 'Continue to Branch Selection'}
          </PrimaryButton>
        </div>
      </div>
    </div>
  );
};
