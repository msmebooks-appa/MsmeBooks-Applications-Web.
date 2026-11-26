import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { useMsmeBooks } from '../context/MsmeBooksContext';
import { useLanguage } from '../context/LanguageContext';
import { FAQS_BY_LANG } from './TrustFaqFooterSection';
import { ModuleIcon } from './ModuleIcon';
import { isCoreModule } from '../utils/moduleTierHelper';
import { BusinessModule } from '../types';
import { scoreModuleSearch, COMMUNITY_POPULAR_SEARCHES } from '../utils/fuzzySearch';
import {
  Search, X, Layers, BookOpen, Tag, Sparkles, ArrowRight,
  Check, Plus, HelpCircle, MessageCircle, Calculator,
  Sliders, ShieldCheck, Globe, FileText, Calendar, TrendingUp
} from 'lucide-react';

type SearchScope = 'all' | 'modules' | 'help' | 'pricing';

interface GlobalSearchResult {
  id: string;
  scope: 'modules' | 'help' | 'pricing';
  title: string;
  subtitle: string;
  badge: string;
  keywords: string;
  score: number;
  iconName?: string;
  iconKind?: 'help' | 'pricing' | 'sparkles' | 'calc' | 'builder' | 'shield' | 'globe' | 'doc' | 'calendar';
  moduleData?: BusinessModule;
  priceDisplay?: string;
  isCore?: boolean;
  onSelect: () => void;
}

interface GlobalSearchBarProps {
  variant?: 'desktop' | 'mobile';
  onAfterNavigate?: () => void;
}

export const GlobalSearchBar: React.FC<GlobalSearchBarProps> = ({
  variant = 'desktop',
  onAfterNavigate
}) => {
  const { t, currentLanguage, getCategoryTranslation } = useLanguage();
  const {
    modules,
    bulkTiers,
    basePricing,
    coupons,
    selectedModuleIds,
    toggleModule,
    setInspectingModule,
    billingCycle,
    formatPrice,
    setIsQuoteModalOpen,
    setIsCheckoutOpen,
    setIsBrochureOpen,
    setIsDemoModalOpen,
    setIsChatOpen,
    setIsOnboardingOpen,
    setActiveFaqIndex
  } = useMsmeBooks();

  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [activeScope, setActiveScope] = useState<SearchScope>('all');
  const [highlightedIndex, setHighlightedIndex] = useState(0);

  const containerRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const closeAndReset = useCallback(() => {
    setIsOpen(false);
    if (onAfterNavigate) onAfterNavigate();
  }, [onAfterNavigate]);

  const scrollToId = useCallback((id: string) => {
    closeAndReset();
    setTimeout(() => {
      const el = document.getElementById(id);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 60);
  }, [closeAndReset]);

  // Global Cmd+K / Ctrl+K shortcut (desktop instance handles global shortcut)
  useEffect(() => {
    if (variant !== 'desktop') return;
    const handleGlobalKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInputFocused =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);

      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        inputRef.current?.focus();
        setIsOpen(true);
      } else if (!isInputFocused && e.key === '/') {
        e.preventDefault();
        inputRef.current?.focus();
        setIsOpen(true);
      }
    };
    window.addEventListener('keydown', handleGlobalKeyDown);
    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [variant]);

  // Close on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isOpen]);

  // Build searchable Help Articles (FAQs + Platform Guides)
  const helpEntries = useMemo<Omit<GlobalSearchResult, 'score'>[]>(() => {
    const faqs = FAQS_BY_LANG[currentLanguage] || FAQS_BY_LANG.en;
    const faqItems: Omit<GlobalSearchResult, 'score'>[] = faqs.map((faq, idx) => ({
      id: `faq-${idx}`,
      scope: 'help',
      title: faq.q,
      subtitle: faq.a,
      badge: 'FAQ Help Article',
      keywords: `faq help question ${faq.q} ${faq.a}`,
      iconKind: 'help',
      onSelect: () => {
        setActiveFaqIndex(idx);
        closeAndReset();
        setTimeout(() => {
          const item = document.getElementById(`faq-item-${idx}`) || document.getElementById('faqs');
          if (item) {
            item.scrollIntoView({ behavior: 'smooth', block: 'center' });
          }
        }, 70);
      }
    }));

    const guideItems: Omit<GlobalSearchResult, 'score'>[] = [
      {
        id: 'help-offline-pos',
        scope: 'help',
        title: 'Offline POS & Automatic Cloud Sync Guide',
        subtitle: 'Learn how local caching queues sales on 2G/Edge networks and syncs automatically once online.',
        badge: 'Help Guide',
        keywords: 'offline pos local cache sync internet 2g resilience queue',
        iconKind: 'shield',
        onSelect: () => scrollToId('marketplace')
      },
      {
        id: 'help-multi-branch',
        scope: 'help',
        title: 'Multi-Branch & Multi-Warehouse Operations Guide',
        subtitle: 'Connect headquarters, retail outlets, and regional warehouses with real-time stock transfers.',
        badge: 'Architecture Guide',
        keywords: 'multi branch warehouse headquarters stock transfer consolidated p&l',
        iconKind: 'globe',
        onSelect: () => scrollToId('multi-branch')
      },
      {
        id: 'help-gateways',
        scope: 'help',
        title: 'Supported African & Global Payment Gateways',
        subtitle: 'Paystack, Flutterwave, M-Pesa, MTN MoMo, Bank Wires (NIP/EFT), Stripe & PayPal integration details.',
        badge: 'Payments Help',
        keywords: 'paystack flutterwave mpesa mobile money stripe paypal bank transfer ussd vat',
        iconKind: 'globe',
        onSelect: () => scrollToId('africa-pricing')
      },
      {
        id: 'help-onboarding',
        scope: 'help',
        title: 'Personalized Onboarding Wizard & Stack Finder',
        subtitle: 'Answer 3 quick questions about your business pain points for an AI-tailored module setup.',
        badge: 'Interactive Guide',
        keywords: 'onboarding wizard setup guide pain points recommendations starter',
        iconKind: 'sparkles',
        onSelect: () => {
          closeAndReset();
          setIsOnboardingOpen(true);
        }
      },
      {
        id: 'help-demo',
        scope: 'help',
        title: 'Schedule Live 1-on-1 Onboarding & Demo Walkthrough',
        subtitle: 'Book a live Google Meet or Zoom walkthrough with an MsmeBooks implementation specialist.',
        badge: 'Live Support',
        keywords: 'demo walkthrough book training onboarding support zoom google meet',
        iconKind: 'calendar',
        onSelect: () => {
          closeAndReset();
          setIsDemoModalOpen(true);
        }
      },
      {
        id: 'help-brochure',
        scope: 'help',
        title: 'Download Executive PDF Brochure & Spec Sheet',
        subtitle: 'Shareable PDF overview for finance directors, procurement teams, and business partners.',
        badge: 'Documentation',
        keywords: 'pdf brochure documentation executive summary download management spec',
        iconKind: 'doc',
        onSelect: () => {
          closeAndReset();
          setIsBrochureOpen(true);
        }
      },
      {
        id: 'help-ai-sales',
        scope: 'help',
        title: 'AI Sales Assistant & Module Advisory',
        subtitle: 'Chat live with our AI advisor to match modules to your business size, sector, and budget.',
        badge: 'AI Help Desk',
        keywords: 'ai assistant chat sales help advisory recommendation',
        iconKind: 'sparkles',
        onSelect: () => {
          closeAndReset();
          setIsChatOpen(true);
        }
      },
      {
        id: 'help-video-stories',
        scope: 'help',
        title: 'Business Owner Video Testimonials & Case Studies',
        subtitle: 'Watch real African SMEs using MsmeBooks POS, Pharmacy, Wholesale, and Warehouse modules.',
        badge: 'Success Stories',
        keywords: 'video testimonials stories case studies pharmacy supermarket logistics reviews',
        iconKind: 'help',
        onSelect: () => scrollToId('video-testimonials')
      }
    ];

    return [...faqItems, ...guideItems];
  }, [
    currentLanguage,
    setActiveFaqIndex,
    closeAndReset,
    scrollToId,
    setIsOnboardingOpen,
    setIsDemoModalOpen,
    setIsBrochureOpen,
    setIsChatOpen
  ]);

  // Build searchable Pricing Plans & Tiers
  const pricingEntries = useMemo<Omit<GlobalSearchResult, 'score'>[]>(() => {
    const tierItems: Omit<GlobalSearchResult, 'score'>[] = bulkTiers.map(tier => {
      const rangeLabel =
        tier.minModules === tier.maxModules
          ? `${tier.minModules} Module`
          : tier.maxModules >= 999
          ? `${tier.minModules}+ Modules`
          : `${tier.minModules}–${tier.maxModules} Modules`;
      return {
        id: `pricing-${tier.id}`,
        scope: 'pricing',
        title: `${tier.tierName} (${rangeLabel})`,
        subtitle: `${tier.badgeText} — ${
          tier.discountPercentage > 0
            ? `Automatic ${tier.discountPercentage}% bundle discount applied across selected add-ons.`
            : 'Standard individual add-on module rate.'
        }`,
        badge: tier.discountPercentage > 0 ? `${tier.discountPercentage}% OFF` : 'Standard Plan',
        keywords: `pricing plan tier discount ${tier.tierName} ${tier.badgeText} ${tier.discountPercentage}% ${rangeLabel} bulk`,
        iconKind: 'pricing',
        onSelect: () => {
          if (tier.isCustomQuote) {
            closeAndReset();
            setIsQuoteModalOpen(true);
          } else {
            scrollToId('bulk-tiers');
          }
        }
      };
    });

    const corePlans: Omit<GlobalSearchResult, 'score'>[] = [
      {
        id: 'pricing-base-subscription',
        scope: 'pricing',
        title: 'MsmeBooks Base Platform Plan (Includes 14 Core Modules Free)',
        subtitle: `Starts at ${formatPrice(basePricing.baseMonthlySubscriptionNGN)}/mo base subscription, plus ${formatPrice(
          basePricing.pricePerUserMonthlyNGN
        )}/user, ${formatPrice(basePricing.pricePerBranchMonthlyNGN)}/branch, ${formatPrice(
          basePricing.pricePerWarehouseMonthlyNGN
        )}/warehouse.`,
        badge: 'Base Plan',
        keywords: 'base plan subscription monthly pricing core free user branch warehouse seat fee',
        iconKind: 'pricing',
        onSelect: () => scrollToId('package-builder')
      },
      {
        id: 'pricing-annual-billing',
        scope: 'pricing',
        title: `Annual Billing Plan (${basePricing.annualDiscountPercentage}% Extra Savings)`,
        subtitle: `Save an extra ${basePricing.annualDiscountPercentage}% on top of your bulk bundle discount when switching to annual billing.`,
        badge: `-${basePricing.annualDiscountPercentage}% Annual`,
        keywords: 'annual yearly billing discount 20% savings subscription cycle',
        iconKind: 'calc',
        onSelect: () => scrollToId('calculator')
      },
      {
        id: 'pricing-package-builder',
        scope: 'pricing',
        title: 'Custom Package Builder & Live Dashboard Preview',
        subtitle: 'Configure business type, team users, branches & warehouses and preview your tailored dashboard.',
        badge: 'Interactive Plan',
        keywords: 'package builder custom pricing users branches warehouses preview industry',
        iconKind: 'builder',
        onSelect: () => scrollToId('package-builder')
      },
      {
        id: 'pricing-savings-calculator',
        scope: 'pricing',
        title: 'Bulk Discount & ROI Savings Calculator',
        subtitle: 'Compare regular monthly costs vs. bulk bundle savings and multi-year ROI.',
        badge: 'Calculator',
        keywords: 'roi calculator savings compare regular discount price',
        iconKind: 'calc',
        onSelect: () => scrollToId('calculator')
      },
      {
        id: 'pricing-enterprise-quote',
        scope: 'pricing',
        title: 'Enterprise Custom Quotation (31+ Modules / Multi-Entity)',
        subtitle: 'Request custom enterprise deployment pricing with up to 40% bulk discount and dedicated SLA.',
        badge: 'Enterprise Plan',
        keywords: 'enterprise quote custom pricing multi entity 40% 31+ discount',
        iconKind: 'pricing',
        onSelect: () => {
          closeAndReset();
          setIsQuoteModalOpen(true);
        }
      },
      {
        id: 'pricing-checkout',
        scope: 'pricing',
        title: `Checkout & Activate Selected Bundle (${selectedModuleIds.length} Selected)`,
        subtitle: 'Review subtotal, apply coupon codes, and activate via Paystack, Flutterwave, Stripe, or Bank Wire.',
        badge: 'Checkout',
        keywords: 'checkout cart pay activate bundle invoice payment',
        iconKind: 'pricing',
        onSelect: () => {
          closeAndReset();
          setIsCheckoutOpen(true);
        }
      }
    ];

    const couponItems: Omit<GlobalSearchResult, 'score'>[] = coupons
      .filter(c => c.active)
      .map(c => ({
        id: `pricing-coupon-${c.code}`,
        scope: 'pricing',
        title: `Promo Code: ${c.code} (${c.discountPercentage}% Extra Off)`,
        subtitle: c.description,
        badge: 'Promo Code',
        keywords: `coupon promo code discount ${c.code} ${c.description} ${c.discountPercentage}%`,
        iconKind: 'pricing',
        onSelect: () => {
          closeAndReset();
          setIsCheckoutOpen(true);
        }
      }));

    return [...tierItems, ...corePlans, ...couponItems];
  }, [
    bulkTiers,
    basePricing,
    coupons,
    selectedModuleIds.length,
    formatPrice,
    closeAndReset,
    scrollToId,
    setIsQuoteModalOpen,
    setIsCheckoutOpen
  ]);

  // Score and filter all results when query changes
  const { allResults, counts } = useMemo(() => {
    const q = query.trim().toLowerCase();
    const terms = q.split(/\s+/).filter(Boolean);

    const scoreText = (title: string, body: string): number => {
      if (terms.length === 0) return 1;
      const tLower = title.toLowerCase();
      const bLower = body.toLowerCase();
      let totalScore = 0;

      for (const term of terms) {
        if (tLower === term) totalScore += 100;
        else if (tLower.startsWith(term)) totalScore += 60;
        else if (tLower.includes(term)) totalScore += 35;
        else if (bLower.includes(term)) totalScore += 15;
        else return 0; // Require every typed word to match somewhere
      }
      return totalScore;
    };

    const matchedModules: GlobalSearchResult[] = [];
    for (const mod of modules) {
      if (!mod.active) continue;
      const catLabel = getCategoryTranslation(mod.categoryId).name || mod.category;
      const haystack = `${catLabel} ${mod.region || ''} ${mod.supportedCountries?.join(' ') || ''} ${mod.supportedCurrencies?.join(' ') || ''} ${mod.industry || ''} ${mod.shortDescription} ${mod.fullDescription} ${mod.keyFeatures.join(' ')}`;
      const predictiveScore = q ? scoreModuleSearch(mod, query) : 1;
      const fallbackScore = predictiveScore === 0 ? scoreText(mod.name, haystack) : 0;
      const score = Math.max(predictiveScore, fallbackScore);
      if (score > 0) {
        const core = isCoreModule(mod);
        const price = mod.isOneTime
          ? mod.regularPriceMonthly
          : billingCycle === 'annual'
            ? mod.regularPriceAnnual
            : mod.regularPriceMonthly;
        matchedModules.push({
          id: mod.id,
          scope: 'modules',
          title: mod.name,
          subtitle: mod.shortDescription,
          badge: core ? 'Bundled Free' : mod.region ? `${mod.region} · ${catLabel}` : catLabel,
          keywords: haystack,
          score: score + (mod.isPopular ? 4 : 0),
          iconName: mod.iconName,
          moduleData: mod,
          isCore: core,
          priceDisplay: core
            ? 'Free'
            : mod.isOneTime
              ? `${formatPrice(price)} once`
              : `${formatPrice(price)}/${billingCycle === 'annual' ? 'yr' : 'mo'}`,
          onSelect: () => {
            closeAndReset();
            setInspectingModule(mod);
          }
        });
      }
    }

    const matchedHelp: GlobalSearchResult[] = [];
    for (const item of helpEntries) {
      const score = scoreText(item.title, `${item.subtitle} ${item.keywords}`);
      if (score > 0) {
        matchedHelp.push({ ...item, score });
      }
    }

    const matchedPricing: GlobalSearchResult[] = [];
    for (const item of pricingEntries) {
      const score = scoreText(item.title, `${item.subtitle} ${item.keywords}`);
      if (score > 0) {
        matchedPricing.push({ ...item, score });
      }
    }

    matchedModules.sort((a, b) => b.score - a.score);
    matchedHelp.sort((a, b) => b.score - a.score);
    matchedPricing.sort((a, b) => b.score - a.score);

    const visibleModules = q ? matchedModules : matchedModules.slice(0, 4);
    const visibleHelp = q ? matchedHelp : matchedHelp.slice(0, 3);
    const visiblePricing = q ? matchedPricing : matchedPricing.slice(0, 3);

    const combined =
      activeScope === 'modules'
        ? visibleModules.slice(0, 14)
        : activeScope === 'help'
        ? visibleHelp.slice(0, 14)
        : activeScope === 'pricing'
        ? visiblePricing.slice(0, 14)
        : [
            ...visibleModules.slice(0, 6),
            ...visiblePricing.slice(0, 4),
            ...visibleHelp.slice(0, 4)
          ];

    return {
      allResults: combined,
      counts: {
        all: matchedModules.length + matchedHelp.length + matchedPricing.length,
        modules: matchedModules.length,
        help: matchedHelp.length,
        pricing: matchedPricing.length
      }
    };
  }, [
    query,
    activeScope,
    modules,
    helpEntries,
    pricingEntries,
    billingCycle,
    formatPrice,
    getCategoryTranslation,
    closeAndReset,
    setInspectingModule
  ]);

  useEffect(() => {
    setHighlightedIndex(0);
  }, [query, activeScope]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen && (e.key === 'ArrowDown' || e.key === 'Enter')) {
      setIsOpen(true);
      return;
    }

    if (e.key === 'Escape') {
      setIsOpen(false);
      inputRef.current?.blur();
      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (allResults.length > 0) {
        setHighlightedIndex(prev => (prev + 1) % allResults.length);
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (allResults.length > 0) {
        setHighlightedIndex(prev => (prev - 1 + allResults.length) % allResults.length);
      }
    } else if (e.key === 'Enter' && isOpen && allResults[highlightedIndex]) {
      e.preventDefault();
      allResults[highlightedIndex].onSelect();
    }
  };

  const renderResultIcon = (item: GlobalSearchResult) => {
    if (item.scope === 'modules' && item.iconName) {
      return <ModuleIcon name={item.iconName} className="w-4 h-4 text-blue-700 dark:text-lime-400" />;
    }
    switch (item.iconKind) {
      case 'calc':
        return <Calculator className="w-4 h-4 text-emerald-600 dark:text-lime-400" />;
      case 'builder':
        return <Sliders className="w-4 h-4 text-blue-600 dark:text-blue-400" />;
      case 'shield':
        return <ShieldCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />;
      case 'globe':
        return <Globe className="w-4 h-4 text-blue-600 dark:text-blue-400" />;
      case 'doc':
        return <FileText className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />;
      case 'calendar':
        return <Calendar className="w-4 h-4 text-amber-600 dark:text-amber-400" />;
      case 'sparkles':
        return <Sparkles className="w-4 h-4 text-lime-600 dark:text-lime-400" />;
      case 'pricing':
        return <Tag className="w-4 h-4 text-lime-700 dark:text-lime-400" />;
      default:
        return <BookOpen className="w-4 h-4 text-blue-600 dark:text-blue-400" />;
    }
  };

  return (
    <div ref={containerRef} className="relative w-full">
      {/* Search Input */}
      <div className="relative flex items-center">
        <Search className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 absolute left-3 pointer-events-none" />
        <input
          ref={inputRef}
          type="text"
          value={query}
          onFocus={() => setIsOpen(true)}
          onChange={e => {
            setQuery(e.target.value);
            if (!isOpen) setIsOpen(true);
          }}
          onKeyDown={handleKeyDown}
          placeholder={
            variant === 'mobile'
              ? t('globalSearch.mobilePlaceholder')
              : t('globalSearch.placeholder')
          }
          aria-label="Global platform search for modules, help articles, and pricing plans"
          className={`w-full pl-8.5 ${
            query ? 'pr-8' : variant === 'desktop' ? 'pr-12' : 'pr-4'
          } py-1.5 rounded-xl border text-xs transition-all focus:outline-hidden ${
            isOpen
              ? 'bg-white dark:bg-slate-900 border-blue-600 dark:border-lime-400 ring-2 ring-blue-100 dark:ring-lime-400/20 text-slate-900 dark:text-white shadow-xs'
              : 'bg-slate-100/90 dark:bg-slate-900 border-slate-200 dark:border-slate-700 text-slate-800 dark:text-slate-100 hover:bg-white dark:hover:bg-slate-800'
          } placeholder:text-slate-400 dark:placeholder:text-slate-500`}
        />

        {query ? (
          <button
            type="button"
            onClick={() => {
              setQuery('');
              inputRef.current?.focus();
            }}
            className="absolute right-2.5 p-0.5 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
            aria-label="Clear search"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        ) : (
          variant === 'desktop' && (
            <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 rounded bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px] font-mono font-semibold text-slate-400 dark:text-slate-400 absolute right-2 pointer-events-none">
              ⌘K
            </kbd>
          )
        )}
      </div>

      {/* Results Dropdown Panel */}
      {isOpen && (
        <div
          className={`absolute top-full mt-2 ${
            variant === 'desktop' ? 'left-0 w-[min(92vw,540px)]' : 'left-0 right-0 w-full'
          } bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-2xl shadow-2xl z-50 overflow-hidden animate-in fade-in zoom-in-95 duration-150`}
        >
          {/* Filter Scope Tabs */}
          <div className="flex items-center gap-1 px-3 py-2 bg-slate-50 dark:bg-slate-950/70 border-b border-slate-100 dark:border-slate-800 overflow-x-auto no-scrollbar">
            {[
              { id: 'all' as const, label: t('globalSearch.allTab'), count: counts.all, icon: Search },
              { id: 'modules' as const, label: t('globalSearch.modulesTab'), count: counts.modules, icon: Layers },
              { id: 'help' as const, label: t('globalSearch.helpTab'), count: counts.help, icon: HelpCircle },
              { id: 'pricing' as const, label: t('globalSearch.pricingTab'), count: counts.pricing, icon: Tag }
            ].map(tab => {
              const Icon = tab.icon;
              const isSelected = activeScope === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveScope(tab.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition-colors cursor-pointer ${
                    isSelected
                      ? 'bg-blue-700 text-white shadow-2xs'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/60 dark:hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-3 h-3" />
                  <span>{tab.label}</span>
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] ${
                      isSelected
                        ? 'bg-blue-900 text-blue-100'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Popular Searches & Community Trends when input is empty */}
          {!query.trim() && (
            <div className="px-3.5 py-3 border-b border-slate-100 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/60">
              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400 dark:text-slate-400 mb-2">
                <span className="flex items-center gap-1">
                  <TrendingUp className="w-3 h-3 text-emerald-500" />
                  <span>{t('globalSearch.popularTitle')}</span>
                </span>
                <span className="text-[9px] text-emerald-600 dark:text-lime-400 font-semibold">
                  Community Trends
                </span>
              </div>
              <div className="grid grid-cols-2 gap-1.5">
                {COMMUNITY_POPULAR_SEARCHES.map(chip => (
                  <button
                    key={chip.term}
                    type="button"
                    onClick={() => setQuery(chip.term)}
                    className="flex items-center justify-between gap-2 px-2.5 py-1.5 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-left hover:border-blue-500 dark:hover:border-lime-400 transition-colors cursor-pointer group"
                  >
                    <div className="min-w-0">
                      <div className="text-[11px] font-bold text-slate-800 dark:text-slate-100 group-hover:text-blue-700 dark:group-hover:text-lime-400 truncate">
                        {chip.term}
                      </div>
                      <div className="text-[9px] text-slate-500 dark:text-slate-400 truncate">
                        {chip.tag}
                      </div>
                    </div>
                    <span className="text-[9px] font-mono font-bold text-emerald-600 dark:text-lime-400 shrink-0">
                      {chip.trendCount}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Results Scrollable List */}
          <div className="max-h-[60vh] overflow-y-auto divide-y divide-slate-100 dark:divide-slate-800/80">
            {allResults.length > 0 ? (
              allResults.map((item, idx) => {
                const isHighlighted = idx === highlightedIndex;
                const isModuleAdded =
                  item.moduleData ? selectedModuleIds.includes(item.moduleData.id) : false;

                return (
                  <div
                    key={`${item.scope}-${item.id}`}
                    onMouseEnter={() => setHighlightedIndex(idx)}
                    onClick={item.onSelect}
                    className={`px-3.5 py-2.5 flex items-start justify-between gap-3 cursor-pointer transition-colors ${
                      isHighlighted
                        ? 'bg-blue-50/90 dark:bg-blue-950/50'
                        : 'hover:bg-slate-50 dark:hover:bg-slate-800/60'
                    }`}
                  >
                    <div className="flex items-start gap-2.5 min-w-0 flex-1">
                      <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 flex items-center justify-center shrink-0 mt-0.5">
                        {renderResultIcon(item)}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <span className="text-xs font-bold text-slate-900 dark:text-white truncate">
                            {item.title}
                          </span>
                          <span
                            className={`text-[10px] font-bold px-1.5 py-0.2 rounded-full ${
                              item.scope === 'modules'
                                ? item.isCore
                                  ? 'bg-lime-100 dark:bg-lime-950/70 text-lime-800 dark:text-lime-300'
                                  : 'bg-blue-100 dark:bg-blue-950/70 text-blue-800 dark:text-blue-300'
                                : item.scope === 'pricing'
                                ? 'bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300'
                                : 'bg-amber-100 dark:bg-amber-950/70 text-amber-800 dark:text-amber-300'
                            }`}
                          >
                            {item.badge}
                          </span>
                        </div>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                          {item.subtitle}
                        </p>
                      </div>
                    </div>

                    {/* Right Side Action */}
                    <div className="flex items-center gap-2 shrink-0 pt-0.5">
                      {item.scope === 'modules' && item.moduleData ? (
                        <>
                          {item.priceDisplay && (
                            <span className="hidden sm:inline font-mono text-[11px] font-bold text-slate-700 dark:text-slate-200">
                              {item.priceDisplay}
                            </span>
                          )}
                          <button
                            type="button"
                            onClick={e => {
                              e.stopPropagation();
                              toggleModule(item.moduleData!.id, {
                                x: e.clientX,
                                y: e.clientY
                              });
                            }}
                            className={`px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-colors cursor-pointer ${
                              isModuleAdded
                                ? 'bg-lime-400 text-slate-950'
                                : 'bg-blue-700 hover:bg-blue-800 text-white'
                            }`}
                          >
                            {isModuleAdded ? (
                              <>
                                <Check className="w-3 h-3" />
                                <span>Added</span>
                              </>
                            ) : (
                              <>
                                <Plus className="w-3 h-3" />
                                <span>Add</span>
                              </>
                            )}
                          </button>
                        </>
                      ) : (
                        <ArrowRight className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500" />
                      )}
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="p-6 text-center space-y-3">
                <div className="text-xs text-slate-500 dark:text-slate-400">
                  {t('globalSearch.noResults')}{' '}
                  <span className="font-bold text-slate-800 dark:text-white">"{query}"</span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    closeAndReset();
                    setIsChatOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-blue-700 hover:bg-blue-800 text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  <MessageCircle className="w-3.5 h-3.5 text-lime-400" />
                  <span>{t('globalSearch.askAiBtn')}</span>
                </button>
              </div>
            )}
          </div>

          {/* Footer Shortcuts Hint */}
          <div className="px-3.5 py-2 bg-slate-50 dark:bg-slate-950/70 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[10px] text-slate-400 dark:text-slate-500">
            <div className="flex items-center gap-3">
              <span>↑↓ Navigate</span>
              <span>↵ Open</span>
              <span>ESC Close</span>
            </div>
            <span className="font-semibold text-slate-500 dark:text-slate-400">
              {counts.all} {t('globalSearch.resultsLabel')}
            </span>
          </div>
        </div>
      )}
    </div>
  );
};
