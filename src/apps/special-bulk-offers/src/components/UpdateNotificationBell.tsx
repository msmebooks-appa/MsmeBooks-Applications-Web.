import React, { useState, useEffect, useRef } from 'react';
import { useMsmeBooks } from '../context/MsmeBooksContext';
import { ModuleIcon } from './ModuleIcon';
import {
  Bell,
  ShieldAlert,
  Sparkles,
  CheckCheck,
  X,
  ArrowUpRight,
  CheckCircle2,
} from 'lucide-react';

type AlertFilter = 'all' | 'feature' | 'security';

export const UpdateNotificationBell: React.FC = () => {
  const {
    purchasedModuleIds,
    purchasedModuleUpdates,
    unreadUpdatesCount,
    markUpdateAsRead,
    markAllUpdatesAsRead,
    setInspectingModule,
  } = useMsmeBooks();

  const [isOpen, setIsOpen] = useState(false);
  const [filterType, setFilterType] = useState<AlertFilter>('all');
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const filteredUpdates = purchasedModuleUpdates.filter((item) => {
    if (filterType === 'all') return true;
    return item.update.updateType === filterType;
  });

  const featureCount = purchasedModuleUpdates.filter((u) => u.update.updateType === 'feature').length;
  const securityCount = purchasedModuleUpdates.filter((u) => u.update.updateType === 'security').length;

  const handleInspectUpdatedModule = (moduleId: string, updateId: string) => {
    markUpdateAsRead(updateId);
    const matched = purchasedModuleUpdates.find((item) => item.module.id === moduleId);
    if (matched) {
      setIsOpen(false);
      setInspectingModule(matched.module);
    }
  };

  const handleBrowseMarketplace = () => {
    setIsOpen(false);
    const el = document.getElementById('marketplace');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="relative" ref={containerRef}>
      {/* Notification Bell Trigger */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={
          unreadUpdatesCount > 0
            ? `Module updates: ${unreadUpdatesCount} unread alerts`
            : 'Module updates and security alerts'
        }
        aria-expanded={isOpen}
        aria-haspopup="true"
        title="Purchased module feature & security updates"
        className={`relative p-2 rounded-xl border transition-colors cursor-pointer flex items-center justify-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600 ${
          isOpen
            ? 'bg-blue-50 dark:bg-blue-950/70 border-blue-400 dark:border-blue-600 text-blue-700 dark:text-lime-400'
            : 'bg-white dark:bg-slate-850 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800'
        }`}
      >
        <Bell className="w-4 h-4" />
        {unreadUpdatesCount > 0 && (
          <span className="absolute -top-1.5 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-amber-500 text-slate-950 text-[10px] font-black font-mono tabular-nums flex items-center justify-center ring-2 ring-white dark:ring-slate-950">
            {unreadUpdatesCount}
          </span>
        )}
      </button>

      {/* Alerts Dropdown Popover */}
      {isOpen && (
        <div
          role="region"
          aria-label="Purchased module updates"
          className="fixed inset-x-4 top-[108px] sm:inset-x-auto sm:absolute sm:right-0 sm:top-full sm:mt-2.5 sm:w-[410px] bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 z-50 overflow-hidden"
        >
          {/* Header */}
          <div className="px-4 py-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 bg-slate-50/80 dark:bg-slate-950/70">
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                  Purchased Module Updates
                </h3>
                {unreadUpdatesCount > 0 && (
                  <span className="text-[11px] font-mono tabular-nums font-bold text-amber-700 dark:text-amber-400 whitespace-nowrap shrink-0">
                    {unreadUpdatesCount} unread
                  </span>
                )}
              </div>
              <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 tabular-nums">
                Monitoring {purchasedModuleIds.length} active purchased modules
              </p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {unreadUpdatesCount > 0 && (
                <button
                  type="button"
                  onClick={markAllUpdatesAsRead}
                  className="px-2 py-1 rounded-lg text-[11px] font-semibold text-blue-700 dark:text-lime-400 hover:bg-blue-50 dark:hover:bg-slate-800 transition-colors flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  <span>Mark all read</span>
                </button>
              )}
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label="Close notifications"
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="px-4 py-2 border-b border-slate-100 dark:border-slate-800 flex items-center gap-1 bg-white dark:bg-slate-900">
            {[
              { id: 'all' as AlertFilter, label: `All (${purchasedModuleUpdates.length})` },
              { id: 'feature' as AlertFilter, label: `New Features (${featureCount})` },
              { id: 'security' as AlertFilter, label: `Security (${securityCount})` },
            ].map((tab) => {
              const active = filterType === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setFilterType(tab.id)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                    active
                      ? 'bg-blue-700 text-white'
                      : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          {/* Updates Feed */}
          <div className="max-h-[360px] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800">
            {filteredUpdates.length === 0 ? (
              <div className="p-8 text-center space-y-2">
                <CheckCircle2 className="w-7 h-7 text-emerald-600 dark:text-lime-400 mx-auto" />
                <p className="text-xs font-bold text-slate-800 dark:text-slate-200">
                  All caught up
                </p>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 max-w-[260px] mx-auto leading-relaxed">
                  {purchasedModuleIds.length === 0
                    ? 'Complete an order to receive automated feature and security alerts for your active modules.'
                    : 'No alerts match this filter for your currently purchased modules.'}
                </p>
              </div>
            ) : (
              filteredUpdates.map(({ module, update, isRead }) => {
                const isSecurity = update.updateType === 'security';
                return (
                  <button
                    key={update.id}
                    type="button"
                    onClick={() => handleInspectUpdatedModule(module.id, update.id)}
                    className={`w-full text-left px-4 py-3.5 transition-colors cursor-pointer flex items-start gap-3 ${
                      isRead
                        ? 'bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800/70'
                        : 'bg-blue-50/40 dark:bg-blue-950/25 hover:bg-blue-50/80 dark:hover:bg-blue-950/40'
                    }`}
                  >
                    <div className="w-9 h-9 rounded-lg bg-blue-50 dark:bg-slate-800 text-blue-700 dark:text-lime-400 flex items-center justify-center shrink-0 border border-blue-100 dark:border-slate-700 mt-0.5">
                      <ModuleIcon name={module.iconName} className="w-4 h-4" />
                    </div>

                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                          {module.name}
                        </span>
                        <span className="text-[10px] font-mono tabular-nums text-slate-500 dark:text-slate-400 whitespace-nowrap shrink-0">
                          {update.releasedAt}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 text-[10.5px] font-bold">
                        {isSecurity ? (
                          <span className="inline-flex items-center gap-1 text-amber-700 dark:text-amber-400">
                            <ShieldAlert className="w-3 h-3 shrink-0" />
                            <span>Security Update</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-emerald-700 dark:text-lime-400">
                            <Sparkles className="w-3 h-3 shrink-0" />
                            <span>New Feature</span>
                          </span>
                        )}
                        {!isRead && (
                          <>
                            <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                            <span className="text-blue-700 dark:text-blue-300">Unread</span>
                          </>
                        )}
                      </div>

                      <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 leading-snug">
                        {update.title}
                      </p>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400 leading-relaxed line-clamp-2">
                        {update.summary}
                      </p>
                    </div>
                  </button>
                );
              })
            )}
          </div>

          {/* Footer Action */}
          <div className="px-4 py-2.5 border-t border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/70 flex items-center justify-between gap-2">
            <span className="text-[11px] text-slate-500 dark:text-slate-400">
              Click any alert to inspect release notes
            </span>
            <button
              type="button"
              onClick={handleBrowseMarketplace}
              className="text-[11px] font-bold text-blue-700 dark:text-lime-400 hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>Marketplace</span>
              <ArrowUpRight className="w-3 h-3" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
