import React from 'react';
import { 
  ShoppingBag, 
  Building2, 
  UtensilsCrossed, 
  Hotel, 
  CalendarCheck, 
  ShoppingCart, 
  Sparkles, 
  Cpu, 
  Scissors, 
  Home, 
  Truck, 
  Stethoscope, 
  FileSpreadsheet, 
  Palette,
  ArrowRight
} from 'lucide-react';
import { MarketplaceCategory, Industry } from '../types/marketplace';

interface CategoryGridProps {
  onSelectCategory: (cat: MarketplaceCategory, industry?: Industry) => void;
}

export const CategoryGrid: React.FC<CategoryGridProps> = ({ onSelectCategory }) => {
  const categories = [
    {
      title: 'Ecommerce Storefronts',
      description: 'Supermarkets, fashion, and retail with real-time barcode POS inventory sync.',
      icon: ShoppingBag,
      count: '340+ Themes',
      cat: 'ecommerce-templates' as MarketplaceCategory,
      industry: 'Retail & Supermarket' as Industry,
      color: 'from-blue-600 to-indigo-600',
    },
    {
      title: 'Hotel & Hospitality PMS',
      description: 'Room availability calendars, resort booking engines, and guest folio invoicing.',
      icon: Hotel,
      count: '115+ Themes',
      cat: 'booking-templates' as MarketplaceCategory,
      industry: 'Hotel & Hospitality' as Industry,
      color: 'from-indigo-600 to-sky-600',
    },
    {
      title: 'Restaurant & Dining Menus',
      description: 'Digital visual menus, QR code table ordering, and kitchen printer KOT routing.',
      icon: UtensilsCrossed,
      count: '190+ Themes',
      cat: 'booking-templates' as MarketplaceCategory,
      industry: 'Restaurant & Food' as Industry,
      color: 'from-amber-600 to-orange-600',
    },
    {
      title: 'Fashion & Luxury Apparel',
      description: 'Minimalist editorial lookbooks, size & color swatches, and high conversion checkout.',
      icon: Sparkles,
      count: '210+ Themes',
      cat: 'ecommerce-templates' as MarketplaceCategory,
      industry: 'Fashion & Apparel' as Industry,
      color: 'from-pink-600 to-rose-600',
    },
    {
      title: 'Electronics & Gadgets',
      description: 'Device specs comparison, IMEI serial tracking, and warranty claim lookups.',
      icon: Cpu,
      count: '145+ Themes',
      cat: 'ecommerce-templates' as MarketplaceCategory,
      industry: 'Electronics & Gadgets' as Industry,
      color: 'from-cyan-600 to-blue-700',
    },
    {
      title: 'Booking & Appointments',
      description: 'Salon schedules, wellness day spas, medical clinics, and car rental engines.',
      icon: CalendarCheck,
      count: '175+ Themes',
      cat: 'booking-templates' as MarketplaceCategory,
      industry: 'Booking & Appointments' as Industry,
      color: 'from-emerald-600 to-teal-700',
    },
    {
      title: 'African VAT Tax Invoices',
      description: 'Official FIRS, KRA eTIMS, GRA & SARS compliant invoice, receipt & quote templates.',
      icon: FileSpreadsheet,
      count: '95+ Official Packs',
      cat: 'business-templates' as MarketplaceCategory,
      industry: 'All Industries' as Industry,
      color: 'from-blue-700 to-slate-800',
    },
    {
      title: 'Real Estate & Property',
      description: 'Architectural listings, virtual tours, inspection booking, and mortgage calculators.',
      icon: Home,
      count: '88+ Themes',
      cat: 'website-themes' as MarketplaceCategory,
      industry: 'Real Estate' as Industry,
      color: 'from-slate-700 to-indigo-900',
    },
    {
      title: 'Logistics & Cargo Freight',
      description: 'Waybill tracking, dimensional rate calculators, and corporate credit accounts.',
      icon: Truck,
      count: '64+ Themes',
      cat: 'website-themes' as MarketplaceCategory,
      industry: 'Logistics & Transportation' as Industry,
      color: 'from-blue-800 to-sky-800',
    },
    {
      title: 'Healthcare & Pharmacy',
      description: 'Prescription image uploads, dosage schedules, and FEFO expiry batch matrices.',
      icon: Stethoscope,
      count: '52+ Themes',
      cat: 'ecommerce-templates' as MarketplaceCategory,
      industry: 'Healthcare & Pharmacy' as Industry,
      color: 'from-teal-600 to-emerald-600',
    },
    {
      title: 'Digital Assets & UI Kits',
      description: '1,400+ Figma components, vector payment icons, and marketing pitch decks.',
      icon: Palette,
      count: '180+ Assets',
      cat: 'digital-assets' as MarketplaceCategory,
      industry: 'Portfolio & Agency' as Industry,
      color: 'from-violet-600 to-purple-700',
    },
    {
      title: 'Corporate & SME Portals',
      description: 'Professional advisory firms, legal practices, and high-trust B2B agencies.',
      icon: Building2,
      count: '230+ Themes',
      cat: 'website-themes' as MarketplaceCategory,
      industry: 'Professional Services' as Industry,
      color: 'from-slate-800 to-blue-950',
    },
  ];

  return (
    <section className="py-14 bg-white dark:bg-[#0B1120] transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-[#0F52BA] dark:text-[#84CC16]">
              Explore by Industry
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight mt-1">
              Featured Commercial Categories
            </h2>
            <p className="text-sm text-slate-500 dark:text-slate-400 mt-1">
              Curated themes and templates engineered with native MsmeBooks module compatibility.
            </p>
          </div>

          <button
            onClick={() => onSelectCategory('all')}
            className="text-xs font-bold text-[#0F52BA] dark:text-sky-400 hover:text-[#0A3D91] dark:hover:text-[#84CC16] flex items-center gap-1 group self-start sm:self-auto cursor-pointer"
          >
            <span>View All Categories</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform text-[#84CC16]" />
          </button>
        </div>

        {/* Categories Grid */}
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {categories.map((item, index) => {
            const Icon = item.icon;
            return (
              <button
                key={index}
                onClick={() => onSelectCategory(item.cat, item.industry)}
                className="group p-4 bg-slate-50 dark:bg-slate-900/90 hover:bg-white dark:hover:bg-slate-800/90 rounded-2xl border border-slate-200 dark:border-slate-800 hover:border-blue-300 dark:hover:border-blue-500/60 hover:shadow-lg transition-all text-left flex flex-col justify-between cursor-pointer"
              >
                <div>
                  <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${item.color} text-white flex items-center justify-center shadow-md group-hover:scale-105 transition-transform mb-3`}>
                    <Icon className="w-5 h-5 text-white" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 group-hover:text-[#0F52BA] dark:group-hover:text-[#84CC16] transition-colors leading-snug">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-1 leading-relaxed">
                    {item.description}
                  </p>
                </div>

                <div className="mt-4 pt-2 border-t border-slate-200/60 dark:border-slate-800 flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-slate-400 dark:text-slate-500 group-hover:text-slate-600 dark:group-hover:text-slate-300">
                    {item.count}
                  </span>
                  <span className="text-[#0F52BA] dark:text-sky-400 font-bold flex items-center gap-0.5 group-hover:translate-x-0.5 transition-transform">
                    Explore <ArrowRight className="w-3 h-3 text-[#84CC16]" />
                  </span>
                </div>
              </button>
            );
          })}
        </div>

      </div>
    </section>
  );
};
