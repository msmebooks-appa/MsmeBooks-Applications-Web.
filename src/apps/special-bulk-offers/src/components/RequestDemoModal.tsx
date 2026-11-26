import React, { useState, useEffect } from 'react';
import { useMsmeBooks } from '../context/MsmeBooksContext';
import {
  X, Check, Calendar, Clock, Building2, Video, Phone,
  Mail, User, Globe, ArrowRight, Sparkles, CheckCircle2,
  ShieldCheck, Layers, ExternalLink, MessageSquare, Copy
} from 'lucide-react';

const SECTORS = [
  'Retail & Supermarkets',
  'Pharmacies & Health Clinics',
  'Wholesale & FMCG Distribution',
  'Restaurants & Hospitality',
  'Manufacturing & Agro-Processing',
  'Multi-Branch Chain / Other'
];

const TIME_SLOTS = [
  '10:00 AM WAT (Morning)',
  '01:00 PM WAT (Midday)',
  '03:30 PM WAT (Afternoon)',
  '05:00 PM WAT (Late Afternoon)'
];

const PLATFORMS = [
  { id: 'Google Meet', label: 'Google Meet (Browser / Instant)', icon: Video },
  { id: 'Zoom', label: 'Zoom Video Conference', icon: Video },
  { id: 'WhatsApp Video', label: 'WhatsApp Video Call', icon: Phone },
  { id: 'In-Person (HQ)', label: 'In-Person (Lagos or Abuja Office)', icon: Building2 }
] as const;

const POPULAR_MODULE_OPTIONS = [
  { id: 'mod-adv-pos', label: 'Touch POS & Cash Registers' },
  { id: 'mod-adv-inventory', label: 'Multi-Warehouse Inventory' },
  { id: 'mod-adv-accounting', label: 'Bulk/Batch Accounting' },
  { id: 'mod-barcode-management', label: 'Barcode & Expiry Tracking' },
  { id: 'mod-tax-wht', label: 'FIRS / KRA Tax & WHT' },
  { id: 'mod-payroll-hrms', label: 'Automated Payroll & HR' },
  { id: 'mod-purchase-orders', label: 'Purchase Orders & Supplier Bills' },
  { id: 'mod-branch-transfer', label: 'Inter-Branch Stock Transfers' }
];

export const RequestDemoModal: React.FC = () => {
  const {
    isDemoModalOpen,
    setIsDemoModalOpen,
    selectedCurrency,
    addDemoBooking
  } = useMsmeBooks();

  const [submitted, setSubmitted] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [createdRef, setCreatedRef] = useState('');

  // Form State
  const [formData, setFormData] = useState({
    fullName: '',
    businessName: '',
    email: '',
    phone: '',
    country: selectedCurrency.country,
    industry: 'Retail & Supermarkets',
    branchesCount: '2-5 Outlets',
    preferredDate: '',
    preferredTimeSlot: TIME_SLOTS[0],
    meetingPlatform: 'Google Meet' as 'Google Meet' | 'Zoom' | 'WhatsApp Video' | 'In-Person (HQ)',
    selectedModules: ['mod-adv-pos', 'mod-adv-inventory', 'mod-adv-accounting'] as string[],
    notes: ''
  });

  // Set default preferred date to tomorrow's date
  useEffect(() => {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);
    const dateStr = tomorrow.toISOString().split('T')[0];
    setFormData(prev => ({
      ...prev,
      preferredDate: prev.preferredDate || dateStr,
      country: selectedCurrency.country || prev.country
    }));
  }, [selectedCurrency]);

  if (!isDemoModalOpen) return null;

  const handleModuleToggle = (moduleId: string) => {
    setFormData(prev => {
      const exists = prev.selectedModules.includes(moduleId);
      return {
        ...prev,
        selectedModules: exists
          ? prev.selectedModules.filter(id => id !== moduleId)
          : [...prev.selectedModules, moduleId]
      };
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const randomSuffix = Math.floor(1000 + Math.random() * 9000);
    const generatedRef = `MB-DEMO-${randomSuffix}`;

    addDemoBooking({
      bookingRef: generatedRef,
      fullName: formData.fullName,
      businessName: formData.businessName,
      email: formData.email,
      phone: formData.phone,
      country: formData.country,
      industry: formData.industry,
      interestedModules: formData.selectedModules,
      preferredDate: formData.preferredDate,
      preferredTimeSlot: formData.preferredTimeSlot,
      meetingPlatform: formData.meetingPlatform,
      branchesCount: formData.branchesCount,
      notes: formData.notes,
      status: 'Scheduled'
    });

    setCreatedRef(generatedRef);
    setSubmitted(true);
  };

  const handleReset = () => {
    setSubmitted(false);
    setIsDemoModalOpen(false);
  };

  // Google Calendar Link generator
  const getGoogleCalendarUrl = () => {
    const title = encodeURIComponent(`MsmeBooks Executive Walkthrough (${formData.businessName})`);
    const details = encodeURIComponent(
      `Personalized MsmeBooks Walkthrough\nBooking Ref: ${createdRef}\nAttendee: ${formData.fullName} (${formData.businessName})\nPlatform: ${formData.meetingPlatform}\nTime Slot: ${formData.preferredTimeSlot}\nModules: ${formData.selectedModules.join(', ')}\nHotline / WhatsApp: +234 915 848 2622`
    );
    const location = encodeURIComponent(formData.meetingPlatform);
    return `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&details=${details}&location=${location}`;
  };

  // WhatsApp confirmation message
  const whatsappUrl = `https://wa.me/2349158482622?text=${encodeURIComponent(
    `Hello MsmeBooks Team! I have just booked an executive product walkthrough for ${formData.businessName}.\nBooking Ref: ${createdRef}\nPreferred Date: ${formData.preferredDate} at ${formData.preferredTimeSlot}\nLooking forward to meeting your solutions architect!`
  )}`;

  const handleCopyInvite = () => {
    const summary = `MsmeBooks Walkthrough Booking:
Ref: ${createdRef}
Business: ${formData.businessName}
Contact: ${formData.fullName} (${formData.phone})
Date: ${formData.preferredDate} (${formData.preferredTimeSlot})
Platform: ${formData.meetingPlatform}
Hotline: +234 915 848 2622`;
    navigator.clipboard.writeText(summary);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 animate-fade-in">
      <div className="relative w-full max-w-3xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden my-6">
        
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-blue-950 via-blue-900 to-slate-900 text-white p-5 sm:p-6 flex items-start justify-between border-b border-blue-800/80">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-md bg-lime-400/20 text-lime-300 border border-lime-400/30 text-xs font-bold mb-2">
              <Calendar className="w-3.5 h-3.5 text-lime-400" />
              <span>Personalized Walkthrough · 30 Minutes</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-extrabold text-white tracking-tight">
              Schedule Your MsmeBooks Demo
            </h2>
            <p className="text-xs sm:text-sm text-blue-100/90 mt-1 max-w-xl">
              Get a live, 1-on-1 walkthrough customized with your industry's workflow, multi-branch setup, and grandfathered 40% bulk discount review.
            </p>
          </div>

          <button
            onClick={() => setIsDemoModalOpen(false)}
            className="text-slate-300 hover:text-white p-1.5 rounded-lg bg-white/10 hover:bg-white/20 transition-colors cursor-pointer"
            aria-label="Close demo booking modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-7 max-h-[78vh] overflow-y-auto">
          {submitted ? (
            /* Confirmation Success State */
            <div className="text-center py-6 sm:py-8 space-y-6 animate-fade-in">
              <div className="w-16 h-16 rounded-full bg-lime-400/20 text-lime-600 dark:text-lime-400 flex items-center justify-center mx-auto border-2 border-lime-400">
                <Check className="w-9 h-9 stroke-[3]" />
              </div>

              <div className="max-w-lg mx-auto">
                <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                  Confirmation Reference
                </span>
                <div className="text-2xl font-mono font-black text-blue-900 dark:text-lime-400 mt-0.5">
                  {createdRef}
                </div>
                <h3 className="text-xl font-extrabold text-slate-900 dark:text-white mt-3">
                  Walkthrough Scheduled Successfully!
                </h3>
                <p className="text-xs sm:text-sm text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                  Thank you, <strong className="text-slate-900 dark:text-white">{formData.fullName}</strong>. We have allocated an MsmeBooks Senior Solutions Architect for <strong className="text-slate-900 dark:text-white">{formData.businessName}</strong>.
                </p>
              </div>

              {/* Scheduled Details Card */}
              <div className="max-w-md mx-auto bg-slate-50 dark:bg-slate-850 rounded-xl p-4 border border-slate-200 dark:border-slate-750 text-left text-xs space-y-2">
                <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-750">
                  <span className="text-slate-500 dark:text-slate-400">Date & Time:</span>
                  <span className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                    <Calendar className="w-3.5 h-3.5 text-blue-600 dark:text-lime-400" />
                    {formData.preferredDate} ({formData.preferredTimeSlot})
                  </span>
                </div>

                <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-750">
                  <span className="text-slate-500 dark:text-slate-400">Meeting Format:</span>
                  <span className="font-bold text-slate-900 dark:text-white">
                    {formData.meetingPlatform}
                  </span>
                </div>

                <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-750">
                  <span className="text-slate-500 dark:text-slate-400">Assigned Specialists:</span>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    Eng. Tunde & Chioma (Enterprise SME Team)
                  </span>
                </div>

                <div className="pt-1 flex items-start justify-between">
                  <span className="text-slate-500 dark:text-slate-400">Target Modules:</span>
                  <span className="font-semibold text-blue-700 dark:text-lime-400 text-right">
                    {formData.selectedModules.length} Modules in Scope
                  </span>
                </div>
              </div>

              {/* Actions Grid */}
              <div className="max-w-md mx-auto grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                <a
                  href={getGoogleCalendarUrl()}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 px-4 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition-colors"
                >
                  <Calendar className="w-4 h-4" />
                  <span>Add to Google Calendar</span>
                </a>

                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-3 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-xs transition-colors"
                >
                  <MessageSquare className="w-4 h-4" />
                  <span>Confirm on WhatsApp</span>
                </a>
              </div>

              <div className="flex items-center justify-center gap-4 pt-3">
                <button
                  onClick={handleCopyInvite}
                  className="text-xs text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white flex items-center gap-1.5 font-medium cursor-pointer"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copiedLink ? 'Booking Copied!' : 'Copy Booking Details'}</span>
                </button>
                <span className="text-slate-300 dark:text-slate-700">•</span>
                <button
                  onClick={handleReset}
                  className="text-xs font-bold text-blue-700 dark:text-lime-400 hover:underline cursor-pointer"
                >
                  Close Window
                </button>
              </div>
            </div>
          ) : (
            /* Walkthrough Request Form */
            <form onSubmit={handleSubmit} className="space-y-6 text-slate-900 dark:text-slate-100">
              
              {/* Form Intro Banner */}
              <div className="p-3.5 rounded-xl bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-900/60 flex items-center gap-3 text-xs text-blue-900 dark:text-blue-200">
                <Sparkles className="w-5 h-5 text-blue-600 dark:text-lime-400 shrink-0" />
                <span>
                  Our specialists will prepare a simulation pre-populated with your sector's inventory units, cashier registers, and local African tax settings.
                </span>
              </div>

              {/* 1. Contact & Business Info */}
              <div className="space-y-4">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-2">
                  <User className="w-4 h-4 text-blue-600 dark:text-lime-400" />
                  <span>1. Business Owner & Contact Details</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Your Full Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.fullName}
                      onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                      placeholder="e.g. Alhaji Ibrahim Danladi"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-hidden focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Company / Business Name <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.businessName}
                      onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                      placeholder="e.g. Apex Supermarkets Ltd"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-hidden focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Work Email <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="email"
                      required
                      value={formData.email}
                      onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      placeholder="e.g. ibrahim@apexmart.ng"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-hidden focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Phone / WhatsApp Number <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="tel"
                      required
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      placeholder="e.g. +234 803 123 4567"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-hidden focus:border-blue-500 font-mono"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Country / Market
                    </label>
                    <select
                      value={formData.country}
                      onChange={(e) => setFormData({ ...formData, country: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-hidden focus:border-blue-500"
                    >
                      <option value="Nigeria">Nigeria 🇳🇬</option>
                      <option value="Ghana">Ghana 🇬🇭</option>
                      <option value="Kenya">Kenya 🇰🇪</option>
                      <option value="Rwanda">Rwanda 🇷🇼</option>
                      <option value="South Africa">South Africa 🇿🇦</option>
                      <option value="Uganda">Uganda 🇺🇬</option>
                      <option value="United Kingdom">United Kingdom 🇬🇧</option>
                      <option value="United States / Global">United States / Global 🌐</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Industry Sector
                    </label>
                    <select
                      value={formData.industry}
                      onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-hidden focus:border-blue-500"
                    >
                      {SECTORS.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Store / Branch Footprint
                    </label>
                    <select
                      value={formData.branchesCount}
                      onChange={(e) => setFormData({ ...formData, branchesCount: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-hidden focus:border-blue-500"
                    >
                      <option value="Single Location">Single Location / Main Store</option>
                      <option value="2-5 Outlets">2 – 5 Outlets / Warehouses</option>
                      <option value="6-15 Outlets">6 – 15 Outlets / Chain</option>
                      <option value="16+ Outlets">16+ Outlets / Regional Network</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* 2. Modules of Interest */}
              <div className="space-y-3 pt-2">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-2">
                    <Layers className="w-4 h-4 text-blue-600 dark:text-lime-400" />
                    <span>2. Modules You Want to See in the Walkthrough</span>
                  </h3>
                  <span className="text-[11px] text-slate-400">
                    {formData.selectedModules.length} selected
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {POPULAR_MODULE_OPTIONS.map((mod) => {
                    const isSelected = formData.selectedModules.includes(mod.id);
                    return (
                      <button
                        type="button"
                        key={mod.id}
                        onClick={() => handleModuleToggle(mod.id)}
                        className={`p-2.5 rounded-xl text-left text-xs font-medium border transition-all cursor-pointer flex items-center justify-between gap-1.5 ${
                          isSelected
                            ? 'bg-blue-50 dark:bg-blue-950/80 border-blue-500 text-blue-900 dark:text-white font-bold shadow-2xs'
                            : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                        }`}
                      >
                        <span className="truncate">{mod.label}</span>
                        {isSelected && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-blue-700 dark:text-lime-400 shrink-0" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 3. Walkthrough Date, Time & Meeting Mode */}
              <div className="space-y-4 pt-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-blue-600 dark:text-lime-400" />
                  <span>3. Preferred Date, Time & Format</span>
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Preferred Date <span className="text-rose-500">*</span>
                    </label>
                    <input
                      type="date"
                      required
                      value={formData.preferredDate}
                      onChange={(e) => setFormData({ ...formData, preferredDate: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-hidden focus:border-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Preferred Time Slot
                    </label>
                    <select
                      value={formData.preferredTimeSlot}
                      onChange={(e) => setFormData({ ...formData, preferredTimeSlot: e.target.value })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-hidden focus:border-blue-500"
                    >
                      {TIME_SLOTS.map((slot) => (
                        <option key={slot} value={slot}>{slot}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
                    Preferred Meeting Platform
                  </label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                    {PLATFORMS.map((platform) => {
                      const isChosen = formData.meetingPlatform === platform.id;
                      const Icon = platform.icon;
                      return (
                        <button
                          type="button"
                          key={platform.id}
                          onClick={() => setFormData({ ...formData, meetingPlatform: platform.id })}
                          className={`p-3 rounded-xl text-left text-xs border transition-all cursor-pointer flex items-center gap-2.5 ${
                            isChosen
                              ? 'bg-lime-50 dark:bg-lime-950/40 border-lime-500 text-slate-900 dark:text-white font-bold ring-1 ring-lime-400/40'
                              : 'bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:border-slate-300'
                          }`}
                        >
                          <Icon className={`w-4 h-4 ${isChosen ? 'text-lime-600 dark:text-lime-400' : 'text-slate-400'}`} />
                          <span className="truncate">{platform.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Specific Operational Questions or Challenges (Optional)
                  </label>
                  <textarea
                    rows={2}
                    value={formData.notes}
                    onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                    placeholder="e.g. How does offline POS cache sales when Lagos internet drops? How do we migrate 12,000 SKUs from QuickBooks?"
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-hidden focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Submit Button & Trust Bar */}
              <div className="pt-4 border-t border-slate-200 dark:border-slate-800 space-y-3">
                <button
                  type="submit"
                  className="w-full py-4 rounded-xl bg-lime-400 hover:bg-lime-300 text-slate-950 font-extrabold text-sm sm:text-base flex items-center justify-center gap-2 shadow-lg shadow-lime-400/20 hover:shadow-lime-400/30 transition-all cursor-pointer"
                >
                  <Calendar className="w-5 h-5 text-slate-950" />
                  <span>Confirm & Schedule Personalized Walkthrough</span>
                  <ArrowRight className="w-5 h-5" />
                </button>

                <div className="flex flex-wrap items-center justify-center gap-y-1 gap-x-4 text-[11px] text-slate-500 dark:text-slate-400">
                  <div className="flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-lime-500" />
                    <span>Zero commitment</span>
                  </div>
                  <span>•</span>
                  <div className="flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-lime-500" />
                    <span>Senior architect guided</span>
                  </div>
                  <span>•</span>
                  <div className="flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-lime-500" />
                    <span>Instant calendar confirmation</span>
                  </div>
                </div>
              </div>

            </form>
          )}
        </div>

      </div>
    </div>
  );
};
