import React, { useEffect, useState } from 'react';
import {
  X,
  Check,
  Calendar,
  Building2,
  Video,
  Phone,
  User,
  ArrowRight,
  Sparkles,
  CheckCircle2,
  Layers,
  MessageSquare,
  Copy,
  Plus,
} from 'lucide-react';
import { CountrySearchSelect, PhoneWithCountryCode, dialCodeFor } from './forms/CountryFields';
import {
  DEMO_BOOKED_EVENT,
  DemoBookingPayload,
  OPEN_DEMO_MODAL_EVENT,
  OpenDemoModalOptions,
  consumePendingDemoModal,
} from './demoModalBus';

const BASE_SECTORS = [
  'Retail & Supermarkets',
  'Pharmacies & Health Clinics',
  'Wholesale & FMCG Distribution',
  'Restaurants & Hospitality',
  'Manufacturing & Agro-Processing',
  'Multi-Branch Chain / Other',
];

const TIME_SLOTS = [
  '10:00 AM WAT (Morning)',
  '01:00 PM WAT (Midday)',
  '03:30 PM WAT (Afternoon)',
  '05:00 PM WAT (Late Afternoon)',
];

const PLATFORMS = [
  { id: 'Google Meet', label: 'Google Meet (Browser / Instant)', icon: Video },
  { id: 'Zoom', label: 'Zoom Video Conference', icon: Video },
  { id: 'WhatsApp Video', label: 'WhatsApp Video Call', icon: Phone },
  { id: 'In-Person (HQ)', label: 'In-Person (Lagos or Abuja Office)', icon: Building2 },
] as const;

const POPULAR_MODULE_OPTIONS = [
  { id: 'mod-adv-pos', label: 'Touch POS & Cash Registers' },
  { id: 'mod-adv-inventory', label: 'Multi-Warehouse Inventory' },
  { id: 'mod-adv-accounting', label: 'Bulk/Batch Accounting' },
  { id: 'mod-barcode-management', label: 'Barcode & Expiry Tracking' },
  { id: 'mod-tax-wht', label: 'FIRS / KRA Tax & WHT' },
  { id: 'mod-payroll-hrms', label: 'Automated Payroll & HR' },
  { id: 'mod-purchase-orders', label: 'Purchase Orders & Supplier Bills' },
  { id: 'mod-branch-transfer', label: 'Inter-Branch Stock Transfers' },
  { id: 'mod-crm-loyalty', label: 'CRM & Customer Loyalty' },
  { id: 'mod-einvoicing', label: 'E-Invoicing & Fiscal Receipts' },
  { id: 'mod-bank-recon', label: 'Bank & Mobile Money Reconciliation' },
  { id: 'mod-multi-currency', label: 'Multi-Currency Accounting' },
  { id: 'mod-expenses', label: 'Expenses & Petty Cash' },
  { id: 'mod-fixed-assets', label: 'Fixed Assets Register' },
  { id: 'mod-budgeting', label: 'Budgeting & Cost Centres' },
  { id: 'mod-production-bom', label: 'Production & Bill of Materials' },
  { id: 'mod-projects', label: 'Projects & Job Costing' },
  { id: 'mod-restaurant-kds', label: 'Restaurant Tables & Kitchen Display' },
  { id: 'mod-hotel-pms', label: 'Hotel Rooms & Guest Folios' },
  { id: 'mod-pharmacy-fefo', label: 'Pharmacy Batches & FEFO' },
  { id: 'mod-ecommerce', label: 'E-commerce Online Store' },
  { id: 'mod-booking-rental', label: 'Bookings & Rentals' },
  { id: 'mod-fleet-delivery', label: 'Fleet & Delivery Tracking' },
  { id: 'mod-whatsapp', label: 'WhatsApp Invoices & Alerts' },
  { id: 'mod-portal', label: 'Customer & Supplier Portal' },
  { id: 'mod-ai-reports', label: 'AI Business Analyst & Reports' },
];

/** Subscription plans shown at the top of the demo form (base monthly NGN, dynamically converted to active currency). */
const DEMO_PLAN_OPTIONS: { id: string; name: string; ngn: number | null }[] = [
  { id: 'starter', name: 'Starter', ngn: 4500 },
  { id: 'growth', name: 'Growth', ngn: 9000 },
  { id: 'business', name: 'Business', ngn: 15000 },
  { id: 'premium', name: 'Premium', ngn: 50000 },
  { id: 'enterprise', name: 'Enterprise', ngn: 150000 },
  { id: 'superior', name: 'Superior', ngn: 300000 },
  { id: 'ultimate', name: 'Ultimate', ngn: 500000 },
  { id: 'ultimate-prime', name: 'Ultimate-Prime', ngn: 800000 },
  { id: 'custom', name: 'Custom', ngn: null },
];

const DEMO_CURRENCY_META: Record<string, { symbol: string; perNgn: number }> = {
  NGN: { symbol: '₦', perNgn: 1 },
  USD: { symbol: '$', perNgn: 1 / 1500 },
  KES: { symbol: 'KSh', perNgn: 130 / 1500 },
  EUR: { symbol: '€', perNgn: 0.92 / 1500 },
  GBP: { symbol: '£', perNgn: 0.79 / 1500 },
};

function readActiveCurrencyCode(): string {
  try {
    const saved = localStorage.getItem('msmebooks-currency')?.toUpperCase();
    if (saved && DEMO_CURRENCY_META[saved]) return saved;
  } catch {
    // ignore storage errors
  }
  return 'NGN';
}

function formatDemoPlanPrice(ngn: number | null, currencyCode: string): string {
  if (ngn === null) return 'Custom Enterprise Pricing';
  const meta = DEMO_CURRENCY_META[currencyCode] || DEMO_CURRENCY_META.NGN;
  const converted = ngn * meta.perNgn;
  if (currencyCode === 'NGN') {
    const k = ngn / 1000;
    const label = Number.isInteger(k) ? `${k}k` : `${k.toFixed(1)}k`;
    return `₦${label}/mo`;
  }
  if (converted >= 1000) {
    const k = converted / 1000;
    return `${meta.symbol}${k >= 10 ? Math.round(k) : k.toFixed(1)}k/mo`;
  }
  return `${meta.symbol}${Math.max(1, Math.round(converted)).toLocaleString()}/mo`;
}

const CUSTOM_MODULE_PREFIX = 'custom:';
const moduleLabel = (id: string) =>
  id.startsWith(CUSTOM_MODULE_PREFIX)
    ? id.slice(CUSTOM_MODULE_PREFIX.length)
    : POPULAR_MODULE_OPTIONS.find((m) => m.id === id)?.label || id;

const CURRENCY_TO_COUNTRY: Record<string, string> = {
  NGN: 'Nigeria',
  GHS: 'Ghana',
  KES: 'Kenya',
  RWF: 'Rwanda',
  ZAR: 'South Africa',
  UGX: 'Uganda',
  GBP: 'United Kingdom',
  USD: 'United States / Global',
  EUR: 'United States / Global',
};

function defaultTomorrowDate(): string {
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + 1);
  return tomorrow.toISOString().split('T')[0];
}

function defaultCountryFromStorage(): string {
  try {
    const code = localStorage.getItem('msmebooks-currency')?.toUpperCase();
    if (code && CURRENCY_TO_COUNTRY[code]) return CURRENCY_TO_COUNTRY[code];
  } catch {
    // ignore storage errors
  }
  return 'Nigeria';
}

function matchIndustrySector(raw?: string): string {
  if (!raw || !raw.trim()) return BASE_SECTORS[0];
  const lower = raw.toLowerCase();
  if (lower.includes('retail') || lower.includes('supermarket') || lower.includes('store')) {
    return 'Retail & Supermarkets';
  }
  if (lower.includes('pharm') || lower.includes('health') || lower.includes('clinic') || lower.includes('hospital')) {
    return 'Pharmacies & Health Clinics';
  }
  if (lower.includes('wholesale') || lower.includes('distrib') || lower.includes('fmcg') || lower.includes('logistics')) {
    return 'Wholesale & FMCG Distribution';
  }
  if (lower.includes('restaur') || lower.includes('hospitality') || lower.includes('hotel') || lower.includes('food')) {
    return 'Restaurants & Hospitality';
  }
  if (lower.includes('manufact') || lower.includes('agro') || lower.includes('production') || lower.includes('factory')) {
    return 'Manufacturing & Agro-Processing';
  }
  return raw.trim();
}

export const GlobalDemoModal: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [createdRef, setCreatedRef] = useState('');
  const [sourceTag, setSourceTag] = useState<string>('website');
  const [customModule, setCustomModule] = useState('');
  const [activeCurrency, setActiveCurrency] = useState<string>(readActiveCurrencyCode);

  useEffect(() => {
    const onCurrency = (e: Event) => {
      const code = String((e as CustomEvent<string>).detail || '').toUpperCase();
      if (DEMO_CURRENCY_META[code]) setActiveCurrency(code);
    };
    window.addEventListener('msme:currency', onCurrency);
    return () => window.removeEventListener('msme:currency', onCurrency);
  }, []);

  const [formData, setFormData] = useState({
    fullName: '',
    businessName: '',
    email: '',
    phone: '',
    country: defaultCountryFromStorage(),
    industry: BASE_SECTORS[0],
    branchesCount: '2-5 Outlets',
    preferredDate: defaultTomorrowDate(),
    preferredTimeSlot: TIME_SLOTS[0],
    meetingPlatform: 'Google Meet' as 'Google Meet' | 'Zoom' | 'WhatsApp Video' | 'In-Person (HQ)',
    plan: 'growth',
    phoneCountry: defaultCountryFromStorage(),
    selectedModules: ['mod-adv-pos', 'mod-adv-inventory', 'mod-adv-accounting'] as string[],
    notes: '',
  });

  useEffect(() => {
    const openWithDetail = (detail: OpenDemoModalOptions) => {
      setSubmitted(false);
      setCopiedLink(false);
      setSourceTag(detail.source || window.location.pathname || 'website');
      setFormData((prev) => ({
        ...prev,
        country: detail.country || defaultCountryFromStorage(),
        industry: detail.industry ? matchIndustrySector(detail.industry) : prev.industry,
        preferredDate: prev.preferredDate || defaultTomorrowDate(),
        selectedModules:
          detail.modules && detail.modules.length > 0 ? detail.modules : prev.selectedModules,
        notes: detail.notes !== undefined ? detail.notes : prev.notes,
      }));
      setIsOpen(true);
    };

    const onOpen = (event: Event) => {
      consumePendingDemoModal();
      openWithDetail((event as CustomEvent<OpenDemoModalOptions>).detail ?? {});
    };

    window.addEventListener(OPEN_DEMO_MODAL_EVENT, onOpen);
    const pending = consumePendingDemoModal();
    if (pending) openWithDetail(pending);
    return () => window.removeEventListener(OPEN_DEMO_MODAL_EVENT, onOpen);
  }, []);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  if (!isOpen) return null;

  const addCustomModule = () => {
    const name = customModule.trim().replace(/\s+/g, ' ');
    if (!name) return;
    const id = `${CUSTOM_MODULE_PREFIX}${name}`;
    setFormData((prev) =>
      prev.selectedModules.some((m) => m.toLowerCase() === id.toLowerCase())
        ? prev
        : { ...prev, selectedModules: [...prev.selectedModules, id] },
    );
    setCustomModule('');
  };

  const customModules = formData.selectedModules.filter((m) => m.startsWith(CUSTOM_MODULE_PREFIX));
  const selectedPlan = DEMO_PLAN_OPTIONS.find((p) => p.id === formData.plan) || DEMO_PLAN_OPTIONS[1];

  const sectorOptions = BASE_SECTORS.includes(formData.industry)
    ? BASE_SECTORS
    : [formData.industry, ...BASE_SECTORS];

  const handleModuleToggle = (moduleId: string) => {
    setFormData((prev) => {
      const exists = prev.selectedModules.includes(moduleId);
      return {
        ...prev,
        selectedModules: exists
          ? prev.selectedModules.filter((id) => id !== moduleId)
          : [...prev.selectedModules, moduleId],
      };
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const generatedRef = `MB-DEMO-${randomSuffix}`;

    const booking: DemoBookingPayload = {
      bookingRef: generatedRef,
      fullName: formData.fullName,
      businessName: formData.businessName,
      email: formData.email,
      phone: `${dialCodeFor(formData.phoneCountry)} ${formData.phone}`.trim(),
      country: formData.country,
      industry: formData.industry,
      interestedModules: formData.selectedModules.map(moduleLabel),
      plan: selectedPlan.name,
      preferredDate: formData.preferredDate,
      preferredTimeSlot: formData.preferredTimeSlot,
      meetingPlatform: formData.meetingPlatform,
      branchesCount: formData.branchesCount,
      notes: formData.notes,
      status: 'Scheduled',
      source: sourceTag,
      createdAt: new Date().toISOString(),
    };

    try {
      const existing = JSON.parse(localStorage.getItem('msmebooks_demo_bookings') || '[]');
      const next = Array.isArray(existing) ? [booking, ...existing] : [booking];
      localStorage.setItem('msmebooks_demo_bookings', JSON.stringify(next));
    } catch {
      // ignore storage errors
    }

    window.dispatchEvent(new CustomEvent<DemoBookingPayload>(DEMO_BOOKED_EVENT, { detail: booking }));

    setCreatedRef(generatedRef);
    setSubmitted(true);
  };

  const handleClose = () => {
    setSubmitted(false);
    setIsOpen(false);
  };

  const getGoogleCalendarUrl = () => {
    const title = encodeURIComponent(`MsmeBooks Executive Walkthrough (${formData.businessName})`);
    const details = encodeURIComponent(
      `Personalized MsmeBooks Walkthrough\nBooking Ref: ${createdRef}\nAttendee: ${formData.fullName} (${formData.businessName})\nPlatform: ${formData.meetingPlatform}\nTime Slot: ${formData.preferredTimeSlot}\nPlan: ${selectedPlan.name}\nModules: ${formData.selectedModules.map(moduleLabel).join(', ')}\nWhatsApp: +234 905 244 6787`
    );
    const location = encodeURIComponent(formData.meetingPlatform);
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&details=${details}&location=${location}`;
  };

  const whatsappUrl = `https://wa.me/2349052446787?text=${encodeURIComponent(
    `Hello MsmeBooks Team! I have just booked an executive product walkthrough for ${formData.businessName}.\nBooking Ref: ${createdRef}\nPreferred Date: ${formData.preferredDate} at ${formData.preferredTimeSlot}\nLooking forward to meeting your solutions architect!`
  )}`;

  const handleCopyInvite = () => {
    const summary = `MsmeBooks Walkthrough Booking:
Ref: ${createdRef}
Business: ${formData.businessName}
Contact: ${formData.fullName} (${formData.phone})
Date: ${formData.preferredDate} (${formData.preferredTimeSlot})
Platform: ${formData.meetingPlatform}
Hotline: +234 905 244 6787`;
    navigator.clipboard?.writeText(summary).catch(() => {});
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  return (
    <div
      id="msme-global-demo-modal"
      className="msme-dm-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="msme-dm-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose();
      }}
    >
      <div className="msme-dm-card">
        {/* Modal Header */}
        <div className="msme-dm-header">
          <div>
            <div className="msme-dm-badge">
              <Calendar className="msme-dm-ico-sm" />
              <span>Personalized Walkthrough · 30 Minutes</span>
            </div>
            <h2 id="msme-dm-title" className="msme-dm-title">
              Schedule Your MsmeBooks Demo
            </h2>
            <p className="msme-dm-subtitle">
              Get a live, 1-on-1 walkthrough customized with your industry&apos;s workflow, multi-branch setup, and grandfathered 40% bulk discount review.
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="msme-dm-close"
            aria-label="Close demo booking modal"
          >
            <X className="msme-dm-ico-md" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="msme-dm-body">
          {submitted ? (
            <div className="msme-dm-success">
              <div className="msme-dm-success-icon">
                <Check style={{ width: 34, height: 34, strokeWidth: 3 }} />
              </div>

              <div className="msme-dm-success-head">
                <span className="msme-dm-ref-label">Confirmation Reference</span>
                <div className="msme-dm-ref-code">{createdRef}</div>
                <h3 className="msme-dm-success-title">Walkthrough Scheduled Successfully!</h3>
                <p className="msme-dm-success-desc">
                  Thank you, <strong>{formData.fullName}</strong>. We have allocated an MsmeBooks Senior Solutions Architect for{' '}
                  <strong>{formData.businessName}</strong>.
                </p>
              </div>

              <div className="msme-dm-summary-box">
                <div className="msme-dm-summary-row">
                  <span>Date &amp; Time:</span>
                  <strong>
                    <Calendar className="msme-dm-ico-sm" />
                    {formData.preferredDate} ({formData.preferredTimeSlot})
                  </strong>
                </div>
                <div className="msme-dm-summary-row">
                  <span>Meeting Format:</span>
                  <strong>{formData.meetingPlatform}</strong>
                </div>
                <div className="msme-dm-summary-row">
                  <span>Assigned Specialists:</span>
                  <strong>Eng. Tunde &amp; Chioma (Enterprise SME Team)</strong>
                </div>
                <div className="msme-dm-summary-row is-last">
                  <span>Target Modules:</span>
                  <strong className="is-accent">{formData.selectedModules.length} Modules in Scope</strong>
                </div>
              </div>

              <div className="msme-dm-success-actions">
                <a
                  href={getGoogleCalendarUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="msme-dm-btn-cal"
                >
                  <Calendar className="msme-dm-ico-sm" />
                  <span>Add to Google Calendar</span>
                </a>
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="msme-dm-btn-wa"
                >
                  <MessageSquare className="msme-dm-ico-sm" />
                  <span>Confirm on WhatsApp</span>
                </a>
              </div>

              <div className="msme-dm-success-footer">
                <button type="button" onClick={handleCopyInvite} className="msme-dm-link-btn">
                  <Copy className="msme-dm-ico-sm" />
                  <span>{copiedLink ? 'Booking Copied!' : 'Copy Booking Details'}</span>
                </button>
                <span className="msme-dm-sep">•</span>
                <button type="button" onClick={handleClose} className="msme-dm-link-btn is-primary">
                  Close Window
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="msme-dm-form">
              {/* Info Callout */}
              <div className="msme-dm-callout">
                <Sparkles className="msme-dm-callout-ico" />
                <span>
                  Our specialists will prepare a simulation pre-populated with your sector&apos;s inventory units, cashier registers, and local African tax settings.
                </span>
              </div>

              {/* Selected Plan */}
              <div className="msme-dm-section">
                <h3 className="msme-dm-sec-heading">
                  <Sparkles className="msme-dm-ico-sm" />
                  <span>Selected Plan</span>
                </h3>
                <div className="msme-dm-plan-grid" role="radiogroup" aria-label="Selected Plan">
                  {DEMO_PLAN_OPTIONS.map((plan) => {
                    const active = formData.plan === plan.id;
                    return (
                      <button
                        type="button"
                        key={plan.id}
                        role="radio"
                        aria-checked={active}
                        onClick={() => setFormData({ ...formData, plan: plan.id })}
                        className={`msme-dm-plan ${active ? 'is-selected' : ''}`}
                      >
                        <span className="msme-dm-plan-name">{plan.name}</span>
                        <span
                          className="msme-dm-plan-price"
                          data-no-currency-convert={plan.ngn !== null ? 'true' : undefined}
                        >
                          {formatDemoPlanPrice(plan.ngn, activeCurrency)}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 1. Modules You Want to See in the Walkthrough */}
              <div className="msme-dm-section">
                <div className="msme-dm-sec-row">
                  <h3 className="msme-dm-sec-heading">
                    <Layers className="msme-dm-ico-sm" />
                    <span>1. Modules You Want to See in the Walkthrough</span>
                  </h3>
                  <span className="msme-dm-count">{formData.selectedModules.length} selected</span>
                </div>

                <div className="msme-dm-modules-grid">
                  {POPULAR_MODULE_OPTIONS.map((mod) => {
                    const isSelected = formData.selectedModules.includes(mod.id);
                    return (
                      <button
                        type="button"
                        key={mod.id}
                        onClick={() => handleModuleToggle(mod.id)}
                        className={`msme-dm-module-chip ${isSelected ? 'is-selected' : ''}`}
                      >
                        <span className="msme-dm-truncate">{mod.label}</span>
                        {isSelected && <CheckCircle2 className="msme-dm-chip-check" />}
                      </button>
                    );
                  })}
                  {customModules.map((id) => (
                    <button
                      type="button"
                      key={id}
                      onClick={() => handleModuleToggle(id)}
                      className="msme-dm-module-chip is-selected"
                      title="Remove this module"
                    >
                      <span className="msme-dm-truncate">{moduleLabel(id)}</span>
                      <X className="msme-dm-chip-check" />
                    </button>
                  ))}
                </div>

                <div className="msme-dm-custom-module">
                  <input
                    type="text"
                    value={customModule}
                    onChange={(e) => setCustomModule(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addCustomModule();
                      }
                    }}
                    placeholder="Need something else? Type your preferred module"
                    aria-label="Add your preferred module"
                  />
                  <button type="button" onClick={addCustomModule} disabled={!customModule.trim()}>
                    <Plus className="msme-dm-ico-sm" />
                    <span>Add Module</span>
                  </button>
                </div>
              </div>

              {/* 2. Business Owner & Contact Details */}
              <div className="msme-dm-section">
                <h3 className="msme-dm-sec-heading">
                  <User className="msme-dm-ico-sm" />
                  <span>2. Business Owner &amp; Contact Details</span>
                </h3>

                <div className="msme-dm-grid-2">
                  <div className="msme-dm-field">
                    <label>
                      Your Full Name <span className="msme-dm-req">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      placeholder="e.g. Alhaji Ibrahim Danladi"
                    />
                  </div>

                  <div className="msme-dm-field">
                    <label>
                      Company / Business Name <span className="msme-dm-req">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.businessName}
                      onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                      placeholder="e.g. Apex Supermarkets Ltd"
                    />
                  </div>

                  <div className="msme-dm-field">
                    <label>
                      Work Email <span className="msme-dm-req">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="e.g. ibrahim@apexmart.ng"
                    />
                  </div>

                  <div className="msme-dm-field">
                    <label>
                      Phone / WhatsApp Number <span className="msme-dm-req">*</span>
                    </label>
                    <PhoneWithCountryCode
                      countryName={formData.phoneCountry}
                      onCountryChange={(name) => setFormData({ ...formData, phoneCountry: name })}
                      value={formData.phone}
                      onChange={(phone) => setFormData({ ...formData, phone })}
                      required
                      placeholder="803 123 4567"
                    />
                  </div>
                </div>

                <div className="msme-dm-grid-3">
                  <div className="msme-dm-field">
                    <label>Country / Market</label>
                    <CountrySearchSelect
                      value={formData.country}
                      onChange={(name) => setFormData({ ...formData, country: name, phoneCountry: name })}
                    />
                  </div>

                  <div className="msme-dm-field">
                    <label>Industry Sector</label>
                    <select
                      value={formData.industry}
                      onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                    >
                      {sectorOptions.map((sector) => (
                        <option key={sector} value={sector}>
                          {sector}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="msme-dm-field">
                    <label>Store / Branch Footprint</label>
                    <select
                      value={formData.branchesCount}
                      onChange={(e) => setFormData({ ...formData, branchesCount: e.target.value })}
                    >
                      <option value="Single Location">Single Location / Main Store</option>
                      <option value="2-5 Outlets">2 – 5 Outlets / Warehouses</option>
                      <option value="6-15 Outlets">6 – 15 Outlets / Chain</option>
                      <option value="16+ Outlets">16+ Outlets / Regional Network</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* 3. Preferred Date, Time & Format */}
              <div className="msme-dm-section">
                <h3 className="msme-dm-sec-heading">
                  <Calendar className="msme-dm-ico-sm" />
                  <span>3. Preferred Date, Time &amp; Format</span>
                </h3>

                <div className="msme-dm-grid-2">
                  <div className="msme-dm-field">
                    <label>
                      Preferred Date <span className="msme-dm-req">*</span>
                    </label>
                    <input
                      type="date"
                      required
                      value={formData.preferredDate}
                      onChange={(e) => setFormData({ ...formData, preferredDate: e.target.value })}
                    />
                  </div>

                  <div className="msme-dm-field">
                    <label>Preferred Time Slot</label>
                    <select
                      value={formData.preferredTimeSlot}
                      onChange={(e) =>
                        setFormData({ ...formData, preferredTimeSlot: e.target.value })
                      }
                    >
                      {TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>
                          {slot}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="msme-dm-field">
                  <label>Preferred Meeting Platform</label>
                  <div className="msme-dm-grid-2 is-tight">
                    {PLATFORMS.map((platform) => {
                      const isChosen = formData.meetingPlatform === platform.id;
                      const Icon = platform.icon;
                      return (
                        <button
                          type="button"
                          key={platform.id}
                          onClick={() => setFormData({ ...formData, meetingPlatform: platform.id })}
                          className={`msme-dm-platform-btn ${isChosen ? 'is-selected' : ''}`}
                        >
                          <Icon className="msme-dm-platform-ico" />
                          <span className="msme-dm-truncate">{platform.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="msme-dm-field">
                  <label>Specific Operational Questions or Challenges (Optional)</label>
                  <textarea
                    rows={2}
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="e.g. How does offline POS cache sales when Lagos internet drops? How do we migrate 12,000 SKUs from QuickBooks?"
                  />
                </div>
              </div>

              {/* Submit Button & Trust Bar */}
              <div className="msme-dm-submit-wrap">
                <button type="submit" className="msme-dm-submit-btn">
                  <Calendar className="msme-dm-ico-md" />
                  <span>Confirm &amp; Schedule Personalized Walkthrough</span>
                  <ArrowRight className="msme-dm-ico-md" />
                </button>

                <div className="msme-dm-trust-bar">
                  <span>
                    <CheckCircle2 className="msme-dm-trust-ico" />
                    Zero commitment
                  </span>
                  <span className="msme-dm-sep">•</span>
                  <span>
                    <CheckCircle2 className="msme-dm-trust-ico" />
                    Senior architect guided
                  </span>
                  <span className="msme-dm-sep">•</span>
                  <span>
                    <CheckCircle2 className="msme-dm-trust-ico" />
                    Instant calendar confirmation
                  </span>
                </div>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
