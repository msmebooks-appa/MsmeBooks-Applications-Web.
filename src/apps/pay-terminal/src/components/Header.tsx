import React from 'react';
import {
  LayoutDashboard,
  Smartphone,
  Bot,
  UserCheck,
  Code2,
  Globe,
  ExternalLink,
} from 'lucide-react';
import { useLanguage } from '../context/LanguageContext';

export type AppView =
  | 'landing'
  | 'terminal'
  | 'dashboard'
  | 'ai_assistant'
  | 'onboarding'
  | 'developer';

interface HeaderProps {
  currentView: AppView;
  setCurrentView: (view: AppView) => void;
  darkMode: boolean;
  setDarkMode: (val: boolean) => void;
  onOpenGetTerminalModal?: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  currentView,
  setCurrentView,
  onOpenGetTerminalModal,
}) => {
  const { t } = useLanguage();

  const navItems: { id: AppView; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'landing', label: t('nav.overview', 'Overview'), icon: Globe },
    { id: 'terminal', label: t('nav.terminal', 'Terminal Simulator'), icon: Smartphone },
    { id: 'dashboard', label: t('nav.dashboard', 'Merchant Dashboard'), icon: LayoutDashboard },
    { id: 'ai_assistant', label: t('nav.ai_assistant', 'AI Payment Assistant'), icon: Bot },
    { id: 'onboarding', label: t('nav.onboarding', 'Onboarding (10 Steps)'), icon: UserCheck },
    { id: 'developer', label: t('nav.developer', 'Developer API'), icon: Code2 },
  ];

  return (
    <div
      role="navigation"
      aria-label="PayTerminal workspace views"
      className="bg-white/95 dark:bg-[#0B1528]/95 border-b border-slate-200 dark:border-blue-950/60 transition-colors duration-300"
    >
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 py-2.5 flex items-center justify-between gap-3">
        {/* Scrollable Workspace View Tabs */}
        <nav className="flex items-center space-x-1 overflow-x-auto no-scrollbar py-0.5 flex-1 min-w-0">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = currentView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                id={`nav-link-${item.id}`}
                onClick={() => setCurrentView(item.id)}
                className={`shrink-0 flex items-center space-x-1.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#0F4C81] text-white shadow-sm'
                    : 'text-slate-700 dark:text-slate-300 hover:text-[#0F4C81] dark:hover:text-blue-400 hover:bg-slate-100 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-[#84CC16]' : ''}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Quick Actions */}
        <div className="hidden sm:flex items-center space-x-2 shrink-0">
          <button
            type="button"
            id="quick-demo-terminal-btn"
            onClick={() => setCurrentView('terminal')}
            className="inline-flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold border border-[#0F4C81] text-[#0F4C81] dark:text-blue-400 dark:border-blue-500/50 hover:bg-blue-50 dark:hover:bg-[#112244] transition-colors cursor-pointer"
          >
            <Smartphone className="w-3.5 h-3.5 text-[#84CC16]" />
            <span>{t('nav.simulate_pos', 'Simulate POS')}</span>
          </button>

          <button
            type="button"
            id="cta-get-terminal-header"
            onClick={onOpenGetTerminalModal || (() => setCurrentView('onboarding'))}
            className="inline-flex items-center space-x-1.5 px-3.5 py-1.5 rounded-lg text-xs font-bold bg-[#84CC16] hover:bg-[#74b810] text-[#0F172A] shadow-sm transition-all cursor-pointer"
          >
            <span>{t('nav.get_terminal', 'Get PayTerminal')}</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>
  );
};
