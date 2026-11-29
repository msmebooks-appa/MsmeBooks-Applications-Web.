import React from 'react';
import { 
  Layers, 
  ShieldCheck, 
  Globe2, 
  Sparkles, 
  Store, 
  Lock, 
  ArrowRight,
  Heart
} from 'lucide-react';
import { MarketplaceCategory, Industry } from '../types/marketplace';

interface FooterProps {
  onSelectCategory: (cat: MarketplaceCategory, ind?: Industry) => void;
  onOpenVendorPortal: () => void;
  onOpenPartnerOnboarding?: () => void;
  onOpenAdminPanel: () => void;
  onOpenSupport: () => void;
  onOpenCustomizer: () => void;
  onOpenAiAssistant: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  onSelectCategory,
  onOpenVendorPortal,
  onOpenPartnerOnboarding,
  onOpenAdminPanel,
  onOpenSupport,
  onOpenCustomizer,
  onOpenAiAssistant,
}) => {
  return (
    <footer className="bg-slate-950 text-white border-t border-slate-800">
      
      {/* Top Banner / Callout */}
      <div className="bg-[#0A3D91] border-b border-blue-900/60 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="max-w-xl text-center md:text-left">
            <span className="text-xs font-bold uppercase tracking-wider text-[#84CC16]">
              Partner with MsmeBooks
            </span>
            <h3 className="text-xl sm:text-2xl font-black text-white mt-1">
              Monetize Your African Digital Designs & Store Themes
            </h3>
            <p className="text-xs sm:text-sm text-blue-100 mt-1">
              Keep 75% of every sale. Connect directly to thousands of active African businesses on MsmeBooks POS & Accounting.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={onOpenPartnerOnboarding || onOpenVendorPortal}
              className="px-5 py-3 bg-[#84CC16] hover:bg-lime-400 text-[#0A3D91] text-xs font-black rounded-xl shadow-lg transition-transform hover:scale-105 cursor-pointer"
            >
              Partner Onboarding Form
            </button>
            <a
              href="/get-started?screen=signin"
              className="px-4 py-3 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-xl border border-white/20 transition-colors cursor-pointer inline-flex items-center justify-center"
            >
              Vendor Portal
            </a>
            <button
              onClick={onOpenCustomizer}
              className="px-4 py-3 bg-white/10 hover:bg-white/20 text-white text-xs font-bold rounded-xl border border-white/20 transition-colors cursor-pointer"
            >
              Launch Theme Studio
            </button>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-8 lg:gap-12">
          
          {/* Col 1: Brand Info (2 cols on md) */}
          <div className="col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-[#0A3D91] to-[#0F52BA] flex items-center justify-center text-white shadow-md">
                <Layers className="w-6 h-6 text-white" />
              </div>
              <div>
                <span className="text-xl font-black tracking-tight text-white">
                  Msme<span className="text-[#84CC16]">Books</span>
                </span>
                <span className="text-[10px] ml-1.5 font-bold px-1.5 py-0.5 rounded bg-lime-400/20 text-lime-400 border border-lime-500/30 uppercase">
                  Marketplace
                </span>
              </div>
            </div>

            <p className="text-xs text-slate-400 max-w-sm leading-relaxed">
              "Everything Your Business Needs to Build, Design and Grow — All in One Marketplace." Integrated directly into MsmeBooks Accounting, POS, and Business Suite.
            </p>

            <div className="pt-2 text-xs text-slate-400 space-y-1">
              <p>Email: <strong className="text-slate-200">msmesbooks@gmail.com</strong></p>
              <p>Regions: West, East, South, North Africa & Global</p>
            </div>
          </div>

          {/* Col 2: Website & Store Themes */}
          <div className="space-y-3 text-xs">
            <h4 className="font-extrabold text-white text-sm">Themes & Stores</h4>
            <ul className="space-y-2 text-slate-400">
              <li>
                <button 
                  onClick={() => onSelectCategory('ecommerce-templates', 'Retail & Supermarket')} 
                  className="hover:text-white transition-colors"
                >
                  Supermarket & Groceries
                </button>
              </li>
              <li>
                <button 
                  onClick={() => onSelectCategory('ecommerce-templates', 'Fashion & Apparel')} 
                  className="hover:text-white transition-colors"
                >
                  Fashion & Apparel Stores
                </button>
              </li>
              <li>
                <button 
                  onClick={() => onSelectCategory('booking-templates', 'Hotel & Hospitality')} 
                  className="hover:text-white transition-colors"
                >
                  Hotels & Resorts PMS
                </button>
              </li>
              <li>
                <button 
                  onClick={() => onSelectCategory('booking-templates', 'Restaurant & Food')} 
                  className="hover:text-white transition-colors"
                >
                  Restaurant Digital Menus
                </button>
              </li>
              <li>
                <button 
                  onClick={() => onSelectCategory('website-themes', 'Real Estate')} 
                  className="hover:text-white transition-colors"
                >
                  Real Estate Portals
                </button>
              </li>
            </ul>
          </div>

          {/* Col 3: Tax Invoices & Business Assets */}
          <div className="space-y-3 text-xs">
            <h4 className="font-extrabold text-white text-sm">Business Templates</h4>
            <ul className="space-y-2 text-slate-400">
              <li>
                <button 
                  onClick={() => onSelectCategory('business-templates')} 
                  className="hover:text-white transition-colors"
                >
                  FIRS & KRA Tax Invoices
                </button>
              </li>
              <li>
                <button 
                  onClick={() => onSelectCategory('business-templates')} 
                  className="hover:text-white transition-colors"
                >
                  Cash Flow Projections
                </button>
              </li>
              <li>
                <button 
                  onClick={() => onSelectCategory('digital-assets')} 
                  className="hover:text-white transition-colors"
                >
                  African UI Kit & Figma
                </button>
              </li>
              <li>
                <button 
                  onClick={() => onSelectCategory('business-templates')} 
                  className="hover:text-white transition-colors"
                >
                  Delivery Notes & Quotes
                </button>
              </li>
              <li>
                <button 
                  onClick={onOpenAiAssistant} 
                  className="text-lime-400 hover:text-lime-300 font-bold flex items-center gap-1"
                >
                  <Sparkles className="w-3 h-3" />
                  <span>AI Copy & Template Finder</span>
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Ecosystem & Gateways */}
          <div className="space-y-3 text-xs">
            <h4 className="font-extrabold text-white text-sm">Ecosystem</h4>
            <ul className="space-y-2 text-slate-400">
              <li>
                <button onClick={onOpenSupport} className="hover:text-white transition-colors">
                  1-Click Install Guide
                </button>
              </li>
              <li>
                <button onClick={onOpenSupport} className="hover:text-white transition-colors">
                  POS Barcode Sync Docs
                </button>
              </li>
              <li>
                <button onClick={onOpenVendorPortal} className="hover:text-white transition-colors">
                  Vendor Commission (75/25)
                </button>
              </li>
              <li>
                <button onClick={onOpenSupport} className="hover:text-white transition-colors">
                  Refund & 14-Day Warranty
                </button>
              </li>
              <li>
                <button onClick={onOpenAdminPanel} className="text-blue-400 hover:text-blue-300 font-bold">
                  Admin Control Panel
                </button>
              </li>
            </ul>
          </div>

        </div>

        {/* Payment Gateways Bar */}
        <div className="mt-12 pt-8 border-t border-slate-900 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="flex flex-wrap items-center gap-3">
            <span className="font-semibold text-slate-400">Deployed Gateways:</span>
            <span className="px-2 py-1 rounded bg-slate-900 border border-slate-800 text-slate-300 font-mono">
              Paystack
            </span>
            <span className="px-2 py-1 rounded bg-slate-900 border border-slate-800 text-slate-300 font-mono">
              Flutterwave
            </span>
            <span className="px-2 py-1 rounded bg-slate-900 border border-slate-800 text-slate-300 font-mono">
              M-Pesa STK Push
            </span>
            <span className="px-2 py-1 rounded bg-slate-900 border border-slate-800 text-slate-300 font-mono">
              MTN MoMo
            </span>
            <span className="px-2 py-1 rounded bg-slate-900 border border-slate-800 text-slate-300 font-mono">
              Ozow Instant EFT
            </span>
            <span className="px-2 py-1 rounded bg-slate-900 border border-slate-800 text-slate-300 font-mono">
              Fawry Pay
            </span>
            <span className="px-2 py-1 rounded bg-slate-900 border border-slate-800 text-slate-300 font-mono">
              Stripe Global
            </span>
          </div>

          <div className="text-slate-500 text-center md:text-right text-[11px]">
            © 2026 MsmeBooks. All rights reserved. Zero duplicate gateway overhead.
          </div>
        </div>

      </div>
    </footer>
  );
};
