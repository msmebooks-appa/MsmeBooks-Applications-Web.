import React from 'react';
import { WorkspaceProfile, MarketplaceApp } from '../types/marketplace';
import { X, CheckCircle2, Shield, Settings, Trash2, ExternalLink, RefreshCw, Layers, DollarSign, Globe2, Building2, ShoppingCart } from 'lucide-react';
import { DynamicIcon } from './DynamicIcon';
import { useCurrency } from '../context/CurrencyContext';
import { useLanguage } from '../context/LanguageContext';
import { extractBaseAmountNGN } from '../utils/currencyRates';
import { INDUSTRY_SOLUTIONS } from '../data/marketplaceData';

interface WorkspaceDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  workspace: WorkspaceProfile;
  installedApps: MarketplaceApp[];
  onDisconnectApp: (app: MarketplaceApp) => void;
  onChangePlan: (plan: 'Starter' | 'Growth' | 'Enterprise') => void;
  onChangeIndustry?: (industry: string) => void;
  cartCount?: number;
  onOpenCart?: () => void;
}

const PLAN_BASE_FEES = {
  Starter: 12500,
  Growth: 25000,
  Enterprise: 65000,
};

export const WorkspaceDrawer: React.FC<WorkspaceDrawerProps> = ({
  isOpen,
  onClose,
  workspace,
  installedApps,
  onDisconnectApp,
  onChangePlan,
  onChangeIndustry,
  cartCount = 0,
  onOpenCart,
}) => {
  const { currency, currencyInfo, formatMoney, formatAppPrice } = useCurrency();
  const { t, tCategory } = useLanguage();

  if (!isOpen) return null;

  // Calculate monthly billing estimate of all installed apps in NGN
  const totalInstalledAddonsNgn = installedApps.reduce((acc, app) => {
    const base = app.pricing.baseAmountNGN ?? extractBaseAmountNGN(app.pricing.priceDisplay);
    if (base && app.pricing.priceDisplay.toLowerCase().includes('/ month')) {
      return acc + base;
    }
    return acc;
  }, 0);

  const planBaseNgn = PLAN_BASE_FEES[workspace.plan];
  const combinedMonthlyNgn = planBaseNgn + totalInstalledAddonsNgn;

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-slate-900/50 dark:bg-black/70 backdrop-blur-xs flex justify-end animate-in fade-in duration-150">
      <div
        className="w-full max-w-md bg-white dark:bg-[#0B152B] h-full shadow-2xl border-l border-slate-200 dark:border-slate-800 flex flex-col justify-between overflow-hidden transition-colors"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Drawer Header */}
        <div className="p-5 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0E1B36] flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-[#0A58CA] text-white flex items-center justify-center font-bold text-sm">
              AF
            </div>
            <div>
              <h3 className="text-sm font-bold text-slate-900 dark:text-white">{workspace.companyName}</h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {workspace.industry ? `${workspace.industry} · ` : ''}{t('ws.subtitle')}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg hover:bg-slate-200/60 dark:hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Drawer Content */}
        <div className="p-5 overflow-y-auto space-y-6 flex-1 text-xs text-slate-700 dark:text-slate-300">
          {/* Active Global Currency Indicator */}
          <div className="p-3 bg-slate-50 dark:bg-[#0F1B33] border border-slate-200 dark:border-slate-800 rounded-xl flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-base leading-none" role="img" aria-label={currencyInfo.countryName}>
                {currencyInfo.flag}
              </span>
              <div>
                <span className="font-bold text-slate-900 dark:text-white block">
                  {currencyInfo.code} ({currencyInfo.symbol}) · {currencyInfo.name}
                </span>
                <span className="text-[10px] text-slate-500 dark:text-slate-400">
                  Global display currency across transactions & add-ons
                </span>
              </div>
            </div>
            <span className="text-[10px] bg-blue-50 dark:bg-blue-950/60 text-[#0A58CA] dark:text-[#84CC16] font-mono font-bold px-2 py-0.5 rounded">
              {t('ws.activeFx')}
            </span>
          </div>

          {/* Active Business Industry Selector (drives Recommended for You) */}
          {onChangeIndustry && (
            <div className="p-3 bg-slate-50 dark:bg-[#0F1B33] border border-slate-200 dark:border-slate-800 rounded-xl space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5 text-[#0A58CA] dark:text-[#84CC16]" />
                  <span>Business Industry</span>
                </span>
                <span className="text-[10px] text-slate-400 dark:text-slate-500">Tailors Recommendations</span>
              </div>
              <select
                value={workspace.industry || 'Retail and Supermarkets'}
                onChange={(e) => onChangeIndustry(e.target.value)}
                className="w-full px-2.5 py-2 text-xs font-semibold rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#132345] text-slate-800 dark:text-slate-100 outline-none focus:ring-2 focus:ring-[#0A58CA] dark:focus:ring-[#84CC16] cursor-pointer"
              >
                {INDUSTRY_SOLUTIONS.map((ind) => (
                  <option key={ind.id} value={ind.title}>
                    {ind.title}
                  </option>
                ))}
              </select>
            </div>
          )}

          {/* Active Plan Selector */}
          <div className="p-4 bg-blue-50/70 dark:bg-blue-950/40 border border-blue-200/80 dark:border-blue-900/60 rounded-xl space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <span className="font-bold text-slate-900 dark:text-white block">{t('ws.subscriptionTier')}</span>
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  {t('ws.baseFee', { fee: formatMoney(planBaseNgn) })}
                </span>
              </div>
              <span className="font-semibold text-[#0A58CA] dark:text-[#84CC16] bg-white dark:bg-[#132345] px-2 py-0.5 rounded border border-blue-200 dark:border-blue-800">
                {workspace.plan} Tier
              </span>
            </div>

            <div className="grid grid-cols-3 gap-1.5 pt-1">
              {(['Starter', 'Growth', 'Enterprise'] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => onChangePlan(p)}
                  className={`py-2 px-1 text-center rounded-lg border transition-all ${
                    workspace.plan === p
                      ? 'bg-[#0A58CA] text-white border-[#0A58CA] shadow-2xs'
                      : 'bg-white dark:bg-[#132345] text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-[#182a52]'
                  }`}
                >
                  <p className="font-bold text-[11px] leading-tight">{p}</p>
                  <p className="text-[10px] opacity-80 mt-0.5 leading-tight">{formatMoney(PLAN_BASE_FEES[p], { compact: true })}/mo</p>
                </button>
              ))}
            </div>
          </div>

          {/* Monthly Add-ons & Combined Billing Summary */}
          <div className="p-3.5 bg-slate-50 dark:bg-[#0F1B33] border border-slate-200 dark:border-slate-800 rounded-xl space-y-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-500 block">
              {t('ws.estimatedMonthly')}
            </span>
            <div className="space-y-1.5 pt-0.5">
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-600 dark:text-slate-400">{t('ws.corePlan', { plan: workspace.plan })}</span>
                <span className="font-bold text-slate-900 dark:text-white">{formatMoney(planBaseNgn)} / mo</span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-slate-600 dark:text-slate-400">{t('ws.activeAddons', { count: installedApps.length })}</span>
                <span className="font-bold text-slate-900 dark:text-white">{formatMoney(totalInstalledAddonsNgn)} / mo</span>
              </div>
              <div className="pt-2 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center text-xs font-extrabold text-[#0A58CA] dark:text-[#84CC16]">
                <span>{t('ws.totalRunning')}</span>
                <span>{formatMoney(combinedMonthlyNgn)} / mo</span>
              </div>
            </div>
          </div>

          {/* Connected Applications List */}
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-900 dark:text-white">
                {t('ws.activeIntegrations', { count: installedApps.length })}
              </span>
              <span className="text-[11px] text-emerald-700 dark:text-emerald-400 font-semibold flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#84CC16]" /> {t('ws.synced')}
              </span>
            </div>

            {installedApps.length === 0 ? (
              <div className="p-6 border border-dashed border-slate-300 dark:border-slate-700 rounded-xl text-center text-slate-500 dark:text-slate-400 space-y-1">
                <Layers className="w-6 h-6 mx-auto text-slate-400 dark:text-slate-500" />
                <p className="font-semibold text-slate-800 dark:text-slate-200 text-xs mt-1">{t('ws.noAppsConnected')}</p>
                <p className="text-[11px]">{t('ws.noAppsDesc')}</p>
              </div>
            ) : (
              <div className="space-y-2.5">
                {installedApps.map((app) => (
                  <div
                    key={app.id}
                    className="p-3 bg-white dark:bg-[#0F1B33] border border-slate-200 dark:border-slate-800 rounded-xl flex items-center justify-between gap-3 shadow-2xs hover:border-[#0A58CA]/40 transition-colors"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-8 h-8 rounded-lg bg-slate-50 dark:bg-[#132345] border border-slate-200 dark:border-slate-700 p-1 flex items-center justify-center shrink-0">
                        <DynamicIcon name={app.iconName} className="w-5 h-5" />
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-slate-900 dark:text-white truncate text-xs">{app.name}</p>
                        <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                          {tCategory(app.category)} · <span className="font-semibold text-slate-700 dark:text-slate-300">{formatAppPrice(app.pricing)}</span>
                        </p>
                      </div>
                    </div>

                    <button
                      onClick={() => onDisconnectApp(app)}
                      className="p-1.5 text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 rounded-lg transition-colors shrink-0"
                      title="Disconnect app"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Security & Token Info */}
          <div className="p-3.5 bg-slate-50 dark:bg-[#0F1B33] rounded-xl border border-slate-200/80 dark:border-slate-800 text-[11px] text-slate-600 dark:text-slate-300 space-y-1.5">
            <div className="flex items-center gap-1.5 font-bold text-slate-800 dark:text-white">
              <Shield className="w-3.5 h-3.5 text-[#84CC16]" />
              <span>{t('ws.securityStatus')}</span>
            </div>
            <p>
              {t('ws.securityDesc')}
            </p>
          </div>
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0E1B36] space-y-2">
          {onOpenCart && (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenCart();
              }}
              className="w-full py-2.5 bg-[#0A58CA] hover:bg-[#07419A] text-white font-semibold text-xs rounded-xl transition-colors flex items-center justify-center gap-2 shadow-xs"
            >
              <ShoppingCart className="w-4 h-4" />
              <span>Open Cart & Regional Checkout ({cartCount})</span>
            </button>
          )}
          <button
            onClick={onClose}
            className="w-full py-2.5 bg-slate-900 dark:bg-slate-800 hover:dark:bg-slate-700 text-white font-semibold text-xs rounded-xl hover:bg-slate-800 transition-colors"
          >
            {t('ws.close')}
          </button>
        </div>
      </div>
    </div>
  );
};
