import React, { useState, useEffect, Suspense, lazy } from 'react';
import {
  ArrowRight,
  Calendar,
  MessageCircle,
  MapPin,
  Mail,
  Phone,
  ShieldCheck,
  Sun,
  Moon,
  Sparkles,
  Coins,
  Twitter,
  Linkedin,
  Instagram,
  Facebook,
} from 'lucide-react';
import { MsmeLogo } from './BrandAssets';
import {
  broadcastGlobalCurrency,
  getSavedGlobalCurrency,
  GLOBAL_CURRENCY_EVENT,
  GlobalCurrencyCode,
} from './globalSync';
import { ExpertConsultationModal } from './ExpertConsultationModal';
import {
  OFFICIAL_WHATSAPP_DISPLAY,
  OFFICIAL_WHATSAPP_DIGITS,
  buildOfficialWhatsAppUrl,
} from './contactConfig';

// Lazy-load the full Outsourcing Consultation Modal + its ToastProvider only when opened
const LazyOutsourcingConsultationBundle = lazy(async () => {
  const [{ ConsultationModal }, { ToastProvider }, { COUNTRIES }] = await Promise.all([
    import('../apps/outsourcing page/src/components/ConsultationModal'),
    import('../apps/outsourcing page/src/context/ToastContext'),
    import('../apps/outsourcing page/src/data/mockData'),
  ]);

  const Wrapped: React.FC<{
    isOpen: boolean;
    onClose: () => void;
    currencyCode: GlobalCurrencyCode;
  }> = ({ isOpen, onClose, currencyCode }) => {
    const supportedCode = (
      ['NGN', 'KES', 'GHS', 'ZAR', 'UGX', 'RWF', 'USD', 'GBP', 'EUR'].includes(currencyCode)
        ? currencyCode
        : 'NGN'
    ) as 'NGN' | 'KES' | 'GHS' | 'ZAR' | 'UGX' | 'RWF' | 'USD' | 'GBP' | 'EUR';

    const matchedCountry =
      COUNTRIES.find((c) => c.currency === supportedCode) || COUNTRIES[0];

    return (
      <ToastProvider>
        <ConsultationModal
          isOpen={isOpen}
          onClose={onClose}
          selectedCurrency={supportedCode}
          selectedCountry={matchedCountry}
          initialPricingModel="fixed"
        />
      </ToastProvider>
    );
  };

  return { default: Wrapped };
});

const WHATSAPP_URL = buildOfficialWhatsAppUrl(
  'Hello MsmeBooks, I would like to book a WhatsApp consultation for Bookkeeping, Accounting & Payroll services.'
);

const PRODUCTS_LINKS = [
  { label: 'Financial Accounting', href: '/' },
  { label: 'Expenses & Petty Cash', href: '/' },
  { label: 'Account Receivables', href: '/' },
  { label: 'Account Payables', href: '/' },
  { label: 'Digital & E-Invoicing', href: '/' },
  { label: 'Inventory Control', href: '/apps-marketplace' },
  { label: 'Modern POS', href: '/pay-terminal' },
  { label: 'Advance Fixed Asset', href: '/apps-marketplace' },
  { label: 'Marketing & CRM', href: '/apps-marketplace' },
  { label: 'Task & Project', href: '/apps-marketplace' },
  { label: 'Payroll & HRM', href: '/outsourcing' },
  { label: 'Manufacturing (MRP)', href: '/apps-marketplace' },
  { label: 'Booking & Appointment', href: '/apps-marketplace' },
  { label: 'Agents & Sales Commission', href: '/partner-commission' },
  { label: 'Services & Maintenance', href: '/professional-services' },
  { label: 'Advance Procurement', href: '/apps-marketplace' },
  { label: 'Protocol & Request', href: '/apps-marketplace' },
];

const BUSINESS_TOOLS_LINKS = [
  { label: 'Supermarkets & Retails', href: '/use-cases-success-stories' },
  { label: 'Restaurant & Bar', href: '/use-cases-success-stories' },
  { label: 'Hotel & Apartment', href: '/use-cases-success-stories' },
  { label: 'Pharmacy & Grocery', href: '/use-cases-success-stories' },
  { label: 'Hospital & Clinics', href: '/use-cases-success-stories' },
  { label: 'Real Estate & Property', href: '/use-cases-success-stories' },
  { label: 'Schools, Colleges & Institute', href: '/use-cases-success-stories' },
  { label: 'Logistics & Fleets', href: '/use-cases-success-stories' },
  { label: 'Beauty, Salon & Barbers', href: '/use-cases-success-stories' },
  { label: 'Electronics & Mobile Store', href: '/use-cases-success-stories' },
  { label: 'Fashion & Boutique', href: '/use-cases-success-stories' },
  { label: 'Gym & Fitness Centers', href: '/use-cases-success-stories' },
  { label: 'Hardware & Construction', href: '/use-cases-success-stories' },
  { label: 'Legal Firm & Cases', href: '/use-cases-success-stories' },
  { label: 'Wholesale & Distribution', href: '/use-cases-success-stories' },
  { label: 'Yards, Warehouse & E-commerce', href: '/use-cases-success-stories' },
  { label: 'Agriculture & Animal Farm', href: '/use-cases-success-stories' },
];

const COMPANY_LINKS = [
  { label: 'About Us', href: '/about-us' },
  { label: 'Contact Us', href: '/contact-us' },
  { label: 'News & Events', href: '/news-and-events' },
  { label: 'AI Powered FAQ', href: '/faq' },
  { label: 'Use Cases & Stories', href: '/use-cases-success-stories' },
  { label: 'Career & Recruitment', href: '/careers' },
  { label: 'Payterminal', href: '/pay-terminal' },
  { label: 'Pricing', href: '/pricing' },
  { label: 'Special Bulk Offers', href: '/special-bulk-offers' },
  { label: 'Partners', href: '/partners' },
  { label: 'Global Partners Registry', href: '/partner-registry' },
  { label: 'Outsourcing Service', href: '/outsourcing' },
  { label: 'Training Academy', href: '/training' },
  { label: 'App Marketplace', href: '/apps-marketplace' },
  { label: 'Themes & Templates', href: '/themes-&-Templates-marketplace' },
  { label: 'Year End Services', href: '/year-end-service' },
  { label: 'Services Marketplace', href: '/professional-services' },
];

const PAN_AFRICAN_HUBS = [
  { code: 'NG', label: 'Nigeria (NGN)' },
  { code: 'GH', label: 'Ghana (GHS)' },
  { code: 'KE', label: 'Kenya (KES)' },
  { code: 'ZA', label: 'South Africa (ZAR)' },
  { code: 'UG', label: 'Uganda (UGX)' },
  { code: 'TZ', label: 'Tanzania (TZS)' },
  { code: 'RW', label: 'Rwanda (RWF)' },
  { code: 'ZM', label: 'Zambia (ZMW)' },
];

const FOOTER_CURRENCIES: { code: GlobalCurrencyCode; prefix: string; label: string }[] = [
  { code: 'NGN', prefix: 'NG', label: 'NGN (₦)' },
  { code: 'USD', prefix: 'US', label: 'USD ($)' },
  { code: 'KES', prefix: 'KE', label: 'KES (KSh)' },
  { code: 'GBP', prefix: 'GB', label: 'GBP (£)' },
  { code: 'EUR', prefix: 'EU', label: 'EUR (€)' },
];

export interface GlobalFooterProps {
  onSelectCurrency?: (code: any) => void;
}

export const GlobalFooter: React.FC<GlobalFooterProps> = ({ onSelectCurrency }) => {
  const [isExpertModalOpen, setIsExpertModalOpen] = useState(false);
  const [isConsultationModalOpen, setIsConsultationModalOpen] = useState(false);
  const [currency, setCurrency] = useState<GlobalCurrencyCode>(
    () => getSavedGlobalCurrency() || 'NGN'
  );
  const [isDark, setIsDark] = useState<boolean>(() =>
    typeof document !== 'undefined' ? document.documentElement.classList.contains('dark') : false
  );

  useEffect(() => {
    const onTheme = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      setIsDark(detail === 'dark');
    };
    const onCurr = (e: Event) => {
      const code = String((e as CustomEvent<string>).detail || '').toUpperCase();
      if (['USD', 'NGN', 'KES', 'EUR', 'GBP'].includes(code)) {
        setCurrency(code as GlobalCurrencyCode);
      }
    };
    const observer =
      typeof MutationObserver !== 'undefined'
        ? new MutationObserver(() => {
            setIsDark(document.documentElement.classList.contains('dark'));
          })
        : null;
    if (observer && typeof document !== 'undefined') {
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['class'],
      });
    }
    window.addEventListener('msme:theme', onTheme);
    window.addEventListener(GLOBAL_CURRENCY_EVENT, onCurr);
    return () => {
      observer?.disconnect();
      window.removeEventListener('msme:theme', onTheme);
      window.removeEventListener(GLOBAL_CURRENCY_EVENT, onCurr);
    };
  }, []);

  const handleSetTheme = (nextDark: boolean) => {
    setIsDark(nextDark);
    if (nextDark) {
      document.documentElement.classList.add('dark');
      try {
        localStorage.setItem('msmebooks-theme', 'dark');
      } catch {}
      window.dispatchEvent(new CustomEvent('msme:theme', { detail: 'dark' }));
    } else {
      document.documentElement.classList.remove('dark');
      try {
        localStorage.setItem('msmebooks-theme', 'light');
      } catch {}
      window.dispatchEvent(new CustomEvent('msme:theme', { detail: 'light' }));
    }
  };

  const handleCurrencyChange = (next: GlobalCurrencyCode) => {
    setCurrency(next);
    broadcastGlobalCurrency(next);
    onSelectCurrency?.(next);
  };

  return (
    <footer
      id="msme-global-footer"
      className="bg-[#050C1D] text-slate-300 border-t border-slate-800/80 text-xs relative overflow-hidden"
    >
      {/* Pre-Footer Outsourcing Banner (Top Just Before Footer Links) */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-10">
        <div className="rounded-3xl bg-gradient-to-r from-[#07235C] via-[#0B3388] to-[#082B78] border border-blue-400/25 shadow-2xl px-6 py-8 sm:px-10 sm:py-10 relative overflow-hidden">
          <div className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#B7F000]/10 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-24 w-72 h-72 rounded-full bg-blue-400/15 blur-3xl pointer-events-none" />

          <div className="relative z-10 flex flex-col items-center text-center gap-6">
            <div className="w-full flex flex-col items-center space-y-3">
              <div className="text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.14em] text-[#B7F000]">
                TRANSFORM YOUR ORGANIZATION PROCESS &amp; OPERATIONS
              </div>
              <h2 className="w-full max-w-5xl mx-auto text-2xl sm:text-3xl lg:text-[34px] font-extrabold text-white tracking-tight leading-tight">
                Ready to outsource your Bookkeeping, Accounting &amp; payroll with total peace of mind And Confidence?
              </h2>
              <p className="w-full max-w-4xl mx-auto text-xs sm:text-sm lg:text-[15px] text-blue-100/90 leading-relaxed">
                Join leading African Leaders and MSME Organizations who trust MsmeBooks for precision in Bookkeeping, Accounting, payroll, Tax and compliant statutory operations, and human Resource backed with professional expertise and intelligent technology.
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-center gap-3.5 pt-1">
              <button
                type="button"
                onClick={() => setIsExpertModalOpen(true)}
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#A3E635] hover:bg-[#B7F000] text-slate-950 font-extrabold text-xs sm:text-sm shadow-lg shadow-lime-400/20 transition-all cursor-pointer whitespace-nowrap"
              >
                <span>Talk To an Expert!</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setIsConsultationModalOpen(true)}
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-white/12 hover:bg-white/20 text-white border border-white/25 font-bold text-xs sm:text-sm transition-all cursor-pointer whitespace-nowrap"
              >
                <Calendar className="w-4 h-4 text-[#B7F000]" />
                <span>Book Free Consultation</span>
              </button>

              <a
                href={WHATSAPP_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-xl bg-[#25D366]/15 hover:bg-[#25D366] text-[#86EFAC] hover:text-slate-950 border border-[#25D366]/45 font-bold text-xs sm:text-sm transition-all whitespace-nowrap"
              >
                <MessageCircle className="w-4 h-4" />
                <span>Book WhatsApp Consultation</span>
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Main 4-Column Footer Directory */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-4 pb-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 pb-12 border-b border-slate-800/80">
          {/* Column 1: Brand Info, Regional Hubs, Contacts & Socials */}
          <div className="lg:col-span-4 space-y-5">
            <a href="/" className="inline-flex items-center w-fit">
              <MsmeLogo size="md" surface="dark" />
            </a>

            <p className="text-slate-400 text-xs sm:text-[13px] leading-relaxed max-w-sm">
              MsmeBooks is an innovative, Modern, cloud-based business management platform built to simplify accounting, point of sale (POS), inventory, Fixed Asset, and everyday business operations. We empower micro, small, and medium-sized enterprises with intelligent, accessible, and scalable technology to operate efficiently, make informed decisions, and grow with confidence.
            </p>

            <div className="space-y-2.5 text-xs text-slate-300 pt-1">
              <div className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-[#84CC16] shrink-0 mt-0.5" />
                <span>Regional Hubs: Lagos · Nairobi · Accra · Johannesburg · US</span>
              </div>

              <div className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 text-[#84CC16] shrink-0 mt-0.5" />
                <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                  <a
                    href="mailto:support@msmebooks.org"
                    className="hover:text-white transition-colors"
                  >
                    support@msmebooks.org
                  </a>
                  <span className="text-slate-500">·</span>
                  <a
                    href="mailto:outsourcing@msmebooks.org"
                    className="hover:text-white transition-colors"
                  >
                    outsourcing@msmebooks.org
                  </a>
                </div>
              </div>

              <div className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-[#84CC16] shrink-0" />
                <a href={`tel:+${OFFICIAL_WHATSAPP_DIGITS}`} className="hover:text-white transition-colors">
                  {OFFICIAL_WHATSAPP_DISPLAY}
                </a>
              </div>

              <div className="flex items-center gap-2.5">
                <MessageCircle className="w-4 h-4 text-[#25D366] shrink-0" />
                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-emerald-300 hover:text-[#B7F000] font-semibold transition-colors"
                >
                  WhatsApp Direct Consultation
                </a>
              </div>

              <div className="flex items-center gap-2.5 pt-0.5">
                <span className="w-2.5 h-2.5 rounded-full bg-[#84CC16] shrink-0 ml-0.5" />
                <span>
                  Website:{' '}
                  <a
                    href="https://www.msmebooks.org"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-white font-bold hover:text-[#B7F000] transition-colors"
                  >
                    www.msmebooks.org
                  </a>
                </span>
              </div>
            </div>

            {/* Social Links */}
            <div className="flex items-center gap-2.5 pt-2">
              <a
                href="https://twitter.com/msmebooks"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="MsmeBooks Twitter"
                className="w-9 h-9 rounded-xl bg-slate-900/90 hover:bg-[#0866FF] border border-slate-800 hover:border-[#0866FF] text-slate-300 hover:text-white flex items-center justify-center transition-colors"
              >
                <Twitter className="w-4 h-4" />
              </a>
              <a
                href="https://www.linkedin.com/company/msmebooks"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="MsmeBooks LinkedIn"
                className="w-9 h-9 rounded-xl bg-slate-900/90 hover:bg-[#0866FF] border border-slate-800 hover:border-[#0866FF] text-slate-300 hover:text-white flex items-center justify-center transition-colors"
              >
                <Linkedin className="w-4 h-4" />
              </a>
              <a
                href="https://instagram.com"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="MsmeBooks Instagram"
                className="w-9 h-9 rounded-xl bg-slate-900/90 hover:bg-[#0866FF] border border-slate-800 hover:border-[#0866FF] text-slate-300 hover:text-white flex items-center justify-center transition-colors"
              >
                <Instagram className="w-4 h-4" />
              </a>
              <a
                href="https://www.facebook.com/msmebooks"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="MsmeBooks Facebook"
                className="w-9 h-9 rounded-xl bg-slate-900/90 hover:bg-[#0866FF] border border-slate-800 hover:border-[#0866FF] text-slate-300 hover:text-white flex items-center justify-center transition-colors"
              >
                <Facebook className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Column 2: PRODUCTS */}
          <div className="lg:col-span-3 space-y-3.5">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-white">
              PRODUCTS
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              {PRODUCTS_LINKS.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    className="hover:text-[#B7F000] transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: BUSINESS TOOLS */}
          <div className="lg:col-span-3 space-y-3.5">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-white">
              BUSINESS TOOLS
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              {BUSINESS_TOOLS_LINKS.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    className="hover:text-[#B7F000] transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: COMPANY */}
          <div className="lg:col-span-2 space-y-3.5">
            <h4 className="text-xs font-extrabold uppercase tracking-wider text-white">
              COMPANY
            </h4>
            <ul className="space-y-2 text-xs text-slate-400">
              {COMPANY_LINKS.map((item) => (
                <li key={item.label}>
                  <a
                    href={item.href}
                    className="hover:text-[#B7F000] transition-colors"
                  >
                    {item.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Section 5: Supported Pan-African Hubs, Currency, Appearance, Certifications & Compliance */}
        <div className="py-7 space-y-6 border-b border-slate-800/80">
          {/* Supported Pan-African Hubs */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
            <span className="text-xs font-bold text-slate-200 shrink-0">
              Supported Pan-African Accounting &amp; Payroll Hubs:
            </span>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] text-slate-400">
              {PAN_AFRICAN_HUBS.map((hub) => (
                <span key={hub.code} className="inline-flex items-center gap-1.5">
                  <span className="font-mono font-bold text-slate-300">{hub.code}</span>
                  <span>{hub.label}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Currency, Appearance Toggle & Security Badges */}
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pt-2 border-t border-slate-800/60">
            <div className="flex flex-wrap items-center gap-4">
              {/* Currency Selector */}
              <div className="flex items-center gap-2" data-no-translate="true" data-no-currency-convert="true">
                <Coins className="w-3.5 h-3.5 text-[#84CC16]" />
                <span className="text-xs font-semibold text-slate-300">Currency:</span>
                <select
                  aria-label="Footer currency selector"
                  value={currency}
                  onChange={(e) => handleCurrencyChange(e.target.value as GlobalCurrencyCode)}
                  className="px-3 py-1.5 rounded-full bg-slate-900 border border-slate-700 text-xs font-bold text-white focus:outline-none focus:border-[#0866FF] cursor-pointer"
                >
                  {FOOTER_CURRENCIES.map((c) => (
                    <option key={c.code} value={c.code}>
                      {c.prefix} {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <span className="hidden sm:inline-block w-px h-5 bg-slate-800" />

              {/* Appearance Light/Dark Toggle */}
              <div className="flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-[#84CC16]" />
                <span className="text-xs font-semibold text-slate-300">Appearance:</span>
                <div className="inline-flex items-center p-0.5 rounded-xl bg-slate-900 border border-slate-700">
                  <button
                    type="button"
                    onClick={() => handleSetTheme(false)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      !isDark
                        ? 'bg-white text-slate-950 shadow-xs'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Sun className="w-3.5 h-3.5 text-amber-500" />
                    <span>Light</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSetTheme(true)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      isDark
                        ? 'bg-[#0866FF] text-white shadow-xs'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    <Moon className="w-3.5 h-3.5" />
                    <span>Dark</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Security Certifications */}
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 text-[11px] font-semibold text-slate-300">
              <span>ISO 27001 Certified</span>
              <span className="text-slate-600">•</span>
              <span>256-Bit SSL Encrypted</span>
              <span className="text-slate-600">•</span>
              <span>GDPR &amp; Statutory Audit Ready</span>
              <span className="text-slate-600">•</span>
              <span>SOC 2 Type II</span>
            </div>
          </div>

          {/* Compliance Standard Notice */}
          <div className="p-4 rounded-2xl bg-slate-900/70 border border-slate-800 flex items-start gap-3">
            <ShieldCheck className="w-4 h-4 text-[#84CC16] shrink-0 mt-0.5" />
            <p className="text-[11px] sm:text-xs text-slate-400 leading-relaxed">
              <strong className="text-slate-200">Compliance Standard Notice:</strong> MsmeBooks helps organizations organize, monitor and manage accounting, bookkeeping, POS, inventory, tax and payroll processes to support their compliance responsibilities. Local tax regulations, statutory contributions, and accounting policies are administered in accordance with approved jurisdictional frameworks.
            </p>
          </div>
        </div>

        {/* Copyright & Legal Links Row */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-400">
          <p className="text-slate-300 font-medium text-center sm:text-left">
            @2026 MsmeBooks. All Rights Reserved Trade Mark of NextSoft-Group
          </p>

          <div className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1.5">
            <a href="/privacy-policy" className="hover:text-white transition-colors">
              Privacy Policy
            </a>
            <span className="text-slate-700">·</span>
            <a href="/terms-and-conditions" className="hover:text-white transition-colors">
              Terms &amp; Conditions
            </a>
            <span className="text-slate-700">·</span>
            <a href="/refund-policy" className="hover:text-white transition-colors">
              Refund Policy
            </a>
            <span className="text-slate-700">·</span>
            <a href="/contact-us" className="hover:text-white transition-colors">
              Security &amp; Trust
            </a>
          </div>
        </div>
      </div>

      {/* Interactive Talk To An Expert Modal (2 Tabs: Software & Advisory / Fully Managed Outsourcing) */}
      <ExpertConsultationModal
        isOpen={isExpertModalOpen}
        onClose={() => setIsExpertModalOpen(false)}
      />

      {/* Interactive Book Free Consultation Modal (Outsourcing Services & Consultation Form) */}
      {isConsultationModalOpen && (
        <Suspense fallback={null}>
          <LazyOutsourcingConsultationBundle
            isOpen={isConsultationModalOpen}
            onClose={() => setIsConsultationModalOpen(false)}
            currencyCode={currency}
          />
        </Suspense>
      )}
    </footer>
  );
};
