import React, { useMemo, useState } from 'react';
import {
  X,
  Scale,
  Check,
  Minus,
  Star,
  Download,
  Eye,
  ShoppingCart,
  Zap,
  Link2,
  Plus,
  Trash2,
  Maximize2,
  Clock,
  ShieldCheck,
} from 'lucide-react';
import { TemplateItem, CurrencyCode } from '../types/marketplace';
import { formatCurrency } from '../utils/currency';

interface CompareTemplatesModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedTemplates: TemplateItem[];
  allTemplates: TemplateItem[];
  selectedCurrency: CurrencyCode;
  cartTemplateIds: string[];
  onAddCompareTemplate: (template: TemplateItem) => void;
  onRemoveCompareTemplate: (templateId: string) => void;
  onClearCompare: () => void;
  onViewDetails: (template: TemplateItem) => void;
  onLivePreview: (template: TemplateItem) => void;
  onAddToCart: (template: TemplateItem) => void;
  onQuickBuy: (template: TemplateItem, includeImplementation?: boolean) => void;
  onInstallDirect: (template: TemplateItem) => void;
}

export const CompareTemplatesModal: React.FC<CompareTemplatesModalProps> = ({
  isOpen,
  onClose,
  selectedTemplates,
  allTemplates,
  selectedCurrency,
  cartTemplateIds,
  onAddCompareTemplate,
  onRemoveCompareTemplate,
  onClearCompare,
  onViewDetails,
  onLivePreview,
  onAddToCart,
  onQuickBuy,
  onInstallDirect,
}) => {
  const [differencesOnly, setDifferencesOnly] = useState<boolean>(false);

  const availableToAdd = useMemo(() => {
    const selectedSet = new Set(selectedTemplates.map((t) => t.id));
    return allTemplates.filter((t) => !selectedSet.has(t.id));
  }, [allTemplates, selectedTemplates]);

  const allModules = useMemo(() => {
    const seen = new Set<string>();
    selectedTemplates.forEach((tpl) => {
      tpl.compatibleModules.forEach((mod) => seen.add(mod));
    });
    return Array.from(seen);
  }, [selectedTemplates]);

  const allFeatures = useMemo(() => {
    const seen = new Set<string>();
    selectedTemplates.forEach((tpl) => {
      tpl.features.forEach((feat) => seen.add(feat));
    });
    return Array.from(seen);
  }, [selectedTemplates]);

  if (!isOpen) return null;

  const emptySlotsCount = Math.max(0, 3 - selectedTemplates.length);
  const minPaidOrFreePrice =
    selectedTemplates.length > 1
      ? Math.min(...selectedTemplates.map((t) => (t.isFree ? 0 : t.priceUSD)))
      : null;

  const isRowDifferent = <T,>(values: T[]): boolean => {
    if (values.length <= 1) return true;
    const first = JSON.stringify(values[0]);
    return values.some((v) => JSON.stringify(v) !== first);
  };

  const renderBooleanCell = (value: boolean, positiveLabel = 'Included', negativeLabel = 'Not included') =>
    value ? (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
        <Check className="w-4 h-4 shrink-0" />
        <span>{positiveLabel}</span>
      </span>
    ) : (
      <span className="inline-flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500">
        <Minus className="w-3.5 h-3.5 shrink-0" />
        <span>{negativeLabel}</span>
      </span>
    );

  const visibleModules = differencesOnly
    ? allModules.filter((mod) =>
        isRowDifferent(selectedTemplates.map((tpl) => tpl.compatibleModules.includes(mod)))
      )
    : allModules;

  const visibleFeatures = differencesOnly
    ? allFeatures.filter((feat) =>
        isRowDifferent(selectedTemplates.map((tpl) => tpl.features.includes(feat)))
      )
    : allFeatures;

  const techSpecRows: {
    id: string;
    label: string;
    values: (string | boolean)[];
    render: (tpl: TemplateItem) => React.ReactNode;
  }[] = [
    {
      id: 'framework',
      label: 'Frontend Stack',
      values: selectedTemplates.map((t) => t.techSpecs.framework),
      render: (tpl) => (
        <span className="text-xs font-semibold text-slate-800 dark:text-slate-200">
          {tpl.techSpecs.framework}
        </span>
      ),
    },
    {
      id: 'responsive',
      label: 'Mobile Responsive',
      values: selectedTemplates.map((t) => t.techSpecs.responsive),
      render: (tpl) => renderBooleanCell(tpl.techSpecs.responsive, 'Yes', 'No'),
    },
    {
      id: 'dragAndDrop',
      label: 'Drag & Drop Studio',
      values: selectedTemplates.map((t) => t.techSpecs.dragAndDrop),
      render: (tpl) => renderBooleanCell(tpl.techSpecs.dragAndDrop, 'Yes', 'No'),
    },
    {
      id: 'seo',
      label: 'SEO Optimized',
      values: selectedTemplates.map((t) => t.techSpecs.seoOptimized),
      render: (tpl) => renderBooleanCell(tpl.techSpecs.seoOptimized, 'Yes', 'No'),
    },
    {
      id: 'multiCurrency',
      label: 'Multi-Currency Ready',
      values: selectedTemplates.map((t) => t.techSpecs.multiCurrency),
      render: (tpl) => renderBooleanCell(tpl.techSpecs.multiCurrency, 'Yes', 'No'),
    },
    {
      id: 'darkLight',
      label: 'Dark & Light Modes',
      values: selectedTemplates.map((t) => t.techSpecs.darkLightMode),
      render: (tpl) => renderBooleanCell(tpl.techSpecs.darkLightMode, 'Yes', 'No'),
    },
    {
      id: 'responseTime',
      label: 'Vendor Support SLA',
      values: selectedTemplates.map((t) => t.vendor.averageResponseTime ?? 'Within 2 hrs'),
      render: (tpl) => (
        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-700 dark:text-slate-300">
          <Clock className="w-3.5 h-3.5 text-[#0F52BA] dark:text-[#84CC16] shrink-0" />
          <span>{tpl.vendor.averageResponseTime ?? 'Within 2 hrs'}</span>
        </span>
      ),
    },
    {
      id: 'documentation',
      label: 'Documentation',
      values: selectedTemplates.map((t) => t.techSpecs.documentation),
      render: (tpl) => (
        <span className="text-xs text-slate-600 dark:text-slate-300">
          {tpl.techSpecs.documentation}
        </span>
      ),
    },
  ];

  const visibleTechRows = differencesOnly
    ? techSpecRows.filter((row) => isRowDifferent(row.values))
    : techSpecRows;

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="compare-modal-title"
    >
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-w-6xl max-h-[92vh] flex flex-col border border-slate-200 dark:border-slate-800 overflow-hidden">
        {/* Header */}
        <div className="px-5 py-4 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-[#0F52BA] text-white flex items-center justify-center shrink-0">
              <Scale className="w-4 h-4 text-[#84CC16]" />
            </div>
            <div className="min-w-0">
              <h2
                id="compare-modal-title"
                className="text-base sm:text-lg font-extrabold text-slate-900 dark:text-white truncate"
              >
                Compare Templates Side-by-Side
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400 tabular-nums">
                Comparing {selectedTemplates.length} of 3 slots · Features, MsmeBooks modules &amp; licensing
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap">
            <button
              type="button"
              onClick={() => setDifferencesOnly((prev) => !prev)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                differencesOnly
                  ? 'bg-[#0F52BA] text-white border-[#0F52BA]'
                  : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              {differencesOnly ? 'Showing Differences Only' : 'Show Differences Only'}
            </button>

            {selectedTemplates.length > 0 && (
              <button
                type="button"
                onClick={onClearCompare}
                className="px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-600 dark:text-slate-300 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 transition-colors flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Clear All</span>
              </button>
            )}

            <button
              type="button"
              onClick={onClose}
              aria-label="Close comparison modal"
              className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200 dark:hover:bg-slate-800 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-auto">
          {selectedTemplates.length === 0 ? (
            <div className="py-16 px-6 text-center space-y-4">
              <div className="w-14 h-14 rounded-2xl bg-slate-100 dark:bg-slate-800 text-[#0F52BA] dark:text-[#84CC16] flex items-center justify-center mx-auto">
                <Scale className="w-7 h-7" />
              </div>
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                No templates selected to compare
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-md mx-auto">
                Pick up to 3 templates below or use the Compare button on any catalog card to inspect features, MsmeBooks modules, and pricing side-by-side.
              </p>
              <div className="max-w-xs mx-auto">
                <select
                  defaultValue=""
                  onChange={(e) => {
                    const match = allTemplates.find((item) => item.id === e.target.value);
                    if (match) onAddCompareTemplate(match);
                  }}
                  aria-label="Select a template to start comparing"
                  className="w-full px-3 py-2 text-xs font-semibold rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white cursor-pointer"
                >
                  <option value="" disabled>
                    + Choose a template to compare...
                  </option>
                  {allTemplates.map((tpl) => (
                    <option key={tpl.id} value={tpl.id}>
                      {tpl.title} ({tpl.isFree ? 'Free' : formatCurrency(tpl.priceUSD, selectedCurrency)})
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ) : (
            <table className="w-full min-w-[720px] border-collapse text-left">
              {/* Sticky Column Headers */}
              <thead className="sticky top-0 z-20 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 shadow-xs">
                <tr>
                  <th className="w-48 sm:w-56 p-4 align-bottom bg-slate-50/90 dark:bg-slate-950/90 border-r border-slate-200 dark:border-slate-800">
                    <span className="text-xs font-bold text-slate-500 dark:text-slate-400 block">
                      Comparison Matrix
                    </span>
                    <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                      Attributes
                    </span>
                  </th>

                  {selectedTemplates.map((tpl) => (
                    <th
                      key={tpl.id}
                      className="p-4 align-top min-w-[220px] border-r border-slate-200 dark:border-slate-800 last:border-r-0"
                    >
                      <div className="space-y-2.5">
                        <div className="relative aspect-[16/10] w-full rounded-xl overflow-hidden bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700">
                          <img
                            src={tpl.thumbnail}
                            alt={tpl.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={() => onRemoveCompareTemplate(tpl.id)}
                            aria-label={`Remove ${tpl.title} from comparison`}
                            className="absolute top-2 right-2 p-1 rounded-lg bg-slate-900/80 hover:bg-rose-600 text-white transition-colors cursor-pointer"
                            title="Remove from comparison"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <div>
                          <div className="text-[11px] font-medium text-slate-500 dark:text-slate-400 truncate">
                            {tpl.industry} · v{tpl.version}
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              onClose();
                              onViewDetails(tpl);
                            }}
                            className="mt-0.5 text-sm font-extrabold text-slate-900 dark:text-white hover:text-[#0F52BA] dark:hover:text-[#84CC16] text-left line-clamp-1 transition-colors cursor-pointer"
                          >
                            {tpl.title}
                          </button>
                          <div className="mt-1 flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300 tabular-nums">
                            <span className="inline-flex items-center gap-1 font-bold">
                              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                              {tpl.rating}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 text-slate-500 dark:text-slate-400">
                              <Download className="w-3 h-3" />
                              {tpl.downloadsCount.toLocaleString()}
                            </span>
                            <span aria-hidden="true">·</span>
                            <span className="inline-flex items-center gap-1 truncate text-slate-500 dark:text-slate-400">
                              <ShieldCheck className="w-3 h-3 text-[#0F52BA] dark:text-[#84CC16] shrink-0" />
                              <span className="truncate">{tpl.vendor.name}</span>
                            </span>
                          </div>
                        </div>
                      </div>
                    </th>
                  ))}

                  {emptySlotsCount > 0 && (
                    <th className="p-4 align-middle min-w-[200px] bg-slate-50/50 dark:bg-slate-950/40">
                      <div className="p-4 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-center space-y-2.5">
                        <div className="w-9 h-9 rounded-xl bg-slate-100 dark:bg-slate-800 text-[#0F52BA] dark:text-[#84CC16] flex items-center justify-center mx-auto">
                          <Plus className="w-4 h-4" />
                        </div>
                        <p className="text-xs font-bold text-slate-700 dark:text-slate-200">
                          Add template ({selectedTemplates.length}/3)
                        </p>
                        <select
                          value=""
                          onChange={(e) => {
                            const match = allTemplates.find((item) => item.id === e.target.value);
                            if (match) onAddCompareTemplate(match);
                          }}
                          aria-label="Add another template to comparison"
                          className="w-full px-2.5 py-1.5 text-xs font-medium rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 cursor-pointer"
                        >
                          <option value="" disabled>
                            Choose template...
                          </option>
                          {availableToAdd.map((tpl) => (
                            <option key={tpl.id} value={tpl.id}>
                              {tpl.title} (
                              {tpl.isFree
                                ? 'Free'
                                : formatCurrency(tpl.priceUSD, selectedCurrency)}
                              )
                            </option>
                          ))}
                        </select>
                      </div>
                    </th>
                  )}
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {/* SECTION 1: PRICING & LICENSING */}
                <tr className="bg-slate-50 dark:bg-slate-950/70">
                  <td
                    colSpan={1 + selectedTemplates.length + (emptySlotsCount > 0 ? 1 : 0)}
                    className="px-4 py-2 text-xs font-extrabold text-[#0A3D91] dark:text-[#84CC16] tracking-wide"
                  >
                    Pricing &amp; Licensing
                  </td>
                </tr>

                <tr className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="px-4 py-3 text-xs font-bold text-slate-700 dark:text-slate-300 bg-slate-50/50 dark:bg-slate-950/40 border-r border-slate-200 dark:border-slate-800">
                    Single Store License
                  </td>
                  {selectedTemplates.map((tpl) => {
                    const effectiveUSD = tpl.isFree ? 0 : tpl.priceUSD;
                    const isLowest =
                      minPaidOrFreePrice !== null && effectiveUSD === minPaidOrFreePrice;
                    return (
                      <td
                        key={tpl.id}
                        className="px-4 py-3 border-r border-slate-200 dark:border-slate-800 last:border-r-0 tabular-nums"
                      >
                        <div className="flex flex-wrap items-baseline gap-2">
                          <span className="text-sm font-black text-slate-900 dark:text-white">
                            {tpl.isFree
                              ? 'Free'
                              : formatCurrency(tpl.priceUSD, selectedCurrency)}
                          </span>
                          {tpl.originalPriceUSD && tpl.originalPriceUSD > tpl.priceUSD && (
                            <span className="text-xs text-slate-400 line-through">
                              {formatCurrency(tpl.originalPriceUSD, selectedCurrency)}
                            </span>
                          )}
                          {isLowest && (
                            <span className="text-[11px] font-bold text-emerald-700 dark:text-[#84CC16]">
                              Lowest price
                            </span>
                          )}
                        </div>
                      </td>
                    );
                  })}
                  {emptySlotsCount > 0 && <td className="px-4 py-3 bg-slate-50/30 dark:bg-slate-950/20" />}
                </tr>

                {(!differencesOnly ||
                  isRowDifferent(selectedTemplates.map((t) => (t.isFree ? 0 : t.priceUSD)))) && (
                  <>
                    <tr className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-3 text-xs font-bold text-slate-700 dark:text-slate-300 bg-slate-50/50 dark:bg-slate-950/40 border-r border-slate-200 dark:border-slate-800">
                        Multi-Store (5 Sites)
                      </td>
                      {selectedTemplates.map((tpl) => (
                        <td
                          key={tpl.id}
                          className="px-4 py-3 text-xs font-bold text-slate-800 dark:text-slate-200 border-r border-slate-200 dark:border-slate-800 last:border-r-0 tabular-nums"
                        >
                          {tpl.isFree
                            ? 'Free (Unlimited)'
                            : formatCurrency(Math.round(tpl.priceUSD * 2.5), selectedCurrency)}
                        </td>
                      ))}
                      {emptySlotsCount > 0 && (
                        <td className="px-4 py-3 bg-slate-50/30 dark:bg-slate-950/20" />
                      )}
                    </tr>

                    <tr className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-3 text-xs font-bold text-slate-700 dark:text-slate-300 bg-slate-50/50 dark:bg-slate-950/40 border-r border-slate-200 dark:border-slate-800">
                        Corporate Lifetime
                      </td>
                      {selectedTemplates.map((tpl) => (
                        <td
                          key={tpl.id}
                          className="px-4 py-3 text-xs font-bold text-slate-800 dark:text-slate-200 border-r border-slate-200 dark:border-slate-800 last:border-r-0 tabular-nums"
                        >
                          {tpl.isFree
                            ? 'Free Forever'
                            : formatCurrency(Math.round(tpl.priceUSD * 4.2), selectedCurrency)}
                        </td>
                      ))}
                      {emptySlotsCount > 0 && (
                        <td className="px-4 py-3 bg-slate-50/30 dark:bg-slate-950/20" />
                      )}
                    </tr>
                  </>
                )}

                {(!differencesOnly ||
                  isRowDifferent(selectedTemplates.map((t) => t.implementationCostUSD ?? 0))) && (
                  <tr className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-3 text-xs font-bold text-slate-700 dark:text-slate-300 bg-slate-50/50 dark:bg-slate-950/40 border-r border-slate-200 dark:border-slate-800">
                      Optional Implementation Setup
                    </td>
                    {selectedTemplates.map((tpl) => (
                      <td
                        key={tpl.id}
                        className="px-4 py-3 text-xs border-r border-slate-200 dark:border-slate-800 last:border-r-0 tabular-nums"
                      >
                        {tpl.implementationCostUSD && tpl.implementationCostUSD > 0 ? (
                          <div>
                            <span className="font-bold text-amber-700 dark:text-amber-300">
                              +{formatCurrency(tpl.implementationCostUSD, selectedCurrency)}
                            </span>
                            {tpl.implementationScope && (
                              <span className="block text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                                {tpl.implementationScope}
                              </span>
                            )}
                          </div>
                        ) : (
                          <span className="text-slate-500 dark:text-slate-400">
                            Self-serve 1-click install
                          </span>
                        )}
                      </td>
                    ))}
                    {emptySlotsCount > 0 && (
                      <td className="px-4 py-3 bg-slate-50/30 dark:bg-slate-950/20" />
                    )}
                  </tr>
                )}

                {/* SECTION 2: MSMEBOOKS MODULES */}
                <tr className="bg-slate-50 dark:bg-slate-950/70">
                  <td
                    colSpan={1 + selectedTemplates.length + (emptySlotsCount > 0 ? 1 : 0)}
                    className="px-4 py-2 text-xs font-extrabold text-[#0A3D91] dark:text-[#84CC16] tracking-wide"
                  >
                    Compatible MsmeBooks Modules
                  </td>
                </tr>

                <tr className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                  <td className="px-4 py-3 text-xs font-bold text-slate-700 dark:text-slate-300 bg-slate-50/50 dark:bg-slate-950/40 border-r border-slate-200 dark:border-slate-800">
                    Total Integrated Modules
                  </td>
                  {selectedTemplates.map((tpl) => (
                    <td
                      key={tpl.id}
                      className="px-4 py-3 text-xs font-bold text-slate-900 dark:text-white border-r border-slate-200 dark:border-slate-800 last:border-r-0 tabular-nums"
                    >
                      {tpl.compatibleModules.length} modules
                    </td>
                  ))}
                  {emptySlotsCount > 0 && (
                    <td className="px-4 py-3 bg-slate-50/30 dark:bg-slate-950/20" />
                  )}
                </tr>

                {visibleModules.map((mod) => (
                  <tr key={mod} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-2.5 text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-50/50 dark:bg-slate-950/40 border-r border-slate-200 dark:border-slate-800">
                      {mod}
                    </td>
                    {selectedTemplates.map((tpl) => (
                      <td
                        key={tpl.id}
                        className="px-4 py-2.5 border-r border-slate-200 dark:border-slate-800 last:border-r-0"
                      >
                        {renderBooleanCell(
                          tpl.compatibleModules.includes(mod),
                          'Supported',
                          'Not listed'
                        )}
                      </td>
                    ))}
                    {emptySlotsCount > 0 && (
                      <td className="px-4 py-2.5 bg-slate-50/30 dark:bg-slate-950/20" />
                    )}
                  </tr>
                ))}

                {/* SECTION 3: FEATURES MATRIX */}
                <tr className="bg-slate-50 dark:bg-slate-950/70">
                  <td
                    colSpan={1 + selectedTemplates.length + (emptySlotsCount > 0 ? 1 : 0)}
                    className="px-4 py-2 text-xs font-extrabold text-[#0A3D91] dark:text-[#84CC16] tracking-wide"
                  >
                    Template Features ({visibleFeatures.length})
                  </td>
                </tr>

                {visibleFeatures.length === 0 ? (
                  <tr>
                    <td
                      colSpan={1 + selectedTemplates.length + (emptySlotsCount > 0 ? 1 : 0)}
                      className="px-4 py-4 text-xs text-slate-500 dark:text-slate-400 text-center"
                    >
                      All listed features match across the selected templates. Turn off &ldquo;Showing Differences Only&rdquo; to view every shared feature.
                    </td>
                  </tr>
                ) : (
                  visibleFeatures.map((feat) => (
                    <tr key={feat} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                      <td className="px-4 py-2.5 text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-50/50 dark:bg-slate-950/40 border-r border-slate-200 dark:border-slate-800">
                        {feat}
                      </td>
                      {selectedTemplates.map((tpl) => (
                        <td
                          key={tpl.id}
                          className="px-4 py-2.5 border-r border-slate-200 dark:border-slate-800 last:border-r-0"
                        >
                          {renderBooleanCell(tpl.features.includes(feat))}
                        </td>
                      ))}
                      {emptySlotsCount > 0 && (
                        <td className="px-4 py-2.5 bg-slate-50/30 dark:bg-slate-950/20" />
                      )}
                    </tr>
                  ))
                )}

                {/* SECTION 4: TECHNICAL SPECIFICATIONS */}
                <tr className="bg-slate-50 dark:bg-slate-950/70">
                  <td
                    colSpan={1 + selectedTemplates.length + (emptySlotsCount > 0 ? 1 : 0)}
                    className="px-4 py-2 text-xs font-extrabold text-[#0A3D91] dark:text-[#84CC16] tracking-wide"
                  >
                    Technical Specs &amp; Support
                  </td>
                </tr>

                {visibleTechRows.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
                    <td className="px-4 py-2.5 text-xs font-medium text-slate-700 dark:text-slate-300 bg-slate-50/50 dark:bg-slate-950/40 border-r border-slate-200 dark:border-slate-800">
                      {row.label}
                    </td>
                    {selectedTemplates.map((tpl) => (
                      <td
                        key={tpl.id}
                        className="px-4 py-2.5 border-r border-slate-200 dark:border-slate-800 last:border-r-0"
                      >
                        {row.render(tpl)}
                      </td>
                    ))}
                    {emptySlotsCount > 0 && (
                      <td className="px-4 py-2.5 bg-slate-50/30 dark:bg-slate-950/20" />
                    )}
                  </tr>
                ))}

                {/* ACTION FOOTER ROW */}
                <tr className="bg-slate-50 dark:bg-slate-950 border-t-2 border-slate-200 dark:border-slate-800">
                  <td className="px-4 py-4 text-xs font-extrabold text-slate-900 dark:text-white border-r border-slate-200 dark:border-slate-800">
                    Quick Actions
                  </td>
                  {selectedTemplates.map((tpl) => {
                    const isInCart = cartTemplateIds.includes(tpl.id);
                    return (
                      <td
                        key={tpl.id}
                        className="px-4 py-4 border-r border-slate-200 dark:border-slate-800 last:border-r-0 align-top"
                      >
                        <div className="space-y-2">
                          <div className="grid grid-cols-2 gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                onLivePreview(tpl);
                              }}
                              className="px-2.5 py-2 rounded-lg bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-bold border border-slate-200 dark:border-slate-700 flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer"
                            >
                              <Eye className="w-3.5 h-3.5 text-[#0F52BA] dark:text-[#84CC16]" />
                              <span>Preview</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                onViewDetails(tpl);
                              }}
                              className="px-2.5 py-2 rounded-lg bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-xs font-bold border border-slate-200 dark:border-slate-700 flex items-center justify-center gap-1 whitespace-nowrap cursor-pointer"
                            >
                              <Maximize2 className="w-3.5 h-3.5 text-[#0F52BA] dark:text-[#84CC16]" />
                              <span>Details</span>
                            </button>
                          </div>

                          {tpl.isFree ? (
                            <button
                              type="button"
                              onClick={() => {
                                onClose();
                                onInstallDirect(tpl);
                              }}
                              className="w-full py-2 px-3 rounded-lg bg-[#0F52BA] hover:bg-[#0A3D91] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer"
                            >
                              <Link2 className="w-3.5 h-3.5 text-[#84CC16]" />
                              <span>Install Free</span>
                            </button>
                          ) : (
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => {
                                  onClose();
                                  onQuickBuy(tpl);
                                }}
                                className="px-3 py-2 rounded-lg bg-[#84CC16] hover:bg-lime-400 text-[#0A3D91] text-xs font-black flex items-center justify-center gap-1 transition-colors whitespace-nowrap cursor-pointer"
                              >
                                <Zap className="w-3.5 h-3.5" />
                                <span>Quick Buy</span>
                              </button>
                              <button
                                type="button"
                                onClick={() => onAddToCart(tpl)}
                                className={`flex-1 py-2 px-3 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap cursor-pointer ${
                                  isInCart
                                    ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700'
                                    : 'bg-[#0F52BA] hover:bg-[#0A3D91] text-white'
                                }`}
                              >
                                {isInCart ? (
                                  <>
                                    <Check className="w-3.5 h-3.5" />
                                    <span>Add Another</span>
                                  </>
                                ) : (
                                  <>
                                    <ShoppingCart className="w-3.5 h-3.5 text-[#84CC16]" />
                                    <span>Add to Cart</span>
                                  </>
                                )}
                              </button>
                            </div>
                          )}
                        </div>
                      </td>
                    );
                  })}
                  {emptySlotsCount > 0 && (
                    <td className="px-4 py-4 bg-slate-50/30 dark:bg-slate-950/20" />
                  )}
                </tr>
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  );
};
