import React, { useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  ArrowLeft,
  Building2,
  CreditCard,
  Smartphone,
  ShieldCheck,
  Users,
  Sparkles,
  Zap,
  Globe,
  MapPin,
  Check,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { AppView } from './Header';
import { useCurrency } from '../context/CurrencyContext';

interface OnboardingWizardProps {
  onComplete: () => void;
  onNavigate: (view: AppView) => void;
}

export const OnboardingWizard: React.FC<OnboardingWizardProps> = ({
  onComplete,
  onNavigate,
}) => {
  const { setCurrencyCode } = useCurrency();
  const [currentStep, setCurrentStep] = useState(1);

  // Form State across the 10 steps
  const [formData, setFormData] = useState({
    fullName: 'Adewale Johnson',
    email: 'adewale@msmestore.ng',
    phone: '+2349158482622',
    companyName: 'Lekki Superstores & Mart Ltd',
    industry: 'Retail & Supermarket',
    country: 'Nigeria',
    currency: 'NGN (₦) - Nigerian Naira',
    selectedGateways: ['Paystack', 'Flutterwave'],
    businessRegNumber: 'RC-1849204',
    bvnOrTin: '22194829104',
    terminalModel: 'MsmeBooks Pay Pro (Android 12 + Printer)',
    terminalSerial: 'MSB-2026-PRO-9912',
    assignedBranch: 'Lagos - Victoria Island',
    cashierName: 'Amina Bello',
    cashierPin: '1234',
  });

  const steps = [
    { num: 1, title: 'Account Setup', desc: 'Create your merchant credentials' },
    { num: 2, title: 'Company Details', desc: 'Business profile and trade type' },
    { num: 3, title: 'Country Selection', desc: 'Operating jurisdiction' },
    { num: 4, title: 'Base Currency', desc: 'Accounting settlement currency' },
    { num: 5, title: 'Payment Gateways', desc: 'Connect payment processors' },
    { num: 6, title: 'KYC & Compliance', desc: 'Regulatory verification' },
    { num: 7, title: 'Register Terminal', desc: 'Pair hardware device' },
    { num: 8, title: 'Assign Branch', desc: 'Allocate store location' },
    { num: 9, title: 'Create Cashiers', desc: 'Staff PINs and access' },
    { num: 10, title: 'Launch Terminal', desc: 'Ready to accept payments!' },
  ];

  const handleNext = () => {
    if (currentStep < 10) {
      setCurrentStep(currentStep + 1);
    } else {
      try {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
        });
      } catch (e) {}
      onComplete();
    }
  };

  const handlePrev = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  return (
    <div className="bg-slate-50 dark:bg-slate-950 min-h-screen py-10 text-slate-900 dark:text-slate-100 transition-colors">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {/* Header Title */}
        <div className="text-center space-y-2">
          <div className="inline-flex items-center space-x-1.5 px-3 py-1 rounded-full bg-[#84CC16]/20 text-[#3f630b] dark:text-[#84CC16] text-xs font-bold">
            <Sparkles className="w-3.5 h-3.5" />
            <span>MsmeBooks 10-Step Merchant Setup</span>
          </div>
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white">
            Set Up Your Universal Payment Terminal
          </h1>
          <p className="text-slate-600 dark:text-slate-400 text-xs sm:text-sm">
            Configure your merchant account, payment gateways, and hardware terminal in less than 5 minutes.
          </p>
        </div>

        {/* 10-Step Visual Stepper Progress Bar */}
        <div className="bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
          <div className="flex items-center justify-between text-xs font-bold text-slate-500 mb-2">
            <span>
              Step {currentStep} of 10: <strong className="text-[#0F4C81] dark:text-blue-400">{steps[currentStep - 1].title}</strong>
            </span>
            <span>{currentStep * 10}% Completed</span>
          </div>
          <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-[#0F4C81] to-[#84CC16] transition-all duration-300 rounded-full"
              style={{ width: `${currentStep * 10}%` }}
            ></div>
          </div>

          {/* Micro-pills */}
          <div className="grid grid-cols-5 sm:grid-cols-10 gap-1 mt-3">
            {steps.map((s) => (
              <div
                key={s.num}
                onClick={() => setCurrentStep(s.num)}
                className={`text-center py-1 rounded cursor-pointer text-[9px] font-bold transition-colors ${
                  s.num === currentStep
                    ? 'bg-[#0F4C81] text-white'
                    : s.num < currentStep
                    ? 'bg-[#84CC16]/20 text-[#4D7C0F] dark:text-[#84CC16]'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-400'
                }`}
              >
                {s.num}
              </div>
            ))}
          </div>
        </div>

        {/* Step Container Card */}
        <div className="bg-white dark:bg-slate-900 p-6 sm:p-10 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-sm">
          {/* STEP 1: CREATE MSMEBOOKS ACCOUNT */}
          {currentStep === 1 && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Step 1: Create MsmeBooks Account</h2>
              <p className="text-xs text-slate-500">Provide your principal merchant contact information.</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Full Name</label>
                  <input
                    type="text"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                    className="w-full mt-1 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Official Email</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full mt-1 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Merchant Support Phone</label>
                  <input
                    type="text"
                    value={formData.phone}
                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                    className="w-full mt-1 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: CREATE COMPANY */}
          {currentStep === 2 && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Step 2: Business & Company Profile</h2>
              <p className="text-xs text-slate-500">This business name will appear on all printed receipts and payment links.</p>

              <div className="space-y-3 pt-2">
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Registered Business Name</label>
                  <input
                    type="text"
                    value={formData.companyName}
                    onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                    className="w-full mt-1 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Industry Category</label>
                  <select
                    value={formData.industry}
                    onChange={(e) => setFormData({ ...formData, industry: e.target.value })}
                    className="w-full mt-1 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium"
                  >
                    <option>Retail & Supermarket</option>
                    <option>Restaurant, Cafe & Lounge</option>
                    <option>Pharmacy & Healthcare</option>
                    <option>Wholesale & Distribution</option>
                    <option>Fashion & Boutique</option>
                    <option>Hotels & Hospitality</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: SELECT COUNTRY */}
          {currentStep === 3 && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Step 3: Select Country</h2>
              <p className="text-xs text-slate-500">Determines regional acquiring banks and local payment rails.</p>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                {['Nigeria 🇳🇬', 'Ghana 🇬🇭', 'Kenya 🇰🇪', 'South Africa 🇿🇦', 'Rwanda 🇷🇼', 'United States 🇺🇸', 'United Kingdom 🇬🇧', 'Global 🌐'].map((c) => (
                  <button
                    key={c}
                    onClick={() => setFormData({ ...formData, country: c.split(' ')[0] })}
                    className={`p-3 rounded-xl border text-xs font-bold transition-all text-center ${
                      formData.country === c.split(' ')[0]
                        ? 'border-[#0F4C81] bg-blue-50 dark:bg-blue-950/40 text-[#0F4C81] dark:text-blue-300'
                        : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800/60'
                    }`}
                  >
                    {c}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* STEP 4: SELECT CURRENCY */}
          {currentStep === 4 && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Step 4: Select Primary Settlement Currency</h2>
              <p className="text-xs text-slate-500">Your accounting books and terminal default pricing currency.</p>

              <div className="space-y-2 pt-2">
                {[
                  'NGN (₦) - Nigerian Naira',
                  'GHS (GH₵) - Ghanaian Cedi',
                  'ZAR (R) - South African Rand',
                  'UGX (USh) - Ugandan Shilling',
                  'ZiG (ZiG) - Zimbabwean Gold',
                  'KES (KSh) - Kenyan Shilling',
                  'USD ($) - US Dollar',
                  'GBP (£) - British Pound',
                  'EUR (€) - Euro',
                  'RWF (FRw) - Rwandan Franc',
                  'TZS (TSh) - Tanzanian Shilling',
                  'CAD (CA$) - Canadian Dollar',
                ].map((cur) => (
                  <label
                    key={cur}
                    className={`flex items-center space-x-3 p-3 rounded-xl border cursor-pointer text-xs font-semibold ${
                      formData.currency === cur
                        ? 'border-[#84CC16] bg-[#84CC16]/10 text-slate-900 dark:text-white'
                        : 'border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <input
                      type="radio"
                      name="curr"
                      checked={formData.currency === cur}
                      onChange={() => {
                        setFormData({ ...formData, currency: cur });
                        const code = cur.slice(0, 3);
                        setCurrencyCode(code);
                      }}
                      className="accent-[#0F4C81]"
                    />
                    <span>{cur}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* STEP 5: CONNECT PAYMENT GATEWAYS */}
          {currentStep === 5 && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Step 5: Connect Payment Gateways</h2>
              <p className="text-xs text-slate-500">
                Connect one or more payment providers to enable Smart Routing and eliminate processor downtime.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
                {[
                  { name: 'Paystack', desc: 'Cards, Transfers, NQR' },
                  { name: 'Flutterwave', desc: 'Cards, Virtual Accounts, MoMo' },
                  { name: 'M-Pesa', desc: 'Safaricom Direct Mobile Money' },
                  { name: 'TransactPay', desc: 'High-volume wholesale bank transfers' },
                  { name: 'Stripe', desc: 'International cards & wallets' },
                  { name: 'Payfast', desc: 'EFT & South African payments' },
                ].map((gw) => {
                  const isChecked = formData.selectedGateways.includes(gw.name);
                  return (
                    <div
                      key={gw.name}
                      onClick={() => {
                        const updated = isChecked
                          ? formData.selectedGateways.filter((g) => g !== gw.name)
                          : [...formData.selectedGateways, gw.name];
                        setFormData({ ...formData, selectedGateways: updated });
                      }}
                      className={`p-3.5 rounded-xl border cursor-pointer flex justify-between items-center transition-all ${
                        isChecked
                          ? 'border-[#0F4C81] bg-blue-50/70 dark:bg-blue-950/40'
                          : 'border-slate-200 dark:border-slate-800'
                      }`}
                    >
                      <div>
                        <p className="text-xs font-bold text-slate-900 dark:text-white">{gw.name}</p>
                        <p className="text-[10px] text-slate-500">{gw.desc}</p>
                      </div>
                      <div
                        className={`w-5 h-5 rounded-md flex items-center justify-center ${
                          isChecked ? 'bg-[#0F4C81] text-white' : 'border border-slate-300'
                        }`}
                      >
                        {isChecked && <Check className="w-3.5 h-3.5" />}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 6: COMPLETE KYC VERIFICATION */}
          {currentStep === 6 && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Step 6: Complete KYC Verification</h2>
              <p className="text-xs text-slate-500">Required by central banks and acquiring switches to activate settlement accounts.</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">CAC / Registration Number</label>
                  <input
                    type="text"
                    value={formData.businessRegNumber}
                    onChange={(e) => setFormData({ ...formData, businessRegNumber: e.target.value })}
                    className="w-full mt-1 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Director BVN / Tax ID (TIN)</label>
                  <input
                    type="text"
                    value={formData.bvnOrTin}
                    onChange={(e) => setFormData({ ...formData, bvnOrTin: e.target.value })}
                    className="w-full mt-1 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium"
                  />
                </div>
              </div>

              <div className="p-3 bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 rounded-xl text-xs text-emerald-800 dark:text-emerald-300 flex items-center space-x-2">
                <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0" />
                <span>Instant Tier-2 KYC approved for automated settlement</span>
              </div>
            </div>
          )}

          {/* STEP 7: REGISTER TERMINAL */}
          {currentStep === 7 && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Step 7: Register Terminal Hardware</h2>
              <p className="text-xs text-slate-500">Pair your physical terminal serial number to your cloud account.</p>

              <div className="space-y-3 pt-2">
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Hardware Model</label>
                  <input
                    type="text"
                    value={formData.terminalModel}
                    disabled
                    className="w-full mt-1 p-2.5 rounded-xl bg-slate-100 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Terminal Serial Number (Back of Device)</label>
                  <input
                    type="text"
                    value={formData.terminalSerial}
                    onChange={(e) => setFormData({ ...formData, terminalSerial: e.target.value })}
                    className="w-full mt-1 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 8: ASSIGN BRANCH */}
          {currentStep === 8 && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Step 8: Assign Store Location</h2>
              <p className="text-xs text-slate-500">Terminal sales will automatically post to this store&apos;s inventory ledger.</p>

              <div className="space-y-2 pt-2">
                {[
                  'Lagos - Victoria Island',
                  'Abuja - Wuse II',
                  'Port Harcourt - GRA',
                  'Kano - Bompai Commercial Area',
                  'Kaduna - Barnawa',
                ].map((b) => (
                  <label
                    key={b}
                    className={`flex items-center space-x-3 p-3 rounded-xl border cursor-pointer text-xs font-semibold ${
                      formData.assignedBranch === b
                        ? 'border-[#0F4C81] bg-blue-50 dark:bg-blue-950/40 text-[#0F4C81] dark:text-blue-300'
                        : 'border-slate-200 dark:border-slate-800'
                    }`}
                  >
                    <input
                      type="radio"
                      name="branch"
                      checked={formData.assignedBranch === b}
                      onChange={() => setFormData({ ...formData, assignedBranch: b })}
                      className="accent-[#0F4C81]"
                    />
                    <span>{b}</span>
                  </label>
                ))}
              </div>
            </div>
          )}

          {/* STEP 9: CREATE CASHIERS */}
          {currentStep === 9 && (
            <div className="space-y-4">
              <h2 className="text-xl font-bold text-slate-900 dark:text-white">Step 9: Create Terminal Cashier PIN</h2>
              <p className="text-xs text-slate-500">Staff will enter this PIN to log in and sign every transaction receipt.</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">Cashier Full Name</label>
                  <input
                    type="text"
                    value={formData.cashierName}
                    onChange={(e) => setFormData({ ...formData, cashierName: e.target.value })}
                    className="w-full mt-1 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-medium"
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-slate-700 dark:text-slate-300">4-Digit Security PIN</label>
                  <input
                    type="password"
                    maxLength={4}
                    value={formData.cashierPin}
                    onChange={(e) => setFormData({ ...formData, cashierPin: e.target.value })}
                    className="w-full mt-1 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs font-mono font-bold tracking-widest"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 10: START ACCEPTING PAYMENTS */}
          {currentStep === 10 && (
            <div className="space-y-6 text-center py-4">
              <div className="w-16 h-16 rounded-full bg-[#84CC16]/20 text-[#4D7C0F] dark:text-[#84CC16] flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-10 h-10" />
              </div>

              <div className="space-y-1">
                <h2 className="text-2xl font-black text-slate-900 dark:text-white">
                  Congratulations! Setup Complete.
                </h2>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  Your terminal <strong className="text-[#0F4C81] dark:text-blue-400">{formData.terminalSerial}</strong> is provisioned, connected to {formData.selectedGateways.join(' & ')}, and synchronized with MsmeBooks POS and accounting.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-left max-w-md mx-auto space-y-2">
                <div className="flex justify-between">
                  <span className="text-slate-500">Merchant:</span>
                  <span className="font-bold text-slate-900 dark:text-white">{formData.companyName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Branch:</span>
                  <span className="font-bold text-slate-900 dark:text-white">{formData.assignedBranch}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Cashier:</span>
                  <span className="font-bold text-slate-900 dark:text-white">{formData.cashierName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Smart Routing:</span>
                  <span className="font-bold text-emerald-600">Active</span>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row justify-center gap-3 pt-2">
                <button
                  onClick={() => onNavigate('terminal')}
                  className="px-6 py-3.5 rounded-xl bg-[#84CC16] hover:bg-[#74b810] text-[#0F172A] font-extrabold text-xs shadow-md transition-all flex items-center justify-center space-x-2"
                >
                  <Smartphone className="w-4 h-4" />
                  <span>Launch Terminal Simulator Now</span>
                </button>
                <button
                  onClick={() => onNavigate('dashboard')}
                  className="px-6 py-3.5 rounded-xl bg-[#0F4C81] hover:bg-[#0B3B60] text-white font-bold text-xs shadow-sm transition-all"
                >
                  Open Merchant Dashboard
                </button>
              </div>
            </div>
          )}

          {/* Navigation Controls */}
          {currentStep < 10 && (
            <div className="flex items-center justify-between pt-8 border-t border-slate-100 dark:border-slate-800">
              <button
                onClick={handlePrev}
                disabled={currentStep === 1}
                className="px-4 py-2 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:text-slate-900 disabled:opacity-30 flex items-center space-x-1"
              >
                <ArrowLeft className="w-3.5 h-3.5" />
                <span>Back</span>
              </button>

              <button
                onClick={handleNext}
                className="px-6 py-2.5 rounded-xl bg-[#0F4C81] hover:bg-[#0B3B60] text-white font-bold text-xs shadow-sm transition-all flex items-center space-x-1.5"
              >
                <span>Continue to Step {currentStep + 1}</span>
                <ChevronRight className="w-4 h-4 text-[#84CC16]" />
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
