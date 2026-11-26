import React, { useState } from 'react';
import { 
  Monitor, 
  Tablet, 
  Smartphone, 
  ExternalLink, 
  Download, 
  Check, 
  Sparkles, 
  ShoppingBag, 
  Star, 
  Calendar, 
  MapPin, 
  Layers,
  SlidersHorizontal,
  ChevronRight
} from 'lucide-react';
import { CurrencyCode, TemplateItem } from '../types/marketplace';
import { formatCurrency } from '../utils/currency';

interface ShowcaseProps {
  onOpenLiveDemo: (templateId: string) => void;
  onInstallTemplate: (templateId: string) => void;
  selectedCurrency: CurrencyCode;
}

interface DemoStorefront {
  id: string;
  name: string;
  industry: string;
  templateId: string;
  badge: string;
  brandColor: string;
  accentColor: string;
  heroTitle: string;
  heroSubtitle: string;
  ctaText: string;
  items: Array<{
    name: string;
    category: string;
    priceUSD: number;
    image: string;
    badge?: string;
    stockInfo: string;
  }>;
}

const DEMO_STOREFRONTS: DemoStorefront[] = [
  {
    id: 'grocery',
    name: 'AuraFresh Supermarket Lagos',
    industry: 'Grocery & Retail',
    templateId: 'tpl-auramart',
    badge: 'Live POS & Barcode Sync',
    brandColor: '#0F52BA',
    accentColor: '#84CC16',
    heroTitle: 'Farm-Fresh Produce & Daily Essentials',
    heroSubtitle: 'Instant local delivery within 45 minutes across Lagos and mainland hubs.',
    ctaText: 'Shop Groceries Now',
    items: [
      {
        name: 'Organic Hass Avocados (Box of 8)',
        category: 'Fresh Produce',
        priceUSD: 4.5,
        image: 'https://images.unsplash.com/photo-1523049673857-eb18f1d7b578?w=500&auto=format&fit=crop&q=80',
        badge: 'Farm Direct',
        stockInfo: '34 cartons in stock',
      },
      {
        name: 'Golden Blossom Raw Honey 500g',
        category: 'Pantry Staples',
        priceUSD: 7.2,
        image: 'https://images.unsplash.com/photo-1587049352846-4a222e784d38?w=500&auto=format&fit=crop&q=80',
        badge: 'Best Seller',
        stockInfo: '82 jars in stock',
      },
      {
        name: 'Artisan Stoneground Wholewheat Bread',
        category: 'Bakery',
        priceUSD: 2.8,
        image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500&auto=format&fit=crop&q=80',
        badge: 'Baked Today',
        stockInfo: '15 loaves remaining',
      },
      {
        name: 'Cold Pressed Virgin Olive Oil 1L',
        category: 'Oils & Grains',
        priceUSD: 11.5,
        image: 'https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?w=500&auto=format&fit=crop&q=80',
        stockInfo: '48 bottles in stock',
      },
    ],
  },
  {
    id: 'fashion',
    name: 'VogueLuxe Prêt-à-Porter',
    industry: 'Fashion & Apparel',
    templateId: 'tpl-vogueluxe',
    badge: 'Variant Swatches & Lookbook',
    brandColor: '#0A3D91',
    accentColor: '#84CC16',
    heroTitle: 'Autumn Minimalist Capsule 2026',
    heroSubtitle: 'Handwoven organic cotton & tailored linen jackets crafted for contemporary elegance.',
    ctaText: 'Explore Lookbook',
    items: [
      {
        name: 'Structured Ivory Double-Breasted Blazer',
        category: 'Outerwear',
        priceUSD: 145,
        image: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?w=500&auto=format&fit=crop&q=80',
        badge: 'New Capsule',
        stockInfo: 'Sizes: S, M, L, XL',
      },
      {
        name: 'Pleated Charcoal Wide-Leg Trousers',
        category: 'Tailoring',
        priceUSD: 95,
        image: 'https://images.unsplash.com/photo-1509631179647-0177331693ae?w=500&auto=format&fit=crop&q=80',
        stockInfo: '8 pairs left in Lagos store',
      },
      {
        name: 'Handcrafted Pebble Leather Tote',
        category: 'Accessories',
        priceUSD: 180,
        image: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?w=500&auto=format&fit=crop&q=80',
        badge: 'Limited Run',
        stockInfo: 'Only 3 left in stock',
      },
      {
        name: 'Silk Georgette Draped Blouse',
        category: 'Tops',
        priceUSD: 85,
        image: 'https://images.unsplash.com/photo-1551803091-e20673f15770?w=500&auto=format&fit=crop&q=80',
        stockInfo: 'In Stock (4 Colors)',
      },
    ],
  },
  {
    id: 'hotel',
    name: 'Grand Meridian Luxury Resort & Spa',
    industry: 'Hotel & Hospitality',
    templateId: 'tpl-grandmeridian',
    badge: 'Live Room PMS & Calendar',
    brandColor: '#0F52BA',
    accentColor: '#84CC16',
    heroTitle: 'Unrivalled Sanctuary by the Ocean Coast',
    heroSubtitle: 'Private infinity plunge pools, ocean suites, and bespoke concierge experiences.',
    ctaText: 'Check Room Availability',
    items: [
      {
        name: 'Oceanfront Presidential Villa (2-Bed)',
        category: 'Luxury Suite',
        priceUSD: 380,
        image: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=500&auto=format&fit=crop&q=80',
        badge: 'Private Pool',
        stockInfo: 'Available this weekend',
      },
      {
        name: 'Deluxe Penthouse Panorama Suite',
        category: 'Executive Wing',
        priceUSD: 240,
        image: 'https://images.unsplash.com/photo-1590490360182-c33d57733427?w=500&auto=format&fit=crop&q=80',
        badge: 'Sea View',
        stockInfo: '2 suites remaining',
      },
      {
        name: 'Private Safari Veranda Chalet',
        category: 'Nature Retreat',
        priceUSD: 195,
        image: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=500&auto=format&fit=crop&q=80',
        stockInfo: 'Breakfast included',
      },
      {
        name: 'Couples Holistic Spa Sanctuary Pass',
        category: 'Wellness Add-on',
        priceUSD: 90,
        image: 'https://images.unsplash.com/photo-1540555700478-4be289fbecef?w=500&auto=format&fit=crop&q=80',
        stockInfo: 'Daily access pass',
      },
    ],
  },
  {
    id: 'restaurant',
    name: 'SavoryBistro & Rooftop Lounge',
    industry: 'Restaurant & Dining',
    templateId: 'tpl-savorybistro',
    badge: 'QR Table Order & Kitchen KDS',
    brandColor: '#0A3D91',
    accentColor: '#84CC16',
    heroTitle: 'Artisanal Woodfired Dining & Crafted Cocktails',
    heroSubtitle: 'Order directly to your table or arrange swift doorstep delivery with live ETA.',
    ctaText: 'View Food & Drinks Menu',
    items: [
      {
        name: 'Smoked Suya Pepper Ribeye Steak (350g)',
        category: 'Chef Specials',
        priceUSD: 24.0,
        image: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=500&auto=format&fit=crop&q=80',
        badge: 'House Signature',
        stockInfo: 'Prepared fresh to order',
      },
      {
        name: 'Wood-Fired Truffle & Wild Mushroom Pizza',
        category: 'Artisan Pizzas',
        priceUSD: 16.5,
        image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500&auto=format&fit=crop&q=80',
        badge: 'Vegetarian',
        stockInfo: 'Ready in 18 mins',
      },
      {
        name: 'Hibiscus & Botanical Spiced Mojito',
        category: 'Craft Drinks',
        priceUSD: 6.5,
        image: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=500&auto=format&fit=crop&q=80',
        stockInfo: 'Chilled cocktail',
      },
      {
        name: 'Warm Belgian Chocolate Lava Soufflé',
        category: 'Desserts',
        priceUSD: 8.0,
        image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=500&auto=format&fit=crop&q=80',
        stockInfo: 'With vanilla bean gelato',
      },
    ],
  },
  {
    id: 'electronics',
    name: 'VoltTech Premium Gadgets',
    industry: 'Electronics & Devices',
    templateId: 'tpl-volttech',
    badge: 'IMEI & Serial Warranty Tracking',
    brandColor: '#0F52BA',
    accentColor: '#84CC16',
    heroTitle: 'Engineered for Performance & Durability',
    heroSubtitle: 'Official brand warranties, genuine parts, and flexible BNPL installments.',
    ctaText: 'Browse Devices',
    items: [
      {
        name: 'UltraBook Pro 15.6" M3 32GB/1TB SSD',
        category: 'Laptops',
        priceUSD: 1290,
        image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=500&auto=format&fit=crop&q=80',
        badge: '2-Year Warranty',
        stockInfo: '4 units in Lagos warehouse',
      },
      {
        name: 'Titanium ANC Wireless Headphones',
        category: 'Audio',
        priceUSD: 160,
        image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=500&auto=format&fit=crop&q=80',
        badge: 'Top Rated',
        stockInfo: '28 units in stock',
      },
      {
        name: 'Smart 4K Laser Cinema Projector',
        category: 'Home Tech',
        priceUSD: 680,
        image: 'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=500&auto=format&fit=crop&q=80',
        stockInfo: 'Serial tracked on invoice',
      },
      {
        name: 'Fast Solar Generator Backup 1200Wh',
        category: 'Power Systems',
        priceUSD: 520,
        image: 'https://images.unsplash.com/photo-1550009158-9ebf69173e03?w=500&auto=format&fit=crop&q=80',
        badge: 'Zero Outage',
        stockInfo: 'Available for dispatch',
      },
    ],
  },
];

export const InteractiveShowcase: React.FC<ShowcaseProps> = ({
  onOpenLiveDemo,
  onInstallTemplate,
  selectedCurrency,
}) => {
  const [selectedIndustry, setSelectedIndustry] = useState<string>('grocery');
  const [deviceMode, setDeviceMode] = useState<'desktop' | 'tablet' | 'mobile'>('desktop');
  const [demoCartCount, setDemoCartCount] = useState<number>(0);
  const [justAddedItem, setJustAddedItem] = useState<string | null>(null);

  const currentStore = DEMO_STOREFRONTS.find((s) => s.id === selectedIndustry) || DEMO_STOREFRONTS[0];

  const handleSimulatedAddToCart = (itemName: string) => {
    setDemoCartCount((prev) => prev + 1);
    setJustAddedItem(itemName);
    setTimeout(() => {
      setJustAddedItem(null);
    }, 2000);
  };

  return (
    <section className="py-16 bg-gradient-to-b from-white to-slate-100 dark:from-[#0B1120] dark:to-slate-950 border-y border-slate-200 dark:border-slate-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto mb-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-950/80 text-[#0F52BA] dark:text-sky-300 border border-transparent dark:border-blue-800/60 text-xs font-bold uppercase tracking-wider mb-3">
            <Sparkles className="w-3.5 h-3.5 text-[#84CC16]" />
            Stocky-Inspired Interactive Showcase
          </div>
          <h2 className="text-2xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            One Platform. <span className="text-[#0F52BA] dark:text-[#84CC16]">Any Business Model.</span>
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-600 dark:text-slate-300">
            See how the exact same MsmeBooks accounting, inventory, and POS engine seamlessly powers supermarkets, fashion labels, luxury resorts, and high-tech stores. Switch industries below to test live!
          </p>
        </div>

        {/* Industry Switcher Buttons Bar */}
        <div className="flex flex-wrap items-center justify-center gap-2 mb-8">
          {DEMO_STOREFRONTS.map((store) => {
            const isSelected = store.id === selectedIndustry;
            return (
              <button
                key={store.id}
                onClick={() => {
                  setSelectedIndustry(store.id);
                  setDemoCartCount(0);
                }}
                className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition-all flex items-center gap-2 shadow-xs cursor-pointer ${
                  isSelected
                    ? 'bg-[#0F52BA] text-white ring-2 ring-blue-600 dark:ring-[#84CC16] ring-offset-2 dark:ring-offset-slate-950'
                    : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700'
                }`}
              >
                <span>{store.industry}</span>
                {isSelected && (
                  <span className="w-2 h-2 rounded-full bg-[#84CC16] animate-ping" />
                )}
              </button>
            );
          })}
        </div>

        {/* Device Mode Switcher & Store Meta Bar */}
        <div className="bg-white dark:bg-slate-900 rounded-t-2xl border border-b-0 border-slate-200 dark:border-slate-800 px-4 py-3 flex flex-wrap items-center justify-between gap-4 shadow-xs">
          
          {/* Active Store Details */}
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-[#0F52BA]/10 dark:bg-[#0F52BA]/30 flex items-center justify-center text-[#0F52BA] dark:text-sky-400">
              <Layers className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-slate-900 dark:text-white text-sm">{currentStore.name}</span>
                <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-lime-100 dark:bg-lime-950 text-lime-800 dark:text-[#84CC16] border border-lime-300 dark:border-lime-700/60">
                  {currentStore.badge}
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">Live previewing connected MsmeBooks POS catalog</p>
            </div>
          </div>

          {/* Device Preview Controls */}
          <div className="flex items-center gap-2 bg-slate-100 dark:bg-slate-800 p-1 rounded-xl border border-slate-200 dark:border-slate-700">
            <button
              onClick={() => setDeviceMode('desktop')}
              className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                deviceMode === 'desktop' 
                  ? 'bg-white dark:bg-slate-900 text-[#0F52BA] dark:text-[#84CC16] shadow-xs' 
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
              title="Desktop View (1200px)"
            >
              <Monitor className="w-4 h-4" />
              <span className="hidden sm:inline">Desktop</span>
            </button>

            <button
              onClick={() => setDeviceMode('tablet')}
              className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                deviceMode === 'tablet' 
                  ? 'bg-white dark:bg-slate-900 text-[#0F52BA] dark:text-[#84CC16] shadow-xs' 
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
              title="Tablet View (768px)"
            >
              <Tablet className="w-4 h-4" />
              <span className="hidden sm:inline">Tablet</span>
            </button>

            <button
              onClick={() => setDeviceMode('mobile')}
              className={`p-1.5 rounded-lg text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer ${
                deviceMode === 'mobile' 
                  ? 'bg-white dark:bg-slate-900 text-[#0F52BA] dark:text-[#84CC16] shadow-xs' 
                  : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
              }`}
              title="Mobile View (375px)"
            >
              <Smartphone className="w-4 h-4" />
              <span className="hidden sm:inline">Mobile</span>
            </button>
          </div>

          {/* Action CTAs */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => onOpenLiveDemo(currentStore.templateId)}
              className="px-3 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-lg border border-slate-200 dark:border-slate-700 flex items-center gap-1.5 transition-colors cursor-pointer"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Full Live Demo</span>
            </button>
            <button
              onClick={() => onInstallTemplate(currentStore.templateId)}
              className="px-3.5 py-1.5 bg-[#0F52BA] hover:bg-[#0A3D91] text-white text-xs font-bold rounded-lg shadow-sm flex items-center gap-1.5 transition-all cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-[#84CC16]" />
              <span>1-Click Install</span>
            </button>
          </div>
        </div>

        {/* Interactive Device Screen Frame */}
        <div className="bg-slate-900 dark:bg-slate-950 p-2 sm:p-4 rounded-b-2xl shadow-2xl border border-slate-300/40 dark:border-slate-800 flex justify-center transition-all overflow-hidden">
          <div
            className={`transition-all duration-300 bg-white rounded-xl overflow-hidden shadow-lg border border-slate-200 ${
              deviceMode === 'desktop'
                ? 'w-full max-w-6xl'
                : deviceMode === 'tablet'
                ? 'w-full max-w-2xl'
                : 'w-full max-w-sm'
            }`}
          >
            {/* Simulated Browser Address Bar */}
            <div className="bg-slate-100 border-b border-slate-200 px-3 py-2 flex items-center gap-2 text-xs text-slate-500">
              <div className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full bg-red-400" />
                <div className="w-2.5 h-2.5 rounded-full bg-amber-400" />
                <div className="w-2.5 h-2.5 rounded-full bg-emerald-400" />
              </div>
              <div className="flex-1 max-w-xs mx-auto bg-white border border-slate-200 rounded px-2 py-0.5 text-center text-[11px] font-mono text-slate-600 truncate">
                https://{currentStore.id}.msmebooks.store/
              </div>
              <span className="text-[10px] text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded font-semibold">
                SSL Secured
              </span>
            </div>

            {/* Simulated Live Storefront Header */}
            <div className="px-4 py-3 bg-white border-b border-slate-100 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-md bg-[#0F52BA] text-white flex items-center justify-center font-bold text-xs">
                  {currentStore.name.charAt(0)}
                </div>
                <span className="font-extrabold text-slate-900 text-sm tracking-tight truncate max-w-[150px] sm:max-w-none">
                  {currentStore.name}
                </span>
              </div>

              <div className="flex items-center gap-3">
                <span className="hidden sm:inline text-xs text-slate-500 font-medium">
                  Currency: <strong className="text-slate-800">{selectedCurrency}</strong>
                </span>
                
                {/* Simulated Store Cart */}
                <div className="relative flex items-center gap-1.5 px-2.5 py-1 bg-slate-50 hover:bg-slate-100 rounded-lg border border-slate-200 text-xs font-bold text-slate-800">
                  <ShoppingBag className="w-3.5 h-3.5 text-[#0F52BA]" />
                  <span>Cart ({demoCartCount})</span>
                  {demoCartCount > 0 && (
                    <span className="w-2 h-2 rounded-full bg-[#84CC16]" />
                  )}
                </div>
              </div>
            </div>

            {/* Simulated Notification Toast when adding item */}
            {justAddedItem && (
              <div className="bg-emerald-600 text-white text-xs px-4 py-2 flex items-center justify-between animate-fade-in">
                <span className="flex items-center gap-2">
                  <Check className="w-4 h-4 text-[#84CC16]" />
                  <span>Added <strong>{justAddedItem}</strong> to test cart!</span>
                </span>
                <span className="text-[11px] font-mono opacity-80">Synced with MsmeBooks POS Ledger</span>
              </div>
            )}

            {/* Simulated Hero Banner */}
            <div className="p-6 sm:p-8 bg-gradient-to-r from-[#0A3D91] via-[#0F52BA] to-blue-900 text-white relative overflow-hidden">
              <div className="relative z-10 max-w-xl">
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#84CC16] text-[#0A3D91] font-extrabold text-[11px] uppercase tracking-wider mb-2">
                  MsmeBooks Powered Storefront
                </span>
                <h3 className="text-lg sm:text-2xl font-extrabold text-white leading-tight">
                  {currentStore.heroTitle}
                </h3>
                <p className="mt-2 text-xs sm:text-sm text-blue-100 line-clamp-2">
                  {currentStore.heroSubtitle}
                </p>
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <button 
                    onClick={() => handleSimulatedAddToCart(currentStore.items[0]?.name || 'Featured Item')}
                    className="px-4 py-2 bg-[#84CC16] hover:bg-lime-400 text-[#0A3D91] font-bold text-xs rounded-lg shadow-sm transition-colors cursor-pointer"
                  >
                    {currentStore.ctaText}
                  </button>
                  <span className="text-[11px] text-blue-200">
                    ⚡ Real-time inventory sync active
                  </span>
                </div>
              </div>
            </div>

            {/* Simulated Interactive Product Catalog Grid */}
            <div className="p-4 sm:p-6 bg-slate-50">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h4 className="text-sm font-bold text-slate-900">Featured Catalog & Live Inventory</h4>
                  <p className="text-xs text-slate-500">Click any card to simulate customer add-to-cart in {selectedCurrency}</p>
                </div>
                <span className="text-xs font-semibold text-[#0F52BA] flex items-center gap-1">
                  MsmeBooks POS Connected <Check className="w-3.5 h-3.5 text-emerald-600" />
                </span>
              </div>

              <div className={`grid gap-4 ${
                deviceMode === 'mobile' 
                  ? 'grid-cols-1' 
                  : deviceMode === 'tablet' 
                  ? 'grid-cols-2' 
                  : 'grid-cols-2 sm:grid-cols-4'
              }`}>
                {currentStore.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-xs hover:shadow-md transition-all flex flex-col group"
                  >
                    <div className="relative h-36 bg-slate-100 overflow-hidden">
                      <img
                        src={item.image}
                        alt={item.name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                      {item.badge && (
                        <span className="absolute top-2 left-2 px-2 py-0.5 rounded text-[10px] font-bold bg-[#0F52BA] text-white">
                          {item.badge}
                        </span>
                      )}
                    </div>

                    <div className="p-3 flex-1 flex flex-col justify-between">
                      <div>
                        <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wide">
                          {item.category}
                        </span>
                        <h5 className="text-xs font-bold text-slate-800 line-clamp-1 group-hover:text-[#0F52BA] transition-colors">
                          {item.name}
                        </h5>
                        <p className="text-[11px] text-emerald-700 font-medium mt-0.5">
                          ✓ {item.stockInfo}
                        </p>
                      </div>

                      <div className="mt-3 pt-2 border-t border-slate-100 flex items-center justify-between">
                        <div>
                          <span className="text-xs font-black text-slate-900">
                            {formatCurrency(item.priceUSD, selectedCurrency)}
                          </span>
                        </div>
                        <button
                          onClick={() => handleSimulatedAddToCart(item.name)}
                          className="px-2.5 py-1 bg-[#0F52BA] hover:bg-[#0A3D91] text-white text-[11px] font-bold rounded transition-colors flex items-center gap-1"
                        >
                          <ShoppingBag className="w-3 h-3 text-[#84CC16]" />
                          <span>Add</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Frame Footer Bar */}
            <div className="bg-slate-100 border-t border-slate-200 px-4 py-2 flex items-center justify-between text-[11px] text-slate-500">
              <span>Template: <strong className="text-slate-700">{currentStore.templateId}</strong></span>
              <button 
                onClick={() => onOpenLiveDemo(currentStore.templateId)}
                className="text-[#0F52BA] font-bold hover:underline flex items-center gap-1"
              >
                Open Full Interactive Sandbox <ChevronRight className="w-3 h-3" />
              </button>
            </div>
          </div>
        </div>

      </div>
    </section>
  );
};
