import React, { useState, useEffect } from 'react';
import { useMsmeBooks } from '../context/MsmeBooksContext';
import { formatCurrencyFromNGN, getTierForCount, getPaidAddonCount, isPaidAddonModule } from '../utils/pricingEngine';
import {
  BUSINESS_SIZE_OPTIONS,
  BusinessSizeId,
  INDUSTRY_OPTIONS,
  PAIN_POINT_OPTIONS,
  SalesRecommendationPayload,
  fetchAiSalesRecommendation
} from '../utils/aiSalesAdvisor';
import {
  X, ArrowRight, ArrowLeft, Sparkles, Check, Plus,
  Building2, Users, AlertCircle, ShoppingBag, Wand2,
  Bot, RotateCcw, Layers, ShieldCheck
} from 'lucide-react';

const ONBOARDING_STORAGE_KEY = 'msmebooks_onboarding_seen_v1';

export const OnboardingWizardModal: React.FC = () => {
  const {
    isOnboardingOpen,
    setIsOnboardingOpen,
    modules,
    bulkTiers,
    selectedModuleIds,
    selectMultipleModules,
    setPackageBuilder,
    setIsCheckoutOpen,
    setIsChatOpen,
    selectedCurrency,
    billingCycle
  } = useMsmeBooks();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [selectedSizeId, setSelectedSizeId] = useState<BusinessSizeId>('small');
  const [selectedIndustry, setSelectedIndustry] = useState<string>(INDUSTRY_OPTIONS[0]);
  const [branchesCount, setBranchesCount] = useState<number>(2);
  const [warehousesCount, setWarehousesCount] = useState<number>(1);
  const [selectedPainIds, setSelectedPainIds] = useState<string[]>(['shrinkage-expiry', 'tax-compliance']);
  const [customChallenge, setCustomChallenge] = useState<string>('');
  const [recommendation, setRecommendation] = useState<SalesRecommendationPayload | null>(null);
  const [wizardSelectedModuleIds, setWizardSelectedModuleIds] = useState<string[]>([]);

  // Auto-open once for brand-new visitors after first paint
  useEffect(() => {
    try {
      const seen = localStorage.getItem(ONBOARDING_STORAGE_KEY);
      if (!seen) {
        const timer = setTimeout(() => {
          setIsOnboardingOpen(true);
        }, 900);
        return () => clearTimeout(timer);
      }
    } catch {
      // ignore storage restrictions
    }
  }, [setIsOnboardingOpen]);

  const markOnboardingSeen = () => {
    try {
      localStorage.setItem(ONBOARDING_STORAGE_KEY, 'true');
    } catch {
      // ignore storage errors
    }
  };

  const handleClose = () => {
    markOnboardingSeen();
    setIsOnboardingOpen(false);
  };

  const handleSelectSize = (sizeId: BusinessSizeId) => {
    setSelectedSizeId(sizeId);
    const preset = BUSINESS_SIZE_OPTIONS.find((s) => s.id === sizeId);
    if (preset) {
      setBranchesCount(preset.branches);
      setWarehousesCount(preset.warehouses);
    }
  };

  const togglePainPoint = (id: string) => {
    setSelectedPainIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const activeSizeConfig =
    BUSINESS_SIZE_OPTIONS.find((s) => s.id === selectedSizeId) || BUSINESS_SIZE_OPTIONS[1];

  const handleGenerateRecommendation = async () => {
    setStep(3);
    const selectedPainTitles = PAIN_POINT_OPTIONS.filter((p) => selectedPainIds.includes(p.id)).map(
      (p) => `${p.title} (${p.description})`
    );
    if (customChallenge.trim()) {
      selectedPainTitles.push(customChallenge.trim());
    }

    const promptMessage = `New user onboarding consultation: Recommend the ideal MsmeBooks product tier and add-on modules for a ${activeSizeConfig.label} business in ${selectedIndustry} with ${branchesCount} branch(es) and ${warehousesCount} warehouse(s). Priority pain points to solve: ${
      selectedPainTitles.length > 0 ? selectedPainTitles.join('; ') : 'General operational efficiency and growth.'
    }`;

    const { recommendation: rec } = await fetchAiSalesRecommendation({
      message: promptMessage,
      businessSize: activeSizeConfig.label,
      sizeId: activeSizeConfig.id,
      industry: selectedIndustry,
      employeesCount: activeSizeConfig.users,
      branchesCount,
      warehousesCount,
      painPoints: selectedPainTitles,
      currentModuleIds: selectedModuleIds,
      modules,
      currencyCode: selectedCurrency.code
    });

    setRecommendation(rec);
    setWizardSelectedModuleIds(rec.recommendedModules.map((m) => m.moduleId));
    setStep(4);
  };

  const toggleWizardModule = (modId: string) => {
    setWizardSelectedModuleIds((prev) =>
      prev.includes(modId) ? prev.filter((id) => id !== modId) : [...prev, modId]
    );
  };

  const handleApplyAndCheckout = () => {
    markOnboardingSeen();
    if (wizardSelectedModuleIds.length > 0) {
      selectMultipleModules(wizardSelectedModuleIds);
    }
    setIsOnboardingOpen(false);
    setIsCheckoutOpen(true);
  };

  const handlePreviewInBuilder = () => {
    markOnboardingSeen();
    if (wizardSelectedModuleIds.length > 0) {
      selectMultipleModules(wizardSelectedModuleIds);
    }
    setPackageBuilder((prev) => ({
      ...prev,
      businessType: selectedIndustry,
      users: recommendation?.suggestedScale.users || activeSizeConfig.users,
      branches: branchesCount,
      warehouses: warehousesCount
    }));
    setIsOnboardingOpen(false);
    const el = document.getElementById('package-builder');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleContinueInAiChat = () => {
    markOnboardingSeen();
    setIsOnboardingOpen(false);
    setIsChatOpen(true);
  };

  const handleStartOver = () => {
    setStep(1);
    setRecommendation(null);
  };

  if (!isOnboardingOpen) return null;

  const pickedModules = modules.filter((m) => wizardSelectedModuleIds.includes(m.id));
  const paidPickedModules = pickedModules.filter(isPaidAddonModule);
  const bulkTier = getTierForCount(getPaidAddonCount(pickedModules), bulkTiers);
  const baseTotalNGN = paidPickedModules.reduce(
    (sum, m) => sum + (billingCycle === 'annual' ? m.regularPriceAnnual : m.regularPriceMonthly),
    0
  );
  const discountedTotalNGN = Math.round(baseTotalNGN * (1 - bulkTier.discountPercentage / 100));

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/75 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="onboarding-wizard-title"
    >
      <div className="relative w-full max-w-3xl max-h-[90vh] bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col overflow-hidden transition-colors duration-200">
        {/* Header & Step Progress */}
        <div className="bg-gradient-to-r from-blue-950 via-blue-900 to-slate-900 text-white px-5 py-4 sm:px-7 sm:py-5 border-b border-blue-800/60 shrink-0">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-blue-800 text-lime-400 flex items-center justify-center border border-lime-400/70 shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] font-bold uppercase tracking-wider text-lime-400">
                  Personalized Package Setup · Powered by AI Sales Assistant
                </div>
                <h2 id="onboarding-wizard-title" className="text-lg sm:text-xl font-extrabold text-white leading-tight">
                  {step === 1 && 'Tell Us About Your Business'}
                  {step === 2 && 'Which Challenges Slow You Down Most?'}
                  {step === 3 && 'Matching Modules to Your Pain Points...'}
                  {step === 4 && 'Your Personalized MsmeBooks Package'}
                </h2>
              </div>
            </div>

            <button
              type="button"
              onClick={handleClose}
              className="p-1.5 rounded-xl text-slate-300 hover:text-white hover:bg-blue-800/70 transition-colors cursor-pointer"
              aria-label="Close setup wizard"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Step Indicator Bar */}
          <div className="mt-4 grid grid-cols-3 gap-2 text-[11px] font-bold">
            {[
              { num: 1, label: '1. Business Profile' },
              { num: 2, label: '2. Pain Points' },
              { num: 4, label: '3. Recommended Bundle' }
            ].map((item, idx) => {
              const stepTarget = idx === 0 ? 1 : idx === 1 ? 2 : 4;
              const isCompleted = step > stepTarget;
              const isCurrent = step === stepTarget || (step === 3 && idx === 2);
              return (
                <div key={item.label} className="space-y-1.5">
                  <div
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      isCompleted || isCurrent ? 'bg-lime-400' : 'bg-blue-800/80'
                    }`}
                  />
                  <span
                    className={`block truncate ${
                      isCurrent ? 'text-lime-300' : isCompleted ? 'text-white' : 'text-blue-300/70'
                    }`}
                  >
                    {item.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7 space-y-6 bg-white dark:bg-slate-900">
          {step === 1 && (
            <div className="space-y-6">
              {/* Industry Selection */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-2.5 flex items-center gap-1.5">
                  <Building2 className="w-4 h-4 text-blue-700 dark:text-lime-400" />
                  <span>Select Your Industry</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {INDUSTRY_OPTIONS.map((industry) => {
                    const active = selectedIndustry === industry;
                    return (
                      <button
                        key={industry}
                        type="button"
                        onClick={() => setSelectedIndustry(industry)}
                        className={`px-3.5 py-2.5 rounded-xl text-left text-xs font-bold border transition-all cursor-pointer flex items-center justify-between gap-2 ${
                          active
                            ? 'bg-blue-700 text-white border-blue-700 shadow-sm'
                            : 'bg-slate-50 dark:bg-slate-850 text-slate-700 dark:text-slate-200 border-slate-200 dark:border-slate-750 hover:border-blue-400'
                        }`}
                      >
                        <span className="truncate">{industry}</span>
                        {active && <Check className="w-3.5 h-3.5 text-lime-400 shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Business Size Selection */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300 mb-2.5 flex items-center gap-1.5">
                  <Users className="w-4 h-4 text-blue-700 dark:text-lime-400" />
                  <span>Team &amp; Operational Size</span>
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {BUSINESS_SIZE_OPTIONS.map((size) => {
                    const active = selectedSizeId === size.id;
                    return (
                      <button
                        key={size.id}
                        type="button"
                        onClick={() => handleSelectSize(size.id)}
                        className={`p-3 rounded-xl text-left border transition-all cursor-pointer flex items-center justify-between ${
                          active
                            ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-700 dark:border-lime-400 text-blue-950 dark:text-white shadow-xs'
                            : 'bg-slate-50 dark:bg-slate-850 border-slate-200 dark:border-slate-750 text-slate-700 dark:text-slate-200 hover:border-blue-400'
                        }`}
                      >
                        <div>
                          <div className="text-xs font-extrabold">{size.label}</div>
                          <div className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                            Typical: {size.branches} branch{size.branches > 1 ? 'es' : ''} · {size.warehouses} warehouse{size.warehouses > 1 ? 's' : ''}
                          </div>
                        </div>
                        <div
                          className={`w-5 h-5 rounded-full flex items-center justify-center border ${
                            active
                              ? 'bg-blue-700 dark:bg-lime-400 border-blue-700 dark:border-lime-400 text-white dark:text-slate-950'
                              : 'border-slate-300 dark:border-slate-600'
                          }`}
                        >
                          {active && <Check className="w-3 h-3 stroke-[3]" />}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Fine-tune Branches & Warehouses */}
              <div className="grid grid-cols-2 gap-3 p-4 rounded-2xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-800">
                <div>
                  <label htmlFor="wizard-branches" className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Operating Branches
                  </label>
                  <input
                    id="wizard-branches"
                    type="number"
                    min={1}
                    max={100}
                    value={branchesCount}
                    onChange={(e) => setBranchesCount(Math.max(1, parseInt(e.target.value, 10) || 1))}
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-900 dark:text-white focus:outline-hidden focus:border-blue-500"
                  />
                </div>
                <div>
                  <label htmlFor="wizard-warehouses" className="block text-[11px] font-bold text-slate-600 dark:text-slate-300 mb-1">
                    Warehouses / Depots
                  </label>
                  <input
                    id="wizard-warehouses"
                    type="number"
                    min={1}
                    max={50}
                    value={warehousesCount}
                    onChange={(e) => setWarehousesCount(Math.max(1, parseInt(e.target.value, 10) || 1))}
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-sm font-bold text-slate-900 dark:text-white focus:outline-hidden focus:border-blue-500"
                  />
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4 text-blue-700 dark:text-lime-400 shrink-0" />
                  <span>Select all pain points affecting your daily operations ({selectedPainIds.length} selected):</span>
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {PAIN_POINT_OPTIONS.map((pain) => {
                  const selected = selectedPainIds.includes(pain.id);
                  return (
                    <button
                      key={pain.id}
                      type="button"
                      onClick={() => togglePainPoint(pain.id)}
                      className={`p-3.5 rounded-xl text-left border transition-all cursor-pointer flex items-start gap-3 ${
                        selected
                          ? 'bg-blue-50 dark:bg-blue-950/60 border-blue-700 dark:border-lime-400 shadow-2xs'
                          : 'bg-slate-50 dark:bg-slate-850 border-slate-200 dark:border-slate-750 hover:border-blue-400'
                      }`}
                    >
                      <div
                        className={`mt-0.5 w-4 h-4 rounded flex items-center justify-center border shrink-0 ${
                          selected
                            ? 'bg-blue-700 dark:bg-lime-400 border-blue-700 dark:border-lime-400 text-white dark:text-slate-950'
                            : 'border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900'
                        }`}
                      >
                        {selected && <Check className="w-3 h-3 stroke-[3]" />}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-extrabold text-slate-900 dark:text-white leading-snug">
                          {pain.title}
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1 leading-snug">
                          {pain.description}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>

              <div>
                <label htmlFor="wizard-custom-challenge" className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                  Any specific workflow, integration, or goal? (Optional)
                </label>
                <textarea
                  id="wizard-custom-challenge"
                  rows={2}
                  value={customChallenge}
                  onChange={(e) => setCustomChallenge(e.target.value)}
                  placeholder="e.g. We need M-Pesa / Paystack checkout sync and automated monthly WHT reports..."
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-750 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-hidden focus:border-blue-500"
                />
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="py-12 flex flex-col items-center justify-center text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-blue-700 text-lime-400 flex items-center justify-center shadow-xl animate-pulse">
                <Bot className="w-8 h-8" />
              </div>
              <div className="space-y-1 max-w-md">
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Analyzing Your {selectedIndustry} Requirements
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Our AI Sales Assistant is mapping your {activeSizeConfig.label} scale and {selectedPainIds.length} priority pain point{selectedPainIds.length === 1 ? '' : 's'} to the highest-ROI MsmeBooks modules...
                </p>
              </div>
              <div className="flex items-center gap-1.5 pt-2">
                <span className="w-2 h-2 rounded-full bg-blue-700 dark:bg-lime-400 animate-bounce" />
                <span className="w-2 h-2 rounded-full bg-blue-700 dark:bg-lime-400 animate-bounce [animation-delay:0.15s]" />
                <span className="w-2 h-2 rounded-full bg-blue-700 dark:bg-lime-400 animate-bounce [animation-delay:0.3s]" />
              </div>
            </div>
          )}

          {step === 4 && recommendation && (
            <div className="space-y-5">
              {/* Recommended Plan Summary */}
              <div className="p-4 rounded-2xl bg-blue-50/90 dark:bg-blue-950/50 border border-blue-200 dark:border-blue-800/80 space-y-2">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-blue-700 dark:text-lime-400" />
                    <span className="text-xs font-extrabold uppercase tracking-wider text-blue-800 dark:text-lime-400">
                      Recommended Product Option
                    </span>
                  </div>
                  <span className="px-2.5 py-0.5 rounded-lg bg-blue-700 text-white text-xs font-extrabold">
                    MsmeBooks {recommendation.recommendedPlan}
                  </span>
                </div>
                <p className="text-xs text-slate-700 dark:text-slate-200 leading-relaxed">
                  {recommendation.reply}
                </p>
                <div className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                  Configured scale: {recommendation.suggestedScale.users} users · {branchesCount} branch{branchesCount > 1 ? 'es' : ''} · {warehousesCount} warehouse{warehousesCount > 1 ? 's' : ''}
                </div>
              </div>

              {/* Recommended Add-On Modules */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-300 flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5 text-blue-700 dark:text-lime-400" />
                    <span>Tailored Add-On Modules ({pickedModules.length} Selected)</span>
                  </h3>
                  {bulkTier.discountPercentage > 0 && (
                    <span className="text-xs font-extrabold text-emerald-700 dark:text-lime-400">
                      {bulkTier.discountPercentage}% Bulk Discount Active
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {recommendation.recommendedModules.map((item) => {
                    const mod = modules.find((m) => m.id === item.moduleId);
                    if (!mod) return null;
                    const isPicked = wizardSelectedModuleIds.includes(mod.id);
                    const unitPrice = billingCycle === 'annual' ? mod.regularPriceAnnual : mod.regularPriceMonthly;

                    return (
                      <div
                        key={mod.id}
                        className={`p-3 rounded-xl border transition-all flex flex-col justify-between gap-2.5 ${
                          isPicked
                            ? 'bg-white dark:bg-slate-850 border-blue-600 dark:border-lime-400/70 shadow-2xs'
                            : 'bg-slate-50 dark:bg-slate-900 border-slate-200 dark:border-slate-800 opacity-75'
                        }`}
                      >
                        <div>
                          <div className="flex items-start justify-between gap-2">
                            <span className="text-xs font-extrabold text-slate-900 dark:text-white leading-snug">
                              {mod.name}
                            </span>
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-lime-300 shrink-0">
                              {item.priority}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-600 dark:text-slate-400 mt-1 leading-snug">
                            {item.reason}
                          </p>
                        </div>

                        <div className="flex items-center justify-between pt-1.5 border-t border-slate-100 dark:border-slate-800">
                          <span className="text-xs font-mono font-bold text-blue-700 dark:text-blue-300">
                            {formatCurrencyFromNGN(unitPrice, selectedCurrency)}
                            <span className="text-[10px] font-normal text-slate-400">
                              /{billingCycle === 'annual' ? 'yr' : 'mo'}
                            </span>
                          </span>

                          <button
                            type="button"
                            onClick={() => toggleWizardModule(mod.id)}
                            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center gap-1 cursor-pointer transition-colors ${
                              isPicked
                                ? 'bg-emerald-600 text-white'
                                : 'bg-blue-700 hover:bg-blue-800 text-white'
                            }`}
                          >
                            {isPicked ? (
                              <>
                                <Check className="w-3 h-3" />
                                <span>Included</span>
                              </>
                            ) : (
                              <>
                                <Plus className="w-3 h-3" />
                                <span>Include</span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Guided Learning Path Timeline */}
              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200 dark:border-slate-800 space-y-3">
                <div className="text-xs font-extrabold uppercase tracking-wider text-slate-700 dark:text-slate-300">
                  Guided Learning &amp; Rollout Path
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-[11px]">
                  <div className="p-2.5 rounded-xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-750">
                    <div className="font-black text-blue-700 dark:text-lime-400">Phase 1 · Day 1–2</div>
                    <div className="font-bold text-slate-900 dark:text-white mt-0.5">Core &amp; Setup</div>
                    <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                      Import chart of accounts, opening balances, and branch registers.
                    </p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-750">
                    <div className="font-black text-blue-700 dark:text-lime-400">Phase 2 · Day 3–5</div>
                    <div className="font-bold text-slate-900 dark:text-white mt-0.5">Controls &amp; Tax</div>
                    <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                      Enable approval workflows, VAT/WHT profiles, and cashier limits.
                    </p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-750">
                    <div className="font-black text-blue-700 dark:text-lime-400">Phase 3 · Week 2+</div>
                    <div className="font-bold text-slate-900 dark:text-white mt-0.5">Automation &amp; Scale</div>
                    <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                      Activate AI alerts, webhook syncs, and scheduled group reporting.
                    </p>
                  </div>
                </div>
              </div>

              {/* Savings Estimate Summary */}
              <div className="p-4 rounded-2xl bg-slate-900 dark:bg-slate-950 text-white border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-lime-400">
                    Personalized Bundle Investment ({billingCycle === 'annual' ? 'Annual · -20% Built-in' : 'Monthly'})
                  </div>
                  <div className="flex items-baseline gap-2.5 mt-1">
                    <span className="text-xl font-black font-mono text-white">
                      {formatCurrencyFromNGN(discountedTotalNGN, selectedCurrency)}
                    </span>
                    {bulkTier.discountPercentage > 0 && (
                      <span className="text-xs font-mono line-through text-slate-400">
                        {formatCurrencyFromNGN(baseTotalNGN, selectedCurrency)}
                      </span>
                    )}
                    <span className="text-xs text-slate-300">
                      /{billingCycle === 'annual' ? 'year' : 'month'}
                    </span>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={handlePreviewInBuilder}
                    className="px-3.5 py-2 rounded-xl bg-blue-700 hover:bg-blue-600 text-white text-xs font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <Wand2 className="w-3.5 h-3.5 text-lime-300" />
                    <span>Preview Dashboard</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleApplyAndCheckout}
                    disabled={pickedModules.length === 0}
                    className="px-4 py-2 rounded-xl bg-lime-400 hover:bg-lime-300 disabled:opacity-40 text-slate-950 text-xs font-extrabold flex items-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Apply &amp; Checkout</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer Controls */}
        <div className="px-5 py-3.5 sm:px-7 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3 shrink-0">
          {step === 1 && (
            <>
              <button
                type="button"
                onClick={handleClose}
                className="text-xs font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white cursor-pointer"
              >
                Skip for now
              </button>
              <button
                type="button"
                onClick={() => setStep(2)}
                className="px-5 py-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
              >
                <span>Next: Business Pain Points</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </>
          )}

          {step === 2 && (
            <>
              <button
                type="button"
                onClick={() => setStep(1)}
                className="px-3.5 py-2 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>

              <button
                type="button"
                onClick={handleGenerateRecommendation}
                className="px-5 py-2.5 rounded-xl bg-lime-400 hover:bg-lime-300 text-slate-950 text-xs font-extrabold flex items-center gap-1.5 shadow-sm transition-colors cursor-pointer"
              >
                <Sparkles className="w-4 h-4" />
                <span>Build My Personalized Package</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </>
          )}

          {step === 3 && (
            <span className="text-[11px] text-slate-500 dark:text-slate-400 mx-auto">
              Running MsmeBooks AI Sales Assistant analysis...
            </span>
          )}

          {step === 4 && (
            <>
              <button
                type="button"
                onClick={handleStartOver}
                className="px-3 py-2 rounded-xl text-xs font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800 flex items-center gap-1.5 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Start Over</span>
              </button>

              <button
                type="button"
                onClick={handleContinueInAiChat}
                className="px-3.5 py-2 rounded-xl border border-blue-200 dark:border-blue-800 bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-lime-400 text-xs font-bold flex items-center gap-1.5 hover:bg-blue-100 dark:hover:bg-blue-900/60 transition-colors cursor-pointer"
              >
                <Bot className="w-3.5 h-3.5" />
                <span>Ask AI Follow-Up Questions</span>
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
