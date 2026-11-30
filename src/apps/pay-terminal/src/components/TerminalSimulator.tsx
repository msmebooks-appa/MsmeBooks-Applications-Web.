import React, { useState, useEffect } from 'react';
import {
  CreditCard,
  Wifi,
  WifiOff,
  Battery,
  BatteryCharging,
  Printer,
  Sparkles,
  QrCode,
  Smartphone,
  CheckCircle2,
  AlertCircle,
  Clock,
  Send,
  Copy,
  Receipt,
  RotateCcw,
  ShoppingBag,
  FileText,
  Users,
  Activity,
  ChevronRight,
  ArrowLeft,
  Share2,
  Check,
  Zap,
  Volume2,
  Coins,
  ShieldCheck,
  Tag,
  MessageSquare,
  Mail,
  Download,
  ExternalLink,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import {
  Transaction,
  InventoryItem,
  Invoice,
  PaymentMethod,
  GatewayId,
} from '../types';
import { useCurrency } from '../context/CurrencyContext';
import { useNetwork } from '../context/NetworkContext';
import { useLanguage } from '../context/LanguageContext';
import { CurrencySelector } from './CurrencySelector';
import { LanguageSelector } from './LanguageSelector';
import { ScanQRScanner, ReconciliationMeta } from './ScanQRScanner';
import { AFRICAN_BUSINESS_SCENARIOS, BusinessScenario } from './AfricanBusinessScenarios';

interface TerminalSimulatorProps {
  onTransactionCreated?: (tx: Transaction) => void;
  inventory: InventoryItem[];
  onDeductInventory?: (itemId: string, qty: number) => void;
  invoices: Invoice[];
  onUpdateInvoice?: (invId: string, paidAmount: number) => void;
  initialScenario?: BusinessScenario | null;
  onSelectScenario?: (scenario: BusinessScenario) => void;
  onBackToLanding?: () => void;
}

type TerminalScreen =
  | 'home'
  | 'accept_payment'
  | 'nfc_tap'
  | 'qr_scan'
  | 'bank_transfer'
  | 'payment_success'
  | 'receipt_view'
  | 'customer_facing'
  | 'payment_link'
  | 'invoices_list'
  | 'invoice_pay'
  | 'refund'
  | 'diagnostics'
  | 'new_sale';

export const TerminalSimulator: React.FC<TerminalSimulatorProps> = ({
  onTransactionCreated,
  inventory,
  onDeductInventory,
  invoices,
  onUpdateInvoice,
  initialScenario,
  onSelectScenario,
  onBackToLanding,
}) => {
  // Navigation inside terminal OS
  const [currentScreen, setCurrentScreen] = useState<TerminalScreen>('home');

  // Multi-Currency & Language Engines
  const { activeCurrency, formatAmount, formatDirect } = useCurrency();
  const { t } = useLanguage();

  const getPresetAmounts = (code: string): number[] => {
    switch (code) {
      case 'USD':
        return [10, 25, 50, 100];
      case 'GBP':
        return [10, 20, 50, 100];
      case 'EUR':
        return [10, 25, 50, 100];
      case 'GHS':
        return [50, 150, 300, 800];
      case 'ZAR':
        return [100, 250, 500, 1000];
      case 'UGX':
        return [20000, 50000, 100000, 250000];
      case 'ZiG':
        return [100, 250, 500, 1500];
      case 'KES':
        return [500, 1500, 2500, 7500];
      case 'RWF':
        return [5000, 15000, 25000, 75000];
      case 'TZS':
        return [10000, 30000, 50000, 150000];
      case 'EGP':
        return [200, 500, 1000, 2500];
      case 'CAD':
        return [15, 30, 60, 120];
      case 'AED':
        return [50, 100, 200, 500];
      case 'NGN':
      default:
        return [5000, 15000, 25000, 75000];
    }
  };

  const presetAmounts = getPresetAmounts(activeCurrency.code);
  const { isOnline, toggleSimulatedOffline, incrementOfflineQueue } = useNetwork();
  const isOffline = !isOnline;

  // Terminal state
  const [batteryLevel, setBatteryLevel] = useState(92);
  const [timeString, setTimeString] = useState('14:48');

  // Active payment state
  const [currentScenario, setCurrentScenario] = useState<BusinessScenario>(() => {
    return initialScenario || AFRICAN_BUSINESS_SCENARIOS[0];
  });
  const [photoModalOpen, setPhotoModalOpen] = useState(false);

  const [payAmount, setPayAmount] = useState<number>(() => {
    if (initialScenario) return initialScenario.sampleAmount;
    return getPresetAmounts(activeCurrency.code)[2];
  });

  const [selectedMethod, setSelectedMethod] = useState<PaymentMethod>('card');
  const [selectedGateway, setSelectedGateway] = useState<GatewayId>('paystack');
  const [customerName, setCustomerName] = useState(initialScenario?.customerName || 'Chioma Adeleke');
  const [customerPhone, setCustomerPhone] = useState('+2348031234567');

  const applyScenario = (sc: BusinessScenario) => {
    setCurrentScenario(sc);
    onSelectScenario?.(sc);
    setCustomerName(sc.customerName);
    setPayAmount(sc.sampleAmount);
    setReceiptPrinted(false);
    setCurrentScreen('home');

    if (sc.id === 'pharmacy') {
      setSelectedMethod('qr');
      setSelectedGateway('flutterwave');
    } else if (sc.id === 'restaurant') {
      setSelectedMethod('nfc');
      setSelectedGateway('flutterwave');
    } else if (sc.id === 'wholesale') {
      setSelectedMethod('bank_transfer');
      setSelectedGateway('paystack');
    } else if (sc.id === 'boutique') {
      setSelectedMethod('card');
      setSelectedGateway('paystack');
    } else if (sc.id === 'delivery') {
      setSelectedMethod('nfc');
      setSelectedGateway('flutterwave');
    } else {
      setSelectedMethod('card');
      setSelectedGateway('paystack');
    }
  };

  useEffect(() => {
    if (initialScenario) {
      applyScenario(initialScenario);
    }
  }, [initialScenario]);

  // Adjust payment amount preset when switching currency if no scenario active
  useEffect(() => {
    if (!currentScenario) {
      const presets = getPresetAmounts(activeCurrency.code);
      setPayAmount(presets[2]);
    }
  }, [activeCurrency.code, currentScenario]);

  const [activeTxId, setActiveTxId] = useState('MSB-2026-881205');
  const [isProcessing, setIsProcessing] = useState(false);
  const [receiptPrinted, setReceiptPrinted] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [scannedQRMeta, setScannedQRMeta] = useState<{
    provider: string;
    token: string;
    customerName: string;
    reconciliationMeta?: ReconciliationMeta;
  } | null>(null);

  // Cart for New Sale
  const [selectedProduct, setSelectedProduct] = useState<InventoryItem | null>(null);
  const [saleQty, setSaleQty] = useState(1);

  // Active Invoice to pay
  const [selectedInvoice, setSelectedInvoice] = useState<Invoice | null>(null);
  const [invoicePayAmount, setInvoicePayAmount] = useState<number>(150000);

  // Refund state
  const [refundTxId, setRefundTxId] = useState('MSB-2026-881204');
  const [refundReason, setRefundReason] = useState('Customer returned sealed product');
  const [refundSuccess, setRefundSuccess] = useState(false);

  // Diagnostics test runner
  const [isRunningDiag, setIsRunningDiag] = useState(false);
  const [diagResults, setDiagResults] = useState<{ [key: string]: 'passed' | 'testing' | 'pending' }>({
    nfc: 'passed',
    chip: 'passed',
    printer: 'passed',
    optical_scanner: 'passed',
    wifi: 'passed',
    sim: 'passed',
    gateway: 'passed',
    security: 'passed',
  });

  // Clock tick
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setTimeString(
        now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      );
    };
    updateTime();
    const interval = setInterval(updateTime, 30000);
    return () => clearInterval(interval);
  }, []);

  // Smart Routing Engine computation based on amount and method
  const getSmartRoutingRecommendation = (
    method: PaymentMethod,
    amount: number
  ): { gateway: GatewayId; name: string; reason: string } => {
    if (method === 'mobile_money') {
      return {
        gateway: 'mpesa',
        name: 'M-Pesa / Flutterwave',
        reason: 'Direct East African mobile money rail',
      };
    }
    if (method === 'bank_transfer') {
      return {
        gateway: 'flutterwave',
        name: 'Flutterwave Virtual Accounts',
        reason: 'Instant 99.6% NIP settlement verification',
      };
    }
    if (method === 'qr') {
      return {
        gateway: 'paystack',
        name: 'Paystack NQR',
        reason: 'Instant interbank QR webhook clearance',
      };
    }
    if (amount > 300000) {
      return {
        gateway: 'flutterwave',
        name: 'Flutterwave High-Ticket Switch',
        reason: 'Reduced flat-fee cap for wholesale volume',
      };
    }
    return {
      gateway: 'paystack',
      name: 'Paystack Card Rail',
      reason: '99.2% local card authorization success rate',
    };
  };

  const smartRec = getSmartRoutingRecommendation(selectedMethod, payAmount);

  // Execute Payment
  const handleConfirmPayment = (overrides?: {
    amount?: number;
    customerName?: string;
    customerPhone?: string;
    method?: PaymentMethod;
    notes?: string;
    accountingRef?: string;
    gateway?: GatewayId;
  }) => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      const generatedId = `MSB-2026-${Math.floor(100000 + Math.random() * 900000)}`;
      setActiveTxId(generatedId);

      const finalAmount = overrides?.amount ?? payAmount;
      const finalCustomer = overrides?.customerName ?? customerName ?? 'Walk-in Customer';
      const finalPhone = overrides?.customerPhone ?? customerPhone;
      const finalMethod = overrides?.method ?? selectedMethod;
      const finalGateway = overrides?.gateway ?? selectedGateway;
      const finalAccountingRef =
        overrides?.accountingRef ?? `REV-2026-${Math.floor(1000 + Math.random() * 9000)}`;

      // Trigger Confetti
      try {
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.6 },
          colors: ['#0F4C81', '#84CC16', '#FFFFFF'],
        });
      } catch {
        // Safe fallback
      }

      // Record transaction
      const newTx: Transaction = {
        id: generatedId,
        amount: finalAmount,
        currency: activeCurrency.code,
        customerName: finalCustomer,
        customerPhone: finalPhone,
        date: new Date().toISOString().replace('T', ' ').substring(0, 16),
        gateway: finalGateway,
        paymentMethod: finalMethod,
        terminalId: currentScenario ? `TERM-${currentScenario.id.toUpperCase()}-01` : 'TERM-LG-01',
        branch: currentScenario ? `${currentScenario.city}` : 'Lagos (Victoria Island)',
        cashier: currentScenario ? currentScenario.agentName : 'Amina Bello',
        status: 'successful',
        settlementStatus: 'settled',
        fee: Math.round(finalAmount * 0.015),
        accountingRef: finalAccountingRef,
        inventorySynced: true,
        items: selectedProduct
          ? [{ name: selectedProduct.name, qty: saleQty, price: selectedProduct.price }]
          : currentScenario?.sampleItems
          ? currentScenario.sampleItems
          : [
              {
                name: overrides?.notes || (finalMethod === 'qr' ? 'Customer QR Payment' : 'Retail In-Store Purchase'),
                qty: 1,
                price: finalAmount,
              },
            ],
        riskScore: 5,
      };

      if (onTransactionCreated) {
        onTransactionCreated(newTx);
      }

      if (isOffline) {
        incrementOfflineQueue(1);
      }

      if (selectedProduct && onDeductInventory) {
        onDeductInventory(selectedProduct.id, saleQty);
      }

      if (selectedInvoice && onUpdateInvoice) {
        onUpdateInvoice(selectedInvoice.id, finalAmount);
      }

      setCurrentScreen('payment_success');
    }, 1500);
  };

  const runFullDiagnostics = () => {
    setIsRunningDiag(true);
    setDiagResults({
      nfc: 'testing',
      chip: 'testing',
      printer: 'testing',
      optical_scanner: 'testing',
      wifi: 'testing',
      sim: 'testing',
      gateway: 'testing',
      security: 'testing',
    });

    setTimeout(() => {
      setDiagResults({
        nfc: 'passed',
        chip: 'passed',
        printer: 'passed',
        optical_scanner: 'passed',
        wifi: isOffline ? 'pending' : 'passed',
        sim: 'passed',
        gateway: isOffline ? 'pending' : 'passed',
        security: 'passed',
      });
      setIsRunningDiag(false);
    }, 1800);
  };

  return (
    <div className="py-10 bg-slate-100 dark:bg-slate-950 min-h-[85vh] flex flex-col items-center justify-center px-4 transition-colors">
      {/* Top simulator toolbar with Back to Landing Page */}
      <div className="w-full max-w-xl mb-4 flex flex-wrap items-center justify-between gap-2 bg-white dark:bg-slate-900 px-4 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="flex items-center gap-2.5">
          {onBackToLanding && (
            <button
              type="button"
              id="sim-back-to-landing"
              onClick={onBackToLanding}
              aria-label="Back to Landing Page"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#0F4C81] hover:bg-[#0A3861] text-white text-xs font-bold shadow-xs transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#84CC16]" />
              <span>Back</span>
            </button>
          )}
          <span className="text-xs font-bold text-[#0F4C81] dark:text-blue-400 flex items-center">
            <Smartphone className="w-3.5 h-3.5 mr-1 text-[#84CC16]" />
            Simulator Controls
          </span>
        </div>

        <div className="flex items-center space-x-2">
          {/* Offline Toggle */}
          <button
            id="sim-offline-toggle"
            onClick={toggleSimulatedOffline}
            className={`px-2.5 py-1 rounded-lg text-[11px] font-bold flex items-center space-x-1 transition-colors ${
              isOffline
                ? 'bg-amber-100 text-amber-900 border border-amber-300'
                : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
            }`}
          >
            {isOffline ? <WifiOff className="w-3 h-3 text-amber-600" /> : <Wifi className="w-3 h-3 text-emerald-600" />}
            <span>{isOffline ? 'Offline Mode' : 'Online (4G/Wi-Fi)'}</span>
          </button>

          {/* Quick Reset */}
          <button
            onClick={() => {
              setCurrentScreen('home');
              setReceiptPrinted(false);
            }}
            className="p-1.5 text-slate-500 hover:text-slate-700 dark:hover:text-slate-300 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
            title="Return to Home"
          >
            <RotateCcw className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* AFRICAN BUSINESS SCENARIO SWITCHER RIBBON */}
      <div className="w-full max-w-xl mb-4 bg-white dark:bg-slate-900 rounded-2xl p-3 border border-slate-200 dark:border-slate-800 shadow-xs">
        <div className="flex items-center justify-between pb-2 mb-2 border-b border-slate-100 dark:border-slate-800">
          <div className="flex items-center space-x-1.5">
            <span className="text-xs font-black text-[#0F4C81] dark:text-blue-400">
              Live African Scenarios
            </span>
            <span className="text-[9px] font-bold bg-[#84CC16] text-[#0F172A] px-1.5 py-0.2 rounded">
              {currentScenario.flag} {currentScenario.city.split('(')[0].trim()}
            </span>
          </div>

          <div className="flex items-center gap-2">
            {onBackToLanding && (
              <button
                type="button"
                onClick={onBackToLanding}
                aria-label="Back to Landing Page"
                className="text-[11px] font-bold text-slate-600 dark:text-slate-300 hover:text-[#0F4C81] dark:hover:text-[#84CC16] inline-flex items-center gap-1 cursor-pointer"
              >
                <ArrowLeft className="w-3 h-3" />
                <span>Back</span>
              </button>
            )}
            <button
              onClick={() => setPhotoModalOpen(true)}
              className="text-[11px] font-bold text-[#0F4C81] dark:text-blue-400 hover:underline flex items-center space-x-1 cursor-pointer"
            >
              <span>View Real Business Photo</span>
              <ExternalLink className="w-3 h-3 text-[#84CC16]" />
            </button>
          </div>
        </div>

        {/* 6 Business Selector Buttons */}
        <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
          {AFRICAN_BUSINESS_SCENARIOS.map((sc) => {
            const isSelected = currentScenario.id === sc.id;
            return (
              <button
                key={sc.id}
                id={`term-scenario-btn-${sc.id}`}
                onClick={() => applyScenario(sc)}
                className={`p-1.5 rounded-xl text-center border transition-all flex flex-col items-center justify-between ${
                  isSelected
                    ? 'bg-[#0F4C81] text-white border-[#0F4C81] shadow-xs ring-2 ring-[#0F4C81]/30'
                    : 'bg-slate-50 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                }`}
                title={`${sc.businessName} - ${sc.city}`}
              >
                <img
                  src={sc.image}
                  alt={sc.businessName}
                  className="w-full h-9 rounded-md object-cover mb-1 border border-white/20"
                />
                <span className="text-[10px] font-bold truncate w-full leading-tight">
                  {sc.flag} {sc.industry.split('&')[0].trim()}
                </span>
                <span className={`text-[8px] font-mono mt-0.5 ${isSelected ? 'text-lime-300' : 'text-slate-400'}`}>
                  {sc.currency} {sc.sampleAmount > 9999 ? `${Math.round(sc.sampleAmount / 1000)}k` : sc.sampleAmount}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* PHYSICAL HARDWARE CHASSIS */}
      <div className="relative w-full max-w-[420px] bg-slate-900 border-[6px] border-slate-800 rounded-[44px] p-4 shadow-2xl transition-all">
        {/* TOP HARDWARE HEAD: THERMAL PRINTER SLOT & NFC LOGO */}
        <div className="bg-slate-950 rounded-t-[28px] p-3 border-b border-slate-800 flex flex-col items-center">
          {/* Thermal Paper Feeding Slot */}
          <div className="w-44 h-1.5 bg-slate-800 rounded-full mb-2 flex items-center justify-center relative">
            {receiptPrinted && (
              <div className="absolute -top-1 w-24 h-2 bg-white rounded-t shadow-xs animate-bounce"></div>
            )}
          </div>

          <div className="w-full flex items-center justify-between px-2 text-[10px] text-slate-400">
            <div className="flex items-center space-x-1.5">
              <div className="w-2 h-2 rounded-full bg-[#84CC16] animate-pulse"></div>
              <span className="font-bold tracking-wider text-slate-300 uppercase">
                MSMEBOOKS PAY {currentScenario.terminalVariant.toUpperCase()}
              </span>
            </div>
            <div className="flex items-center space-x-2">
              <span className="text-[9px] bg-slate-800 px-1.5 py-0.5 rounded text-slate-400 font-mono">
                {currentScenario.flag} {currentScenario.id.toUpperCase()}-01
              </span>
              <span className="text-slate-400 text-[10px]">
                {currentScenario.city.split('(')[0].trim()}
              </span>
            </div>
          </div>
        </div>

        {/* TERMINAL SCREEN CONTAINER */}
        <div className="bg-white dark:bg-slate-900 rounded-[22px] p-4 text-slate-900 dark:text-white shadow-inner min-h-[580px] flex flex-col justify-between overflow-hidden relative border border-slate-200 dark:border-slate-800">
          {/* STATUS BAR */}
          <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800 text-[11px] font-semibold text-slate-600 dark:text-slate-400">
            <div className="flex items-center space-x-1.5">
              <span>{timeString}</span>
              {isOffline ? (
                <span className="text-amber-600 dark:text-amber-400 flex items-center text-[10px]">
                  <WifiOff className="w-3 h-3 mr-0.5" />
                  Offline
                </span>
              ) : (
                <span className="text-emerald-600 dark:text-emerald-400 flex items-center text-[10px]">
                  <Wifi className="w-3 h-3 mr-0.5 text-[#84CC16]" />
                  4G LTE
                </span>
              )}
            </div>

            <div className="flex items-center space-x-1.5">
              <LanguageSelector variant="compact" />
              <CurrencySelector variant="compact" />
              <div className="flex items-center space-x-1">
                <Printer className="w-3 h-3 text-slate-500" />
                <span className="text-[10px]">Paper 82%</span>
              </div>
              <div className="flex items-center space-x-1">
                <Battery className="w-3.5 h-3.5 text-emerald-500" />
                <span className="text-[10px]">{batteryLevel}%</span>
              </div>
            </div>
          </div>

          {/* OFFLINE BANNER (Section 21) */}
          {isOffline && (
            <div className="bg-amber-500 text-slate-950 px-3 py-1.5 -mx-4 -mt-1 text-center text-xs font-bold flex items-center justify-center space-x-1 shadow-sm">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" />
              <span>Offline Mode: Local queue active (Up to {formatAmount(100000)})</span>
            </div>
          )}

          {/* SCREEN 1: TERMINAL HOME SCREEN (Section 6) */}
          {currentScreen === 'home' && (
            <div className="flex-1 py-2 flex flex-col justify-between">
              {/* Header Greeting */}
              <div>
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-sm font-extrabold text-[#0F4C81] dark:text-blue-400">
                      {currentScenario ? currentScenario.businessName : 'MegaMart Grand Supermarket'}
                    </h2>
                    <p className="text-[11px] text-slate-500">
                      {currentScenario ? `${currentScenario.agentRole} • ${currentScenario.agentName}` : 'Register #01 • Cashier Amina Bello'}
                    </p>
                  </div>
                  <button
                    onClick={() => setCurrentScreen('diagnostics')}
                    className="p-1.5 bg-slate-100 dark:bg-slate-800 rounded-lg text-slate-600 dark:text-slate-300 hover:text-[#0F4C81]"
                    title="Device Diagnostics"
                  >
                    <Activity className="w-4 h-4 text-[#84CC16]" />
                  </button>
                </div>

                {/* Today's Sales Box */}
                <div className="mt-3 p-3.5 rounded-2xl bg-gradient-to-br from-[#0F4C81] to-[#0A2540] text-white shadow-md">
                  <div className="flex items-center justify-between text-[11px] text-slate-300">
                    <span>Today&apos;s Sales Volume</span>
                    <span className="bg-[#84CC16] text-[#0F172A] font-extrabold px-1.5 py-0.5 rounded text-[10px]">
                      LIVE
                    </span>
                  </div>
                  <div className="mt-1 flex items-baseline justify-between">
                    <p className="text-3xl font-black tracking-tight text-white">{formatAmount(485750)}</p>
                    <span className="text-xs text-emerald-300 font-bold">128 Payments</span>
                  </div>

                  <div className="grid grid-cols-3 gap-2 mt-3 pt-2.5 border-t border-blue-400/20 text-center">
                    <div>
                      <p className="text-[9px] text-slate-300 uppercase">Successful</p>
                      <p className="text-xs font-bold text-emerald-400">124</p>
                    </div>
                    <div>
                      <p className="text-[9px] text-slate-300 uppercase">Pending</p>
                      <p className="text-xs font-bold text-amber-400">3</p>
                    </div>
                    <div>
                      <p className="text-[9px] text-slate-300 uppercase">Refunds</p>
                      <p className="text-xs font-bold text-rose-300">1</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* HERO PRIMARY ACTION: PROMINENT ACCEPT PAYMENT & SCAN QR BUTTONS */}
              <div className="grid grid-cols-2 gap-2 my-3">
                <button
                  id="term-hero-accept-payment-btn"
                  onClick={() => {
                    setPayAmount(25000);
                    setSelectedMethod('card');
                    setCurrentScreen('accept_payment');
                  }}
                  className="py-3 px-2 rounded-2xl bg-[#84CC16] hover:bg-[#74b810] text-[#0F172A] font-black text-xs shadow-md hover:shadow-lg transition-all flex items-center justify-center space-x-1.5 border-2 border-lime-300"
                >
                  <CreditCard className="w-4 h-4 shrink-0" />
                  <span>{t('pos.accept_payment', 'Accept Payment')}</span>
                </button>

                <button
                  id="term-hero-scan-qr-btn"
                  onClick={() => {
                    setSelectedMethod('qr');
                    setCurrentScreen('qr_scan');
                  }}
                  className="py-3 px-2 rounded-2xl bg-[#0F4C81] hover:bg-[#0B3B60] text-white font-black text-xs shadow-md hover:shadow-lg transition-all flex items-center justify-center space-x-1.5 border-2 border-blue-400"
                >
                  <QrCode className="w-4 h-4 text-[#84CC16] shrink-0" />
                  <span>{t('pos.scan_qr', 'Scan Customer QR')}</span>
                </button>
              </div>

              {/* PRIMARY ACTION GRID (Section 6) */}
              <div className="grid grid-cols-3 gap-2 text-center text-xs">
                <button
                  onClick={() => setCurrentScreen('new_sale')}
                  className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60 flex flex-col items-center transition-colors"
                >
                  <ShoppingBag className="w-4 h-4 text-[#0F4C81] dark:text-blue-400 mb-1" />
                  <span className="font-bold text-[11px]">New Sale</span>
                </button>

                <button
                  onClick={() => setCurrentScreen('payment_link')}
                  className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60 flex flex-col items-center transition-colors"
                >
                  <Share2 className="w-4 h-4 text-[#84CC16] mb-1" />
                  <span className="font-bold text-[11px]">Pay Link</span>
                </button>

                <button
                  onClick={() => setCurrentScreen('invoices_list')}
                  className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60 flex flex-col items-center transition-colors"
                >
                  <FileText className="w-4 h-4 text-[#0F4C81] dark:text-blue-400 mb-1" />
                  <span className="font-bold text-[11px]">Invoices</span>
                </button>

                <button
                  onClick={() => setCurrentScreen('refund')}
                  className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60 flex flex-col items-center transition-colors"
                >
                  <RotateCcw className="w-4 h-4 text-amber-500 mb-1" />
                  <span className="font-bold text-[11px]">Refund</span>
                </button>

                <button
                  onClick={() => setCurrentScreen('customer_facing')}
                  className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60 flex flex-col items-center transition-colors"
                >
                  <Users className="w-4 h-4 text-[#84CC16] mb-1" />
                  <span className="font-bold text-[11px]">Customer UI</span>
                </button>

                <button
                  onClick={() => setCurrentScreen('diagnostics')}
                  className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/80 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200/60 dark:border-slate-700/60 flex flex-col items-center transition-colors"
                >
                  <Activity className="w-4 h-4 text-[#0F4C81] dark:text-blue-400 mb-1" />
                  <span className="font-bold text-[11px]">Diagnostics</span>
                </button>
              </div>

              {/* Bottom Quick Status */}
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-[10px] text-slate-500">
                <span className="flex items-center text-emerald-600">
                  <CheckCircle2 className="w-3 h-3 mr-1 text-[#84CC16]" />
                  Smart Routing: Paystack / Flutterwave
                </span>
                <span className="font-mono">Sync OK</span>
              </div>
            </div>
          )}

          {/* SCREEN 2: ACCEPT PAYMENT FLOW (Section 7) */}
          {currentScreen === 'accept_payment' && (
            <div className="flex-1 py-1 flex flex-col justify-between">
              <div>
                <div className="flex items-center space-x-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                  <button
                    onClick={() => setCurrentScreen('home')}
                    className="p-1 text-slate-500 hover:text-slate-800 dark:hover:text-white"
                  >
                    <ArrowLeft className="w-4 h-4" />
                  </button>
                  <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">Accept Payment</h3>
                </div>

                {/* Step 1: Amount input / presets */}
                <div className="mt-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-slate-500 uppercase font-bold">Step 1: Enter Amount</span>
                    <CurrencySelector variant="compact" />
                  </div>
                  <div className="relative mt-1">
                    <span className="absolute left-3 top-2.5 text-xl font-bold text-slate-400">
                      {activeCurrency.symbol}
                    </span>
                    <input
                      type="number"
                      value={payAmount}
                      onChange={(e) => setPayAmount(Number(e.target.value) || 0)}
                      className="w-full pl-8 pr-3 py-2 text-2xl font-black text-[#0F4C81] dark:text-blue-400 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-hidden focus:ring-2 focus:ring-[#0F4C81]"
                    />
                  </div>

                  {/* Preset Amount Pills */}
                  <div className="grid grid-cols-4 gap-1.5 mt-2">
                    {presetAmounts.map((amt) => (
                      <button
                        key={amt}
                        onClick={() => setPayAmount(amt)}
                        className={`py-1 text-[11px] font-bold rounded-lg transition-colors ${
                          payAmount === amt
                            ? 'bg-[#0F4C81] text-white'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300'
                        }`}
                      >
                        {activeCurrency.symbol}{amt.toLocaleString()}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Step 2: Select Payment Method */}
                <div className="mt-4">
                  <span className="text-[10px] text-slate-500 uppercase font-bold">
                    Step 2: Select Payment Method
                  </span>
                  <div className="grid grid-cols-3 gap-1.5 mt-1.5 text-xs">
                    {[
                      { id: 'card', label: 'Card / Chip', icon: CreditCard },
                      { id: 'nfc', label: 'Tap to Pay', icon: Zap },
                      { id: 'qr', label: 'Scan Customer QR', icon: QrCode },
                      { id: 'bank_transfer', label: 'Bank Transfer', icon: Coins },
                      { id: 'mobile_money', label: 'Mobile Money', icon: Smartphone },
                      { id: 'payment_link', label: 'Pay Link', icon: Share2 },
                    ].map((m) => {
                      const Icon = m.icon;
                      const isSelected = selectedMethod === m.id;
                      return (
                        <button
                          key={m.id}
                          onClick={() => setSelectedMethod(m.id as PaymentMethod)}
                          className={`p-2 rounded-xl text-center flex flex-col items-center justify-center border transition-all ${
                            isSelected
                              ? 'border-[#84CC16] bg-[#84CC16]/15 text-[#0F172A] dark:text-white font-extrabold shadow-xs'
                              : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-800 text-slate-600 dark:text-slate-400'
                          }`}
                        >
                          <Icon className={`w-4 h-4 mb-1 ${isSelected ? 'text-[#0F4C81] dark:text-[#84CC16]' : ''}`} />
                          <span className="text-[10px]">{m.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Step 3: Smart Routing Recommendation (Section 4 & 7) */}
                <div className="mt-4 p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900 text-xs">
                  <div className="flex items-center justify-between">
                    <span className="flex items-center font-bold text-[#0F4C81] dark:text-blue-300 text-[11px]">
                      <Sparkles className="w-3.5 h-3.5 mr-1 text-[#84CC16]" />
                      Smart Routing Active
                    </span>
                    <span className="text-[9px] uppercase font-mono font-bold bg-[#84CC16] text-[#0F172A] px-1.5 py-0.5 rounded">
                      AUTO
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-700 dark:text-slate-300 mt-1">
                    Recommended Gateway: <strong className="text-[#0F4C81] dark:text-blue-300">{smartRec.name}</strong>
                  </p>
                  <p className="text-[10px] text-slate-500">{smartRec.reason}</p>
                </div>
              </div>

              {/* Bottom Action: Proceed to Pay */}
              <div className="mt-4 pt-2">
                <button
                  onClick={() => {
                    if (selectedMethod === 'nfc') {
                      setCurrentScreen('nfc_tap');
                    } else if (selectedMethod === 'qr') {
                      setCurrentScreen('qr_scan');
                    } else if (selectedMethod === 'bank_transfer') {
                      setCurrentScreen('bank_transfer');
                    } else if (selectedMethod === 'payment_link') {
                      setCurrentScreen('payment_link');
                    } else {
                      // Standard Card
                      handleConfirmPayment();
                    }
                  }}
                  disabled={isProcessing}
                  className="w-full py-3 rounded-xl bg-[#0F4C81] hover:bg-[#0B3B60] text-white font-bold text-sm shadow-md transition-all flex items-center justify-center space-x-2"
                >
                  {isProcessing ? (
                    <span>Connecting Gateway...</span>
                  ) : (
                    <>
                      <span>Charge {activeCurrency.symbol}{payAmount.toLocaleString()}</span>
                      <ChevronRight className="w-4 h-4 text-[#84CC16]" />
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* SCREEN 3: TAP / NFC PAYMENT (Section 8) */}
          {currentScreen === 'nfc_tap' && (
            <div className="flex-1 py-4 flex flex-col justify-between text-center">
              <div>
                <button
                  onClick={() => setCurrentScreen('accept_payment')}
                  className="self-start text-xs text-slate-500 hover:text-slate-800 flex items-center mb-4"
                >
                  <ArrowLeft className="w-3.5 h-3.5 mr-1" />
                  Cancel
                </button>

                <h3 className="text-xl font-extrabold text-[#0F4C81] dark:text-blue-400">Tap to Pay</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Ask your customer to tap their card, phone or wearable.
                </p>

                <p className="text-3xl font-black text-slate-900 dark:text-white mt-4">
                  {activeCurrency.symbol}{payAmount.toLocaleString()}
                </p>
              </div>

              {/* Animated Contactless Radar */}
              <div className="my-8 flex flex-col items-center justify-center">
                <div className="relative flex items-center justify-center">
                  <div className="absolute w-36 h-36 rounded-full bg-[#84CC16]/20 animate-ping"></div>
                  <div className="absolute w-28 h-28 rounded-full bg-[#0F4C81]/20 animate-pulse"></div>
                  <div className="w-20 h-20 rounded-full bg-gradient-to-br from-[#0F4C81] to-[#0A2540] flex items-center justify-center text-white shadow-xl relative z-10">
                    <Zap className="w-8 h-8 text-[#84CC16]" />
                  </div>
                </div>
                <p className="text-xs text-slate-600 dark:text-slate-400 mt-6 font-semibold animate-pulse">
                  Waiting for contactless card or device...
                </p>
              </div>

              {/* Simulated Tap Action */}
              <button
                id="sim-customer-tap-btn"
                onClick={() => handleConfirmPayment()}
                disabled={isProcessing}
                className="w-full py-3.5 rounded-xl bg-[#84CC16] hover:bg-[#74b810] text-[#0F172A] font-extrabold text-sm shadow-md transition-all flex items-center justify-center space-x-2"
              >
                <Zap className="w-4 h-4" />
                <span>Simulate Customer Tap Card</span>
              </button>
            </div>
          )}

          {/* SCREEN 4: QR PAYMENT & SCANNING INTERFACE (Scan QR Viewfinder) */}
          {currentScreen === 'qr_scan' && (
            <ScanQRScanner
              initialAmount={payAmount}
              onCancel={() => setCurrentScreen('accept_payment')}
              onConfirmCharge={({ scannedData, chargeAmount, walletProvider, reconciliationMeta }) => {
                setPayAmount(chargeAmount);
                setCustomerName(scannedData.customerName);
                if (scannedData.customerPhone) {
                  setCustomerPhone(scannedData.customerPhone);
                }
                setSelectedMethod('qr');
                setScannedQRMeta({
                  provider: walletProvider,
                  token: scannedData.tokenRef,
                  customerName: scannedData.customerName,
                  reconciliationMeta,
                });
                handleConfirmPayment({
                  amount: chargeAmount,
                  customerName: scannedData.customerName,
                  customerPhone: scannedData.customerPhone,
                  method: 'qr',
                  notes: `Customer QR (${walletProvider}) - ${scannedData.tokenRef} [Auth: ${reconciliationMeta.gatewayAuthRef}]`,
                  accountingRef: reconciliationMeta.glAccountingRef,
                });
              }}
              isProcessing={isProcessing}
            />
          )}

          {/* SCREEN 5: BANK TRANSFER (Virtual Account) */}
          {currentScreen === 'bank_transfer' && (
            <div className="flex-1 py-4 flex flex-col justify-between">
              <div>
                <button
                  onClick={() => setCurrentScreen('accept_payment')}
                  className="text-xs text-slate-500 hover:text-slate-800 flex items-center mb-2"
                >
                  <ArrowLeft className="w-3.5 h-3.5 mr-1" />
                  Cancel
                </button>

                <h3 className="text-xl font-extrabold text-[#0F4C81] dark:text-blue-400">Instant Bank Transfer</h3>
                <p className="text-xs text-slate-500">Pay to dynamic dedicated virtual account</p>

                <div className="my-4 p-4 rounded-2xl bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 space-y-2">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500">Bank Name</span>
                    <span className="font-bold text-slate-900 dark:text-white">Wema Bank / Providus</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500">Account Number</span>
                    <span className="font-mono font-black text-base text-[#0F4C81] dark:text-blue-400">
                      7829104821
                    </span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500">Account Name</span>
                    <span className="font-semibold text-slate-700 dark:text-slate-300">
                      MsmeBooks / ABC Store
                    </span>
                  </div>
                  <div className="pt-2 border-t border-slate-200 dark:border-slate-700 flex justify-between text-xs">
                    <span className="text-slate-500 font-bold">Exact Amount</span>
                    <span className="font-black text-sm text-[#0F172A] dark:text-white">
                      {activeCurrency.symbol}{payAmount.toLocaleString()}
                    </span>
                  </div>
                </div>

                <p className="text-center text-[11px] text-slate-500 animate-pulse">
                  Listening for incoming NIP credit alert via Flutterwave...
                </p>
              </div>

              <button
                onClick={() => handleConfirmPayment()}
                disabled={isProcessing}
                className="w-full py-3.5 rounded-xl bg-[#84CC16] hover:bg-[#74b810] text-[#0F172A] font-extrabold text-sm shadow-md transition-all flex items-center justify-center space-x-2"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Simulate Transfer Received</span>
              </button>
            </div>
          )}

          {/* SCREEN 6: PAYMENT SUCCESSFUL (Section 7 Step 5) */}
          {currentScreen === 'payment_success' && (
            <div className="flex-1 py-4 flex flex-col justify-between text-center">
              <div>
                <div className="w-16 h-16 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto mb-3 shadow-inner">
                  <CheckCircle2 className="w-10 h-10" />
                </div>

                <span className="text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                  Approved & Confirmed
                </span>
                <h3 className="text-2xl font-black text-slate-900 dark:text-white mt-1">Payment Successful</h3>
                <p className="text-3xl font-black text-[#0F4C81] dark:text-blue-400 mt-2">
                  {activeCurrency.symbol}{payAmount.toLocaleString()}
                </p>

                <div className="mt-4 p-3 bg-slate-50 dark:bg-slate-800 rounded-xl text-left text-xs space-y-1.5 border border-slate-200 dark:border-slate-700">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Gateway</span>
                    <span className="font-bold text-slate-800 dark:text-slate-200 uppercase">
                      {selectedGateway}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Transaction ID</span>
                    <span className="font-mono text-slate-800 dark:text-slate-200">{activeTxId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Payment Method</span>
                    <span className="font-medium text-slate-800 dark:text-slate-200 capitalize">
                      {scannedQRMeta ? `Customer QR (${scannedQRMeta.provider})` : selectedMethod.replace('_', ' ')}
                    </span>
                  </div>
                  {scannedQRMeta && (
                    <>
                      <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-semibold">
                        <span>Customer</span>
                        <span>{scannedQRMeta.customerName}</span>
                      </div>
                      <div className="flex justify-between text-slate-500">
                        <span>QR Token Ref</span>
                        <span className="font-mono text-[11px] text-slate-700 dark:text-slate-300">{scannedQRMeta.token}</span>
                      </div>
                      {scannedQRMeta.reconciliationMeta && (
                        <div className="pt-2 mt-2 border-t border-slate-200 dark:border-slate-700 text-[10px] space-y-1 font-mono">
                          <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-bold">
                            <span>4-Way Reconciliation</span>
                            <span>MATCHED (Zero Variance)</span>
                          </div>
                          <div className="flex justify-between text-slate-500">
                            <span>Gateway Auth</span>
                            <span className="text-slate-700 dark:text-slate-300">{scannedQRMeta.reconciliationMeta.gatewayAuthRef}</span>
                          </div>
                          <div className="flex justify-between text-slate-500">
                            <span>Settlement Batch</span>
                            <span className="text-slate-700 dark:text-slate-300">{scannedQRMeta.reconciliationMeta.settlementBatch}</span>
                          </div>
                          <div className="flex justify-between text-slate-500">
                            <span>GL Ledger Journal</span>
                            <span className="text-[#0F4C81] dark:text-blue-400 font-bold">{scannedQRMeta.reconciliationMeta.glAccountingRef}</span>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>

                {/* Automatic Lifecycle Synchronization Feedback (Section 7 & 12) */}
                <div className="mt-3 p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800 text-[11px] text-left text-emerald-800 dark:text-emerald-300 space-y-1">
                  <div className="flex items-center font-bold">
                    <Check className="w-3 h-3 mr-1.5 text-emerald-600" />
                    POS sales register updated
                  </div>
                  <div className="flex items-center font-bold">
                    <Check className="w-3 h-3 mr-1.5 text-emerald-600" />
                    Inventory deducted & cost calculated
                  </div>
                  <div className="flex items-center font-bold">
                    <Check className="w-3 h-3 mr-1.5 text-emerald-600" />
                    Accounting ledger (REV-2026) recorded
                  </div>
                  <div className="flex items-center font-bold">
                    <Check className="w-3 h-3 mr-1.5 text-emerald-600" />
                    Automatic settlement queue scheduled
                  </div>
                </div>
              </div>

              {/* Actions */}
              <div className="space-y-2 pt-3">
                <button
                  id="print-receipt-btn"
                  onClick={() => {
                    setReceiptPrinted(true);
                    setCurrentScreen('receipt_view');
                  }}
                  className="w-full py-3 rounded-xl bg-[#0F4C81] hover:bg-[#0B3B60] text-white font-bold text-xs shadow-sm flex items-center justify-center space-x-2"
                >
                  <Printer className="w-4 h-4 text-[#84CC16]" />
                  <span>Print Thermal Receipt</span>
                </button>

                <button
                  onClick={() => setCurrentScreen('home')}
                  className="w-full py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-xs hover:bg-slate-200"
                >
                  Done • Back to Home
                </button>
              </div>
            </div>
          )}

          {/* SCREEN 7: RECEIPT VIEW (Section 22) */}
          {currentScreen === 'receipt_view' && (
            <div className="flex-1 py-2 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-2 border-b border-slate-200 dark:border-slate-800">
                  <button
                    onClick={() => setCurrentScreen('home')}
                    className="text-xs text-slate-500 hover:text-slate-800 flex items-center"
                  >
                    <ArrowLeft className="w-3.5 h-3.5 mr-1" />
                    Back
                  </button>
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
                    Thermal Receipt Preview
                  </span>
                </div>

                {/* Printable Receipt Card */}
                <div className="mt-3 p-4 bg-amber-50/50 dark:bg-slate-800/80 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 font-mono text-[11px] text-slate-800 dark:text-slate-200 shadow-xs">
                  <div className="text-center pb-2 border-b border-dashed border-slate-300 dark:border-slate-700">
                    <p className="font-extrabold text-sm text-[#0F4C81] dark:text-blue-400">MsmeBooks PAY</p>
                    <p className="font-bold">{currentScenario ? currentScenario.businessName : 'MegaMart Grand Supermarket'}</p>
                    <p className="text-[10px] text-slate-500">{currentScenario ? `${currentScenario.city}, ${currentScenario.country}` : 'Plot 12 Victoria Island, Lagos'}</p>
                    <p className="text-[10px] text-slate-500">Official Merchant Terminal Receipt</p>
                  </div>

                  <div className="py-2 space-y-1 border-b border-dashed border-slate-300 dark:border-slate-700 text-[10px]">
                    <div className="flex justify-between">
                      <span>DATE: 2026-09-21 {timeString}</span>
                      <span>TERM: {currentScenario ? `${currentScenario.id.toUpperCase()}-01` : 'VI-01'}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>TX ID: {activeTxId}</span>
                      <span>AGENT: {currentScenario ? currentScenario.agentName.split(' ')[0] : 'Amina'}</span>
                    </div>
                    {currentScenario && (
                      <div className="flex justify-between text-slate-500">
                        <span>CUSTOMER:</span>
                        <span>{customerName}</span>
                      </div>
                    )}
                  </div>

                  {/* Items */}
                  <div className="py-2 space-y-1 border-b border-dashed border-slate-300 dark:border-slate-700">
                    <div className="flex justify-between font-bold">
                      <span>Item</span>
                      <span>Amount</span>
                    </div>
                    {selectedProduct ? (
                      <div className="flex justify-between text-[10px]">
                        <span>{selectedProduct.name} x{saleQty}</span>
                        <span>{activeCurrency.symbol}{payAmount.toLocaleString()}</span>
                      </div>
                    ) : currentScenario?.sampleItems ? (
                      currentScenario.sampleItems.map((item, idx) => (
                        <div key={idx} className="flex justify-between text-[10px]">
                          <span className="truncate max-w-[170px]">{item.name} x{item.qty}</span>
                          <span>{activeCurrency.symbol}{item.price.toLocaleString()}</span>
                        </div>
                      ))
                    ) : (
                      <div className="flex justify-between text-[10px]">
                        <span>Standard Retail Goods x1</span>
                        <span>{activeCurrency.symbol}{payAmount.toLocaleString()}</span>
                      </div>
                    )}
                  </div>

                  {/* Total */}
                  <div className="py-2 space-y-1 font-bold text-xs border-b border-dashed border-slate-300 dark:border-slate-700">
                    <div className="flex justify-between">
                      <span>TOTAL PAID</span>
                      <span className="text-[#0F4C81] dark:text-blue-400">
                        {activeCurrency.symbol}{payAmount.toLocaleString()} {activeCurrency.code}
                      </span>
                    </div>
                    <div className="flex justify-between text-[10px] font-normal text-slate-500">
                      <span>Method</span>
                      <span>
                        {scannedQRMeta
                          ? `QR SCAN (${scannedQRMeta.provider.toUpperCase()})`
                          : `${selectedMethod.toUpperCase()} (${selectedGateway.toUpperCase()})`}
                      </span>
                    </div>
                    {scannedQRMeta && (
                      <div className="flex justify-between text-[9px] text-slate-500 font-mono">
                        <span>TOKEN</span>
                        <span>{scannedQRMeta.token}</span>
                      </div>
                    )}
                    {scannedQRMeta?.reconciliationMeta && (
                      <div className="pt-1 mt-1 border-t border-dashed border-slate-300 dark:border-slate-700 text-[8px] text-slate-500 font-mono space-y-0.5">
                        <div className="flex justify-between">
                          <span>GW AUTH REF:</span>
                          <span>{scannedQRMeta.reconciliationMeta.gatewayAuthRef}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>GL JOURNAL:</span>
                          <span className="font-bold text-[#0F4C81] dark:text-blue-400">{scannedQRMeta.reconciliationMeta.glAccountingRef}</span>
                        </div>
                        <div className="flex justify-between text-emerald-600 dark:text-emerald-400 font-bold">
                          <span>RECONCILIATION:</span>
                          <span>MATCHED (4-WAY GL)</span>
                        </div>
                      </div>
                    )}
                  </div>

                  <div className="pt-2 text-center text-[9px] text-slate-500">
                    <p>*** PAYMENT APPROVED ***</p>
                    <p className="font-sans font-semibold text-[10px] text-[#0F4C81] dark:text-blue-400 mt-1">
                      Powered by MsmeBooks
                    </p>
                    <p className="text-[8px] text-slate-400">www.msmebooks.org</p>
                  </div>
                </div>
              </div>

              {/* Receipt Distribution Options */}
              <div className="grid grid-cols-4 gap-1.5 pt-3">
                <button
                  onClick={() => alert(`Receipt sent via SMS to ${customerPhone}`)}
                  className="py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-[10px] font-bold flex flex-col items-center text-slate-700 dark:text-slate-300 hover:bg-slate-200"
                >
                  <MessageSquare className="w-3.5 h-3.5 mb-0.5 text-[#0F4C81]" />
                  <span>SMS</span>
                </button>
                <button
                  onClick={() => alert('Receipt opened in WhatsApp format')}
                  className="py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-[10px] font-bold flex flex-col items-center text-slate-700 dark:text-slate-300 hover:bg-slate-200"
                >
                  <Send className="w-3.5 h-3.5 mb-0.5 text-emerald-600" />
                  <span>WhatsApp</span>
                </button>
                <button
                  onClick={() => alert('Receipt emailed to customer')}
                  className="py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-[10px] font-bold flex flex-col items-center text-slate-700 dark:text-slate-300 hover:bg-slate-200"
                >
                  <Mail className="w-3.5 h-3.5 mb-0.5 text-[#84CC16]" />
                  <span>Email</span>
                </button>
                <button
                  onClick={() => alert('Downloading PDF receipt...')}
                  className="py-2 rounded-lg bg-slate-100 dark:bg-slate-800 text-[10px] font-bold flex flex-col items-center text-slate-700 dark:text-slate-300 hover:bg-slate-200"
                >
                  <Download className="w-3.5 h-3.5 mb-0.5 text-[#0F4C81]" />
                  <span>PDF</span>
                </button>
              </div>
            </div>
          )}

          {/* SCREEN 8: CUSTOMER-FACING CONFIRMATION SCREEN (Section 23) */}
          {currentScreen === 'customer_facing' && (
            <div className="flex-1 py-4 flex flex-col justify-between text-center bg-gradient-to-b from-blue-50/50 to-white dark:from-slate-900 dark:to-slate-950 -m-4 p-6 rounded-[22px]">
              <div>
                <div className="w-14 h-14 rounded-full bg-[#84CC16]/20 text-[#4D7C0F] dark:text-[#84CC16] flex items-center justify-center mx-auto mb-2">
                  <CheckCircle2 className="w-8 h-8" />
                </div>
                <h3 className="text-2xl font-black text-slate-900 dark:text-white">Thank You!</h3>
                <p className="text-sm font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                  {activeCurrency.symbol}{payAmount.toLocaleString()} Paid Successfully
                </p>

                <div className="my-6 p-4 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 shadow-sm text-left text-xs space-y-2">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Business:</span>
                    <span className="font-bold text-slate-900 dark:text-white">ABC Store</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Payment:</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">
                      {scannedQRMeta ? `Customer QR (${scannedQRMeta.provider})` : 'Contactless Card'}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Gateway:</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200">Paystack</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Transaction:</span>
                    <span className="font-mono text-slate-800 dark:text-slate-200">{activeTxId}</span>
                  </div>
                </div>

                {/* Loyalty points card */}
                <div className="p-3 bg-[#84CC16]/15 rounded-xl border border-[#84CC16]/40 flex items-center space-x-2 text-left">
                  <Coins className="w-5 h-5 text-[#4D7C0F] dark:text-[#84CC16] shrink-0" />
                  <div>
                    <p className="text-xs font-bold text-[#0F172A] dark:text-white">
                      You earned 50 loyalty points!
                    </p>
                    <p className="text-[10px] text-slate-600 dark:text-slate-400">
                      Balance: 320 points • Redeemable next visit
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-2 pt-4">
                <button
                  onClick={() => setCurrentScreen('receipt_view')}
                  className="w-full py-3 rounded-xl bg-[#0F4C81] text-white font-bold text-xs shadow-sm"
                >
                  Get Receipt
                </button>
                <button
                  onClick={() => setCurrentScreen('home')}
                  className="w-full py-2 text-slate-500 font-semibold text-xs hover:text-slate-800 dark:hover:text-white"
                >
                  Done
                </button>
              </div>
            </div>
          )}

          {/* SCREEN 9: CREATE PAYMENT LINK (Section 10) */}
          {currentScreen === 'payment_link' && (
            <div className="flex-1 py-2 flex flex-col justify-between">
              <div>
                <div className="flex items-center space-x-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                  <button onClick={() => setCurrentScreen('home')}>
                    <ArrowLeft className="w-4 h-4 text-slate-500" />
                  </button>
                  <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">Create Payment Link</h3>
                </div>

                <div className="mt-3 space-y-2.5 text-xs">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Amount</label>
                    <input
                      type="number"
                      value={payAmount}
                      onChange={(e) => setPayAmount(Number(e.target.value))}
                      className="w-full mt-1 p-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-bold"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Customer Name</label>
                    <input
                      type="text"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="e.g. John Doe"
                      className="w-full mt-1 p-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase">Description</label>
                    <input
                      type="text"
                      defaultValue="Laptop Purchase & Accessories"
                      className="w-full mt-1 p-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                    />
                  </div>

                  <div className="flex justify-between items-center text-[10px] text-slate-500">
                    <span>Expiry: 24 Hours</span>
                    <span className="text-[#84CC16] font-bold">Multi-Currency Enabled</span>
                  </div>
                </div>

                {/* Generated Link Box */}
                <div className="mt-4 p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700">
                  <p className="text-[10px] font-mono text-slate-500 break-all">
                    https://pay.msmebooks.org/l/MSB-772901
                  </p>
                  <div className="grid grid-cols-4 gap-1.5 mt-2.5">
                    <button
                      onClick={() => {
                        setCopiedLink(true);
                        setTimeout(() => setCopiedLink(false), 2000);
                      }}
                      className="py-1.5 bg-white dark:bg-slate-700 rounded text-[10px] font-bold text-slate-700 dark:text-slate-200 flex items-center justify-center space-x-1"
                    >
                      <Copy className="w-3 h-3" />
                      <span>{copiedLink ? 'Copied' : 'Copy'}</span>
                    </button>
                    <button
                      onClick={() => alert('Sharing payment link on WhatsApp')}
                      className="py-1.5 bg-emerald-100 text-emerald-800 rounded text-[10px] font-bold flex items-center justify-center"
                    >
                      WhatsApp
                    </button>
                    <button
                      onClick={() => alert('Sending SMS to customer')}
                      className="py-1.5 bg-blue-100 text-blue-800 rounded text-[10px] font-bold flex items-center justify-center"
                    >
                      SMS
                    </button>
                    <button
                      onClick={() => alert('Opening dynamic QR on screen')}
                      className="py-1.5 bg-slate-200 text-slate-800 rounded text-[10px] font-bold flex items-center justify-center"
                    >
                      QR Code
                    </button>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setCurrentScreen('home')}
                className="w-full py-2.5 rounded-xl bg-[#0F4C81] text-white font-bold text-xs"
              >
                Done
              </button>
            </div>
          )}

          {/* SCREEN 10: INVOICES RETRIEVAL (Section 11) */}
          {currentScreen === 'invoices_list' && (
            <div className="flex-1 py-2 flex flex-col justify-between">
              <div>
                <div className="flex items-center space-x-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                  <button onClick={() => setCurrentScreen('home')}>
                    <ArrowLeft className="w-4 h-4 text-slate-500" />
                  </button>
                  <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">Retrieve Invoices</h3>
                </div>

                <div className="mt-3 space-y-2">
                  {invoices.map((inv) => (
                    <div
                      key={inv.id}
                      onClick={() => {
                        setSelectedInvoice(inv);
                        setInvoicePayAmount(inv.outstanding);
                        setCurrentScreen('invoice_pay');
                      }}
                      className="p-3 bg-slate-50 dark:bg-slate-800/90 rounded-xl border border-slate-200 dark:border-slate-700 cursor-pointer hover:border-[#0F4C81] transition-colors"
                    >
                      <div className="flex justify-between items-center">
                        <span className="font-bold text-xs text-[#0F4C81] dark:text-blue-400">
                          {inv.invoiceNumber}
                        </span>
                        <span
                          className={`text-[9px] font-bold px-1.5 py-0.5 rounded uppercase ${
                            inv.status === 'paid'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {inv.status}
                        </span>
                      </div>
                      <p className="text-xs font-semibold text-slate-800 dark:text-slate-200 mt-1">
                        {inv.customer}
                      </p>
                      <div className="flex justify-between text-[11px] mt-1 text-slate-500">
                        <span>Total: {formatAmount(inv.amount)}</span>
                        <span className="font-bold text-rose-600 dark:text-rose-400">
                          Due: {formatAmount(inv.outstanding)}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <button
                onClick={() => setCurrentScreen('home')}
                className="w-full py-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs"
              >
                Back to Home
              </button>
            </div>
          )}

          {/* SCREEN 11: INVOICE PAYMENT EXECUTION (Section 11) */}
          {currentScreen === 'invoice_pay' && selectedInvoice && (
            <div className="flex-1 py-2 flex flex-col justify-between">
              <div>
                <div className="flex items-center space-x-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                  <button onClick={() => setCurrentScreen('invoices_list')}>
                    <ArrowLeft className="w-4 h-4 text-slate-500" />
                  </button>
                  <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
                    Pay Invoice {selectedInvoice.invoiceNumber}
                  </h3>
                </div>

                <div className="mt-3 p-3 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 text-xs space-y-1.5">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Customer</span>
                    <span className="font-bold text-slate-900 dark:text-white">{selectedInvoice.customer}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Invoice Total</span>
                    <span className="font-bold text-slate-900 dark:text-white">
                      {formatAmount(selectedInvoice.amount)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Outstanding Due</span>
                    <span className="font-black text-rose-600">
                      {formatAmount(selectedInvoice.outstanding)}
                    </span>
                  </div>
                </div>

                {/* Amount to pay */}
                <div className="mt-4">
                  <label className="text-[10px] uppercase font-bold text-slate-500">Amount to Charge</label>
                  <input
                    type="number"
                    value={invoicePayAmount}
                    onChange={(e) => setInvoicePayAmount(Number(e.target.value))}
                    className="w-full mt-1 p-2 text-xl font-black text-[#0F4C81] dark:text-blue-400 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700"
                  />
                  <div className="flex gap-2 mt-2">
                    <button
                      onClick={() => setInvoicePayAmount(selectedInvoice.outstanding)}
                      className="px-3 py-1 bg-blue-50 dark:bg-blue-900/40 text-[#0F4C81] dark:text-blue-300 rounded-lg text-[10px] font-bold"
                    >
                      Pay Full Outstanding
                    </button>
                    <button
                      onClick={() => setInvoicePayAmount(Math.round(selectedInvoice.outstanding / 2))}
                      className="px-3 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg text-[10px] font-bold"
                    >
                      50% Partial Payment
                    </button>
                  </div>
                </div>
              </div>

              <div className="space-y-2 pt-3">
                <button
                  onClick={() => {
                    setPayAmount(invoicePayAmount);
                    setSelectedMethod('card');
                    setCurrentScreen('accept_payment');
                  }}
                  className="w-full py-3 rounded-xl bg-[#84CC16] hover:bg-[#74b810] text-[#0F172A] font-extrabold text-xs shadow-sm"
                >
                  Proceed with Payment ({formatAmount(invoicePayAmount)})
                </button>
              </div>
            </div>
          )}

          {/* SCREEN 12: REFUND INTERFACE (Section 19) */}
          {currentScreen === 'refund' && (
            <div className="flex-1 py-2 flex flex-col justify-between">
              <div>
                <div className="flex items-center space-x-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                  <button onClick={() => setCurrentScreen('home')}>
                    <ArrowLeft className="w-4 h-4 text-slate-500" />
                  </button>
                  <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">Process Refund</h3>
                </div>

                <div className="mt-3 space-y-3 text-xs">
                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-500">Transaction ID</label>
                    <input
                      type="text"
                      value={refundTxId}
                      onChange={(e) => setRefundTxId(e.target.value)}
                      className="w-full mt-1 p-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 font-mono"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-500">Refund Amount</label>
                    <input
                      type="number"
                      defaultValue={25000}
                      className="w-full mt-1 p-2 text-lg font-black text-rose-600 bg-slate-50 dark:bg-slate-800 rounded-lg border border-slate-200 dark:border-slate-700"
                    />
                  </div>

                  <div>
                    <label className="text-[10px] uppercase font-bold text-slate-500">Reason</label>
                    <select
                      value={refundReason}
                      onChange={(e) => setRefundReason(e.target.value)}
                      className="w-full mt-1 p-2 rounded-lg bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                    >
                      <option>Customer returned product</option>
                      <option>Duplicate transaction</option>
                      <option>Incorrect amount charged</option>
                      <option>Order cancelled</option>
                    </select>
                  </div>

                  {refundSuccess && (
                    <div className="p-3 bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 rounded-xl text-amber-900 dark:text-amber-200 text-xs">
                      <p className="font-bold">Refund Initiated</p>
                      <p className="text-[10px] mt-0.5">
                        Gateway refund status: Pending provider batch clearing (1-3 business days). Ledger entry REF-2026 recorded.
                      </p>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-2 pt-3">
                <button
                  onClick={() => {
                    setRefundSuccess(true);
                  }}
                  className="w-full py-3 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs shadow-sm"
                >
                  Initiate Refund via Gateway
                </button>
                <button
                  onClick={() => {
                    setRefundSuccess(false);
                    setCurrentScreen('home');
                  }}
                  className="w-full py-2 text-slate-500 text-xs font-semibold hover:text-slate-800"
                >
                  Back to Home
                </button>
              </div>
            </div>
          )}

          {/* SCREEN 13: TERMINAL DIAGNOSTICS (Section 38) */}
          {currentScreen === 'diagnostics' && (
            <div className="flex-1 py-2 flex flex-col justify-between">
              <div>
                <div className="flex items-center space-x-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                  <button onClick={() => setCurrentScreen('home')}>
                    <ArrowLeft className="w-4 h-4 text-slate-500" />
                  </button>
                  <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">Terminal Health</h3>
                </div>

                <div className="mt-3 space-y-2 text-xs">
                  <div className="p-2.5 bg-slate-50 dark:bg-slate-800 rounded-xl border border-slate-200 dark:border-slate-700 grid grid-cols-2 gap-2 text-[11px]">
                    <div>
                      <span className="text-slate-500 block">Battery:</span>
                      <span className="font-bold text-emerald-600">{batteryLevel}% (Healthy)</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Internet:</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200">
                        {isOffline ? 'Disconnected' : 'Connected (4G)'}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">SIM / eSIM:</span>
                      <span className="font-bold text-slate-800 dark:text-slate-200">Active (MTN/Airtel)</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Printer:</span>
                      <span className="font-bold text-emerald-600">Ready (82% paper)</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">NFC / Contactless:</span>
                      <span className="font-bold text-emerald-600">Ready (EMV L1/L2)</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block">Software:</span>
                      <span className="font-bold text-[#0F4C81] dark:text-blue-400">v3.4.2 (Up to date)</span>
                    </div>
                  </div>

                  {/* Component Diagnostic Checks */}
                  <div className="space-y-1 pt-1">
                    {Object.entries(diagResults).map(([key, st]) => (
                      <div
                        key={key}
                        className="flex items-center justify-between px-2 py-1 rounded bg-slate-50 dark:bg-slate-800/60 text-[10px]"
                      >
                        <span className="uppercase font-mono text-slate-600 dark:text-slate-300">
                          {key} MODULE
                        </span>
                        <span
                          className={`font-bold uppercase ${
                            st === 'passed'
                              ? 'text-emerald-600'
                              : st === 'testing'
                              ? 'text-amber-500 animate-pulse'
                              : 'text-rose-500'
                          }`}
                        >
                          {st}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              <div className="space-y-2 pt-3">
                <button
                  onClick={runFullDiagnostics}
                  disabled={isRunningDiag}
                  className="w-full py-3 rounded-xl bg-[#0F4C81] hover:bg-[#0B3B60] text-white font-bold text-xs shadow-sm flex items-center justify-center space-x-2"
                >
                  <Activity className="w-4 h-4 text-[#84CC16]" />
                  <span>{isRunningDiag ? 'Running Diagnostic Tests...' : 'Run Full Diagnostics'}</span>
                </button>
              </div>
            </div>
          )}

          {/* SCREEN 14: NEW SALE WITH LIVE INVENTORY DEDUCTION (Section 13) */}
          {currentScreen === 'new_sale' && (
            <div className="flex-1 py-2 flex flex-col justify-between">
              <div>
                <div className="flex items-center space-x-2 pb-2 border-b border-slate-100 dark:border-slate-800">
                  <button onClick={() => setCurrentScreen('home')}>
                    <ArrowLeft className="w-4 h-4 text-slate-500" />
                  </button>
                  <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">POS New Sale</h3>
                </div>

                <div className="mt-3 space-y-2 text-xs">
                  <span className="text-[10px] uppercase font-bold text-slate-500">
                    Select Catalog Product
                  </span>

                  <div className="max-h-60 overflow-y-auto space-y-1.5 pr-1">
                    {inventory.map((item) => (
                      <div
                        key={item.id}
                        onClick={() => {
                          setSelectedProduct(item);
                          setPayAmount(item.price * saleQty);
                        }}
                        className={`p-2.5 rounded-xl border cursor-pointer flex justify-between items-center transition-colors ${
                          selectedProduct?.id === item.id
                            ? 'border-[#0F4C81] bg-blue-50/70 dark:bg-blue-950/40'
                            : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800'
                        }`}
                      >
                        <div>
                          <p className="font-bold text-slate-900 dark:text-white text-xs">{item.name}</p>
                          <p className="text-[10px] text-slate-500">
                            SKU: {item.sku} • Stock: {item.stock} left
                          </p>
                        </div>
                        <span className="font-black text-[#0F4C81] dark:text-blue-400 text-xs">
                          {formatAmount(item.price)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {selectedProduct && (
                    <div className="mt-3 p-3 bg-emerald-50 dark:bg-emerald-950/30 rounded-xl border border-emerald-200 dark:border-emerald-800">
                      <div className="flex items-center justify-between text-xs font-bold text-emerald-900 dark:text-emerald-200">
                        <span>Quantity:</span>
                        <div className="flex items-center space-x-3">
                          <button
                            onClick={() => {
                              const newQ = Math.max(1, saleQty - 1);
                              setSaleQty(newQ);
                              setPayAmount(selectedProduct.price * newQ);
                            }}
                            className="w-6 h-6 rounded bg-white dark:bg-slate-800 border text-center font-bold"
                          >
                            -
                          </button>
                          <span>{saleQty}</span>
                          <button
                            onClick={() => {
                              const newQ = saleQty + 1;
                              setSaleQty(newQ);
                              setPayAmount(selectedProduct.price * newQ);
                            }}
                            className="w-6 h-6 rounded bg-white dark:bg-slate-800 border text-center font-bold"
                          >
                            +
                          </button>
                        </div>
                      </div>
                      <div className="mt-2 pt-2 border-t border-emerald-200 dark:border-emerald-800 flex justify-between font-black text-sm">
                        <span>Total Sale:</span>
                        <span className="text-[#0F4C81] dark:text-blue-400">
                          {formatAmount(selectedProduct.price * saleQty)}
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <button
                onClick={() => {
                  setSelectedMethod('card');
                  setCurrentScreen('accept_payment');
                }}
                disabled={!selectedProduct}
                className="w-full py-3 rounded-xl bg-[#84CC16] hover:bg-[#74b810] text-[#0F172A] font-extrabold text-xs shadow-sm disabled:opacity-50"
              >
                Proceed to Pay {formatAmount(selectedProduct ? selectedProduct.price * saleQty : 0)}
              </button>
            </div>
          )}
        </div>

        {/* BOTTOM HARDWARE BASE: EMV CHIP SLOT & HARDWARE KEYS */}
        <div className="bg-slate-950 rounded-b-[28px] p-3 border-t border-slate-800 flex items-center justify-between mt-2">
          <div className="flex space-x-1.5">
            <div className="w-1.5 h-1.5 rounded-full bg-slate-700"></div>
            <div className="w-1.5 h-1.5 rounded-full bg-slate-700"></div>
            <div className="w-1.5 h-1.5 rounded-full bg-slate-700"></div>
          </div>
          <div className="h-2 w-32 bg-slate-800 rounded-full flex items-center justify-center">
            <span className="text-[7px] text-slate-500 font-mono tracking-wider">SMART CHIP SLOT</span>
          </div>
          <div className="flex items-center space-x-1">
            <div className="w-2 h-2 rounded-full bg-[#84CC16]"></div>
            <span className="text-[8px] font-mono text-slate-500">READY</span>
          </div>
        </div>
      </div>

      {/* REAL AFRICAN BUSINESS PHOTO MODAL */}
      {photoModalOpen && currentScenario && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="relative max-w-3xl w-full bg-slate-950 rounded-3xl overflow-hidden border border-slate-800 shadow-2xl">
            <div className="p-4 bg-slate-900 flex items-center justify-between border-b border-slate-800">
              <div className="flex items-center space-x-2">
                <span className="text-xl">{currentScenario.flag}</span>
                <div>
                  <h4 className="text-sm font-bold text-white">{currentScenario.businessName}</h4>
                  <p className="text-xs text-slate-400">
                    {currentScenario.city}, {currentScenario.country} • {currentScenario.industry}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setPhotoModalOpen(false)}
                className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center text-sm font-bold"
              >
                ✕
              </button>
            </div>

            <div className="relative max-h-[60vh] overflow-hidden flex items-center justify-center bg-black">
              <img
                src={currentScenario.image}
                alt={currentScenario.businessName}
                className="w-full h-auto max-h-[60vh] object-contain"
              />
            </div>

            <div className="p-4 bg-slate-900/90 text-xs text-slate-300 flex flex-col sm:flex-row items-center justify-between gap-3">
              <div>
                <p className="text-white font-medium">
                  <strong>Agent:</strong> {currentScenario.agentName} ({currentScenario.agentRole}) &nbsp;|&nbsp;{' '}
                  <strong>Customer:</strong> {currentScenario.customerName}
                </p>
                <p className="text-slate-400 text-[11px] mt-0.5">
                  &quot;{currentScenario.customerNote}&quot;
                </p>
              </div>

              <button
                onClick={() => setPhotoModalOpen(false)}
                className="py-2 px-4 rounded-xl bg-[#84CC16] text-[#0F172A] font-extrabold text-xs hover:bg-[#74b810] transition-colors"
              >
                Return to Simulator
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
