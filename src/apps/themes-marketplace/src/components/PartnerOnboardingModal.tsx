import React, { useEffect, useState } from 'react';
import {
  X,
  Store,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Building2,
  Wallet,
  Layers,
  Upload,
  ShieldCheck,
  Sparkles,
  FileCode,
  Send,
  AlertCircle,
  Check,
  Globe,
  Phone,
  Mail,
} from 'lucide-react';
import {
  AfricanRegion,
  CurrencyCode,
  Industry,
  MarketplaceCategory,
  PartnerOnboardingApplication,
} from '../types/marketplace';
import { formatCurrency } from '../utils/currency';

interface PartnerOnboardingModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCurrency: CurrencyCode;
  existingApplication?: PartnerOnboardingApplication | null;
  onSubmitApplication: (application: PartnerOnboardingApplication) => void;
  onOpenVendorPortal: () => void;
}

const INDUSTRY_OPTIONS: Industry[] = [
  'Retail & Supermarket',
  'Fashion & Apparel',
  'Electronics & Gadgets',
  'Restaurant & Food',
  'Hotel & Hospitality',
  'Beauty & Spa',
  'Healthcare & Pharmacy',
  'Real Estate',
  'Logistics & Transportation',
  'Professional Services',
  'Education & Training',
  'Portfolio & Agency',
];

const MSMEBOOKS_MODULES = [
  'MsmeBooks POS',
  'MsmeBooks Inventory',
  'MsmeBooks Accounting',
  'MsmeBooks Invoicing',
  'MsmeBooks Booking',
  'MsmeBooks CRM',
  'MsmeBooks Ecommerce',
  'MsmeBooks Restaurant',
  'MsmeBooks Hotel/PMS',
];

const FRAMEWORK_OPTIONS = [
  'React + Tailwind CSS',
  'Next.js App Router',
  'HTML5 + Print/VAT PDF Engine',
  'Figma Design System + Tokens',
  'Vue / Nuxt Storefront',
];

export const PartnerOnboardingModal: React.FC<PartnerOnboardingModalProps> = ({
  isOpen,
  onClose,
  selectedCurrency,
  existingApplication = null,
  onSubmitApplication,
  onOpenVendorPortal,
}) => {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [formError, setFormError] = useState<string>('');

  // Step 1: Studio & Partner Identity
  const [businessName, setBusinessName] = useState<string>('');
  const [contactName, setContactName] = useState<string>('');
  const [contactRole, setContactRole] = useState<string>('Founder & Lead Developer');
  const [email, setEmail] = useState<string>('');
  const [whatsappPhone, setWhatsappPhone] = useState<string>('');
  const [country, setCountry] = useState<string>('Nigeria');
  const [region, setRegion] = useState<AfricanRegion>('west-africa');
  const [portfolioUrl, setPortfolioUrl] = useState<string>('');
  const [specializations, setSpecializations] = useState<Industry[]>([
    'Retail & Supermarket',
  ]);

  // Step 2: Payout & Compliance
  const [payoutMethod, setPayoutMethod] = useState<'bank_transfer' | 'mobile_money' | 'paypal'>(
    'bank_transfer'
  );
  const [payoutDetails, setPayoutDetails] = useState<string>('');
  const [taxId, setTaxId] = useState<string>('');

  // Step 3: First Template / Theme Submission
  const [includeFirstTemplate, setIncludeFirstTemplate] = useState<boolean>(true);
  const [templateTitle, setTemplateTitle] = useState<string>('');
  const [templateTagline, setTemplateTagline] = useState<string>('');
  const [templateDescription, setTemplateDescription] = useState<string>('');
  const [category, setCategory] = useState<MarketplaceCategory>('ecommerce-templates');
  const [industry, setIndustry] = useState<Industry>('Retail & Supermarket');
  const [framework, setFramework] = useState<string>(FRAMEWORK_OPTIONS[0]);
  const [isFree, setIsFree] = useState<boolean>(false);
  const [priceUSD, setPriceUSD] = useState<number>(49);
  const [implementationCostUSD, setImplementationCostUSD] = useState<number>(35);
  const [demoUrl, setDemoUrl] = useState<string>('https://demo.yourstudio.africa');
  const [compatibleModules, setCompatibleModules] = useState<string[]>([
    'MsmeBooks POS',
    'MsmeBooks Inventory',
  ]);
  const [packageFileName, setPackageFileName] = useState<string>('');
  const [agreedToTerms, setAgreedToTerms] = useState<boolean>(true);

  const [submittedRecord, setSubmittedRecord] = useState<PartnerOnboardingApplication | null>(
    existingApplication
  );

  useEffect(() => {
    if (!isOpen) return;
    setFormError('');

    if (existingApplication) {
      setSubmittedRecord(existingApplication);
      setBusinessName(existingApplication.businessName);
      setContactName(existingApplication.contactName);
      setContactRole(existingApplication.contactRole);
      setEmail(existingApplication.email);
      setWhatsappPhone(existingApplication.whatsappPhone);
      setCountry(existingApplication.country);
      setRegion(existingApplication.region);
      setPortfolioUrl(existingApplication.portfolioUrl || '');
      setSpecializations(existingApplication.specializations);
      setPayoutMethod(existingApplication.payoutMethod);
      setPayoutDetails(existingApplication.payoutDetails);
      setTaxId(existingApplication.taxId || '');
      if (existingApplication.firstTemplateSubmission) {
        const sub = existingApplication.firstTemplateSubmission;
        setIncludeFirstTemplate(true);
        setTemplateTitle(sub.title);
        setTemplateTagline(sub.tagline);
        setTemplateDescription(sub.description);
        setCategory(sub.category);
        setIndustry(sub.industry);
        setFramework(sub.framework);
        setIsFree(sub.isFree);
        setPriceUSD(sub.priceUSD);
        setImplementationCostUSD(sub.implementationCostUSD ?? 0);
        setDemoUrl(sub.demoUrl);
        setCompatibleModules(sub.compatibleModules);
        setPackageFileName(sub.packageFileName || '');
      }
      setStep(4);
    } else {
      setStep(1);
    }
  }, [isOpen, existingApplication]);

  if (!isOpen) return null;

  const toggleSpecialization = (ind: Industry) => {
    setSpecializations((prev) =>
      prev.includes(ind) ? prev.filter((item) => item !== ind) : [...prev, ind]
    );
  };

  const toggleModule = (mod: string) => {
    setCompatibleModules((prev) =>
      prev.includes(mod) ? prev.filter((item) => item !== mod) : [...prev, mod]
    );
  };

  const validateStep1 = (): boolean => {
    if (!businessName.trim()) {
      setFormError('Please enter your studio or business partner name.');
      return false;
    }
    if (!contactName.trim()) {
      setFormError('Please enter the primary partner contact name.');
      return false;
    }
    if (!email.trim() || !email.includes('@')) {
      setFormError('Please enter a valid work or studio email address.');
      return false;
    }
    if (!whatsappPhone.trim() || whatsappPhone.replace(/\D/g, '').length < 7) {
      setFormError('Please provide a valid WhatsApp consultation phone number.');
      return false;
    }
    if (specializations.length === 0) {
      setFormError('Select at least one industry specialization for your templates.');
      return false;
    }
    setFormError('');
    return true;
  };

  const validateStep2 = (): boolean => {
    if (!payoutDetails.trim()) {
      setFormError('Please provide your bank account, mobile money number, or PayPal email for payouts.');
      return false;
    }
    setFormError('');
    return true;
  };

  const validateStep3 = (): boolean => {
    if (includeFirstTemplate) {
      if (!templateTitle.trim()) {
        setFormError('Please enter a title for your template or theme submission.');
        return false;
      }
      if (!templateTagline.trim()) {
        setFormError('Please provide a concise pitch or tagline for marketplace shoppers.');
        return false;
      }
      if (!isFree && (!Number.isFinite(priceUSD) || priceUSD < 5)) {
        setFormError('Commercial templates must have a price of at least $5 USD (or mark as Free).');
        return false;
      }
      if (compatibleModules.length === 0) {
        setFormError('Select at least one compatible MsmeBooks module.');
        return false;
      }
    }
    if (!agreedToTerms) {
      setFormError('Please accept the MsmeBooks Partner Creator Agreement to submit.');
      return false;
    }
    setFormError('');
    return true;
  };

  const handleNext = () => {
    if (step === 1 && validateStep1()) {
      setStep(2);
    } else if (step === 2 && validateStep2()) {
      setStep(3);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const sizeKB = Math.max(1, Math.round(file.size / 1024));
      setPackageFileName(`${file.name} (${sizeKB.toLocaleString()} KB)`);
    }
  };

  const handleFinalSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep3()) return;

    const application: PartnerOnboardingApplication = {
      applicationId:
        existingApplication?.applicationId ||
        `MSME-PTR-${Math.floor(1000 + Math.random() * 9000)}`,
      businessName: businessName.trim(),
      contactName: contactName.trim(),
      contactRole: contactRole.trim() || 'Partner Creator',
      email: email.trim(),
      whatsappPhone: whatsappPhone.trim(),
      country: country.trim() || 'Nigeria',
      region,
      portfolioUrl: portfolioUrl.trim() || undefined,
      specializations,
      payoutMethod,
      payoutDetails: payoutDetails.trim(),
      taxId: taxId.trim() || undefined,
      agreedToTerms,
      submittedAt: new Date().toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric',
      }),
      status: 'pending_review',
      firstTemplateSubmission: includeFirstTemplate
        ? {
            title: templateTitle.trim(),
            tagline: templateTagline.trim(),
            description:
              templateDescription.trim() ||
              `${templateTagline.trim()} Built specifically for ${industry} operators running MsmeBooks.`,
            category,
            industry,
            framework,
            isFree,
            priceUSD: isFree ? 0 : priceUSD,
            implementationCostUSD:
              implementationCostUSD > 0 ? implementationCostUSD : undefined,
            demoUrl: demoUrl.trim() || 'https://demo.msmebooks.africa',
            compatibleModules,
            packageFileName: packageFileName || 'theme-bundle-v1.0.0.zip',
          }
        : undefined,
    };

    setSubmittedRecord(application);
    setStep(4);
    onSubmitApplication(application);
  };

  const sampleSalePrice = isFree ? 49 : Math.max(19, priceUSD || 49);
  const netPartnerPerSale = Number((sampleSalePrice * 0.75).toFixed(2));
  const projected50Sales = Number((netPartnerPerSale * 50).toFixed(2));

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label="MsmeBooks Partner Onboarding & Theme Submission"
    >
      <div className="bg-white dark:bg-[#0F172A] rounded-3xl shadow-2xl max-w-3xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-slate-200 dark:border-slate-800">
        {/* Top Modal Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-[#0A3D91] via-[#0F52BA] to-[#0A3D91] text-white flex items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-white/15 border border-white/20 flex items-center justify-center shrink-0">
              <Store className="w-5 h-5 text-[#84CC16]" />
            </div>
            <div className="min-w-0">
              <h3 className="font-black text-base text-white truncate">
                Partner Onboarding &amp; Theme Submission
              </h3>
              <p className="text-xs text-blue-100 truncate">
                Sell themes, POS templates &amp; financial kits — earn 75% net revenue share
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenVendorPortal();
              }}
              className="hidden sm:inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 border border-white/20 text-[11px] font-bold text-white transition-colors cursor-pointer"
            >
              <span>Vendor Portal</span>
              <ArrowRight className="w-3 h-3 text-[#84CC16]" />
            </button>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close partner onboarding form"
              className="p-1.5 rounded-lg text-blue-100 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Stepper Bar */}
        {step < 4 && (
          <div className="px-6 py-3 bg-slate-50 dark:bg-[#0B1120] border-b border-slate-200 dark:border-slate-800 shrink-0">
            <div className="grid grid-cols-3 gap-2">
              {[
                { num: 1, title: '1. Studio Profile', icon: Building2 },
                { num: 2, title: '2. Payouts & Tax', icon: Wallet },
                { num: 3, title: '3. Submit Template', icon: Layers },
              ].map((item) => {
                const Icon = item.icon;
                const isActive = step === item.num;
                const isDone = step > item.num;
                return (
                  <button
                    key={item.num}
                    type="button"
                    onClick={() => {
                      if (item.num < step) {
                        setFormError('');
                        setStep(item.num as 1 | 2 | 3);
                      }
                    }}
                    className={`px-3 py-2 rounded-xl border text-left flex items-center gap-2 text-xs font-bold transition-all ${
                      isActive
                        ? 'bg-[#0F52BA] text-white border-[#0F52BA] shadow-xs'
                        : isDone
                        ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800 cursor-pointer'
                        : 'bg-white dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    {isDone ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-[#84CC16] shrink-0" />
                    ) : (
                      <Icon
                        className={`w-4 h-4 shrink-0 ${
                          isActive ? 'text-[#84CC16]' : 'text-slate-400'
                        }`}
                      />
                    )}
                    <span className="truncate">{item.title}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {/* Scrollable Body */}
        <form onSubmit={handleFinalSubmit} className="flex-1 overflow-y-auto p-6 space-y-5">
          {formError && (
            <div
              role="alert"
              className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/50 border border-rose-200 dark:border-rose-800 text-xs font-semibold text-rose-700 dark:text-rose-300 flex items-center gap-2"
            >
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {/* STEP 1: PARTNER STUDIO IDENTITY */}
          {step === 1 && (
            <div className="space-y-4 text-xs">
              <div>
                <h4 className="text-sm font-extrabold text-slate-900 dark:text-white">
                  Partner Studio &amp; Developer Profile
                </h4>
                <p className="text-slate-500 dark:text-slate-400 mt-0.5">
                  Tell buyers and our review engineers who is building your templates.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="font-bold text-slate-800 dark:text-slate-200 block mb-1">
                    Studio / Business Name *
                  </label>
                  <input
                    type="text"
                    value={businessName}
                    onChange={(e) => setBusinessName(e.target.value)}
                    placeholder="e.g. Kora Digital Labs"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#0F52BA]"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-800 dark:text-slate-200 block mb-1">
                    Primary Contact Name *
                  </label>
                  <input
                    type="text"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    placeholder="e.g. Amara Okafor"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#0F52BA]"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-800 dark:text-slate-200 block mb-1">
                    Partner Email *
                  </label>
                  <div className="relative">
                    <Mail className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="partners@yourstudio.africa"
                      className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#0F52BA]"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-800 dark:text-slate-200 block mb-1">
                    WhatsApp Consultation Number *
                  </label>
                  <div className="relative">
                    <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="tel"
                      value={whatsappPhone}
                      onChange={(e) => setWhatsappPhone(e.target.value)}
                      placeholder="+234 803 123 4567"
                      className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#0F52BA]"
                    />
                  </div>
                </div>

                <div>
                  <label className="font-bold text-slate-800 dark:text-slate-200 block mb-1">
                    Operating Region *
                  </label>
                  <select
                    value={region}
                    onChange={(e) => setRegion(e.target.value as AfricanRegion)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold"
                  >
                    <option value="west-africa">West Africa (Nigeria, Ghana)</option>
                    <option value="east-africa">East Africa (Kenya, Uganda, Tanzania, Rwanda)</option>
                    <option value="south-africa">Southern Africa (South Africa)</option>
                    <option value="north-africa">North Africa (Egypt, Morocco)</option>
                    <option value="global">Global / Diaspora Studio</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-800 dark:text-slate-200 block mb-1">
                    Country &amp; Role
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    <input
                      type="text"
                      value={country}
                      onChange={(e) => setCountry(e.target.value)}
                      placeholder="Nigeria"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                    />
                    <input
                      type="text"
                      value={contactRole}
                      onChange={(e) => setContactRole(e.target.value)}
                      placeholder="Lead Author"
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-800 dark:text-slate-200 block mb-1">
                  Portfolio / GitHub / Agency Website (Optional)
                </label>
                <div className="relative">
                  <Globe className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                  <input
                    type="url"
                    value={portfolioUrl}
                    onChange={(e) => setPortfolioUrl(e.target.value)}
                    placeholder="https://github.com/yourstudio or https://yourstudio.africa"
                    className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-mono text-[11px]"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-800 dark:text-slate-200 block mb-1.5">
                  Industry Specializations (Select all you build for) *
                </label>
                <div className="flex flex-wrap gap-1.5">
                  {INDUSTRY_OPTIONS.map((ind) => {
                    const selected = specializations.includes(ind);
                    return (
                      <button
                        key={ind}
                        type="button"
                        onClick={() => toggleSpecialization(ind)}
                        className={`px-2.5 py-1.5 rounded-lg border text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer ${
                          selected
                            ? 'bg-[#0F52BA] text-white border-[#0F52BA]'
                            : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-blue-400'
                        }`}
                      >
                        {selected && <Check className="w-3 h-3 text-[#84CC16]" />}
                        <span>{ind}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: REVENUE SHARE & PAYOUT SETUP */}
          {step === 2 && (
            <div className="space-y-5 text-xs">
              <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-50 via-white to-lime-50/70 dark:from-blue-950/50 dark:via-slate-900 dark:to-lime-950/20 border border-blue-200 dark:border-blue-800/70 space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-extrabold text-[#0A3D91] dark:text-white flex items-center gap-1.5 text-sm">
                    <Sparkles className="w-4 h-4 text-[#84CC16]" />
                    <span>75% Partner Payout Model</span>
                  </span>
                  <span className="px-2.5 py-0.5 rounded-md bg-[#84CC16] text-[#0A3D91] font-black text-[11px]">
                    Zero Monthly Listing Fee
                  </span>
                </div>
                <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
                  You earn <strong className="text-slate-900 dark:text-white">75% of every template license</strong> and <strong className="text-slate-900 dark:text-white">100% of optional setup services</strong> you quote. MsmeBooks handles Paystack, M-Pesa, Ozow, Fawry &amp; Stripe gateway settlement automatically.
                </p>

                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-blue-200/70 dark:border-slate-800 tabular-nums">
                  <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 block">
                      Sample License
                    </span>
                    <span className="text-sm font-black text-slate-900 dark:text-white">
                      {formatCurrency(sampleSalePrice, selectedCurrency)}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 block">
                      Your 75% Net / Sale
                    </span>
                    <span className="text-sm font-black text-emerald-700 dark:text-[#84CC16]">
                      {formatCurrency(netPartnerPerSale, selectedCurrency)}
                    </span>
                  </div>
                  <div className="p-2.5 rounded-xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700">
                    <span className="text-[10px] text-slate-500 dark:text-slate-400 block">
                      50 Sales / Month
                    </span>
                    <span className="text-sm font-black text-[#0F52BA] dark:text-sky-400">
                      {formatCurrency(projected50Sales, selectedCurrency)}
                    </span>
                  </div>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-800 dark:text-slate-200 block mb-2">
                  Select Settlement Method *
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  {[
                    {
                      id: 'bank_transfer',
                      title: 'Local Bank Transfer',
                      desc: 'NIBSS, EFT, RTGS in NGN/KES/ZAR/GHS',
                    },
                    {
                      id: 'mobile_money',
                      title: 'Mobile Money',
                      desc: 'Safaricom M-Pesa & MTN MoMo instant payout',
                    },
                    {
                      id: 'paypal',
                      title: 'PayPal Global',
                      desc: 'USD / GBP / EUR international settlement',
                    },
                  ].map((opt) => {
                    const active = payoutMethod === opt.id;
                    return (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() =>
                          setPayoutMethod(opt.id as 'bank_transfer' | 'mobile_money' | 'paypal')
                        }
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          active
                            ? 'bg-blue-50 dark:bg-blue-950/60 border-[#0F52BA] dark:border-[#84CC16] ring-1 ring-[#0F52BA]'
                            : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600'
                        }`}
                      >
                        <p className="font-extrabold text-slate-900 dark:text-white">
                          {opt.title}
                        </p>
                        <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 leading-snug">
                          {opt.desc}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="font-bold text-slate-800 dark:text-slate-200 block mb-1">
                    {payoutMethod === 'bank_transfer'
                      ? 'Bank Name, Account Number & Beneficiary *'
                      : payoutMethod === 'mobile_money'
                      ? 'Registered Mobile Money Phone & Name *'
                      : 'Verified PayPal Email Address *'}
                  </label>
                  <input
                    type="text"
                    value={payoutDetails}
                    onChange={(e) => setPayoutDetails(e.target.value)}
                    placeholder={
                      payoutMethod === 'bank_transfer'
                        ? 'e.g. Zenith Bank PLC - 1014892019 (Kora Digital Labs)'
                        : payoutMethod === 'mobile_money'
                        ? 'e.g. M-Pesa +254 712 345 678 (Amara Okafor)'
                        : 'e.g. billing@yourstudio.africa'
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-mono text-[11px] focus:outline-hidden focus:ring-2 focus:ring-[#0F52BA]"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-800 dark:text-slate-200 block mb-1">
                    Business Reg / Tax ID (Optional)
                  </label>
                  <input
                    type="text"
                    value={taxId}
                    onChange={(e) => setTaxId(e.target.value)}
                    placeholder="e.g. RC-1928410 / KRA PIN / CIPC"
                    className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-mono text-[11px] focus:outline-hidden focus:ring-2 focus:ring-[#0F52BA]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: SUBMIT TEMPLATE / THEME FOR REVIEW */}
          {step === 3 && (
            <div className="space-y-4 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 flex items-center justify-between gap-3">
                <div>
                  <p className="font-extrabold text-slate-900 dark:text-white">
                    Submit Your First Template or Theme Now
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Fast-track technical QA by attaching your first marketplace product with your partner application.
                  </p>
                </div>
                <label className="inline-flex items-center gap-2 cursor-pointer shrink-0">
                  <input
                    type="checkbox"
                    checked={includeFirstTemplate}
                    onChange={(e) => setIncludeFirstTemplate(e.target.checked)}
                    className="rounded border-slate-300 text-[#0F52BA] cursor-pointer"
                  />
                  <span className="font-bold text-slate-800 dark:text-slate-200">Include</span>
                </label>
              </div>

              {includeFirstTemplate && (
                <div className="space-y-3.5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="font-bold text-slate-800 dark:text-slate-200 block mb-1">
                        Template / Theme Title *
                      </label>
                      <input
                        type="text"
                        value={templateTitle}
                        onChange={(e) => setTemplateTitle(e.target.value)}
                        placeholder="e.g. SafariLodge Booking & PMS Suite"
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#0F52BA]"
                      />
                    </div>

                    <div>
                      <label className="font-bold text-slate-800 dark:text-slate-200 block mb-1">
                        Short Tagline / Pitch *
                      </label>
                      <input
                        type="text"
                        value={templateTagline}
                        onChange={(e) => setTemplateTagline(e.target.value)}
                        placeholder="e.g. Direct lodge reservations synced to MsmeBooks PMS & M-Pesa"
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#0F52BA]"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="font-bold text-slate-800 dark:text-slate-200 block mb-1">
                      Detailed Architecture &amp; Key Benefits
                    </label>
                    <textarea
                      rows={2}
                      value={templateDescription}
                      onChange={(e) => setTemplateDescription(e.target.value)}
                      placeholder="Describe responsive breakpoints, offline resilience, tax rules, or custom workflows included..."
                      className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#0F52BA] resize-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="font-bold text-slate-800 dark:text-slate-200 block mb-1">
                        Marketplace Category
                      </label>
                      <select
                        value={category}
                        onChange={(e) => setCategory(e.target.value as MarketplaceCategory)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold"
                      >
                        <option value="ecommerce-templates">Ecommerce Storefront</option>
                        <option value="booking-templates">Booking &amp; Hospitality</option>
                        <option value="business-templates">Business &amp; VAT Invoicing</option>
                        <option value="website-themes">Website &amp; Corporate</option>
                        <option value="digital-assets">Digital Assets &amp; UI Kit</option>
                      </select>
                    </div>

                    <div>
                      <label className="font-bold text-slate-800 dark:text-slate-200 block mb-1">
                        Primary Industry
                      </label>
                      <select
                        value={industry}
                        onChange={(e) => setIndustry(e.target.value as Industry)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold"
                      >
                        {INDUSTRY_OPTIONS.map((ind) => (
                          <option key={ind} value={ind}>
                            {ind}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="font-bold text-slate-800 dark:text-slate-200 block mb-1">
                        Framework Stack
                      </label>
                      <select
                        value={framework}
                        onChange={(e) => setFramework(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-semibold"
                      >
                        {FRAMEWORK_OPTIONS.map((fw) => (
                          <option key={fw} value={fw}>
                            {fw}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
                    <div>
                      <label className="font-bold text-slate-800 dark:text-slate-200 block mb-1">
                        Single License Price (USD)
                      </label>
                      <input
                        type="number"
                        min={0}
                        disabled={isFree}
                        value={isFree ? 0 : priceUSD}
                        onChange={(e) => setPriceUSD(Math.max(0, Number(e.target.value)))}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-bold disabled:opacity-50"
                      />
                    </div>

                    <div>
                      <label className="font-bold text-slate-800 dark:text-slate-200 block mb-1">
                        Optional Setup Fee (USD)
                      </label>
                      <input
                        type="number"
                        min={0}
                        value={implementationCostUSD}
                        onChange={(e) =>
                          setImplementationCostUSD(Math.max(0, Number(e.target.value)))
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-bold"
                      />
                    </div>

                    <div className="pb-2">
                      <label className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={isFree}
                          onChange={(e) => setIsFree(e.target.checked)}
                          className="rounded border-slate-300 text-[#0F52BA]"
                        />
                        <span className="font-bold text-slate-800 dark:text-slate-200">
                          Release as Free Asset
                        </span>
                      </label>
                    </div>
                  </div>

                  <div>
                    <label className="font-bold text-slate-800 dark:text-slate-200 block mb-1.5">
                      Compatible MsmeBooks Back-Office Modules *
                    </label>
                    <div className="flex flex-wrap gap-1.5">
                      {MSMEBOOKS_MODULES.map((mod) => {
                        const active = compatibleModules.includes(mod);
                        return (
                          <button
                            key={mod}
                            type="button"
                            onClick={() => toggleModule(mod)}
                            className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer ${
                              active
                                ? 'bg-[#0F52BA] text-white border-[#0F52BA]'
                                : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            {active && <Check className="w-3 h-3 text-[#84CC16]" />}
                            <span>{mod}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    <div>
                      <label className="font-bold text-slate-800 dark:text-slate-200 block mb-1">
                        Live Sandbox Preview URL
                      </label>
                      <input
                        type="url"
                        value={demoUrl}
                        onChange={(e) => setDemoUrl(e.target.value)}
                        placeholder="https://demo.yourstudio.africa"
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white font-mono text-[11px]"
                      />
                    </div>

                    <div>
                      <label className="font-bold text-slate-800 dark:text-slate-200 block mb-1">
                        Theme Archive Package (.zip)
                      </label>
                      <label className="flex items-center justify-between gap-2 px-3 py-2 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 hover:border-[#0F52BA] dark:hover:border-[#84CC16] cursor-pointer transition-colors">
                        <span className="flex items-center gap-2 truncate font-semibold text-[#0F52BA] dark:text-[#84CC16]">
                          <Upload className="w-4 h-4 shrink-0" />
                          <span className="truncate">
                            {packageFileName || 'Choose .zip bundle'}
                          </span>
                        </span>
                        <FileCode className="w-4 h-4 text-slate-400 shrink-0" />
                        <input
                          type="file"
                          accept=".zip,.tar.gz,.rar"
                          onChange={handleFileChange}
                          className="sr-only"
                        />
                      </label>
                    </div>
                  </div>
                </div>
              )}

              <label className="p-3 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200 dark:border-blue-800/70 flex items-start gap-2.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreedToTerms}
                  onChange={(e) => setAgreedToTerms(e.target.checked)}
                  className="mt-0.5 rounded border-blue-400 text-[#0F52BA] cursor-pointer"
                />
                <span className="text-[11px] text-slate-700 dark:text-slate-200 leading-relaxed">
                  I confirm all submitted code and design assets are original or properly licensed, adhere to MsmeBooks Partner Security Guidelines, and accept the <strong>75% Vendor / 25% Marketplace</strong> payout terms.
                </span>
              </label>
            </div>
          )}

          {/* STEP 4: CONFIRMATION RECEIPT */}
          {step === 4 && submittedRecord && (
            <div className="py-4 space-y-5 text-xs">
              <div className="p-5 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800/70 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className="w-11 h-11 rounded-2xl bg-emerald-600 text-white flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-6 h-6 text-[#84CC16]" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <h4 className="text-base font-black text-slate-900 dark:text-white">
                        Partner Onboarding Application Received
                      </h4>
                      <span className="px-2 py-0.5 rounded-md bg-[#84CC16] text-[#0A3D91] font-black text-[10px] font-mono">
                        {submittedRecord.applicationId}
                      </span>
                    </div>
                    <p className="text-slate-600 dark:text-slate-300 mt-1">
                      Welcome to MsmeBooks Partners, <strong>{submittedRecord.businessName}</strong>! Our engineering team reviews security &amp; POS compatibility within 24 hours.
                    </p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
                  <p className="font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-[#0F52BA] dark:text-[#84CC16]" />
                    <span>Verified Partner Summary</span>
                  </p>
                  <div className="space-y-1 text-slate-600 dark:text-slate-300">
                    <p>
                      Contact: <strong className="text-slate-900 dark:text-white">{submittedRecord.contactName}</strong> ({submittedRecord.email})
                    </p>
                    <p>
                      WhatsApp Desk: <strong className="text-slate-900 dark:text-white">{submittedRecord.whatsappPhone}</strong>
                    </p>
                    <p>
                      Settlement: <strong className="text-slate-900 dark:text-white">{submittedRecord.payoutMethod.replace('_', ' ').toUpperCase()}</strong>
                    </p>
                    <p className="font-mono text-[11px] truncate text-[#0F52BA] dark:text-sky-300">
                      {submittedRecord.payoutDetails}
                    </p>
                  </div>
                </div>

                <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-2">
                  <p className="font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Layers className="w-4 h-4 text-[#0F52BA] dark:text-[#84CC16]" />
                    <span>Template Submission Queue</span>
                  </p>
                  {submittedRecord.firstTemplateSubmission ? (
                    <div className="space-y-1 text-slate-600 dark:text-slate-300">
                      <p className="font-bold text-slate-900 dark:text-white">
                        {submittedRecord.firstTemplateSubmission.title}
                      </p>
                      <p>
                        {submittedRecord.firstTemplateSubmission.industry} •{' '}
                        {submittedRecord.firstTemplateSubmission.isFree
                          ? 'Free Official Release'
                          : formatCurrency(
                              submittedRecord.firstTemplateSubmission.priceUSD,
                              selectedCurrency
                            )}
                      </p>
                      <p className="text-[11px] text-amber-700 dark:text-amber-300 font-bold">
                        Status: Pending Technical QA Review
                      </p>
                    </div>
                  ) : (
                    <p className="text-slate-500 dark:text-slate-400">
                      No template attached yet — upload your first template anytime from the Vendor Portal.
                    </p>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setStep(1)}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Edit Application Details
                </button>

                <button
                  type="button"
                  onClick={() => {
                    onClose();
                    onOpenVendorPortal();
                  }}
                  className="px-5 py-2.5 rounded-xl bg-[#0F52BA] hover:bg-[#0A3D91] text-white text-xs font-black shadow-md inline-flex items-center gap-2 cursor-pointer"
                >
                  <Store className="w-4 h-4 text-[#84CC16]" />
                  <span>Open Partner Vendor Portal</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          )}

          {/* Footer Navigation Controls for Steps 1-3 */}
          {step < 4 && (
            <div className="pt-4 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
              {step > 1 ? (
                <button
                  type="button"
                  onClick={() => {
                    setFormError('');
                    setStep((prev) => (prev - 1) as 1 | 2 | 3);
                  }}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 inline-flex items-center gap-1.5 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Back</span>
                </button>
              ) : (
                <span className="text-[11px] text-slate-500 dark:text-slate-400">
                  Average QA review turnaround: &lt; 24 hours
                </span>
              )}

              {step < 3 ? (
                <button
                  type="button"
                  onClick={handleNext}
                  className="px-5 py-2.5 rounded-xl bg-[#0F52BA] hover:bg-[#0A3D91] text-white text-xs font-black shadow-md inline-flex items-center gap-2 cursor-pointer"
                >
                  <span>Continue</span>
                  <ArrowRight className="w-4 h-4 text-[#84CC16]" />
                </button>
              ) : (
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-[#84CC16] hover:bg-lime-400 text-[#0A3D91] text-xs font-black shadow-md inline-flex items-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4" />
                  <span>Submit Partner Application &amp; Template</span>
                </button>
              )}
            </div>
          )}
        </form>
      </div>
    </div>
  );
};
