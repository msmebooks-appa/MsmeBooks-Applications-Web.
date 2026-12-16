import React, { useEffect, useState } from 'react';
import { broadcastGlobalCurrency, broadcastGlobalLanguage } from './globalSync';
import { openSupportModal } from './supportModalBus';
import { buildOfficialWhatsAppUrl } from './contactConfig';
import {
  Phone,
  Wifi,
  WifiOff,
  Globe,
  Moon,
  Sun,
  Settings,
  ShieldCheck,
  ExternalLink,
  FileText,
  MessageCircle,
  Building2,
  Users,
  LayoutGrid,
  Coins,
  ChevronDown,
  Store,
  Headphones,
} from 'lucide-react';

interface PageTopBarProps {
  routeId: string | null;
  onNavigate: (to: string) => void;
}

const LANGUAGES = [
  { code: 'EN', country: 'GB', name: 'English' },
  { code: 'FR', country: 'FR', name: 'Français' },
  { code: 'PT', country: 'PT', name: 'Português' },
  { code: 'ES', country: 'ES', name: 'Español' },
];

const CURRENCIES = [
  { code: 'USD', symbol: '$', country: 'US' },
  { code: 'NGN', symbol: '₦', country: 'NG' },
  { code: 'KES', symbol: 'KSh', country: 'KE' },
  { code: 'EUR', symbol: '€', country: 'EU' },
  { code: 'GBP', symbol: '£', country: 'GB' },
];

const COUNTRIES = [
  { code: 'NG', name: 'Nigeria', currency: 'NGN' },
  { code: 'KE', name: 'Kenya', currency: 'KES' },
  { code: 'GH', name: 'Ghana', currency: 'GHS' },
  { code: 'ZA', name: 'South Africa', currency: 'ZAR' },
  { code: 'RW', name: 'Rwanda', currency: 'RWF' },
  { code: 'UG', name: 'Uganda', currency: 'UGX' },
];

export const PageTopBar: React.FC<PageTopBarProps> = ({ routeId, onNavigate }) => {
  const [isOnline, setIsOnline] = useState<boolean>(() =>
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [isSimOffline, setIsSimOffline] = useState<boolean>(false);
  const [isDark, setIsDark] = useState<boolean>(() =>
    typeof document !== 'undefined' && document.documentElement.classList.contains('dark')
  );
  const [language, setLanguage] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('msmebooks-language')?.toUpperCase();
      if (saved && LANGUAGES.some((l) => l.code === saved)) return saved;
    }
    return 'EN';
  });
  const [currency, setCurrency] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('msmebooks-currency')?.toUpperCase();
      if (saved && CURRENCIES.some((c) => c.code === saved)) return saved;
    }
    return 'NGN';
  });
  const [faqCurrency, setFaqCurrency] = useState<string>(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('msmebooks-currency')?.toUpperCase();
      if (saved && CURRENCIES.some((c) => c.code === saved)) return saved;
    }
    return 'USD';
  });
  const [countryCode, setCountryCode] = useState<string>('NG');

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    const onSimOffline = (e: Event) => {
      setIsSimOffline(Boolean((e as CustomEvent<boolean>).detail));
    };
    const onTheme = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      setIsDark(detail === 'dark');
    };
    const onLanguage = (e: Event) => {
      const code = String((e as CustomEvent<string>).detail || '').toUpperCase();
      if (LANGUAGES.some((l) => l.code === code)) setLanguage(code);
    };
    const onCurrency = (e: Event) => {
      const code = String((e as CustomEvent<string>).detail || '').toUpperCase();
      if (CURRENCIES.some((c) => c.code === code)) {
        setCurrency(code);
        setFaqCurrency(code);
      }
    };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('msme:offline-simulation', onSimOffline);
    window.addEventListener('msme:theme', onTheme);
    window.addEventListener('msme:language', onLanguage);
    window.addEventListener('msme:currency', onCurrency);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('msme:offline-simulation', onSimOffline);
      window.removeEventListener('msme:theme', onTheme);
      window.removeEventListener('msme:language', onLanguage);
      window.removeEventListener('msme:currency', onCurrency);
    };
  }, []);

  const toggleTheme = () => {
    const next = !isDark;
    setIsDark(next);
    if (next) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('msmebooks-theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('msmebooks-theme', 'light');
    }
    window.dispatchEvent(new CustomEvent('msme:theme', { detail: next ? 'dark' : 'light' }));
  };

  const changeLanguage = (code: string) => {
    setLanguage(code);
    broadcastGlobalLanguage(code.toLowerCase());
  };

  const changeCurrency = (code: string) => {
    setCurrency(code);
    setFaqCurrency(code);
    broadcastGlobalCurrency(code);
  };

  const effectiveOnline = isOnline && !isSimOffline;
  const selectedLang = LANGUAGES.find((l) => l.code === language) || LANGUAGES[0];
  const selectedCurr = CURRENCIES.find((c) => c.code === currency) || CURRENCIES[1];
  const selectedCountry = COUNTRIES.find((c) => c.code === countryCode) || COUNTRIES[0];

  const renderTopbarCurrencyLang = (light = false) => (
    <>
      <label
        className={`${light ? 'msme-tb-pill-light' : 'msme-tb-pill msme-tb-pill-blue'} msme-tb-select-wrap`}
        data-no-translate="true"
        data-no-currency-convert="true"
        title="Select Currency"
      >
        <span className={light ? 'msme-tb-code-slate' : 'msme-tb-code-muted'}>{selectedCurr.country}</span>
        <select
          aria-label="Currency"
          value={currency}
          onChange={(e) => changeCurrency(e.target.value)}
          className={light ? 'msme-tb-select-dark' : 'msme-tb-select'}
        >
          {CURRENCIES.map((c) => (
            <option key={c.code} value={c.code}>{c.code}</option>
          ))}
        </select>
      </label>

      <label
        className={`${light ? 'msme-tb-pill-light' : 'msme-tb-pill msme-tb-pill-blue'} msme-tb-select-wrap`}
        data-no-translate="true"
        data-no-currency-convert="true"
        title="Select Language"
      >
        <span className={light ? 'msme-tb-code-slate' : 'msme-tb-code-muted'}>{selectedLang.country}</span>
        <select
          aria-label="Language"
          value={language}
          onChange={(e) => changeLanguage(e.target.value)}
          className={light ? 'msme-tb-select-dark' : 'msme-tb-select'}
        >
          {LANGUAGES.map((l) => (
            <option key={l.code} value={l.code}>{l.code}</option>
          ))}
        </select>
      </label>
    </>
  );

  const renderOnlinePill = (light = false) => (
    <span
      className={light ? 'msme-tb-pill-light' : 'msme-tb-pill msme-tb-pill-blue'}
      title={effectiveOnline ? 'Cloud sync connected' : 'Offline mode active'}
    >
      <span className={`msme-tb-dot ${effectiveOnline ? 'msme-tb-dot-emerald' : 'msme-tb-dot-amber'}`} />
      <span>{effectiveOnline ? 'Online' : 'Offline'}</span>
    </span>
  );

  if (!routeId) return null;

  /* 1. FAQ */
  if (routeId === 'faq') {
    return (
      <div id="msme-page-topbar" className="msme-tb msme-tb-faq" role="region" aria-label="FAQ utility bar">
        <div className="msme-tb-inner">
          <div className="msme-tb-group msme-tb-info">
            <span className="msme-tb-dot msme-tb-dot-lime" />
            <span className="msme-tb-lime-bold">Pan-African Business Cloud</span>
            <span className="msme-tb-sep msme-tb-desc-sep">·</span>
            <span className="msme-tb-desc">Accounting, POS, Multi-Branch, Inventory &amp; All-in-One Cloud SaaS for Africa &amp; Global Commerce</span>
          </div>

          <div className="msme-tb-group msme-tb-controls msme-tb-right">
            <button
              type="button"
              onClick={() => openSupportModal({ source: 'faq', enquiryType: 'Help Center & FAQ Support' })}
              className="msme-tb-link-btn"
            >
              <Headphones size={13} className="msme-tb-icon-lime" />
              <span>Support</span>
            </button>
            <span className="msme-tb-sep">|</span>
            {renderTopbarCurrencyLang(false)}
            {renderOnlinePill(false)}
            <button type="button" onClick={toggleTheme} className="msme-tb-pill msme-tb-pill-blue msme-tb-btn">
              {isDark ? <Sun size={12} /> : <Moon size={12} />}
              <span>{isDark ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* 2. Contact Us */
  if (routeId === 'contact') {
    return (
      <div id="msme-page-topbar" className="msme-tb msme-tb-contact" role="region" aria-label="Contact utility bar">
        <div className="msme-tb-inner">
          <div className="msme-tb-group msme-tb-info">
            <span className="msme-tb-lime-bold">Pan-African Business Cloud</span>
            <span className="msme-tb-sep msme-tb-desc-sep">·</span>
            <span className="msme-tb-desc">Accounting, POS, Multi-Branch, Inventory &amp; All-In-Business Apps across 20+ African Markets.</span>
          </div>

          <div className="msme-tb-group msme-tb-controls msme-tb-right">
            <button
              type="button"
              onClick={() => openSupportModal({ source: 'contact', enquiryType: 'Sales & Support Desk' })}
              className="msme-tb-link-btn"
            >
              <Headphones size={13} className="msme-tb-icon-lime" />
              <span>Support</span>
            </button>
            <span className="msme-tb-sep">|</span>
            {renderTopbarCurrencyLang(false)}
            {renderOnlinePill(false)}
            <button type="button" onClick={toggleTheme} className="msme-tb-pill msme-tb-pill-blue msme-tb-btn">
              {isDark ? <Sun size={12} /> : <Moon size={12} />}
              <span>{isDark ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* 2b. About Us */
  if (routeId === 'about-us') {
    return (
      <div id="msme-page-topbar" className="msme-tb msme-tb-default" role="region" aria-label="About Us utility bar">
        <div className="msme-tb-inner">
          <div className="msme-tb-group msme-tb-info">
            <ShieldCheck size={14} className="msme-tb-icon-lime" />
            <span className="msme-tb-lime-bold">MsmeBooks Pan-African Cloud Software</span>
            <span className="msme-tb-sep msme-tb-desc-sep">•</span>
            <span className="msme-tb-desc">Accounting, POS, Multi-Branch &amp; Inventory Suites &amp; All-In-Business Apps.</span>
          </div>

          <div className="msme-tb-group msme-tb-controls msme-tb-right">
            <button
              type="button"
              onClick={() => openSupportModal({ source: 'about-us', enquiryType: 'General Enquiry' })}
              className="msme-tb-link-btn"
            >
              <Headphones size={13} className="msme-tb-icon-lime" />
              <span>Support</span>
            </button>
            <span className="msme-tb-sep">|</span>
            {renderTopbarCurrencyLang(false)}
            {renderOnlinePill(false)}
            <button type="button" onClick={toggleTheme} className="msme-tb-pill msme-tb-pill-blue msme-tb-btn">
              {isDark ? <Sun size={12} /> : <Moon size={12} />}
              <span>{isDark ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* 2c. News & Events (Blog) */
  if (routeId === 'blog') {
    return (
      <div id="msme-page-topbar" className="msme-tb msme-tb-default" role="region" aria-label="News and Events utility bar">
        <div className="msme-tb-inner">
          <div className="msme-tb-group msme-tb-info">
            <ShieldCheck size={14} className="msme-tb-icon-lime" />
            <span className="msme-tb-lime-bold">MsmeBooks Pan-African Cloud Software</span>
            <span className="msme-tb-sep msme-tb-desc-sep">•</span>
            <span className="msme-tb-desc">Accounting, POS, Multi-Branch, Inventory &amp; All-In-Business Apps across 20+ African Markets.</span>
          </div>

          <div className="msme-tb-group msme-tb-controls msme-tb-right">
            <button
              type="button"
              onClick={() => openSupportModal({ source: 'news-and-events', enquiryType: 'News, Media & Support' })}
              className="msme-tb-link-btn"
            >
              <Headphones size={13} className="msme-tb-icon-lime" />
              <span>Support</span>
            </button>
            <span className="msme-tb-sep">|</span>
            {renderTopbarCurrencyLang(false)}
            {renderOnlinePill(false)}
            <button type="button" onClick={toggleTheme} className="msme-tb-pill msme-tb-pill-blue msme-tb-btn">
              {isDark ? <Sun size={12} /> : <Moon size={12} />}
              <span>{isDark ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* 2d. Use Cases & Success Stories */
  if (routeId === 'use-cases') {
    return (
      <div id="msme-page-topbar" className="msme-tb msme-tb-default" role="region" aria-label="Use cases utility bar">
        <div className="msme-tb-inner">
          <div className="msme-tb-group msme-tb-info">
            <ShieldCheck size={14} className="msme-tb-icon-lime" />
            <span className="msme-tb-lime-bold">MsmeBooks Pan-African Cloud Software</span>
            <span className="msme-tb-sep msme-tb-desc-sep">•</span>
            <span className="msme-tb-desc">Accounting, POS, Multi-Branch, Inventory &amp; All-In-Business Apps across 20+ African Markets.</span>
          </div>

          <div className="msme-tb-group msme-tb-controls msme-tb-right">
            <button
              type="button"
              onClick={() => openSupportModal({ source: 'use-cases', enquiryType: 'Industry Solutions & Support' })}
              className="msme-tb-link-btn"
            >
              <Headphones size={13} className="msme-tb-icon-lime" />
              <span>Support</span>
            </button>
            <span className="msme-tb-sep">|</span>
            {renderTopbarCurrencyLang(false)}
            {renderOnlinePill(false)}
            <button type="button" onClick={toggleTheme} className="msme-tb-pill msme-tb-pill-blue msme-tb-btn">
              {isDark ? <Sun size={12} /> : <Moon size={12} />}
              <span>{isDark ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* 3. Partner Ecosystem */
  if (routeId === 'partners') {
    return (
      <div id="msme-page-topbar" className="msme-tb msme-tb-partner" role="region" aria-label="Partner announcement bar">
        <div className="msme-tb-inner">
          <div className="msme-tb-group msme-tb-info">
            <span className="msme-tb-lime-bold">Pan-African MSME Partner Program:</span>
            <span className="msme-tb-desc msme-tb-partner-offer">Earn Up to 15% - 40% Recurring Revenue Share</span>
          </div>

          <div className="msme-tb-group msme-tb-controls msme-tb-right">
            <span className="msme-tb-partner-regions">
              <Globe size={13} className="msme-tb-icon-lime" />
              <span className="msme-tb-muted-light">Nigeria • Kenya • Ghana • Rwanda • South Africa • Tanzania • USA</span>
              <span className="msme-tb-sep">|</span>
            </span>
            <button
              type="button"
              onClick={() => openSupportModal({ source: 'partners', enquiryType: 'Partner & Reseller Support' })}
              className="msme-tb-link-btn"
            >
              <Headphones size={12} className="msme-tb-icon-lime" />
              <span>Partner Support</span>
            </button>
            <span className="msme-tb-sep">|</span>
            {renderTopbarCurrencyLang(false)}
            {renderOnlinePill(false)}
            <button type="button" onClick={toggleTheme} className="msme-tb-pill msme-tb-pill-blue msme-tb-btn">
              {isDark ? <Sun size={12} /> : <Moon size={12} />}
              <span>{isDark ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* 4. Partner Registry */
  if (routeId === 'partner-registry') {
    return (
      <div id="msme-page-topbar" className="msme-tb msme-tb-light" role="region" aria-label="Partner registry utility bar">
        <div className="msme-tb-inner">
          <div className="msme-tb-group">
            <span className="msme-tb-badge-registry">
              <span className="msme-tb-dot msme-tb-dot-lime" />
              Global Registry 2026
            </span>
            <span className="msme-tb-text-slate">
              Official MsmeBooks Certified Ecosystem for Accounting, POS &amp; Multi-Branch Business Technology
            </span>
          </div>

          <div className="msme-tb-group">
            <a href="tel:+2349158482622" className="msme-tb-link-dark">
              <Phone size={13} className="msme-tb-icon-green" />
              <span>+234 915 848 2622</span>
            </a>
            <span className="msme-tb-sep-dark">|</span>
            <a href="https://www.msmebooks.org" target="_blank" rel="noreferrer" className="msme-tb-link-dark">
              <span>www.msmebooks.org</span>
              <ExternalLink size={12} />
            </a>
            <span className="msme-tb-sep-dark">|</span>
            {renderTopbarCurrencyLang(true)}
            {renderOnlinePill(true)}
            <button type="button" onClick={toggleTheme} className="msme-tb-pill-light msme-tb-btn">
              {isDark ? <Sun size={12} /> : <Moon size={12} />}
              <span>{isDark ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* 5. Privacy Policy */
  if (routeId === 'privacy-policy') {
    return (
      <div id="msme-page-topbar" className="msme-tb msme-tb-privacy" role="region" aria-label="Privacy utility bar">
        <div className="msme-tb-inner">
          <div className="msme-tb-group">
            <span className="msme-tb-dot msme-tb-dot-lime" />
            <span className="msme-tb-strong">Official Pan-African &amp; Global SaaS Data Privacy Governance &amp; Trust Center</span>
            <span className="msme-tb-sep">·</span>
            <span className="msme-tb-muted-light">Nigeria Data Protection Act (NDPA 2023) Aligned</span>
          </div>

          <div className="msme-tb-group">
            <a href="tel:+2349158482622" className="msme-tb-link">
              <Phone size={13} className="msme-tb-icon-lime" />
              <span>+2349158482622</span>
            </a>
            <span className="msme-tb-sep">·</span>
            <a href="https://www.msmebooks.org" target="_blank" rel="noreferrer" className="msme-tb-link">
              <span>www.msmebooks.org</span>
              <ExternalLink size={12} />
            </a>
            <span className="msme-tb-sep">|</span>
            {renderTopbarCurrencyLang(false)}
            {renderOnlinePill(false)}
            <button type="button" onClick={toggleTheme} className="msme-tb-pill msme-tb-pill-blue msme-tb-btn">
              {isDark ? <Sun size={12} /> : <Moon size={12} />}
              <span>{isDark ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* 6. Pricing */
  if (routeId === 'pricing') {
    return (
      <div id="msme-page-topbar" className="msme-tb msme-tb-pricing" role="region" aria-label="Pricing utility bar">
        <div className="msme-tb-inner">
          <div className="msme-tb-group">
            <ShieldCheck size={14} className="msme-tb-icon-lime" />
            <span className="msme-tb-lime-bold">Pan-African Cloud Architecture</span>
            <span className="msme-tb-sep">•</span>
            <span>Over 15,000+ African SMEs Trust MsmeBooks</span>
            <span className="msme-tb-sep">•</span>
            <span className="msme-tb-badge-fx">
              <span className="msme-tb-dot msme-tb-dot-emerald" />
              Real-Time Public FX Active
            </span>
          </div>

          <div className="msme-tb-group msme-tb-controls msme-tb-right">
            <button
              type="button"
              onClick={() => openSupportModal({ source: 'pricing', enquiryType: 'Pricing & Subscriptions' })}
              className="msme-tb-link-btn"
            >
              <Headphones size={13} className="msme-tb-icon-lime" />
              <span>Support</span>
            </button>
            <span className="msme-tb-sep">|</span>
            {renderTopbarCurrencyLang(false)}
            {renderOnlinePill(false)}
            <button type="button" onClick={toggleTheme} className="msme-tb-pill msme-tb-pill-blue msme-tb-btn">
              {isDark ? <Sun size={12} /> : <Moon size={12} />}
              <span>{isDark ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* 7. Professional Services */
  if (routeId === 'professional-services') {
    return (
      <div id="msme-page-topbar" className="msme-tb msme-tb-prof" role="region" aria-label="Professional services utility bar">
        <div className="msme-tb-inner">
          <div className="msme-tb-group msme-tb-info">
            <span className="msme-tb-dot msme-tb-dot-green" />
            <span className="msme-tb-strong">Pan-African Business Services &amp; Verified Accounting Ecosystem</span>
          </div>

          <div className="msme-tb-group msme-tb-controls msme-tb-right">
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('msme:open-prof-toolkit'))}
              className="msme-tb-pill msme-tb-pill-slate msme-tb-btn"
            >
              <FileText size={12} />
              <span>SME Toolkit</span>
            </button>
            <a
              href={buildOfficialWhatsAppUrl('Hello MsmeBooks Professional Services, I would like to speak with a verified accounting or advisory specialist.')}
              target="_blank"
              rel="noreferrer"
              className="msme-tb-link msme-tb-lime-bold"
            >
              <MessageCircle size={13} />
              <span>Direct WhatsApp</span>
            </a>
            <span className="msme-tb-sep">|</span>
            {renderTopbarCurrencyLang(false)}
            {renderOnlinePill(false)}
            <button type="button" onClick={toggleTheme} className="msme-tb-pill msme-tb-pill-blue msme-tb-btn">
              {isDark ? <Sun size={12} /> : <Moon size={12} />}
              <span>{isDark ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* 8. Outsourcing */
  if (routeId === 'outsourcing') {
    return (
      <div id="msme-page-topbar" className="msme-tb msme-tb-outsourcing" role="region" aria-label="Outsourcing utility bar">
        <div className="msme-tb-inner">
          <div className="msme-tb-group msme-tb-info">
            <span className="msme-tb-dot msme-tb-dot-lime" />
            <span className="msme-tb-dark-bold">Pan-African &amp; Global Outsourcing Hub</span>
          </div>

          <div className="msme-tb-group msme-tb-controls msme-tb-right">
            <a
              href={buildOfficialWhatsAppUrl('Hello MsmeBooks Outsourcing Hub, I would like to discuss outsourced bookkeeping, accounting, and payroll services.')}
              target="_blank"
              rel="noreferrer"
              className="msme-tb-whatsapp-green"
            >
              <Phone size={13} />
              <span>WhatsApp Hotline</span>
            </a>
            <span className="msme-tb-sep-dark">|</span>
            {renderTopbarCurrencyLang(true)}
            {renderOnlinePill(true)}
            <button type="button" onClick={toggleTheme} className="msme-tb-pill-light msme-tb-btn">
              {isDark ? <Sun size={12} /> : <Moon size={12} />}
              <span>{isDark ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* 9. Apps Marketplace */
  if (routeId === 'apps-marketplace') {
    return (
      <div id="msme-page-topbar" className="msme-tb msme-tb-marketplace" role="region" aria-label="Marketplace utility bar">
        <div className="msme-tb-inner">
          <div className="msme-tb-group msme-tb-info">
            <span className="msme-tb-dot msme-tb-dot-lime" />
            <span className="msme-tb-lime-bold">MsmeBooks App Marketplace</span>
            <span className="msme-tb-sep msme-tb-desc-sep">•</span>
            <span className="msme-tb-desc">400+ Verified Cloud Add-Ons, Payment Gateways &amp; Integrations</span>
            <span className="msme-tb-sep msme-tb-desc-sep">•</span>
            <span className="msme-tb-badge-fx msme-tb-desc-sep">
              <span className="msme-tb-dot msme-tb-dot-emerald" />
              1-Click Cloud Sync Active
            </span>
          </div>

          <div className="msme-tb-group msme-tb-controls msme-tb-right">
            <a
              href={buildOfficialWhatsAppUrl('Hello MsmeBooks App Marketplace, I need help choosing verified add-ons and integrations.')}
              target="_blank"
              rel="noreferrer"
              className="msme-tb-link msme-tb-lime-bold"
            >
              <MessageCircle size={13} />
              <span>Direct WhatsApp</span>
            </a>
            <span className="msme-tb-sep">|</span>
            {renderTopbarCurrencyLang(false)}
            {renderOnlinePill(false)}
            <button type="button" onClick={toggleTheme} className="msme-tb-pill msme-tb-pill-blue msme-tb-btn">
              {isDark ? <Sun size={12} /> : <Moon size={12} />}
              <span>{isDark ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* 9b. Careers & Recruitment */
  if (routeId === 'careers') {
    return (
      <div id="msme-page-topbar" className="msme-tb msme-tb-default" role="region" aria-label="Careers and recruitment utility bar">
        <div className="msme-tb-inner">
          <div className="msme-tb-group msme-tb-info">
            <ShieldCheck size={14} className="msme-tb-icon-lime" />
            <span className="msme-tb-lime-bold">MsmeBooks Pan-African Cloud Software</span>
            <span className="msme-tb-sep msme-tb-desc-sep">•</span>
            <span className="msme-tb-desc">Payroll, Human Resources &amp; All-in-One Career &amp; Recruitment System for Africa &amp; Global Commerce</span>
          </div>

          <div className="msme-tb-group msme-tb-controls msme-tb-right">
            <button
              type="button"
              onClick={() => openSupportModal({ source: 'careers', enquiryType: 'Careers & Recruitment Support' })}
              className="msme-tb-link-btn"
            >
              <Headphones size={13} className="msme-tb-icon-lime" />
              <span>Support</span>
            </button>
            <span className="msme-tb-sep">|</span>
            {renderTopbarCurrencyLang(false)}
            {renderOnlinePill(false)}
            <button type="button" onClick={toggleTheme} className="msme-tb-pill msme-tb-pill-blue msme-tb-btn">
              {isDark ? <Sun size={12} /> : <Moon size={12} />}
              <span>{isDark ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* 9c. Training Academy */
  if (routeId === 'training') {
    return (
      <div id="msme-page-topbar" className="msme-tb msme-tb-default" role="region" aria-label="Training academy utility bar">
        <div className="msme-tb-inner">
          <div className="msme-tb-group msme-tb-info">
            <ShieldCheck size={14} className="msme-tb-icon-lime" />
            <span className="msme-tb-lime-bold">MsmeBooks Pan-African Cloud Software</span>
            <span className="msme-tb-sep msme-tb-desc-sep">•</span>
            <span className="msme-tb-desc">Empowering African &amp; Global Workforce</span>
          </div>

          <div className="msme-tb-group msme-tb-controls msme-tb-right">
            <a
              href={buildOfficialWhatsAppUrl('Hello MsmeBooks Training Academy, I would like information about courses and certification programs.')}
              target="_blank"
              rel="noreferrer"
              className="msme-tb-link msme-tb-lime-bold"
            >
              <MessageCircle size={13} />
              <span>Direct WhatsApp</span>
            </a>
            <span className="msme-tb-sep">|</span>
            {renderTopbarCurrencyLang(false)}
            {renderOnlinePill(false)}
            <button type="button" onClick={toggleTheme} className="msme-tb-pill msme-tb-pill-blue msme-tb-btn">
              {isDark ? <Sun size={12} /> : <Moon size={12} />}
              <span>{isDark ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* 10. Special Bulk Offers */
  if (routeId === 'special-bulk-offers') {
    return (
      <div id="msme-page-topbar" className="msme-tb msme-tb-bulk" role="region" aria-label="Special bulk offers utility bar">
        <div className="msme-tb-inner">
          <div className="msme-tb-group msme-tb-info">
            <span className="msme-tb-badge-new">SPECIAL BULK OFFER</span>
            <span className="msme-tb-lime-bold">Up to 40% Bundle Savings</span>
            <span className="msme-tb-sep msme-tb-desc-sep">•</span>
            <span className="msme-tb-desc">Accounting, POS, Multi-Branch &amp; Inventory Suite &amp; All-In-Business Apps.</span>
          </div>

          <div className="msme-tb-group msme-tb-controls msme-tb-right">
            <button
              type="button"
              onClick={() => openSupportModal({ source: 'special-bulk-offers', enquiryType: 'Special Bulk Offers & Bundles' })}
              className="msme-tb-link-btn"
            >
              <Headphones size={13} className="msme-tb-icon-lime" />
              <span>Support</span>
            </button>
            <span className="msme-tb-sep">|</span>
            {renderTopbarCurrencyLang(false)}
            {renderOnlinePill(false)}
            <button type="button" onClick={toggleTheme} className="msme-tb-pill msme-tb-pill-blue msme-tb-btn">
              {isDark ? <Sun size={12} /> : <Moon size={12} />}
              <span>{isDark ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* 11. Themes & Templates Marketplace */
  if (routeId === 'themes-marketplace') {
    return (
      <div id="msme-page-topbar" className="msme-tb msme-tb-themes" role="region" aria-label="Themes marketplace utility bar">
        <div className="msme-tb-inner">
          <div className="msme-tb-group msme-tb-info">
            <span className="msme-tb-strong">Integrated with MsmeBooks Accounting &amp; POS, Themes &amp; Templates ecosystem</span>
            <span className="msme-tb-sep msme-tb-desc-sep">•</span>
            <span className="msme-tb-desc">Direct 1-Click Installation</span>
          </div>

          <div className="msme-tb-group msme-tb-controls msme-tb-right">
            {renderOnlinePill(false)}
            <span className="msme-tb-sep">|</span>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('msme:open-themes-partner-onboarding'))}
              className="msme-tb-link-btn"
            >
              <Store size={13} className="msme-tb-icon-lime" />
              <span>Become a Vendor</span>
            </button>
            <span className="msme-tb-sep">|</span>
            <button
              type="button"
              onClick={() => window.dispatchEvent(new CustomEvent('msme:open-themes-support'))}
              className="msme-tb-link-btn"
            >
              <span>Docs &amp; Support</span>
            </button>
            <span className="msme-tb-sep">|</span>
            {renderTopbarCurrencyLang(false)}
            <button type="button" onClick={toggleTheme} className="msme-tb-pill msme-tb-pill-blue msme-tb-btn">
              {isDark ? <Sun size={12} /> : <Moon size={12} />}
              <span>{isDark ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* 12. Year-End Service */
  if (routeId === 'year-end-service') {
    return (
      <div id="msme-page-topbar" className="msme-tb msme-tb-yearend" role="region" aria-label="Year-end service utility bar">
        <div className="msme-tb-inner">
          <div className="msme-tb-group">
            <span className="msme-tb-dot msme-tb-dot-lime" />
            <span className="msme-tb-lime-bold">Year-End Account Closure &amp; Tax Preparation</span>
            <span className="msme-tb-sep">•</span>
            <span>Guided 5-Step Closing Pipeline &amp; Statutory Compliance</span>
          </div>

          <div className="msme-tb-group">
            <a href="tel:+2349158482622" className="msme-tb-link">
              <Phone size={13} className="msme-tb-icon-lime" />
              <strong>Audit Desk: +234 915 848 2622</strong>
            </a>
            <span className="msme-tb-sep">|</span>
            {renderTopbarCurrencyLang(false)}
            {renderOnlinePill(false)}
            <button type="button" onClick={toggleTheme} className="msme-tb-pill msme-tb-pill-blue msme-tb-btn">
              {isDark ? <Sun size={12} /> : <Moon size={12} />}
              <span>{isDark ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* 13. PayTerminal */
  if (routeId === 'pay-terminal') {
    return (
      <div id="msme-page-topbar" className="msme-tb msme-tb-pricing" role="region" aria-label="PayTerminal utility bar">
        <div className="msme-tb-inner">
          <div className="msme-tb-group">
            <span className="msme-tb-dot msme-tb-dot-lime" />
            <span className="msme-tb-strong">MsmeBooks Universal Payment &amp; POS Terminal Ecosystem</span>
            <span className="msme-tb-sep">|</span>
            <span className="msme-tb-badge-fx">
              <ShieldCheck size={12} className="msme-tb-icon-lime" />
              PCI PTS 6.x &amp; Smart Gateway Orchestration
            </span>
          </div>

          <div className="msme-tb-group msme-tb-controls msme-tb-right">
            <button
              type="button"
              onClick={() => openSupportModal({ source: 'pay-terminal', enquiryType: 'PayTerminal Hardware Support' })}
              className="msme-tb-link-btn"
            >
              <Headphones size={13} className="msme-tb-icon-lime" />
              <span>Support</span>
            </button>
            <span className="msme-tb-sep">|</span>
            {renderTopbarCurrencyLang(false)}
            {renderOnlinePill(false)}
            <button type="button" onClick={toggleTheme} className="msme-tb-pill msme-tb-pill-blue msme-tb-btn">
              {isDark ? <Sun size={12} /> : <Moon size={12} />}
              <span>{isDark ? 'Light' : 'Dark'}</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  /* 14. Default utility topbar (Home & all other pages) */
  return (
    <div id="msme-page-topbar" className="msme-tb msme-tb-default" role="region" aria-label="MsmeBooks utility topbar">
      <div className="msme-tb-inner">
        <div className="msme-tb-group msme-tb-info">
          <ShieldCheck size={14} className="msme-tb-icon-lime" />
          <span className="msme-tb-lime-bold">MsmeBooks Pan-African Cloud Software</span>
          <span className="msme-tb-sep msme-tb-desc-sep">•</span>
          <span className="msme-tb-desc">Accounting, E-Invoicing, POS, Inventory, Payroll &amp; HR Platform</span>
        </div>

        <div className="msme-tb-group msme-tb-controls msme-tb-right">
          <button
            type="button"
            onClick={() => openSupportModal({ source: routeId || 'home', enquiryType: 'Technical & Software Support' })}
            className="msme-tb-link-btn"
          >
            <Headphones size={13} className="msme-tb-icon-lime" />
            <span>Support</span>
          </button>
          <span className="msme-tb-sep">|</span>
          {renderTopbarCurrencyLang(false)}
          {renderOnlinePill(false)}
          <button type="button" onClick={toggleTheme} className="msme-tb-pill msme-tb-pill-blue msme-tb-btn">
            {isDark ? <Sun size={12} /> : <Moon size={12} />}
            <span>{isDark ? 'Light' : 'Dark'}</span>
          </button>
        </div>
      </div>
    </div>
  );
};
