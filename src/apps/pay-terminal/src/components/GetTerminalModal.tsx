import React, { useState } from 'react';
import {
  X,
  CreditCard,
  CheckCircle2,
  Truck,
  ShieldCheck,
  ArrowRight,
  Plus,
  Trash2,
  Phone,
  MessageSquareText,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { HARDWARE_VARIANTS } from '../data/mockData';
import { BRANCHES } from '../types';
import { useCurrency } from '../context/CurrencyContext';

const parseNgn = (priceStr: string): number | null => {
  if (!/\d/.test(String(priceStr || ''))) return null;
  const num = parseInt(String(priceStr || '').replace(/[^0-9]/g, ''), 10);
  return Number.isNaN(num) ? null : num;
};

interface GetTerminalModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const GetTerminalModal: React.FC<GetTerminalModalProps> = ({
  isOpen,
  onClose,
}) => {
  const { formatAmount } = useCurrency();
  const [selectedVariant, setSelectedVariant] = useState(1); // Standard Pay
  const [branch, setBranch] = useState(BRANCHES[0]);
  const [companyName, setCompanyName] = useState('');
  const [contactName, setContactName] = useState('');
  const [phoneNumbers, setPhoneNumbers] = useState<string[]>(['']);
  const [requirements, setRequirements] = useState('');
  const [orderSubmitted, setOrderSubmitted] = useState(false);

  if (!isOpen) return null;

  const handlePhoneChange = (idx: number, value: string) => {
    setPhoneNumbers((prev) => prev.map((p, i) => (i === idx ? value : p)));
  };

  const handleAddPhone = () => {
    if (phoneNumbers.length < 4) {
      setPhoneNumbers((prev) => [...prev, '']);
    }
  };

  const handleRemovePhone = (idx: number) => {
    setPhoneNumbers((prev) => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setOrderSubmitted(true);
    try {
      confetti({
        particleCount: 70,
        spread: 60,
        origin: { y: 0.6 },
      });
    } catch {
      // Ignore confetti errors in headless browsers
    }
  };

  const handleResetAndClose = () => {
    setOrderSubmitted(false);
    setCompanyName('');
    setContactName('');
    setPhoneNumbers(['']);
    setRequirements('');
    onClose();
  };

  const formatVariantPrice = (priceStr: string): string => {
    const ngn = parseNgn(priceStr);
    return ngn === null ? priceStr : formatAmount(ngn);
  };

  const validPhones = phoneNumbers.map((p) => p.trim()).filter(Boolean);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-xs transition-opacity animate-in fade-in">
      <div className="bg-white dark:bg-slate-900 w-full max-w-xl rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl overflow-hidden relative flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="bg-gradient-to-r from-[#0F4C81] to-[#0A2540] p-6 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center text-white">
              <CreditCard className="w-5 h-5 text-[#84CC16]" />
            </div>
            <div>
              <h3 className="font-extrabold text-lg">Order MsmeBooks PayTerminal</h3>
              <p className="text-xs text-slate-300">Fast dispatch across African &amp; Global business hubs</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close order modal"
            className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-6 overflow-y-auto">
          {orderSubmitted ? (
            <div className="text-center py-6 space-y-4">
              <div className="w-14 h-14 rounded-full bg-emerald-100 dark:bg-emerald-950 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h4 className="text-xl font-extrabold text-slate-900 dark:text-white">
                Terminal Order Confirmed!
              </h4>
              <p className="text-xs text-slate-600 dark:text-slate-400 max-w-md mx-auto leading-relaxed">
                Thank you, <strong>{contactName || 'Merchant'}</strong>. Our operations team in{' '}
                <strong>{branch}</strong> will contact you at{' '}
                <strong>{validPhones.length > 0 ? validPhones.join(', ') : '+2349158482622'}</strong>{' '}
                to finalize SIM provisioning and same-day delivery for your{' '}
                <strong>{HARDWARE_VARIANTS[selectedVariant].name}</strong>.
              </p>
              {requirements.trim() && (
                <div className="max-w-md mx-auto text-left bg-slate-50 dark:bg-slate-800/80 border border-slate-200 dark:border-slate-700 rounded-xl p-3 text-xs text-slate-600 dark:text-slate-300">
                  <div className="text-[10px] font-bold uppercase text-slate-400 mb-1">
                    Your Notes / Requirements:
                  </div>
                  <p className="whitespace-pre-line">{requirements.trim()}</p>
                </div>
              )}
              <div className="pt-4">
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="px-6 py-2.5 rounded-xl bg-[#0F4C81] hover:bg-[#0a3861] text-white font-bold text-xs cursor-pointer transition-colors"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              {/* Variant Selector */}
              <div>
                <label className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">
                  Select Hardware Model
                </label>
                <div className="grid grid-cols-2 gap-2 mt-1.5">
                  {HARDWARE_VARIANTS.map((v, idx) => (
                    <button
                      key={v.id}
                      type="button"
                      onClick={() => setSelectedVariant(idx)}
                      className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                        selectedVariant === idx
                          ? 'border-[#0F4C81] bg-blue-50/70 dark:bg-blue-950/40 ring-1 ring-[#0F4C81]/30'
                          : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 hover:border-slate-300'
                      }`}
                    >
                      <p className="font-bold text-slate-900 dark:text-white text-xs">{v.name}</p>
                      <p className="text-[#0F4C81] dark:text-blue-400 font-extrabold mt-0.5">
                        {formatVariantPrice(v.price)}
                      </p>
                    </button>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">
                    Company Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Apex Supermarket"
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    className="w-full mt-1 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
                  />
                </div>
                <div>
                  <label className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">
                    Contact Person *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Amina Bello"
                    value={contactName}
                    onChange={(e) => setContactName(e.target.value)}
                    className="w-full mt-1 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
                  />
                </div>
              </div>

              {/* Delivery Branch */}
              <div>
                <label className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400">
                  Delivery City / Branch *
                </label>
                <select
                  value={branch}
                  onChange={(e) => setBranch(e.target.value)}
                  className="w-full mt-1 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white font-medium focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
                >
                  {BRANCHES.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
              </div>

              {/* Phone Numbers (Supports Multiple Phone Numbers) */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                    <Phone className="w-3 h-3 text-[#0F4C81] dark:text-[#84CC16]" />
                    <span>Phone Numbers (Primary &amp; Alternate / WhatsApp) *</span>
                  </label>
                  {phoneNumbers.length < 4 && (
                    <button
                      type="button"
                      onClick={handleAddPhone}
                      className="inline-flex items-center gap-1 text-[11px] font-bold text-[#0F4C81] dark:text-[#84CC16] hover:underline cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add Phone Number</span>
                    </button>
                  )}
                </div>

                <div className="space-y-2">
                  {phoneNumbers.map((num, idx) => (
                    <div key={idx} className="flex items-center gap-2">
                      <input
                        type="tel"
                        required={idx === 0}
                        placeholder={
                          idx === 0
                            ? 'Primary phone number (e.g. +234 803 000 0000)'
                            : `Additional phone / WhatsApp #${idx + 1} (optional)`
                        }
                        value={num}
                        onChange={(e) => handlePhoneChange(idx, e.target.value)}
                        className="flex-1 p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-[#0F4C81]"
                      />
                      {idx > 0 && (
                        <button
                          type="button"
                          onClick={() => handleRemovePhone(idx)}
                          aria-label={`Remove phone number ${idx + 1}`}
                          className="p-2.5 rounded-xl bg-rose-50 dark:bg-rose-950/50 text-rose-600 dark:text-rose-400 hover:bg-rose-100 dark:hover:bg-rose-900/60 border border-rose-200 dark:border-rose-900 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Description / Requirements Field */}
              <div>
                <label className="text-[10px] uppercase font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1 mb-1">
                  <MessageSquareText className="w-3 h-3 text-[#0F4C81] dark:text-[#84CC16]" />
                  <span>Explain / Describe What You Want (Quantity, Setup &amp; Requirements)</span>
                </label>
                <textarea
                  rows={3}
                  value={requirements}
                  onChange={(e) => setRequirements(e.target.value)}
                  placeholder="Describe or explain what you want — e.g. number of terminals, business type, branches, preferred payment gateways (Paystack/Flutterwave/M-Pesa), POS/accounting sync, or special delivery notes..."
                  className="w-full p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0F4C81] resize-y"
                />
              </div>

              <div className="p-3 bg-slate-50 dark:bg-slate-800 rounded-xl flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                <span className="flex items-center">
                  <Truck className="w-3.5 h-3.5 mr-1 text-[#84CC16]" />
                  Free 24-hr express delivery
                </span>
                <span className="flex items-center">
                  <ShieldCheck className="w-3.5 h-3.5 mr-1 text-emerald-600" />
                  1-Year Device Warranty
                </span>
              </div>

              <button
                type="submit"
                className="w-full py-3 rounded-xl bg-[#84CC16] hover:bg-[#74b810] text-[#0F172A] font-extrabold text-xs shadow-md transition-all flex items-center justify-center space-x-2 cursor-pointer"
              >
                <span>Complete Order ({formatVariantPrice(HARDWARE_VARIANTS[selectedVariant].price)})</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <div className="text-center text-[10px] text-slate-400">
                Or call sales directly:{' '}
                <a href="tel:+2349158482622" className="text-[#0F4C81] dark:text-blue-400 font-bold">
                  +2349158482622
                </a>{' '}
                •{' '}
                <a href="https://www.msmebooks.org" target="_blank" rel="noreferrer" className="underline">
                  www.msmebooks.org
                </a>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
