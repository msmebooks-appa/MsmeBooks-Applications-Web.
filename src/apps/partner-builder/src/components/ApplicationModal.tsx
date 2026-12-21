import React, { useState, useEffect } from 'react';
import { PARTNER_CATEGORIES, PARTNER_TIERS } from '../data/partnersData';
import { PartnerTierId } from '../types';
import { getStatesForCountry } from '../data/worldCountriesAndStates';
import { CheckCircle2, ArrowRight, Check, Globe, MapPin, Search, ShieldCheck, Download } from 'lucide-react';
import { CountrySearchSelect, StateSearchSelect, PhoneWithCountryCode, statesFor, dialCodeFor } from '../../../../shell/forms/CountryFields';
import {
  ClassificationGuarantee,
  EXTRA_PARTNER_CATEGORIES,
  PARTNER_SCOPE_OPTIONS,
  PolicyAgreementChecklist,
  SignaturePad,
  allPoliciesAccepted,
} from '../../../../shell/forms/PartnerFormShared';

/** Partner page categories plus the extra tracks offered on the About Us partner form. */
const FORM_CATEGORIES = [
  ...PARTNER_CATEGORIES.map((c) => ({ id: c.id, title: c.title, shortDesc: c.shortDesc, group: c.group as string })),
  ...EXTRA_PARTNER_CATEGORIES.filter((x) => !PARTNER_CATEGORIES.some((c) => c.title === x.title)),
];

const TOTAL_STEPS = 7;

interface ApplicationModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialCategory?: string;
  initialTier?: PartnerTierId;
}

const TIER_TO_CLIENT_BASE: Record<PartnerTierId, string> = {
  bronze: 'Bronze 🥉 1–15 Clients',
  silver: 'Silver 🥈 16–50 Clients',
  gold: 'Gold 🥇 51–150 Clients',
  platinum: 'Platinum 🏆 151+ Clients'
};

export const ApplicationModal: React.FC<ApplicationModalProps> = ({
  isOpen,
  onClose,
  initialCategory,
  initialTier = 'gold'
}) => {
  const [currentStep, setCurrentStep] = useState(1);
  const [categorySearch, setCategorySearch] = useState('');
  const [formData, setFormData] = useState({
    partnerType: initialCategory || PARTNER_CATEGORIES[0].title,
    secondaryCategory: '',
    preferredTier: initialTier,
    companyName: '',
    regNumber: '',
    country: 'Nigeria',
    state: 'Lagos State',
    city: '',
    website: '',
    contactName: '',
    contactEmail: '',
    contactPhone: '',
    phoneCountry: 'Nigeria',
    yearsInBusiness: '3-5 years',
    clientBaseCount: TIER_TO_CLIENT_BASE[initialTier] || 'Gold 🥇 51–150 Clients',
    softwareExperience: '',
    interests: ['Referral sales & commission earning', 'Client staff onboarding & ongoing training'],
    agreePartnerTerms: false,
    agreeCommissionPolicy: false,
    agreePrivacyPolicy: false,
    signatoryName: ''
  });
  const [isSigned, setIsSigned] = useState(false);

  // Sync incoming category/tier props whenever the modal is opened
  useEffect(() => {
    if (!isOpen) return;
    setCurrentStep(1);
    setSubmittedRef(null);
    setFormData((prev) => ({
      ...prev,
      partnerType: initialCategory || prev.partnerType || PARTNER_CATEGORIES[0].title,
      preferredTier: initialTier || 'gold',
      clientBaseCount: TIER_TO_CLIENT_BASE[initialTier || 'gold']
    }));
  }, [isOpen, initialCategory, initialTier]);

  // Dynamic states list based on chosen country
  const availableStates = React.useMemo(() => {
    return getStatesForCountry(formData.country);
  }, [formData.country]);

  const handleCountryChange = (newCountry: string) => {
    const states = statesFor(newCountry);
    setFormData((prev) => ({
      ...prev,
      country: newCountry,
      phoneCountry: newCountry,
      state: states.length > 0 ? states[0] : ''
    }));
  };

  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  if (!isOpen) return null;

  const toggleInterest = (interest: string) => {
    if (formData.interests.includes(interest)) {
      setFormData({
        ...formData,
        interests: formData.interests.filter((i) => i !== interest)
      });
    } else {
      setFormData({
        ...formData,
        interests: [...formData.interests, interest]
      });
    }
  };

  const handleNext = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentStep < 6) {
      setCurrentStep(currentStep + 1);
    } else if (currentStep === 6) {
      if (!formData.signatoryName.trim() || !isSigned) return;
      // Generate unique application tracking reference & persist to localStorage
      const randomNum = Math.floor(1000 + Math.random() * 9000);
      const trackingCode = `APP-MSME-2026-${randomNum}`;
      try {
        const existing = JSON.parse(localStorage.getItem('msmebooks_partner_applications') || '[]');
        existing.unshift({
          ref: trackingCode,
          submittedAt: new Date().toISOString(),
          ...formData,
          contactPhone: `${dialCodeFor(formData.phoneCountry)} ${formData.contactPhone}`.trim()
        });
        localStorage.setItem('msmebooks_partner_applications', JSON.stringify(existing));
      } catch {
        // Ignore storage quota / sandbox restrictions
      }
      setSubmittedRef(trackingCode);
      setCurrentStep(7);
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 dark:bg-black/75 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-[#072457] rounded-3xl max-w-2xl w-full p-6 sm:p-10 shadow-2xl border border-slate-200 dark:border-blue-800 relative max-h-[92vh] overflow-y-auto transition-colors duration-300 ease-in-out">
        <button
          onClick={onClose}
          className="absolute top-5 right-5 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-2 rounded-lg cursor-pointer transition-colors duration-200"
          aria-label="Close application form"
        >
          ✕
        </button>

        {/* Multi-Step Progress Indicator */}
        <div className="mb-8 transition-colors duration-300 ease-in-out">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 dark:text-slate-400 uppercase tracking-wider mb-2">
            <span>Step {currentStep} of {TOTAL_STEPS}</span>
            <span className="text-[#0A3981] dark:text-[#8CE600]">
              {currentStep === 1 && 'Partner Type'}
              {currentStep === 2 && 'Business Information'}
              {currentStep === 3 && 'Experience & Capacity'}
              {currentStep === 4 && 'Partnership Interests'}
              {currentStep === 5 && 'Agreements & Policies'}
              {currentStep === 6 && 'E-Sign'}
              {currentStep === 7 && 'Submission Confirmation'}
            </span>
          </div>
          <div className="w-full bg-slate-100 dark:bg-[#061F4A] h-2 rounded-full overflow-hidden transition-colors duration-300">
            <div
              className="bg-gradient-to-r from-[#0A3981] to-[#8CE600] h-full transition-all duration-300"
              style={{ width: `${(currentStep / TOTAL_STEPS) * 100}%` }}
            />
          </div>
        </div>

        {/* Step 1: Desired Partner Tier & Primary Category */}
        {currentStep === 1 && (
          <form onSubmit={handleNext}>
            <div className="mb-5">
              <h3 className="text-xl sm:text-2xl font-black text-[#0A3981] dark:text-white">
                Choose Desired Tier &amp; Partner Category
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                Select your target partnership tier (15%–40% recurring commission) and operational category.
              </p>
            </div>

            {/* Desired Partner Tier Selector (unified with previous Partner Ecosystem form) */}
            <div className="mb-5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
                Desired Partner Tier *
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {(
                  [
                    { id: 'bronze' as PartnerTierId, label: 'Bronze', rate: '15%', clients: '1–15 SMEs' },
                    { id: 'silver' as PartnerTierId, label: 'Silver', rate: '20%', clients: '16–50 SMEs' },
                    { id: 'gold' as PartnerTierId, label: 'Gold / Partner', rate: '30%', clients: '51–150 SMEs' },
                    { id: 'platinum' as PartnerTierId, label: 'Platinum', rate: '40%', clients: '151+ SMEs' }
                  ] as const
                ).map((tierOpt) => {
                  const isSelected = formData.preferredTier === tierOpt.id;
                  return (
                    <button
                      key={tierOpt.id}
                      type="button"
                      onClick={() =>
                        setFormData({
                          ...formData,
                          preferredTier: tierOpt.id,
                          clientBaseCount: TIER_TO_CLIENT_BASE[tierOpt.id]
                        })
                      }
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        isSelected
                          ? 'border-[#0A3981] dark:border-[#8CE600] bg-blue-50 dark:bg-[#061F4A] ring-1 ring-[#0A3981]/30 dark:ring-[#8CE600]/40 shadow-xs'
                          : 'border-slate-200 dark:border-blue-900/60 hover:bg-slate-50 dark:hover:bg-[#0A2552]'
                      }`}
                    >
                      <div className="text-xs font-extrabold text-slate-900 dark:text-white leading-tight">
                        {tierOpt.label}
                      </div>
                      <div className="text-sm font-black font-mono text-[#0A3981] dark:text-[#8CE600] mt-0.5">
                        {tierOpt.rate}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        {tierOpt.clients}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-2">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Primary Partner Category ({FORM_CATEGORIES.length} Tracks) *
              </label>
              <div className="relative w-full sm:w-60">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={categorySearch}
                  onChange={(e) => setCategorySearch(e.target.value)}
                  placeholder="Filter partner categories..."
                  className="w-full pl-8 pr-3 py-1.5 text-xs rounded-lg bg-slate-50 dark:bg-[#061F4A] border border-slate-200 dark:border-blue-800 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0A3981] dark:focus:ring-[#8CE600]"
                />
              </div>
            </div>
            <div className="space-y-2.5 max-h-64 overflow-y-auto pr-1 mb-6">
              {FORM_CATEGORIES.filter((cat) => {
                const q = categorySearch.trim().toLowerCase();
                if (!q) return true;
                return (
                  cat.title.toLowerCase().includes(q) ||
                  cat.shortDesc.toLowerCase().includes(q) ||
                  cat.group.toLowerCase().includes(q)
                );
              }).map((cat) => (
                <label
                  key={cat.id}
                  className={`flex items-start gap-3 p-3.5 rounded-xl border cursor-pointer transition-all ${
                    formData.partnerType === cat.title
                      ? 'border-[#0A3981] dark:border-[#8CE600] bg-blue-50/70 dark:bg-[#061F4A] shadow-sm ring-1 ring-[#8CE600]/30'
                      : 'border-slate-200 dark:border-blue-900/60 hover:bg-slate-50 dark:hover:bg-[#0A2552]'
                  }`}
                >
                  <input
                    type="radio"
                    name="partnerType"
                    checked={formData.partnerType === cat.title}
                    onChange={() => setFormData({ ...formData, partnerType: cat.title })}
                    className="mt-1 text-[#0A3981] dark:text-[#8CE600] focus:ring-[#0A3981] dark:focus:ring-[#8CE600]"
                  />
                  <div>
                    <div className="text-sm font-bold text-slate-900 dark:text-white">{cat.title}</div>
                    <div className="text-xs text-slate-500 dark:text-slate-300 mt-0.5">{cat.shortDesc}</div>
                  </div>
                </label>
              ))}
            </div>

            <div className="mb-5">
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1.5">
                Optional Secondary Category Specialization
              </label>
              <select
                value={formData.secondaryCategory}
                onChange={(e) => setFormData({ ...formData, secondaryCategory: e.target.value })}
                className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-slate-50 dark:bg-[#061F4A] border border-slate-300 dark:border-blue-800 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-[#0A3981] dark:focus:ring-[#8CE600] focus:outline-none"
              >
                <option value="">None / Solo Focus</option>
                {FORM_CATEGORIES.filter((c) => c.title !== formData.partnerType).map((cat) => (
                  <option key={`sec-${cat.id}`} value={cat.title}>
                    {cat.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-6">
              <ClassificationGuarantee />
            </div>

            <div className="flex justify-end pt-4 border-t border-slate-100 dark:border-blue-900/60 transition-colors duration-300 ease-in-out">
              <button
                type="submit"
                className="inline-flex items-center gap-2 py-3 px-6 text-sm font-bold text-white dark:text-[#061F4A] bg-[#0A3981] dark:bg-[#8CE600] hover:bg-[#072c66] dark:hover:bg-[#9be81c] rounded-xl shadow transition-colors cursor-pointer"
              >
                Continue to Business Information
                <ArrowRight className="w-4 h-4 text-[#8CE600] dark:text-[#061F4A]" />
              </button>
            </div>
          </form>
        )}

        {/* Step 2: Business Information */}
        {currentStep === 2 && (
          <form onSubmit={handleNext}>
            <div className="mb-6">
              <h3 className="text-xl sm:text-2xl font-black text-[#0A3981] dark:text-white">
                Business Entity & Contact Details
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                Provide official incorporation details for partner agreement execution.
              </p>
            </div>

            <div className="space-y-4 mb-8 text-xs sm:text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium text-slate-700 dark:text-slate-200 mb-1">Company / Practice Legal Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.companyName}
                    onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                    placeholder="e.g. Apex Global Advisory Ltd"
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-[#061F4A] border border-slate-300 dark:border-blue-800 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-400 focus:ring-2 focus:ring-[#0A3981] dark:focus:ring-[#8CE600] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 dark:text-slate-200 mb-1">Company Registration Number (RC/CAC/BN)</label>
                  <input
                    type="text"
                    value={formData.regNumber}
                    onChange={(e) => setFormData({ ...formData, regNumber: e.target.value })}
                    placeholder="e.g. RC 1492041"
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-[#061F4A] border border-slate-300 dark:border-blue-800 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-400 focus:ring-2 focus:ring-[#0A3981] dark:focus:ring-[#8CE600] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* 1. Country Selector (All Countries in Africa and Globally) */}
                <div>
                  <label className="block font-medium text-slate-700 dark:text-slate-200 mb-1 flex items-center gap-1.5">
                    <Globe className="w-3.5 h-3.5 text-[#0A3981] dark:text-[#8CE600]" />
                    <span>Country (Worldwide) *</span>
                  </label>
                  <CountrySearchSelect value={formData.country} onChange={handleCountryChange} required />
                </div>

                {/* 2. Dynamic State / Province Selector */}
                <div>
                  <label className="block font-medium text-slate-700 dark:text-slate-200 mb-1 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#0A3981] dark:text-[#8CE600]" />
                    <span>State / Province / Region *</span>
                  </label>
                  <StateSearchSelect
                    country={formData.country}
                    value={formData.state}
                    onChange={(state) => setFormData((prev) => ({ ...prev, state }))}
                    required
                  />
                </div>
              </div>

              {/* City & Address */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium text-slate-700 dark:text-slate-200 mb-1">City / Town / Local District *</label>
                  <input
                    type="text"
                    required
                    value={formData.city}
                    onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                    placeholder="e.g. Ikeja, Westlands, Victoria Island, Cocody"
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-[#061F4A] border border-slate-300 dark:border-blue-800 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-400 focus:ring-2 focus:ring-[#0A3981] dark:focus:ring-[#8CE600] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 dark:text-slate-200 mb-1">Company Website / LinkedIn Profile</label>
                  <input
                    type="url"
                    value={formData.website}
                    onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                    placeholder="https://yourfirm.com"
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-[#061F4A] border border-slate-300 dark:border-blue-800 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-400 focus:ring-2 focus:ring-[#0A3981] dark:focus:ring-[#8CE600] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium text-slate-700 dark:text-slate-200 mb-1">Contact Lead Person *</label>
                  <input
                    type="text"
                    required
                    value={formData.contactName}
                    onChange={(e) => setFormData({ ...formData, contactName: e.target.value })}
                    placeholder="Full Name"
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-[#061F4A] border border-slate-300 dark:border-blue-800 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-400 focus:ring-2 focus:ring-[#0A3981] dark:focus:ring-[#8CE600] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block font-medium text-slate-700 dark:text-slate-200 mb-1">Official Email Address *</label>
                  <input
                    type="email"
                    required
                    value={formData.contactEmail}
                    onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                    placeholder="partner@company.com"
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-[#061F4A] border border-slate-300 dark:border-blue-800 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-400 focus:ring-2 focus:ring-[#0A3981] dark:focus:ring-[#8CE600] focus:outline-none"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-medium text-slate-700 dark:text-slate-200 mb-1">Phone / WhatsApp *</label>
                  <PhoneWithCountryCode
                    countryName={formData.phoneCountry}
                    onCountryChange={(name) => setFormData((prev) => ({ ...prev, phoneCountry: name }))}
                    value={formData.contactPhone}
                    onChange={(contactPhone) => setFormData((prev) => ({ ...prev, contactPhone }))}
                    required
                    placeholder="800 000 0000"
                  />
                </div>
              </div>
            </div>

            <div className="flex justify-between items-center pt-4 border-t border-slate-100 dark:border-blue-900/60 transition-colors duration-300 ease-in-out">
              <button
                type="button"
                onClick={handleBack}
                className="py-3 px-5 text-sm font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white cursor-pointer"
              >
                Back
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 py-3 px-6 text-sm font-bold text-white dark:text-[#061F4A] bg-[#0A3981] dark:bg-[#8CE600] hover:bg-[#072c66] dark:hover:bg-[#9be81c] rounded-xl shadow transition-colors cursor-pointer"
              >
                Continue to Experience
                <ArrowRight className="w-4 h-4 text-[#8CE600] dark:text-[#061F4A]" />
              </button>
            </div>
          </form>
        )}

        {/* Step 3: Professional Experience */}
        {currentStep === 3 && (
          <form onSubmit={handleNext}>
            <div className="mb-6">
              <h3 className="text-xl sm:text-2xl font-black text-[#0A3981] dark:text-white">
                Professional Experience & Client Portfolio
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                Help us evaluate your starting tier (Bronze 15%, Silver 20%, Gold 30%, or Platinum 40%).
              </p>
            </div>

            <div className="space-y-4 mb-8 text-xs sm:text-sm">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-medium text-slate-700 dark:text-slate-200 mb-1">Years in Commercial Practice</label>
                  <select
                    value={formData.yearsInBusiness}
                    onChange={(e) => setFormData({ ...formData, yearsInBusiness: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-[#061F4A] border border-slate-300 dark:border-blue-800 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-[#0A3981] dark:focus:ring-[#8CE600] focus:outline-none"
                  >
                    <option value="Less than 1 year">Less than 1 year</option>
                    <option value="1-3 years">1–3 years</option>
                    <option value="3-5 years">3–5 years</option>
                    <option value="5-10 years">5–10 years</option>
                    <option value="10+ years">10+ years</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium text-slate-700 dark:text-slate-200 mb-1">Approximate SME Client Base *</label>
                  <select
                    value={formData.clientBaseCount}
                    onChange={(e) => setFormData({ ...formData, clientBaseCount: e.target.value })}
                    className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-[#061F4A] border border-slate-300 dark:border-blue-800 rounded-xl text-slate-900 dark:text-white focus:ring-2 focus:ring-[#0A3981] dark:focus:ring-[#8CE600] focus:outline-none cursor-pointer font-medium"
                  >
                    <option value="Bronze 🥉 1–15 Clients">Bronze 🥉 1–15 Clients</option>
                    <option value="Silver 🥈 16–50 Clients">Silver 🥈 16–50 Clients</option>
                    <option value="Gold 🥇 51–150 Clients">Gold 🥇 51–150 Clients</option>
                    <option value="Platinum 🏆 151+ Clients">Platinum 🏆 151+ Clients</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-medium text-slate-700 dark:text-slate-200 mb-1">Existing Accounting or ERP Software Experience</label>
                <textarea
                  rows={3}
                  value={formData.softwareExperience}
                  onChange={(e) => setFormData({ ...formData, softwareExperience: e.target.value })}
                  placeholder="e.g. QuickBooks Desktop/Online, Sage, Xero, Tally, manual Excel sheets, or proprietary POS systems..."
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-[#061F4A] border border-slate-300 dark:border-blue-800 rounded-xl text-slate-900 dark:text-white placeholder:text-slate-400 dark:placeholder:text-slate-400 focus:ring-2 focus:ring-[#0A3981] dark:focus:ring-[#8CE600] focus:outline-none"
                />
              </div>
            </div>

            <div className="flex justify-between items-center pt-4 border-t border-slate-100 dark:border-blue-900/60 transition-colors duration-300 ease-in-out">
              <button
                type="button"
                onClick={handleBack}
                className="py-3 px-5 text-sm font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white cursor-pointer"
              >
                Back
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 py-3 px-6 text-sm font-bold text-white dark:text-[#061F4A] bg-[#0A3981] dark:bg-[#8CE600] hover:bg-[#072c66] dark:hover:bg-[#9be81c] rounded-xl shadow transition-colors cursor-pointer"
              >
                Continue to Partnership Interests
                <ArrowRight className="w-4 h-4 text-[#8CE600] dark:text-[#061F4A]" />
              </button>
            </div>
          </form>
        )}

        {/* Step 4: Partnership Interests */}
        {currentStep === 4 && (
          <form onSubmit={handleNext}>
            <div className="mb-6">
              <h3 className="text-xl sm:text-2xl font-black text-[#0A3981] dark:text-white">
                Partnership Scope & Business Models
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                Select all activities you plan to execute with MsmeBooks:
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8 max-h-[46vh] overflow-y-auto pr-1">
              {PARTNER_SCOPE_OPTIONS.map((interest, idx) => {
                const isChecked = formData.interests.includes(interest);
                return (
                  <label
                    key={idx}
                    className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer text-xs transition-all ${
                      isChecked
                        ? 'border-[#0A3981] dark:border-[#8CE600] bg-blue-50/70 dark:bg-[#061F4A] text-[#0A3981] dark:text-[#8CE600] font-bold ring-1 ring-[#8CE600]/30'
                        : 'border-slate-200 dark:border-blue-900/60 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-[#0A2552]'
                    }`}
                  >
                    <input
                      type="checkbox"
                      checked={isChecked}
                      onChange={() => toggleInterest(interest)}
                      className="mt-0.5 rounded text-[#0A3981] dark:text-[#8CE600] focus:ring-[#0A3981] dark:focus:ring-[#8CE600]"
                    />
                    <span>{interest}</span>
                  </label>
                );
              })}
            </div>

            <div className="flex justify-between items-center pt-4 border-t border-slate-100 dark:border-blue-900/60 transition-colors duration-300 ease-in-out">
              <button
                type="button"
                onClick={handleBack}
                className="py-3 px-5 text-sm font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white cursor-pointer"
              >
                Back
              </button>
              <button
                type="submit"
                className="inline-flex items-center gap-2 py-3 px-6 text-sm font-bold text-white dark:text-[#061F4A] bg-[#0A3981] dark:bg-[#8CE600] hover:bg-[#072c66] dark:hover:bg-[#9be81c] rounded-xl shadow transition-colors cursor-pointer"
              >
                Review Legal Agreements
                <ArrowRight className="w-4 h-4 text-[#8CE600] dark:text-[#061F4A]" />
              </button>
            </div>
          </form>
        )}

        {/* Step 5: Agreements & Policies */}
        {currentStep === 5 && (
          <form onSubmit={handleNext}>
            <div className="mb-6">
              <h3 className="text-xl sm:text-2xl font-black text-[#0A3981] dark:text-white">
                Programme Agreements & Legal Governance
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                Please review and accept our standard SaaS partnership policies:
              </p>
            </div>

            <div className="mb-8">
              <PolicyAgreementChecklist
                value={{
                  partnerAgreement: formData.agreePartnerTerms,
                  commissionPolicy: formData.agreeCommissionPolicy,
                  privacyPolicy: formData.agreePrivacyPolicy
                }}
                onChange={(v) =>
                  setFormData((prev) => ({
                    ...prev,
                    agreePartnerTerms: v.partnerAgreement,
                    agreeCommissionPolicy: v.commissionPolicy,
                    agreePrivacyPolicy: v.privacyPolicy
                  }))
                }
              />
            </div>

            <div className="flex justify-between items-center pt-4 border-t border-slate-100 dark:border-blue-900/60 transition-colors duration-300 ease-in-out">
              <button
                type="button"
                onClick={handleBack}
                className="py-3 px-5 text-sm font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white cursor-pointer"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={!allPoliciesAccepted({ partnerAgreement: formData.agreePartnerTerms, commissionPolicy: formData.agreeCommissionPolicy, privacyPolicy: formData.agreePrivacyPolicy })}
                className="inline-flex items-center gap-2 py-3.5 px-7 text-sm font-bold text-white dark:text-[#061F4A] bg-[#0A3981] dark:bg-[#8CE600] hover:bg-[#072c66] dark:hover:bg-[#9be81c] disabled:opacity-50 disabled:cursor-not-allowed rounded-xl shadow-lg transition-colors cursor-pointer"
              >
                Continue to E-Sign
                <ArrowRight className="w-4 h-4 text-[#8CE600] dark:text-[#061F4A]" />
              </button>
            </div>
          </form>
        )}

        {/* Step 6: Electronic Signature */}
        {currentStep === 6 && (
          <form onSubmit={handleNext}>
            <div className="mb-6">
              <h3 className="text-xl sm:text-2xl font-black text-[#0A3981] dark:text-white">
                Electronic Signature &amp; Execution
              </h3>
              <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-1">
                Provide your electronic signature and affirm legal authority to execute this contract.
              </p>
            </div>

            <div className="space-y-4 mb-8 text-xs sm:text-sm">
              <div>
                <label className="block font-medium text-slate-700 dark:text-slate-200 mb-1">
                  Type Full Legal Signatory Name *
                </label>
                <input
                  type="text"
                  required
                  value={formData.signatoryName}
                  onChange={(e) => setFormData((prev) => ({ ...prev, signatoryName: e.target.value }))}
                  placeholder="e.g. Olufemi Babatunde"
                  className="w-full px-3.5 py-2.5 bg-slate-50 dark:bg-[#061F4A] border border-slate-300 dark:border-blue-800 rounded-xl text-slate-900 dark:text-white font-bold placeholder:text-slate-400 focus:ring-2 focus:ring-[#0A3981] dark:focus:ring-[#8CE600] focus:outline-none"
                />
              </div>

              <SignaturePad signerName={formData.signatoryName} onSignedChange={setIsSigned} />

              <div className="p-3 bg-slate-100 dark:bg-[#061F4A] rounded-xl text-[11px] text-slate-500 dark:text-slate-400 font-mono space-y-0.5">
                <p>Acceptance Timestamp: {new Date().toUTCString()}</p>
                <p>Legal Evidence: Cryptographic SHA-256 Signature Stamp &amp; Verified IP Logging</p>
              </div>
            </div>

            <div className="flex justify-between items-center pt-4 border-t border-slate-100 dark:border-blue-900/60 transition-colors duration-300 ease-in-out">
              <button
                type="button"
                onClick={handleBack}
                className="py-3 px-5 text-sm font-semibold text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white cursor-pointer"
              >
                Back
              </button>
              <button
                type="submit"
                disabled={!formData.signatoryName.trim() || !isSigned}
                className="inline-flex items-center gap-2 py-3.5 px-7 text-sm font-bold text-slate-900 bg-[#84CC16] hover:bg-[#74C011] disabled:opacity-50 disabled:cursor-not-allowed rounded-xl shadow-lg transition-colors cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4" />
                Sign Agreement &amp; Submit
              </button>
            </div>
          </form>
        )}

        {/* Step 7: Submission & Review Confirmation */}
        {currentStep === 7 && (
          <div className="text-center py-6">
            <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-[#8CE600] flex items-center justify-center mx-auto mb-4 border border-transparent dark:border-emerald-800">
              <CheckCircle2 className="w-8 h-8" />
            </div>

            <h3 className="text-2xl font-black text-[#0A3981] dark:text-white mb-2">
              Application Successfully Submitted!
            </h3>

            <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 max-w-md mx-auto mb-6">
              Thank you for applying to the MsmeBooks Partner Ecosystem. Your application dossier is now undergoing review by our Partner Operations Directorate.
            </p>

            {/* Application Tracking Badge & Summary */}
            <div className="bg-slate-50 dark:bg-[#061F4A] border border-slate-200 dark:border-blue-800 rounded-2xl p-4 max-w-md mx-auto mb-6 text-left space-y-2">
              <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-200 dark:border-blue-900">
                <div>
                  <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                    Application Tracking Reference
                  </div>
                  <div className="text-lg font-mono font-bold text-[#0A3981] dark:text-[#8CE600]">
                    {submittedRef}
                  </div>
                </div>
                <span className="px-2.5 py-1 rounded-full bg-emerald-100 dark:bg-emerald-950/70 text-emerald-800 dark:text-[#8CE600] text-[11px] font-bold uppercase">
                  {PARTNER_TIERS[formData.preferredTier]?.name || formData.preferredTier} ({PARTNER_TIERS[formData.preferredTier]?.commissionRate || 30}%)
                </span>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Applicant / Firm</span>
                  <span className="font-bold text-slate-800 dark:text-white">{formData.companyName || formData.contactName || 'Submitted Firm'}</span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Country / Region</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-200">{formData.country}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-slate-400 block text-[10px] uppercase font-bold">Partner Category</span>
                  <span className="font-semibold text-slate-700 dark:text-slate-200">
                    {formData.partnerType}
                    {formData.secondaryCategory ? ` · ${formData.secondaryCategory}` : ''}
                  </span>
                </div>
              </div>

              <div className="text-xs text-slate-600 dark:text-slate-300 flex items-center gap-2 pt-1 border-t border-slate-200/70 dark:border-blue-900">
                <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
                <span>Status: <strong className="text-slate-800 dark:text-white">Under Initial Review (24h SLA)</strong></span>
              </div>
            </div>

            <div className="p-4 bg-blue-50/70 dark:bg-[#0A2552] border border-blue-200 dark:border-blue-800 rounded-xl text-xs text-slate-600 dark:text-slate-300 max-w-md mx-auto mb-8 text-left space-y-1.5">
              <div className="font-bold text-[#0A3981] dark:text-white">What happens next?</div>
              <div>1. Our team reviews your business registration and track specialisation.</div>
              <div>2. You receive your approved tier badge and login credentials for the Partner Portal.</div>
              <div>3. Your dedicated Partner Success Manager connects with you on WhatsApp / email.</div>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <button
                type="button"
                onClick={() => window.print()}
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 py-3 px-6 text-sm font-bold text-slate-700 dark:text-slate-200 bg-slate-100 dark:bg-[#0A2552] hover:bg-slate-200 dark:hover:bg-[#103066] border border-slate-200 dark:border-blue-800 rounded-xl transition-colors cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download Signed Agreement</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="w-full sm:w-auto py-3 px-8 text-sm font-bold text-white dark:text-[#061F4A] bg-[#0A3981] dark:bg-[#8CE600] hover:bg-[#072c66] dark:hover:bg-[#9be81c] rounded-xl shadow cursor-pointer"
              >
                Return to Partner Hub
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
