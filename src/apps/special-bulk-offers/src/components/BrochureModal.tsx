import React, { useState } from 'react';
import { useMsmeBooks } from '../context/MsmeBooksContext';
import { calculateModulesCart, formatCurrency, getTierForCount, getPaidAddonCount } from '../utils/pricingEngine';
import { generateExecutiveBrochurePDF } from '../utils/pdfGenerator';
import {
  X, Download, Printer, FileText, CheckCircle2, ShieldCheck,
  Building, User, Mail, Phone, Sparkles, ArrowRight, Layers,
  Calendar, Check, AlertCircle, Share2, HelpCircle
} from 'lucide-react';

export const BrochureModal: React.FC = () => {
  const {
    isBrochureOpen,
    setIsBrochureOpen,
    modules,
    selectedModuleIds,
    selectMultipleModules,
    billingCycle,
    setBillingCycle,
    selectedCurrency,
    setSelectedCurrencyCode,
    currencies,
    bulkTiers,
    setIsCheckoutOpen,
    activeCoupon
  } = useMsmeBooks();

  const [companyName, setCompanyName] = useState('Apex Enterprises Ltd');
  const [attentionName, setAttentionName] = useState('Executive Management & Finance Board');
  const [email, setEmail] = useState('finance@apex-enterprises.com');
  const [phone, setPhone] = useState('+234 800 123 4567');
  const [notes, setNotes] = useState('Approved for digital operations modernization and ERP consolidation.');
  const [isGenerating, setIsGenerating] = useState(false);
  const [downloadSuccess, setDownloadSuccess] = useState(false);

  if (!isBrochureOpen) return null;

  const selectedModules = modules.filter(m => selectedModuleIds.includes(m.id));
  const couponDiscount = activeCoupon?.discountPercentage || 0;

  const calculation = calculateModulesCart(
    selectedModules,
    billingCycle,
    bulkTiers,
    selectedCurrency,
    couponDiscount
  );

  const referenceId = `MB-PROP-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`;

  const handleDownloadPDF = () => {
    try {
      setIsGenerating(true);
      const doc = generateExecutiveBrochurePDF({
        companyName: companyName.trim() || 'Corporate Client',
        attentionName: attentionName.trim() || 'Executive Management',
        email: email.trim(),
        phone: phone.trim(),
        notes: notes.trim(),
        currency: selectedCurrency,
        billingCycle,
        selectedModules: selectedModules.length > 0 ? selectedModules : modules.slice(0, 5),
        bulkTier: calculation.tier || getTierForCount(getPaidAddonCount(selectedModules), bulkTiers),
        regularPrice: calculation.regularPrice,
        discountPercentage: calculation.discountPercentage,
        savings: calculation.savings,
        taxAmount: calculation.taxAmount,
        finalPrice: calculation.finalPrice,
        referenceId
      });

      const sanitizedName = (companyName.trim() || 'Client').replace(/[^a-zA-Z0-9_-]/g, '_');
      const filename = `MsmeBooks-Executive-Brochure-${sanitizedName}.pdf`;
      doc.save(filename);

      setIsGenerating(false);
      setDownloadSuccess(true);
      setTimeout(() => setDownloadSuccess(false), 5000);
    } catch (err) {
      console.error('Failed to generate PDF brochure', err);
      setIsGenerating(false);
      alert('Error generating PDF brochure. Please check your browser settings.');
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const loadRecommendedBundle = (moduleIds: string[]) => {
    selectMultipleModules(moduleIds);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-950/70 backdrop-blur-sm overflow-y-auto animate-in fade-in duration-200">
      <div className="relative w-full max-w-5xl bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 my-8 overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Modal Top Bar */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-blue-600/30 border border-blue-500/30 text-lime-400">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-bold tracking-tight">Executive Procurement Brochure & Proposal</h3>
                <span className="hidden sm:inline-block px-2 py-0.5 rounded-full bg-lime-400/20 text-lime-300 border border-lime-400/40 text-[10px] font-extrabold uppercase tracking-wider">
                  Official C-Suite Ready
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Generate an executive PDF proposal summarizing bundled modules, bulk discount savings, and ROI analysis.
              </p>
            </div>
          </div>
          
          <button
            onClick={() => setIsBrochureOpen(false)}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition-colors cursor-pointer"
            aria-label="Close Brochure Modal"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body: Split into Customization Controls & Live Document Canvas */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-7 grid grid-cols-1 lg:grid-cols-12 gap-7">
          
          {/* Left Column (5 Cols): Customization & Proposal Metadata Controls */}
          <div className="lg:col-span-5 space-y-5">
            
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-700">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-3 flex items-center gap-1.5">
                <Building className="w-4 h-4 text-blue-700 dark:text-lime-400" />
                <span>Recipient & Organization Details</span>
              </h4>

              <div className="space-y-3 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Company / Organization Name
                  </label>
                  <input
                    type="text"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g. Apex Holdings Ltd"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-600 font-medium"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Attention (Recipient or Committee)
                  </label>
                  <input
                    type="text"
                    value={attentionName}
                    onChange={(e) => setAttentionName(e.target.value)}
                    placeholder="e.g. Finance Director & Managing Director"
                    className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Finance Email
                    </label>
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="finance@company.com"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                  <div>
                    <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Phone Number
                    </label>
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+234 800 000 0000"
                      className="w-full px-3 py-2 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                    />
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Internal Procurement Memo / Note
                  </label>
                  <textarea
                    rows={2}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="e.g. Budget approved for Q3 automation and ERP consolidation."
                    className="w-full px-3 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-blue-600"
                  />
                </div>
              </div>
            </div>

            {/* Commercial Parameters Controls */}
            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-700">
              <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-300 mb-3 flex items-center justify-between">
                <span>Commercial Terms</span>
                <span className="text-[10px] text-blue-700 dark:text-lime-400 font-semibold">Live PDF Updates</span>
              </h4>

              <div className="space-y-3 text-xs">
                {/* Billing Cycle */}
                <div>
                  <span className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Proposal Billing Frequency
                  </span>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setBillingCycle('annual')}
                      className={`p-2.5 rounded-lg border text-left cursor-pointer transition-all ${
                        billingCycle === 'annual'
                          ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/60 text-blue-900 dark:text-blue-200 font-bold'
                          : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <div className="flex items-center justify-between">
                        <span>Annual Prepay</span>
                        <span className="text-[10px] px-1.5 py-0.5 rounded bg-lime-400 text-slate-950 font-black">
                          -20% Extra
                        </span>
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">Maximum Corporate ROI</div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setBillingCycle('monthly')}
                      className={`p-2.5 rounded-lg border text-left cursor-pointer transition-all ${
                        billingCycle === 'monthly'
                          ? 'border-blue-600 bg-blue-50 dark:bg-blue-950/60 text-blue-900 dark:text-blue-200 font-bold'
                          : 'border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300'
                      }`}
                    >
                      <div>Monthly Billing</div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400 mt-0.5">Standard Flexible Term</div>
                    </button>
                  </div>
                </div>

                {/* Currency Switcher */}
                <div>
                  <span className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Proposal Currency
                  </span>
                  <div className="grid grid-cols-4 gap-1.5">
                    {(['NGN', 'USD', 'EUR', 'GBP'] as const).map((code) => (
                      <button
                        key={code}
                        type="button"
                        onClick={() => setSelectedCurrencyCode(code)}
                        className={`py-1.5 px-2 rounded-lg text-xs font-bold text-center cursor-pointer transition-all ${
                          selectedCurrency.code === code
                            ? 'bg-blue-700 text-white shadow-xs'
                            : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                        }`}
                      >
                        {code}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Zero Modules Warning & Quick Bundles */}
            {selectedModules.length === 0 && (
              <div className="p-4 rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 text-xs">
                <div className="flex items-center gap-1.5 font-bold text-amber-900 dark:text-amber-300 mb-1">
                  <AlertCircle className="w-4 h-4 text-amber-600" />
                  <span>No Modules In Cart Yet</span>
                </div>
                <p className="text-amber-800 dark:text-amber-400 text-[11px] mb-2.5">
                  Pick a pre-configured executive bundle below or add custom modules to populate your proposal:
                </p>
                <div className="space-y-1.5">
                  <button
                    type="button"
                    onClick={() => loadRecommendedBundle(['mod-adv-pos', 'mod-adv-inventory', 'mod-adv-accounting', 'mod-barcode-management'])}
                    className="w-full py-1.5 px-2.5 rounded-lg bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700 text-slate-900 dark:text-white text-left font-semibold hover:bg-amber-100/50 flex items-center justify-between cursor-pointer"
                  >
                    <span>Retail & Supermarket Suite (4 Modules)</span>
                    <span className="text-[10px] text-lime-700 dark:text-lime-400 font-bold">15% Off</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => loadRecommendedBundle(['mod-ind-wholesale', 'mod-multi-warehouse', 'mod-stock-transfer', 'mod-quotations', 'mod-adv-accounting', 'mod-purchase-orders'])}
                    className="w-full py-1.5 px-2.5 rounded-lg bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700 text-slate-900 dark:text-white text-left font-semibold hover:bg-amber-100/50 flex items-center justify-between cursor-pointer"
                  >
                    <span>Wholesale & Supply Chain Suite (6 Modules)</span>
                    <span className="text-[10px] text-lime-700 dark:text-lime-400 font-bold">25% Off</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => loadRecommendedBundle(['mod-adv-accounting', 'mod-adv-pos', 'mod-adv-inventory', 'mod-payroll-core', 'mod-crm-core', 'mod-expense-management', 'mod-tax-management', 'mod-multi-currency'])}
                    className="w-full py-1.5 px-2.5 rounded-lg bg-white dark:bg-slate-900 border border-amber-300 dark:border-amber-700 text-slate-900 dark:text-white text-left font-semibold hover:bg-amber-100/50 flex items-center justify-between cursor-pointer"
                  >
                    <span>Complete Enterprise 8-Module ERP Bundle</span>
                    <span className="text-[10px] text-lime-700 dark:text-lime-400 font-bold">25% Off</span>
                  </button>
                </div>
              </div>
            )}

            {/* Quick Summary Numbers */}
            <div className="p-4 rounded-xl bg-blue-900 text-white shadow-md">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] uppercase font-bold text-blue-200 tracking-wider">
                  Calculated Net Investment
                </span>
                <span className="text-xs px-2 py-0.5 rounded-full bg-lime-400 text-slate-950 font-black">
                  {calculation.discountPercentage}% Volume Discount
                </span>
              </div>
              <div className="text-3xl font-black text-lime-400 font-mono tracking-tight">
                {formatCurrency(calculation.finalPrice, selectedCurrency)}
                <span className="text-xs text-blue-200 font-normal ml-1">
                  /{billingCycle === 'annual' ? 'year' : 'month'}
                </span>
              </div>
              <div className="mt-2 text-xs text-blue-200 flex items-center justify-between pt-2 border-t border-blue-800/80">
                <span>Immediate Bulk Savings:</span>
                <span className="font-bold text-lime-300 font-mono">
                  {formatCurrency(calculation.savings, selectedCurrency)}
                </span>
              </div>
            </div>

            {/* CTAs */}
            <div className="space-y-2 pt-2">
              <button
                type="button"
                onClick={handleDownloadPDF}
                disabled={isGenerating}
                className="w-full py-3.5 px-4 rounded-xl bg-lime-400 hover:bg-lime-300 text-slate-950 font-black text-sm shadow-md shadow-lime-400/20 hover:shadow-lime-400/30 transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                <Download className="w-4 h-4" />
                <span>{isGenerating ? 'Rendering Vector PDF...' : 'Download Official PDF Brochure'}</span>
              </button>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={handlePrint}
                  className="py-2.5 px-3 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-750 font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Printer className="w-3.5 h-3.5 text-slate-600 dark:text-slate-400" />
                  <span>Print Document</span>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setIsBrochureOpen(false);
                    setIsCheckoutOpen(true);
                  }}
                  className="py-2.5 px-3 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  <span>Authorize & Buy</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>

              {downloadSuccess && (
                <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-300 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300 text-xs font-semibold flex items-center gap-2 animate-in fade-in duration-150">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>Brochure successfully downloaded! Ready to email to your finance or board members.</span>
                </div>
              )}
            </div>

          </div>

          {/* Right Column (7 Cols): High-Fidelity Executive Proposal Document Preview */}
          <div className="lg:col-span-7 bg-slate-100 dark:bg-slate-950/60 p-3 sm:p-5 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col">
            <div className="flex items-center justify-between mb-3 text-xs text-slate-500 dark:text-slate-400 font-semibold px-1">
              <span>DOCUMENT LIVE PREVIEW</span>
              <span className="font-mono text-[11px] text-blue-700 dark:text-lime-400">{referenceId}</span>
            </div>

            {/* Paper Sheet Simulator */}
            <div className="bg-white text-slate-900 rounded-xl shadow-lg border border-slate-300/80 p-5 sm:p-6 text-xs flex-1 flex flex-col justify-between overflow-y-auto max-h-[640px]">
              
              {/* Proposal Header Banner */}
              <div className="border-b-2 border-slate-900 pb-3 mb-4">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-1.5">
                      <span className="text-xl font-bold tracking-tight text-blue-900">Msme</span>
                      <span className="text-xl font-extrabold tracking-tight text-slate-900">Books</span>
                      <span className="text-[10px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 border border-blue-200">
                        Enterprise Portal
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 font-medium">
                      Cloud ERP • POS • Multi-Branch Accounting Software
                    </div>
                  </div>

                  <div className="text-right">
                    <div className="text-[11px] font-black text-lime-700 uppercase tracking-wider">
                      Executive Bulk Proposal
                    </div>
                    <div className="text-[10px] text-slate-500 font-mono">
                      Ref: {referenceId}
                    </div>
                    <div className="text-[10px] text-slate-400">
                      Date: {new Date().toLocaleDateString('en-US', { day: 'numeric', month: 'short', year: 'numeric' })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Prepared For Box */}
              <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 mb-4 grid grid-cols-2 gap-3">
                <div>
                  <div className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Prepared For:</div>
                  <div className="font-extrabold text-sm text-slate-900">{companyName || 'Corporate Client'}</div>
                  <div className="text-[11px] text-slate-600">{attentionName}</div>
                  <div className="text-[10px] text-slate-500 font-mono mt-0.5">{email} {phone && `• ${phone}`}</div>
                </div>
                <div className="text-right">
                  <div className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Commercial Term:</div>
                  <div className="font-bold text-blue-900 text-xs uppercase">{billingCycle} Prepay Contract</div>
                  <div className="text-[11px] text-lime-700 font-bold">{calculation.discountPercentage}% Volume Discount Tier</div>
                  <div className="text-[10px] text-slate-500">Currency: {selectedCurrency.code} ({selectedCurrency.symbol})</div>
                </div>
              </div>

              {/* 3 Metric Cards Row */}
              <div className="grid grid-cols-3 gap-2 mb-4">
                <div className="p-2.5 rounded-lg bg-blue-50 border border-blue-200">
                  <div className="text-[9px] uppercase font-bold text-blue-800">Bundled Modules</div>
                  <div className="text-base font-extrabold text-blue-950 font-mono">
                    {selectedModules.length} Modules
                  </div>
                  <div className="text-[9px] text-slate-500">Single integrated ledger</div>
                </div>

                <div className="p-2.5 rounded-lg bg-lime-50 border border-lime-200">
                  <div className="text-[9px] uppercase font-bold text-lime-800">Volume Savings</div>
                  <div className="text-base font-extrabold text-lime-700 font-mono">
                    -{formatCurrency(calculation.savings, selectedCurrency)}
                  </div>
                  <div className="text-[9px] text-slate-500">Tier volume benefit</div>
                </div>

                <div className="p-2.5 rounded-lg bg-slate-900 text-white">
                  <div className="text-[9px] uppercase font-bold text-lime-400">Net Investment</div>
                  <div className="text-base font-black text-white font-mono">
                    {formatCurrency(calculation.finalPrice, selectedCurrency)}
                  </div>
                  <div className="text-[9px] text-slate-300 font-mono">/{billingCycle === 'annual' ? 'year' : 'mo'}</div>
                </div>
              </div>

              {/* Selected Modules Table */}
              <div className="mb-4">
                <div className="text-[10px] font-bold text-slate-700 uppercase tracking-wider mb-1.5 flex items-center justify-between">
                  <span>Bundled Modules Inventory</span>
                  <span className="text-slate-400 font-normal">All active under one database</span>
                </div>
                
                <div className="border border-slate-200 rounded-lg overflow-hidden">
                  <table className="w-full text-left text-[11px]">
                    <thead className="bg-slate-100 text-slate-700 font-bold text-[10px] uppercase border-b border-slate-200">
                      <tr>
                        <th className="py-1.5 px-2.5">Module Name</th>
                        <th className="py-1.5 px-2">Category</th>
                        <th className="py-1.5 px-2 text-right">Catalog Rate</th>
                        <th className="py-1.5 px-2.5 text-right text-blue-900">Effective Rate</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {selectedModules.slice(0, 6).map((mod) => {
                        const rawNGN = billingCycle === 'annual' ? mod.regularPriceAnnual : mod.regularPriceMonthly;
                        const regular = calculation.regularPrice > 0 ? (rawNGN / (selectedCurrency.exchangeRateToNGN || 1)) : 0;
                        const effective = regular * (1 - calculation.discountPercentage / 100);
                        return (
                          <tr key={mod.id} className="hover:bg-slate-50">
                            <td className="py-1.5 px-2.5 font-medium text-slate-900">
                              <div>{mod.name}</div>
                              <div className="text-[9px] text-slate-400 truncate max-w-[200px]">{mod.shortDescription}</div>
                            </td>
                            <td className="py-1.5 px-2 text-slate-500 text-[10px]">{mod.category}</td>
                            <td className="py-1.5 px-2 text-right font-mono text-slate-400 line-through text-[10px]">
                              {formatCurrency(regular, selectedCurrency)}
                            </td>
                            <td className="py-1.5 px-2.5 text-right font-mono font-bold text-blue-900">
                              {formatCurrency(effective, selectedCurrency)}
                            </td>
                          </tr>
                        );
                      })}
                      {selectedModules.length > 6 && (
                        <tr>
                          <td colSpan={4} className="py-1.5 px-2.5 text-slate-500 italic text-[10px] bg-slate-50 text-center">
                            + {selectedModules.length - 6} more enterprise modules included in active proposal
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Financial Comparison Box */}
              <div className="p-3 rounded-lg bg-slate-100 border border-slate-200 mb-4 text-[11px]">
                <div className="font-bold text-slate-800 text-xs mb-1.5">Executive Financial Reconciliation</div>
                <div className="space-y-1">
                  <div className="flex justify-between text-slate-600">
                    <span>Fragmented 3rd-Party SaaS Alternatives:</span>
                    <span className="font-mono text-red-600 line-through">
                      {formatCurrency(calculation.regularPrice * 2.5, selectedCurrency)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-600">
                    <span>MsmeBooks Standard Catalog Price:</span>
                    <span className="font-mono text-slate-700">
                      {formatCurrency(calculation.regularPrice, selectedCurrency)}
                    </span>
                  </div>
                  <div className="flex justify-between text-lime-700 font-bold">
                    <span>Bulk Bundle Volume Savings ({calculation.discountPercentage}%):</span>
                    <span className="font-mono">
                      -{formatCurrency(calculation.savings, selectedCurrency)}
                    </span>
                  </div>
                  <div className="flex justify-between text-slate-900 font-extrabold pt-1 border-t border-slate-200">
                    <span>Net Approved Investment Amount:</span>
                    <span className="font-mono text-blue-900 text-xs">
                      {formatCurrency(calculation.finalPrice, selectedCurrency)}/{billingCycle === 'annual' ? 'yr' : 'mo'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Signatures & Seal Block */}
              <div className="pt-3 border-t border-slate-200 grid grid-cols-2 gap-4 text-[10px]">
                <div className="border border-slate-300 border-dashed rounded p-2 text-slate-500">
                  <div className="font-bold text-slate-700">Client Finance Sign-off:</div>
                  <div className="mt-4 border-b border-slate-300 w-3/4"></div>
                  <div className="text-[9px] text-slate-400 mt-1">Authorized Signature & Official Stamp</div>
                </div>

                <div className="border border-slate-300 border-dashed rounded p-2 text-slate-500">
                  <div className="font-bold text-slate-700">MsmeBooks Commercial Governance:</div>
                  <div className="mt-1 text-emerald-700 font-semibold flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                    <span>Digitally Verified Proposal • MB-NG-CERT</span>
                  </div>
                  <div className="text-[9px] text-slate-400 mt-1">Support: sales@msmebooks.com</div>
                </div>
              </div>

            </div>

          </div>

        </div>

      </div>
    </div>
  );
};
