import React from 'react';
import { 
  ShieldCheck, 
  Globe2, 
  Mail, 
  Phone, 
  MapPin, 
  ArrowUpRight, 
  Heart,
  Linkedin,
  Twitter,
  Facebook,
  Instagram
} from 'lucide-react';
import { CurrencyCode } from '../types';
import { CURRENCY_LIST } from '../data/currencies';
import { LanguageSelector } from './LanguageSelector';
import { useLanguage } from '../context/LanguageContext';

interface FooterProps {
  selectedCurrency: CurrencyCode;
  onSelectCurrency: (code: CurrencyCode) => void;
  onOpenGetStarted: () => void;
  onOpenConsultation: () => void;
  onOpenPartnerOnboarding?: () => void;
}

export const Footer: React.FC<FooterProps> = ({
  selectedCurrency,
  onSelectCurrency,
  onOpenConsultation,
  onOpenPartnerOnboarding,
}) => {
  const { t } = useLanguage();
  return (
    <footer className="bg-[#0b1528] text-slate-400 border-t border-slate-800 text-xs">
      {/* Top Footer Grid */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10">
          
          {/* Col 1: Brand & Identity (4 cols) */}
          <div className="lg:col-span-4 space-y-5">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-[#0866FF] border border-[#84cc16]/50 flex items-center justify-center text-white shadow-md">
                <span className="font-extrabold text-lg text-white font-display">M</span>
                <span className="w-2 h-2 rounded-full bg-[#84cc16] self-end mb-2 -ml-0.5" />
              </div>
              <span className="font-extrabold text-2xl tracking-tight text-white font-display">
                Msme<span className="text-[#84cc16]">Books</span>
              </span>
            </div>

            <p className="text-slate-300 text-xs sm:text-sm leading-relaxed max-w-sm">
              {t('footer.tagline')}
            </p>

            <div className="space-y-2 text-xs text-slate-300">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#84cc16] shrink-0" />
                <span>{t('footer.encryption')}</span>
              </div>
              <div className="flex items-center gap-2">
                <Globe2 className="w-4 h-4 text-[#84cc16] shrink-0" />
                <span>{t('footer.panAfrican')}</span>
              </div>
            </div>

            {/* Social Icons */}
            <div className="flex items-center gap-3 pt-2">
              <a href="#" className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors">
                <Twitter className="w-4 h-4" />
              </a>
              <a href="#" className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors">
                <Linkedin className="w-4 h-4" />
              </a>
              <a href="#" className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors">
                <Facebook className="w-4 h-4" />
              </a>
              <a href="#" className="w-8 h-8 rounded-lg bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-colors">
                <Instagram className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Col 2: Product Capabilities (2 cols) */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider font-display">
              {t('footer.colPlatform')}
            </h4>
            <ul className="space-y-2.5">
              <li><a href="#solutions" className="hover:text-white transition-colors">Smart Bookkeeping</a></li>
              <li><a href="#solutions" className="hover:text-white transition-colors">Bank Reconciliation</a></li>
              <li><a href="#solutions" className="hover:text-white transition-colors">Tax & Compliance Hub</a></li>
              <li><a href="#solutions" className="hover:text-white transition-colors">Year-End Closing Pipeline</a></li>
              <li><a href="#dashboard-showcase" className="hover:text-white transition-colors">Financial Reporting & P&L</a></li>
              <li><a href="#features-section" className="hover:text-white transition-colors">Multi-Branch & Multi-Entity</a></li>
              <li><a href="#for-accountants" className="hover:text-white transition-colors">Accountant Collaboration</a></li>
            </ul>
          </div>

          {/* Col 3: Industry Solutions (2 cols) */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider font-display">
              {t('footer.colIndustries')}
            </h4>
            <ul className="space-y-2.5">
              <li><a href="#african-focus" className="hover:text-white transition-colors">Retail & Supermarkets</a></li>
              <li><a href="#african-focus" className="hover:text-white transition-colors">Restaurants & Food</a></li>
              <li><a href="#african-focus" className="hover:text-white transition-colors">Professional Services</a></li>
              <li><a href="#african-focus" className="hover:text-white transition-colors">Real Estate & Property</a></li>
              <li><a href="#african-focus" className="hover:text-white transition-colors">Wholesale & Distribution</a></li>
              <li><a href="#for-accountants" className="hover:text-white transition-colors">Accounting Practitioners</a></li>
            </ul>
          </div>

          {/* Col 4: Resources & Learning (2 cols) */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider font-display">
              {t('footer.colResources')}
            </h4>
            <ul className="space-y-2.5">
              <li><a href="#faq-section" className="hover:text-white transition-colors">African Tax Guides</a></li>
              <li><a href="#video-walkthrough-section" className="hover:text-white transition-colors">Video Walkthroughs</a></li>
              <li><a href="#testimonials-section" className="hover:text-white transition-colors">Case Studies & Stories</a></li>
              <li><a href="#faq-section" className="hover:text-white transition-colors">IFRS for SMEs Framework</a></li>
              <li><a href="#faq-section" className="hover:text-white transition-colors">Bank Integration Matrix</a></li>
              <li><a href="#faq-section" className="hover:text-white transition-colors">Frequently Asked Questions</a></li>
            </ul>
          </div>

          {/* Col 5: Company & Support (2 cols) */}
          <div className="lg:col-span-2 space-y-3">
            <h4 className="text-sm font-bold text-white uppercase tracking-wider font-display">
              {t('footer.colCompany')}
            </h4>
            <ul className="space-y-2.5">
              <li><a href="#security-trust-section" className="hover:text-white transition-colors">Security & Trust</a></li>
              <li><a href="#pricing" className="hover:text-white transition-colors">Pricing Plans</a></li>
              <li>
                <button 
                  type="button" 
                  onClick={() => document.getElementById('floating-support-button')?.click()} 
                  className="hover:text-[#84cc16] text-left transition-colors flex items-center gap-1.5"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#84cc16] animate-pulse" />
                  <span>Support & AI Assistant</span>
                </button>
              </li>
              <li><button type="button" onClick={onOpenPartnerOnboarding || onOpenConsultation} className="hover:text-white text-left transition-colors cursor-pointer">Partner Program</button></li>
              <li><button type="button" onClick={onOpenConsultation} className="hover:text-white text-left transition-colors cursor-pointer">Book Advisory Call</button></li>
              <li><a href="/privacy-policy" className="hover:text-white transition-colors">Privacy Policy</a></li>
              <li><a href="/terms-and-conditions" className="hover:text-white transition-colors">Terms of Service</a></li>
            </ul>
          </div>

        </div>

        {/* Regional Footprint Banner */}
        <div className="mt-12 pt-8 border-t border-slate-800 flex flex-col lg:flex-row items-center justify-between gap-4 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-bold text-white uppercase tracking-wider text-[10px]">
              {t('footer.servingTitle')}
            </span>
            <span className="px-2 py-1 rounded bg-white/5 text-slate-300">🇳🇬 Nigeria</span>
            <span className="px-2 py-1 rounded bg-white/5 text-slate-300">🇰🇪 Kenya</span>
            <span className="px-2 py-1 rounded bg-white/5 text-slate-300">🇬🇭 Ghana</span>
            <span className="px-2 py-1 rounded bg-white/5 text-slate-300">🇿🇦 South Africa</span>
            <span className="px-2 py-1 rounded bg-white/5 text-slate-300">🇷🇼 Rwanda</span>
            <span className="px-2 py-1 rounded bg-white/5 text-slate-300">🇨🇮 Côte d'Ivoire</span>
            <span className="px-2 py-1 rounded bg-white/5 text-slate-300">🇸🇳 Sénégal</span>
            <span className="px-2 py-1 rounded bg-white/5 text-slate-300">🇦🇴 Angola</span>
          </div>

          {/* Language & Currency controls in footer */}
          <div className="flex flex-wrap items-center gap-4">
            {/* Language Selector */}
            <LanguageSelector variant="footer" id="footer-language-selector" />

            {/* Currency switch in footer */}
            <div className="flex items-center gap-2">
              <span className="text-slate-400">{t('footer.displayCurrency')}</span>
              <select
                value={selectedCurrency}
                onChange={(e) => onSelectCurrency(e.target.value as CurrencyCode)}
                aria-label="Select display currency"
                className="bg-slate-900 border border-slate-700 text-white rounded-lg px-2.5 py-1 text-xs focus:outline-none focus:border-[#84cc16]"
              >
                {CURRENCY_LIST.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.flag} {c.code} ({c.name})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {/* Bottom copyright line */}
        <div className="mt-8 pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-slate-400 text-[11px]">
          <div>
            © {new Date().getFullYear()} {t('footer.copyright')}
          </div>
          <div className="flex items-center gap-4">
            <a href="#security-trust-section" className="hover:text-slate-300">{t('footer.security')}</a>
            <span>•</span>
            <a href="/privacy-policy" className="hover:text-slate-300">{t('footer.compliance')}</a>
            <span>•</span>
            <a href="/terms-and-conditions" className="hover:text-slate-300">{t('footer.terms')}</a>
          </div>
        </div>

      </div>
    </footer>
  );
};
