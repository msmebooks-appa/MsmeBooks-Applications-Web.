import React, { useState, useEffect, useCallback } from 'react';
import { 
  Search, 
  ArrowRight, 
  Tag, 
  CheckCircle2, 
  ShieldCheck, 
  Zap, 
  Globe2,
  ChevronLeft,
  ChevronRight,
  Eye,
  Star,
  Heart,
  Lock,
  ExternalLink,
  Layers,
  ShoppingBag,
  Download,
  Wrench,
  Link2,
  Award,
  Clock,
  Sparkles,
} from 'lucide-react';
import { CurrencyCode, LanguageCode, PurchasedProduct, TemplateItem } from '../types/marketplace';
import { TEMPLATES_DATA } from '../data/mockData';
import { formatCurrency } from '../utils/currency';
import { getTranslations } from '../i18n/translations';
import {
  getRecommendedTemplates,
  getPurchasedIndustryProfile,
  RecommendationReasonType,
} from '../utils/recommendations';
import { getSpotlightVendors } from '../utils/spotlight';
import {
  getTemplateInternalScore,
  isMsmeBooksStaffPick,
  sortStaffPicksFirst,
} from '../utils/staffPick';
import { VendorProfileModal } from './VendorProfileModal';
import auramartStorefrontImg from '../assets/auramart_supermarket_storefront.jpg';

interface HeroSlideItem {
  id: string;
  title: string;
  shortTitle: string;
  tagline: string;
  categoryBadge: string;
  industry: string;
  industryShort: string;
  domain: string;
  priceUSD: number;
  originalPriceUSD: number;
  rating: number;
  reviewsCount: number;
  downloadsCount: number;
  image: string;
  thumb: string;
  modules: string[];
  features: string[];
}

const HERO_SLIDES: HeroSlideItem[] = [
  {
    id: 'tpl-auramart',
    title: 'AuraMart Supermarket & FMCG Storefront',
    shortTitle: 'AuraMart Supermarket',
    tagline: 'High-speed grocery & retail storefront with barcode POS & live stock ledgers',
    categoryBadge: 'E-Commerce Storefront',
    industry: 'Retail & Supermarket',
    industryShort: 'Retail & Grocery',
    domain: 'auramart.msmebooks.store',
    priceUSD: 49,
    originalPriceUSD: 89,
    rating: 4.95,
    reviewsCount: 148,
    downloadsCount: 3820,
    image: auramartStorefrontImg,
    thumb: auramartStorefrontImg,
    modules: ['MsmeBooks POS', 'Inventory Sync', 'Multi-Currency'],
    features: ['Barcode Scanner POS', 'Live Stock Ledgers', 'Mobile Money Pay'],
  },
  {
    id: 'tpl-vogueluxe',
    title: 'VogueLuxe High-End Fashion Boutique',
    shortTitle: 'VogueLuxe Boutique',
    tagline: 'Minimalist runway aesthetic with color/size swatches, shoppable lookbooks & express cart',
    categoryBadge: 'Fashion E-Commerce',
    industry: 'Fashion & Apparel',
    industryShort: 'Fashion & Apparel',
    domain: 'vogueluxe.msmebooks.store',
    priceUSD: 59,
    originalPriceUSD: 99,
    rating: 4.98,
    reviewsCount: 112,
    downloadsCount: 2940,
    image: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=1200&auto=format&fit=crop&q=80',
    thumb: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=200&auto=format&fit=crop&q=80',
    modules: ['MsmeBooks Ecommerce', 'Variant Matrix', 'Paystack/Card'],
    features: ['Color & Size Swatches', 'Shoppable Lookbooks', 'Instagram Feed'],
  },
  {
    id: 'tpl-volttech',
    title: 'VoltTech Electronics & Hardware Hub',
    shortTitle: 'VoltTech Hardware',
    tagline: 'High-conversion tech mega-store with specs comparison, IMEI serial tracking & warranty tool',
    categoryBadge: 'Tech E-Commerce',
    industry: 'Electronics & Gadgets',
    industryShort: 'Electronics & Tech',
    domain: 'volttech.msmebooks.store',
    priceUSD: 49,
    originalPriceUSD: 85,
    rating: 4.89,
    reviewsCount: 94,
    downloadsCount: 2450,
    image: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=1200&auto=format&fit=crop&q=80',
    thumb: 'https://images.unsplash.com/photo-1498049794561-7780e7231661?w=200&auto=format&fit=crop&q=80',
    modules: ['Serial/IMEI Tracking', 'MsmeBooks POS', 'Invoicing'],
    features: ['Specs Comparison', 'Serial Warranty Tool', 'BNPL Calculator'],
  },
  {
    id: 'tpl-savorybistro',
    title: 'SavoryBistro Restaurant & Online Ordering',
    shortTitle: 'SavoryBistro POS',
    tagline: 'Digital culinary menu with table QR ordering, takeaway dispatch & kitchen display sync',
    categoryBadge: 'Restaurant & POS Theme',
    industry: 'Restaurant & Food',
    industryShort: 'Restaurant & Food',
    domain: 'savorybistro.msmebooks.store',
    priceUSD: 39,
    originalPriceUSD: 69,
    rating: 4.92,
    reviewsCount: 164,
    downloadsCount: 4210,
    image: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=1200&auto=format&fit=crop&q=80',
    thumb: 'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=200&auto=format&fit=crop&q=80',
    modules: ['Restaurant POS', 'Kitchen KDS', 'QR Table Orders'],
    features: ['QR Table Ordering', 'Kitchen Order KOT', 'Table Reservations'],
  },
];

interface HomeHeroProps {
  searchQuery: string;
  onSearchChange: (query: string) => void;
  onSearchSubmit: (query: string) => void;
  onExploreTemplates: () => void;
  onBrowseFreeTemplates: () => void;
  onQuickChipClick: (term: string) => void;
  selectedCurrency: CurrencyCode;
  language?: LanguageCode;
  onViewDetails?: (template: TemplateItem) => void;
  onLiveDemo?: (template: TemplateItem) => void;
  onQuickBuy?: (template: TemplateItem, includeImplementation?: boolean) => void;
  onInstallDirect?: (template: TemplateItem) => void;
  onToggleWishlist?: (template: TemplateItem) => void;
  wishlistTemplateIds?: string[];
  purchasedProducts?: PurchasedProduct[];
  catalogTemplates?: TemplateItem[];
  onFilterByVendor?: (vendorName: string) => void;
  onOpenAiAssistant?: () => void;
  spotlightVendorIndex?: number;
  onSpotlightVendorIndexChange?: (index: number) => void;
}

export const HomeHero: React.FC<HomeHeroProps> = ({
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  onExploreTemplates,
  onBrowseFreeTemplates,
  onQuickChipClick,
  selectedCurrency,
  language = 'en',
  onViewDetails,
  onLiveDemo,
  onQuickBuy,
  onInstallDirect,
  onToggleWishlist,
  wishlistTemplateIds = [],
  purchasedProducts = [],
  catalogTemplates = TEMPLATES_DATA,
  onFilterByVendor,
  onOpenAiAssistant,
  spotlightVendorIndex: controlledSpotlightIndex,
  onSpotlightVendorIndexChange,
}) => {
  const [activeSlideIndex, setActiveSlideIndex] = useState<number>(0);
  const [isHovered, setIsHovered] = useState<boolean>(false);
  const [recSlideIndex, setRecSlideIndex] = useState<number>(0);
  const [isRecHovered, setIsRecHovered] = useState<boolean>(false);
  const [selectedProfileIndustry, setSelectedProfileIndustry] = useState<string | null>(null);
  const [internalSpotlightIndex, setInternalSpotlightIndex] = useState<number>(0);
  const [isVendorProfileOpen, setIsVendorProfileOpen] = useState<boolean>(false);
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});
  const t = getTranslations(language);

  const spotlightVendorIndex = controlledSpotlightIndex ?? internalSpotlightIndex;
  const updateSpotlightVendorIndex = (nextIndex: number) => {
    if (onSpotlightVendorIndexChange) {
      onSpotlightVendorIndexChange(nextIndex);
    } else {
      setInternalSpotlightIndex(nextIndex);
    }
  };

  const topVendors = React.useMemo(
    () => getSpotlightVendors(catalogTemplates),
    [catalogTemplates]
  );

  const activeSpotlight =
    topVendors.length > 0 ? topVendors[spotlightVendorIndex % topVendors.length] : null;

  const [featuredFilterMode, setFeaturedFilterMode] = useState<'all' | 'staff-picks'>('all');

  const featuredTemplates = React.useMemo(() => {
    const featuredPool = catalogTemplates.filter(
      (tpl) => tpl.featured || isMsmeBooksStaffPick(tpl)
    );
    const ordered = sortStaffPicksFirst(featuredPool);
    const filtered =
      featuredFilterMode === 'staff-picks'
        ? ordered.filter((tpl) => isMsmeBooksStaffPick(tpl))
        : ordered;
    return filtered.slice(0, 6);
  }, [catalogTemplates, featuredFilterMode]);

  const staffPickCount = React.useMemo(
    () =>
      catalogTemplates.filter(
        (tpl) => (tpl.featured || isMsmeBooksStaffPick(tpl)) && isMsmeBooksStaffPick(tpl)
      ).length,
    [catalogTemplates]
  );

  const purchasedIndustryProfile = React.useMemo(
    () => getPurchasedIndustryProfile(catalogTemplates, purchasedProducts),
    [catalogTemplates, purchasedProducts]
  );

  const recommendedEntries = React.useMemo(
    () =>
      getRecommendedTemplates(
        catalogTemplates,
        purchasedProducts,
        9,
        selectedProfileIndustry
      ),
    [catalogTemplates, purchasedProducts, selectedProfileIndustry]
  );

  // Cards per slide follow the row layout: 3 from tablet up, 1 on phones.
  const getRecPerView = () =>
    typeof window !== 'undefined' && window.innerWidth < 768 ? 1 : 3;
  const [recPerView, setRecPerView] = useState<number>(getRecPerView);

  useEffect(() => {
    const onResize = () => setRecPerView(getRecPerView());
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    setRecSlideIndex(0);
  }, [recPerView]);

  const recommendedSlides = React.useMemo(() => {
    const chunks: (typeof recommendedEntries)[] = [];
    for (let i = 0; i < recommendedEntries.length; i += recPerView) {
      chunks.push(recommendedEntries.slice(i, i + recPerView));
    }
    return chunks;
  }, [recommendedEntries, recPerView]);

  const totalRecSlides = recommendedSlides.length;
  const safeRecSlideIndex = totalRecSlides > 0 ? recSlideIndex % totalRecSlides : 0;

  useEffect(() => {
    if (isRecHovered || totalRecSlides <= 1) return;
    const recTimer = setInterval(() => {
      setRecSlideIndex((prev) => (prev + 1) % totalRecSlides);
    }, 5500);
    return () => clearInterval(recTimer);
  }, [isRecHovered, totalRecSlides]);

  const handlePrevRecSlide = useCallback(() => {
    if (totalRecSlides <= 1) return;
    setRecSlideIndex((prev) => (prev - 1 + totalRecSlides) % totalRecSlides);
  }, [totalRecSlides]);

  const handleNextRecSlide = useCallback(() => {
    if (totalRecSlides <= 1) return;
    setRecSlideIndex((prev) => (prev + 1) % totalRecSlides);
  }, [totalRecSlides]);


  const getReasonLabel = (reasonType: RecommendationReasonType, matchedLabel: string) => {
    if (reasonType === 'industry') return `${t.hero.recommendedIndustryPrefix} ${matchedLabel}`;
    if (reasonType === 'adjacent-industry') return `Complements your ${matchedLabel}`;
    if (reasonType === 'category') return `${t.hero.recommendedCategoryPrefix} ${matchedLabel}`;
    if (reasonType === 'tag') return `${t.hero.recommendedTagPrefix} ${matchedLabel}`;
    return `${t.hero.recommendedPopularPrefix} ${matchedLabel}`;
  };

  const quickChips = [
    'Supermarket POS',
    'Luxury Hotel PMS',
    'FIRS / KRA Tax Invoices',
    'SaaS',
    'Mobile-First',
    'Tax-Compliant',
  ];

  // Auto sliding carousel with hover pause
  useEffect(() => {
    if (isHovered) return;
    const timer = setInterval(() => {
      setActiveSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [isHovered]);

  const handlePrevSlide = useCallback(() => {
    setActiveSlideIndex((prev) => (prev - 1 + HERO_SLIDES.length) % HERO_SLIDES.length);
  }, []);

  const handleNextSlide = useCallback(() => {
    setActiveSlideIndex((prev) => (prev + 1) % HERO_SLIDES.length);
  }, []);

  const activeSlide = HERO_SLIDES[activeSlideIndex];
  const isWishlisted = (id: string) => wishlistTemplateIds.includes(id);

  const getTemplateObject = (id: string): TemplateItem | undefined => {
    return TEMPLATES_DATA.find((t) => t.id === id);
  };

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-blue-50/70 via-white to-slate-50 dark:from-[#070E1F] dark:via-[#0B1120] dark:to-slate-950 pt-10 pb-16 lg:pt-14 lg:pb-20 border-b border-slate-200 dark:border-slate-800 transition-colors">
      {/* Decorative Brand Glow Elements */}
      <div className="absolute top-0 left-1/4 -translate-x-1/2 w-96 h-96 bg-blue-300/20 dark:bg-blue-600/15 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-10 right-10 w-96 h-96 bg-lime-300/20 dark:bg-[#84CC16]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* 1. TOP HEADER: ATTACHED WORDS FROM SCREENSHOT */}
        <div className="text-center max-w-4xl mx-auto space-y-4">
          
          {/* Top Announcement Pill */}
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white dark:bg-slate-900 border border-blue-200/90 dark:border-slate-700 shadow-2xs hover:border-blue-400 transition-colors">
            <span className="w-2 h-2 rounded-full bg-[#84CC16] animate-pulse" />
            <span className="text-xs font-bold text-[#0A3D91] dark:text-sky-300">
              {t.hero.badge}
            </span>
            <span className="text-slate-300 dark:text-slate-600 hidden sm:inline">•</span>
            <span className="text-xs text-slate-600 dark:text-slate-400 font-medium hidden sm:inline">
              {t.hero.badgeSub}
            </span>
          </div>

          {/* Main Headline */}
          <h1 className="text-3xl sm:text-5xl lg:text-6xl font-black text-slate-900 dark:text-white tracking-tight leading-[1.12]">
            {t.hero.headlineStart}{' '}
            <span className="bg-gradient-to-r from-[#0A3D91] via-[#0F52BA] to-blue-700 dark:from-sky-400 dark:via-[#84CC16] dark:to-lime-300 bg-clip-text text-transparent">
              {t.hero.headlineAccent}
            </span>
          </h1>

          {/* Subtitle Paragraph */}
          <p className="mt-3 text-base sm:text-lg lg:text-xl text-slate-600 dark:text-slate-300 max-w-3xl mx-auto leading-relaxed font-normal">
            {t.hero.subtitle}
          </p>
        </div>

        {/* 2. FOUR SLIDING E-COMMERCE, TEMPLATES & THEME SHOWCASE (POSITIONED ABOVE THE SEARCH BUTTON & TABS) */}
        <div className="max-w-4xl xl:max-w-5xl mx-auto my-7 sm:my-9">
          <div 
            className="relative rounded-2xl sm:rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl shadow-blue-950/25 overflow-hidden group"
            onMouseEnter={() => setIsHovered(true)}
            onMouseLeave={() => setIsHovered(false)}
          >
            
            {/* Browser Mockup Chrome Header */}
            <div className="bg-slate-900/95 backdrop-blur-md px-4 py-3 border-b border-slate-800 flex items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2.5">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500 inline-block" />
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-500 inline-block" />
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 inline-block" />
                </div>
                <div className="flex items-center gap-1.5 px-3 py-1 rounded-lg bg-slate-800/90 border border-slate-700/60 text-slate-300 font-mono text-[11px]">
                  <Lock className="w-3 h-3 text-emerald-400 shrink-0" />
                  <span className="truncate max-w-[170px] sm:max-w-[280px]">{activeSlide.domain}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-emerald-400 bg-emerald-950/70 border border-emerald-800/60 px-2 py-0.5 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  <span className="hidden sm:inline">Active Demo</span>
                </span>
                <div className="flex items-center gap-1 text-slate-400 font-mono text-[11px] bg-slate-800/60 px-2 py-0.5 rounded-md border border-slate-700/50">
                  <span className="text-white font-bold">{activeSlideIndex + 1}</span>
                  <span>/</span>
                  <span>{HERO_SLIDES.length}</span>
                </div>
              </div>
            </div>

            {/* Slide Progress Timer Bars */}
            <div className="absolute top-12 left-4 right-4 z-20 flex items-center gap-1.5">
              {HERO_SLIDES.map((_, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveSlideIndex(idx)}
                  className="flex-1 h-1 rounded-full overflow-hidden bg-slate-700/60 cursor-pointer"
                  title={`Go to slide ${idx + 1}`}
                >
                  <div
                    className={`h-full bg-[#84CC16] transition-all duration-300 ${
                      idx === activeSlideIndex ? 'w-full' : idx < activeSlideIndex ? 'w-full opacity-60' : 'w-0'
                    }`}
                  />
                </button>
              ))}
            </div>

            {/* Main Slide Image Display Area */}
            <div className="relative aspect-[16/10] sm:aspect-[16/9] lg:aspect-[2.1/1] overflow-hidden bg-slate-950">
              {HERO_SLIDES.map((slide, index) => {
                const isActive = index === activeSlideIndex;
                const templateObj = getTemplateObject(slide.id);

                return (
                  <div
                    key={slide.id}
                    className={`absolute inset-0 transition-all duration-700 ease-out ${
                      isActive
                        ? 'opacity-100 scale-100 pointer-events-auto'
                        : 'opacity-0 scale-105 pointer-events-none'
                    }`}
                  >
                    <img
                      src={slide.image}
                      alt={slide.title}
                      className="w-full h-full object-cover object-top"
                    />
                    {/* Gradient Protection Mask */}
                    <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/40 to-slate-950/20" />

                    {/* Top Badges & Actions */}
                    <div className="absolute top-5 left-3.5 right-3.5 flex items-center justify-between gap-2 z-10">
                      <span className="px-2.5 py-1 rounded-lg bg-slate-900/85 backdrop-blur-md border border-slate-700/70 text-[11px] font-semibold text-white shadow-xs">
                        {slide.categoryBadge}
                      </span>

                      <div className="flex items-center gap-1.5">
                        {onToggleWishlist && templateObj && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleWishlist(templateObj);
                            }}
                            className={`p-2 rounded-xl backdrop-blur-md border transition-all cursor-pointer shadow-xs ${
                              isWishlisted(slide.id)
                                ? 'bg-rose-500 text-white border-rose-400'
                                : 'bg-slate-900/80 hover:bg-slate-800 text-slate-200 border-slate-700/60'
                            }`}
                            title={isWishlisted(slide.id) ? 'Remove from Wishlist' : 'Save to Wishlist'}
                          >
                            <Heart className={`w-3.5 h-3.5 ${isWishlisted(slide.id) ? 'fill-current' : ''}`} />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Bottom Info Box */}
                    <div className="absolute bottom-3 left-3 right-3 p-3.5 sm:p-4 rounded-2xl bg-slate-900/90 backdrop-blur-md border border-slate-700/70 text-white shadow-xl space-y-2 z-10">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#84CC16]">
                              {slide.industry}
                            </span>
                            <span className="text-slate-500 text-xs">•</span>
                            <span className="text-[11px] text-slate-300 flex items-center gap-1 font-medium">
                              <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                              <span>{slide.rating}</span>
                              <span className="text-slate-400 text-[10px]">({slide.reviewsCount} reviews)</span>
                            </span>
                          </div>
                          <h4 className="text-sm sm:text-base font-extrabold text-white leading-snug line-clamp-1 mt-0.5">
                            {slide.title}
                          </h4>
                        </div>

                        <div className="text-right shrink-0">
                          <span className="text-sm sm:text-base font-black text-white">
                            {formatCurrency(slide.priceUSD, selectedCurrency)}
                          </span>
                          <span className="block text-[10px] text-slate-400 line-through">
                            {formatCurrency(slide.originalPriceUSD, selectedCurrency)}
                          </span>
                        </div>
                      </div>

                      <p className="text-xs text-slate-300 line-clamp-1 hidden sm:block">
                        {slide.tagline}
                      </p>

                      {/* Modules & Action Buttons */}
                      <div className="pt-1.5 flex items-center justify-between gap-2 border-t border-slate-800">
                        <div className="flex items-center gap-1.5 overflow-hidden">
                          {slide.modules.map((mod) => (
                            <span 
                              key={mod} 
                              className="text-[10px] px-2 py-0.5 rounded-md bg-slate-800 text-slate-300 border border-slate-700/60 truncate max-w-[140px]"
                            >
                              {mod}
                            </span>
                          ))}
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          <button
                            onClick={() => {
                              if (templateObj && onLiveDemo) {
                                onLiveDemo(templateObj);
                              } else if (templateObj && onViewDetails) {
                                onViewDetails(templateObj);
                              }
                            }}
                            className="px-3.5 py-1.5 bg-[#0F52BA] hover:bg-[#0A3D91] text-white text-xs font-bold rounded-lg shadow-xs flex items-center gap-1 transition-colors cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5 text-[#84CC16]" />
                            <span>Preview Demo</span>
                          </button>
                          
                          <button
                            onClick={() => {
                              if (templateObj && onViewDetails) {
                                onViewDetails(templateObj);
                              }
                            }}
                            className="px-2.5 py-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold rounded-lg border border-slate-700 transition-colors cursor-pointer"
                          >
                            Details
                          </button>
                        </div>
                      </div>
                    </div>

                  </div>
                );
              })}

              {/* Left / Right Nav Arrows (positioned high on mobile so they stay clear of the bottom overlay) */}
              <button
                onClick={handlePrevSlide}
                aria-label="Previous template slide"
                className="absolute left-3 top-[32%] sm:top-1/2 -translate-y-1/2 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-slate-900/80 hover:bg-slate-900 text-white border border-slate-700 flex items-center justify-center transition-all opacity-85 group-hover:opacity-100 hover:scale-105 cursor-pointer z-20 shadow-md"
              >
                <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>

              <button
                onClick={handleNextSlide}
                aria-label="Next template slide"
                className="absolute right-3 top-[32%] sm:top-1/2 -translate-y-1/2 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-slate-900/80 hover:bg-slate-900 text-white border border-slate-700 flex items-center justify-center transition-all opacity-85 group-hover:opacity-100 hover:scale-105 cursor-pointer z-20 shadow-md"
              >
                <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>

            {/* 4 Interactive Thumbnail Selector Tabs */}
            <div className="p-2 sm:p-2.5 bg-slate-900 border-t border-slate-800 grid grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-2">
              {HERO_SLIDES.map((slide, idx) => {
                const isActive = idx === activeSlideIndex;
                return (
                  <button
                    key={slide.id}
                    onClick={() => setActiveSlideIndex(idx)}
                    className={`p-1.5 sm:p-2 rounded-xl text-left transition-all flex items-center gap-2.5 cursor-pointer border ${
                      isActive
                        ? 'bg-slate-800 border-[#0F52BA] ring-1 ring-[#0F52BA]'
                        : 'bg-slate-900/70 hover:bg-slate-800/60 border-slate-800 text-slate-400'
                    }`}
                  >
                    <img
                      src={slide.thumb}
                      alt={slide.shortTitle}
                      className="w-8 h-8 rounded-lg object-cover shrink-0 border border-slate-700/60"
                    />
                    <div className="min-w-0">
                      <p className={`text-[11px] font-bold truncate leading-tight ${isActive ? 'text-white' : 'text-slate-300'}`}>
                        {slide.shortTitle}
                      </p>
                      <p className="text-[10px] text-slate-400 truncate">
                        {slide.industryShort}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>

          </div>
        </div>

        {/* 3. SEARCH BOX, SEARCH BUTTON & POPULAR CHIPS (POSITIONED IMMEDIATELY BELOW THE SLIDING IMAGES) */}
        <div className="max-w-2xl mx-auto space-y-3">
          <div className="relative flex items-center shadow-lg rounded-2xl bg-white dark:bg-slate-900 border border-slate-300/80 dark:border-slate-700 p-1.5 focus-within:ring-3 focus-within:ring-[#0F52BA]/30 focus-within:border-[#0F52BA] transition-all">
            <div className="pl-3.5 pr-2 text-slate-400">
              <Search className="w-5 h-5 text-slate-400" />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && onSearchSubmit(searchQuery)}
              placeholder={t.hero.searchPlaceholder}
              className="w-full py-2.5 text-sm sm:text-base text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-500 focus:outline-hidden bg-transparent"
            />
            <button
              onClick={() => onSearchSubmit(searchQuery)}
              className="px-5 py-2.5 sm:py-3 bg-[#0F52BA] hover:bg-[#0A3D91] text-white text-xs sm:text-sm font-bold rounded-xl transition-all shadow-md flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <span>{t.hero.searchBtn}</span>
              <ArrowRight className="w-4 h-4 text-[#84CC16]" />
            </button>
          </div>

          {/* Popular Search Chips / Filter Tabs */}
          <div className="flex flex-wrap items-center justify-center gap-1.5 text-xs">
            <span className="text-slate-400 font-medium">{t.hero.popularLabel}</span>
            {quickChips.map((chip) => (
              <button
                key={chip}
                onClick={() => onQuickChipClick(chip)}
                className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-slate-800 text-slate-600 dark:text-slate-300 hover:text-[#0F52BA] dark:hover:text-[#84CC16] border border-slate-200 dark:border-slate-700 transition-colors font-medium shadow-2xs cursor-pointer text-[11px]"
              >
                {chip}
              </button>
            ))}
          </div>
        </div>

        {/* Action Buttons Row */}
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
          <button
            onClick={onExploreTemplates}
            className="px-6 py-3 bg-[#0F52BA] hover:bg-[#0A3D91] text-white text-xs sm:text-sm font-bold rounded-xl shadow-lg shadow-blue-900/15 flex items-center gap-2 transition-all transform hover:-translate-y-0.5 cursor-pointer"
          >
            <span>{t.hero.exploreBtn}</span>
            <ArrowRight className="w-4 h-4 text-[#84CC16]" />
          </button>

          <button
            onClick={onBrowseFreeTemplates}
            className="px-5 py-3 bg-white dark:bg-slate-900 hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-100 text-xs sm:text-sm font-bold rounded-xl border border-slate-300 dark:border-slate-700 shadow-xs flex items-center gap-2 transition-all cursor-pointer"
          >
            <Tag className="w-4 h-4 text-lime-600 dark:text-[#84CC16]" />
            <span>{t.hero.browseFreeBtn}</span>
          </button>

          {onOpenAiAssistant && (
            <button
              type="button"
              onClick={onOpenAiAssistant}
              className="px-5 py-3 bg-[#84CC16] hover:bg-lime-400 text-[#0A3D91] text-xs sm:text-sm font-extrabold rounded-xl shadow-md flex items-center gap-2 transition-all transform hover:-translate-y-0.5 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>Ask AI Sales Assistant</span>
            </button>
          )}
        </div>

        {/* Value Proposition Badges */}
        <div className="mt-14 pt-8 border-t border-slate-200/80 dark:border-slate-800 grid grid-cols-2 md:grid-cols-4 gap-4 text-left">
          
          <div className="bg-white/80 dark:bg-slate-900/90 backdrop-blur-xs p-4 rounded-xl border border-slate-200/70 dark:border-slate-800 shadow-2xs flex items-start gap-3">
            <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-950/70 text-[#0F52BA] dark:text-sky-400">
              <Zap className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">{t.hero.val1Title}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{t.hero.val1Desc}</p>
            </div>
          </div>

          <div className="bg-white/80 dark:bg-slate-900/90 backdrop-blur-xs p-4 rounded-xl border border-slate-200/70 dark:border-slate-800 shadow-2xs flex items-start gap-3">
            <div className="p-2 rounded-lg bg-lime-50 dark:bg-lime-950/60 text-lime-700 dark:text-[#84CC16]">
              <Globe2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">{t.hero.val2Title}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{t.hero.val2Desc}</p>
            </div>
          </div>

          <div className="bg-white/80 dark:bg-slate-900/90 backdrop-blur-xs p-4 rounded-xl border border-slate-200/70 dark:border-slate-800 shadow-2xs flex items-start gap-3">
            <div className="p-2 rounded-lg bg-indigo-50 dark:bg-indigo-950/70 text-indigo-700 dark:text-indigo-400">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">{t.hero.val3Title}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{t.hero.val3Desc}</p>
            </div>
          </div>

          <div className="bg-white/80 dark:bg-slate-900/90 backdrop-blur-xs p-4 rounded-xl border border-slate-200/70 dark:border-slate-800 shadow-2xs flex items-start gap-3">
            <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950/70 text-emerald-700 dark:text-emerald-400">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-bold text-slate-900 dark:text-white">{t.hero.val4Title}</p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">{t.hero.val4Desc}</p>
            </div>
          </div>

        </div>

        {/* Featured Templates Section (MsmeBooks Staff Picks prioritized first by internal score) */}
        {featuredTemplates.length > 0 && (
          <section
            aria-label="Featured Templates"
            className="mt-12 pt-10 border-t border-slate-200/80 dark:border-slate-800"
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-indigo-600 dark:text-[#84CC16]">
                  <Sparkles className="w-3.5 h-3.5" />
                  <span>Curated Quality Selection</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight mt-0.5">
                  Featured Templates
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                  Top editorial releases — highest internal-score{' '}
                  <strong className="text-slate-800 dark:text-slate-200">
                    MsmeBooks Staff Pick
                  </strong>{' '}
                  templates are prioritized first.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2 self-start sm:self-auto shrink-0">
                <div
                  className="inline-flex items-center p-0.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-xs font-bold"
                  role="group"
                  aria-label="Filter featured templates"
                >
                  <button
                    type="button"
                    onClick={() => setFeaturedFilterMode('all')}
                    className={`px-3 py-1.5 rounded-lg transition-colors cursor-pointer ${
                      featuredFilterMode === 'all'
                        ? 'bg-[#0F52BA] text-white shadow-2xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    All Featured
                  </button>
                  <button
                    type="button"
                    onClick={() => setFeaturedFilterMode('staff-picks')}
                    className={`px-3 py-1.5 rounded-lg inline-flex items-center gap-1 transition-colors cursor-pointer ${
                      featuredFilterMode === 'staff-picks'
                        ? 'bg-indigo-600 text-white shadow-2xs'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    <Sparkles className="w-3 h-3 text-[#84CC16]" />
                    <span>Staff Picks ({staffPickCount})</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={onExploreTemplates}
                  className="text-xs font-semibold text-[#0F52BA] dark:text-sky-400 hover:underline inline-flex items-center gap-1 whitespace-nowrap shrink-0 cursor-pointer ml-1"
                >
                  <span>View Directory</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredTemplates.map((tpl) => {
                const wishlisted = isWishlisted(tpl.id);
                const imgFailed = Boolean(failedImages[tpl.id]);
                const staffPick = isMsmeBooksStaffPick(tpl);
                const internalScore = getTemplateInternalScore(tpl);
                const hasImplementationFee =
                  typeof tpl.implementationCostUSD === 'number' &&
                  tpl.implementationCostUSD > 0;

                return (
                  <article
                    key={tpl.id}
                    className={`group bg-white dark:bg-[#0F172A] rounded-2xl border overflow-hidden flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 shadow-2xs ${
                      staffPick
                        ? 'border-indigo-300/90 dark:border-indigo-500/50 ring-1 ring-indigo-500/10'
                        : 'border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-500/70'
                    }`}
                  >
                    <div>
                      <div
                        onClick={() => onViewDetails?.(tpl)}
                        className="relative aspect-[16/10] bg-slate-100 dark:bg-[#1E293B] overflow-hidden cursor-pointer"
                      >
                        {!imgFailed ? (
                          <img
                            src={tpl.thumbnail}
                            alt={tpl.title}
                            referrerPolicy="no-referrer"
                            onError={() =>
                              setFailedImages((prev) => ({ ...prev, [tpl.id]: true }))
                            }
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                          />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center">
                            <Layers className="w-7 h-7 text-[#0F52BA] dark:text-sky-400 mb-1.5" />
                            <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 line-clamp-2">
                              {tpl.title}
                            </span>
                          </div>
                        )}

                        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
                          {staffPick && (
                            <span
                              className="px-2.5 py-0.5 rounded-full text-[10px] font-black tracking-tight bg-indigo-600/95 text-white border border-indigo-300/60 shadow-sm inline-flex items-center gap-1"
                              title={`MsmeBooks Staff Pick · Internal Quality Score: ${internalScore}/100`}
                            >
                              <Sparkles className="w-3 h-3 text-[#84CC16] shrink-0" />
                              <span>MsmeBooks Staff Pick</span>
                            </span>
                          )}
                          {tpl.isFree ? (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-black uppercase bg-lime-400 text-slate-900 shadow-xs">
                              {t.card.freeBadge}
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase bg-[#0F52BA] text-white shadow-xs">
                              Featured
                            </span>
                          )}
                        </div>

                        {onToggleWishlist && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              onToggleWishlist(tpl);
                            }}
                            aria-label={wishlisted ? 'Remove from Wishlist' : 'Save to Wishlist'}
                            className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center border transition-colors cursor-pointer ${
                              wishlisted
                                ? 'bg-rose-500 text-white border-rose-400'
                                : 'bg-white/90 dark:bg-slate-900/85 text-slate-600 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:text-rose-500'
                            }`}
                          >
                            <Heart className={`w-3.5 h-3.5 ${wishlisted ? 'fill-current' : ''}`} />
                          </button>
                        )}
                      </div>

                      <div className="p-4 sm:p-5 space-y-1.5">
                        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                          <span className="font-semibold text-[#0F52BA] dark:text-sky-400 truncate">
                            {tpl.industry}
                          </span>
                          <span className="inline-flex items-center gap-1 font-bold text-slate-800 dark:text-slate-200 shrink-0 tabular-nums">
                            <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                            <span>{tpl.rating.toFixed(2)}</span>
                          </span>
                        </div>

                        <h3
                          onClick={() => onViewDetails?.(tpl)}
                          className="text-base font-bold text-slate-900 dark:text-white leading-snug line-clamp-1 cursor-pointer hover:text-[#0F52BA] dark:hover:text-[#84CC16] transition-colors"
                        >
                          {tpl.title}
                        </h3>

                        <p className="text-xs text-slate-600 dark:text-slate-400 line-clamp-2 leading-relaxed">
                          {tpl.tagline}
                        </p>
                      </div>
                    </div>

                    <div className="px-4 sm:px-5 pb-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                      <div className="min-w-0">
                        <span className="text-base font-black text-slate-900 dark:text-white tabular-nums block">
                          {tpl.isFree
                            ? t.card.freeLabel
                            : formatCurrency(tpl.priceUSD, selectedCurrency)}
                        </span>
                        {hasImplementationFee && (
                          <span className="text-[10px] font-bold text-amber-700 dark:text-amber-300 block truncate">
                            +Setup {formatCurrency(tpl.implementationCostUSD!, selectedCurrency)}
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() =>
                            onLiveDemo ? onLiveDemo(tpl) : onViewDetails?.(tpl)
                          }
                          className="px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                        >
                          {t.hero.recommendedPreviewBtn}
                        </button>

                        {tpl.isFree ? (
                          <button
                            type="button"
                            onClick={() =>
                              onInstallDirect ? onInstallDirect(tpl) : onViewDetails?.(tpl)
                            }
                            className="px-3 py-1.5 rounded-lg bg-[#84CC16] hover:bg-lime-400 text-[#0A3D91] text-xs font-black transition-colors cursor-pointer"
                          >
                            {t.hero.recommendedInstallFreeBtn}
                          </button>
                        ) : (
                          <button
                            type="button"
                            onClick={() =>
                              onQuickBuy ? onQuickBuy(tpl) : onViewDetails?.(tpl)
                            }
                            className="px-3 py-1.5 rounded-lg bg-[#0F52BA] hover:bg-[#0A3D91] text-white text-xs font-bold transition-colors cursor-pointer"
                          >
                            {t.hero.recommendedQuickBuyBtn}
                          </button>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {/* Recommended for You (9 Heuristic Options Sliding 3 Each) */}
        {recommendedSlides.length > 0 && (
          <div
            className="mt-12 pt-10 border-t border-slate-200/80 dark:border-slate-800"
            onMouseEnter={() => setIsRecHovered(true)}
            onMouseLeave={() => setIsRecHovered(false)}
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-4">
              <div>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight">
                  {t.hero.recommendedTitle}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                  {purchasedIndustryProfile.length > 0
                    ? `Matched to your purchased business profile (${purchasedIndustryProfile
                        .map((item) => item.industry)
                        .join(', ')})`
                    : t.hero.recommendedSubtitle}
                </p>
              </div>

              <div className="flex items-center gap-3 self-start sm:self-auto shrink-0">

                <button
                  type="button"
                  onClick={onExploreTemplates}
                  className="text-xs font-semibold text-[#0F52BA] dark:text-sky-400 hover:underline inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                >
                  <span>{t.hero.exploreBtn}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Purchased Industry Business Profile Switcher */}
            {purchasedIndustryProfile.length > 0 && (
              <div className="mb-6 flex flex-wrap items-center gap-2 text-xs">
                <span className="text-[11px] font-bold text-slate-500 dark:text-slate-400 mr-1">
                  Your Purchased Industries:
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedProfileIndustry(null);
                    setRecSlideIndex(0);
                  }}
                  className={`px-3 py-1 rounded-lg border font-bold transition-colors cursor-pointer ${
                    selectedProfileIndustry === null
                      ? 'bg-[#0F52BA] text-white border-[#0F52BA]'
                      : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                  }`}
                >
                  All Profile Matches
                </button>
                {purchasedIndustryProfile.map((profileItem) => {
                  const active = selectedProfileIndustry === profileItem.industry;
                  return (
                    <button
                      key={profileItem.industry}
                      type="button"
                      onClick={() => {
                        setSelectedProfileIndustry(profileItem.industry);
                        setRecSlideIndex(0);
                      }}
                      title={`Matched from ${profileItem.sourceTitles.join(', ')}`}
                      className={`px-3 py-1 rounded-lg border font-bold transition-colors cursor-pointer flex items-center gap-1.5 ${
                        active
                          ? 'bg-[#0F52BA] text-white border-[#0F52BA]'
                          : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span>{profileItem.industry}</span>
                      <span
                        className={`text-[10px] tabular-nums ${
                          active ? 'text-[#84CC16]' : 'text-slate-400'
                        }`}
                      >
                        ({profileItem.count})
                      </span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Sliding card track (3 per slide on tablet/desktop, 1 on phones) */}
            <div className="overflow-hidden">
              <div
                className="flex transition-transform duration-500 ease-out"
                style={{ transform: `translateX(-${safeRecSlideIndex * 100}%)` }}
              >
                {recommendedSlides.map((slideGroup, slideIdx) => (
                  <div
                    key={slideIdx}
                    className="w-full shrink-0 grid grid-cols-1 md:grid-cols-3 gap-6"
                  >
                    {slideGroup.map(({ template, reasonType, matchedLabel, basedOnTitle }) => {
                      const wishlisted = isWishlisted(template.id);
                      const imgFailed = Boolean(failedImages[template.id]);
                      const hasImplementationFee =
                        typeof template.implementationCostUSD === 'number' &&
                        template.implementationCostUSD > 0;

                      return (
                        <article
                          key={template.id}
                          className="group bg-white dark:bg-[#0F172A] rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5"
                        >
                          {/* Card Media (4:3) */}
                          <div
                            onClick={() => onViewDetails?.(template)}
                            className="relative aspect-[4/3] bg-slate-100 dark:bg-[#1E293B] overflow-hidden cursor-pointer"
                          >
                            {!imgFailed ? (
                              <img
                                src={template.thumbnail}
                                alt={template.title}
                                referrerPolicy="no-referrer"
                                onError={() =>
                                  setFailedImages((prev) => ({ ...prev, [template.id]: true }))
                                }
                                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-102"
                              />
                            ) : (
                              <div className="w-full h-full flex flex-col items-center justify-center p-4 text-center bg-slate-100 dark:bg-[#1E293B]">
                                <Layers className="w-8 h-8 text-[#0F52BA] dark:text-sky-400 mb-2" />
                                <span className="text-xs font-semibold text-slate-700 dark:text-slate-200 line-clamp-2">
                                  {template.title}
                                </span>
                              </div>
                            )}

                            {onToggleWishlist && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onToggleWishlist(template);
                                }}
                                aria-label={
                                  wishlisted ? 'Remove from Wishlist' : 'Save to Wishlist'
                                }
                                className={`absolute top-3 right-3 w-9 h-9 rounded-full flex items-center justify-center border transition-colors cursor-pointer ${
                                  wishlisted
                                    ? 'bg-rose-500 text-white border-rose-400'
                                    : 'bg-white/90 dark:bg-slate-900/85 text-slate-600 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:text-rose-500'
                                }`}
                              >
                                <Heart className={`w-4 h-4 ${wishlisted ? 'fill-current' : ''}`} />
                              </button>
                            )}
                          </div>

                          {/* Card Content */}
                          <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                            <div className="space-y-1.5">
                              {/* Clean unboxed metadata with typographic separators */}
                              <div className="flex items-center flex-wrap gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                                <span>{template.industry}</span>
                                <span aria-hidden="true">·</span>
                                <span className="inline-flex items-center gap-1 tabular-nums text-slate-700 dark:text-slate-300 font-medium">
                                  <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
                                  {template.rating.toFixed(2)}
                                </span>
                                <span aria-hidden="true">·</span>
                                <span>{template.vendor.name}</span>
                              </div>

                              <h3
                                onClick={() => onViewDetails?.(template)}
                                className="text-base font-semibold text-slate-900 dark:text-white leading-snug line-clamp-1 cursor-pointer hover:text-[#0F52BA] dark:hover:text-[#84CC16] transition-colors"
                              >
                                {template.title}
                              </h3>

                              <p className="text-xs text-[#0F52BA] dark:text-[#84CC16] font-medium line-clamp-1">
                                {getReasonLabel(reasonType, matchedLabel)}
                                {basedOnTitle ? ` (${basedOnTitle})` : ''}
                              </p>

                              {/* Clickable Live Presentation URL Field */}
                              <a
                                href={`?live=${template.slug}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="mt-1 inline-flex items-center justify-between gap-2 w-full px-2.5 py-1.5 rounded-lg bg-slate-50 dark:bg-slate-800/80 hover:bg-blue-50 dark:hover:bg-blue-950/60 border border-slate-200 dark:border-slate-700 text-[11px] text-[#0F52BA] dark:text-[#84CC16] transition-colors"
                                title={`Open live presentation page (live.msmebooks.store/${template.slug})`}
                              >
                                <span className="font-mono truncate">
                                  live.msmebooks.store/{template.slug}
                                </span>
                                <span className="inline-flex items-center gap-1 font-semibold shrink-0 text-[10px]">
                                  <span>{t.card.openLivePage}</span>
                                  <ExternalLink className="w-3 h-3" />
                                </span>
                              </a>
                            </div>

                            {/* Separated Price & Primary Actions */}
                            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                              <div className="flex items-center justify-between gap-3">
                                <div className="min-w-0">
                                  <div className="flex items-baseline gap-1.5 tabular-nums">
                                    <span className="text-[11px] font-semibold text-slate-500 dark:text-slate-400">
                                      {t.card.themeCostLabel}:
                                    </span>
                                    <span className="text-base font-bold text-slate-900 dark:text-white">
                                      {template.isFree
                                        ? t.card.freeLabel
                                        : formatCurrency(template.priceUSD, selectedCurrency)}
                                    </span>
                                    {!template.isFree && template.originalPriceUSD && (
                                      <span className="text-xs text-slate-400 line-through">
                                        {formatCurrency(template.originalPriceUSD, selectedCurrency)}
                                      </span>
                                    )}
                                  </div>
                                  {hasImplementationFee && (
                                    <div
                                      className="flex items-center gap-1 text-[11px] tabular-nums"
                                      title={template.implementationScope}
                                    >
                                      <Wrench className="w-3 h-3 text-amber-600 dark:text-amber-400 shrink-0" />
                                      <span className="text-slate-500 dark:text-slate-400">
                                        {t.card.implementationFeeLabel}:
                                      </span>
                                      <span className="font-bold text-amber-700 dark:text-amber-300">
                                        +
                                        {formatCurrency(
                                          template.implementationCostUSD!,
                                          selectedCurrency
                                        )}
                                      </span>
                                    </div>
                                  )}
                                </div>

                                <div className="flex items-center gap-2 shrink-0">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onLiveDemo
                                        ? onLiveDemo(template)
                                        : onViewDetails?.(template)
                                    }
                                    className="px-3 py-2 rounded-lg border border-slate-200 dark:border-slate-700 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                                  >
                                    {t.hero.recommendedPreviewBtn}
                                  </button>

                                  {template.isFree ? (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onInstallDirect
                                          ? onInstallDirect(template)
                                          : onViewDetails?.(template)
                                      }
                                      className="px-3.5 py-2 rounded-lg bg-[#84CC16] hover:bg-lime-400 text-[#0A3D91] text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                                      title={t.card.connectBackOffice}
                                    >
                                      <Link2 className="w-3.5 h-3.5" />
                                      <span>{t.hero.recommendedInstallFreeBtn}</span>
                                    </button>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        onQuickBuy
                                          ? onQuickBuy(template)
                                          : onViewDetails?.(template)
                                      }
                                      className="px-3.5 py-2 rounded-lg bg-[#0F52BA] hover:bg-[#0A3D91] text-white text-xs font-bold inline-flex items-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                                    >
                                      <ShoppingBag className="w-3.5 h-3.5 text-[#84CC16]" />
                                      <span>{t.hero.recommendedQuickBuyBtn}</span>
                                    </button>
                                  )}
                                </div>
                              </div>

                              {template.isFree && hasImplementationFee && onQuickBuy && (
                                <button
                                  type="button"
                                  onClick={() => onQuickBuy(template, true)}
                                  className="w-full py-1.5 px-2.5 rounded-lg bg-amber-50 dark:bg-amber-950/40 hover:bg-amber-100 dark:hover:bg-amber-900/50 border border-amber-200 dark:border-amber-800/70 text-[11px] font-bold text-amber-900 dark:text-amber-200 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                                  title={template.implementationScope}
                                >
                                  <Wrench className="w-3 h-3 text-amber-600 dark:text-amber-400" />
                                  <span>
                                    {t.card.includeSetupBtn} (+
                                    {formatCurrency(
                                      template.implementationCostUSD!,
                                      selectedCurrency
                                    )}
                                    )
                                  </span>
                                </button>
                              )}
                            </div>
                          </div>
                        </article>
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>

            {/* Bottom slider controls: prev arrow, pagination dots, next arrow */}
            {totalRecSlides > 1 && (
              <div className="mt-8 flex items-center justify-center gap-4">
                <button
                  type="button"
                  onClick={handlePrevRecSlide}
                  aria-label="Previous recommended templates"
                  className="w-10 h-10 rounded-full bg-white dark:bg-[#0F172A] border border-slate-200 dark:border-slate-700 text-[#0F52BA] dark:text-[#84CC16] hover:bg-[#0F52BA] hover:text-white dark:hover:bg-[#84CC16] dark:hover:text-slate-950 shadow-sm flex items-center justify-center transition-all cursor-pointer shrink-0"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <div className="flex items-center justify-center gap-2">
                  {recommendedSlides.map((_, idx) => {
                    const isActive = idx === safeRecSlideIndex;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setRecSlideIndex(idx)}
                        aria-label={`Show recommendations slide ${idx + 1}`}
                        aria-current={isActive ? 'true' : undefined}
                        className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                          isActive
                            ? 'w-8 bg-[#0F52BA] dark:bg-[#84CC16]'
                            : 'w-2.5 bg-slate-300 dark:bg-slate-700 hover:bg-slate-400 dark:hover:bg-slate-600'
                        }`}
                      />
                    );
                  })}
                </div>
                <button
                  type="button"
                  onClick={handleNextRecSlide}
                  aria-label="Next recommended templates"
                  className="w-10 h-10 rounded-full bg-[#0F52BA] dark:bg-[#84CC16] text-white dark:text-slate-950 hover:bg-[#0B3F8F] dark:hover:bg-[#9AE61C] shadow-md flex items-center justify-center transition-all cursor-pointer shrink-0"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>
              </div>
            )}
          </div>
        )}

        {/* Vendor Spotlight: Dynamically displays Top-Rated Vendor & Featured Templates */}
        {activeSpotlight && (
          <div className="mt-12 pt-10 border-t border-slate-200/80 dark:border-slate-800">
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
              <div>
                <div className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-wider text-[#0F52BA] dark:text-[#84CC16]">
                  <Award className="w-3.5 h-3.5" />
                  <span>{t.hero.spotlightEyebrow}</span>
                </div>
                <h2 className="text-xl sm:text-2xl font-bold text-slate-900 dark:text-white tracking-tight mt-0.5">
                  {t.hero.spotlightTitle}
                </h2>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-400 mt-1">
                  {t.hero.spotlightSubtitle}
                </p>
              </div>

              <div className="flex items-center gap-2 self-start sm:self-auto shrink-0">
                {topVendors.length > 1 && (
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs font-medium tabular-nums text-slate-500 dark:text-slate-400 mr-1">
                      Top {(spotlightVendorIndex % topVendors.length) + 1} / {topVendors.length}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        updateSpotlightVendorIndex(
                          (spotlightVendorIndex - 1 + topVendors.length) % topVendors.length
                        )
                      }
                      aria-label="Previous top-rated vendor"
                      className="w-8 h-8 rounded-full bg-white dark:bg-[#0F172A] hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        updateSpotlightVendorIndex((spotlightVendorIndex + 1) % topVendors.length)
                      }
                      aria-label="Next top-rated vendor"
                      className="w-8 h-8 rounded-full bg-white dark:bg-[#0F172A] hover:bg-slate-50 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                )}

                <button
                  type="button"
                  onClick={() => setIsVendorProfileOpen(true)}
                  className="text-xs font-bold text-[#0F52BA] dark:text-[#84CC16] hover:underline inline-flex items-center gap-1.5 cursor-pointer ml-2"
                >
                  <span>{t.hero.spotlightViewProfileLink}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
              {/* Spotlight Vendor Profile Card (4 cols) */}
              <div className="lg:col-span-4 rounded-2xl bg-[#0A3D91] dark:bg-slate-900 border border-blue-900/60 dark:border-slate-800 text-white p-5 flex flex-col justify-between gap-5 shadow-lg">
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="relative shrink-0">
                        <img
                          src={activeSpotlight.vendor.avatar}
                          alt={activeSpotlight.vendor.name}
                          className="w-14 h-14 rounded-2xl object-cover border-2 border-white/25"
                        />
                        {activeSpotlight.vendor.verified && (
                          <span className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-[#84CC16] text-[#0A3D91] flex items-center justify-center ring-2 ring-[#0A3D91] dark:ring-slate-900">
                            <ShieldCheck className="w-3 h-3" />
                          </span>
                        )}
                      </div>

                      <div className="min-w-0">
                        <span className="text-[10px] font-black uppercase tracking-wider text-[#84CC16] block">
                          #{(spotlightVendorIndex % topVendors.length) + 1} Top-Rated Vendor
                        </span>
                        <h3 className="text-base font-black text-white truncate">
                          {activeSpotlight.vendor.name}
                        </h3>
                        <span className="text-xs text-blue-100 dark:text-slate-300 font-medium truncate block">
                          {activeSpotlight.vendor.badge}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Vendor KPI Grid */}
                  <div className="grid grid-cols-3 gap-2">
                    <div className="p-2.5 rounded-xl bg-white/10 dark:bg-slate-800/80 border border-white/15 dark:border-slate-700 text-center">
                      <div className="flex items-center justify-center gap-1 text-sm font-black text-white tabular-nums">
                        <Star className="w-3.5 h-3.5 text-[#84CC16] fill-[#84CC16]" />
                        <span>{activeSpotlight.avgScore.toFixed(2)}</span>
                      </div>
                      <span className="text-[10px] text-blue-100/90 dark:text-slate-400 block mt-0.5">
                        Avg Rating
                      </span>
                    </div>

                    <div className="p-2.5 rounded-xl bg-white/10 dark:bg-slate-800/80 border border-white/15 dark:border-slate-700 text-center">
                      <div className="text-sm font-black text-white tabular-nums">
                        {activeSpotlight.vendor.salesCount >= 1000
                          ? `${(activeSpotlight.vendor.salesCount / 1000).toFixed(1)}k`
                          : activeSpotlight.vendor.salesCount}
                      </div>
                      <span className="text-[10px] text-blue-100/90 dark:text-slate-400 block mt-0.5">
                        Templates Sold
                      </span>
                    </div>

                    <div className="p-2.5 rounded-xl bg-white/10 dark:bg-slate-800/80 border border-white/15 dark:border-slate-700 text-center">
                      <div className="flex items-center justify-center gap-1 text-xs font-black text-[#84CC16] tabular-nums">
                        <Clock className="w-3 h-3 shrink-0" />
                        <span>{activeSpotlight.responseTime}</span>
                      </div>
                      <span className="text-[10px] text-blue-100/90 dark:text-slate-400 block mt-0.5">
                        Avg Response
                      </span>
                    </div>
                  </div>

                  <p className="text-xs text-blue-100/90 dark:text-slate-300 leading-relaxed">
                    Verified partner with{' '}
                    <strong className="text-white">
                      {activeSpotlight.totalReviews.toLocaleString()}
                    </strong>{' '}
                    customer reviews and{' '}
                    <strong className="text-white">
                      {activeSpotlight.totalDownloads.toLocaleString()}
                    </strong>{' '}
                    active workspace deployments across {activeSpotlight.templates.length}{' '}
                    marketplace{' '}
                    {activeSpotlight.templates.length === 1 ? 'template' : 'templates'}.
                  </p>
                </div>

                <div className="space-y-2 pt-2 border-t border-white/15 dark:border-slate-800">
                  <button
                    type="button"
                    onClick={() => setIsVendorProfileOpen(true)}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#84CC16] hover:bg-lime-400 text-[#0A3D91] text-xs font-black flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <span>{t.hero.spotlightViewProfileLink}</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>

                  {onFilterByVendor && (
                    <button
                      type="button"
                      onClick={() => onFilterByVendor(activeSpotlight.vendor.name)}
                      className="w-full py-2 px-4 rounded-xl bg-white/10 hover:bg-white/20 text-white text-xs font-bold border border-white/20 flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <Layers className="w-3.5 h-3.5 text-[#84CC16]" />
                      <span>Browse All {activeSpotlight.templates.length} Templates</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Featured Templates by Spotlight Vendor (8 cols) */}
              <div className="lg:col-span-8 flex flex-col justify-between gap-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-300">
                    {t.hero.spotlightFeaturedTemplates} ({activeSpotlight.vendor.name})
                  </span>
                  <span className="text-xs text-slate-500 dark:text-slate-400">
                    Showing top {activeSpotlight.featuredTemplates.length} of{' '}
                    {activeSpotlight.templates.length}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 flex-1">
                  {activeSpotlight.featuredTemplates.map((tpl) => {
                    const hasImplementationFee =
                      typeof tpl.implementationCostUSD === 'number' &&
                      tpl.implementationCostUSD > 0;
                    const wishlisted = isWishlisted(tpl.id);
                    const imgFailed = Boolean(failedImages[tpl.id]);

                    return (
                      <article
                        key={tpl.id}
                        className="group bg-white dark:bg-[#0F172A] rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-blue-400 dark:hover:border-blue-500/70 overflow-hidden flex flex-col justify-between transition-all duration-200 hover:-translate-y-0.5 shadow-2xs"
                      >
                        <div>
                          <div
                            onClick={() => onViewDetails?.(tpl)}
                            className="relative aspect-[16/10] bg-slate-100 dark:bg-slate-800 overflow-hidden cursor-pointer"
                          >
                            {!imgFailed ? (
                              <img
                                src={tpl.thumbnail}
                                alt={tpl.title}
                                referrerPolicy="no-referrer"
                                onError={() =>
                                  setFailedImages((prev) => ({ ...prev, [tpl.id]: true }))
                                }
                                className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                              />
                            ) : (
                              <div className="w-full h-full flex flex-col items-center justify-center p-3 text-center">
                                <Layers className="w-6 h-6 text-[#0F52BA] mb-1" />
                                <span className="text-[11px] font-semibold text-slate-700 dark:text-slate-200 line-clamp-2">
                                  {tpl.title}
                                </span>
                              </div>
                            )}

                            {isMsmeBooksStaffPick(tpl) && (
                              <span
                                className="absolute top-2.5 left-2.5 px-2 py-0.5 rounded-full text-[10px] font-black tracking-tight bg-indigo-600/95 text-white border border-indigo-300/60 shadow-sm inline-flex items-center gap-1"
                                title={`MsmeBooks Staff Pick · Internal Quality Score: ${getTemplateInternalScore(tpl)}/100`}
                              >
                                <Sparkles className="w-3 h-3 text-[#84CC16] shrink-0" />
                                <span>MsmeBooks Staff Pick</span>
                              </span>
                            )}

                            {onToggleWishlist && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onToggleWishlist(tpl);
                                }}
                                aria-label={
                                  wishlisted ? 'Remove from Wishlist' : 'Save to Wishlist'
                                }
                                className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center border transition-colors cursor-pointer ${
                                  wishlisted
                                    ? 'bg-rose-500 text-white border-rose-400'
                                    : 'bg-white/90 dark:bg-slate-900/85 text-slate-600 dark:text-slate-200 border-slate-200 dark:border-slate-700 hover:text-rose-500'
                                }`}
                              >
                                <Heart className={`w-3.5 h-3.5 ${wishlisted ? 'fill-current' : ''}`} />
                              </button>
                            )}
                          </div>

                          <div className="p-4 space-y-1.5">
                            <div className="flex items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                              <span className="font-semibold text-[#0F52BA] dark:text-sky-400 truncate">
                                {tpl.industry}
                              </span>
                              <span className="inline-flex items-center gap-0.5 font-bold text-slate-800 dark:text-slate-200 shrink-0 tabular-nums">
                                <Star className="w-3 h-3 text-amber-500 fill-amber-500" />
                                {tpl.rating.toFixed(2)}
                              </span>
                            </div>

                            <h4
                              onClick={() => onViewDetails?.(tpl)}
                              className="text-sm font-bold text-slate-900 dark:text-white line-clamp-1 cursor-pointer hover:text-[#0F52BA] dark:hover:text-[#84CC16] transition-colors"
                              title={tpl.title}
                            >
                              {tpl.title}
                            </h4>

                            <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-2 leading-snug">
                              {tpl.tagline}
                            </p>

                            <a
                              href={`?live=${tpl.slug}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="mt-1 inline-flex items-center justify-between gap-1.5 w-full px-2 py-1 rounded-lg bg-slate-50 dark:bg-slate-800/80 hover:bg-blue-50 dark:hover:bg-blue-950/60 border border-slate-200 dark:border-slate-700 text-[10px] text-[#0F52BA] dark:text-[#84CC16] transition-colors"
                              title={`Open live presentation page (live.msmebooks.store/${tpl.slug})`}
                            >
                              <span className="font-mono truncate">
                                live.msmebooks.store/{tpl.slug}
                              </span>
                              <ExternalLink className="w-3 h-3 shrink-0" />
                            </a>
                          </div>
                        </div>

                        <div className="px-4 pb-4 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                          <div className="min-w-0">
                            <div className="text-sm font-black text-slate-900 dark:text-white tabular-nums">
                              {tpl.isFree ? (
                                <span className="text-lime-700 dark:text-[#84CC16]">
                                  {t.card.freeLabel}
                                </span>
                              ) : (
                                formatCurrency(tpl.priceUSD, selectedCurrency)
                              )}
                            </div>
                            {hasImplementationFee && (
                              <span className="text-[10px] font-bold text-amber-700 dark:text-amber-300 block truncate">
                                +Setup {formatCurrency(tpl.implementationCostUSD!, selectedCurrency)}
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            <button
                              type="button"
                              onClick={() =>
                                onLiveDemo ? onLiveDemo(tpl) : onViewDetails?.(tpl)
                              }
                              className="px-2.5 py-1.5 rounded-lg border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                            >
                              {t.hero.recommendedPreviewBtn}
                            </button>

                            {tpl.isFree ? (
                              <button
                                type="button"
                                onClick={() =>
                                  onInstallDirect ? onInstallDirect(tpl) : onViewDetails?.(tpl)
                                }
                                className="px-2.5 py-1.5 rounded-lg bg-[#84CC16] hover:bg-lime-400 text-[#0A3D91] text-[11px] font-black transition-colors cursor-pointer"
                              >
                                {t.hero.recommendedInstallFreeBtn}
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={() =>
                                  onQuickBuy ? onQuickBuy(tpl) : onViewDetails?.(tpl)
                                }
                                className="px-2.5 py-1.5 rounded-lg bg-[#0F52BA] hover:bg-[#0A3D91] text-white text-[11px] font-bold transition-colors cursor-pointer"
                              >
                                {t.hero.recommendedQuickBuyBtn}
                              </button>
                            )}
                          </div>
                        </div>
                      </article>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        )}

      </div>

      {isVendorProfileOpen && activeSpotlight && (
        <VendorProfileModal
          vendor={activeSpotlight.vendor}
          vendorTemplates={activeSpotlight.templates}
          selectedCurrency={selectedCurrency}
          onClose={() => setIsVendorProfileOpen(false)}
          onViewTemplateDetails={onViewDetails}
          onLiveDemo={onLiveDemo}
          onQuickBuy={onQuickBuy}
          onInstallDirect={onInstallDirect}
          onFilterByVendor={onFilterByVendor}
        />
      )}
    </section>
  );
};

