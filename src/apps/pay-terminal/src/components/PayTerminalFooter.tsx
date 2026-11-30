import React from 'react';
import {
  Globe,
  MapPin,
  ArrowUp,
  Linkedin,
  Twitter,
  Instagram,
  Facebook,
} from 'lucide-react';
import { useCurrency, ALL_CURRENCIES } from '../context/CurrencyContext';
import { useLanguage, SUPPORTED_LANGUAGES, LanguageCode } from '../context/LanguageContext';
import type { AppView } from './Header';

interface PayTerminalFooterProps {
  onNavigate?: (view: AppView) => void;
}

export const PayTerminalFooter: React.FC<PayTerminalFooterProps> = ({ onNavigate }) => {
  const { currencyCode, setCurrencyCode } = useCurrency();
  const { language, setLanguage } = useLanguage();

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-slate-950 text-slate-400 text-xs pt-16 pb-12 border-t border-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Top Tier: Brand + Regional African Offices (Home Page Footer Design) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 pb-12 border-b border-slate-900">
          <div className="lg:col-span-4 space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-9 h-9 rounded-xl bg-[#0866FF] flex items-center justify-center font-black text-white text-base shadow-md">
                MB
              </div>
              <div className="flex items-center">
                <span className="font-extrabold text-xl tracking-tight text-white font-display">
                  Msme<span className="text-[#0866FF]">Books</span>
                </span>
                <span className="w-2 h-2 rounded-full bg-[#B7F000] ml-1 mb-2" />
              </div>
            </div>

            <p className="text-slate-400 text-xs sm:text-sm leading-relaxed max-w-sm">
              Africa&apos;s connected accounting, PayTerminal POS, smart inventory, and AI business management platform built for modern MSMEs.
            </p>

            <div className="flex items-center gap-3 text-slate-400 pt-1">
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noreferrer"
                aria-label="MsmeBooks on Twitter"
                className="w-8 h-8 rounded-lg bg-slate-900 hover:bg-[#0866FF] hover:text-white flex items-center justify-center transition-colors"
              >
                <Twitter className="w-4 h-4" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                aria-label="MsmeBooks on LinkedIn"
                className="w-8 h-8 rounded-lg bg-slate-900 hover:bg-[#0866FF] hover:text-white flex items-center justify-center transition-colors"
              >
                <Linkedin className="w-4 h-4" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noreferrer"
                aria-label="MsmeBooks on Instagram"
                className="w-8 h-8 rounded-lg bg-slate-900 hover:bg-[#0866FF] hover:text-white flex items-center justify-center transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="https://facebook.com"
                target="_blank"
                rel="noreferrer"
                aria-label="MsmeBooks on Facebook"
                className="w-8 h-8 rounded-lg bg-slate-900 hover:bg-[#0866FF] hover:text-white flex items-center justify-center transition-colors"
              >
                <Facebook className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Regional African Offices */}
          <div className="lg:col-span-8 grid grid-cols-2 sm:grid-cols-4 gap-4 text-[11px]">
            <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-900 space-y-1">
              <div className="font-bold text-white flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#0866FF]" />
                <span>Lagos, Nigeria</span>
              </div>
              <p className="text-slate-400">14 Admiralty Way, Lekki Phase 1, Lagos</p>
              <div className="text-slate-300 font-mono pt-1">+234 1 888 2400</div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-900 space-y-1">
              <div className="font-bold text-white flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#0866FF]" />
                <span>Nairobi, Kenya</span>
              </div>
              <p className="text-slate-400">The Address, Muthangari Dr, Westlands</p>
              <div className="text-slate-300 font-mono pt-1">+254 20 765 1900</div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-900 space-y-1">
              <div className="font-bold text-white flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#0866FF]" />
                <span>Accra, Ghana</span>
              </div>
              <p className="text-slate-400">Stanbic Heights, Airport City, Accra</p>
              <div className="text-slate-300 font-mono pt-1">+233 30 299 8200</div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-900/60 border border-slate-900 space-y-1">
              <div className="font-bold text-white flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#0866FF]" />
                <span>Johannesburg, SA</span>
              </div>
              <p className="text-slate-400">Sandton City Atrium, Sandton, JHB</p>
              <div className="text-slate-300 font-mono pt-1">+27 11 550 4300</div>
            </div>
          </div>
        </div>

        {/* Middle Navigation Columns (Exact 6-Column Home Page Structure) */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-8">
          {/* Col 1: Product */}
          <div className="space-y-3">
            <h4 className="font-bold text-white uppercase tracking-wider text-[11px]">Product</h4>
            <ul className="space-y-2 text-slate-400">
              <li>
                <button type="button" onClick={() => onNavigate?.('terminal')} className="hover:text-white transition-colors cursor-pointer text-left">
                  PayTerminal Simulator
                </button>
              </li>
              <li><a href="/#features" className="hover:text-white transition-colors">Financial Accounting</a></li>
              <li><a href="/#features" className="hover:text-white transition-colors">Digital Invoicing</a></li>
              <li><a href="/#features" className="hover:text-white transition-colors">Inventory Control</a></li>
              <li>
                <button type="button" onClick={() => onNavigate?.('dashboard')} className="hover:text-white transition-colors cursor-pointer text-left">
                  Modern POS &amp; Fleet
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onNavigate?.('ai_assistant')} className="hover:text-white transition-colors cursor-pointer text-left">
                  AI Payment Assistant
                </button>
              </li>
              <li><a href="/pricing" className="hover:text-white transition-colors">Pricing &amp; Plans</a></li>
            </ul>
          </div>

          {/* Col 2: Solutions */}
          <div className="space-y-3">
            <h4 className="font-bold text-white uppercase tracking-wider text-[11px]">Solutions</h4>
            <ul className="space-y-2 text-slate-400">
              <li><a href="/#industries" className="hover:text-white transition-colors">Supermarkets &amp; Retail</a></li>
              <li><a href="/#industries" className="hover:text-white transition-colors">Restaurants &amp; Lounges</a></li>
              <li><a href="/#industries" className="hover:text-white transition-colors">Hotels &amp; Hospitality</a></li>
              <li><a href="/#industries" className="hover:text-white transition-colors">Pharmacies &amp; Clinics</a></li>
              <li><a href="/#industries" className="hover:text-white transition-colors">Wholesale &amp; Distribution</a></li>
              <li><a href="/#industries" className="hover:text-white transition-colors">Small Manufacturers</a></li>
              <li><a href="/#industries" className="hover:text-white transition-colors">Accounting Practitioners</a></li>
            </ul>
          </div>

          {/* Col 3: Connectors */}
          <div className="space-y-3">
            <h4 className="font-bold text-white uppercase tracking-wider text-[11px]">Connectors</h4>
            <ul className="space-y-2 text-slate-400">
              <li><a href="/apps-marketplace" className="hover:text-white transition-colors">Paystack &amp; Flutterwave</a></li>
              <li><a href="/apps-marketplace" className="hover:text-white transition-colors">M-Pesa &amp; Mobile Money</a></li>
              <li><a href="/apps-marketplace" className="hover:text-white transition-colors">Commercial Bank Direct</a></li>
              <li><a href="/apps-marketplace" className="hover:text-white transition-colors">WhatsApp Business API</a></li>
              <li><a href="/apps-marketplace" className="hover:text-white transition-colors">Shopify &amp; WooCommerce</a></li>
              <li>
                <button type="button" onClick={() => onNavigate?.('developer')} className="hover:text-white transition-colors cursor-pointer text-left">
                  Payments API &amp; Webhooks
                </button>
              </li>
            </ul>
          </div>

          {/* Col 4: Platform */}
          <div className="space-y-3">
            <h4 className="font-bold text-white uppercase tracking-wider text-[11px]">Platform</h4>
            <ul className="space-y-2 text-slate-400">
              <li><a href="/#bi" className="hover:text-white transition-colors">Business Intelligence</a></li>
              <li><a href="/#bi" className="hover:text-white transition-colors">Pan-African Trade Map</a></li>
              <li><a href="/themes-marketplace" className="hover:text-white transition-colors">Digital Storefront &amp; POS</a></li>
              <li><a href="/#multibranch" className="hover:text-white transition-colors">Multi-Branch Architecture</a></li>
              <li><a href="/#security" className="hover:text-white transition-colors">PCI PTS 6.x &amp; NDPR Vault</a></li>
              <li><a href="/use-cases-success-stories" className="hover:text-white transition-colors">Customer Success Stories</a></li>
            </ul>
          </div>

          {/* Col 5: Company */}
          <div className="space-y-3">
            <h4 className="font-bold text-white uppercase tracking-wider text-[11px]">Company</h4>
            <ul className="space-y-2 text-slate-400">
              <li><a href="/about-us" className="hover:text-white transition-colors">About MsmeBooks</a></li>
              <li><a href="/about-us" className="hover:text-white transition-colors">Leadership &amp; Vision</a></li>
              <li>
                <a href="/careers" className="hover:text-white transition-colors">
                  Careers <span className="text-[#B7F000] font-bold">We&apos;re hiring</span>
                </a>
              </li>
              <li><a href="/partners" className="hover:text-white transition-colors">Partner Program</a></li>
              <li><a href="/contact-us" className="hover:text-white transition-colors">Contact Sales</a></li>
            </ul>
          </div>

          {/* Col 6: Markets */}
          <div className="space-y-3">
            <h4 className="font-bold text-white uppercase tracking-wider text-[11px]">Markets</h4>
            <ul className="space-y-2 text-slate-400">
              <li><button type="button" onClick={() => setCurrencyCode('NGN')} className="hover:text-white transition-colors cursor-pointer">🇳🇬 Nigeria (NGN)</button></li>
              <li><button type="button" onClick={() => setCurrencyCode('KES')} className="hover:text-white transition-colors cursor-pointer">🇰🇪 Kenya (KES)</button></li>
              <li><button type="button" onClick={() => setCurrencyCode('GHS')} className="hover:text-white transition-colors cursor-pointer">🇬🇭 Ghana (GHS)</button></li>
              <li><button type="button" onClick={() => setCurrencyCode('ZAR')} className="hover:text-white transition-colors cursor-pointer">🇿🇦 South Africa (ZAR)</button></li>
              <li><button type="button" onClick={() => setCurrencyCode('RWF')} className="hover:text-white transition-colors cursor-pointer">🇷🇼 Rwanda (RWF)</button></li>
              <li><button type="button" onClick={() => setCurrencyCode('UGX')} className="hover:text-white transition-colors cursor-pointer">🇺🇬 Uganda (UGX)</button></li>
            </ul>
          </div>
        </div>

        {/* Bottom Bar: Language + Currency + Legal + Back to top */}
        <div className="pt-8 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-4 text-slate-500 text-[11px]">
            <span>&copy; {new Date().getFullYear()} MsmeBooks Technologies Inc. All rights reserved.</span>
            <a href="/privacy-policy" className="hover:text-slate-300">Privacy Policy</a>
            <a href="/terms-and-conditions" className="hover:text-slate-300">Terms &amp; Conditions</a>
            <a href="/refund-policy" className="hover:text-slate-300">Refund Policy</a>
            <span className="text-emerald-400/90 font-medium">System Status (99.99%)</span>
          </div>

          <div className="flex items-center gap-3 flex-wrap justify-center">
            {/* Language Selector in Footer */}
            <div className="flex items-center gap-1.5 bg-slate-900 px-2.5 py-1.5 rounded-xl border border-slate-800" data-no-translate="true" data-no-currency-convert="true">
              <span className="text-xs">🌐</span>
              <select
                value={language}
                onChange={(e) => setLanguage(e.target.value as LanguageCode)}
                aria-label="Select footer language"
                className="bg-transparent text-white text-[11px] font-bold focus:outline-none cursor-pointer"
              >
                {SUPPORTED_LANGUAGES.map((item) => (
                  <option key={item.code} value={item.code} className="bg-slate-900 text-white">
                    {item.flag} {item.nativeName}
                  </option>
                ))}
              </select>
            </div>

            {/* Currency Selector in Footer */}
            <div className="flex items-center gap-1.5 bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-800" data-no-translate="true" data-no-currency-convert="true">
              <Globe className="w-3.5 h-3.5 text-[#0866FF]" />
              <select
                value={currencyCode}
                onChange={(e) => setCurrencyCode(e.target.value)}
                aria-label="Select footer currency"
                className="bg-transparent text-white text-[11px] font-bold focus:outline-none cursor-pointer"
              >
                {ALL_CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code} className="bg-slate-900 text-white">
                    {c.flag} {c.name} ({c.symbol.trim()})
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={scrollToTop}
              className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-800 transition-colors cursor-pointer"
              aria-label="Back to Top"
            >
              <ArrowUp className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
