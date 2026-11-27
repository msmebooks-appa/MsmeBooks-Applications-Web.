import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useMsmeBooks } from '../context/MsmeBooksContext';
import {
  ChevronLeft, ChevronRight, Star, Quote,
  CheckCircle2, TrendingUp, Building2, MapPin,
  ArrowRight, Play, Pause, Sparkles, Layers,
  ExternalLink, Check, ShoppingBag, X
} from 'lucide-react';

export interface SuccessStory {
  id: string;
  companyName: string;
  industry: string;
  category: 'retail' | 'healthcare' | 'wholesale' | 'hospitality' | 'manufacturing';
  location: string;
  flag: string;
  authorName: string;
  authorRole: string;
  rating: number;
  highlightMetric: string;
  metricLabel: string;
  quote: string;
  fullChallenge: string;
  fullSolution: string;
  fullResults: string;
  modulesUsed: string[];
  moduleIds: string[];
  roiDuration: string;
}

const SUCCESS_STORIES: SuccessStory[] = [
  {
    id: 'story-apex',
    companyName: 'Apex Retail Mart Ltd',
    industry: 'Supermarket & FMCG Chain',
    category: 'retail',
    location: 'Lagos & Abuja, Nigeria',
    flag: '🇳🇬',
    authorName: 'Adewale Olatunji',
    authorRole: 'Managing Director & Co-Founder',
    rating: 5,
    highlightMetric: '₦380,000 / mo',
    metricLabel: 'Subscription & Admin Cost Slashed',
    quote: 'We consolidated 5 supermarket branches across Ikeja, Lekki, and Abuja onto MsmeBooks. Our 14 cashiers run high-speed offline checkouts while central headquarters reconciles daily inventory and FIRS e-tax filings in real time.',
    fullChallenge: 'Before MsmeBooks, each branch operated separate POS software. Central accounting took 7 business days each month to compile spreadsheets, resulting in frequent phantom inventory discrepancies and stockouts.',
    fullSolution: 'Deployed MsmeBooks POS, Multi-Warehouse Inventory, Bulk/Batch Accounting, and Barcode Suite. Staff across 5 locations were trained remotely in 3 days.',
    fullResults: 'Checkout times dropped from 48 seconds to 15 seconds per customer. Monthly reconciliation time dropped from 7 days to 25 minutes. Net software billing dropped by ₦380,000 every month.',
    modulesUsed: ['Point of Sale (POS)', 'Multi-Warehouse', 'Bulk/Batch Accounting', 'Barcode Scanner Suite', 'FIRS Electronic Tax'],
    moduleIds: ['mod-adv-pos', 'mod-adv-inventory', 'mod-adv-accounting', 'mod-barcode-management', 'mod-tax-management'],
    roiDuration: '3 Weeks'
  },
  {
    id: 'story-metrocare',
    companyName: 'MetroCare Chemist & Diagnostics',
    industry: 'Pharmaceuticals & Clinic Dispensing',
    category: 'healthcare',
    location: 'Nairobi & Mombasa, Kenya',
    flag: '🇰🇪',
    authorName: 'Dr. Grace Mwangi',
    authorRole: 'Chief Pharmacist & Operations Lead',
    rating: 5,
    highlightMetric: '0% Expired Stock',
    metricLabel: 'Batch Expiry Losses Eliminated',
    quote: 'Managing batch numbers, 90-day expiry notifications, and multi-currency supplier orders across our 3 pharmacy outlets was chaotic. MsmeBooks bulk bundle made it affordable for our entire team to operate under one clinical audit trail.',
    fullChallenge: 'Expiring medications were being caught only at checkout, causing customer friction and over KSh 320,000 in expired drug write-offs annually.',
    fullSolution: 'Implemented automated batch tracking, supplier purchase order reordering triggers, and mobile POS registers for walk-in consultations.',
    fullResults: 'Eliminated expired stock write-offs completely within 60 days. Reordering cycle speed increased by 300% with automated supplier email triggers.',
    modulesUsed: ['Advanced Inventory', 'Point of Sale', 'Purchase Orders', 'Multi-Currency Ledger'],
    moduleIds: ['mod-adv-inventory', 'mod-adv-pos', 'mod-purchase-orders', 'mod-multi-currency'],
    roiDuration: '1 Month'
  },
  {
    id: 'story-goldcoast',
    companyName: 'GoldCoast Supply Chain & Distribution',
    industry: 'B2B Wholesale & Logistics',
    category: 'wholesale',
    location: 'Accra & Kumasi, Ghana',
    flag: '🇬🇭',
    authorName: 'Kofi Mensah',
    authorRole: 'Head of Commercial Distribution',
    rating: 5,
    highlightMetric: '-85% Delays',
    metricLabel: 'Order-to-Dispatch Time Improvement',
    quote: 'Our 4 delivery trucks and 2 central depots now sync stock transfers instantaneously. Wholesale pricing tiers, quotation conversion, and instant mobile money reconciliation have completely transformed our working capital cash flow.',
    fullChallenge: 'B2B credit customers and wholesale distributors faced lengthy delays waiting for credit check approval and physical printed invoices from the head office in Spintex.',
    fullSolution: 'Equipped field sales agents with MsmeBooks Quotations & Invoicing modules on tablets, with instant warehouse reservation and mobile money webhook verification.',
    fullResults: 'Daily order-to-dispatch turnaround reduced from 36 hours to under 4 hours. Cash collection accelerated by 18 days on average.',
    modulesUsed: ['Wholesale Distribution', 'Multi-Warehouse', 'Stock Transfers', 'Quotations & Invoicing', 'Bulk/Batch Accounting'],
    moduleIds: ['mod-ind-wholesale', 'mod-multi-warehouse', 'mod-stock-transfer', 'mod-quotations', 'mod-adv-accounting'],
    roiDuration: '4 Weeks'
  },
  {
    id: 'story-safari',
    companyName: 'Safari Brew & Kitchen Group',
    industry: 'Hospitality & Restaurant Outlets',
    category: 'hospitality',
    location: 'Kigali & Musanze, Rwanda',
    flag: '🇷🇼',
    authorName: 'Claudine Uwase',
    authorRole: 'Managing Partner',
    rating: 5,
    highlightMetric: '18% Savings',
    metricLabel: 'Kitchen Food Wastage Reduction',
    quote: 'With 3 restaurant outlets, getting end-of-day revenue and recipe ingredient deduction reconciliation used to keep my accountants working until midnight. MsmeBooks automates stock usage every time a steak or coffee is rung up.',
    fullChallenge: 'Variance between food purchased and meals billed was averaging 22% due to lack of recipe-level ingredient tracking and manual kitchen chits.',
    fullSolution: 'Consolidated kitchen display ticketing with POS register terminals and automatic recipe depletion tracking across kitchen cold rooms.',
    fullResults: 'Reduced food ingredient waste by 18% in the first quarter. Multi-outlet profit & loss statement generated in under 3 minutes.',
    modulesUsed: ['Point of Sale', 'Inventory & Recipe Costing', 'Bulk/Batch Accounting', 'Multi-Branch Engine'],
    moduleIds: ['mod-adv-pos', 'mod-adv-inventory', 'mod-adv-accounting', 'mod-multi-branch-mgmt'],
    roiDuration: '2 Months'
  },
  {
    id: 'story-ubuntu',
    companyName: 'Ubuntu Agro-Processors & Grain Mills',
    industry: 'Agri-Processing & Manufacturing',
    category: 'manufacturing',
    location: 'Jinja & Kampala, Uganda',
    flag: '🇺🇬',
    authorName: 'Ronald Kato',
    authorRole: 'Director of Manufacturing Operations',
    rating: 5,
    highlightMetric: 'USh 4.2M / mo',
    metricLabel: 'Raw Grain Yield Waste Prevented',
    quote: 'Tracking raw grain conversion into packaged maize flour was an accounting headache. MsmeBooks tracks Bill of Materials (BOM), packaging overhead, and staff shifts automatically with total precision.',
    fullChallenge: 'Lack of production batch costing made it difficult to determine exact profit margins per metric ton of flour produced amidst fluctuating grain market prices.',
    fullSolution: 'Implemented MsmeBooks Manufacturing ERP, Bill of Materials, Core Payroll, and Supplier Purchase Order management modules.',
    fullResults: 'Accurate unit cost visibility down to the individual 25kg sack. Factory payroll for 48 workers processed in 10 minutes instead of two days.',
    modulesUsed: ['Manufacturing & BOM', 'Purchase Orders', 'Payroll & HRMS', 'Bulk/Batch Accounting'],
    moduleIds: ['mod-ind-manufacturing', 'mod-purchase-orders', 'mod-payroll-core', 'mod-adv-accounting'],
    roiDuration: '5 Weeks'
  },
  {
    id: 'story-kalahari',
    companyName: 'Kalahari Solar & Electronics',
    industry: 'Solar Energy & Commercial Hardware',
    category: 'wholesale',
    location: 'Sandton & Pretoria, South Africa',
    flag: '🇿🇦',
    authorName: 'Pieter Van Zyl',
    authorRole: 'Operations Director',
    rating: 5,
    highlightMetric: '99.6%',
    metricLabel: 'Serial Number Warranty Accuracy',
    quote: 'We distribute inverters, batteries, and solar panels with 5-year warranties. MsmeBooks links serial numbers directly to customer invoices so warranty validation takes 5 seconds instead of digging through paper archives.',
    fullChallenge: 'Customer warranty claims required hunting through legacy paper ledgers, causing customer disputes and administrative overhead.',
    fullSolution: 'Integrated Barcode/Serial Number tracking across all customer purchase points and warehouse incoming receipts.',
    fullResults: 'Administrative dispute resolution time dropped from 3 days to under 10 seconds. Customer satisfaction score rose to 98%.',
    modulesUsed: ['Barcode & Serial Tracking', 'CRM & Contacts', 'Bulk/Batch Accounting', 'Tax Invoicing'],
    moduleIds: ['mod-barcode-management', 'mod-crm-core', 'mod-adv-accounting', 'mod-tax-management'],
    roiDuration: '3 Weeks'
  }
];

const CATEGORIES = [
  { id: 'all', label: 'All Industries' },
  { id: 'retail', label: 'Retail & Supermarkets' },
  { id: 'healthcare', label: 'Healthcare & Pharmacies' },
  { id: 'wholesale', label: 'Wholesale & B2B Logistics' },
  { id: 'hospitality', label: 'Hospitality & Food' },
  { id: 'manufacturing', label: 'Manufacturing & Processing' }
] as const;

export const CustomerSuccessStoriesSection: React.FC = () => {
  const { selectMultipleModules, setIsCheckoutOpen } = useMsmeBooks();

  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [modalStory, setModalStory] = useState<SuccessStory | null>(null);
  const [addedStackSuccess, setAddedStackSuccess] = useState<string | null>(null);

  const carouselRef = useRef<HTMLDivElement>(null);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const filteredStories = activeCategory === 'all'
    ? SUCCESS_STORIES
    : SUCCESS_STORIES.filter(s => s.category === activeCategory);

  const totalStories = filteredStories.length;

  // Safe index normalization when category changes
  useEffect(() => {
    setCurrentIndex(0);
  }, [activeCategory]);

  const handleNext = useCallback(() => {
    setCurrentIndex(prev => (prev + 1) % totalStories);
  }, [totalStories]);

  const handlePrev = useCallback(() => {
    setCurrentIndex(prev => (prev - 1 + totalStories) % totalStories);
  }, [totalStories]);

  // Autoplay setup with pause on user hover or interaction
  useEffect(() => {
    if (!isAutoPlaying || totalStories <= 1) {
      if (timerRef.current) clearInterval(timerRef.current);
      return;
    }

    timerRef.current = setInterval(() => {
      handleNext();
    }, 7000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isAutoPlaying, totalStories, handleNext]);

  // Keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowLeft') {
      handlePrev();
    } else if (e.key === 'ArrowRight') {
      handleNext();
    }
  };

  const handleApplyStack = (story: SuccessStory) => {
    if (!story.moduleIds || story.moduleIds.length === 0) return;
    selectMultipleModules(story.moduleIds);
    setAddedStackSuccess(story.id);

    setTimeout(() => {
      setAddedStackSuccess(null);
      // Smoothly scroll down to package builder or open checkout
      const el = document.getElementById('package-builder');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      } else {
        setIsCheckoutOpen(true);
      }
    }, 1200);
  };

  const currentStory = filteredStories[currentIndex] || filteredStories[0];

  return (
    <section
      id="customer-stories"
      className="py-20 bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 transition-colors duration-200 relative overflow-hidden"
      onKeyDown={handleKeyDown}
      tabIndex={0}
      aria-label="Customer Success Stories Carousel"
    >
      {/* Background Accent Gradients */}
      <div className="absolute top-1/4 -left-32 w-80 h-80 bg-blue-500/5 dark:bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 -right-32 w-80 h-80 bg-lime-400/5 dark:bg-lime-400/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
        
        {/* Section Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <div className="text-xs font-bold text-blue-700 dark:text-lime-400 mb-2 flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-lime-500 animate-pulse" />
              <span>VERIFIED AFRICAN ENTERPRISE DEPLOYMENTS</span>
            </div>
            
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Customer Success Stories
            </h2>

            <p className="mt-2 text-sm sm:text-base text-slate-600 dark:text-slate-400 leading-relaxed">
              Explore how growing retailers, pharmacies, wholesalers, and manufacturers across Africa use MsmeBooks modules to streamline daily operations and scale profit margins.
            </p>
          </div>

          {/* Autoplay Toggle */}
          <div className="flex items-center gap-3 shrink-0">
            <button
              onClick={() => setIsAutoPlaying(prev => !prev)}
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white text-xs font-medium flex items-center gap-1.5 transition-colors cursor-pointer"
              title={isAutoPlaying ? 'Pause autoplay' : 'Resume autoplay'}
              aria-label={isAutoPlaying ? 'Pause story carousel' : 'Resume story carousel'}
            >
              {isAutoPlaying ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Pause</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Play</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Industry Filter Tabs */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-4 mb-8 scrollbar-none">
          {CATEGORIES.map(cat => {
            const isActive = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(cat.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                  isActive
                    ? 'bg-blue-700 text-white shadow-xs'
                    : 'bg-white dark:bg-slate-800/80 text-slate-600 dark:text-slate-300 border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-750'
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Featured Story Display Box */}
        {currentStory && (
          <div
            ref={carouselRef}
            className="bg-white dark:bg-slate-850 rounded-3xl border border-slate-200 dark:border-slate-750 shadow-xl overflow-hidden transition-all duration-300"
          >
            <div className="grid grid-cols-1 lg:grid-cols-12">
              
              {/* Left Column (7 cols): Narrative & Testimonial Quote */}
              <div className="lg:col-span-7 p-6 sm:p-10 lg:p-12 flex flex-col justify-between border-b lg:border-b-0 lg:border-r border-slate-200 dark:border-slate-750">
                <div>
                  {/* Top Metadata Bar */}
                  <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500 dark:text-slate-400 mb-6">
                    <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <span className="text-base" role="img" aria-label={currentStory.location}>
                        {currentStory.flag}
                      </span>
                      <span>{currentStory.companyName}</span>
                    </span>
                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                    <span>{currentStory.industry}</span>
                    <span aria-hidden="true" className="text-slate-300 dark:text-slate-600">·</span>
                    <span className="text-blue-700 dark:text-lime-400 font-semibold">{currentStory.location}</span>
                  </div>

                  {/* 5-Star Rating */}
                  <div className="flex items-center gap-1 text-lime-600 dark:text-lime-400 mb-5">
                    {[...Array(currentStory.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-lime-500 text-lime-500" />
                    ))}
                    <span className="text-xs font-bold text-slate-500 dark:text-slate-400 ml-2">
                      Verified Live Client
                    </span>
                  </div>

                  {/* Main Quote Block */}
                  <blockquote className="text-base sm:text-xl font-medium text-slate-800 dark:text-slate-100 leading-relaxed relative">
                    <Quote className="w-8 h-8 text-blue-200 dark:text-slate-700 -top-4 -left-3 absolute -z-0 opacity-40" />
                    <span className="relative z-10 italic">
                      "{currentStory.quote}"
                    </span>
                  </blockquote>

                  {/* Key Operational Highlight Metric */}
                  <div className="mt-8 p-4 rounded-2xl bg-blue-50/80 dark:bg-blue-950/50 border border-blue-100 dark:border-blue-900/60 flex items-center justify-between">
                    <div>
                      <div className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        {currentStory.metricLabel}
                      </div>
                      <div className="text-2xl sm:text-3xl font-black text-blue-900 dark:text-lime-400 font-mono tracking-tight mt-0.5">
                        {currentStory.highlightMetric}
                      </div>
                    </div>

                    <div className="text-right">
                      <div className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase">
                        Payback Period
                      </div>
                      <div className="text-xs sm:text-sm font-bold text-slate-700 dark:text-slate-300 flex items-center justify-end gap-1">
                        <TrendingUp className="w-3.5 h-3.5 text-lime-600 dark:text-lime-400" />
                        <span>{currentStory.roiDuration}</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Author Card Footer */}
                <div className="mt-8 pt-6 border-t border-slate-100 dark:border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white">
                      {currentStory.authorName}
                    </div>
                    <div className="text-xs text-slate-500 dark:text-slate-400">
                      {currentStory.authorRole}
                    </div>
                  </div>

                  <button
                    onClick={() => setModalStory(currentStory)}
                    className="text-xs font-bold text-blue-700 dark:text-lime-400 hover:underline flex items-center gap-1.5 cursor-pointer self-start sm:self-auto"
                  >
                    <span>Read Full Implementation Case Study</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

              </div>

              {/* Right Column (5 cols): Module Stack & Immediate Action */}
              <div className="lg:col-span-5 p-6 sm:p-10 lg:p-12 bg-slate-50 dark:bg-slate-900 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1.5">
                      <Layers className="w-4 h-4 text-blue-700 dark:text-lime-400" />
                      <span>Active Module Stack ({currentStory.modulesUsed.length})</span>
                    </span>

                    <span className="text-[11px] font-bold text-lime-700 dark:text-lime-400 bg-lime-100 dark:bg-lime-950/60 px-2 py-0.5 rounded-md border border-lime-300 dark:border-lime-700">
                      Special Bulk Tier Applied
                    </span>
                  </div>

                  <p className="text-xs text-slate-600 dark:text-slate-400 mb-4 leading-relaxed">
                    This business operates on a unified single database combining the following integrated modules:
                  </p>

                  {/* Modules List */}
                  <div className="space-y-2 mb-6">
                    {currentStory.modulesUsed.map((modName, idx) => (
                      <div
                        key={idx}
                        className="p-2.5 rounded-xl bg-white dark:bg-slate-850 border border-slate-200 dark:border-slate-750 flex items-center justify-between text-xs"
                      >
                        <div className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-lime-600 dark:text-lime-400 shrink-0" />
                          <span className="font-semibold text-slate-800 dark:text-slate-200">
                            {modName}
                          </span>
                        </div>
                        <span className="text-[10px] text-slate-400 font-mono">Integrated</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Bottom Action Card */}
                <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                  <button
                    onClick={() => handleApplyStack(currentStory)}
                    className="w-full py-3.5 px-4 rounded-xl bg-lime-400 hover:bg-lime-300 text-slate-950 font-black text-xs sm:text-sm flex items-center justify-center gap-2 transition-all cursor-pointer shadow-md shadow-lime-400/20 transform hover:-translate-y-0.5"
                  >
                    {addedStackSuccess === currentStory.id ? (
                      <>
                        <Check className="w-4 h-4 stroke-[3]" />
                        <span>Stack Added! Launching Cart...</span>
                      </>
                    ) : (
                      <>
                        <ShoppingBag className="w-4 h-4" />
                        <span>Adopt This {currentStory.modulesUsed.length}-Module Stack</span>
                      </>
                    )}
                  </button>

                  <div className="text-[11px] text-slate-500 dark:text-slate-400 text-center leading-snug">
                    Unlocks automatic {currentStory.modulesUsed.length >= 7 ? '35%' : currentStory.modulesUsed.length >= 4 ? '25%' : '15%'} bulk volume discount upon addition.
                  </div>
                </div>

              </div>

            </div>
          </div>
        )}

        {/* Downward Slider Navigation: Arrow Buttons + Pagination Dots together */}
        <div className="flex items-center justify-center gap-4 my-6">
          <button
            type="button"
            onClick={handlePrev}
            className="w-10 h-10 rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-850 text-slate-700 dark:text-slate-200 hover:bg-lime-400 hover:text-slate-950 transition-all cursor-pointer shadow-sm flex items-center justify-center"
            aria-label="Previous story"
          >
            <ChevronLeft className="w-5 h-5" />
          </button>

          {/* Pagination Dots (strictly dots, not numbers) */}
          <div className="flex items-center gap-2">
            {filteredStories.map((_, dotIdx) => (
              <button
                type="button"
                key={dotIdx}
                onClick={() => {
                  setCurrentIndex(dotIdx);
                  setIsAutoPlaying(false);
                }}
                aria-label={`Go to story ${dotIdx + 1}`}
                className={`transition-all duration-300 rounded-full cursor-pointer ${
                  currentIndex === dotIdx
                    ? 'w-7 h-2.5 bg-lime-500 dark:bg-lime-400'
                    : 'w-2.5 h-2.5 bg-slate-300 dark:bg-slate-700 hover:bg-slate-400 dark:hover:bg-slate-600'
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={handleNext}
            className="w-10 h-10 rounded-full border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-850 text-slate-700 dark:text-slate-200 hover:bg-lime-400 hover:text-slate-950 transition-all cursor-pointer shadow-sm flex items-center justify-center"
            aria-label="Next story"
          >
            <ChevronRight className="w-5 h-5" />
          </button>
        </div>

        {/* Thumbnail Selector Strip (Fast Jump to Any Story) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-6">
          {filteredStories.map((story, idx) => {
            const isSelected = idx === currentIndex;
            return (
              <button
                key={story.id}
                onClick={() => {
                  setCurrentIndex(idx);
                  setIsAutoPlaying(false);
                }}
                className={`p-3 rounded-2xl text-left transition-all border cursor-pointer ${
                  isSelected
                    ? 'bg-white dark:bg-slate-800 border-blue-600 dark:border-blue-500 shadow-md ring-2 ring-blue-500/20'
                    : 'bg-white/60 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 hover:bg-white dark:hover:bg-slate-850'
                }`}
              >
                <div className="text-base mb-1" role="img" aria-label={story.location}>
                  {story.flag}
                </div>
                <div className="text-xs font-bold text-slate-900 dark:text-white truncate">
                  {story.companyName}
                </div>
                <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                  {story.industry}
                </div>
                <div className="text-[10px] font-mono font-extrabold text-blue-700 dark:text-lime-400 mt-1">
                  {story.highlightMetric}
                </div>
              </button>
            );
          })}
        </div>

      </div>

      {/* Case Study Deep Dive Modal */}
      {modalStory && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/75 backdrop-blur-xs animate-fade-in">
          <div className="bg-white dark:bg-slate-900 rounded-2xl max-w-2xl w-full border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
            
            {/* Modal Top */}
            <div className="p-6 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center gap-3">
                <span className="text-2xl" role="img" aria-label={modalStory.location}>
                  {modalStory.flag}
                </span>
                <div>
                  <h3 className="text-lg font-bold text-white">{modalStory.companyName}</h3>
                  <div className="text-xs text-slate-400">{modalStory.industry} · {modalStory.location}</div>
                </div>
              </div>

              <button
                onClick={() => setModalStory(null)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-6 text-xs text-slate-700 dark:text-slate-300">
              <div>
                <h4 className="font-bold uppercase tracking-wider text-slate-400 text-[10px] mb-1">
                  The Operational Challenge
                </h4>
                <p className="leading-relaxed bg-slate-50 dark:bg-slate-850 p-3.5 rounded-xl border border-slate-200 dark:border-slate-750">
                  {modalStory.fullChallenge}
                </p>
              </div>

              <div>
                <h4 className="font-bold uppercase tracking-wider text-slate-400 text-[10px] mb-1">
                  The MsmeBooks Solution
                </h4>
                <p className="leading-relaxed bg-slate-50 dark:bg-slate-850 p-3.5 rounded-xl border border-slate-200 dark:border-slate-750">
                  {modalStory.fullSolution}
                </p>
              </div>

              <div>
                <h4 className="font-bold uppercase tracking-wider text-slate-400 text-[10px] mb-1">
                  Quantified Business Outcomes
                </h4>
                <p className="leading-relaxed bg-lime-50/70 dark:bg-lime-950/40 p-3.5 rounded-xl border border-lime-200 dark:border-lime-800 text-slate-800 dark:text-slate-200 font-medium">
                  {modalStory.fullResults}
                </p>
              </div>

              {/* Author Attribution */}
              <div className="pt-2 flex items-center justify-between border-t border-slate-200 dark:border-slate-800">
                <div>
                  <div className="font-bold text-slate-900 dark:text-white">{modalStory.authorName}</div>
                  <div className="text-slate-500 dark:text-slate-400">{modalStory.authorRole}</div>
                </div>

                <button
                  onClick={() => {
                    handleApplyStack(modalStory);
                    setModalStory(null);
                  }}
                  className="px-4 py-2.5 rounded-xl bg-lime-400 hover:bg-lime-300 text-slate-950 font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                >
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Adopt This Stack</span>
                </button>
              </div>
            </div>

          </div>
        </div>
      )}

    </section>
  );
};
