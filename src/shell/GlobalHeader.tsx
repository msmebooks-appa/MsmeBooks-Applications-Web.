import React, { useEffect, useRef, useState } from 'react';
import { broadcastGlobalCurrency, broadcastGlobalLanguage } from './globalSync';
import {
  CalendarDays,
  Check,
  ChevronDown,
  Globe,
  Menu,
  Moon,
  Sun,
  Wifi,
  WifiOff,
  X,
  ArrowRight,
  Building2,
  Briefcase,
  Scale,
  CheckCircle2,
} from 'lucide-react';

interface GlobalHeaderProps {
  currentPath: string;
  onNavigate: (to: string) => void;
}

const INDUSTRIES_LIST = [
  { label: 'Hotel & Apartment', path: '/use-cases-success-stories' },
  { label: 'Restaurant & Bar', path: '/use-cases-success-stories' },
  { label: 'Super Market & Retailers', path: '/use-cases-success-stories' },
  { label: 'Logistics & Fleet', path: '/use-cases-success-stories' },
  { label: 'Beauty, Salon & Cosmetics', path: '/use-cases-success-stories' },
  { label: 'Electronics & Mobile Store', path: '/use-cases-success-stories' },
  { label: 'Fashion, Boutique & Tailoring', path: '/use-cases-success-stories' },
  { label: 'Hardware & Building Materials', path: '/use-cases-success-stories' },
  { label: 'Hospital & Clinics', path: '/use-cases-success-stories' },
  { label: 'Legal Firm & Case', path: '/use-cases-success-stories' },
  { label: 'Pharmacy & Grocery', path: '/use-cases-success-stories' },
  { label: 'Real-Estate & Property', path: '/use-cases-success-stories' },
  { label: 'Salon, Hair & Barber Studio', path: '/use-cases-success-stories' },
  { label: 'School, Colleges & Institutions', path: '/use-cases-success-stories' },
  { label: 'Wholesale & Distribution', path: '/use-cases-success-stories' },
  { label: 'Yards, Warehouse & Ecommerce', path: '/use-cases-success-stories' },
];

const COMPANY_GROUPS = [
  {
    title: 'Who Are We',
    icon: Building2,
    items: [
      { label: 'About Us', path: '/about-us' },
      { label: 'Contact Us', path: '/contact-us' },
      { label: 'Success Stories', path: '/use-cases-success-stories' },
      { label: 'News & Events', path: '/blog' },
      { label: 'AI Powered FAQ', path: '/faq' },
      { label: 'Career & Recruitment', path: '/careers' },
    ],
  },
  {
    title: 'What We Do',
    icon: Briefcase,
    items: [
      { label: 'Outsourcing Service', path: '/outsourcing' },
      { label: 'Prof. Service Marketplace', path: '/professional-services' },
      { label: 'Training Academy', path: '/training' },
      { label: 'App. Marketplace', path: '/apps-marketplace' },
      { label: 'Themes & Templates Marketplace', path: '/themes-marketplace' },
      { label: 'Special Bulk Offers', path: '/special-bulk-offers' },
      { label: 'Partner Registry', path: '/partner-registry' },
      { label: 'Year End Service', path: '/year-end-service' },
    ],
  },
  {
    title: 'Legal Matters',
    icon: Scale,
    items: [
      { label: 'Terms & Conditions', path: '/terms-and-conditions' },
      { label: 'Partner & Reseller Agreement', path: '/partner-reseller-portal' },
      { label: 'Partners Commission Policy', path: '/partner-commission' },
      { label: 'Privacy Policy', path: '/privacy-policy' },
      { label: 'Refunds & Cancellation Policy', path: '/refund-policy' },
    ],
  },
];

const CURRENCY_OPTIONS = [
  { code: 'USD', country: 'US', symbol: '$', label: 'USD ($)' },
  { code: 'NGN', country: 'NG', symbol: '₦', label: 'NGN (₦)' },
  { code: 'KES', country: 'KE', symbol: 'KSh', label: 'KES (KSh)' },
  { code: 'EUR', country: 'EU', symbol: '€', label: 'EUR (€)' },
  { code: 'GBP', country: 'GB', symbol: '£', label: 'GBP (£)' },
];

type LanguageBadgeTone = 'amber' | 'green' | 'rose';

interface LanguageOption {
  code: string;
  country: string;
  label: string;
  subtitle: string;
  badge?: string;
  badgeTone?: LanguageBadgeTone;
}

const LANGUAGE_OPTIONS: LanguageOption[] = [
  {
    code: 'EN',
    country: 'GB',
    label: 'English',
    subtitle: 'Pan-African & Global',
  },
  {
    code: 'FR',
    country: 'FR',
    label: 'Français',
    subtitle: 'Afrique Francophone & International',
    badge: 'Afrique Francophone',
    badgeTone: 'amber',
  },
  {
    code: 'PT',
    country: 'PT',
    label: 'Português',
    subtitle: 'Angola, Moçambique & Lusofonia',
    badge: 'Lusofonia',
    badgeTone: 'green',
  },
  {
    code: 'ES',
    country: 'ES',
    label: 'Español',
    subtitle: 'Guinea Ecuatorial & Mercado Global',
    badge: 'Guinea Ecuatorial',
    badgeTone: 'rose',
  },
];

const TAX_CALENDAR_ENTRIES = [
  {
    country: 'Nigeria (FIRS & State IRS)',
    flag: '🇳🇬',
    deadlines: [
      { tax: 'PAYE Remittance', due: '10th of every month' },
      { tax: 'Monthly VAT & WHT Filing', due: '21st of every month' },
      { tax: 'Company Income Tax (CIT)', due: '6 months after financial year-end' },
    ],
  },
  {
    country: 'Kenya (KRA eTIMS)',
    flag: '🇰🇪',
    deadlines: [
      { tax: 'PAYE, NSSF & SHA', due: '9th of every month' },
      { tax: 'VAT & Excise Duty Returns', due: '20th of every month' },
      { tax: 'Annual Corporate Tax Return', due: 'Last day of 6th month post year-end' },
    ],
  },
  {
    country: 'Ghana (GRA)',
    flag: '🇬🇭',
    deadlines: [
      { tax: 'PAYE & Withholding Tax', due: '15th of every month' },
      { tax: 'VAT, NHIL & GETFund', due: 'Last working day of following month' },
      { tax: 'Annual Corporate Tax Return', due: '4 months after accounting year-end' },
    ],
  },
  {
    country: 'South Africa (SARS)',
    flag: '🇿🇦',
    deadlines: [
      { tax: 'EMP201 (PAYE, UIF, SDL)', due: '7th of every month' },
      { tax: 'VAT201 Electronic Filing', due: 'Last business day of following month' },
      { tax: 'Provisional Tax (IRP6)', due: '6 months & end of tax year' },
    ],
  },
];

export const GlobalHeader: React.FC<GlobalHeaderProps> = ({ currentPath, onNavigate }) => {
  const [openMenu, setOpenMenu] = useState<'industries' | 'company' | 'currency' | 'language' | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileAccordion, setMobileAccordion] = useState<'industries' | 'company' | null>(null);
  const [mobilePicker, setMobilePicker] = useState<'currency' | 'language' | null>(null);
  const [taxCalendarOpen, setTaxCalendarOpen] = useState(false);
  const [isOnline, setIsOnline] = useState<boolean>(
    typeof navigator !== 'undefined' ? navigator.onLine : true
  );
  const [isDark, setIsDark] = useState<boolean>(() => {
    if (typeof window !== 'undefined') {
      return localStorage.getItem('msmebooks-theme') === 'dark' ||
        document.documentElement.classList.contains('dark');
    }
    return false;
  });
  const [currency, setCurrency] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('msmebooks-currency');
      const found = CURRENCY_OPTIONS.find((c) => c.code === saved);
      if (found) return found;
    }
    return CURRENCY_OPTIONS[0]; // US USD
  });
  const [language, setLanguage] = useState(() => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('msmebooks-language')?.toUpperCase();
      const found = LANGUAGE_OPTIONS.find((l) => l.code === saved);
      if (found) return found;
    }
    return LANGUAGE_OPTIONS[0]; // GB EN
  });

  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const onOnline = () => setIsOnline(true);
    const onOffline = () => setIsOnline(false);
    const onCurrencySync = (e: Event) => {
      const code = String((e as CustomEvent<string>).detail || '').toUpperCase();
      const found = CURRENCY_OPTIONS.find((c) => c.code === code);
      if (found) setCurrency(found);
    };
    const onLanguageSync = (e: Event) => {
      const code = String((e as CustomEvent<string>).detail || '').toUpperCase();
      const found = LANGUAGE_OPTIONS.find((l) => l.code === code);
      if (found) setLanguage(found);
    };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('msme:currency', onCurrencySync);
    window.addEventListener('msme:language', onLanguageSync);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('msme:currency', onCurrencySync);
      window.removeEventListener('msme:language', onLanguageSync);
    };
  }, []);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenMenu(null);
        setMobileOpen(false);
        setMobilePicker(null);
        setTaxCalendarOpen(false);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  // Sync dark mode class with documentElement
  const handleToggleTheme = () => {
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

  const handleSelectCurrency = (item: (typeof CURRENCY_OPTIONS)[number]) => {
    setCurrency(item);
    broadcastGlobalCurrency(item.code);
    setOpenMenu(null);
    setMobilePicker(null);
  };

  const handleSelectLanguage = (item: (typeof LANGUAGE_OPTIONS)[number]) => {
    setLanguage(item);
    broadcastGlobalLanguage(item.code.toLowerCase());
    setOpenMenu(null);
    setMobilePicker(null);
  };

  const go = (to: string) => {
    setOpenMenu(null);
    setMobileOpen(false);
    setMobilePicker(null);
    onNavigate(to);
  };

  const isActive = (path: string) => {
    if (path === '/') return currentPath === '/' || currentPath === '/home';
    return currentPath === path || currentPath.startsWith(path + '/');
  };

  const renderCurrencyMenu = (inline = false) => (
    <div
      className={`msme-gh-curr-menu ${inline ? 'is-inline' : ''}`}
      role="menu"
      aria-label="Currency options"
      data-no-translate="true"
      data-no-currency-convert="true"
    >
      {CURRENCY_OPTIONS.map((c) => {
        const selected = currency.code === c.code;
        return (
          <button
            key={c.code}
            type="button"
            role="menuitemradio"
            aria-checked={selected}
            className={`msme-gh-curr-item ${selected ? 'is-selected' : ''}`}
            onClick={() => handleSelectCurrency(c)}
          >
            <span className="msme-gh-curr-country">{c.country}</span>
            <span className="msme-gh-curr-label">{c.label}</span>
            {selected && <Check className="msme-gh-curr-check" strokeWidth={2.5} />}
          </button>
        );
      })}
    </div>
  );

  const renderLanguageMenu = (inline = false) => (
    <div
      className={`msme-gh-lang-menu ${inline ? 'is-inline' : ''}`}
      role="menu"
      aria-label="Language and region options"
    >
      <div className="msme-gh-lang-head">
        <span className="msme-gh-lang-head-title">MARKET / REGION</span>
        <span className="msme-gh-lang-head-count">{LANGUAGE_OPTIONS.length} AVAILABLE</span>
      </div>

      <div className="msme-gh-lang-list" data-no-translate="true" data-no-currency-convert="true">
        {LANGUAGE_OPTIONS.map((l) => {
          const selected = language.code === l.code;
          return (
            <button
              key={l.code}
              type="button"
              role="menuitemradio"
              aria-checked={selected}
              className={`msme-gh-lang-item ${selected ? 'is-selected' : ''}`}
              onClick={() => handleSelectLanguage(l)}
            >
              <span className="msme-gh-lang-country">{l.country}</span>
              <span className="msme-gh-lang-body">
                <span className="msme-gh-lang-top">
                  <span className="msme-gh-lang-title">{l.label}</span>
                  {l.badge && l.badgeTone && (
                    <span className={`msme-gh-lang-badge is-${l.badgeTone}`}>
                      {l.badge}
                    </span>
                  )}
                </span>
                <span className="msme-gh-lang-sub">{l.subtitle}</span>
              </span>
              {selected && (
                <span className="msme-gh-lang-check-circle" aria-hidden="true">
                  <Check className="msme-gh-lang-check-ico" strokeWidth={2.75} />
                </span>
              )}
            </button>
          );
        })}
      </div>

      <div className="msme-gh-lang-foot">
        <Globe className="msme-gh-lang-globe" />
        <span>Full Pan-African &amp; Global localization</span>
      </div>
    </div>
  );

  return (
    <>
      <header id="msme-global-header" ref={headerRef} className={isDark ? 'msme-gh-dark' : ''}>
        <div className="msme-gh-inner">
          {/* Brand Logo */}
          <a
            href="/"
            className="msme-gh-brand"
            data-no-translate="true"
            onClick={(e) => {
              e.preventDefault();
              go('/');
            }}
          >
            <span className="msme-gh-logo-mark">MB</span>
            <span className="msme-gh-logo-text">
              Msme<span className="msme-gh-logo-accent">Books</span>
              <span className="msme-gh-logo-dot" />
            </span>
          </a>

          {/* Primary Desktop Navigation */}
          <nav className="msme-gh-nav" aria-label="Main Navigation">
            <a
              href="/"
              className={`msme-gh-link ${isActive('/') ? 'is-active' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                go('/');
              }}
            >
              Home
            </a>

            <a
              href="/pay-terminal"
              className={`msme-gh-link ${isActive('/pay-terminal') ? 'is-active' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                go('/pay-terminal');
              }}
            >
              Payterminal
            </a>

            <a
              href="/pricing"
              className={`msme-gh-link ${isActive('/pricing') ? 'is-active' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                go('/pricing');
              }}
            >
              Prices
            </a>

            <a
              href="/special-bulk-offers"
              className={`msme-gh-link ${isActive('/special-bulk-offers') ? 'is-active' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                go('/special-bulk-offers');
              }}
            >
              Special Offers
            </a>

            <a
              href="/partners"
              className={`msme-gh-link ${isActive('/partners') ? 'is-active' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                go('/partners');
              }}
            >
              Partner
            </a>

            {/* Industries Dropdown */}
            <div className="msme-gh-dropdown-wrap">
              <button
                type="button"
                className={`msme-gh-link msme-gh-dropdown-btn ${openMenu === 'industries' ? 'is-open' : ''}`}
                aria-expanded={openMenu === 'industries'}
                onClick={() => setOpenMenu(openMenu === 'industries' ? null : 'industries')}
              >
                <span>Industries</span>
                <ChevronDown className={`msme-gh-chevron ${openMenu === 'industries' ? 'is-rotated' : ''}`} />
              </button>

              {openMenu === 'industries' && (
                <div className="msme-gh-mega msme-gh-mega-industries" role="menu">
                  <div className="msme-gh-mega-head">
                    <span className="msme-gh-mega-eyebrow">16 Tailored Industry Blueprints</span>
                    <button
                      type="button"
                      className="msme-gh-mega-cta"
                      onClick={() => go('/use-cases-success-stories')}
                    >
                      Explore All Use Cases <ArrowRight className="msme-gh-ico-xs" />
                    </button>
                  </div>
                  <div className="msme-gh-industries-grid">
                    {INDUSTRIES_LIST.map((ind) => (
                      <a
                        key={ind.label}
                        href={ind.path}
                        className="msme-gh-mega-item"
                        onClick={(e) => {
                          e.preventDefault();
                          go(ind.path);
                        }}
                      >
                        <span className="msme-gh-item-dot" />
                        <span>{ind.label}</span>
                      </a>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Company Mega-Dropdown */}
            <div className="msme-gh-dropdown-wrap">
              <button
                type="button"
                className={`msme-gh-link msme-gh-dropdown-btn ${openMenu === 'company' ? 'is-open' : ''}`}
                aria-expanded={openMenu === 'company'}
                onClick={() => setOpenMenu(openMenu === 'company' ? null : 'company')}
              >
                <span>Company</span>
                <ChevronDown className={`msme-gh-chevron ${openMenu === 'company' ? 'is-rotated' : ''}`} />
              </button>

              {openMenu === 'company' && (
                <div className="msme-gh-mega msme-gh-mega-company" role="menu">
                  <div className="msme-gh-company-grid">
                    {COMPANY_GROUPS.map((group) => {
                      const GroupIcon = group.icon;
                      return (
                        <div key={group.title} className="msme-gh-company-col">
                          <div className="msme-gh-company-heading">
                            <GroupIcon className="msme-gh-ico-sm" />
                            <span>{group.title}</span>
                          </div>
                          <ul className="msme-gh-company-list">
                            {group.items.map((item) => (
                              <li key={item.label}>
                                <a
                                  href={item.path}
                                  className="msme-gh-mega-item"
                                  onClick={(e) => {
                                    e.preventDefault();
                                    go(item.path);
                                  }}
                                >
                                  <span>{item.label}</span>
                                </a>
                              </li>
                            ))}
                          </ul>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </nav>

          {/* Right Utility & Action Bar (Matching Screenshots + Tax Calendar) */}
          <div className="msme-gh-actions">
            {/* Online Status Pill */}
            <span
              className={`msme-gh-status ${isOnline ? 'is-online' : 'is-offline'}`}
              title={isOnline ? 'Cloud sync connected' : 'Working offline'}
            >
              <span className="msme-gh-status-dot" />
              {isOnline ? <Wifi className="msme-gh-ico-sm" /> : <WifiOff className="msme-gh-ico-sm" />}
              <span>{isOnline ? 'Online' : 'Offline'}</span>
            </span>

            {/* Currency Picker */}
            <div className="msme-gh-picker-wrap">
              <button
                type="button"
                className={`msme-gh-pill-btn ${openMenu === 'currency' ? 'is-open' : ''}`}
                aria-label="Select Currency"
                aria-expanded={openMenu === 'currency'}
                data-no-translate="true"
                data-no-currency-convert="true"
                onClick={() => setOpenMenu(openMenu === 'currency' ? null : 'currency')}
              >
                <span className="msme-gh-code-sub">{currency.country}</span>
                <span className="msme-gh-code-main">{currency.code}</span>
                <ChevronDown className={`msme-gh-ico-xs msme-gh-chevron ${openMenu === 'currency' ? 'is-rotated' : ''}`} />
              </button>
              {openMenu === 'currency' && renderCurrencyMenu(false)}
            </div>

            {/* Language Picker */}
            <div className="msme-gh-picker-wrap">
              <button
                type="button"
                className={`msme-gh-pill-btn ${openMenu === 'language' ? 'is-open' : ''}`}
                aria-label="Select Language"
                aria-expanded={openMenu === 'language'}
                data-no-translate="true"
                data-no-currency-convert="true"
                onClick={() => setOpenMenu(openMenu === 'language' ? null : 'language')}
              >
                <span className="msme-gh-code-sub">{language.country}</span>
                <span className="msme-gh-code-main">{language.code}</span>
                <ChevronDown className={`msme-gh-ico-xs msme-gh-chevron ${openMenu === 'language' ? 'is-rotated' : ''}`} />
              </button>
              {openMenu === 'language' && renderLanguageMenu(false)}
            </div>

            {/* Theme Toggle */}
            <button
              type="button"
              className="msme-gh-icon-btn"
              onClick={handleToggleTheme}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              title={isDark ? 'Light Mode' : 'Dark Mode'}
            >
              {isDark ? <Sun className="msme-gh-ico-sm" /> : <Moon className="msme-gh-ico-sm" />}
            </button>

            {/* Explore Demo */}
            <button
              type="button"
              className="msme-gh-outline-btn"
              onClick={() => go('/get-started?screen=select-company')}
            >
              Explore Demo
            </button>

            {/* Tax Calendar (Replaced Book a Demo) */}
            <button
              type="button"
              className="msme-gh-outline-btn"
              onClick={() => {
                setOpenMenu(null);
                setTaxCalendarOpen(true);
              }}
            >
              Tax Calendar
            </button>

            {/* Get Started CTA */}
            <button
              type="button"
              className="msme-gh-primary-btn"
              onClick={() => go('/get-started?screen=signup-personal')}
            >
              <span>Get Started</span>
              <span className="msme-gh-primary-dot" />
            </button>
          </div>

          {/* Mobile/Tablet Quick Controls */}
          <div className="msme-gh-mobile-bar">
            <span className={`msme-gh-status msme-gh-status-compact ${isOnline ? 'is-online' : 'is-offline'}`}>
              <span className="msme-gh-status-dot" />
              {isOnline ? <Wifi className="msme-gh-ico-sm" /> : <WifiOff className="msme-gh-ico-sm" />}
              <span>{isOnline ? 'Online' : 'Offline'}</span>
            </span>

            <button
              type="button"
              className="msme-gh-icon-btn"
              onClick={handleToggleTheme}
              aria-label="Toggle theme"
            >
              {isDark ? <Sun className="msme-gh-ico-sm" /> : <Moon className="msme-gh-ico-sm" />}
            </button>

            <button
              type="button"
              className="msme-gh-primary-btn msme-gh-primary-compact"
              onClick={() => go('/get-started?screen=signup-personal')}
            >
              <span>Get Started</span>
              <span className="msme-gh-primary-dot" />
            </button>

            <button
              type="button"
              className="msme-gh-icon-btn"
              aria-label="Toggle navigation menu"
              aria-expanded={mobileOpen}
              onClick={() => setMobileOpen((v) => !v)}
            >
              {mobileOpen ? <X className="msme-gh-ico-md" /> : <Menu className="msme-gh-ico-md" />}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Drawer */}
        {mobileOpen && (
          <div className="msme-gh-drawer">
            <div className="msme-gh-drawer-links">
              <a href="/" className="msme-gh-drawer-link" onClick={(e) => { e.preventDefault(); go('/'); }}>Home</a>
              <a href="/pay-terminal" className="msme-gh-drawer-link" onClick={(e) => { e.preventDefault(); go('/pay-terminal'); }}>Payterminal</a>
              <a href="/pricing" className="msme-gh-drawer-link" onClick={(e) => { e.preventDefault(); go('/pricing'); }}>Prices</a>
              <a href="/special-bulk-offers" className="msme-gh-drawer-link" onClick={(e) => { e.preventDefault(); go('/special-bulk-offers'); }}>Special Offers</a>
              <a href="/partners" className="msme-gh-drawer-link" onClick={(e) => { e.preventDefault(); go('/partners'); }}>Partner</a>

              {/* Mobile Industries Accordion */}
              <div className="msme-gh-drawer-group">
                <button
                  type="button"
                  className="msme-gh-drawer-accordion"
                  onClick={() => setMobileAccordion(mobileAccordion === 'industries' ? null : 'industries')}
                >
                  <span>Industries (16)</span>
                  <ChevronDown className={`msme-gh-chevron ${mobileAccordion === 'industries' ? 'is-rotated' : ''}`} />
                </button>
                {mobileAccordion === 'industries' && (
                  <div className="msme-gh-drawer-subgrid">
                    {INDUSTRIES_LIST.map((ind) => (
                      <a
                        key={ind.label}
                        href={ind.path}
                        className="msme-gh-drawer-sublink"
                        onClick={(e) => {
                          e.preventDefault();
                          go(ind.path);
                        }}
                      >
                        {ind.label}
                      </a>
                    ))}
                  </div>
                )}
              </div>

              {/* Mobile Company Accordion */}
              <div className="msme-gh-drawer-group">
                <button
                  type="button"
                  className="msme-gh-drawer-accordion"
                  onClick={() => setMobileAccordion(mobileAccordion === 'company' ? null : 'company')}
                >
                  <span>Company</span>
                  <ChevronDown className={`msme-gh-chevron ${mobileAccordion === 'company' ? 'is-rotated' : ''}`} />
                </button>
                {mobileAccordion === 'company' && (
                  <div className="msme-gh-drawer-company">
                    {COMPANY_GROUPS.map((group) => (
                      <div key={group.title} className="msme-gh-drawer-section">
                        <div className="msme-gh-drawer-sec-title">{group.title}</div>
                        {group.items.map((item) => (
                          <a
                            key={item.label}
                            href={item.path}
                            className="msme-gh-drawer-sublink"
                            onClick={(e) => {
                              e.preventDefault();
                              go(item.path);
                            }}
                          >
                            {item.label}
                          </a>
                        ))}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Mobile Utility Pickers & Buttons */}
            <div className="msme-gh-drawer-footer">
              <div className="msme-gh-drawer-row" data-no-translate="true" data-no-currency-convert="true">
                <button
                  type="button"
                  aria-label="Select Currency"
                  aria-expanded={mobilePicker === 'currency'}
                  onClick={() => setMobilePicker(mobilePicker === 'currency' ? null : 'currency')}
                  className={`msme-gh-drawer-picker-btn ${mobilePicker === 'currency' ? 'is-open' : ''}`}
                >
                  <span className="msme-gh-drawer-picker-val">
                    <span className="msme-gh-code-sub">{currency.country}</span>
                    <span>{currency.label}</span>
                  </span>
                  <ChevronDown className={`msme-gh-ico-xs msme-gh-chevron ${mobilePicker === 'currency' ? 'is-rotated' : ''}`} />
                </button>
                <button
                  type="button"
                  aria-label="Select Language"
                  aria-expanded={mobilePicker === 'language'}
                  onClick={() => setMobilePicker(mobilePicker === 'language' ? null : 'language')}
                  className={`msme-gh-drawer-picker-btn ${mobilePicker === 'language' ? 'is-open' : ''}`}
                >
                  <span className="msme-gh-drawer-picker-val">
                    <span className="msme-gh-code-sub">{language.country}</span>
                    <span>{language.label}</span>
                  </span>
                  <ChevronDown className={`msme-gh-ico-xs msme-gh-chevron ${mobilePicker === 'language' ? 'is-rotated' : ''}`} />
                </button>
              </div>

              {mobilePicker === 'currency' && renderCurrencyMenu(true)}
              {mobilePicker === 'language' && renderLanguageMenu(true)}

              <div className="msme-gh-drawer-row">
                <button
                  type="button"
                  className="msme-gh-outline-btn msme-gh-full"
                  onClick={() => go('/get-started?screen=select-company')}
                >
                  Explore Demo
                </button>
                <button
                  type="button"
                  className="msme-gh-outline-btn msme-gh-full"
                  onClick={() => {
                    setMobileOpen(false);
                    setTaxCalendarOpen(true);
                  }}
                >
                  Tax Calendar
                </button>
              </div>
            </div>
          </div>
        )}
      </header>

      {/* Interactive Pan-African Tax Calendar Modal */}
      {taxCalendarOpen && (
        <div
          id="msme-tax-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Pan-African Tax Compliance Calendar"
          onClick={() => setTaxCalendarOpen(false)}
        >
          <div className="msme-tax-modal" onClick={(e) => e.stopPropagation()}>
            <div className="msme-tax-modal-head">
              <div className="msme-tax-modal-title">
                <CalendarDays className="msme-gh-ico-md" />
                <div>
                  <h3>Pan-African Statutory Tax Calendar</h3>
                  <p>Key filing &amp; remittance deadlines automated by MsmeBooks</p>
                </div>
              </div>
              <button
                type="button"
                className="msme-tax-close"
                aria-label="Close Tax Calendar"
                onClick={() => setTaxCalendarOpen(false)}
              >
                <X className="msme-gh-ico-md" />
              </button>
            </div>

            <div className="msme-tax-grid">
              {TAX_CALENDAR_ENTRIES.map((region) => (
                <div key={region.country} className="msme-tax-card">
                  <div className="msme-tax-card-head">
                    <span>{region.flag}</span>
                    <strong>{region.country}</strong>
                  </div>
                  <ul>
                    {region.deadlines.map((item) => (
                      <li key={item.tax}>
                        <CheckCircle2 className="msme-gh-ico-xs msme-tax-check" />
                        <div>
                          <div className="msme-tax-name">{item.tax}</div>
                          <div className="msme-tax-due">{item.due}</div>
                        </div>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>

            <div className="msme-tax-modal-foot">
              <span>Never miss a statutory deadline with automated VAT, WHT &amp; PAYE alerts.</span>
              <button
                type="button"
                className="msme-gh-primary-btn"
                onClick={() => {
                  setTaxCalendarOpen(false);
                  go('/get-started?screen=signup-personal');
                }}
              >
                <span>Automate My Tax Filing</span>
                <span className="msme-gh-primary-dot" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
