import React, { useState } from 'react';
import {
  CreditCard,
  QrCode,
  Smartphone,
  Store,
  CheckCircle2,
  ArrowRight,
  TrendingUp,
  Receipt,
  ShieldCheck,
  Building2,
  User,
  MapPin,
  Clock,
  Sparkles,
  Zap,
  ChevronRight,
  ExternalLink,
  ShoppingBag,
  Coins,
  FileCheck,
} from 'lucide-react';
import { useCurrency } from '../context/CurrencyContext';

// Import the generated realistic African business photos
import supermarketImg from '../assets/images/usecase_supermarket_checkout_1792856091311.jpg';
import pharmacyImg from '../assets/images/usecase_pharmacy_health_1792856106230.jpg';
import restaurantImg from '../assets/images/usecase_restaurant_tableside_1792856125206.jpg';
import wholesaleImg from '../assets/images/usecase_wholesale_depot_1792856139491.jpg';
import boutiqueImg from '../assets/images/usecase_boutique_fashion_1792856153530.jpg';
import deliveryImg from '../assets/images/usecase_delivery_agent_1792856168130.jpg';

export interface BusinessScenario {
  id: string;
  industry: string;
  businessName: string;
  tagline: string;
  city: string;
  country: string;
  flag: string;
  currency: string;
  currencySymbol: string;
  agentName: string;
  agentRole: string;
  customerName: string;
  customerNote: string;
  image: string;
  terminalModel: string;
  terminalVariant: 'mini' | 'standard' | 'pro' | 'enterprise';
  primaryRail: string;
  sampleAmount: number;
  sampleItems: { name: string; qty: number; price: number }[];
  transactionSpeed: string;
  keyMetric: { label: string; value: string };
  realChallenge: string;
  msmeSolution: string;
  workflowSteps: string[];
  testimonial: { quote: string; author: string; role: string };
}

export const AFRICAN_BUSINESS_SCENARIOS: BusinessScenario[] = [
  {
    id: 'supermarket',
    industry: 'High-Volume Retail & Groceries',
    businessName: 'MegaMart Grand Supermarket',
    tagline: 'Multi-lane fast checkout with instant stock deduplication',
    city: 'Lagos (Victoria Island)',
    country: 'Nigeria',
    flag: '🇳🇬',
    currency: 'NGN',
    currencySymbol: '₦',
    agentName: 'Amina Bello',
    agentRole: 'Lead Cashier, Register 4',
    customerName: 'Chioma Adeleke',
    customerNote: 'Weekly grocery cart with dairy, staples, and beverages',
    image: supermarketImg,
    terminalModel: 'MsmeBooks Pay Pro (Countertop Dock + 80mm Auto-Cutter)',
    terminalVariant: 'pro',
    primaryRail: 'Paystack NIBSS / Mastercard Contactless',
    sampleAmount: 42500,
    sampleItems: [
      { name: 'Golden Penny Flour (2kg)', qty: 2, price: 6500 },
      { name: 'Indomie Instant Noodles (Carton)', qty: 1, price: 12500 },
      { name: 'Malta Guinness Six-Pack', qty: 2, price: 7000 },
      { name: 'Fresh Farm Plantains & Tomatoes', qty: 1, price: 9500 },
    ],
    transactionSpeed: '0.8s tap-to-approved',
    keyMetric: { label: 'Peak Hourly Sales', value: '140+ transactions/hr' },
    realChallenge:
      'High peak evening queues, frequent internet drops causing duplicate card charges, and messy manual reconciliation between register tapes and warehouse inventory.',
    msmeSolution:
      'Dual-SIM automatic failover maintains continuous sub-second approvals. Each swipe or tap instantly deducts SKU quantities from MsmeBooks POS stock in real time.',
    workflowSteps: [
      'Cashier scans grocery items using integrated optical laser',
      'Customer taps contactless debit card on terminal screen',
      'Transaction approves in 0.8s and heavy-duty 80mm receipt auto-cuts',
      'Stock ledger automatically deducts 4 SKUs with zero manual intervention',
    ],
    testimonial: {
      quote:
        'During Friday evening rush hour, seconds matter. MsmeBooks Pay Pro handles over 100 customer taps an hour with zero downtime.',
      author: 'Amina Bello',
      role: 'Head Cashier, MegaMart VI',
    },
  },
  {
    id: 'pharmacy',
    industry: 'Community Pharmacy & Health Clinic',
    businessName: 'Kama Community Pharmacy & Care',
    tagline: 'Itemized prescription tracking, health insurance split & MoMo QR',
    city: 'Accra (Osu Commercial District)',
    country: 'Ghana',
    flag: '🇬🇭',
    currency: 'GHS',
    currencySymbol: 'GH₵',
    agentName: 'Efua Adjei, BPharm',
    agentRole: 'Superintendent Pharmacist & Proprietor',
    customerName: 'Kwame Mensah',
    customerNote: 'Prescription refill for essential medications & pediatric care',
    image: pharmacyImg,
    terminalModel: 'MsmeBooks Pay (Dual 4G + Integrated Front Barcode Engine)',
    terminalVariant: 'standard',
    primaryRail: 'MTN MoMo / Telecel Cash / GHQR',
    sampleAmount: 720,
    sampleItems: [
      { name: 'Essential Antimalarial Artemether (Course)', qty: 2, price: 280 },
      { name: 'Multivitamin Immuno-Defense Complex', qty: 1, price: 210 },
      { name: 'Pediatric Paracetamol Syrup 100ml', qty: 2, price: 110 },
      { name: 'Antiseptic Solution 250ml', qty: 1, price: 120 },
    ],
    transactionSpeed: '1.1s instant mobile confirmation',
    keyMetric: { label: 'Audit Compliance', value: '100% Tax Batching' },
    realChallenge:
      'Patients frequently lack cash and prefer Mobile Money (MTN MoMo / Telecel), but waiting for manual SMS alerts created dispensary delays and medication batch record errors.',
    msmeSolution:
      'Pharmacist displays dynamic GHQR directly on the terminal screen. The patient scans with their MoMo app, the terminal instantly rings a clear audible chime, and issues an official itemized VAT health receipt.',
    workflowSteps: [
      'Pharmacist dispenses batch-controlled medications with expiration dates',
      'Terminal generates secure dynamic QR code with exact GHS amount',
      'Patient scans code with MTN Mobile Money or banking app on their phone',
      'Terminal beeps confirmation, logs GRA VAT compliant invoice, and prints receipt',
    ],
    testimonial: {
      quote:
        'Patients love the dynamic MoMo QR. No reading out mobile numbers, no wrong transfer errors, and our medical batch records stay 100% accurate.',
      author: 'Efua Adjei, BPharm',
      role: 'Superintendent Pharmacist',
    },
  },
  {
    id: 'restaurant',
    industry: 'Hospitality, Dining & Cafe Lounges',
    businessName: 'Aroma Cafe & Artisan Roastery',
    tagline: 'Tableside payments, bill splitting & digital tip handling',
    city: 'Nairobi (Westlands)',
    country: 'Kenya',
    flag: '🇰🇪',
    currency: 'KES',
    currencySymbol: 'KSh',
    agentName: 'David Mwangi',
    agentRole: 'Head Waiter & Captain',
    customerName: 'Wanjiku Kamau',
    customerNote: 'Brunch meeting with colleagues splitting bill between M-Pesa & Card',
    image: restaurantImg,
    terminalModel: 'MsmeBooks Pay Mini (Pocket Wireless POS with Tip Prompt)',
    terminalVariant: 'mini',
    primaryRail: 'Safaricom M-Pesa / Visa Contactless Pay',
    sampleAmount: 5800,
    sampleItems: [
      { name: 'Artisan Single-Origin Cappuccino', qty: 3, price: 1350 },
      { name: 'Savory Swahili Mahamri & Eggs Platter', qty: 2, price: 2400 },
      { name: 'Fresh Tropical Mango Passion Mocktail', qty: 2, price: 1400 },
      { name: 'Server Gratuity (Discretionary Tip)', qty: 1, price: 650 },
    ],
    transactionSpeed: '0.9s tableside contactless tap',
    keyMetric: { label: 'Server Tip Uplift', value: '+38% Gratuities' },
    realChallenge:
      'Waiters having to run back and forth to a central cash desk, diner disputes when splitting bills across cards and M-Pesa, and lost tips due to lack of small currency notes.',
    msmeSolution:
      'Lightweight pocket Pay Mini brought directly to the table. Allows splitting bill in two taps, accepts contactless cards and M-Pesa QR, with polite discrete tip prompts.',
    workflowSteps: [
      'Server selects Table 6 on the pocket terminal, showing live kitchen order',
      'Diners choose to split the total equally or by item between card and M-Pesa',
      'Terminal prompts discrete 5%, 10%, or 15% server gratuity option',
      'Instant payment confirmation prints guest copy and clears table status in POS',
    ],
    testimonial: {
      quote:
        'Our table turnover is 20 minutes faster because we never have to run to a back counter. Plus our service team earns significantly higher tips.',
      author: 'David Mwangi',
      role: 'Head Waiter, Aroma Cafe',
    },
  },
  {
    id: 'wholesale',
    industry: 'Wholesale Depot & FMCG Distribution',
    businessName: 'Alhaji Garba & Sons Commodities',
    tagline: 'High-value bulk settlements, zero fake alert fraud & instant clearing',
    city: 'Kano (Dawanau / Singer Market)',
    country: 'Nigeria',
    flag: '🇳🇬',
    currency: 'NGN',
    currencySymbol: '₦',
    agentName: 'Alhaji Musa Garba',
    agentRole: 'Managing Director & Commodity Merchant',
    customerName: 'Ibrahim Sani',
    customerNote: 'Bulk retail replenishment: 40 sacks of grain & FMCG cartons',
    image: wholesaleImg,
    terminalModel: 'MsmeBooks Pay Pro (Heavy-Duty Rugged + Dual SIM 4G)',
    terminalVariant: 'pro',
    primaryRail: 'Direct Interbank Dynamic Virtual Account & NQR',
    sampleAmount: 485000,
    sampleItems: [
      { name: 'Dangote Parboiled Rice 50kg Bags', qty: 5, price: 340000 },
      { name: 'Golden Penny Vegetable Oil (Carton of 4)', qty: 2, price: 85000 },
      { name: 'Refined Granulated Sugar 50kg Sack', qty: 1, price: 60000 },
    ],
    transactionSpeed: '3.2s direct central switch settlement',
    keyMetric: { label: 'Fraud Elimination', value: '100% Zero Fake Alerts' },
    realChallenge:
      'Wholesale merchants losing millions to fraudulent fake SMS bank alert scams and delayed bank transfers when loading delivery trucks in crowded commercial depot yards.',
    msmeSolution:
      'Terminal generates an isolated dynamic virtual account number tied specifically to that customer invoice. When the transfer hits the acquiring switch, the terminal rings loudly and prints a verified cryptographically signed receipt.',
    workflowSteps: [
      'Depot clerk enters wholesale bulk order with agreed pallet discount',
      'Terminal displays dedicated dynamic NIBSS account number for invoice',
      'Buyer completes interbank mobile transfer from their banking app',
      'Terminal screen flashes green with loud voice chime: "₦485,000 Verified Received"',
      'Warehouse loader receives signed loading pass and gate clearance printout',
    ],
    testimonial: {
      quote:
        'In Kano wholesale trade, trust is everything. Fake transfer alerts used to cost us hundreds of thousands. With MsmeBooks Pay, goods only leave when the terminal sings.',
      author: 'Alhaji Musa Garba',
      role: 'Principal Merchant',
    },
  },
  {
    id: 'boutique',
    industry: 'Designer Fashion & Beauty Salon',
    businessName: 'The Adire Collective Luxury Lounge',
    tagline: 'High-end apparel checkout, WhatsApp e-receipts & VIP client CRM',
    city: 'Lagos (Lekki Phase 1)',
    country: 'Nigeria',
    flag: '🇳🇬',
    currency: 'NGN',
    currencySymbol: '₦',
    agentName: 'Folake Adeleke',
    agentRole: 'Creative Director & Founder',
    customerName: 'Tiwa Savage-Cole',
    customerNote: 'Bespoke hand-dyed silk Adire evening ensemble and clutch',
    image: boutiqueImg,
    terminalModel: 'MsmeBooks Pay (Matte Black Swivel Stand + Client Display)',
    terminalVariant: 'standard',
    primaryRail: 'Multi-Currency Visa / Mastercard / Apple Pay',
    sampleAmount: 185000,
    sampleItems: [
      { name: 'Bespoke Silk Adire Evening Gown', qty: 1, price: 145000 },
      { name: 'Artisan Brass Hammered Clutch', qty: 1, price: 40000 },
    ],
    transactionSpeed: '0.7s high-tier card authorization',
    keyMetric: { label: 'Paperless Rate', value: '94% WhatsApp Receipts' },
    realChallenge:
      'Upscale boutique clients expect an aesthetic, luxurious experience without clumsy POS hardware or fading thermal paper receipts that get lost in handbags.',
    msmeSolution:
      'Sleek brass-and-matte-black terminal on a 360-degree countertop swivel. Supports international cards and Apple Pay for diaspora shoppers, with instant branded WhatsApp digital receipts and client points.',
    workflowSteps: [
      'Sales associate rings up bespoke garments on MsmeBooks iPad / terminal POS',
      'Terminal swivels to client displaying clean itemized order and luxury branding',
      'Client taps contactless Platinum card or scans with phone',
      'Digital e-receipt with garment care instructions is delivered to client WhatsApp',
    ],
    testimonial: {
      quote:
        'Our boutique is all about contemporary African elegance. The MsmeBooks terminal fits our interior aesthetic seamlessly and delights our international shoppers.',
      author: 'Folake Adeleke',
      role: 'Creative Director',
    },
  },
  {
    id: 'delivery',
    industry: 'Last-Mile Delivery & Mobile Agency Hub',
    businessName: 'SwiftRider Express & Agency Banking',
    tagline: 'Eliminate cash-on-delivery risk with offline-resilient mobile POS',
    city: 'Nairobi (Nairobi Central & Suburbs)',
    country: 'Kenya',
    flag: '🇰🇪',
    currency: 'KES',
    currencySymbol: 'KSh',
    agentName: 'Peter Kipkorir',
    agentRole: 'Senior Dispatch Courier & Cash-In Agent',
    customerName: 'Sarah Ndung’u',
    customerNote: 'Doorstep parcel delivery with secure digital payment upon inspection',
    image: deliveryImg,
    terminalModel: 'MsmeBooks Pay Mini (Drop-Resistant Silicone Bumper)',
    terminalVariant: 'mini',
    primaryRail: 'M-Pesa Express / Contactless NFC / Offline Buffer',
    sampleAmount: 4350,
    sampleItems: [
      { name: 'E-Commerce Package Order #NRB-9912', qty: 1, price: 3800 },
      { name: 'Express Same-Day Urban Dispatch', qty: 1, price: 550 },
    ],
    transactionSpeed: '1.2s doorstep mobile tap',
    keyMetric: { label: 'Cash Eliminated', value: '88% Less Cash Risk' },
    realChallenge:
      'Delivery couriers carrying large amounts of cash on motorcycles are robbery targets, while customers refusing parcels due to lack of exact cash change caused 18% failed delivery returns.',
    msmeSolution:
      'Couriers carry the drop-proof Pay Mini in their jacket pocket. Customers tap their phone or card right at the gate. If mobile cell signal dips in basements or valleys, offline encrypted buffer stores the transaction safely.',
    workflowSteps: [
      'Courier arrives at customer doorstep with sealed package',
      'Customer inspects contents and prepares to pay digitally',
      'Courier opens Pay Mini, order auto-synced from dispatch logistics app',
      'Customer taps phone or debit card, transaction clears even in fringe signal zones',
      'Courier hands over parcel with instant digital delivery confirmation to merchant',
    ],
    testimonial: {
      quote:
        'Carrying cash on a motorcycle was dangerous and stressful. Now with the Pay Mini, 9 out of 10 doorstep deliveries are cashless and 100% safe.',
      author: 'Peter Kipkorir',
      role: 'Fleet Dispatch Agent',
    },
  },
];

interface AfricanBusinessScenariosProps {
  onSimulateScenario?: (scenario: BusinessScenario) => void;
  onOpenOrderModal?: () => void;
}

export const AfricanBusinessScenarios: React.FC<AfricanBusinessScenariosProps> = ({
  onSimulateScenario,
  onOpenOrderModal,
}) => {
  const { formatAmount } = useCurrency();
  const [activeScenarioId, setActiveScenarioId] = useState<string>('supermarket');
  const [selectedPhotoModal, setSelectedPhotoModal] = useState<BusinessScenario | null>(null);

  const activeScenario =
    AFRICAN_BUSINESS_SCENARIOS.find((s) => s.id === activeScenarioId) ||
    AFRICAN_BUSINESS_SCENARIOS[0];

  return (
    <section id="african-business-scenarios" className="py-20 bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="max-w-3xl mx-auto text-center mb-12">
          <div className="inline-flex items-center space-x-2 px-3.5 py-1.5 rounded-full bg-[#0F4C81]/10 dark:bg-blue-900/30 border border-[#0F4C81]/20 text-[#0F4C81] dark:text-blue-300 text-xs font-semibold mb-3">
            <Store className="w-3.5 h-3.5 text-[#84CC16]" />
            <span>Real-World Field Deployments</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold text-[#0F172A] dark:text-white tracking-tight">
            African Businesses Thriving with{' '}
            <span className="text-[#0F4C81] dark:text-blue-400">MsmeBooks Pay</span>
          </h2>
          <p className="mt-3 text-slate-600 dark:text-slate-300 text-sm sm:text-base leading-relaxed">
            See how merchants, supermarket cashiers, pharmacists, restaurant waiters, wholesale dealers, and dispatch agents use MsmeBooks Pay smart terminals to accept cards, QR, and transfers with zero reconciliation headaches.
          </p>
        </div>

        {/* Top 6 Scenario Selector Buttons */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 mb-10">
          {AFRICAN_BUSINESS_SCENARIOS.map((scenario) => {
            const isActive = scenario.id === activeScenarioId;
            return (
              <button
                key={scenario.id}
                id={`btn-scenario-tab-${scenario.id}`}
                onClick={() => setActiveScenarioId(scenario.id)}
                className={`p-3 rounded-2xl text-left transition-all border flex flex-col justify-between ${
                  isActive
                    ? 'bg-white dark:bg-slate-900 border-[#0F4C81] dark:border-blue-500 shadow-md ring-2 ring-[#0F4C81]/20 dark:ring-blue-500/20'
                    : 'bg-white/70 dark:bg-slate-900/60 border-slate-200 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700 hover:bg-white dark:hover:bg-slate-900'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-base" role="img" aria-label={scenario.country}>
                      {scenario.flag}
                    </span>
                    <span
                      className={`text-[9px] font-bold px-1.5 py-0.5 rounded ${
                        isActive
                          ? 'bg-[#84CC16] text-[#0F172A]'
                          : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400'
                      }`}
                    >
                      {scenario.currency}
                    </span>
                  </div>
                  <h4
                    className={`text-xs font-bold leading-snug line-clamp-2 ${
                      isActive ? 'text-[#0F4C81] dark:text-blue-400' : 'text-slate-800 dark:text-slate-200'
                    }`}
                  >
                    {scenario.industry.split('&')[0].trim()}
                  </h4>
                </div>
                <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-2 truncate font-medium">
                  {scenario.city.split('(')[0].trim()}
                </p>
              </button>
            );
          })}
        </div>

        {/* Detailed Scenario Spotlight Card */}
        <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-0">
            {/* Left Column: High-Fidelity Authentic Image Showcase */}
            <div className="lg:col-span-7 relative bg-slate-950 flex flex-col justify-between overflow-hidden group">
              <div className="relative aspect-16/10 lg:h-full w-full overflow-hidden">
                <img
                  src={activeScenario.image}
                  alt={`${activeScenario.businessName} - ${activeScenario.agentName} assisting customer with terminal`}
                  className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  loading="eager"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/20 to-transparent"></div>

                {/* Top Badge: Location & Hardware */}
                <div className="absolute top-4 left-4 right-4 flex items-center justify-between pointer-events-none">
                  <div className="flex items-center space-x-1.5 bg-black/60 backdrop-blur-md text-white px-3 py-1 rounded-full text-xs font-semibold shadow-md">
                    <MapPin className="w-3.5 h-3.5 text-[#84CC16]" />
                    <span>
                      {activeScenario.flag} {activeScenario.city}, {activeScenario.country}
                    </span>
                  </div>

                  <span className="bg-[#84CC16] text-[#0F172A] font-extrabold text-[10px] px-2.5 py-1 rounded-full shadow-md uppercase tracking-wider">
                    Live Field Deployment
                  </span>
                </div>

                {/* Bottom Overlay on Image: Customer & Agent Relationship */}
                <div className="absolute bottom-4 left-4 right-4 text-white">
                  <div className="bg-black/70 backdrop-blur-md p-3.5 rounded-2xl border border-white/10 space-y-2">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between text-xs gap-1 border-b border-white/10 pb-2">
                      <div className="flex items-center space-x-2">
                        <div className="w-6 h-6 rounded-full bg-[#84CC16] text-[#0F172A] font-black flex items-center justify-center text-[10px]">
                          A
                        </div>
                        <div>
                          <span className="font-bold text-white">{activeScenario.agentName}</span>
                          <span className="text-[10px] text-slate-300 block">{activeScenario.agentRole}</span>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2 text-right">
                        <div>
                          <span className="font-bold text-white">{activeScenario.customerName}</span>
                          <span className="text-[10px] text-[#84CC16] block">Verified Customer</span>
                        </div>
                        <div className="w-6 h-6 rounded-full bg-[#0F4C81] text-white font-black flex items-center justify-center text-[10px]">
                          C
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-[11px] pt-0.5">
                      <span className="text-slate-300 italic truncate max-w-[280px]">
                        &quot;{activeScenario.customerNote}&quot;
                      </span>
                      <button
                        onClick={() => setSelectedPhotoModal(activeScenario)}
                        className="text-[10px] font-bold text-[#84CC16] hover:underline flex items-center shrink-0 ml-2"
                      >
                        <span>View Full Photo</span>
                        <ExternalLink className="w-2.5 h-2.5 ml-1" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column: Scenario Operations, Telemetry & Interactive Actions */}
            <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between space-y-6">
              <div>
                {/* Header Info */}
                <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                  <span className="font-extrabold text-[#0F4C81] dark:text-blue-400 uppercase tracking-wider">
                    {activeScenario.industry}
                  </span>
                  <span className="font-mono text-slate-500 dark:text-slate-400 font-bold">
                    Rail: {activeScenario.primaryRail.split('/')[0]}
                  </span>
                </div>

                <h3 className="text-2xl font-extrabold text-slate-900 dark:text-white">
                  {activeScenario.businessName}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-300 mt-1 font-medium">
                  {activeScenario.tagline}
                </p>

                {/* Key Performance Indicators */}
                <div className="grid grid-cols-2 gap-3 my-4">
                  <div className="p-3 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700">
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">
                      Transaction Speed
                    </span>
                    <span className="text-base font-extrabold text-[#0F4C81] dark:text-blue-400">
                      {activeScenario.transactionSpeed}
                    </span>
                  </div>

                  <div className="p-3 bg-slate-50 dark:bg-slate-800/80 rounded-xl border border-slate-200 dark:border-slate-700">
                    <span className="text-[10px] uppercase font-bold text-slate-500 block">
                      {activeScenario.keyMetric.label}
                    </span>
                    <span className="text-base font-extrabold text-emerald-600 dark:text-emerald-400">
                      {activeScenario.keyMetric.value}
                    </span>
                  </div>
                </div>

                {/* Hardware Model in Action */}
                <div className="p-3 bg-blue-50/60 dark:bg-blue-950/40 rounded-xl border border-blue-200/80 dark:border-blue-900 text-xs text-slate-700 dark:text-slate-300 space-y-1">
                  <div className="flex items-center space-x-1.5 font-bold text-[#0F4C81] dark:text-blue-300">
                    <Smartphone className="w-3.5 h-3.5 text-[#84CC16]" />
                    <span>Terminal Hardware: {activeScenario.terminalModel}</span>
                  </div>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400">
                    Primary payment rails: <strong>{activeScenario.primaryRail}</strong> with real-time automatic synchronization to MsmeBooks ledger.
                  </p>
                </div>

                {/* Real Challenge & MsmeBooks Solution */}
                <div className="mt-4 space-y-2 text-xs">
                  <div>
                    <h5 className="font-bold text-slate-900 dark:text-white flex items-center">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500 mr-2"></span>
                      Real Field Friction
                    </h5>
                    <p className="text-slate-600 dark:text-slate-400 text-[11px] mt-0.5 leading-relaxed pl-3.5">
                      {activeScenario.realChallenge}
                    </p>
                  </div>

                  <div>
                    <h5 className="font-bold text-slate-900 dark:text-white flex items-center">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 mr-2"></span>
                      How MsmeBooks Resolves It
                    </h5>
                    <p className="text-slate-600 dark:text-slate-400 text-[11px] mt-0.5 leading-relaxed pl-3.5">
                      {activeScenario.msmeSolution}
                    </p>
                  </div>
                </div>

                {/* Live Workflow Steps */}
                <div className="mt-4 pt-4 border-t border-slate-100 dark:border-slate-800">
                  <h5 className="text-[11px] font-extrabold text-slate-900 dark:text-white uppercase tracking-wider mb-2">
                    Live Operational Sequence
                  </h5>
                  <div className="space-y-1.5">
                    {activeScenario.workflowSteps.map((step, sIdx) => (
                      <div key={sIdx} className="flex items-start space-x-2 text-[11px] text-slate-700 dark:text-slate-300">
                        <span className="w-4 h-4 rounded-full bg-slate-100 dark:bg-slate-800 text-[#0F4C81] dark:text-blue-400 font-bold text-[9px] flex items-center justify-center shrink-0 mt-0.5">
                          {sIdx + 1}
                        </span>
                        <span className="leading-snug">{step}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Testimonial Quote */}
                <div className="mt-4 p-3 bg-slate-50 dark:bg-slate-800/50 rounded-xl border-l-2 border-[#84CC16] text-[11px] italic text-slate-600 dark:text-slate-300">
                  &quot;{activeScenario.testimonial.quote}&quot;
                  <span className="block not-italic font-bold text-slate-900 dark:text-white mt-1 text-[10px]">
                    — {activeScenario.testimonial.author}, {activeScenario.testimonial.role}
                  </span>
                </div>
              </div>

              {/* Bottom Interactive Trigger Buttons */}
              <div className="pt-2 space-y-2">
                <button
                  id={`btn-simulate-scenario-${activeScenario.id}`}
                  onClick={() => onSimulateScenario?.(activeScenario)}
                  className="w-full py-3.5 px-4 rounded-xl bg-[#84CC16] hover:bg-[#74b810] text-[#0F172A] font-extrabold text-xs shadow-md transition-all flex items-center justify-center space-x-2 border-2 border-lime-300"
                >
                  <Sparkles className="w-4 h-4 shrink-0" />
                  <span>
                    {`Simulate This Live Scenario in Terminal (${activeScenario.currencySymbol}${activeScenario.sampleAmount.toLocaleString()})`}
                  </span>
                </button>

                <div className="grid grid-cols-2 gap-2">
                  <button
                    onClick={onOpenOrderModal}
                    className="py-2.5 px-3 rounded-xl bg-[#0F4C81] hover:bg-[#0B3B60] text-white font-bold text-[11px] shadow-xs transition-colors flex items-center justify-center space-x-1"
                  >
                    <span>Deploy in My Business</span>
                    <ArrowRight className="w-3.5 h-3.5 text-[#84CC16]" />
                  </button>

                  <button
                    onClick={() => setSelectedPhotoModal(activeScenario)}
                    className="py-2.5 px-3 rounded-xl border border-slate-300 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-[11px] transition-colors flex items-center justify-center space-x-1"
                  >
                    <span>Inspect Photo & Setup</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Fast Switcher Cards Grid */}
        <div className="mt-10 grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-start space-x-3 shadow-xs">
            <div className="w-9 h-9 rounded-xl bg-[#0F4C81]/10 text-[#0F4C81] dark:text-blue-400 flex items-center justify-center shrink-0">
              <Zap className="w-5 h-5 text-[#84CC16]" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900 dark:text-white">Dual-SIM & Offline Protection</h4>
              <p className="text-[11px] text-slate-500 mt-0.5">
                MTN + Airtel auto-failover and cryptographically signed offline buffers ensure your checkout never halts during network blackouts.
              </p>
            </div>
          </div>

          <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-start space-x-3 shadow-xs">
            <div className="w-9 h-9 rounded-xl bg-[#0F4C81]/10 text-[#0F4C81] dark:text-blue-400 flex items-center justify-center shrink-0">
              <Receipt className="w-5 h-5 text-[#84CC16]" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900 dark:text-white">Automated Tax & Stock Ledger</h4>
              <p className="text-[11px] text-slate-500 mt-0.5">
                Every terminal receipt links directly into MsmeBooks general ledger, calculating state VAT, withholding tax, and stock balances.
              </p>
            </div>
          </div>

          <div className="p-4 bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 flex items-start space-x-3 shadow-xs">
            <div className="w-9 h-9 rounded-xl bg-[#0F4C81]/10 text-[#0F4C81] dark:text-blue-400 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5 text-[#84CC16]" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-slate-900 dark:text-white">Zero Fake Alert Guarantee</h4>
              <p className="text-[11px] text-slate-500 mt-0.5">
                High-value wholesale bank transfers require automated acquiring switch verification, completely preventing fake SMS receipts.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* FULL-SIZE PHOTO INSPECTOR MODAL */}
      {selectedPhotoModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="relative max-w-4xl w-full bg-slate-950 rounded-3xl overflow-hidden border border-slate-800 shadow-2xl">
            {/* Modal Header */}
            <div className="p-4 bg-slate-900 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <span className="text-xl" role="img" aria-label={selectedPhotoModal.country}>
                  {selectedPhotoModal.flag}
                </span>
                <div>
                  <h4 className="text-sm font-bold text-white">{selectedPhotoModal.businessName}</h4>
                  <p className="text-xs text-slate-400">
                    {selectedPhotoModal.city}, {selectedPhotoModal.country} • {selectedPhotoModal.industry}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setSelectedPhotoModal(null)}
                className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center text-sm font-bold transition-colors"
              >
                ✕
              </button>
            </div>

            {/* High-Resolution Image */}
            <div className="relative max-h-[60vh] overflow-hidden flex items-center justify-center bg-black">
              <img
                src={selectedPhotoModal.image}
                alt={selectedPhotoModal.businessName}
                className="w-full h-auto max-h-[60vh] object-contain"
              />
            </div>

            {/* Modal Footer Summary */}
            <div className="p-5 bg-slate-900/90 text-xs text-slate-300 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="space-y-1">
                <p className="text-white font-medium">
                  <strong>Agent:</strong> {selectedPhotoModal.agentName} ({selectedPhotoModal.agentRole}) &nbsp;|&nbsp;{' '}
                  <strong>Customer:</strong> {selectedPhotoModal.customerName}
                </p>
                <p className="text-slate-400 text-[11px]">
                  <strong>Hardware in use:</strong> {selectedPhotoModal.terminalModel}
                </p>
              </div>

              <button
                onClick={() => {
                  setSelectedPhotoModal(null);
                  onSimulateScenario?.(selectedPhotoModal);
                }}
                className="py-2.5 px-5 rounded-xl bg-[#84CC16] text-[#0F172A] font-extrabold text-xs shadow-md hover:bg-[#74b810] transition-colors shrink-0"
              >
                Launch Simulator with this Setup
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
