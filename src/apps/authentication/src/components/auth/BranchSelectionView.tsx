import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  ArrowRight,
  ArrowLeft,
  Layers,
  Search,
  X,
  Check,
} from 'lucide-react';
import { BranchCard } from './SelectionCards';
import { PrimaryButton } from '../common/Buttons';
import { MsmeBooksLogo } from '../common/MsmeBooksLogo';
import { ThemeToggle } from '../common/ThemeToggle';
import { Company, Branch } from '../../types';

interface BranchSelectionViewProps {
  company: Company;
  selectedBranchId?: string;
  onSelectBranch: (branch: Branch) => void;
  onBackToCompanies: () => void;
}

type BranchFilterTab = 'all' | 'head_office' | 'regional' | 'consolidated';

export const BranchSelectionView: React.FC<BranchSelectionViewProps> = ({
  company,
  selectedBranchId,
  onSelectBranch,
  onBackToCompanies,
}) => {
  const [selectedId, setSelectedId] = useState<string>(
    selectedBranchId || company.branches[0]?.id || 'all_branches'
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [activeFilter, setActiveFilter] = useState<BranchFilterTab>('all');
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Sync selected branch and clear stale search when switching between companies
  useEffect(() => {
    const validSelected =
      selectedBranchId &&
      (selectedBranchId === 'all_branches' ||
        company.branches.some((b) => b.id === selectedBranchId));
    setSelectedId(
      validSelected ? selectedBranchId! : company.branches[0]?.id || 'all_branches'
    );
    setSearchQuery('');
    setActiveFilter('all');
  }, [company.id, company.branches, selectedBranchId]);

  // Quick keyboard shortcut: press '/' to focus the branch search filter
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (
        e.key === '/' &&
        document.activeElement?.tagName !== 'INPUT' &&
        document.activeElement?.tagName !== 'TEXTAREA'
      ) {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  const canAccessAllBranches = [
    'super_admin',
    'business_owner',
    'administrator',
    'finance_manager',
    'auditor',
  ].includes(company.userRole);

  const roleLabel = company.userRole.replace('_', ' ');

  const allBranchesMock: Branch = useMemo(
    () => ({
      id: 'all_branches',
      name: 'All Branches (Consolidated View)',
      location: `${company.branchesCount} Locations across ${company.location}`,
      state: company.location,
      code: 'CONSOL-ALL',
      isHeadOffice: false,
      phone: 'Enterprise Line',
      managerName: 'Consolidated Management',
    }),
    [company.branchesCount, company.location]
  );

  const showConsolidatedCard = useMemo(() => {
    if (!canAccessAllBranches) return false;
    if (activeFilter === 'head_office' || activeFilter === 'regional') return false;
    const q = searchQuery.trim().toLowerCase();
    if (!q) return true;
    const searchable = [
      allBranchesMock.name,
      allBranchesMock.code,
      allBranchesMock.location,
      'consolidated executive all branches',
    ]
      .join(' ')
      .toLowerCase();
    return searchable.includes(q);
  }, [canAccessAllBranches, activeFilter, searchQuery, allBranchesMock]);

  const filteredBranches = useMemo(() => {
    if (activeFilter === 'consolidated') return [];
    const q = searchQuery.trim().toLowerCase();

    return company.branches.filter((b) => {
      if (activeFilter === 'head_office' && !b.isHeadOffice) return false;
      if (activeFilter === 'regional' && b.isHeadOffice) return false;

      if (!q) return true;
      const searchable = [
        b.name,
        b.code,
        b.location,
        b.state,
        b.managerName,
        b.phone,
        b.isHeadOffice ? 'head office hq' : 'branch store outlet',
      ]
        .join(' ')
        .toLowerCase();
      return searchable.includes(q);
    });
  }, [company.branches, activeFilter, searchQuery]);

  const totalAvailable = company.branches.length + (canAccessAllBranches ? 1 : 0);
  const totalDisplayed = filteredBranches.length + (showConsolidatedCard ? 1 : 0);

  const handleContinue = () => {
    if (selectedId === 'all_branches' && showConsolidatedCard) {
      onSelectBranch(allBranchesMock);
    } else {
      const foundInFiltered = filteredBranches.find((b) => b.id === selectedId);
      const found =
        foundInFiltered ||
        filteredBranches[0] ||
        (showConsolidatedCard ? allBranchesMock : undefined) ||
        company.branches.find((b) => b.id === selectedId) ||
        company.branches[0];
      if (found) {
        onSelectBranch(found);
      }
    }
  };

  const filterTabs: { id: BranchFilterTab; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'head_office', label: 'Head Office' },
    { id: 'regional', label: 'Regional Branches' },
    ...(canAccessAllBranches
      ? [{ id: 'consolidated' as const, label: 'Consolidated' }]
      : []),
  ];

  return (
    <div className="w-full max-w-3xl mx-auto bg-white dark:bg-[#0A1F36] rounded-2xl shadow-xl shadow-slate-900/5 dark:shadow-black/30 border border-slate-200 dark:border-slate-800 overflow-hidden transition-colors">
      {/* Clean Mobile-Safe Top Bar */}
      <div className="px-3 sm:px-6 py-2.5 sm:py-3 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 bg-white dark:bg-[#0A1F36]">
        <div className="min-w-0 shrink">
          <MsmeBooksLogo size="sm" showTagline={false} />
        </div>
        <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
          <button
            type="button"
            id="btn-branch-switch-business"
            onClick={onBackToCompanies}
            className="min-h-[40px] px-2.5 sm:px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-[#071626] hover:bg-slate-100 dark:hover:bg-slate-800 text-[#072644] dark:text-slate-200 text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap shrink-0"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#0866FF] dark:text-[#9AE61C]" />
            <span>Switch Business</span>
          </button>
          <ThemeToggle variant="icon" />
        </div>
      </div>

      {/* Top Search Filter & Context Band (Pinned at Top of BranchSelectionView) */}
      <div className="p-3 sm:px-6 sm:py-5 bg-slate-50/70 dark:bg-[#071626]/70 border-b border-slate-200 dark:border-slate-800 space-y-2.5 sm:space-y-3.5 text-left">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-1">
          <div className="space-y-0.5 sm:space-y-1">
            <p className="text-xs font-bold text-[#0866FF] dark:text-[#9AE61C]">
              Step 2 of 2 · Branch &amp; Operational Hub
            </p>
            <h2 className="text-xl sm:text-3xl font-extrabold text-[#072644] dark:text-white tracking-tight">
              Select Branch
            </h2>
          </div>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400 leading-relaxed sm:text-right">
            {company.name} · {company.currency} ({company.currencySymbol}) ·{' '}
            <span className="capitalize font-semibold text-[#072644] dark:text-slate-200">
              {roleLabel}
            </span>
          </p>
        </div>

        {/* Prominent Branch Search Filter Input Field */}
        <div className="space-y-2.5">
          <label htmlFor="search-branch-input" className="sr-only">
            Search branches by name or branch code
          </label>
          <div className="relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={searchInputRef}
              type="search"
              id="search-branch-input"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape' && searchQuery) {
                  e.preventDefault();
                  setSearchQuery('');
                } else if (e.key === 'Enter' && totalDisplayed === 1) {
                  e.preventDefault();
                  if (filteredBranches.length === 1) {
                    setSelectedId(filteredBranches[0].id);
                  } else if (showConsolidatedCard) {
                    setSelectedId('all_branches');
                  }
                }
              }}
              placeholder="Search branches by name or branch code (e.g. Ikeja, LOS-01)..."
              aria-label="Search branches by name or branch code"
              className="w-full min-h-[46px] pl-10 pr-16 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#0A1F36] text-base sm:text-sm text-[#072644] dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0866FF] dark:focus:ring-[#84CC16] shadow-xs transition-all"
            />
            {searchQuery ? (
              <button
                type="button"
                id="btn-clear-branch-search"
                onClick={() => {
                  setSearchQuery('');
                  searchInputRef.current?.focus();
                }}
                aria-label="Clear branch search"
                className="absolute right-1.5 top-1/2 -translate-y-1/2 w-9 h-9 rounded-lg flex items-center justify-center text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            ) : (
              <span
                aria-hidden="true"
                className="hidden sm:inline-flex items-center justify-center px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#071626] text-[11px] font-mono text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none"
              >
                /
              </span>
            )}
          </div>

          {/* Segmented Filter Tabs + Live Match Counter */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
            <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-200/70 dark:bg-[#0A1F36] border border-slate-200 dark:border-slate-800 overflow-x-auto">
              {filterTabs.map((tab) => {
                const isActive = activeFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    id={`btn-branch-filter-${tab.id}`}
                    onClick={() => setActiveFilter(tab.id)}
                    className={`min-h-[38px] px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap shrink-0 ${
                      isActive
                        ? 'bg-white dark:bg-[#0866FF] text-[#072644] dark:text-white shadow-xs'
                        : 'text-slate-600 dark:text-slate-400 hover:text-[#072644] dark:hover:text-white'
                    }`}
                  >
                    {tab.label}
                  </button>
                );
              })}
            </div>

            <div className="flex items-center justify-between sm:justify-end gap-3 text-xs text-slate-500 dark:text-slate-400 tabular-nums shrink-0">
              <span>
                Showing <strong className="text-[#072644] dark:text-white">{totalDisplayed}</strong> of{' '}
                <strong className="text-[#072644] dark:text-white">{totalAvailable}</strong>{' '}
                {totalAvailable === 1 ? 'branch' : 'branches'}
              </span>
              {(searchQuery || activeFilter !== 'all') && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setActiveFilter('all');
                  }}
                  className="font-bold text-[#0866FF] dark:text-[#9AE61C] hover:underline cursor-pointer whitespace-nowrap"
                >
                  Clear
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Main Branch Grid Content */}
      <div className="p-3 sm:p-6 md:p-8 space-y-3 sm:space-y-5 text-left">
        {/* Branches List / Grid */}
        {totalDisplayed === 0 ? (
          <div className="p-5 sm:p-8 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 text-center space-y-2.5 sm:space-y-3 bg-slate-50/50 dark:bg-[#071626]/50">
            <p className="text-sm font-bold text-[#072644] dark:text-white">
              No branches match &ldquo;{searchQuery.trim() || activeFilter.replace('_', ' ')}&rdquo;
            </p>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Try searching with a branch name, branch code (e.g. LOS-01), city, or reset the filter.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setActiveFilter('all');
                searchInputRef.current?.focus();
              }}
              className="min-h-[44px] px-4 py-2 rounded-xl bg-[#0866FF] text-white text-xs font-bold cursor-pointer hover:bg-[#0752D4] transition-colors"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3.5">
            {/* Consolidated Option for Admins */}
            {showConsolidatedCard && (
              <div
                id="branch-card-all_branches"
                onClick={() => setSelectedId('all_branches')}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setSelectedId('all_branches');
                  }
                }}
                className={`
                  w-full text-left p-3 sm:p-5 rounded-2xl border-2 transition-all duration-200 ease-out cursor-pointer
                  flex flex-col justify-between gap-2.5 sm:gap-4 group
                  ${
                    selectedId === 'all_branches'
                      ? 'border-[#0866FF] dark:border-[#84CC16] bg-[#0866FF]/[0.03] dark:bg-[#84CC16]/[0.07] shadow-md ring-1 ring-[#0866FF]/20 dark:ring-[#84CC16]/30'
                      : 'border-slate-200 dark:border-slate-800 bg-white dark:bg-[#0A1F36] hover:border-[#0866FF]/40 dark:hover:border-[#84CC16]/40 hover:shadow-sm'
                  }
                `}
              >
                <div className="space-y-2.5 sm:space-y-3.5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="w-11 h-11 rounded-xl bg-[#0866FF] text-[#9AE61C] flex items-center justify-center shrink-0">
                      <Layers className="w-5 h-5" />
                    </div>
                    <div
                      className={`
                        w-7 h-7 rounded-full flex items-center justify-center border transition-all shrink-0
                        ${
                          selectedId === 'all_branches'
                            ? 'border-[#0866FF] dark:border-[#84CC16] bg-[#0866FF] dark:bg-[#84CC16] text-white dark:text-[#072644]'
                            : 'border-slate-300 dark:border-slate-700 text-transparent'
                        }
                      `}
                    >
                      <Check className="w-4 h-4 stroke-[3]" />
                    </div>
                  </div>

                  <div className="space-y-0.5">
                    <h4 className="text-base font-extrabold text-[#072644] dark:text-white tracking-tight leading-snug">
                      All Branches (Consolidated View)
                    </h4>
                    <p className="text-xs text-slate-500 dark:text-slate-400">
                      {company.branchesCount} Locations across {company.location} · CONSOL-ALL
                    </p>
                  </div>

                  <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2 text-xs">
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-slate-500 dark:text-slate-400">Your Access Role</span>
                      <span className="font-bold text-[#072644] dark:text-white capitalize text-right">
                        {roleLabel}
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-slate-500 dark:text-slate-400">Coverage</span>
                      <span className="font-bold text-[#072644] dark:text-white text-right">
                        Cross-Branch Financials &amp; Stock
                      </span>
                    </div>
                    <div className="flex items-center justify-between gap-3">
                      <span className="text-slate-500 dark:text-slate-400">Workspace Scope</span>
                      <span className="font-bold text-[#65A30D] dark:text-[#84CC16] text-right">
                        Executive · Consolidated
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  id="btn-select-branch-all_branches"
                  onClick={(e) => {
                    e.stopPropagation();
                    setSelectedId('all_branches');
                    onSelectBranch(allBranchesMock);
                  }}
                  className={`
                    w-full min-h-[44px] px-4 py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all cursor-pointer
                    ${
                      selectedId === 'all_branches'
                        ? 'bg-[#0866FF] hover:bg-[#0752D4] text-white shadow-xs'
                        : 'bg-slate-100 dark:bg-slate-800 hover:bg-[#0866FF] text-[#072644] dark:text-slate-200 hover:text-white'
                    }
                  `}
                >
                  <span>
                    {selectedId === 'all_branches'
                      ? 'Open Consolidated Workspace'
                      : 'Select Consolidated View'}
                  </span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

            {/* Individual Branch Cards */}
            {filteredBranches.map((branch) => (
              <BranchCard
                key={branch.id}
                branch={branch}
                userRoleLabel={roleLabel}
                isSelected={branch.id === selectedId}
                onSelect={(b) => setSelectedId(b.id)}
                onConfirmSelect={(b) => onSelectBranch(b)}
              />
            ))}
          </div>
        )}

        {/* Primary Confirm CTA */}
        <div className="pt-2">
          <PrimaryButton
            onClick={handleContinue}
            className="min-h-[48px]"
            rightIcon={<ArrowRight className="w-4 h-4" />}
          >
            Confirm &amp; Open Workspace
          </PrimaryButton>
        </div>
      </div>
    </div>
  );
};
