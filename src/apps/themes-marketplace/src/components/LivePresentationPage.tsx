import React, { useState } from 'react';
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Copy,
  Download,
  ExternalLink,
  Globe,
  Layers,
  Monitor,
  Moon,
  ShoppingBag,
  Smartphone,
  Star,
  Sun,
  Tablet,
  Wrench,
  Link2,
} from 'lucide-react';
import { CurrencyCode, LanguageCode, TemplateItem } from '../types/marketplace';
import { formatCurrency } from '../utils/currency';
import { getTranslations } from '../i18n/translations';
import { VerifiedVendorBadge } from './VerifiedVendorBadge';

interface LivePresentationPageProps {
  template: TemplateItem;
  selectedCurrency: CurrencyCode;
  language: LanguageCode;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onQuickBuy: (template: TemplateItem, includeImplementation?: boolean) => void;
  onInstallDirect: (template: TemplateItem) => void;
  onBackToMarketplace: () => void;
}

export const LivePresentationPage: React.FC<LivePresentationPageProps> = ({
  template,
  selectedCurrency,
  language,
  theme,
  onToggleTheme,
  onQuickBuy,
  onInstallDirect,
  onBackToMarketplace,
}) => {
  const [device, setDevice] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [activePageIndex, setActivePageIndex] = useState<number>(0);
  const [copiedUrl, setCopiedUrl] = useState<boolean>(false);
  const [heroImgFailed, setHeroImgFailed] = useState<boolean>(false);

  const t = getTranslations(language);
  const hasImplementationFee =
    typeof template.implementationCostUSD === 'number' && template.implementationCostUSD > 0;

  const activeDemoPage = template.demoPages[activePageIndex] || {
    id: 'home',
    name: 'Live Overview',
    path: '/',
  };

  const shareUrl =
    typeof window !== 'undefined'
      ? `${window.location.origin}${window.location.pathname}?live=${template.slug}`
      : `?live=${template.slug}`;

  const handleCopyUrl = () => {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(shareUrl);
    }
    setCopiedUrl(true);
    window.setTimeout(() => setCopiedUrl(false), 2000);
  };

  const containerWidthClass =
    device === 'mobile'
      ? 'max-w-[390px]'
      : device === 'tablet'
      ? 'max-w-[780px]'
      : 'max-w-6xl';

  return (
    <div className="min-h-screen bg-slate-100 dark:bg-slate-950 text-slate-900 dark:text-slate-100 flex flex-col transition-colors">
      {/* Top Sticky Live Presentation Bar */}
      <header className="sticky top-0 z-40 bg-white/95 dark:bg-[#0B1120]/95 backdrop-blur-md border-b border-slate-200 dark:border-slate-800 px-4 sm:px-6 py-3">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          {/* Left: Back link & Live URL pill */}
          <div className="flex items-center gap-3 min-w-0">
            <a
              href={typeof window !== 'undefined' ? window.location.pathname || '/' : '/'}
              onClick={(e) => {
                e.preventDefault();
                onBackToMarketplace();
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-xs font-bold text-slate-800 dark:text-slate-100 transition-colors whitespace-nowrap shrink-0"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Marketplace</span>
            </a>

            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-mono text-slate-600 dark:text-slate-300 max-w-sm">
              <Globe className="w-3.5 h-3.5 text-[#0F52BA] dark:text-[#84CC16] shrink-0" />
              <span className="truncate">
                live.msmebooks.store/{template.slug}
                {activeDemoPage.path !== '/' ? activeDemoPage.path : ''}
              </span>
              <button
                type="button"
                onClick={handleCopyUrl}
                className="p-1 rounded hover:bg-slate-200 dark:hover:bg-slate-800 text-slate-500 dark:text-slate-400 cursor-pointer shrink-0"
                title="Copy live presentation URL"
                aria-label="Copy live presentation URL"
              >
                {copiedUrl ? (
                  <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-[#84CC16]" />
                ) : (
                  <Copy className="w-3.5 h-3.5" />
                )}
              </button>
            </div>
          </div>

          {/* Center: Responsive Viewport Switcher & Theme Toggle */}
          <div className="flex items-center gap-2">
            <div className="flex items-center gap-1 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
              <button
                type="button"
                onClick={() => setDevice('desktop')}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  device === 'desktop'
                    ? 'bg-white dark:bg-slate-900 text-[#0F52BA] dark:text-[#84CC16] shadow-xs'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
                aria-label="Desktop preview"
                title="Desktop viewport"
              >
                <Monitor className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setDevice('tablet')}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  device === 'tablet'
                    ? 'bg-white dark:bg-slate-900 text-[#0F52BA] dark:text-[#84CC16] shadow-xs'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
                aria-label="Tablet preview"
                title="Tablet viewport"
              >
                <Tablet className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setDevice('mobile')}
                className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                  device === 'mobile'
                    ? 'bg-white dark:bg-slate-900 text-[#0F52BA] dark:text-[#84CC16] shadow-xs'
                    : 'text-slate-500 dark:text-slate-400'
                }`}
                aria-label="Mobile preview"
                title="Mobile viewport"
              >
                <Smartphone className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={onToggleTheme}
              className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-200 dark:hover:bg-slate-700 transition-colors cursor-pointer"
              aria-label="Toggle light or dark theme"
            >
              {theme === 'dark' ? (
                <Sun className="w-4 h-4 text-[#84CC16]" />
              ) : (
                <Moon className="w-4 h-4 text-[#0F52BA]" />
              )}
            </button>
          </div>

          {/* Right: Separated Cost Summary + Primary Action */}
          <div className="flex items-center gap-2.5 shrink-0">
            <div className="text-right tabular-nums hidden sm:block">
              <div className="text-xs font-extrabold text-slate-900 dark:text-white">
                {t.card.themeCostLabel}:{' '}
                <span className={template.isFree ? 'text-lime-700 dark:text-[#84CC16]' : ''}>
                  {template.isFree
                    ? t.card.freeLabel
                    : formatCurrency(template.priceUSD, selectedCurrency)}
                </span>
              </div>
              {hasImplementationFee && (
                <div className="text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                  {t.card.implementationFeeLabel}: +
                  {formatCurrency(template.implementationCostUSD!, selectedCurrency)}
                </div>
              )}
            </div>

            {template.isFree ? (
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => onInstallDirect(template)}
                  className="px-3.5 py-2 rounded-xl bg-[#84CC16] hover:bg-lime-400 text-[#0A3D91] text-xs font-black inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                  title={t.card.connectBackOffice}
                >
                  <Link2 className="w-3.5 h-3.5" />
                  <span>{t.hero.recommendedInstallFreeBtn}</span>
                </button>
                {hasImplementationFee && (
                  <button
                    type="button"
                    onClick={() => onQuickBuy(template, true)}
                    className="px-3 py-2 rounded-xl bg-[#0F52BA] hover:bg-[#0A3D91] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
                  >
                    <Wrench className="w-3.5 h-3.5 text-[#84CC16]" />
                    <span>
                      {t.card.includeSetupBtn} (
                      {formatCurrency(template.implementationCostUSD!, selectedCurrency)})
                    </span>
                  </button>
                )}
              </div>
            ) : (
              <button
                type="button"
                onClick={() => onQuickBuy(template, hasImplementationFee)}
                className="px-4 py-2 rounded-xl bg-[#0F52BA] hover:bg-[#0A3D91] text-white text-xs font-black inline-flex items-center gap-1.5 transition-colors cursor-pointer whitespace-nowrap"
              >
                <ShoppingBag className="w-3.5 h-3.5 text-[#84CC16]" />
                <span>{t.card.quickBuy}</span>
              </button>
            )}
          </div>
        </div>

        {/* Demo Page Switcher Tabs */}
        {template.demoPages.length > 0 && (
          <div className="max-w-7xl mx-auto mt-2.5 pt-2.5 border-t border-slate-100 dark:border-slate-800/80 flex items-center gap-2 overflow-x-auto">
            <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400 shrink-0 mr-1">
              Live Screens:
            </span>
            {template.demoPages.map((pg, idx) => (
              <button
                key={pg.id}
                type="button"
                onClick={() => setActivePageIndex(idx)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  idx === activePageIndex
                    ? 'bg-[#0F52BA] text-white'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                }`}
              >
                {pg.name}
              </button>
            ))}
          </div>
        )}
      </header>

      {/* Live Presentation Device Canvas */}
      <main className="flex-1 py-6 sm:py-10 px-3 sm:px-6">
        <div
          className={`${containerWidthClass} mx-auto bg-white dark:bg-[#0F172A] rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden transition-all duration-300`}
        >
          {/* Simulated Storefront / App Header inside Live Presentation */}
          <div className="px-6 py-4 bg-slate-900 text-white flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#0F52BA] flex items-center justify-center font-black text-sm text-[#84CC16]">
                {template.title.charAt(0)}
              </div>
              <div>
                <span className="text-sm font-bold block leading-tight">{template.title}</span>
                <span className="text-[11px] text-slate-400">
                  {activeDemoPage.name} · {template.industry}
                </span>
              </div>
            </div>

            <div className="flex items-center gap-3 text-xs text-slate-300">
              {template.compatibleModules.slice(0, 3).map((mod) => (
                <span key={mod} className="hidden sm:inline font-medium">
                  {mod}
                </span>
              ))}
              <span className="px-2.5 py-1 rounded-md bg-[#84CC16] text-[#0A3D91] font-bold text-[11px]">
                Live Presentation
              </span>
            </div>
          </div>

          {/* Presentation Hero Split */}
          <div className="grid grid-cols-1 lg:grid-cols-12 items-stretch border-b border-slate-200 dark:border-slate-800">
            <div className="lg:col-span-6 p-6 sm:p-10 flex flex-col justify-between gap-6">
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                  <span className="font-semibold text-[#0F52BA] dark:text-sky-400">
                    {template.industry}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="inline-flex items-center gap-1 tabular-nums font-semibold text-slate-800 dark:text-slate-200">
                    <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                    {template.rating} ({template.reviewsCount})
                  </span>
                  <span aria-hidden="true">·</span>
                  <span>v{template.version}</span>
                </div>

                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight leading-tight">
                  {template.customizableOptions?.defaultHeadline || template.title}
                </h1>

                <p className="text-sm sm:text-base text-slate-600 dark:text-slate-300 leading-relaxed">
                  {template.customizableOptions?.defaultSubhead || template.longDescription}
                </p>

                <div className="pt-2">
                  <VerifiedVendorBadge vendor={template.vendor} />
                </div>
              </div>

              {/* Transparent Separated Cost Breakdown Card */}
              <div className="p-4 sm:p-5 rounded-2xl bg-slate-50 dark:bg-[#1E293B]/60 border border-slate-200 dark:border-slate-700 space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 tabular-nums">
                  <div className="p-3 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700">
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 block">
                      {t.card.themeCostLabel}
                    </span>
                    <div className="mt-1 flex items-baseline gap-2">
                      <span className="text-xl font-black text-slate-900 dark:text-white">
                        {template.isFree
                          ? t.card.freeLabel
                          : formatCurrency(template.priceUSD, selectedCurrency)}
                      </span>
                      {template.originalPriceUSD && (
                        <span className="text-xs text-slate-400 line-through">
                          {formatCurrency(template.originalPriceUSD, selectedCurrency)}
                        </span>
                      )}
                    </div>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 block mt-0.5">
                      {template.isFree ? t.card.officialFreeLicense : template.techSpecs.licenseType}
                    </span>
                  </div>

                  <div className="p-3 rounded-xl bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700">
                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                      <Wrench className="w-3 h-3 text-[#0F52BA] dark:text-[#84CC16]" />
                      <span>{t.card.implementationFeeLabel}</span>
                    </span>
                    <div className="mt-1">
                      <span className="text-xl font-black text-[#0F52BA] dark:text-[#84CC16]">
                        {hasImplementationFee
                          ? formatCurrency(template.implementationCostUSD!, selectedCurrency)
                          : 'Self-Setup ($0)'}
                      </span>
                    </div>
                    <span className="text-[11px] text-slate-500 dark:text-slate-400 block mt-0.5 line-clamp-1">
                      {template.implementationScope || '1-Click MsmeBooks Workspace Wizard'}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {template.isFree ? (
                    <>
                      <button
                        type="button"
                        onClick={() => onInstallDirect(template)}
                        className="flex-1 py-2.5 px-4 rounded-xl bg-[#84CC16] hover:bg-lime-400 text-[#0A3D91] text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Download className="w-4 h-4" />
                        <span>{t.card.installDirect} (Theme Free)</span>
                      </button>
                      {hasImplementationFee && (
                        <button
                          type="button"
                          onClick={() => onQuickBuy(template, true)}
                          className="flex-1 py-2.5 px-4 rounded-xl bg-[#0F52BA] hover:bg-[#0A3D91] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <Wrench className="w-4 h-4 text-[#84CC16]" />
                          <span>
                            {t.card.includeSetupBtn} (+
                            {formatCurrency(template.implementationCostUSD!, selectedCurrency)})
                          </span>
                        </button>
                      )}
                    </>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => onQuickBuy(template, false)}
                        className="flex-1 py-2.5 px-4 rounded-xl bg-[#0F52BA] hover:bg-[#0A3D91] text-white text-xs font-bold inline-flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <ShoppingBag className="w-4 h-4 text-[#84CC16]" />
                        <span>
                          Theme Only ({formatCurrency(template.priceUSD, selectedCurrency)})
                        </span>
                      </button>
                      {hasImplementationFee && (
                        <button
                          type="button"
                          onClick={() => onQuickBuy(template, true)}
                          className="flex-1 py-2.5 px-4 rounded-xl bg-[#84CC16] hover:bg-lime-400 text-[#0A3D91] text-xs font-black inline-flex items-center justify-center gap-1.5 cursor-pointer"
                        >
                          <ExternalLink className="w-4 h-4" />
                          <span>
                            Theme + Implementation (
                            {formatCurrency(
                              template.priceUSD + template.implementationCostUSD!,
                              selectedCurrency
                            )}
                            )
                          </span>
                        </button>
                      )}
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Right Hero Media Showcase */}
            <div className="lg:col-span-6 bg-slate-100 dark:bg-[#1E293B] relative min-h-[300px]">
              {!heroImgFailed ? (
                <img
                  src={
                    template.previewImages[activePageIndex % template.previewImages.length] ||
                    template.thumbnail
                  }
                  alt={template.title}
                  referrerPolicy="no-referrer"
                  onError={() => setHeroImgFailed(true)}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                  <Layers className="w-12 h-12 text-[#0F52BA] dark:text-[#84CC16] mb-3" />
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-100">
                    {template.title}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Live Features & Integrated Modules Section */}
          <div className="p-6 sm:p-10 grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-3">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Included Theme Capabilities
              </h2>
              <ul className="space-y-2.5">
                {template.features.map((feat, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2.5 text-xs sm:text-sm text-slate-700 dark:text-slate-300"
                  >
                    <CheckCircle2 className="w-4 h-4 text-[#0F52BA] dark:text-[#84CC16] shrink-0 mt-0.5" />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="space-y-3">
              <h2 className="text-base font-bold text-slate-900 dark:text-white">
                Native MsmeBooks Integration & Technical Specs
              </h2>
              <div className="space-y-2 text-xs sm:text-sm">
                <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-500 dark:text-slate-400">Engine</span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {template.techSpecs.framework}
                  </span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-500 dark:text-slate-400">Modules Connected</span>
                  <span className="font-semibold text-slate-900 dark:text-white text-right">
                    {template.compatibleModules.join(', ')}
                  </span>
                </div>
                <div className="flex justify-between py-2 border-b border-slate-100 dark:border-slate-800">
                  <span className="text-slate-500 dark:text-slate-400">Files Included</span>
                  <span className="font-semibold text-slate-900 dark:text-white text-right">
                    {template.techSpecs.filesIncluded.join(', ')}
                  </span>
                </div>
                {hasImplementationFee && (
                  <div className="flex justify-between py-2">
                    <span className="text-slate-500 dark:text-slate-400">Implementation Scope</span>
                    <span className="font-semibold text-[#0F52BA] dark:text-[#84CC16] text-right">
                      {template.implementationScope}
                    </span>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
};
