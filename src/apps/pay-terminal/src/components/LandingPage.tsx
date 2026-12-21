import React, { useState } from 'react';
import { MsmeIcon } from '@brand';
import {
  CreditCard,
  Wifi,
  BatteryCharging,
  Printer,
  ShieldCheck,
  CheckCircle2,
  ArrowRight,
  Sparkles,
  Smartphone,
  Layers,
  BarChart3,
  RefreshCw,
  Globe,
  Sliders,
  Store,
  ChevronRight,
  PhoneCall,
  Zap,
  Lock,
  Receipt,
  Cpu,
  ShoppingBag,
  ExternalLink,
} from 'lucide-react';
import {
  HARDWARE_VARIANTS,
  ACCESSORIES,
  INDUSTRY_USE_CASES,
  INITIAL_GATEWAYS,
} from '../data/mockData';
import { AppView } from './Header';
import { useCurrency } from '../context/CurrencyContext';
import { openBookDemoModal } from '../../../../shell/demoModalBus';
import { AfricanBusinessScenarios, BusinessScenario } from './AfricanBusinessScenarios';

interface LandingPageProps {
  onNavigate: (view: AppView) => void;
  onOpenOrderModal: () => void;
  onSimulateScenario?: (scenario: BusinessScenario) => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onNavigate,
  onOpenOrderModal,
  onSimulateScenario,
}) => {
  const { formatAmount } = useCurrency();
  const parseNgn = (str: string) => {
    const num = parseInt(str.replace(/[^0-9]/g, ''), 10);
    return isNaN(num) ? 0 : num;
  };

  const [selectedHardware, setSelectedHardware] = useState(1); // Standard Pay
  const [activeRegionTab, setActiveRegionTab] = useState<'africa' | 'global'>('africa');
  const [selectedIndustry, setSelectedIndustry] = useState('retail');

  const africanCountries = [
    { name: 'Nigeria', flag: '🇳🇬', gateways: ['Paystack', 'Flutterwave', 'TransactPay'], currency: 'NGN (₦)' },
    { name: 'Ghana', flag: '🇬🇭', gateways: ['Paystack', 'Flutterwave', 'MTN MoMo'], currency: 'GHS (₵)' },
    { name: 'Kenya', flag: '🇰🇪', gateways: ['M-Pesa', 'Flutterwave', 'Paystack'], currency: 'KES (KSh)' },
    { name: 'South Africa', flag: '🇿🇦', gateways: ['Payfast', 'Paystack', 'Ozow'], currency: 'ZAR (R)' },
    { name: 'Rwanda', flag: '🇷🇼', gateways: ['Flutterwave', 'Airtel Money'], currency: 'RWF' },
    { name: 'Cameroon', flag: '🇨🇲', gateways: ['Orange Money', 'MTN MoMo'], currency: 'XAF' },
    { name: 'Senegal', flag: '🇸🇳', gateways: ['Waarfipay', 'Wave', 'Orange'], currency: 'XOF' },
    { name: "Côte d'Ivoire", flag: '🇨🇮', gateways: ['Ligdicash', 'Wave', 'Moov'], currency: 'XOF' },
    { name: 'Tanzania', flag: '🇹🇿', gateways: ['M-Pesa', 'Tigo Pesa'], currency: 'TZS' },
    { name: 'Uganda', flag: '🇺🇬', gateways: ['Flutterwave', 'MTN Mobile Money'], currency: 'UGX (USh)' },
    { name: 'Zimbabwe', flag: '🇿🇼', gateways: ['EcoCash', 'ZimSwitch', 'Stripe'], currency: 'ZiG / USD' },
  ];

  const globalCountries = [
    { name: 'United States', flag: '🇺🇸', gateways: ['Stripe', 'PayPal', 'Apple Pay'], currency: 'USD ($)' },
    { name: 'United Kingdom', flag: '🇬🇧', gateways: ['Stripe', 'Faster Payments', 'PayPal'], currency: 'GBP (£)' },
    { name: 'European Union', flag: '🇪🇺', gateways: ['Stripe', 'SEPA Instant', 'iDEAL'], currency: 'EUR (€)' },
    { name: 'India', flag: '🇮🇳', gateways: ['Razorpay', 'UPI QR', 'Rupay'], currency: 'INR (₹)' },
    { name: 'Bangladesh', flag: '🇧🇩', gateways: ['bKash', 'SSLCommerz', 'Nagad'], currency: 'BDT (৳)' },
    { name: 'Saudi Arabia & UAE', flag: '🇸🇦', gateways: ['Moyasar', 'MyFatoorah', 'Mada'], currency: 'SAR / AED' },
    { name: 'Philippines', flag: '🇵🇭', gateways: ['GCash', 'Maya', 'QRPh'], currency: 'PHP (₱)' },
    { name: 'Worldwide (135+)', flag: '🌐', gateways: ['Stripe Global', 'Dodo Payments'], currency: 'Multi-Currency' },
  ];

  return (
    <div className="bg-white dark:bg-slate-950 text-slate-900 dark:text-slate-100 transition-colors">
      {/* 1. HERO SECTION */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28 border-b border-slate-200 dark:border-slate-800 bg-gradient-to-b from-blue-50/60 via-white to-white dark:from-slate-900/50 dark:via-slate-950 dark:to-slate-950">
        {/* Subtle decorative background pattern */}
        <div className="absolute inset-0 pointer-events-none opacity-20 dark:opacity-10">
          <div className="absolute -top-24 -right-24 w-96 h-96 bg-[#0F4C81] rounded-full blur-3xl"></div>
          <div className="absolute top-1/2 -left-24 w-96 h-96 bg-[#84CC16] rounded-full blur-3xl"></div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Content */}
            <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
              <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-[#0F4C81]/10 dark:bg-blue-900/30 border border-[#0F4C81]/20 text-[#0F4C81] dark:text-blue-300 text-xs font-semibold">
                <Sparkles className="w-3.5 h-3.5 text-[#84CC16]" />
                <span>Next-Gen African & Global Terminal Ecosystem</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-[#0F172A] dark:text-white leading-[1.15]">
                One Smart Terminal.{' '}
                <span className="text-[#0F4C81] dark:text-blue-400">
                  Every Way Your Customers
                </span>{' '}
                <span className="underline decoration-[#84CC16] decoration-4 underline-offset-8">
                  Want to Pay.
                </span>
              </h1>

              <p className="text-lg sm:text-xl text-slate-600 dark:text-slate-300 max-w-2xl mx-auto lg:mx-0 leading-relaxed font-normal">
                Accept card, tap-to-pay, QR, mobile money and bank transfers through multiple payment gateways. 
                Every payment automatically synchronizes with MsmeBooks POS, stock inventory, and accounting ledger.
              </p>

              {/* CTAs */}
              <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-3 pt-2">
                <button
                  id="hero-primary-cta"
                  onClick={onOpenOrderModal}
                  className="w-full sm:w-auto px-7 py-3.5 rounded-xl bg-[#84CC16] hover:bg-[#74b810] text-[#0F172A] font-bold text-sm shadow-md hover:shadow-lg transition-all transform hover:-translate-y-0.5 flex items-center justify-center space-x-2"
                >
                  <span>Get MsmeBooks PayTerminal</span>
                  <ArrowRight className="w-4 h-4" />
                </button>

                <button
                  id="hero-secondary-demo-cta"
                  onClick={() => onNavigate('terminal')}
                  className="w-full sm:w-auto px-6 py-3.5 rounded-xl bg-[#0F4C81] hover:bg-[#0B3B60] text-white font-semibold text-sm shadow-sm transition-all flex items-center justify-center space-x-2"
                >
                  <Smartphone className="w-4 h-4 text-[#84CC16]" />
                  <span>Launch Live Terminal Demo</span>
                </button>

                <button
                  id="hero-tertiary-gateways-cta"
                  onClick={() => onNavigate('dashboard')}
                  className="w-full sm:w-auto px-5 py-3.5 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-medium text-sm transition-colors flex items-center justify-center space-x-2"
                >
                  <Sliders className="w-4 h-4 text-[#0F4C81] dark:text-blue-400" />
                  <span>Explore 18+ Integrations</span>
                </button>
              </div>

              {/* Trust Indicators */}
              <div className="pt-6 border-t border-slate-200/80 dark:border-slate-800/80 grid grid-cols-3 gap-4 text-left">
                <div>
                  <p className="text-xl sm:text-2xl font-black text-[#0F4C81] dark:text-blue-400">18+</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Payment Gateways</p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-black text-[#84CC16]">0.8s</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Contactless Tap Speed</p>
                </div>
                <div>
                  <p className="text-xl sm:text-2xl font-black text-[#0F172A] dark:text-slate-200">100%</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 font-medium">Auto-Accounting Sync</p>
                </div>
              </div>
            </div>

            {/* Right Hero Visual: Realistic MsmeBooks Smart Terminal Device Render */}
            <div className="lg:col-span-5 flex justify-center">
              <div className="relative w-full max-w-sm sm:max-w-md">
                {/* Glow ring */}
                <div className="absolute -inset-1.5 bg-gradient-to-r from-[#0F4C81] to-[#84CC16] rounded-3xl blur-xl opacity-30 animate-pulse"></div>

                {/* Device Chassis (Professional White + Blue + Lemon Accents) */}
                <div className="relative bg-slate-900 border-4 border-slate-800 rounded-[38px] p-3 shadow-2xl">
                  {/* Top hardware bar with NFC antenna indicator & receipt slot */}
                  <div className="bg-slate-950 rounded-t-2xl p-2.5 flex items-center justify-between border-b border-slate-800">
                    <div className="flex items-center space-x-2">
                      <div className="w-2 h-2 rounded-full bg-[#84CC16] animate-ping"></div>
                      <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                        NFC TAP ZONE
                      </span>
                    </div>
                    <div className="w-16 h-1 bg-slate-700 rounded-full"></div>
                    <div className="flex items-center space-x-1.5 text-[10px] text-slate-400">
                      <Wifi className="w-3 h-3 text-[#84CC16]" />
                      <BatteryCharging className="w-3 h-3 text-emerald-400" />
                      <span>94%</span>
                    </div>
                  </div>

                  {/* Terminal Interactive Display Screen */}
                  <div className="bg-white rounded-2xl p-4 text-slate-900 shadow-inner overflow-hidden relative">
                    {/* Live Smart Banner */}
                    <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                      <div className="flex items-center space-x-2">
                        <MsmeIcon className="w-6 h-6 rounded-md" />
                        <div>
                          <p className="text-[11px] font-bold text-[#0F4C81]">MsmeBooks Pay POS</p>
                          <p className="text-[9px] text-slate-400">Victoria Island, Lagos</p>
                        </div>
                      </div>
                      <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center space-x-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                        <span>Smart Routing</span>
                      </span>
                    </div>

                    {/* Today's Sales Telemetry */}
                    <div className="my-3 p-3 bg-slate-50 rounded-xl border border-slate-100">
                      <p className="text-[10px] uppercase tracking-wider font-semibold text-slate-500">
                        Today&apos;s Gross Sales
                      </p>
                      <div className="flex items-baseline justify-between mt-0.5">
                        <p className="text-2xl font-black text-[#0F4C81]">{formatAmount(485750)}</p>
                        <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-1.5 py-0.5 rounded">
                          128 Payments
                        </span>
                      </div>
                      <div className="grid grid-cols-3 gap-1 mt-2 pt-2 border-t border-slate-200/60 text-center">
                        <div>
                          <p className="text-[9px] text-slate-400">Successful</p>
                          <p className="text-xs font-bold text-emerald-600">124</p>
                        </div>
                        <div>
                          <p className="text-[9px] text-slate-400">Pending</p>
                          <p className="text-xs font-bold text-amber-600">3</p>
                        </div>
                        <div>
                          <p className="text-[9px] text-slate-400">Refunds</p>
                          <p className="text-xs font-bold text-slate-600">1</p>
                        </div>
                      </div>
                    </div>

                    {/* Simulated Active Payment Flow */}
                    <div className="border border-[#84CC16]/40 bg-[#84CC16]/10 rounded-xl p-3 text-center relative overflow-hidden">
                      <div className="flex items-center justify-between text-xs mb-1 font-semibold text-slate-700">
                        <span>Sale in Progress</span>
                        <span className="text-[#0F4C81] font-bold">Paystack Card / Tap</span>
                      </div>
                      <p className="text-xl font-extrabold text-[#0F172A]">
                        {formatAmount(25000, { decimals: 2 })}
                      </p>
                      <p className="text-[10px] text-slate-600 mt-0.5 flex items-center justify-center space-x-1">
                        <Sparkles className="w-3 h-3 text-[#84CC16]" />
                        <span>Ready for Contactless Tap or Chip Insert</span>
                      </p>

                      {/* Animated wave bars */}
                      <div className="flex justify-center space-x-1.5 mt-2">
                        <div className="w-1.5 h-3 bg-[#84CC16] rounded-full animate-bounce"></div>
                        <div className="w-1.5 h-5 bg-[#0F4C81] rounded-full animate-bounce [animation-delay:0.1s]"></div>
                        <div className="w-1.5 h-7 bg-[#84CC16] rounded-full animate-bounce [animation-delay:0.2s]"></div>
                        <div className="w-1.5 h-5 bg-[#0F4C81] rounded-full animate-bounce [animation-delay:0.3s]"></div>
                        <div className="w-1.5 h-3 bg-[#84CC16] rounded-full animate-bounce [animation-delay:0.4s]"></div>
                      </div>
                    </div>

                    {/* Auto Sync Badges */}
                    <div className="mt-3 flex items-center justify-between text-[10px] text-slate-500 font-medium">
                      <span className="flex items-center text-emerald-700">
                        <CheckCircle2 className="w-3 h-3 mr-1 text-emerald-600" />
                        POS Linked
                      </span>
                      <span className="flex items-center text-emerald-700">
                        <CheckCircle2 className="w-3 h-3 mr-1 text-emerald-600" />
                        Stock Auto-Deduct
                      </span>
                      <span className="flex items-center text-emerald-700">
                        <CheckCircle2 className="w-3 h-3 mr-1 text-emerald-600" />
                        GL Ledger
                      </span>
                    </div>

                    {/* Interactive Button */}
                    <button
                      onClick={() => onNavigate('terminal')}
                      className="w-full mt-3 py-2 rounded-lg bg-[#0F4C81] hover:bg-[#0B3B60] text-white text-xs font-bold transition-colors flex items-center justify-center space-x-1.5 shadow-sm"
                    >
                      <span>Open Interactive Terminal Simulator</span>
                      <ChevronRight className="w-3.5 h-3.5 text-[#84CC16]" />
                    </button>
                  </div>

                  {/* Physical Hardware Card Slot & Speaker base */}
                  <div className="bg-slate-950 rounded-b-2xl p-3 flex items-center justify-between border-t border-slate-800">
                    <div className="flex space-x-1">
                      <div className="w-1 h-1 rounded-full bg-slate-600"></div>
                      <div className="w-1 h-1 rounded-full bg-slate-600"></div>
                      <div className="w-1 h-1 rounded-full bg-slate-600"></div>
                    </div>
                    <div className="h-1.5 w-28 bg-slate-700 rounded-full flex items-center justify-center">
                      <span className="text-[7px] text-slate-400 font-mono">EMV CHIP READER</span>
                    </div>
                    <div className="text-[9px] font-bold text-slate-400">MsmeBooks</div>
                  </div>
                </div>

                {/* Floating Micro-Badge */}
                <div className="absolute -bottom-4 -left-4 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl p-2.5 shadow-lg flex items-center space-x-2">
                  <div className="w-8 h-8 rounded-lg bg-[#84CC16]/20 flex items-center justify-center text-[#4D7C0F] dark:text-[#84CC16]">
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                  <div className="text-left">
                    <p className="text-[11px] font-bold text-slate-900 dark:text-white">African & Global</p>
                    <p className="text-[9px] text-slate-500">Paystack, Flutterwave, M-Pesa, Stripe</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. HERO VALUE PROPOSITION (Section 29: 4 Cards) */}
      <section className="py-16 bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0F4C81] dark:text-blue-400">
              Unified Merchant Architecture
            </span>
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white mt-1">
              One Terminal. Multiple Gateways. One Business Platform.
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-sm mt-2">
              Eliminate double-entry and mismatched settlement books. Manage every register, cashier, inventory item, and ledger row effortlessly.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {/* Card 1: Accept Payments */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs hover:shadow-md transition-all hover:border-[#0F4C81]/40">
              <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center text-[#0F4C81] dark:text-blue-400 mb-4">
                <CreditCard className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Accept Payments</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                Cards, contactless NFC, dynamic QR codes, bank transfers, mobile money, and supported digital wallets.
              </p>
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center text-xs font-semibold text-[#0F4C81] dark:text-blue-400">
                <span>0.8s authorization speed</span>
              </div>
            </div>

            {/* Card 2: Connect Gateways */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs hover:shadow-md transition-all hover:border-[#84CC16]/60">
              <div className="w-12 h-12 rounded-xl bg-[#84CC16]/20 flex items-center justify-center text-[#4D7C0F] dark:text-[#84CC16] mb-4">
                <Sliders className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Connect Gateways</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                Connect multiple payment providers from one platform. Smart routing directs each payment to the lowest-fee and highest-uptime rail.
              </p>
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center text-xs font-semibold text-[#65A30D] dark:text-[#84CC16]">
                <span>18+ African & Global rails</span>
              </div>
            </div>

            {/* Card 3: Automate Accounting */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs hover:shadow-md transition-all hover:border-[#0F4C81]/40">
              <div className="w-12 h-12 rounded-xl bg-blue-50 dark:bg-blue-900/30 flex items-center justify-center text-[#0F4C81] dark:text-blue-400 mb-4">
                <RefreshCw className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Automate Accounting</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                Every successful terminal transaction automatically flows into your general ledger, updating revenues, tax, gateway fees, and bank reconciliations.
              </p>
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center text-xs font-semibold text-[#0F4C81] dark:text-blue-400">
                <span>Zero manual journal entry</span>
              </div>
            </div>

            {/* Card 4: Manage Your Business */}
            <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-xs hover:shadow-md transition-all hover:border-[#84CC16]/60">
              <div className="w-12 h-12 rounded-xl bg-[#84CC16]/20 flex items-center justify-center text-[#4D7C0F] dark:text-[#84CC16] mb-4">
                <Store className="w-6 h-6" />
              </div>
              <h3 className="text-lg font-bold text-slate-900 dark:text-white">Manage Your Business</h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-2 leading-relaxed">
                POS, live inventory deduction, customer CRM, outstanding invoice balances, and remote terminal locks across all your branches.
              </p>
              <div className="mt-4 pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center text-xs font-semibold text-[#65A30D] dark:text-[#84CC16]">
                <span>Multi-branch fleet control</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. HARDWARE SHOWCASE SECTION (Section 32) */}
      <section className="py-20 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0F4C81] dark:text-blue-400">
              Hardware Lineup
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mt-1">
              Meet the MsmeBooks PayTerminal Family
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-sm sm:text-base mt-2">
              Engineered with enterprise-grade durability, long-lasting battery capacity, instant thermal printing, and dual-SIM backup for uninterrupted business anywhere.
            </p>

            {/* Hardware Model Tabs */}
            <div className="flex flex-wrap justify-center gap-2 mt-8">
              {HARDWARE_VARIANTS.map((variant, idx) => (
                <button
                  key={variant.id}
                  id={`tab-variant-${variant.id}`}
                  onClick={() => setSelectedHardware(idx)}
                  className={`px-4 py-2 rounded-xl text-xs sm:text-sm font-bold transition-all ${
                    selectedHardware === idx
                      ? 'bg-[#0F4C81] text-white shadow-sm'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  {variant.name}
                  {variant.popular && (
                    <span className="ml-2 text-[10px] bg-[#84CC16] text-[#0F172A] px-1.5 py-0.5 rounded font-extrabold">
                      Most Popular
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>

          {/* Detailed Hardware Showcase Card */}
          {(() => {
            const current = HARDWARE_VARIANTS[selectedHardware];
            return (
              <div className="bg-gradient-to-br from-slate-50 to-blue-50/40 dark:from-slate-900 dark:to-slate-900/60 rounded-3xl border border-slate-200 dark:border-slate-800 p-8 lg:p-12 shadow-md">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
                  {/* Left Specs & Features */}
                  <div className="lg:col-span-7 space-y-6">
                    <div className="inline-block px-3 py-1 rounded-full bg-[#84CC16]/20 text-[#3f630b] dark:text-[#84CC16] text-xs font-extrabold">
                      {current.subtitle}
                    </div>

                    <h3 className="text-3xl font-extrabold text-slate-900 dark:text-white">
                      {current.name}
                    </h3>

                    <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
                      {current.description}
                    </p>

                    {/* Spec Grid */}
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 pt-2">
                      <div className="bg-white dark:bg-slate-800 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                        <Smartphone className="w-4 h-4 text-[#0F4C81] dark:text-blue-400 mb-1" />
                        <p className="text-[10px] text-slate-500 uppercase font-semibold">Touch Display</p>
                        <p className="text-xs font-bold text-slate-900 dark:text-white">{current.display}</p>
                      </div>

                      <div className="bg-white dark:bg-slate-800 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                        <Wifi className="w-4 h-4 text-[#84CC16] mb-1" />
                        <p className="text-[10px] text-slate-500 uppercase font-semibold">Connectivity</p>
                        <p className="text-xs font-bold text-slate-900 dark:text-white">{current.connectivity}</p>
                      </div>

                      <div className="bg-white dark:bg-slate-800 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                        <BatteryCharging className="w-4 h-4 text-emerald-500 mb-1" />
                        <p className="text-[10px] text-slate-500 uppercase font-semibold">Battery</p>
                        <p className="text-xs font-bold text-slate-900 dark:text-white">{current.battery}</p>
                      </div>

                      <div className="bg-white dark:bg-slate-800 p-3 rounded-xl border border-slate-200 dark:border-slate-700">
                        <Printer className="w-4 h-4 text-[#0F4C81] dark:text-blue-400 mb-1" />
                        <p className="text-[10px] text-slate-500 uppercase font-semibold">Receipt Printer</p>
                        <p className="text-xs font-bold text-slate-900 dark:text-white">{current.printer}</p>
                      </div>

                      <div className="bg-white dark:bg-slate-800 p-3 rounded-xl border border-slate-200 dark:border-slate-700 col-span-2 sm:col-span-2">
                        <CreditCard className="w-4 h-4 text-[#84CC16] mb-1" />
                        <p className="text-[10px] text-slate-500 uppercase font-semibold">Payment Sensors</p>
                        <p className="text-xs font-bold text-slate-900 dark:text-white">{current.readers}</p>
                      </div>
                    </div>

                    {/* Highlights */}
                    <div className="space-y-2 pt-2">
                      {current.features.map((feat, fIdx) => (
                        <div key={fIdx} className="flex items-center space-x-2 text-xs text-slate-700 dark:text-slate-300">
                          <CheckCircle2 className="w-4 h-4 text-[#84CC16] shrink-0" />
                          <span className="font-medium">{feat}</span>
                        </div>
                      ))}
                    </div>

                    {/* Pricing & CTA */}
                    <div className="pt-4 flex flex-wrap items-center gap-4">
                      <div>
                        <span className="text-xs text-slate-500">Outright Purchase</span>
                        <p className="text-2xl font-black text-[#0F4C81] dark:text-blue-400">
                          {formatAmount(parseNgn(current.price))}
                        </p>
                      </div>
                      <div className="pl-4 border-l border-slate-300 dark:border-slate-700">
                        <span className="text-xs text-slate-500">Merchant Lease Option</span>
                        <p className="text-lg font-bold text-slate-700 dark:text-slate-300">
                          {formatAmount(parseNgn(current.rental))}/mo
                        </p>
                      </div>

                      <button
                        onClick={onOpenOrderModal}
                        className="ml-auto px-6 py-3 rounded-xl bg-[#84CC16] hover:bg-[#74b810] text-[#0F172A] font-bold text-xs shadow-sm transition-all"
                      >
                        Order {current.name}
                      </button>
                    </div>
                  </div>

                  {/* Right: Device Interactive Feature Callout Visual */}
                  <div className="lg:col-span-5 flex justify-center">
                    <div className="relative bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-xl max-w-sm w-full">
                      {/* Brand badge */}
                      <div className="flex items-center justify-between pb-4 border-b border-slate-100 dark:border-slate-800">
                        <span className="text-xs font-bold text-[#0F4C81] dark:text-blue-400">MsmeBooks PAY</span>
                        <span className="text-[10px] font-bold bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-600 dark:text-slate-400">
                          Enterprise Ready
                        </span>
                      </div>

                      {/* Mockup Device Render */}
                      <div className="my-6 bg-slate-950 rounded-2xl p-4 text-white relative shadow-inner">
                        {/* Interactive Feature Callout Badges around device */}
                        <div className="absolute -top-3 left-4 bg-[#0F4C81] text-white text-[9px] font-bold px-2 py-0.5 rounded shadow-sm flex items-center space-x-1">
                          <Printer className="w-2.5 h-2.5 text-[#84CC16]" />
                          <span>Auto Thermal Printer</span>
                        </div>

                        <div className="absolute -right-3 top-1/3 bg-[#84CC16] text-[#0F172A] text-[9px] font-bold px-2 py-0.5 rounded shadow-sm flex items-center space-x-1">
                          <Zap className="w-2.5 h-2.5" />
                          <span>Tap / NFC Zone</span>
                        </div>

                        <div className="absolute -left-3 bottom-12 bg-slate-800 text-slate-200 text-[9px] font-bold px-2 py-0.5 rounded shadow-sm flex items-center space-x-1 border border-slate-700">
                          <Lock className="w-2.5 h-2.5 text-emerald-400" />
                          <span>PCI PTS 6.x</span>
                        </div>

                        {/* Screen Content */}
                        <div className="bg-slate-900 rounded-xl p-3 border border-slate-800 text-center">
                          <p className="text-[10px] text-slate-400">Current Transaction</p>
                          <p className="text-2xl font-black text-white mt-0.5">{formatAmount(35000)}</p>
                          <div className="mt-2 bg-[#84CC16]/20 border border-[#84CC16]/40 rounded-lg p-2 text-[10px] text-[#A3E635]">
                            Customer Tapping Card...
                          </div>
                        </div>

                        {/* Card insert slot */}
                        <div className="mt-4 pt-2 border-t border-slate-800 flex items-center justify-between text-[8px] text-slate-500">
                          <span>Chip Reader</span>
                          <span className="text-[#84CC16] font-mono">MSB-PRO-01</span>
                          <span>Magnetic Stripe</span>
                        </div>
                      </div>

                      {/* Launch Interactive Simulator Link */}
                      <button
                        onClick={() => onNavigate('terminal')}
                        className="w-full py-2.5 rounded-xl border border-[#0F4C81] dark:border-blue-400 text-[#0F4C81] dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-slate-800 text-xs font-bold transition-colors flex items-center justify-center space-x-1"
                      >
                        <span>Test this Terminal in Simulator</span>
                        <ChevronRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      </section>

      {/* 4. "BUILT FOR AFRICA. READY FOR THE WORLD." (Section 30) */}
      <section className="py-20 bg-slate-50 dark:bg-slate-900/40 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0F4C81] dark:text-blue-400">
              Global Payment Orchestration
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mt-1">
              Built for Africa. Ready for the World.
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-sm mt-2">
              Whether you are collecting Naira, Cedis, Shillings, Rands, US Dollars, or Euros, MsmeBooks intelligently routes transactions across verified local and international payment rails.
            </p>

            {/* Region Switcher */}
            <div className="inline-flex p-1 bg-slate-200 dark:bg-slate-800 rounded-xl mt-6">
              <button
                id="tab-region-africa"
                onClick={() => setActiveRegionTab('africa')}
                className={`px-5 py-2 rounded-lg text-xs font-bold transition-all ${
                  activeRegionTab === 'africa'
                    ? 'bg-[#0F4C81] text-white shadow-xs'
                    : 'text-slate-700 dark:text-slate-300 hover:text-slate-900'
                }`}
              >
                African Markets (10+ Countries)
              </button>
              <button
                id="tab-region-global"
                onClick={() => setActiveRegionTab('global')}
                className={`px-5 py-2 rounded-lg text-xs font-bold transition-all ${
                  activeRegionTab === 'global'
                    ? 'bg-[#0F4C81] text-white shadow-xs'
                    : 'text-slate-700 dark:text-slate-300 hover:text-slate-900'
                }`}
              >
                Global & Diaspora (135+ Currencies)
              </button>
            </div>
          </div>

          {/* Country Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {(activeRegionTab === 'africa' ? africanCountries : globalCountries).map((country, cIdx) => (
              <div
                key={cIdx}
                className="bg-white dark:bg-slate-900 rounded-2xl p-4 border border-slate-200 dark:border-slate-800 hover:border-[#0F4C81] transition-all hover:shadow-sm"
              >
                <div className="flex items-center justify-between">
                  <span className="text-2xl">{country.flag}</span>
                  <span className="text-[10px] font-bold bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-400 px-2 py-0.5 rounded">
                    {country.currency}
                  </span>
                </div>
                <h4 className="font-bold text-sm text-slate-900 dark:text-white mt-2">{country.name}</h4>
                <div className="mt-2 space-y-1">
                  <p className="text-[10px] text-slate-400 font-semibold uppercase">Supported Rails</p>
                  <div className="flex flex-wrap gap-1">
                    {country.gateways.map((gw, gIdx) => (
                      <span
                        key={gIdx}
                        className="text-[10px] bg-blue-50 dark:bg-blue-950/60 text-[#0F4C81] dark:text-blue-300 font-medium px-1.5 py-0.5 rounded border border-blue-200/50 dark:border-blue-900/40"
                      >
                        {gw}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Compliance notice */}
          <div className="mt-8 p-4 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/50 text-center text-xs text-slate-600 dark:text-slate-400 max-w-3xl mx-auto">
            <span className="font-bold text-[#0F4C81] dark:text-blue-300">Regulatory Verification Note: </span>
            MsmeBooks software connects with certified licensed payment gateways and acquiring banks. Gateway availability, currency clearing schedules, and transaction fee caps depend on merchant KYC status and local central bank regulations.
          </div>
        </div>
      </section>

      {/* 5. PAYMENT GATEWAY ECOSYSTEM & SMART ROUTING SHOWCASE (Sections 3 & 4) */}
      <section className="py-20 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-5 space-y-5">
              <div className="inline-flex items-center space-x-2 px-3 py-1 rounded-full bg-[#84CC16]/20 text-[#3f630b] dark:text-[#84CC16] text-xs font-bold">
                <Sliders className="w-3.5 h-3.5" />
                <span>Zero Lock-In Payment Architecture</span>
              </div>

              <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white">
                Multi-Gateway Smart Routing Engine
              </h2>

              <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
                Why depend on a single payment switch? If Paystack experiences downtime, payments automatically failover to Flutterwave or TransactPay. International cards route to Stripe, while East African shoppers pay seamlessly via M-Pesa.
              </p>

              <div className="space-y-3 pt-2">
                <div className="flex items-start space-x-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                  <div className="w-7 h-7 rounded-lg bg-[#0F4C81] text-white flex items-center justify-center shrink-0 text-xs font-bold">
                    1
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">Primary & Secondary Gateway Rules</h4>
                    <p className="text-[11px] text-slate-500">Configure default rails by currency, card BIN, and transaction amount.</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                  <div className="w-7 h-7 rounded-lg bg-[#84CC16] text-[#0F172A] flex items-center justify-center shrink-0 text-xs font-bold">
                    2
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">Sub-Second Automatic Failover</h4>
                    <p className="text-[11px] text-slate-500">Recover 99.4% of otherwise declined or timed-out transactions instantly.</p>
                  </div>
                </div>

                <div className="flex items-start space-x-3 p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                  <div className="w-7 h-7 rounded-lg bg-[#0F4C81] text-white flex items-center justify-center shrink-0 text-xs font-bold">
                    3
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900 dark:text-white">Lowest-Fee Optimization</h4>
                    <p className="text-[11px] text-slate-500">Route large bank transfers to flat-rate providers to save up to 40% on merchant processing fees.</p>
                  </div>
                </div>
              </div>

              <div className="pt-2">
                <button
                  onClick={() => onNavigate('dashboard')}
                  className="px-5 py-2.5 rounded-xl bg-[#0F4C81] text-white hover:bg-[#0B3B60] text-xs font-bold flex items-center space-x-2 shadow-sm"
                >
                  <span>View All Gateway Settings</span>
                  <ArrowRight className="w-4 h-4 text-[#84CC16]" />
                </button>
              </div>
            </div>

            {/* Right: Supported Payment Integrations Marquee / Grid */}
            <div className="lg:col-span-7">
              <div className="bg-slate-50 dark:bg-slate-900 rounded-3xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-lg font-bold text-slate-900 dark:text-white">
                      Supported Payment Integrations
                    </h3>
                    <p className="text-xs text-slate-500">
                      Configurable adapter connectors with sandbox & live webhook telemetry
                    </p>
                  </div>
                  <span className="text-xs font-bold text-[#0F4C81] dark:text-blue-400 bg-white dark:bg-slate-800 px-3 py-1 rounded-full border border-slate-200 dark:border-slate-700">
                    18+ Connectors
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {INITIAL_GATEWAYS.slice(0, 12).map((gw) => (
                    <div
                      key={gw.id}
                      className="bg-white dark:bg-slate-950 p-3 rounded-xl border border-slate-200 dark:border-slate-800 flex flex-col justify-between hover:border-[#84CC16] transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-xs text-slate-900 dark:text-white">{gw.name}</span>
                        <span
                          className={`w-2 h-2 rounded-full ${
                            gw.connected ? 'bg-[#84CC16]' : 'bg-slate-300 dark:bg-slate-700'
                          }`}
                        ></span>
                      </div>
                      <p className="text-[10px] text-slate-500 mt-1 truncate">{gw.country}</p>
                      <div className="mt-2 pt-2 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-[9px]">
                        <span className="text-slate-400 uppercase font-mono">{gw.region}</span>
                        <span className="text-emerald-600 font-bold">{gw.successRate}% Uptime</span>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-4 text-center">
                  <p className="text-xs text-slate-500">
                    Additional connectors: Dodo Payments, bKash, SSLCommerz, Moyasar, MyFatoorah, Ligdicash, Waarfipay & custom ISO 8583 bank switches.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 6. REAL LIVE SCENARIOS: AFRICAN BUSINESSES IN ACTION */}
      <AfricanBusinessScenarios
        onSimulateScenario={onSimulateScenario}
        onOpenOrderModal={onOpenOrderModal}
      />

      {/* 7. TERMINAL ACCESSORIES (Section 33) */}
      <section className="py-20 bg-white dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0F4C81] dark:text-blue-400">
              Ecosystem Hardware
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mt-1">
              MsmeBooks Terminal Accessories
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-sm mt-2">
              Equip your cashiers with durable charging docks, countertop swivel mounts, thermal supplies, and barcode scanners matching the MsmeBooks aesthetic.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {ACCESSORIES.map((acc, aIdx) => (
              <div
                key={aIdx}
                className="bg-slate-50 dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 flex items-start space-x-4 hover:border-[#84CC16] transition-colors"
              >
                <div className="w-12 h-12 rounded-xl bg-white dark:bg-slate-800 flex items-center justify-center text-[#0F4C81] dark:text-blue-400 shrink-0 shadow-xs border border-slate-200/60 dark:border-slate-700">
                  <ShoppingBag className="w-5 h-5 text-[#84CC16]" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-bold text-slate-900 dark:text-white">{acc.name}</h4>
                  </div>
                  <p className="text-xs font-black text-[#0F4C81] dark:text-blue-400 mt-0.5">{acc.price}</p>
                  <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                    {acc.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 8. TRANSPARENT PRICING (Section 34) */}
      <section className="py-20 bg-slate-50 dark:bg-slate-900/40 border-b border-slate-200 dark:border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-14">
            <span className="text-xs font-bold uppercase tracking-wider text-[#0F4C81] dark:text-blue-400">
              Clear & Predictable
            </span>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white mt-1">
              Transparent Merchant Pricing
            </h2>
            <p className="text-slate-600 dark:text-slate-400 text-sm mt-2">
              No hidden gateway surcharges. Keep 100% control of your hardware and provider agreements.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {/* Plan 1: Terminal Hardware */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Hardware Purchase</span>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-1">PayTerminal Device</h3>
                <div className="my-4">
                  <span className="text-3xl font-black text-[#0F4C81] dark:text-blue-400">From {formatAmount(45000)}</span>
                  <span className="text-xs text-slate-500 block">or lease from {formatAmount(4500)}/month</span>
                </div>
                <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
                  <li className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-[#84CC16]" />
                    <span>Yours to keep (1-Year Warranty)</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-[#84CC16]" />
                    <span>NFC, Chip & QR Camera pre-loaded</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-[#84CC16]" />
                    <span>Free delivery to all major African cities</span>
                  </li>
                </ul>
              </div>
              <button
                onClick={onOpenOrderModal}
                className="mt-6 w-full py-3 rounded-xl border border-[#0F4C81] text-[#0F4C81] dark:text-blue-400 dark:border-blue-400 hover:bg-blue-50 dark:hover:bg-slate-800 font-bold text-xs transition-colors"
              >
                Order Hardware
              </button>
            </div>

            {/* Plan 2: Software Platform (Featured) */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border-2 border-[#84CC16] shadow-xl relative flex flex-col justify-between">
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-[#84CC16] text-[#0F172A] font-extrabold text-[10px] px-3 py-1 rounded-full uppercase tracking-wider">
                Full Platform Power
              </div>
              <div>
                <span className="text-xs font-bold text-[#0F4C81] dark:text-blue-400 uppercase tracking-wider">MsmeBooks Platform</span>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-1">POS & Accounting Cloud</h3>
                <div className="my-4">
                  <span className="text-3xl font-black text-[#0F172A] dark:text-white">{formatAmount(9500)}</span>
                  <span className="text-xs text-slate-500"> / month per branch</span>
                </div>
                <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
                  <li className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-[#84CC16]" />
                    <span>Automatic Sales → Inventory → Ledger Sync</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-[#84CC16]" />
                    <span>Multi-Gateway Smart Payment Routing</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-[#84CC16]" />
                    <span>4-Way Automated Bank Reconciliation</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-[#84CC16]" />
                    <span>Embedded AI Payment Assistant & Fraud Shield</span>
                  </li>
                </ul>
              </div>
              <button
                onClick={() => onNavigate('onboarding')}
                className="mt-6 w-full py-3 rounded-xl bg-[#84CC16] hover:bg-[#74b810] text-[#0F172A] font-bold text-xs shadow-md transition-all"
              >
                Start Free 14-Day Trial
              </button>
            </div>

            {/* Plan 3: Enterprise & Multi-Branch */}
            <div className="bg-white dark:bg-slate-900 rounded-3xl p-8 border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col justify-between">
              <div>
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider">Large Chains</span>
                <h3 className="text-xl font-bold text-slate-900 dark:text-white mt-1">Enterprise Fleet</h3>
                <div className="my-4">
                  <span className="text-3xl font-black text-[#0F4C81] dark:text-blue-400">Custom</span>
                  <span className="text-xs text-slate-500 block">Volume hardware & API SLAs</span>
                </div>
                <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
                  <li className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-[#84CC16]" />
                    <span>Unlimited branches, cashiers & warehouses</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-[#84CC16]" />
                    <span>Remote MDM device lock & fleet diagnostics</span>
                  </li>
                  <li className="flex items-center space-x-2">
                    <CheckCircle2 className="w-4 h-4 text-[#84CC16]" />
                    <span>Dedicated Technical Account Manager (24/7 SLA)</span>
                  </li>
                </ul>
              </div>
              <a
                href="tel:+2349158482622"
                className="mt-6 w-full py-3 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-800 dark:text-slate-200 font-bold text-xs transition-colors flex items-center justify-center space-x-2"
              >
                <PhoneCall className="w-3.5 h-3.5 text-[#84CC16]" />
                <span>Talk to Sales (+2349158482622)</span>
              </a>
            </div>
          </div>

          {/* Regulatory Fee Note */}
          <div className="mt-8 text-center max-w-2xl mx-auto">
            <p className="text-xs text-slate-500 italic">
              <strong>Important Note on Processing Fees:</strong> Payment processing fees are determined by the selected payment provider (e.g. Paystack 1.5% local cap, Flutterwave 1.4%, Stripe 2.9%) and merchant account type. MsmeBooks adds zero hidden gateway markups.
            </p>
          </div>
        </div>
      </section>

      {/* 9. FINAL CTA (Section 44) */}
      <section className="py-20 bg-gradient-to-r from-[#0F4C81] to-[#0A2540] text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-white/10 border border-white/20 text-xs font-semibold">
            <Sparkles className="w-3.5 h-3.5 text-[#84CC16]" />
            <span>African Grounding • Global Scalability</span>
          </div>

          <h2 className="text-3xl sm:text-5xl font-extrabold tracking-tight">
            Accept Payments. Manage Your Business. <br />
            <span className="text-[#84CC16]">Grow With Confidence.</span>
          </h2>

          <p className="text-slate-200 text-base sm:text-lg max-w-2xl mx-auto leading-relaxed">
            Connect your payments to POS, inventory, accounting and business management with MsmeBooks.
            Join thousands of African and global businesses simplifying daily commerce.
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-4">
            <button
              onClick={onOpenOrderModal}
              className="w-full sm:w-auto px-8 py-4 rounded-xl bg-[#84CC16] hover:bg-[#74b810] text-[#0F172A] font-extrabold text-sm shadow-lg hover:scale-105 transition-all"
            >
              Get Started with PayTerminal
            </button>
            <button
              type="button"
              onClick={() =>
                openBookDemoModal({
                  source: 'pay-terminal',
                  modules: ['POS & PayTerminal', 'Accounting & Bookkeeping', 'Inventory Management'],
                  notes: 'Requested live interactive PayTerminal & POS hardware demo from PayTerminal page.',
                })
              }
              className="w-full sm:w-auto px-7 py-4 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold text-sm border border-white/20 transition-all flex items-center justify-center space-x-2 cursor-pointer"
            >
              <Smartphone className="w-4 h-4 text-[#84CC16]" />
              <span>Book a Live Interactive Demo</span>
            </button>
            <a
              href="tel:+2349158482622"
              className="w-full sm:w-auto px-6 py-4 rounded-xl text-slate-200 hover:text-white font-medium text-sm flex items-center justify-center space-x-2"
            >
              <PhoneCall className="w-4 h-4 text-[#84CC16]" />
              <span>Contact Sales: +2349158482622</span>
            </a>
          </div>
        </div>
      </section>

    </div>
  );
};
