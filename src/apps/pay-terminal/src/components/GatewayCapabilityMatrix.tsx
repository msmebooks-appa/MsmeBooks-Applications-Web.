import React, { useState, useMemo } from 'react';
import {
  Check,
  CheckCircle2,
  Sliders,
  Settings,
  CreditCard,
  Building2,
  QrCode,
  Smartphone,
  Repeat,
  RotateCcw,
  Printer,
  Minus,
  Search,
  Filter,
  Info,
  ExternalLink,
  ShieldCheck,
  AlertCircle,
  X,
  Zap,
  Globe,
  Lock,
  ArrowRight,
  Download,
  Copy,
  ChevronRight,
} from 'lucide-react';
import { PaymentGateway, GatewayId } from '../types';

export type CapabilityType =
  | 'card'
  | 'bank_transfer'
  | 'qr'
  | 'mobile_money'
  | 'recurring'
  | 'refund'
  | 'terminal';

export type AvailabilityStatus = 'available' | 'config_required' | 'not_supported';

export interface CapabilityDetail {
  status: AvailabilityStatus;
  note: string;
  configHint?: string;
  docsUrl?: string;
  requiresWebhook?: boolean;
  requiresApiKeys?: boolean;
}

export interface GatewayMatrixEntry {
  id: GatewayId;
  name: string;
  region: 'africa' | 'global';
  country: string;
  flag: string;
  connected: boolean;
  mode: 'live' | 'test';
  successRate: number;
  currencies: string[];
  capabilities: Record<CapabilityType, CapabilityDetail>;
}

export const DEFAULT_MATRIX_DATA: GatewayMatrixEntry[] = [
  {
    id: 'paystack',
    name: 'Paystack',
    region: 'africa',
    country: 'Nigeria / Ghana / Kenya / South Africa',
    flag: '🇳🇬',
    connected: true,
    mode: 'live',
    successRate: 99.2,
    currencies: ['NGN', 'GHS', 'KES', 'ZAR', 'USD'],
    capabilities: {
      card: {
        status: 'available',
        note: 'Visa, Mastercard, Verve, Amex with 3D Secure 2.0 native.',
      },
      bank_transfer: {
        status: 'available',
        note: 'Dedicated virtual dynamic accounts with instant webhook credit.',
      },
      qr: {
        status: 'available',
        note: 'NQR (Nigeria Inter-Bank Settlement System) & dynamic QR.',
      },
      mobile_money: {
        status: 'available',
        note: 'MTN MoMo, Vodafone Cash, AirtelTigo (Ghana & Kenya).',
      },
      recurring: {
        status: 'config_required',
        note: 'Card tokenization and subscription plan scheduling.',
        configHint: 'Requires Card Tokenization authorization key & webhook /api/webhooks/paystack registration.',
        docsUrl: 'https://paystack.com/docs/payments/recurring-charges',
        requiresWebhook: true,
      },
      refund: {
        status: 'available',
        note: 'Instant API automated partial or full refund reversals.',
      },
      terminal: {
        status: 'available',
        note: 'Native Paystack Terminal POS hardware driver synced.',
      },
    },
  },
  {
    id: 'flutterwave',
    name: 'Flutterwave',
    region: 'africa',
    country: 'Pan-Africa (34+ countries)',
    flag: '🌍',
    connected: true,
    mode: 'live',
    successRate: 98.6,
    currencies: ['NGN', 'KES', 'GHS', 'RWF', 'UGX', 'TZS', 'USD', 'EUR'],
    capabilities: {
      card: {
        status: 'available',
        note: 'Pan-African local cards and global international cards.',
      },
      bank_transfer: {
        status: 'available',
        note: 'Instant bank transfer routing with automated matching.',
      },
      qr: {
        status: 'available',
        note: 'Mastercard QR & Pan-African interoperable QR codes.',
      },
      mobile_money: {
        status: 'available',
        note: 'M-Pesa, MTN, Airtel Money across 15+ African corridors.',
      },
      recurring: {
        status: 'config_required',
        note: 'Tokenized mandate recurring debits and subscription schedules.',
        configHint: 'Requires Recurring Billing Tier approval on your merchant dashboard.',
        docsUrl: 'https://developer.flutterwave.com/docs/recurring-payments',
        requiresApiKeys: true,
      },
      refund: {
        status: 'available',
        note: 'Automated programmatic refund API with webhook receipt dispatch.',
      },
      terminal: {
        status: 'available',
        note: 'Flutterwave POS bridge integrated into MsmeBooks terminal sync.',
      },
    },
  },
  {
    id: 'mpesa',
    name: 'M-Pesa (Safaricom)',
    region: 'africa',
    country: 'Kenya / Tanzania / East Africa',
    flag: '🇰🇪',
    connected: true,
    mode: 'live',
    successRate: 99.8,
    currencies: ['KES', 'TZS'],
    capabilities: {
      card: {
        status: 'not_supported',
        note: 'M-Pesa is a mobile money rail; card processing is not supported.',
      },
      bank_transfer: {
        status: 'not_supported',
        note: 'Direct bank settlement supported via C2B / B2B settlement to ledger.',
      },
      qr: {
        status: 'available',
        note: 'Dynamic Lipa Na M-Pesa QR code generation with instant STK prompt.',
      },
      mobile_money: {
        status: 'available',
        note: 'Native Daraja STK Push and C2B Paybill/Till transactions.',
      },
      recurring: {
        status: 'config_required',
        note: 'Standing orders and consumer recurring authorization mandates.',
        configHint: 'Requires Daraja 2.0 Standing Order certificate and PassKey configuration.',
        docsUrl: 'https://developer.safaricom.co.ke/docs',
        requiresApiKeys: true,
      },
      refund: {
        status: 'available',
        note: 'B2C programmatic reversal API with instant consumer SMS alert.',
      },
      terminal: {
        status: 'available',
        note: 'Till / Paybill bridge mapped to MsmeBooks hardware screen.',
      },
    },
  },
  {
    id: 'transactpay',
    name: 'TransactPay',
    region: 'africa',
    country: 'Nigeria & West Africa',
    flag: '🇳🇬',
    connected: true,
    mode: 'live',
    successRate: 98.1,
    currencies: ['NGN'],
    capabilities: {
      card: {
        status: 'available',
        note: 'High-throughput local card switching (Verve, Visa, Mastercard).',
      },
      bank_transfer: {
        status: 'available',
        note: 'Sub-3-second dynamic virtual account transfer verification.',
      },
      qr: {
        status: 'available',
        note: 'Certified NQR instant merchant QR settlement.',
      },
      mobile_money: {
        status: 'not_supported',
        note: 'Mobile money wallets not supported directly on this rail.',
      },
      recurring: {
        status: 'config_required',
        note: 'NIBSS e-Mandate automated debit instructions.',
        configHint: 'Requires Direct Debit Mandate KYC and bank sponsorship approval.',
        docsUrl: 'https://docs.transactpay.com/recurring',
      },
      refund: {
        status: 'available',
        note: 'Automated intraday reversal to originating bank account.',
      },
      terminal: {
        status: 'available',
        note: 'Native POS terminal firmware driver for Android devices.',
      },
    },
  },
  {
    id: 'payfast',
    name: 'Payfast',
    region: 'africa',
    country: 'South Africa',
    flag: '🇿🇦',
    connected: false,
    mode: 'test',
    successRate: 97.9,
    currencies: ['ZAR'],
    capabilities: {
      card: {
        status: 'available',
        note: 'Visa, Mastercard, and South African local bank cards.',
      },
      bank_transfer: {
        status: 'available',
        note: 'Instant EFT across all major South African banks (Absa, FNB, Nedbank, Standard).',
      },
      qr: {
        status: 'available',
        note: 'SnapScan and Zapper interoperable QR codes.',
      },
      mobile_money: {
        status: 'not_supported',
        note: 'South African market predominantly uses Instant EFT.',
      },
      recurring: {
        status: 'available',
        note: 'Native Payfast tokenization for automated monthly debit subscriptions.',
      },
      refund: {
        status: 'config_required',
        note: 'Automated refunds require positive merchant refund balance allocation.',
        configHint: 'Allocate at least R5,000 into Payfast merchant reserve for auto-refunds.',
        docsUrl: 'https://payfast.io/docs/refunds',
      },
      terminal: {
        status: 'available',
        note: 'Integrated hardware reader sync for in-person retail points.',
      },
    },
  },
  {
    id: 'stripe',
    name: 'Stripe International',
    region: 'global',
    country: 'US / UK / EU / Global',
    flag: '🇺🇸',
    connected: true,
    mode: 'live',
    successRate: 99.7,
    currencies: ['USD', 'EUR', 'GBP', 'CAD', '135+ currencies'],
    capabilities: {
      card: {
        status: 'available',
        note: 'Global credit & debit cards with Radar machine-learning fraud protection.',
      },
      bank_transfer: {
        status: 'config_required',
        note: 'ACH Direct Debit, SEPA, and Faster Payments.',
        configHint: 'Requires Bank Transfer mandate verification and Plaid/Stripe Financial Connections setup.',
        docsUrl: 'https://stripe.com/docs/payments/bank-transfers',
        requiresWebhook: true,
      },
      qr: {
        status: 'config_required',
        note: 'WeChat Pay and Cash App QR codes for cross-border settlement.',
        configHint: 'Enable alternative payment methods in your Stripe payment method settings.',
        docsUrl: 'https://stripe.com/docs/payments/qr-code',
      },
      mobile_money: {
        status: 'not_supported',
        note: 'African mobile money (M-Pesa/MoMo) not available on standard Stripe core.',
      },
      recurring: {
        status: 'available',
        note: 'Industry standard Stripe Billing engine with automated dunning & invoicing.',
      },
      refund: {
        status: 'available',
        note: 'Instant automated API refunds with prorated fee calculations.',
      },
      terminal: {
        status: 'available',
        note: 'Native Stripe Terminal (BBPOS WisePOS E, Stripe Reader S700).',
      },
    },
  },
  {
    id: 'ligdicash',
    name: 'Ligdicash (WAEMU)',
    region: 'africa',
    country: 'Burkina Faso / Côte d’Ivoire / WAEMU',
    flag: '🇧🇫',
    connected: false,
    mode: 'test',
    successRate: 96.5,
    currencies: ['XOF'],
    capabilities: {
      card: {
        status: 'config_required',
        note: 'GIM-UEMOA regional card integration.',
        configHint: 'Requires GIM-UEMOA certified merchant certificate setup.',
      },
      bank_transfer: {
        status: 'not_supported',
        note: 'Bank transfers primarily settled through aggregated merchant wallet.',
      },
      qr: {
        status: 'available',
        note: 'Dynamic West African Mobile QR checkout.',
      },
      mobile_money: {
        status: 'available',
        note: 'Orange Money, Moov Money, Wave across UEMOA corridor.',
      },
      recurring: {
        status: 'not_supported',
        note: 'Recurring debits not supported on mobile money wallet specs.',
      },
      refund: {
        status: 'config_required',
        note: 'Refunds require manual approval via merchant back-office.',
        configHint: 'Submit support ticket to enable programmatic wallet reversals.',
      },
      terminal: {
        status: 'config_required',
        note: 'Requires Android APK sideload on terminal device.',
        configHint: 'Pair device serial using Ligdicash merchant terminal provisioning agent.',
      },
    },
  },
  {
    id: 'waarfipay',
    name: 'Waarfipay',
    region: 'africa',
    country: 'Senegal & West Africa',
    flag: '🇸🇳',
    connected: false,
    mode: 'test',
    successRate: 96.0,
    currencies: ['XOF'],
    capabilities: {
      card: {
        status: 'config_required',
        note: 'Local UEMOA bank card processing.',
        configHint: 'Enable WAEMU card acquiring module in Waarfipay settings.',
      },
      bank_transfer: {
        status: 'not_supported',
        note: 'Not supported on basic merchant tier.',
      },
      qr: {
        status: 'available',
        note: 'Wave QR and in-store merchant scan codes.',
      },
      mobile_money: {
        status: 'available',
        note: 'Direct Wave and Orange Money instant checkout.',
      },
      recurring: {
        status: 'not_supported',
        note: 'Recurring debits currently unsupported.',
      },
      refund: {
        status: 'not_supported',
        note: 'Manual customer dispute resolution required.',
      },
      terminal: {
        status: 'not_supported',
        note: 'No direct hardware POS terminal driver available.',
      },
    },
  },
  {
    id: 'paymob',
    name: 'Paymob',
    region: 'africa',
    country: 'Egypt / North Africa / GCC',
    flag: '🇪🇬',
    connected: false,
    mode: 'test',
    successRate: 98.4,
    currencies: ['EGP', 'AED', 'SAR'],
    capabilities: {
      card: {
        status: 'available',
        note: 'Meeza, Visa, Mastercard with 3DS OTP validation.',
      },
      bank_transfer: {
        status: 'config_required',
        note: 'Direct Bank Misr & CIB virtual IBAN transfers.',
        configHint: 'Configure Virtual Account collection webhook in Paymob portal.',
      },
      qr: {
        status: 'available',
        note: 'Meeza Digital QR and national wallet QR standards.',
      },
      mobile_money: {
        status: 'available',
        note: 'Vodafone Cash, Orange Cash, Etisalat Cash, and Meeza wallets.',
      },
      recurring: {
        status: 'config_required',
        note: 'Tokenized recurring charges for subscriptions.',
        configHint: 'Requires 3DS Recurring exception approval from central acquirer.',
      },
      refund: {
        status: 'available',
        note: 'Direct API refund for card transactions within 90 days.',
      },
      terminal: {
        status: 'available',
        note: 'Paymob POS smart Android terminal driver supported.',
      },
    },
  },
  {
    id: 'paypal',
    name: 'PayPal Global',
    region: 'global',
    country: 'Global (200+ markets)',
    flag: '🌐',
    connected: false,
    mode: 'test',
    successRate: 98.9,
    currencies: ['USD', 'EUR', 'GBP', '25+ currencies'],
    capabilities: {
      card: {
        status: 'available',
        note: 'Major credit and debit cards processed via PayPal checkout.',
      },
      bank_transfer: {
        status: 'available',
        note: 'Direct bank account debits and PayPal Balance payments.',
      },
      qr: {
        status: 'available',
        note: 'PayPal App in-store QR code payments.',
      },
      mobile_money: {
        status: 'not_supported',
        note: 'Mobile money not supported; relies on PayPal digital balance.',
      },
      recurring: {
        status: 'available',
        note: 'Automated recurring billing and subscription billing plans.',
      },
      refund: {
        status: 'available',
        note: 'Full and partial automated API refunds with zero fee penalties.',
      },
      terminal: {
        status: 'config_required',
        note: 'Zettle by PayPal card reader pairing required.',
        configHint: 'Pair Zettle Reader 2 via Bluetooth or WiFi in terminal settings.',
      },
    },
  },
  {
    id: 'razorpay',
    name: 'Razorpay',
    region: 'global',
    country: 'India & International',
    flag: '🇮🇳',
    connected: false,
    mode: 'test',
    successRate: 99.1,
    currencies: ['INR', 'USD', 'EUR', '100+ currencies'],
    capabilities: {
      card: {
        status: 'available',
        note: 'RuPay, Visa, Mastercard, Diners, and Amex cards.',
      },
      bank_transfer: {
        status: 'available',
        note: 'UPI Instant Transfers, IMPS, and 50+ Netbanking banks.',
      },
      qr: {
        status: 'available',
        note: 'Dynamic BharatQR and UPI QR payment generation.',
      },
      mobile_money: {
        status: 'available',
        note: 'Paytm, PhonePe, and major digital wallet integrations.',
      },
      recurring: {
        status: 'available',
        note: 'Automated UPI AutoPay and card tokenization e-mandates.',
      },
      refund: {
        status: 'available',
        note: 'Instant Refund API with direct credit to customer account.',
      },
      terminal: {
        status: 'available',
        note: 'Razorpay POS hardware driver synchronized with cloud billing.',
      },
    },
  },
];

export const CAPABILITY_CONFIG: {
  id: CapabilityType;
  label: string;
  shortLabel: string;
  icon: React.ElementType;
  description: string;
}[] = [
  {
    id: 'card',
    label: 'Card Processing',
    shortLabel: 'Card',
    icon: CreditCard,
    description: 'Debit & credit cards (Visa, Mastercard, Verve, Amex)',
  },
  {
    id: 'bank_transfer',
    label: 'Bank Transfer',
    shortLabel: 'Bank Transfer',
    icon: Building2,
    description: 'Direct NIP bank transfers & dedicated virtual accounts',
  },
  {
    id: 'qr',
    label: 'Dynamic QR',
    shortLabel: 'QR Codes',
    icon: QrCode,
    description: 'Dynamic EMV, NQR, and smartphone scan-to-pay codes',
  },
  {
    id: 'mobile_money',
    label: 'Mobile Money',
    shortLabel: 'Mobile Money',
    icon: Smartphone,
    description: 'M-Pesa, MTN MoMo, Airtel, Wave, and Orange Money',
  },
  {
    id: 'recurring',
    label: 'Recurring Billing',
    shortLabel: 'Recurring',
    icon: Repeat,
    description: 'Tokenized subscriptions, auto-debits & recurring mandates',
  },
  {
    id: 'refund',
    label: 'Automated Refund',
    shortLabel: 'Refund',
    icon: RotateCcw,
    description: 'Programmatic API refunds, partial credits & reversals',
  },
  {
    id: 'terminal',
    label: 'POS Terminal Sync',
    shortLabel: 'Terminal',
    icon: Printer,
    description: 'Native PayTerminal Android POS hardware & thermal print',
  },
];

interface GatewayCapabilityMatrixProps {
  gateways?: PaymentGateway[];
  onToggleGateway?: (gatewayId: string) => void;
  onToggleGatewayMode?: (gatewayId: string) => void;
  className?: string;
}

export const GatewayCapabilityMatrix: React.FC<GatewayCapabilityMatrixProps> = ({
  gateways,
  onToggleGateway,
  onToggleGatewayMode,
  className = '',
}) => {
  // Merge live gateway states from props with detailed capability data
  const [matrixData, setMatrixData] = useState<GatewayMatrixEntry[]>(() => {
    return DEFAULT_MATRIX_DATA.map((entry) => {
      const match = gateways?.find((g) => g.id === entry.id);
      if (match) {
        return {
          ...entry,
          connected: match.connected,
          mode: match.mode,
          successRate: match.successRate,
        };
      }
      return entry;
    });
  });

  // Filters & search
  const [searchQuery, setSearchQuery] = useState('');
  const [regionFilter, setRegionFilter] = useState<'all' | 'africa' | 'global'>('all');
  const [connectionFilter, setConnectionFilter] = useState<'all' | 'connected'>('all');
  const [capabilityFilter, setCapabilityFilter] = useState<'all' | CapabilityType>('all');

  // Selected cell / configuration modal state
  const [activeConfigTarget, setActiveConfigTarget] = useState<{
    gateway: GatewayMatrixEntry;
    capability: CapabilityType;
    detail: CapabilityDetail;
  } | null>(null);

  // Configuration feedback toast
  const [configToast, setConfigToast] = useState<string | null>(null);

  // Filtered rows
  const filteredRows = useMemo(() => {
    return matrixData.filter((row) => {
      // Search matches
      const matchesSearch =
        row.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        row.country.toLowerCase().includes(searchQuery.toLowerCase()) ||
        row.currencies.some((c) => c.toLowerCase().includes(searchQuery.toLowerCase()));

      // Region filter
      const matchesRegion = regionFilter === 'all' || row.region === regionFilter;

      // Connection filter
      const matchesConnection = connectionFilter === 'all' || row.connected;

      // Capability filter
      const matchesCapability =
        capabilityFilter === 'all' ||
        row.capabilities[capabilityFilter].status === 'available' ||
        row.capabilities[capabilityFilter].status === 'config_required';

      return matchesSearch && matchesRegion && matchesConnection && matchesCapability;
    });
  }, [matrixData, searchQuery, regionFilter, connectionFilter, capabilityFilter]);

  // Handle local simulated configuration toggle
  const handleToggleCapabilityStatus = (gatewayId: GatewayId, capability: CapabilityType) => {
    setMatrixData((prev) =>
      prev.map((gw) => {
        if (gw.id === gatewayId) {
          const currentDetail = gw.capabilities[capability];
          const nextStatus: AvailabilityStatus =
            currentDetail.status === 'config_required' ? 'available' : 'config_required';

          return {
            ...gw,
            capabilities: {
              ...gw.capabilities,
              [capability]: {
                ...currentDetail,
                status: nextStatus,
                note:
                  nextStatus === 'available'
                    ? `[Configured] ${currentDetail.note}`
                    : currentDetail.note.replace('[Configured] ', ''),
              },
            },
          };
        }
        return gw;
      })
    );

    const gwName = matrixData.find((g) => g.id === gatewayId)?.name || gatewayId;
    setConfigToast(`Configuration saved: ${gwName} • ${CAPABILITY_CONFIG.find((c) => c.id === capability)?.label} updated!`);
    setTimeout(() => setConfigToast(null), 3000);
    setActiveConfigTarget(null);
  };

  // Export Matrix as CSV/Report
  const handleExportCSV = () => {
    const headers = ['Gateway', 'Region', 'Status', 'Mode', 'Cards', 'Bank Transfer', 'QR Codes', 'Mobile Money', 'Recurring', 'Refund', 'Terminal'];
    const rows = filteredRows.map((g) => [
      g.name,
      g.region.toUpperCase(),
      g.connected ? 'CONNECTED' : 'STANDBY',
      g.mode.toUpperCase(),
      g.capabilities.card.status,
      g.capabilities.bank_transfer.status,
      g.capabilities.qr.status,
      g.capabilities.mobile_money.status,
      g.capabilities.recurring.status,
      g.capabilities.refund.status,
      g.capabilities.terminal.status,
    ]);

    const csvContent = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `Gateway-Capability-Matrix-${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className={`bg-white dark:bg-slate-900 rounded-2xl p-4 sm:p-6 border border-slate-200 dark:border-slate-800 shadow-xs space-y-5 ${className}`}>
      {/* SECTION HEADER */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-4 border-b border-slate-100 dark:border-slate-800">
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <h3 className="font-black text-base sm:text-lg text-slate-900 dark:text-white tracking-tight">
              Gateway Capability Matrix
            </h3>
            <span className="px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950/80 text-[#0F4C81] dark:text-blue-300 text-[10px] font-extrabold font-mono uppercase">
              7 Rails Verified
            </span>
          </div>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-2xl">
            Compare gateway processing features across cards, instant transfers, QR, mobile wallets, recurring mandates, automated API refunds, and POS terminal hardware synchronization.
          </p>
        </div>

        {/* Top Badges & Actions */}
        <div className="flex flex-wrap items-center gap-2">
          <div className="flex items-center space-x-1 px-3 py-1 rounded-xl bg-emerald-50 dark:bg-emerald-950/50 border border-emerald-200/80 dark:border-emerald-800/60 text-emerald-800 dark:text-emerald-300 text-xs font-bold">
            <ShieldCheck className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
            <span>Zero Vendor Lock-In</span>
          </div>
          <button
            onClick={handleExportCSV}
            className="px-3 py-1 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-semibold flex items-center space-x-1.5 transition-colors cursor-pointer"
            title="Download Matrix as CSV"
          >
            <Download className="w-3 h-3" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* FILTER & SEARCH TOOLBAR */}
      <div className="flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 bg-slate-50 dark:bg-[#070D1E] p-3 rounded-xl border border-slate-200/70 dark:border-slate-800 text-xs">
        {/* Search */}
        <div className="relative flex-1 min-w-[200px]">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Filter by gateway, country, or currency (e.g. NGN, ZAR)..."
            className="w-full pl-9 pr-3 py-1.5 bg-white dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700 text-xs text-slate-800 dark:text-slate-200 placeholder:text-slate-400 focus:outline-hidden focus:border-[#0F4C81]"
          />
        </div>

        {/* Segmented Filter Pills */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Region Filter */}
          <div className="inline-flex bg-slate-200/70 dark:bg-slate-800 p-0.5 rounded-lg text-[11px] font-bold">
            <button
              onClick={() => setRegionFilter('all')}
              className={`px-2.5 py-1 rounded-md transition-all cursor-pointer ${
                regionFilter === 'all'
                  ? 'bg-white dark:bg-[#0F4C81] text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              All Rails
            </button>
            <button
              onClick={() => setRegionFilter('africa')}
              className={`px-2.5 py-1 rounded-md transition-all flex items-center space-x-1 cursor-pointer ${
                regionFilter === 'africa'
                  ? 'bg-white dark:bg-[#0F4C81] text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <span>🌍</span>
              <span>Africa</span>
            </button>
            <button
              onClick={() => setRegionFilter('global')}
              className={`px-2.5 py-1 rounded-md transition-all flex items-center space-x-1 cursor-pointer ${
                regionFilter === 'global'
                  ? 'bg-white dark:bg-[#0F4C81] text-slate-900 dark:text-white shadow-2xs'
                  : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
              }`}
            >
              <span>🌐</span>
              <span>Global</span>
            </button>
          </div>

          {/* Connection Status Filter */}
          <button
            onClick={() => setConnectionFilter(connectionFilter === 'all' ? 'connected' : 'all')}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold border transition-colors flex items-center space-x-1 cursor-pointer ${
              connectionFilter === 'connected'
                ? 'bg-[#84CC16]/20 border-[#84CC16] text-[#0F172A] dark:text-lime-300'
                : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-400 hover:bg-slate-100'
            }`}
          >
            <span className={`w-2 h-2 rounded-full ${connectionFilter === 'connected' ? 'bg-[#84CC16]' : 'bg-slate-400'}`} />
            <span>Connected Only</span>
          </button>
        </div>
      </div>

      {/* LEGEND BAR */}
      <div className="flex flex-wrap items-center justify-between gap-3 text-xs px-1 text-slate-600 dark:text-slate-400">
        <div className="flex flex-wrap items-center gap-4">
          <span className="font-bold text-slate-700 dark:text-slate-300 text-[11px]">Matrix Legend:</span>
          
          {/* Available Checkmark */}
          <div className="flex items-center space-x-1.5">
            <span className="w-5 h-5 rounded-md bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-400 flex items-center justify-center">
              <Check className="w-3.5 h-3.5 stroke-[2.5]" />
            </span>
            <span className="text-[11px] font-medium">Available (Native Support)</span>
          </div>

          {/* Config Required Icon */}
          <div className="flex items-center space-x-1.5">
            <span className="w-5 h-5 rounded-md bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-400 flex items-center justify-center">
              <Sliders className="w-3 h-3" />
            </span>
            <span className="text-[11px] font-medium">
              Configuration Required <span className="text-slate-400">(Click to setup)</span>
            </span>
          </div>

          {/* Unsupported */}
          <div className="flex items-center space-x-1.5">
            <span className="w-5 h-5 rounded-md bg-slate-100 dark:bg-slate-800 text-slate-400 flex items-center justify-center font-mono">
              —
            </span>
            <span className="text-[11px] font-medium">Not Supported on Rail</span>
          </div>
        </div>

        <div className="text-[11px] text-slate-400 font-mono">
          Showing {filteredRows.length} of {matrixData.length} Gateway Adapters
        </div>
      </div>

      {/* MATRIX TABLE */}
      <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs">
        <table className="w-full text-left text-xs border-collapse">
          {/* Table Header */}
          <thead className="bg-slate-100/80 dark:bg-[#070D1E] text-slate-700 dark:text-slate-300 text-[11px] font-bold border-b border-slate-200 dark:border-slate-800">
            <tr>
              <th className="py-3 px-3.5 min-w-[190px] sticky left-0 bg-slate-100/95 dark:bg-[#070D1E] z-10">
                Gateway Adapter
              </th>
              {CAPABILITY_CONFIG.map((cap) => {
                const Icon = cap.icon;
                return (
                  <th
                    key={cap.id}
                    className="py-3 px-2.5 text-center min-w-[105px]"
                    title={cap.description}
                  >
                    <div className="flex flex-col items-center justify-center space-y-1">
                      <div className="w-6 h-6 rounded-lg bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 flex items-center justify-center text-[#0F4C81] dark:text-blue-300 shadow-2xs">
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <span className="font-extrabold text-[11px] whitespace-nowrap">
                        {cap.shortLabel}
                      </span>
                    </div>
                  </th>
                );
              })}
              <th className="py-3 px-3.5 text-right min-w-[120px]">
                Status & Mode
              </th>
            </tr>
          </thead>

          {/* Table Body */}
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 bg-white dark:bg-slate-900 text-[11px]">
            {filteredRows.length === 0 ? (
              <tr>
                <td colSpan={9} className="py-12 text-center text-slate-400">
                  <p className="font-semibold">No payment gateways matched your filter criteria.</p>
                  <button
                    onClick={() => {
                      setSearchQuery('');
                      setRegionFilter('all');
                      setConnectionFilter('all');
                      setCapabilityFilter('all');
                    }}
                    className="mt-2 text-xs text-[#0F4C81] dark:text-blue-400 font-bold hover:underline"
                  >
                    Reset all filters
                  </button>
                </td>
              </tr>
            ) : (
              filteredRows.map((row) => (
                <tr
                  key={row.id}
                  className="hover:bg-slate-50/70 dark:hover:bg-slate-800/50 transition-colors group"
                >
                  {/* Gateway Info Column */}
                  <td className="py-3 px-3.5 sticky left-0 bg-white dark:bg-slate-900 group-hover:bg-slate-50 dark:group-hover:bg-slate-800/80 z-10 border-r border-slate-100 dark:border-slate-800/80 shadow-[2px_0_4px_-2px_rgba(0,0,0,0.05)]">
                    <div className="flex items-center space-x-2.5">
                      <span className="text-xl leading-none">{row.flag}</span>
                      <div className="min-w-0">
                        <div className="flex items-center space-x-1.5">
                          <span className="font-black text-xs text-slate-900 dark:text-white truncate">
                            {row.name}
                          </span>
                          <span
                            className={`text-[9px] px-1.5 py-0.2 rounded font-bold uppercase ${
                              row.region === 'africa'
                                ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300'
                                : 'bg-blue-50 dark:bg-blue-950/60 text-blue-700 dark:text-blue-300'
                            }`}
                          >
                            {row.region}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-400 truncate max-w-[170px]">
                          {row.country}
                        </p>
                      </div>
                    </div>
                  </td>

                  {/* 7 Capability Cells */}
                  {CAPABILITY_CONFIG.map((cap) => {
                    const detail = row.capabilities[cap.id];
                    return (
                      <td key={cap.id} className="py-2.5 px-2 text-center align-middle">
                        {detail.status === 'available' ? (
                          /* AVAILABLE (CHECKMARK) */
                          <div className="inline-flex flex-col items-center group/cell">
                            <button
                              onClick={() =>
                                setActiveConfigTarget({
                                  gateway: row,
                                  capability: cap.id,
                                  detail,
                                })
                              }
                              className="w-7 h-7 rounded-lg bg-emerald-50 dark:bg-emerald-950/70 border border-emerald-200 dark:border-emerald-800 text-emerald-600 dark:text-emerald-400 flex items-center justify-center hover:scale-110 hover:shadow-xs transition-all cursor-pointer"
                              title={`${row.name} • ${cap.label}: Available\n${detail.note}`}
                            >
                              <Check className="w-4 h-4 stroke-[2.5]" />
                            </button>
                            <span className="text-[9px] font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                              Ready
                            </span>
                          </div>
                        ) : detail.status === 'config_required' ? (
                          /* CONFIG REQUIRED (CONFIGURATION ICON) */
                          <div className="inline-flex flex-col items-center group/cell">
                            <button
                              onClick={() =>
                                setActiveConfigTarget({
                                  gateway: row,
                                  capability: cap.id,
                                  detail,
                                })
                              }
                              className="w-7 h-7 rounded-lg bg-amber-50 dark:bg-amber-950/70 border border-amber-300 dark:border-amber-700 text-amber-600 dark:text-amber-400 flex items-center justify-center hover:scale-110 hover:shadow-xs transition-all animate-pulse hover:animate-none cursor-pointer"
                              title={`${row.name} • ${cap.label}: Configuration Required (Click to configure)\n${detail.note}`}
                            >
                              <Sliders className="w-3.5 h-3.5" />
                            </button>
                            <span className="text-[9px] font-bold text-amber-600 dark:text-amber-400 mt-0.5">
                              Setup
                            </span>
                          </div>
                        ) : (
                          /* NOT SUPPORTED (MINUS / DASH) */
                          <div className="inline-flex flex-col items-center">
                            <div
                              className="w-7 h-7 rounded-lg bg-slate-50 dark:bg-slate-800/40 text-slate-300 dark:text-slate-600 flex items-center justify-center font-mono"
                              title={`${row.name} • ${cap.label}: Not supported on this rail`}
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </div>
                            <span className="text-[9px] text-slate-400 dark:text-slate-600 mt-0.5">
                              —
                            </span>
                          </div>
                        )}
                      </td>
                    );
                  })}

                  {/* Actions & Connection Column */}
                  <td className="py-2.5 px-3.5 text-right align-middle">
                    <div className="flex flex-col items-end space-y-1">
                      <div className="flex items-center space-x-1.5">
                        <span
                          className={`w-2 h-2 rounded-full ${
                            row.connected ? 'bg-emerald-500 animate-pulse' : 'bg-slate-400'
                          }`}
                        />
                        <span className="font-bold text-[10px] text-slate-700 dark:text-slate-300">
                          {row.connected ? 'Active' : 'Standby'}
                        </span>
                        <span
                          className={`px-1.5 py-0.2 rounded font-mono text-[9px] uppercase font-bold ${
                            row.mode === 'live'
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                              : 'bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                          }`}
                        >
                          {row.mode}
                        </span>
                      </div>

                      {/* Quick Connect / Toggle */}
                      {onToggleGateway && (
                        <button
                          onClick={() => onToggleGateway(row.id)}
                          className={`text-[10px] font-bold hover:underline transition-colors ${
                            row.connected
                              ? 'text-rose-600 dark:text-rose-400'
                              : 'text-[#0F4C81] dark:text-blue-400'
                          }`}
                        >
                          {row.connected ? 'Disconnect Rail' : 'Connect Adapter'}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* MATRIX STATS FOOTER */}
      <div className="p-3 bg-slate-50 dark:bg-[#070D1E] rounded-xl border border-slate-200/60 dark:border-slate-800 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs text-slate-500">
        <div className="flex items-center space-x-2">
          <div className="w-2 h-2 rounded-full bg-[#84CC16]" />
          <span className="font-medium">
            Dynamic Intelligent Routing: Transactions automatically cascade to the next available rail if primary gateway experiences latency.
          </span>
        </div>
        <div className="font-mono text-[11px] text-slate-400">
          Uptime SLA: 99.95% Multi-Cloud
        </div>
      </div>

      {/* INTERACTIVE FEATURE CONFIGURATION MODAL / DRAWER */}
      {activeConfigTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-xs animate-in fade-in duration-200"
          onClick={() => setActiveConfigTarget(null)}
        >
          <div
            className="w-full max-w-md bg-white dark:bg-[#0B1528] rounded-2xl shadow-2xl border border-slate-200 dark:border-blue-900/50 p-5 space-y-4 animate-in zoom-in-95 duration-150"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-xl bg-blue-50 dark:bg-blue-900/40 text-[#0F4C81] dark:text-blue-300 flex items-center justify-center font-bold">
                  {React.createElement(
                    CAPABILITY_CONFIG.find((c) => c.id === activeConfigTarget.capability)?.icon || Settings,
                    { className: 'w-4 h-4' }
                  )}
                </div>
                <div>
                  <h4 className="font-black text-sm text-slate-900 dark:text-white">
                    {CAPABILITY_CONFIG.find((c) => c.id === activeConfigTarget.capability)?.label}
                  </h4>
                  <p className="text-[11px] text-slate-500">
                    {activeConfigTarget.gateway.name} ({activeConfigTarget.gateway.country})
                  </p>
                </div>
              </div>

              <button
                onClick={() => setActiveConfigTarget(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Capability Status Banner */}
            <div
              className={`p-3 rounded-xl border text-xs flex items-center justify-between ${
                activeConfigTarget.detail.status === 'available'
                  ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-200 dark:border-emerald-800 text-emerald-800 dark:text-emerald-300'
                  : activeConfigTarget.detail.status === 'config_required'
                  ? 'bg-amber-50 dark:bg-amber-950/40 border-amber-200 dark:border-amber-800 text-amber-800 dark:text-amber-300'
                  : 'bg-slate-50 dark:bg-slate-800 border-slate-200 text-slate-600'
              }`}
            >
              <div className="flex items-center space-x-2">
                {activeConfigTarget.detail.status === 'available' ? (
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                ) : (
                  <Sliders className="w-4 h-4 text-amber-600 dark:text-amber-400" />
                )}
                <span className="font-bold capitalize">
                  Status: {activeConfigTarget.detail.status.replace('_', ' ')}
                </span>
              </div>
              <span className="text-[10px] font-mono uppercase font-semibold">
                {activeConfigTarget.gateway.mode.toUpperCase()} MODE
              </span>
            </div>

            {/* Description & Technical Notes */}
            <div className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
              <div>
                <span className="font-bold text-slate-900 dark:text-white block mb-0.5">
                  Specification:
                </span>
                <p className="bg-slate-50 dark:bg-slate-800/60 p-2.5 rounded-lg border border-slate-100 dark:border-slate-800 font-mono text-[11px] text-slate-700 dark:text-slate-300">
                  {activeConfigTarget.detail.note}
                </p>
              </div>

              {activeConfigTarget.detail.configHint && (
                <div>
                  <span className="font-bold text-slate-900 dark:text-white block mb-0.5">
                    Required Configuration:
                  </span>
                  <div className="p-2.5 rounded-lg bg-amber-500/10 border border-amber-500/20 text-amber-800 dark:text-amber-300 text-[11px] flex items-start space-x-2">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0 mt-0.5 text-amber-600" />
                    <span>{activeConfigTarget.detail.configHint}</span>
                  </div>
                </div>
              )}

              {/* Sample Webhook / Key details */}
              <div className="space-y-1 pt-1">
                <div className="flex justify-between text-[11px] text-slate-500">
                  <span>Webhook Receiver:</span>
                  <span className="font-mono text-slate-800 dark:text-slate-200">
                    https://api.msmebooks.com/v1/webhooks/{activeConfigTarget.gateway.id}
                  </span>
                </div>
                <div className="flex justify-between text-[11px] text-slate-500">
                  <span>Encryption Protocol:</span>
                  <span className="font-mono text-emerald-600 dark:text-emerald-400">
                    HMAC-SHA256 Signed
                  </span>
                </div>
              </div>
            </div>

            {/* Modal Actions */}
            <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
              {activeConfigTarget.detail.docsUrl ? (
                <a
                  href={activeConfigTarget.detail.docsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-xs text-[#0F4C81] dark:text-blue-400 font-bold flex items-center space-x-1 hover:underline"
                >
                  <span>API Documentation</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              ) : (
                <span className="text-[10px] text-slate-400">Native Driver</span>
              )}

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setActiveConfigTarget(null)}
                  className="px-3 py-1.5 rounded-xl text-xs font-semibold text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Close
                </button>

                {activeConfigTarget.detail.status !== 'not_supported' && (
                  <button
                    onClick={() =>
                      handleToggleCapabilityStatus(
                        activeConfigTarget.gateway.id,
                        activeConfigTarget.capability
                      )
                    }
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold text-white transition-all shadow-xs cursor-pointer flex items-center space-x-1.5 ${
                      activeConfigTarget.detail.status === 'config_required'
                        ? 'bg-[#0F4C81] hover:bg-[#0c3c66]'
                        : 'bg-amber-600 hover:bg-amber-700'
                    }`}
                  >
                    <Sliders className="w-3 h-3" />
                    <span>
                      {activeConfigTarget.detail.status === 'config_required'
                        ? 'Simulate Complete Setup'
                        : 'Set to Config Required'}
                    </span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* TOAST CONFIRMATION */}
      {configToast && (
        <div className="fixed bottom-5 right-5 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-xl shadow-2xl border border-slate-700 text-xs font-bold flex items-center space-x-2 animate-in slide-in-from-bottom-3 duration-200">
          <CheckCircle2 className="w-4 h-4 text-[#84CC16]" />
          <span>{configToast}</span>
        </div>
      )}
    </div>
  );
};
