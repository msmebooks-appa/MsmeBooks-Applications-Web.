import React, { useEffect, useRef, useState } from 'react';
import { MSME_LOGO_DARK_SRC, MSME_LOGO_SRC } from './BrandAssets';
import { broadcastGlobalCurrency, broadcastGlobalLanguage } from './globalSync';
import { prefetchRoute } from '../routes';
import {
  Bell,
  BellOff,
  CalendarDays,
  Check,
  CheckCheck,
  ChevronDown,
  Clock,
  Globe,
  Menu,
  Search,
  Wifi,
  WifiOff,
  X,
  ArrowRight,
  Building2,
  Briefcase,
  Scale,
  CheckCircle2,
  PlayCircle,
  Award,
  Bot,
  Boxes,
  Building,
  CakeSlice,
  CalendarCheck,
  CalendarClock,
  Camera,
  Car,
  Cctv,
  ChartLine,
  Clapperboard,
  ClipboardCheck,
  Coffee,
  Cog,
  Dumbbell,
  Earth,
  Feather,
  FileSignature,
  FileText,
  Flame,
  FlaskConical,
  Gem,
  Glasses,
  GraduationCap,
  Hammer,
  HandHeart,
  Handshake,
  HardHat,
  HeartHandshake,
  Hospital,
  Hotel,
  Info,
  Laptop,
  LayoutGrid,
  LayoutTemplate,
  LibraryBig,
  Lock,
  Milk,
  Music,
  Newspaper,
  PackageCheck,
  Palette,
  PawPrint,
  PenLine,
  Percent,
  Phone,
  Printer,
  ReceiptText,
  Recycle,
  Salad,
  Scissors,
  ShieldCheck,
  ShieldHalf,
  Ship,
  Shirt,
  ShoppingCart,
  Smartphone,
  Soup,
  SquareParking,
  Store,
  Sun,
  Tag,
  Tractor,
  Trees,
  Trophy,
  Truck,
  Umbrella,
  Users,
  UtensilsCrossed,
  Warehouse,
  WashingMachine,
  Waves,
  Wrench,
} from 'lucide-react';

interface GlobalHeaderProps {
  currentPath: string;
  onNavigate: (to: string) => void;
}

type MenuIcon = React.ComponentType<{ className?: string }>;

/* Industries mega-menu: four columns, in the order given by the business team. */
const INDUSTRY_COLUMNS: { label: string; icon: MenuIcon }[][] = [
  [
    { label: 'Hotel & Apartment', icon: Hotel },
    { label: 'Logistics & Fleet', icon: Truck },
    { label: 'Legal Firm & Cases', icon: Scale },
    { label: 'Fashion, Boutique & Tailoring', icon: Shirt },
    { label: 'Yards, Warehouse & Ecommerce', icon: Warehouse },
    { label: 'Gym & Fitness, Yoga Classes', icon: Dumbbell },
    { label: 'Agriculture & Animal Farm', icon: Tractor },
    { label: 'Bakery & Confectionaries', icon: CakeSlice },
    { label: 'Sport Club & Academy', icon: Trophy },
    { label: 'Security Guards', icon: ShieldCheck },
    { label: 'Garden & Environment', icon: Trees },
    { label: 'Booking & Rental', icon: CalendarCheck },
    { label: 'Water Park & Entertainment', icon: Waves },
    { label: 'DJ & Orchestra', icon: Music },
    { label: 'Tiffin Service', icon: Soup },
  ],
  [
    { label: 'Restaurant & Bar', icon: UtensilsCrossed },
    { label: 'Beauty, Salon & Barber Studio', icon: Scissors },
    { label: 'Hardware & Building Materials', icon: Hammer },
    { label: 'School, Colleges & Institutes', icon: GraduationCap },
    { label: 'Cruise, Tour & Travel', icon: Ship },
    { label: 'Constructions & Heavy Equipment', icon: HardHat },
    { label: 'Laundry & Car Wash', icon: WashingMachine },
    { label: 'Food, Cafeteria & Canteens', icon: Coffee },
    { label: 'Newspaper Print & Distribution', icon: Newspaper },
    { label: 'Child & Elderly Care', icon: HeartHandshake },
    { label: 'Fire Safety', icon: Flame },
    { label: 'Coworking Space', icon: Laptop },
    { label: 'Library & E-books', icon: LibraryBig },
    { label: 'Visitors & Queue', icon: Users },
    { label: 'Garage/Workshop Store', icon: Wrench },
  ],
  [
    { label: 'Supermarkets & Retailers', icon: ShoppingCart },
    { label: 'Electronics & Mobile Store', icon: Smartphone },
    { label: 'Hospital & Clinics', icon: Hospital },
    { label: 'Medical Laboratory', icon: FlaskConical },
    { label: 'Real Estate & Properties', icon: Building },
    { label: 'Wholesale & Distribution', icon: Boxes },
    { label: 'Courier & Freight Forwarders', icon: PackageCheck },
    { label: 'Movie Show & Cinema Centers', icon: Clapperboard },
    { label: 'Optical & Eye Care Centers', icon: Glasses },
    { label: 'NGO, Grant & Donation', icon: HandHeart },
    { label: 'Art Showcase & Gallery', icon: Palette },
    { label: 'Insurance & Brokers', icon: Umbrella },
    { label: 'Investment & Consultancy', icon: ChartLine },
    { label: 'Dairy & Cattle Farm', icon: Milk },
    { label: 'Waste & PSP', icon: Recycle },
  ],
  [
    { label: 'Jewelry & Necklace Store', icon: Gem },
    { label: 'Car Trade & Dealership', icon: Car },
    { label: 'Solar Hub & Energy', icon: Sun },
    { label: 'Diet & Nutrition Consultant', icon: Salad },
    { label: 'CCTV & Security Store', icon: Cctv },
    { label: 'Pet & Animal Care', icon: PawPrint },
    { label: 'Printing Press Store', icon: Printer },
    { label: 'Locker & Safe Deposit', icon: Lock },
    { label: 'Photo & Studio', icon: Camera },
    { label: 'Freelancer Platform', icon: Briefcase },
    { label: 'Tattoo Studio', icon: PenLine },
    { label: 'Audit & Inspection', icon: ClipboardCheck },
    { label: 'Machine & Equipment Repair', icon: Cog },
    { label: 'Parking', icon: SquareParking },
    { label: 'Bloggers & Articles', icon: Feather },
  ],
];

const INDUSTRIES_PATH = '/use-cases-success-stories';
const INDUSTRIES_LIST = INDUSTRY_COLUMNS.flat();

const COMPANY_GROUPS: { title: string; icon: MenuIcon; items: { label: string; path: string; icon: MenuIcon }[] }[] = [
  {
    title: 'Who Are We',
    icon: Building2,
    items: [
      { label: 'About Us', path: '/about-us', icon: Info },
      { label: 'Contact Us', path: '/contact-us', icon: Phone },
      { label: 'Success Stories', path: '/use-cases-success-stories', icon: Award },
      { label: 'News & Events', path: '/news-and-events', icon: Newspaper },
      { label: 'AI Powered FAQ', path: '/faq', icon: Bot },
      { label: 'Career & Recruitment', path: '/careers', icon: Users },
      { label: 'Partner Global Registry', path: '/partner-registry', icon: Earth },
    ],
  },
  {
    title: 'What We Do',
    icon: Briefcase,
    items: [
      { label: 'Outsourcing Service', path: '/outsourcing', icon: Handshake },
      { label: 'Prof. Service Marketplace', path: '/professional-services', icon: Store },
      { label: 'Training Academy', path: '/training', icon: GraduationCap },
      { label: 'App. Marketplace', path: '/apps-marketplace', icon: LayoutGrid },
      { label: 'Themes & Templates Marketplace', path: '/themes-&-Templates-marketplace', icon: LayoutTemplate },
      { label: 'Special Bulk Offers', path: '/special-bulk-offers', icon: Tag },
      { label: 'Partner Registry', path: '/partner-registry', icon: Globe },
      { label: 'Year End Service', path: '/year-end-service', icon: CalendarClock },
    ],
  },
  {
    title: 'Legal Matters',
    icon: Scale,
    items: [
      { label: 'Terms & Conditions', path: '/terms-and-conditions', icon: FileText },
      { label: 'Partner & Reseller Agreement', path: '/partner-reseller-portal', icon: FileSignature },
      { label: 'Partners Commission Policy', path: '/partner-commission', icon: Percent },
      { label: 'Privacy Policy', path: '/privacy-policy', icon: ShieldHalf },
      { label: 'Refunds & Cancellation Policy', path: '/refund-policy', icon: ReceiptText },
    ],
  },
];

export const CURRENCY_OPTIONS = [
  { code: 'USD', country: 'US', symbol: '$', label: 'USD ($)' },
  { code: 'NGN', country: 'NG', symbol: '₦', label: 'NGN (₦)' },
  { code: 'KES', country: 'KE', symbol: 'KSh', label: 'KES (KSh)' },
  { code: 'EUR', country: 'EU', symbol: '€', label: 'EUR (€)' },
  { code: 'GBP', country: 'GB', symbol: '£', label: 'GBP (£)' },
];

export type LanguageBadgeTone = 'amber' | 'green' | 'rose';

export interface LanguageOption {
  code: string;
  country: string;
  label: string;
  subtitle: string;
  badge?: string;
  badgeTone?: LanguageBadgeTone;
}

export const LANGUAGE_OPTIONS: LanguageOption[] = [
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

interface TaxDeadlineItem {
  tax: string;
  due: string;
  dayOfMonth?: number;
}

interface TaxCountryEntry {
  id: string;
  country: string;
  region: 'West Africa' | 'East Africa' | 'Southern Africa' | 'North Africa' | 'Central Africa';
  flag: string;
  authority: string;
  deadlines: TaxDeadlineItem[];
}

const TAX_CALENDAR_ENTRIES: TaxCountryEntry[] = [
  {
    id: 'ng',
    country: 'Nigeria',
    region: 'West Africa',
    flag: '🇳🇬',
    authority: 'FIRS TaxPro-Max & State IRS',
    deadlines: [
      { tax: 'PAYE Remittance', due: '10th of every month', dayOfMonth: 10 },
      { tax: 'Monthly VAT (7.5%) & WHT Filing', due: '21st of every month', dayOfMonth: 21 },
      { tax: 'Company Income Tax (CIT)', due: '6 months after financial year-end' },
    ],
  },
  {
    id: 'ke',
    country: 'Kenya',
    region: 'East Africa',
    flag: '🇰🇪',
    authority: 'KRA eTIMS & iTax',
    deadlines: [
      { tax: 'PAYE, NSSF & SHA Remittance', due: '9th of every month', dayOfMonth: 9 },
      { tax: 'VAT (16%) & Excise Duty Returns', due: '20th of every month', dayOfMonth: 20 },
      { tax: 'Annual Corporate Tax Return', due: 'Last day of 6th month post year-end' },
    ],
  },
  {
    id: 'gh',
    country: 'Ghana',
    region: 'West Africa',
    flag: '🇬🇭',
    authority: 'Ghana Revenue Authority (GRA)',
    deadlines: [
      { tax: 'PAYE & Withholding Tax', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'VAT, NHIL & GETFund Levies', due: 'Last working day of following month', dayOfMonth: 28 },
      { tax: 'Annual Corporate Tax Return', due: '4 months after accounting year-end' },
    ],
  },
  {
    id: 'za',
    country: 'South Africa',
    region: 'Southern Africa',
    flag: '🇿🇦',
    authority: 'SARS eFiling',
    deadlines: [
      { tax: 'EMP201 (PAYE, UIF, SDL)', due: '7th of every month', dayOfMonth: 7 },
      { tax: 'VAT201 Electronic Filing', due: '25th / last business day of following month', dayOfMonth: 25 },
      { tax: 'Provisional Tax (IRP6)', due: '6 months & end of tax year' },
    ],
  },
  {
    id: 'rw',
    country: 'Rwanda',
    region: 'East Africa',
    flag: '🇷🇼',
    authority: 'RRA EBM v2 Portal',
    deadlines: [
      { tax: 'PAYE, RSSB & Monthly VAT (18%)', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'Withholding Tax (15%)', due: '15th of following month', dayOfMonth: 15 },
      { tax: 'Annual Corporate Income Tax', due: '31st March annually' },
    ],
  },
  {
    id: 'ug',
    country: 'Uganda',
    region: 'East Africa',
    flag: '🇺🇬',
    authority: 'URA EFRIS Portal',
    deadlines: [
      { tax: 'PAYE, NSSF & Monthly VAT (18%)', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'Local Service & WHT Returns', due: '15th of following month', dayOfMonth: 15 },
      { tax: 'Annual Final Income Tax', due: '6 months after year-end' },
    ],
  },
  {
    id: 'tz',
    country: 'Tanzania',
    region: 'East Africa',
    flag: '🇹🇿',
    authority: 'TRA VFD & EFDMS',
    deadlines: [
      { tax: 'PAYE & Skills Development Levy (SDL)', due: '7th of every month', dayOfMonth: 7 },
      { tax: 'Monthly VAT Return (18%)', due: '20th of every month', dayOfMonth: 20 },
      { tax: 'Final Corporate Tax Return', due: '6 months after accounting period' },
    ],
  },
  {
    id: 'ci',
    country: "Côte d'Ivoire",
    region: 'West Africa',
    flag: '🇨🇮',
    authority: 'DGI • SYSCOHADA',
    deadlines: [
      { tax: 'TVA (18%) & Payroll Taxes (ITS/CNPS)', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'BIC / Corporate Tax Installments', due: '15th of Apr, Jun, Sep' },
      { tax: 'États Financiers SYSCOHADA', due: '30th May / 30th June annually' },
    ],
  },
  {
    id: 'sn',
    country: 'Senegal',
    region: 'West Africa',
    flag: '🇸🇳',
    authority: 'DGID • e-Tax Senegal',
    deadlines: [
      { tax: 'TVA (18%) & BRS Withholding', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'Payroll Deductions (IR / TRIMF / IPRES)', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'Annual Corporate Tax (IS)', due: '30th April annually' },
    ],
  },
  {
    id: 'eg',
    country: 'Egypt',
    region: 'North Africa',
    flag: '🇪🇬',
    authority: 'ETA e-Invoicing Portal',
    deadlines: [
      { tax: 'Monthly VAT Return (14%)', due: 'End of following month', dayOfMonth: 28 },
      { tax: 'Salary Tax & Social Insurance', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'Corporate Income Tax (CIT)', due: '4 months after fiscal year-end' },
    ],
  },
  {
    id: 'zm',
    country: 'Zambia',
    region: 'Southern Africa',
    flag: '🇿🇲',
    authority: 'ZRA Smart Invoice',
    deadlines: [
      { tax: 'PAYE & NAPSA Contributions', due: '10th of every month', dayOfMonth: 10 },
      { tax: 'VAT Return (16%) & WHT', due: '18th of every month', dayOfMonth: 18 },
      { tax: 'Annual Income Tax Return', due: '21st June annually' },
    ],
  },
  {
    id: 'cm',
    country: 'Cameroon',
    region: 'Central Africa',
    flag: '🇨🇲',
    authority: 'DGI • OHADA Tax Portal',
    deadlines: [
      { tax: 'Monthly VAT (19.25%) & IRPP Payroll', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'Corporate Tax Monthly Advance (Acompte)', due: '15th of every month', dayOfMonth: 15 },
      { tax: 'Annual Statistical & Tax Return (DSF)', due: '15th March annually' },
    ],
  },
  {
    id: 'et',
    country: 'Ethiopia',
    region: 'East Africa',
    flag: '🇪🇹',
    authority: 'Ministry of Revenues (MOR)',
    deadlines: [
      { tax: 'VAT (15%), PAYE & Pension Filing', due: '30th of every month', dayOfMonth: 30 },
      { tax: 'Withholding Tax Remittance', due: '30th of following month', dayOfMonth: 30 },
      { tax: 'Annual Business Profit Tax', due: '4 months post fiscal year-end' },
    ],
  },
  {
    id: 'ma',
    country: 'Morocco',
    region: 'North Africa',
    flag: '🇲🇦',
    authority: 'DGI Simpl-TVA / Simpl-IR',
    deadlines: [
      { tax: 'Monthly VAT (TVA 20%) Filing', due: '20th of every month', dayOfMonth: 20 },
      { tax: 'Payroll IR & CNSS Contributions', due: 'End of following month', dayOfMonth: 28 },
      { tax: 'Corporate Tax (IS) Declaration', due: '3 months after fiscal year-end' },
    ],
  },
];

function computeDaysUntil(dayOfMonth: number): number {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth();
  const today = now.getDate();
  const targetThisMonth = new Date(year, month, Math.min(dayOfMonth, new Date(year, month + 1, 0).getDate()));
  if (dayOfMonth >= today) {
    return Math.max(0, Math.round((targetThisMonth.getTime() - new Date(year, month, today).getTime()) / 86400000));
  }
  const nextMonthLast = new Date(year, month + 2, 0).getDate();
  const targetNextMonth = new Date(year, month + 1, Math.min(dayOfMonth, nextMonthLast));
  return Math.max(1, Math.round((targetNextMonth.getTime() - new Date(year, month, today).getTime()) / 86400000));
}

interface LiveTaxAlert {
  id: string;
  country: string;
  flag: string;
  authority: string;
  tax: string;
  due: string;
  daysLeft: number;
}

function buildLiveTaxAlerts(): LiveTaxAlert[] {
  const alerts: LiveTaxAlert[] = [];
  TAX_CALENDAR_ENTRIES.forEach((entry) => {
    entry.deadlines.forEach((d, idx) => {
      if (typeof d.dayOfMonth === 'number') {
        alerts.push({
          id: `${entry.id}-${idx}`,
          country: entry.country,
          flag: entry.flag,
          authority: entry.authority,
          tax: d.tax,
          due: d.due,
          daysLeft: computeDaysUntil(d.dayOfMonth),
        });
      }
    });
  });
  return alerts.sort((a, b) => a.daysLeft - b.daysLeft);
}

export const GlobalHeader: React.FC<GlobalHeaderProps> = ({ currentPath, onNavigate }) => {
  const [openMenu, setOpenMenu] = useState<'industries' | 'company' | 'currency' | 'language' | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileAccordion, setMobileAccordion] = useState<'industries' | 'company' | null>(null);
  const [mobilePicker, setMobilePicker] = useState<'currency' | 'language' | null>(null);
  const [taxCalendarOpen, setTaxCalendarOpen] = useState(false);
  const [taxSearch, setTaxSearch] = useState('');
  const [taxRegionFilter, setTaxRegionFilter] = useState<string>('All');
  const [taxTab, setTaxTab] = useState<'alerts' | 'directory'>('alerts');
  const liveTaxAlerts = React.useMemo(() => buildLiveTaxAlerts(), []);
  const [unreadAlertIds, setUnreadAlertIds] = useState<string[]>(() =>
    buildLiveTaxAlerts().slice(0, 6).map((a) => a.id),
  );
  const [alertsPaused, setAlertsPaused] = useState<boolean>(false);
  const [activeTaxToast, setActiveTaxToast] = useState<LiveTaxAlert | null>(null);
  const toastCursorRef = useRef<number>(0);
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
    const onSimOffline = (e: Event) => {
      setIsOnline(!Boolean((e as CustomEvent<boolean>).detail) && (typeof navigator !== 'undefined' ? navigator.onLine : true));
    };
    const onThemeSync = (e: Event) => {
      const detail = (e as CustomEvent<string>).detail;
      setIsDark(detail === 'dark');
    };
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
    window.addEventListener('msme:offline-simulation', onSimOffline);
    window.addEventListener('msme:theme', onThemeSync);
    window.addEventListener('msme:currency', onCurrencySync);
    window.addEventListener('msme:language', onLanguageSync);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('msme:offline-simulation', onSimOffline);
      window.removeEventListener('msme:theme', onThemeSync);
      window.removeEventListener('msme:currency', onCurrencySync);
      window.removeEventListener('msme:language', onLanguageSync);
    };
  }, []);

  // Periodic live Tax Compliance notification toast (dismissible & pauseable)
  useEffect(() => {
    if (alertsPaused || liveTaxAlerts.length === 0) return;
    let hideTimer: ReturnType<typeof setTimeout> | undefined;

    const showNext = () => {
      const next = liveTaxAlerts[toastCursorRef.current % Math.min(liveTaxAlerts.length, 8)];
      toastCursorRef.current += 1;
      setUnreadAlertIds((prev) => (prev.includes(next.id) ? prev : [next.id, ...prev].slice(0, 8)));
      // On phones the pop-up would cover the page content; the bell badge
      // still counts the alert, so only show the floating toast from tablet up.
      if (window.matchMedia('(max-width: 767px)').matches) return;
      setActiveTaxToast(next);
      if (hideTimer) clearTimeout(hideTimer);
      hideTimer = setTimeout(() => setActiveTaxToast(null), 6500);
    };

    const initialTimer = setTimeout(showNext, 9000);
    const intervalTimer = setInterval(showNext, 45000);
    return () => {
      clearTimeout(initialTimer);
      clearInterval(intervalTimer);
      if (hideTimer) clearTimeout(hideTimer);
    };
  }, [alertsPaused, liveTaxAlerts]);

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
            aria-label="MsmeBooks Home"
            title="MsmeBooks Home"
            data-no-translate="true"
            onMouseEnter={() => prefetchRoute('/')}
            onClick={(e) => {
              e.preventDefault();
              go('/');
            }}
          >
            <span className="msme-gh-logo-wrap">
              <img
                src={MSME_LOGO_SRC}
                alt="MsmeBooks"
                className="msme-gh-logo-img msme-gh-logo-img-light"
                draggable={false}
                decoding="async"
              />
              <img
                src={MSME_LOGO_DARK_SRC}
                alt="MsmeBooks"
                className="msme-gh-logo-img msme-gh-logo-img-dark"
                draggable={false}
                decoding="async"
              />
            </span>
          </a>

          {/* Primary Desktop Navigation */}
          <nav className="msme-gh-nav" aria-label="Main Navigation">
            <a
              href="/"
              className={`msme-gh-link ${isActive('/') ? 'is-active' : ''}`}
              onMouseEnter={() => prefetchRoute('/')}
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
                    <span className="msme-gh-mega-eyebrow">{INDUSTRIES_LIST.length} Tailored Industry Blueprints</span>
                    <button
                      type="button"
                      className="msme-gh-mega-cta"
                      onClick={() => go('/use-cases-success-stories')}
                    >
                      Explore All Use Cases <ArrowRight className="msme-gh-ico-xs" />
                    </button>
                  </div>
                  <div className="msme-gh-industries-grid">
                    {INDUSTRY_COLUMNS.map((column, colIdx) => (
                      <div key={colIdx} className="msme-gh-industries-col">
                        {column.map((ind) => {
                          const IndIcon = ind.icon;
                          return (
                            <a
                              key={ind.label}
                              href={INDUSTRIES_PATH}
                              className="msme-gh-mega-item"
                              onClick={(e) => {
                                e.preventDefault();
                                go(INDUSTRIES_PATH);
                              }}
                            >
                              <IndIcon className="msme-gh-item-ico" />
                              <span>{ind.label}</span>
                            </a>
                          );
                        })}
                      </div>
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
                            {group.items.map((item) => {
                              const ItemIcon = item.icon;
                              return (
                                <li key={item.label}>
                                  <a
                                    href={item.path}
                                    className="msme-gh-mega-item"
                                    onClick={(e) => {
                                      e.preventDefault();
                                      go(item.path);
                                    }}
                                  >
                                    <ItemIcon className="msme-gh-item-ico" />
                                    <span>{item.label}</span>
                                  </a>
                                </li>
                              );
                            })}
                          </ul>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>
          </nav>

          {/* Right Action Bar (Utility pills moved to top bar; live Tax Calendar notification + Get Started) */}
          <div className="msme-gh-actions">
            {/* Explore Demo: opens the demo company picker */}
            <button
              type="button"
              className="msme-gh-demo-btn"
              onMouseEnter={() => prefetchRoute('/get-started')}
              onFocus={() => prefetchRoute('/get-started')}
              onClick={() => go('/get-started?screen=select-company')}
            >
              <PlayCircle className="msme-gh-ico-sm" />
              <span>Explore Demo</span>
            </button>

            {/* Dynamic Tax Calendar Notification Button */}
            <button
              type="button"
              className="msme-gh-outline-btn msme-gh-tax-btn"
              aria-label={`Pan-African Tax Calendar Notifications (${unreadAlertIds.length} upcoming alerts)`}
              onClick={() => {
                setOpenMenu(null);
                setActiveTaxToast(null);
                setTaxCalendarOpen(true);
              }}
            >
              <Bell className="msme-gh-ico-sm msme-gh-tax-bell" />
              <span>Tax Calendar</span>
              {unreadAlertIds.length > 0 && (
                <span className="msme-gh-tax-badge">{unreadAlertIds.length}</span>
              )}
            </button>

            {/* Get Started CTA */}
            <button
              type="button"
              className="msme-gh-primary-btn"
              onMouseEnter={() => prefetchRoute('/get-started')}
              onFocus={() => prefetchRoute('/get-started')}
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
                  <span>Industries ({INDUSTRIES_LIST.length})</span>
                  <ChevronDown className={`msme-gh-chevron ${mobileAccordion === 'industries' ? 'is-rotated' : ''}`} />
                </button>
                {mobileAccordion === 'industries' && (
                  <div className="msme-gh-drawer-subgrid">
                    {INDUSTRIES_LIST.map((ind) => {
                      const IndIcon = ind.icon;
                      return (
                        <a
                          key={ind.label}
                          href={INDUSTRIES_PATH}
                          className="msme-gh-drawer-sublink"
                          onClick={(e) => {
                            e.preventDefault();
                            go(INDUSTRIES_PATH);
                          }}
                        >
                          <IndIcon className="msme-gh-item-ico" />
                          <span>{ind.label}</span>
                        </a>
                      );
                    })}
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
                        {group.items.map((item) => {
                          const ItemIcon = item.icon;
                          return (
                            <a
                              key={item.label}
                              href={item.path}
                              className="msme-gh-drawer-sublink"
                              onClick={(e) => {
                                e.preventDefault();
                                go(item.path);
                              }}
                            >
                              <ItemIcon className="msme-gh-item-ico" />
                              <span>{item.label}</span>
                            </a>
                          );
                        })}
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
                  className="msme-gh-demo-btn msme-gh-full"
                  onClick={() => go('/get-started?screen=select-company')}
                >
                  <PlayCircle className="msme-gh-ico-sm" />
                  <span>Explore Demo</span>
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

      {/* Live Floating Tax Compliance Notification Toast */}
      {activeTaxToast && !taxCalendarOpen && (
        <div
          id="msme-tax-toast"
          role="status"
          aria-live="polite"
        >
          <div className="msme-tax-toast-icon">
            <Bell className="msme-gh-ico-sm" />
          </div>
          <div className="msme-tax-toast-body">
            <div className="msme-tax-toast-meta">
              <span>{activeTaxToast.flag} {activeTaxToast.country}</span>
              <span className="msme-tax-toast-due-pill">
                {activeTaxToast.daysLeft === 0
                  ? 'Due Today'
                  : activeTaxToast.daysLeft === 1
                  ? 'Due Tomorrow'
                  : `Due in ${activeTaxToast.daysLeft}d`}
              </span>
            </div>
            <div className="msme-tax-toast-title">{activeTaxToast.tax}</div>
            <div className="msme-tax-toast-sub">
              {activeTaxToast.authority} • {activeTaxToast.due}
            </div>
            <div className="msme-tax-toast-actions">
              <button
                type="button"
                className="msme-tax-toast-open"
                onClick={() => {
                  setActiveTaxToast(null);
                  setTaxCalendarOpen(true);
                }}
              >
                Open Tax Calendar (14 Countries) →
              </button>
              <button
                type="button"
                className="msme-tax-toast-mute"
                onClick={() => {
                  setAlertsPaused(true);
                  setActiveTaxToast(null);
                }}
              >
                Mute
              </button>
            </div>
          </div>
          <button
            type="button"
            className="msme-tax-toast-close"
            aria-label="Dismiss tax notification"
            onClick={() => setActiveTaxToast(null)}
          >
            <X className="msme-gh-ico-xs" />
          </button>
        </div>
      )}

      {/* Interactive Pan-African Tax Calendar & Live Notifications Modal (14 African Markets) */}
      {taxCalendarOpen && (
        <div
          id="msme-tax-modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Pan-African Tax Compliance Calendar and Notifications"
          onClick={() => setTaxCalendarOpen(false)}
        >
          <div className="msme-tax-modal" onClick={(e) => e.stopPropagation()}>
            <div className="msme-tax-modal-head">
              <div className="msme-tax-modal-title">
                <CalendarDays className="msme-gh-ico-md" />
                <div>
                  <h3>Pan-African Statutory Tax Calendar &amp; Live Alerts</h3>
                  <p>Live filing countdowns across {TAX_CALENDAR_ENTRIES.length} African tax jurisdictions</p>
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

            {/* Interactive Toolbar: Live Alerts vs Full Country Directory + Search & Mute Controls */}
            <div className="msme-tax-toolbar">
              <div className="msme-tax-tabs">
                <button
                  type="button"
                  onClick={() => setTaxTab('alerts')}
                  className={`msme-tax-tab ${taxTab === 'alerts' ? 'is-active' : ''}`}
                >
                  <Bell className="msme-gh-ico-xs" />
                  <span>Live Deadlines ({liveTaxAlerts.length})</span>
                </button>
                <button
                  type="button"
                  onClick={() => setTaxTab('directory')}
                  className={`msme-tax-tab ${taxTab === 'directory' ? 'is-active' : ''}`}
                >
                  <Globe className="msme-gh-ico-xs" />
                  <span>All {TAX_CALENDAR_ENTRIES.length} African Countries</span>
                </button>
              </div>

              <div className="msme-tax-toolbar-right">
                {unreadAlertIds.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setUnreadAlertIds([])}
                    className="msme-tax-tool-btn"
                  >
                    <CheckCheck className="msme-gh-ico-xs" />
                    <span>Mark all read</span>
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setAlertsPaused((v) => !v)}
                  className="msme-tax-tool-btn"
                >
                  {alertsPaused ? <Bell className="msme-gh-ico-xs" /> : <BellOff className="msme-gh-ico-xs" />}
                  <span>{alertsPaused ? 'Resume Alerts' : 'Pause Alerts'}</span>
                </button>
              </div>
            </div>

            {taxTab === 'alerts' ? (
              <div className="msme-tax-alerts-list">
                {liveTaxAlerts.slice(0, 12).map((alert) => {
                  const isUnread = unreadAlertIds.includes(alert.id);
                  const urgency =
                    alert.daysLeft <= 3 ? 'is-urgent' : alert.daysLeft <= 10 ? 'is-soon' : 'is-normal';
                  return (
                    <div
                      key={alert.id}
                      className={`msme-tax-alert-row ${isUnread ? 'is-unread' : ''}`}
                      onClick={() =>
                        setUnreadAlertIds((prev) => prev.filter((id) => id !== alert.id))
                      }
                    >
                      <div className="msme-tax-alert-left">
                        <span className="msme-tax-alert-flag">{alert.flag}</span>
                        <div>
                          <div className="msme-tax-alert-title">
                            <strong>{alert.country}:</strong> {alert.tax}
                          </div>
                          <div className="msme-tax-alert-sub">
                            {alert.authority} • {alert.due}
                          </div>
                        </div>
                      </div>
                      <span className={`msme-tax-countdown ${urgency}`}>
                        <Clock className="msme-gh-ico-xs" />
                        <span>
                          {alert.daysLeft === 0
                            ? 'Due Today'
                            : alert.daysLeft === 1
                            ? 'Due Tomorrow'
                            : `In ${alert.daysLeft} days`}
                        </span>
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <>
                <div className="msme-tax-filter-bar">
                  <div className="msme-tax-search-wrap">
                    <Search className="msme-gh-ico-xs msme-tax-search-ico" />
                    <input
                      type="search"
                      value={taxSearch}
                      onChange={(e) => setTaxSearch(e.target.value)}
                      placeholder="Search country, tax authority (FIRS, KRA, GRA, SARS, RRA, URA, TRA, ZRA...)"
                      className="msme-tax-search-input"
                    />
                  </div>
                  <div className="msme-tax-region-pills">
                    {['All', 'West Africa', 'East Africa', 'Southern Africa', 'North Africa', 'Central Africa'].map((reg) => (
                      <button
                        key={reg}
                        type="button"
                        onClick={() => setTaxRegionFilter(reg)}
                        className={`msme-tax-region-pill ${taxRegionFilter === reg ? 'is-active' : ''}`}
                      >
                        {reg}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="msme-tax-grid">
                  {TAX_CALENDAR_ENTRIES.filter((entry) => {
                    const matchesRegion = taxRegionFilter === 'All' || entry.region === taxRegionFilter;
                    const q = taxSearch.trim().toLowerCase();
                    const matchesSearch =
                      !q ||
                      entry.country.toLowerCase().includes(q) ||
                      entry.authority.toLowerCase().includes(q) ||
                      entry.deadlines.some((d) => d.tax.toLowerCase().includes(q));
                    return matchesRegion && matchesSearch;
                  }).map((region) => (
                    <div key={region.id} className="msme-tax-card">
                      <div className="msme-tax-card-head">
                        <span>{region.flag}</span>
                        <div>
                          <strong>{region.country}</strong>
                          <div className="msme-tax-card-auth">{region.authority}</div>
                        </div>
                      </div>
                      <ul>
                        {region.deadlines.map((item) => (
                          <li key={item.tax}>
                            <CheckCircle2 className="msme-gh-ico-xs msme-tax-check" />
                            <div>
                              <div className="msme-tax-name">{item.tax}</div>
                              <div className="msme-tax-due">
                                {item.due}
                                {typeof item.dayOfMonth === 'number' && (
                                  <span className="msme-tax-inline-days">
                                    {' '}• {computeDaysUntil(item.dayOfMonth) === 0 ? 'Due Today' : `${computeDaysUntil(item.dayOfMonth)}d left`}
                                  </span>
                                )}
                              </div>
                            </div>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </>
            )}

            <div className="msme-tax-modal-foot">
              <span>Never miss a statutory deadline across 14+ African tax authorities.</span>
              <div className="msme-tax-foot-actions">
                <button
                  type="button"
                  className="msme-gh-outline-btn"
                  onClick={() => {
                    setTaxCalendarOpen(false);
                    go('/get-started?screen=select-company');
                  }}
                >
                  Explore Live Demo
                </button>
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
        </div>
      )}
    </>
  );
};
