import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  X,
  Sparkles,
  Search,
  ArrowRight,
  Check,
  Zap,
  Star,
  Bot,
  Copy,
  ShoppingCart,
  MessageSquare,
  Send,
  ShieldCheck,
  TrendingUp,
  AlertCircle,
  Loader2,
  PackagePlus,
  Building2,
  Wallet,
  Briefcase,
  CheckCircle2,
} from 'lucide-react';
import {
  TemplateItem,
  CurrencyCode,
  Industry,
  LanguageCode,
} from '../types/marketplace';
import { TEMPLATES_DATA } from '../data/mockData';
import { formatCurrency } from '../utils/currency';

interface AiAssistantModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCurrency: CurrencyCode;
  language?: LanguageCode;
  templates?: TemplateItem[];
  onViewTemplate: (template: TemplateItem) => void;
  onInstallTemplate: (templateId: string) => void;
  onAddToCart?: (
    template: TemplateItem,
    licenseType?: 'single' | 'agency' | 'lifetime'
  ) => void;
  onQuickBuy?: (template: TemplateItem, includeImplementation?: boolean) => void;
  onAddPackToCart?: (
    items: Array<{ template: TemplateItem; licenseType: 'single' | 'agency' | 'lifetime' }>
  ) => void;
}

interface SalesRecommendationItem {
  templateId: string;
  matchScore: number;
  recommendedLicenseTier: 'single' | 'agency' | 'lifetime';
  suggestBulkInquiry: boolean;
  includeImplementationRecommended: boolean;
  salesPitch: string;
  roiImpact: string;
  matchedRequirements: string[];
}

interface SalesRecommendationResponse {
  executivePitch: string;
  recommendedPackSummary: string;
  recommendations: SalesRecommendationItem[];
  followUpQuestions: string[];
}

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  suggestedTemplateIds?: string[];
  followUpSuggestions?: string[];
}

const INDUSTRY_OPTIONS: Industry[] = [
  'All Industries',
  'Retail & Supermarket',
  'Fashion & Apparel',
  'Electronics & Gadgets',
  'Restaurant & Food',
  'Hotel & Hospitality',
  'Booking & Appointments',
  'Real Estate',
  'Beauty & Spa',
  'Healthcare & Pharmacy',
  'Professional Services',
  'Construction & Engineering',
  'Logistics & Transportation',
  'Education & Training',
  'Portfolio & Agency',
];

const REQUIREMENT_CAPABILITIES = [
  'POS & Barcode Sync',
  'WhatsApp Ordering',
  'M-Pesa / Paystack Payments',
  'FIRS / KRA / SARS Tax Compliance',
  'Offline Mode & Sync',
  'Room / Appointment Booking',
  'Turnkey Setup Service',
  'Multi-Branch Ready',
];

export const AiAssistantModal: React.FC<AiAssistantModalProps> = ({
  isOpen,
  onClose,
  selectedCurrency,
  language = 'en',
  templates = TEMPLATES_DATA,
  onViewTemplate,
  onInstallTemplate,
  onAddToCart,
  onQuickBuy,
  onAddPackToCart,
}) => {
  const [activeTab, setActiveTab] = useState<'advisor' | 'chat' | 'starter'>('advisor');

  // Sales Advisor Brief State
  const [industry, setIndustry] = useState<Industry>('Retail & Supermarket');
  const [businessSize, setBusinessSize] = useState<'solo' | 'growing' | 'enterprise'>('growing');
  const [budgetTier, setBudgetTier] = useState<'free' | 'standard' | 'growth' | 'enterprise' | 'custom'>('growth');
  const [customBudgetUSD, setCustomBudgetUSD] = useState<number>(85);
  const [selectedRequirements, setSelectedRequirements] = useState<string[]>([
    'POS & Barcode Sync',
    'WhatsApp Ordering',
    'FIRS / KRA / SARS Tax Compliance',
  ]);
  const [requirementsText, setRequirementsText] = useState<string>(
    'We operate a busy supermarket with 2 branches needing barcode POS inventory sync, doorstep WhatsApp delivery orders, and VAT-compliant B2B receipts.'
  );

  // Advisor Results State
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [advisorError, setAdvisorError] = useState<string | null>(null);
  const [advisorResult, setAdvisorResult] = useState<SalesRecommendationResponse | null>(null);

  // Sales Chat State
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome-advisor',
      role: 'assistant',
      content:
        'Hello! I am your MsmeBooks AI Sales Advisor. Tell me about your industry, store count, budget, or technical requirements and I will recommend the highest-ROI template, license tier, or bundle for your launch.',
      suggestedTemplateIds: [templates[0]?.id, templates[5]?.id].filter(Boolean) as string[],
      followUpSuggestions: [
        'Compare your top picks for my budget',
        'Which license suits 5+ branches best?',
        'Can I pair a paid theme with a free tax pack?',
      ],
    },
  ]);
  const [chatInput, setChatInput] = useState<string>('');
  const [isChatSending, setIsChatSending] = useState<boolean>(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Storefront Copy Starter State
  const [starterBizName, setStarterBizName] = useState<string>('Heritage Palms Market & Cafe');
  const [starterBizType, setStarterBizType] = useState<string>('Fresh Produce Grocer & Artisanal Bakery');
  const [starterLocation, setStarterLocation] = useState<string>('Nairobi, Kenya');
  const [isGeneratingCopy, setIsGeneratingCopy] = useState<boolean>(false);
  const [copyError, setCopyError] = useState<string | null>(null);
  const [copiedSuccess, setCopiedSuccess] = useState<boolean>(false);
  const [generatedCopy, setGeneratedCopy] = useState<{
    headline: string;
    subhead: string;
    cta: string;
    slogan: string;
    sampleProducts: string[];
    recommendedTemplateId?: string;
  } | null>(null);

  const compactCatalog = useMemo(
    () =>
      templates.map((t) => ({
        id: t.id,
        title: t.title,
        industry: t.industry,
        category: t.category,
        tagline: t.tagline,
        isFree: t.isFree,
        priceUSD: t.priceUSD,
        implementationCostUSD: t.implementationCostUSD,
        rating: t.rating,
        reviewsCount: t.reviewsCount,
        downloadsCount: t.downloadsCount,
        compatibleModules: t.compatibleModules,
        features: t.features,
        tags: t.tags,
        vendorName: t.vendor.name,
      })),
    [templates]
  );

  const templateMap = useMemo(() => {
    const map = new Map<string, TemplateItem>();
    templates.forEach((t) => map.set(t.id, t));
    return map;
  }, [templates]);

  useEffect(() => {
    if (activeTab === 'chat') {
      chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, activeTab]);

  if (!isOpen) return null;

  const getTierPriceUSD = (
    template: TemplateItem,
    tier: 'single' | 'agency' | 'lifetime'
  ): number => {
    if (template.isFree) return 0;
    if (tier === 'agency') return Math.round(template.priceUSD * 2.5);
    if (tier === 'lifetime') return Math.round(template.priceUSD * 4.2);
    return template.priceUSD;
  };

  const getTierLabel = (tier: 'single' | 'agency' | 'lifetime'): string => {
    if (tier === 'agency') return 'Agency (5 Sites)';
    if (tier === 'lifetime') return 'Lifetime Unlimited';
    return 'Single Store';
  };

  const getEffectiveMaxBudgetUSD = (): number | null => {
    if (budgetTier === 'free') return 0;
    if (budgetTier === 'standard') return 49;
    if (budgetTier === 'growth') return 90;
    if (budgetTier === 'custom') return Math.max(0, Number(customBudgetUSD) || 0);
    return null;
  };

  const toggleRequirement = (capability: string) => {
    setSelectedRequirements((prev) =>
      prev.includes(capability)
        ? prev.filter((item) => item !== capability)
        : [...prev, capability]
    );
  };

  const handleRunSalesAdvisor = async (e?: React.FormEvent) => {
    e?.preventDefault();
    setIsAnalyzing(true);
    setAdvisorError(null);

    try {
      const response = await fetch('/api/sales-assistant/recommend', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          industry,
          businessSize,
          budgetTier,
          maxBudgetUSD: getEffectiveMaxBudgetUSD(),
          selectedRequirements,
          requirementsText,
          currency: selectedCurrency,
          language,
          catalog: compactCatalog,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Unable to generate AI recommendations right now.');
      }

      setAdvisorResult(data as SalesRecommendationResponse);
    } catch (err) {
      setAdvisorError(
        err instanceof Error
          ? err.message
          : 'Failed to reach AI Sales Advisor service.'
      );
    } finally {
      setIsAnalyzing(false);
    }
  };

  const sendChatMessage = async (textOverride?: string) => {
    const outgoing = (textOverride ?? chatInput).trim();
    if (!outgoing || isChatSending) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: outgoing,
    };

    const nextHistory = [...chatMessages, userMsg];
    setChatMessages(nextHistory);
    if (!textOverride) setChatInput('');
    setIsChatSending(true);
    setChatError(null);

    try {
      const response = await fetch('/api/sales-assistant/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: outgoing,
          history: chatMessages.map((m) => ({ role: m.role, content: m.content })),
          buyerProfile: {
            industry,
            businessSize,
            budgetTier,
            maxBudgetUSD: getEffectiveMaxBudgetUSD(),
            selectedRequirements,
            requirementsText,
          },
          currency: selectedCurrency,
          language,
          catalog: compactCatalog,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Unable to get sales advisor response.');
      }

      const assistantMsg: ChatMessage = {
        id: `ai-${Date.now()}`,
        role: 'assistant',
        content: String(data.reply || ''),
        suggestedTemplateIds: Array.isArray(data.suggestedTemplateIds)
          ? data.suggestedTemplateIds
          : [],
        followUpSuggestions: Array.isArray(data.followUpSuggestions)
          ? data.followUpSuggestions
          : [],
      };
      setChatMessages((prev) => [...prev, assistantMsg]);
    } catch (err) {
      setChatError(
        err instanceof Error ? err.message : 'Unable to reach AI Sales Advisor chat.'
      );
    } finally {
      setIsChatSending(false);
    }
  };

  const handleFollowUpIntoChat = (question: string) => {
    setActiveTab('chat');
    void sendChatMessage(question);
  };

  const handleGenerateCopy = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsGeneratingCopy(true);
    setCopyError(null);
    setCopiedSuccess(false);

    try {
      const response = await fetch('/api/sales-assistant/copy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          businessName: starterBizName,
          businessType: starterBizType,
          location: starterLocation,
          currency: selectedCurrency,
          language,
          catalog: compactCatalog,
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || 'Unable to generate storefront copy.');
      }

      setGeneratedCopy(data);
    } catch (err) {
      setCopyError(
        err instanceof Error ? err.message : 'Failed to generate storefront copy.'
      );
    } finally {
      setIsGeneratingCopy(false);
    }
  };

  const handleCopyLaunchPack = async () => {
    if (!generatedCopy) return;
    const text = [
      `Headline: ${generatedCopy.headline}`,
      `Subheadline: ${generatedCopy.subhead}`,
      `CTA: ${generatedCopy.cta}`,
      `Slogan: ${generatedCopy.slogan}`,
      `Starter SKUs:\n- ${generatedCopy.sampleProducts.join('\n- ')}`,
    ].join('\n\n');

    try {
      await navigator.clipboard.writeText(text);
      setCopiedSuccess(true);
      setTimeout(() => setCopiedSuccess(false), 2500);
    } catch {
      setCopiedSuccess(false);
    }
  };

  const paidRecommendedPack =
    advisorResult?.recommendations
      .map((rec) => ({
        template: templateMap.get(rec.templateId),
        licenseType: rec.recommendedLicenseTier,
      }))
      .filter(
        (entry): entry is { template: TemplateItem; licenseType: 'single' | 'agency' | 'lifetime' } =>
          Boolean(entry.template && !entry.template.isFree)
      ) || [];

  const copyMatchedTemplate = generatedCopy?.recommendedTemplateId
    ? templateMap.get(generatedCopy.recommendedTemplateId)
    : undefined;

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="MsmeBooks AI Sales Assistant"
    >
      <div className="bg-white dark:bg-slate-900 rounded-2xl shadow-2xl max-w-5xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-slate-200 dark:border-slate-800">
        {/* Top Modal Header */}
        <div className="px-5 sm:px-6 py-4 bg-gradient-to-r from-[#0A3D91] via-[#0F52BA] to-indigo-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/20 text-[#84CC16] flex items-center justify-center shrink-0">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="font-extrabold text-base sm:text-lg text-white leading-tight">
                  MsmeBooks AI Sales Assistant
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-[#84CC16] text-[#0A3D91] uppercase tracking-wide">
                  Live Gemini Advisor
                </span>
              </div>
              <p className="text-xs text-blue-100 mt-0.5">
                Tailored template, license tier &amp; bundle recommendations matched to your industry, scale, and budget
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close AI Sales Assistant"
            className="p-2 rounded-lg text-blue-100 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="px-5 sm:px-6 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 flex items-center gap-5 sm:gap-7 text-xs font-bold text-slate-600 dark:text-slate-400 shrink-0 overflow-x-auto">
          <button
            type="button"
            onClick={() => setActiveTab('advisor')}
            className={`py-3.5 border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'advisor'
                ? 'text-[#0F52BA] dark:text-[#84CC16] border-[#0F52BA] dark:border-[#84CC16]'
                : 'border-transparent hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Search className="w-4 h-4" />
            <span>AI Sales Matcher</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('chat')}
            className={`py-3.5 border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'chat'
                ? 'text-[#0F52BA] dark:text-[#84CC16] border-[#0F52BA] dark:border-[#84CC16]'
                : 'border-transparent hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>Sales Consultation Chat</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('starter')}
            className={`py-3.5 border-b-2 transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer ${
              activeTab === 'starter'
                ? 'text-[#0F52BA] dark:text-[#84CC16] border-[#0F52BA] dark:border-[#84CC16]'
                : 'border-transparent hover:text-slate-900 dark:hover:text-white'
            }`}
          >
            <Bot className="w-4 h-4" />
            <span>AI Storefront Copy Starter</span>
          </button>
        </div>

        {/* Body Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6">
          {/* TAB 1: STRUCTURED AI SALES ADVISOR */}
          {activeTab === 'advisor' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Column: Customer Qualification Form */}
              <form
                onSubmit={handleRunSalesAdvisor}
                className="lg:col-span-5 p-4 sm:p-5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700/80 space-y-4 text-xs"
              >
                <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-700 pb-3">
                  <div>
                    <h4 className="font-extrabold text-sm text-slate-900 dark:text-white">
                      Your Business Brief
                    </h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Share your profile for exact theme &amp; pricing picks
                    </p>
                  </div>
                  <span className="text-[11px] font-bold text-[#0F52BA] dark:text-[#84CC16] tabular-nums">
                    {templates.length} Themes Indexed
                  </span>
                </div>

                {/* Industry */}
                <div>
                  <label className="text-slate-800 dark:text-slate-200 font-bold flex items-center gap-1.5 mb-1.5">
                    <Briefcase className="w-3.5 h-3.5 text-[#0F52BA] dark:text-[#84CC16]" />
                    <span>Industry / Sector</span>
                  </label>
                  <select
                    value={industry}
                    onChange={(e) => setIndustry(e.target.value as Industry)}
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold focus:outline-hidden focus:ring-2 focus:ring-[#0F52BA]"
                  >
                    {INDUSTRY_OPTIONS.map((ind) => (
                      <option key={ind} value={ind}>
                        {ind}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Business Size */}
                <div>
                  <label className="text-slate-800 dark:text-slate-200 font-bold flex items-center gap-1.5 mb-1.5">
                    <Building2 className="w-3.5 h-3.5 text-[#0F52BA] dark:text-[#84CC16]" />
                    <span>Business Size &amp; Store Count</span>
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {[
                      { id: 'solo', label: 'Solo / 1 Site', sub: 'Starter scale' },
                      { id: 'growing', label: 'SME (2–4)', sub: 'Multi-channel' },
                      { id: 'enterprise', label: '5+ Branches', sub: 'Bulk eligible' },
                    ].map((opt) => {
                      const active = businessSize === opt.id;
                      return (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setBusinessSize(opt.id as 'solo' | 'growing' | 'enterprise')}
                          className={`p-2 rounded-xl border text-left transition-all cursor-pointer ${
                            active
                              ? 'bg-[#0F52BA] text-white border-[#0F52BA] shadow-sm'
                              : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-blue-400'
                          }`}
                        >
                          <div className="font-bold text-[11px] leading-tight">{opt.label}</div>
                          <div
                            className={`text-[10px] mt-0.5 ${
                              active ? 'text-blue-100' : 'text-slate-400'
                            }`}
                          >
                            {opt.sub}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Budget Tier */}
                <div>
                  <label className="text-slate-800 dark:text-slate-200 font-bold flex items-center gap-1.5 mb-1.5">
                    <Wallet className="w-3.5 h-3.5 text-[#0F52BA] dark:text-[#84CC16]" />
                    <span>Software Budget ({selectedCurrency})</span>
                  </label>
                  <select
                    value={budgetTier}
                    onChange={(e) =>
                      setBudgetTier(
                        e.target.value as 'free' | 'standard' | 'growth' | 'enterprise' | 'custom'
                      )
                    }
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 font-semibold focus:outline-hidden focus:ring-2 focus:ring-[#0F52BA]"
                  >
                    <option value="free">100% Free Templates Only ({formatCurrency(0, selectedCurrency)})</option>
                    <option value="standard">
                      Standard (Up to {formatCurrency(49, selectedCurrency)})
                    </option>
                    <option value="growth">
                      Growth ({formatCurrency(50, selectedCurrency)} – {formatCurrency(90, selectedCurrency)})
                    </option>
                    <option value="enterprise">
                      Enterprise / Multi-Branch ({formatCurrency(90, selectedCurrency)}+)
                    </option>
                    <option value="custom">Custom Max Budget Ceiling</option>
                  </select>

                  {budgetTier === 'custom' && (
                    <div className="mt-2 flex items-center gap-2 bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-xl px-3 py-2">
                      <span className="text-[11px] font-bold text-slate-500">Max USD:</span>
                      <input
                        type="number"
                        min={0}
                        max={2000}
                        value={customBudgetUSD}
                        onChange={(e) => setCustomBudgetUSD(Number(e.target.value) || 0)}
                        className="w-20 bg-transparent font-bold text-slate-900 dark:text-white focus:outline-hidden tabular-nums"
                      />
                      <span className="ml-auto text-[11px] font-semibold text-slate-500 tabular-nums">
                        ≈ {formatCurrency(customBudgetUSD, selectedCurrency)}
                      </span>
                    </div>
                  )}
                </div>

                {/* Key Capabilities Checklist */}
                <div>
                  <label className="text-slate-800 dark:text-slate-200 font-bold block mb-1.5">
                    Must-Have Features &amp; Modules
                  </label>
                  <div className="flex flex-wrap gap-1.5">
                    {REQUIREMENT_CAPABILITIES.map((cap) => {
                      const active = selectedRequirements.includes(cap);
                      return (
                        <button
                          key={cap}
                          type="button"
                          onClick={() => toggleRequirement(cap)}
                          className={`px-2.5 py-1 rounded-lg border text-[11px] font-semibold transition-all flex items-center gap-1 cursor-pointer ${
                            active
                              ? 'bg-blue-50 dark:bg-blue-950/60 border-[#0F52BA] dark:border-sky-500 text-[#0A3D91] dark:text-sky-200'
                              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-slate-300'
                          }`}
                        >
                          {active && <Check className="w-3 h-3 text-[#0F52BA] dark:text-[#84CC16]" />}
                          <span>{cap}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Free Text Requirements */}
                <div>
                  <label className="text-slate-800 dark:text-slate-200 font-bold block mb-1.5">
                    Specific Operational Requirements
                  </label>
                  <textarea
                    rows={3}
                    value={requirementsText}
                    onChange={(e) => setRequirementsText(e.target.value)}
                    placeholder="Describe your sales workflow, payment gateways (M-Pesa, Paystack, Ozow), branches, or launch timeline..."
                    className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-slate-100 text-xs leading-relaxed focus:outline-hidden focus:ring-2 focus:ring-[#0F52BA]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={isAnalyzing}
                  className="w-full py-3 px-4 bg-[#0F52BA] hover:bg-[#0A3D91] disabled:opacity-65 text-white font-bold rounded-xl shadow-md flex items-center justify-center gap-2 transition-all cursor-pointer"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-[#84CC16]" />
                      <span>Matching Best Templates &amp; Pricing...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-[#84CC16]" />
                      <span>Get Personalized AI Recommendations</span>
                    </>
                  )}
                </button>
              </form>

              {/* Right Column: Live AI Sales Pitch & Recommended Templates */}
              <div className="lg:col-span-7 space-y-4">
                {advisorError && (
                  <div className="p-4 rounded-2xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800/70 text-rose-800 dark:text-rose-200 text-xs flex items-start gap-3">
                    <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                    <div className="flex-1">
                      <p className="font-bold">Could not complete AI recommendation</p>
                      <p className="mt-1 opacity-90">{advisorError}</p>
                    </div>
                  </div>
                )}

                {!advisorResult && !isAnalyzing && (
                  <div className="p-6 sm:p-8 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/30 text-center space-y-3">
                    <div className="w-12 h-12 rounded-2xl bg-blue-100 dark:bg-blue-950/70 text-[#0F52BA] dark:text-[#84CC16] flex items-center justify-center mx-auto">
                      <TrendingUp className="w-6 h-6" />
                    </div>
                    <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                      Ready to Qualify Your Storefront Requirements
                    </h4>
                    <p className="text-xs text-slate-600 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
                      Confirm your industry, business scale, budget, and must-have capabilities on the left, then click <strong className="text-slate-900 dark:text-slate-200">Get Personalized AI Recommendations</strong> to receive ranked theme matches, optimal license tiers, and ROI analysis.
                    </p>
                  </div>
                )}

                {isAnalyzing && (
                  <div className="space-y-3">
                    {[1, 2, 3].map((n) => (
                      <div
                        key={n}
                        className="p-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/40 animate-pulse flex gap-4"
                      >
                        <div className="w-20 h-20 rounded-xl bg-slate-200 dark:bg-slate-700 shrink-0" />
                        <div className="flex-1 space-y-2">
                          <div className="h-4 bg-slate-200 dark:bg-slate-700 rounded w-1/2" />
                          <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-full" />
                          <div className="h-3 bg-slate-200 dark:bg-slate-700 rounded w-4/5" />
                        </div>
                      </div>
                    ))}
                  </div>
                )}

                {advisorResult && !isAnalyzing && (
                  <div className="space-y-4">
                    {/* Executive Pitch Banner */}
                    <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-50 to-lime-50/70 dark:from-slate-800 dark:to-slate-800/80 border border-blue-200/80 dark:border-slate-700 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#0A3D91] dark:text-[#84CC16] flex items-center gap-1.5">
                          <ShieldCheck className="w-4 h-4" />
                          <span>AI Solution Architect Brief</span>
                        </span>
                        {paidRecommendedPack.length >= 2 && onAddPackToCart && (
                          <button
                            type="button"
                            onClick={() => {
                              onAddPackToCart(paidRecommendedPack);
                              onClose();
                            }}
                            className="px-3 py-1.5 rounded-lg bg-[#84CC16] hover:bg-lime-400 text-[#0A3D91] text-[11px] font-extrabold flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer"
                          >
                            <PackagePlus className="w-3.5 h-3.5" />
                            <span>
                              Add Recommended Pack ({paidRecommendedPack.length} Items — Save Bundle %)
                            </span>
                          </button>
                        )}
                      </div>
                      <p className="text-xs text-slate-800 dark:text-slate-100 leading-relaxed font-medium">
                        {advisorResult.executivePitch}
                      </p>
                      {advisorResult.recommendedPackSummary && (
                        <p className="text-[11px] text-[#0F52BA] dark:text-sky-300 font-semibold pt-1 border-t border-blue-200/60 dark:border-slate-700">
                          Bundle Strategy: {advisorResult.recommendedPackSummary}
                        </p>
                      )}
                    </div>

                    {/* Recommendation Cards */}
                    <div className="space-y-3">
                      {advisorResult.recommendations.map((rec, index) => {
                        const tpl = templateMap.get(rec.templateId);
                        if (!tpl) return null;

                        const tierPrice = getTierPriceUSD(tpl, rec.recommendedLicenseTier);
                        const hasImpl = (tpl.implementationCostUSD || 0) > 0;

                        return (
                          <div
                            key={rec.templateId}
                            className={`p-4 rounded-2xl border transition-all bg-white dark:bg-slate-900 ${
                              index === 0
                                ? 'border-[#0F52BA] dark:border-[#84CC16]/80 shadow-md'
                                : 'border-slate-200 dark:border-slate-800'
                            }`}
                          >
                            <div className="flex flex-col sm:flex-row gap-4">
                              <img
                                src={tpl.thumbnail}
                                alt={tpl.title}
                                className="w-full sm:w-24 h-36 sm:h-24 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                              />

                              <div className="flex-1 min-w-0 space-y-2">
                                <div className="flex flex-wrap items-start justify-between gap-2">
                                  <div>
                                    <div className="flex flex-wrap items-center gap-2">
                                      <span className="text-[11px] font-black px-2 py-0.5 rounded-md bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 tabular-nums">
                                        {rec.matchScore}% Match
                                      </span>
                                      {index === 0 && (
                                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-[#0F52BA] text-white uppercase tracking-wide">
                                          Best Fit
                                        </span>
                                      )}
                                      <span className="text-sm font-extrabold text-slate-900 dark:text-white">
                                        {tpl.title}
                                      </span>
                                    </div>
                                    <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                                      <span>{tpl.industry}</span>
                                      <span>•</span>
                                      <span className="inline-flex items-center gap-0.5 text-amber-600 dark:text-amber-400 font-bold tabular-nums">
                                        <Star className="w-3 h-3 fill-amber-400 text-amber-400" />
                                        {tpl.rating}
                                      </span>
                                      <span>•</span>
                                      <span className="font-bold text-slate-700 dark:text-slate-300">
                                        Tier: {getTierLabel(rec.recommendedLicenseTier)}
                                      </span>
                                    </div>
                                  </div>

                                  <div className="text-left sm:text-right shrink-0">
                                    <div className="text-base font-black text-slate-900 dark:text-white tabular-nums">
                                      {tpl.isFree
                                        ? 'FREE'
                                        : formatCurrency(tierPrice, selectedCurrency)}
                                    </div>
                                    {!tpl.isFree && hasImpl && rec.includeImplementationRecommended && (
                                      <div className="text-[10px] font-semibold text-[#0F52BA] dark:text-[#84CC16] tabular-nums">
                                        + {formatCurrency(tpl.implementationCostUSD || 0, selectedCurrency)} Setup
                                      </div>
                                    )}
                                  </div>
                                </div>

                                <p className="text-xs text-slate-700 dark:text-slate-300 leading-relaxed">
                                  {rec.salesPitch}
                                </p>

                                <div className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-100 dark:border-slate-700/60 text-[11px] space-y-1">
                                  <div className="font-bold text-emerald-700 dark:text-emerald-400">
                                    ROI Impact: {rec.roiImpact}
                                  </div>
                                  {rec.suggestBulkInquiry && (
                                    <div className="text-[#0F52BA] dark:text-sky-300 font-semibold">
                                      Multi-Branch Tip: Add 5+ units in Cart to unlock 15%–30% Bulk Licensing discounts &amp; vendor quote.
                                    </div>
                                  )}
                                  {rec.matchedRequirements.length > 0 && (
                                    <div className="flex flex-wrap gap-1.5 pt-1">
                                      {rec.matchedRequirements.map((reqTag) => (
                                        <span
                                          key={reqTag}
                                          className="inline-flex items-center gap-1 text-[10px] font-semibold text-slate-600 dark:text-slate-300 bg-white dark:bg-slate-900 px-2 py-0.5 rounded-md border border-slate-200 dark:border-slate-700"
                                        >
                                          <CheckCircle2 className="w-2.5 h-2.5 text-emerald-600 dark:text-emerald-400" />
                                          {reqTag}
                                        </span>
                                      ))}
                                    </div>
                                  )}
                                </div>

                                {/* Action Buttons */}
                                <div className="pt-1 flex flex-wrap items-center gap-2">
                                  {tpl.isFree ? (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        onClose();
                                        onInstallTemplate(tpl.id);
                                      }}
                                      className="px-3.5 py-2 bg-[#0F52BA] hover:bg-[#0A3D91] text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer"
                                    >
                                      <Zap className="w-3.5 h-3.5 text-[#84CC16]" />
                                      <span>1-Click Free Install</span>
                                    </button>
                                  ) : (
                                    <>
                                      {onAddToCart && (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            onAddToCart(tpl, rec.recommendedLicenseTier);
                                            onClose();
                                          }}
                                          className="px-3.5 py-2 bg-[#0F52BA] hover:bg-[#0A3D91] text-white text-xs font-bold rounded-xl shadow-xs flex items-center gap-1.5 cursor-pointer"
                                        >
                                          <ShoppingCart className="w-3.5 h-3.5 text-[#84CC16]" />
                                          <span>Add {getTierLabel(rec.recommendedLicenseTier)}</span>
                                        </button>
                                      )}

                                      {onQuickBuy && (
                                        <button
                                          type="button"
                                          onClick={() => {
                                            onClose();
                                            onQuickBuy(
                                              tpl,
                                              Boolean(hasImpl && rec.includeImplementationRecommended)
                                            );
                                          }}
                                          className="px-3 py-2 bg-lime-100 dark:bg-lime-950/60 hover:bg-lime-200 dark:hover:bg-lime-900/60 text-[#0A3D91] dark:text-[#84CC16] border border-lime-300 dark:border-lime-700/60 text-xs font-bold rounded-xl flex items-center gap-1 cursor-pointer"
                                        >
                                          <Zap className="w-3.5 h-3.5" />
                                          <span>Quick Buy</span>
                                        </button>
                                      )}
                                    </>
                                  )}

                                  <button
                                    type="button"
                                    onClick={() => {
                                      onClose();
                                      onViewTemplate(tpl);
                                    }}
                                    className="px-3 py-2 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 text-xs font-bold rounded-xl border border-slate-300 dark:border-slate-700 flex items-center gap-1 cursor-pointer"
                                  >
                                    <span>Inspect Specs</span>
                                    <ArrowRight className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Smart Follow-up Prompts into Sales Chat */}
                    {advisorResult.followUpQuestions.length > 0 && (
                      <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700/80 space-y-2">
                        <span className="text-[11px] font-bold text-slate-600 dark:text-slate-300 block">
                          Have questions about licensing, integrations, or customizations? Ask AI Advisor:
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {advisorResult.followUpQuestions.map((q) => (
                            <button
                              key={q}
                              type="button"
                              onClick={() => handleFollowUpIntoChat(q)}
                              className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-[#0F52BA] dark:text-sky-300 flex items-center gap-1.5 cursor-pointer"
                            >
                              <MessageSquare className="w-3 h-3 shrink-0" />
                              <span>{q}</span>
                            </button>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: CONVERSATIONAL AI SALES CHAT */}
          {activeTab === 'chat' && (
            <div className="flex flex-col h-[58vh] min-h-[420px] border border-slate-200 dark:border-slate-800 rounded-2xl overflow-hidden bg-slate-50 dark:bg-slate-950">
              {/* Context Strip */}
              <div className="px-4 py-2.5 bg-white dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2 text-[11px]">
                <div className="flex flex-wrap items-center gap-2 text-slate-600 dark:text-slate-300">
                  <span className="font-bold text-[#0F52BA] dark:text-[#84CC16]">Active Buyer Context:</span>
                  <span>{industry}</span>
                  <span>•</span>
                  <span className="capitalize">{businessSize}</span>
                  <span>•</span>
                  <span>Budget: {budgetTier}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveTab('advisor')}
                  className="text-[#0F52BA] dark:text-sky-300 font-bold hover:underline cursor-pointer"
                >
                  Edit Brief
                </button>
              </div>

              {/* Messages Feed */}
              <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {chatMessages.map((msg) => {
                  const isUser = msg.role === 'user';
                  const suggestedTemplates = (msg.suggestedTemplateIds || [])
                    .map((id) => templateMap.get(id))
                    .filter((t): t is TemplateItem => Boolean(t));

                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} space-y-2`}
                    >
                      <div
                        className={`max-w-[88%] sm:max-w-[78%] px-4 py-3 rounded-2xl text-xs leading-relaxed ${
                          isUser
                            ? 'bg-[#0F52BA] text-white rounded-br-xs shadow-sm'
                            : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-800 rounded-bl-xs shadow-2xs'
                        }`}
                      >
                        <p className="whitespace-pre-line">{msg.content}</p>
                      </div>

                      {/* Inline Recommended Template Conversion Cards */}
                      {!isUser && suggestedTemplates.length > 0 && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-w-[92%] sm:max-w-[82%] w-full">
                          {suggestedTemplates.map((tpl) => (
                            <div
                              key={tpl.id}
                              className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 flex items-center gap-3 shadow-2xs"
                            >
                              <img
                                src={tpl.thumbnail}
                                alt={tpl.title}
                                className="w-12 h-12 rounded-lg object-cover border border-slate-200 dark:border-slate-700 shrink-0"
                              />
                              <div className="flex-1 min-w-0">
                                <p className="text-xs font-bold text-slate-900 dark:text-white truncate">
                                  {tpl.title}
                                </p>
                                <p className="text-[11px] font-extrabold text-[#0F52BA] dark:text-[#84CC16] tabular-nums">
                                  {tpl.isFree
                                    ? 'FREE'
                                    : formatCurrency(tpl.priceUSD, selectedCurrency)}
                                </p>
                                <div className="mt-1.5 flex items-center gap-1.5">
                                  {tpl.isFree ? (
                                    <button
                                      type="button"
                                      onClick={() => {
                                        onClose();
                                        onInstallTemplate(tpl.id);
                                      }}
                                      className="px-2 py-1 rounded-md bg-[#0F52BA] text-white text-[10px] font-bold cursor-pointer"
                                    >
                                      Install Free
                                    </button>
                                  ) : (
                                    onAddToCart && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          onAddToCart(tpl, businessSize === 'enterprise' ? 'agency' : 'single');
                                          onClose();
                                        }}
                                        className="px-2 py-1 rounded-md bg-[#0F52BA] text-white text-[10px] font-bold cursor-pointer"
                                      >
                                        Add to Cart
                                      </button>
                                    )
                                  )}
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onClose();
                                      onViewTemplate(tpl);
                                    }}
                                    className="px-2 py-1 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 text-[10px] font-bold cursor-pointer"
                                  >
                                    Details
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}

                      {/* Quick Follow-Up Suggestions */}
                      {!isUser && msg.followUpSuggestions && msg.followUpSuggestions.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 max-w-[90%]">
                          {msg.followUpSuggestions.map((prompt) => (
                            <button
                              key={prompt}
                              type="button"
                              onClick={() => void sendChatMessage(prompt)}
                              className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-300 cursor-pointer"
                            >
                              {prompt}
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}

                {isChatSending && (
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <Loader2 className="w-4 h-4 animate-spin text-[#0F52BA]" />
                    <span>AI Sales Advisor is evaluating options...</span>
                  </div>
                )}

                {chatError && (
                  <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{chatError}</span>
                  </div>
                )}

                <div ref={chatEndRef} />
              </div>

              {/* Chat Input Bar */}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  void sendChatMessage();
                }}
                className="p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2"
              >
                <input
                  type="text"
                  value={chatInput}
                  onChange={(e) => setChatInput(e.target.value)}
                  placeholder="Ask about branch pricing, M-Pesa / Paystack support, or theme comparisons..."
                  className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-xs text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#0F52BA]"
                />
                <button
                  type="submit"
                  disabled={!chatInput.trim() || isChatSending}
                  className="px-4 py-2.5 bg-[#0F52BA] hover:bg-[#0A3D91] disabled:opacity-50 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <Send className="w-3.5 h-3.5 text-[#84CC16]" />
                  <span>Ask</span>
                </button>
              </form>
            </div>
          )}

          {/* TAB 3: AI WEBSITE STARTER COPY */}
          {activeTab === 'starter' && (
            <div className="space-y-5">
              <form
                onSubmit={handleGenerateCopy}
                className="p-4 sm:p-5 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-4 text-xs"
              >
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="text-slate-800 dark:text-slate-200 font-bold block mb-1">
                      Business Name
                    </label>
                    <input
                      type="text"
                      value={starterBizName}
                      onChange={(e) => setStarterBizName(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="text-slate-800 dark:text-slate-200 font-bold block mb-1">
                      Industry / Specialty
                    </label>
                    <input
                      type="text"
                      value={starterBizType}
                      onChange={(e) => setStarterBizType(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="text-slate-800 dark:text-slate-200 font-bold block mb-1">
                      City / Region
                    </label>
                    <input
                      type="text"
                      value={starterLocation}
                      onChange={(e) => setStarterLocation(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isGeneratingCopy}
                  className="w-full py-2.5 bg-[#0F52BA] hover:bg-[#0A3D91] disabled:opacity-60 text-white font-bold rounded-xl shadow-sm flex items-center justify-center gap-2 cursor-pointer"
                >
                  {isGeneratingCopy ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin text-[#84CC16]" />
                      <span>Writing Localized Storefront Copy...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 text-[#84CC16]" />
                      <span>Generate Custom Storefront Copy &amp; Template Pairing</span>
                    </>
                  )}
                </button>
              </form>

              {copyError && (
                <div className="p-3.5 rounded-xl bg-rose-50 dark:bg-rose-950/40 border border-rose-200 dark:border-rose-800 text-rose-800 dark:text-rose-200 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{copyError}</span>
                </div>
              )}

              {generatedCopy && (
                <div className="p-5 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm space-y-4 text-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100 dark:border-slate-800">
                    <span className="font-extrabold text-[#0F52BA] dark:text-[#84CC16] text-sm">
                      Generated Storefront Launch Pack
                    </span>
                    <button
                      type="button"
                      onClick={() => void handleCopyLaunchPack()}
                      className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100 text-[11px] font-bold flex items-center gap-1.5 cursor-pointer"
                    >
                      {copiedSuccess ? (
                        <>
                          <Check className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Copied to Clipboard</span>
                        </>
                      ) : (
                        <>
                          <Copy className="w-3.5 h-3.5" />
                          <span>Copy All Copy</span>
                        </>
                      )}
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-3">
                      <div>
                        <span className="text-slate-400 font-bold uppercase block text-[10px]">
                          Hero Headline
                        </span>
                        <p className="text-sm font-bold text-slate-900 dark:text-white mt-0.5">
                          &ldquo;{generatedCopy.headline}&rdquo;
                        </p>
                      </div>

                      <div>
                        <span className="text-slate-400 font-bold uppercase block text-[10px]">
                          Subheadline
                        </span>
                        <p className="text-slate-700 dark:text-slate-300 mt-0.5 leading-relaxed">
                          &ldquo;{generatedCopy.subhead}&rdquo;
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-4">
                        <div>
                          <span className="text-slate-400 font-bold uppercase block text-[10px]">
                            Primary CTA
                          </span>
                          <p className="font-bold text-[#0F52BA] dark:text-sky-300 mt-0.5">
                            {generatedCopy.cta}
                          </p>
                        </div>
                        <div>
                          <span className="text-slate-400 font-bold uppercase block text-[10px]">
                            Brand Slogan
                          </span>
                          <p className="font-semibold text-emerald-700 dark:text-emerald-400 mt-0.5">
                            {generatedCopy.slogan}
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <span className="text-slate-400 font-bold uppercase block text-[10px] mb-1">
                          Starter Catalog Offerings
                        </span>
                        <ul className="list-disc pl-4 space-y-1 text-slate-700 dark:text-slate-300">
                          {generatedCopy.sampleProducts.map((p, idx) => (
                            <li key={idx}>{p}</li>
                          ))}
                        </ul>
                      </div>

                      {copyMatchedTemplate && (
                        <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex items-center gap-3">
                          <img
                            src={copyMatchedTemplate.thumbnail}
                            alt={copyMatchedTemplate.title}
                            className="w-12 h-12 rounded-lg object-cover shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="text-[10px] font-bold uppercase text-slate-500">
                              Best Theme Pairing
                            </p>
                            <p className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                              {copyMatchedTemplate.title}
                            </p>
                            <div className="mt-1 flex items-center gap-2">
                              {copyMatchedTemplate.isFree ? (
                                <button
                                  type="button"
                                  onClick={() => {
                                    onClose();
                                    onInstallTemplate(copyMatchedTemplate.id);
                                  }}
                                  className="px-2.5 py-1 rounded-md bg-[#0F52BA] text-white text-[10px] font-bold cursor-pointer"
                                >
                                  Install Free
                                </button>
                              ) : (
                                onAddToCart && (
                                  <button
                                    type="button"
                                    onClick={() => {
                                      onAddToCart(copyMatchedTemplate, 'single');
                                      onClose();
                                    }}
                                    className="px-2.5 py-1 rounded-md bg-[#0F52BA] text-white text-[10px] font-bold cursor-pointer"
                                  >
                                    Add ({formatCurrency(copyMatchedTemplate.priceUSD, selectedCurrency)})
                                  </button>
                                )
                              )}
                              <button
                                type="button"
                                onClick={() => {
                                  onClose();
                                  onViewTemplate(copyMatchedTemplate);
                                }}
                                className="px-2 py-1 rounded-md border border-slate-300 dark:border-slate-600 text-[10px] font-bold text-slate-700 dark:text-slate-200 cursor-pointer"
                              >
                                Inspect
                              </button>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
