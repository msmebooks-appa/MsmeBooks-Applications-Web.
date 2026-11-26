import React, { useState, useRef, useEffect } from 'react';
import {
  Building2,
  Store,
  ShieldCheck,
  Sparkles,
  Keyboard,
  Shield,
  LogOut,
  ChevronDown,
  Check,
  Layers,
  MapPin,
  Search,
  ExternalLink,
} from 'lucide-react';
import { MsmeBooksLogo } from '../common/MsmeBooksLogo';
import { ThemeToggle } from '../common/ThemeToggle';
import { LanguageSwitcher } from '../common/LanguageSwitcher';
import { ConnectionStatusIndicator } from '../common/ConnectionStatusIndicator';
import { Branch, Company, UserRole, UserRoleInfo } from '../../types';
import { USER_ROLES_CATALOG } from '../../data/mockData';
import { useToast } from '../../context/ToastContext';

interface WorkflowTopBarProps {
  company: Company;
  branch: Branch;
  role: UserRole;
  currentRoleInfo: UserRoleInfo;
  onSwitchCompany: () => void;
  onSwitchBranch: () => void;
  onQuickSelectBranch: (branch: Branch) => void;
  onSwitchRole: (newRole: UserRole) => void;
  onOpenAIModal: () => void;
  onOpenShortcutsModal: () => void;
  onOpenSecuritySettings: () => void;
  onRequestLogout: () => void;
}

export const WorkflowTopBar: React.FC<WorkflowTopBarProps> = ({
  company,
  branch,
  role,
  currentRoleInfo,
  onSwitchCompany,
  onSwitchBranch,
  onQuickSelectBranch,
  onSwitchRole,
  onOpenAIModal,
  onOpenShortcutsModal,
  onOpenSecuritySettings,
  onRequestLogout,
}) => {
  const toast = useToast();
  const [showRoleMenu, setShowRoleMenu] = useState(false);
  const [showBranchMenu, setShowBranchMenu] = useState(false);
  const [branchSearch, setBranchSearch] = useState('');

  const branchMenuRef = useRef<HTMLDivElement>(null);
  const mobileBranchMenuRef = useRef<HTMLDivElement>(null);
  const roleMenuRef = useRef<HTMLDivElement>(null);

  const canAccessAllBranches = [
    'super_admin',
    'business_owner',
    'administrator',
    'finance_manager',
    'auditor',
  ].includes(role);

  const consolidatedBranch: Branch = {
    id: 'all_branches',
    name: 'All Branches (Consolidated View)',
    location: `${company.branchesCount} Locations across ${company.location}`,
    state: company.location,
    code: 'CONSOL-ALL',
    isHeadOffice: false,
    phone: 'Enterprise Line',
    managerName: 'Consolidated Management',
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      const inDesktopBranch = branchMenuRef.current?.contains(target);
      const inMobileBranch = mobileBranchMenuRef.current?.contains(target);
      if (!inDesktopBranch && !inMobileBranch) {
        setShowBranchMenu(false);
      }
      if (roleMenuRef.current && !roleMenuRef.current.contains(target)) {
        setShowRoleMenu(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setShowBranchMenu(false);
        setShowRoleMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  const filteredBranches = company.branches.filter((b) => {
    const q = branchSearch.trim().toLowerCase();
    if (!q) return true;
    return `${b.name} ${b.location} ${b.code} ${b.managerName}`.toLowerCase().includes(q);
  });

  const handleBranchPick = (picked: Branch) => {
    setShowBranchMenu(false);
    setBranchSearch('');
    if (picked.id !== branch.id) {
      onQuickSelectBranch(picked);
    }
  };

  const renderBranchDropdownPanel = (align: 'left' | 'right' = 'left') => (
    <div
      id="workflow-topbar-branch-dropdown"
      role="listbox"
      aria-label="Switch associated branch"
      className={`absolute ${
        align === 'right' ? 'right-0' : 'left-0'
      } mt-2 w-[min(320px,calc(100vw-24px))] bg-white dark:bg-[#0A1F36] rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden z-50 text-left animate-fade-in`}
    >
      <div className="px-3.5 py-2.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 bg-slate-50/70 dark:bg-[#071626]/70">
        <div>
          <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#072644] dark:text-white block">
            Switch Active Branch
          </span>
          <span className="text-[10px] text-slate-500 dark:text-slate-400">
            {company.name} ({company.branches.length} branches)
          </span>
        </div>
        <span className="text-[10px] font-mono font-bold text-[#0F4C81] dark:text-[#9AE61C]">
          {branch.code}
        </span>
      </div>

      {/* Quick Branch Filter when multiple branches exist */}
      {company.branches.length > 2 && (
        <div className="p-2 border-b border-slate-100 dark:border-slate-800">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={branchSearch}
              onChange={(e) => setBranchSearch(e.target.value)}
              placeholder="Filter branch..."
              aria-label="Filter associated branches"
              className="w-full min-h-[38px] pl-8 pr-2.5 py-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#071626] text-xs text-[#072644] dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0F4C81]"
            />
          </div>
        </div>
      )}

      <div className="max-h-64 overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
        {canAccessAllBranches && (
          <button
            type="button"
            id="btn-quick-branch-all_branches"
            onClick={() => handleBranchPick(consolidatedBranch)}
            className={`w-full px-3.5 py-2.5 text-left flex items-center justify-between gap-2.5 transition-colors cursor-pointer min-h-[48px] ${
              branch.id === 'all_branches'
                ? 'bg-[#84CC16]/12 text-[#072644] dark:text-white'
                : 'hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-200'
            }`}
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-8 h-8 rounded-lg bg-[#0F4C81] text-[#9AE61C] flex items-center justify-center shrink-0">
                <Layers className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <div className="text-xs font-bold truncate">
                  All Branches (Consolidated)
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                  Cross-branch executive ledger
                </div>
              </div>
            </div>
            {branch.id === 'all_branches' && (
              <Check className="w-4 h-4 text-[#65A30D] dark:text-[#84CC16] shrink-0 stroke-[3]" />
            )}
          </button>
        )}

        {filteredBranches.map((item) => {
          const isCurrent = item.id === branch.id;
          return (
            <button
              key={item.id}
              type="button"
              id={`btn-quick-branch-${item.id}`}
              onClick={() => handleBranchPick(item)}
              className={`w-full px-3.5 py-2.5 text-left flex items-center justify-between gap-2.5 transition-colors cursor-pointer min-h-[48px] ${
                isCurrent
                  ? 'bg-[#0F4C81]/[0.06] dark:bg-[#84CC16]/12 text-[#072644] dark:text-white'
                  : 'hover:bg-slate-50 dark:hover:bg-slate-800/60 text-slate-700 dark:text-slate-200'
              }`}
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <div
                  className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                    isCurrent
                      ? 'bg-[#84CC16]/20 text-[#65A30D] dark:text-[#84CC16]'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-300'
                  }`}
                >
                  <MapPin className="w-4 h-4" />
                </div>
                <div className="min-w-0">
                  <div className="text-xs font-bold truncate flex items-center gap-1.5">
                    <span className="truncate">{item.name}</span>
                    {item.isHeadOffice && (
                      <span className="text-[9px] font-extrabold uppercase text-[#0F4C81] dark:text-[#9AE61C] shrink-0">
                        HQ
                      </span>
                    )}
                  </div>
                  <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                    {item.location} · {item.code}
                  </div>
                </div>
              </div>

              {isCurrent && (
                <Check className="w-4 h-4 text-[#65A30D] dark:text-[#84CC16] shrink-0 stroke-[3]" />
              )}
            </button>
          );
        })}

        {filteredBranches.length === 0 && (
          <div className="p-4 text-center text-xs text-slate-400">
            No branches match "{branchSearch}"
          </div>
        )}
      </div>

      <div className="p-2 border-t border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-[#071626]/70">
        <button
          type="button"
          id="btn-open-full-branch-selector"
          onClick={() => {
            setShowBranchMenu(false);
            onSwitchBranch();
          }}
          className="w-full min-h-[38px] px-3 py-1.5 rounded-xl bg-white dark:bg-[#0B1E33] hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[#0F4C81] dark:text-[#9AE61C] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
        >
          <ExternalLink className="w-3.5 h-3.5" />
          <span>All Branch Details &amp; Search</span>
        </button>
      </div>
    </div>
  );

  return (
    <header
      id="workflow-top-bar"
      className="bg-[#072644] text-white border-b border-[#0F4C81]/40 sticky top-0 z-30 shadow-md"
    >
      <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8 h-13 sm:h-16 flex items-center justify-between gap-1.5 sm:gap-4">
        {/* Logo & Entity Context */}
        <div className="flex items-center gap-2 sm:gap-4 min-w-0">
          <MsmeBooksLogo variant="dark" size="sm" showTagline={false} />

          <div className="h-6 w-px bg-white/20 hidden md:block" />

          {/* Quick Switchers for Company and Branch Dropdown (Desktop / Tablet) */}
          <div className="hidden sm:flex items-center gap-2">
            <button
              type="button"
              onClick={onSwitchCompany}
              className="min-h-[36px] flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/15 text-xs font-semibold text-white transition-colors cursor-pointer"
              title="Switch Business"
            >
              <Building2 className="w-3.5 h-3.5 text-[#84CC16]" />
              <span className="truncate max-w-[140px]">{company.name}</span>
              <ChevronDown className="w-3 h-3 text-slate-300" />
            </button>

            {/* Quick Branch Switcher Dropdown */}
            <div className="relative" ref={branchMenuRef}>
              <button
                type="button"
                id="btn-topbar-branch-switcher"
                onClick={() => setShowBranchMenu((prev) => !prev)}
                aria-expanded={showBranchMenu}
                aria-haspopup="listbox"
                className={`min-h-[36px] flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold text-white transition-colors cursor-pointer border ${
                  showBranchMenu
                    ? 'bg-[#0F4C81] border-[#84CC16]/60'
                    : 'bg-white/10 hover:bg-white/15 border-transparent'
                }`}
                title="Quick Switch Branch"
              >
                <Store className="w-3.5 h-3.5 text-[#84CC16]" />
                <span className="truncate max-w-[145px]">{branch.name}</span>
                <ChevronDown
                  className={`w-3 h-3 text-slate-300 transition-transform duration-200 ${
                    showBranchMenu ? 'rotate-180' : ''
                  }`}
                />
              </button>

              {showBranchMenu && renderBranchDropdownPanel('left')}
            </div>
          </div>
        </div>

        {/* Center Search / Ask AI button with Ctrl+K shortcut */}
        <div className="flex-1 max-w-md hidden md:block">
          <button
            type="button"
            onClick={onOpenAIModal}
            className="w-full flex items-center justify-between px-3.5 py-1.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/10 text-xs text-slate-300 transition-all cursor-pointer group"
            title="Global Search & AI Ledger Queries (Ctrl+K or /)"
          >
            <span className="flex items-center gap-2">
              <Sparkles className="w-3.5 h-3.5 text-[#84CC16]" />
              <span className="truncate">Ask MsmeBooks AI: "How much did we sell this month?"</span>
            </span>
            <kbd className="px-1.5 py-0.5 rounded bg-black/40 group-hover:bg-black/60 text-[10px] font-mono text-[#9AE61C] border border-white/10 shadow-2xs">
              Ctrl+K
            </kbd>
          </button>
        </div>

        {/* Right User Bar & Role Switcher */}
        <div className="flex items-center gap-1.5 sm:gap-2.5 shrink-0">
          {/* Ask AI Pill (Mobile) */}
          <button
            type="button"
            onClick={onOpenAIModal}
            aria-label="Ask MsmeBooks AI"
            className="md:hidden min-h-[40px] min-w-[40px] p-2 rounded-lg bg-[#84CC16] text-[#072644] font-bold flex items-center justify-center cursor-pointer"
          >
            <Sparkles className="w-4 h-4" />
          </button>

          {/* Role Badge Dropdown */}
          <div className="relative" ref={roleMenuRef}>
            <button
              type="button"
              onClick={() => setShowRoleMenu((prev) => !prev)}
              aria-label="Switch active role"
              className="min-h-[40px] flex items-center gap-1 sm:gap-1.5 px-2 sm:px-2.5 py-1 rounded-lg bg-[#84CC16]/20 border border-[#84CC16]/40 text-[#9AE61C] text-xs font-bold transition-all cursor-pointer hover:bg-[#84CC16]/30"
            >
              <ShieldCheck className="w-3.5 h-3.5" />
              <span className="capitalize hidden sm:inline">{currentRoleInfo.label}</span>
              <ChevronDown className="w-3 h-3" />
            </button>

            {showRoleMenu && (
              <div className="absolute right-0 mt-2 w-64 bg-white dark:bg-[#0A1F36] rounded-xl shadow-xl border border-slate-200 dark:border-slate-700 py-1.5 z-50 text-left animate-fade-in">
                <div className="px-3 py-1.5 border-b border-slate-100 dark:border-slate-800 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  Switch Active Role
                </div>
                <div className="max-h-60 overflow-y-auto py-1">
                  {USER_ROLES_CATALOG.map((r) => (
                    <button
                      key={r.role}
                      type="button"
                      onClick={() => {
                        onSwitchRole(r.role);
                        setShowRoleMenu(false);
                        toast.success(
                          'Active Role Updated',
                          `Operating view and permissions switched to ${r.label}.`
                        );
                      }}
                      className={`w-full px-3 py-2 text-xs text-left flex items-center justify-between hover:bg-slate-50 dark:hover:bg-slate-800 cursor-pointer ${
                        r.role === role
                          ? 'font-bold text-[#0F4C81] dark:text-[#9AE61C] bg-[#0F4C81]/5'
                          : 'text-slate-700 dark:text-slate-200'
                      }`}
                    >
                      <span>{r.label}</span>
                      {r.role === role && <span className="text-[#84CC16] font-bold">✓</span>}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="hidden md:block">
            <ConnectionStatusIndicator />
          </div>

          <div className="hidden md:block">
            <LanguageSwitcher variant="compact" />
          </div>

          <button
            type="button"
            onClick={onOpenShortcutsModal}
            className="hidden sm:inline-flex p-2 rounded-lg bg-white/10 hover:bg-white/15 text-white transition-colors cursor-pointer relative"
            title="Keyboard Shortcuts Cheat Sheet (Press ? or Ctrl+/)"
            aria-label="Keyboard Shortcuts Cheat Sheet"
          >
            <Keyboard className="w-4 h-4 text-[#9AE61C]" />
          </button>

          <div className="hidden md:block">
            <ThemeToggle variant="dropdown" />
          </div>

          <button
            type="button"
            onClick={onOpenSecuritySettings}
            aria-label="Security Settings"
            className="min-h-[40px] min-w-[40px] p-2 rounded-lg bg-white/10 hover:bg-white/15 text-white transition-colors cursor-pointer flex items-center justify-center"
            title="Security & Session Management (Ctrl+Shift+S)"
          >
            <Shield className="w-4 h-4 text-[#84CC16]" />
          </button>

          <button
            type="button"
            onClick={onRequestLogout}
            aria-label="Sign Out"
            className="min-h-[40px] min-w-[40px] p-2 rounded-lg bg-white/10 hover:bg-red-500/20 text-slate-300 hover:text-red-300 transition-colors cursor-pointer flex items-center justify-center"
            title="Sign Out"
          >
            <LogOut className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Mobile Quick Switcher Strip for Business & Branch Dropdown */}
      <div className="sm:hidden px-2.5 pb-1.5 pt-0.5 flex items-center gap-1.5 border-t border-white/10">
        <button
          type="button"
          id="btn-mobile-switch-company"
          onClick={onSwitchCompany}
          className="min-h-[40px] flex-1 min-w-0 flex items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-lg bg-white/10 active:bg-white/20 text-xs font-semibold text-white cursor-pointer"
        >
          <span className="flex items-center gap-1.5 min-w-0">
            <Building2 className="w-3.5 h-3.5 text-[#84CC16] shrink-0" />
            <span className="truncate">{company.name}</span>
          </span>
          <ChevronDown className="w-3.5 h-3.5 text-slate-300 shrink-0" />
        </button>

        <div className="relative flex-1 min-w-0" ref={mobileBranchMenuRef}>
          <button
            type="button"
            id="btn-mobile-switch-branch"
            onClick={() => setShowBranchMenu((prev) => !prev)}
            aria-expanded={showBranchMenu}
            aria-haspopup="listbox"
            className={`w-full min-h-[40px] flex items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold text-white cursor-pointer border ${
              showBranchMenu
                ? 'bg-[#0F4C81] border-[#84CC16]/60'
                : 'bg-white/10 active:bg-white/20 border-transparent'
            }`}
          >
            <span className="flex items-center gap-1.5 min-w-0">
              <Store className="w-3.5 h-3.5 text-[#84CC16] shrink-0" />
              <span className="truncate">{branch.name}</span>
            </span>
            <ChevronDown
              className={`w-3.5 h-3.5 text-slate-300 shrink-0 transition-transform duration-200 ${
                showBranchMenu ? 'rotate-180' : ''
              }`}
            />
          </button>

          {showBranchMenu && renderBranchDropdownPanel('right')}
        </div>
      </div>
    </header>
  );
};
