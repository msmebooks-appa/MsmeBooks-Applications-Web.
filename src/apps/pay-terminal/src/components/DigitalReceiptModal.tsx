import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Printer,
  Download,
  Share2,
  Copy,
  Check,
  CheckCircle2,
  ShieldCheck,
  CreditCard,
  QrCode,
  Building2,
  User,
  Calendar,
  Hash,
  Mail,
  MessageSquare,
  Sparkles,
  FileText,
  BadgeCheck,
  ArrowUpRight,
  RefreshCw,
  Loader2,
  Cpu,
  Layers,
  FileSpreadsheet,
} from 'lucide-react';
import { Transaction } from '../types';
import { useCurrency } from '../context/CurrencyContext';

export interface ExtendedTransactionReceipt {
  transaction: Transaction;
  cardScheme: string;
  maskedPan: string;
  authCode: string;
  stan: string;
  rrn: string;
  batchNumber: string;
  terminalModel: string;
  terminalSerial: string;
  merchantTin: string;
  merchantRc: string;
  branchAddress: string;
  emvAid: string;
  emvTsi: string;
  emvTvr: string;
  emvCryptogram: string;
  verificationType: string;
  journalDebit: string;
  journalCredit: string;
  reconciliationHash: string;
  subtotal: number;
  vatAmount: number;
  taxInvoiceNo: string;
  timestampFetched: string;
}

interface DigitalReceiptModalProps {
  transaction: Transaction | null;
  onClose: () => void;
  onRefetch?: (id: string) => Promise<void>;
}

export const DigitalReceiptModal: React.FC<DigitalReceiptModalProps> = ({
  transaction,
  onClose,
}) => {
  const { formatAmount, activeCurrency } = useCurrency();
  const [receiptStyle, setReceiptStyle] = useState<'thermal' | 'card'>('thermal');
  const [receiptCopyType, setReceiptCopyType] = useState<'customer' | 'merchant'>('customer');
  const [paperWidth, setPaperWidth] = useState<'80mm' | '58mm'>('80mm');
  
  // Asynchronous Fetch & Ledger Verification Simulation State
  const [isFetching, setIsFetching] = useState<boolean>(true);
  const [fetchStep, setFetchStep] = useState<string>('Querying terminal flash log...');
  const [receiptDetails, setReceiptDetails] = useState<ExtendedTransactionReceipt | null>(null);

  // Sharing States
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedReceiptText, setCopiedReceiptText] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const [emailInput, setEmailInput] = useState('');
  const [showEmailInput, setShowEmailInput] = useState(false);

  // Close on Escape key press
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [onClose]);

  // Fetch transaction details on mount or when transaction changes
  useEffect(() => {
    if (!transaction) {
      setReceiptDetails(null);
      return;
    }

    setIsFetching(true);
    setFetchStep('Accessing POS Flash Ledger & Gateway Switch...');

    const timer1 = setTimeout(() => {
      setFetchStep('Verifying HMAC-SHA256 Cryptographic Audit Signatures...');
    }, 150);

    const timer2 = setTimeout(() => {
      setFetchStep('Compiling Itemized Journal & Tax Breakdown...');
    }, 300);

    const timer3 = setTimeout(() => {
      // Deterministic generation of realistic POS hardware metadata from transaction
      const stanNum = Math.abs(
        transaction.id.split('').reduce((acc, char) => acc + char.charCodeAt(0) * 17, 10240) % 900000 + 100000
      ).toString();
      const authNum = Math.abs(
        transaction.id.split('').reduce((acc, char) => acc + char.charCodeAt(0) * 31, 5519) % 900000 + 100000
      ).toString();
      const rrnCode = `RRN-${stanNum.slice(0, 4)}${authNum.slice(0, 4)}`;
      const batchCode = `BATCH-${(Math.abs(transaction.id.charCodeAt(transaction.id.length - 1)) % 25 + 1).toString().padStart(4, '0')}`;

      // Card Scheme determination
      let scheme = 'Mastercard Contactless';
      let maskedCard = '5399 24** **** 8842';
      if (transaction.paymentMethod === 'qr') {
        scheme = 'NQR Instant QR';
        maskedCard = 'NQR-NIBSS-99201';
      } else if (transaction.paymentMethod === 'bank_transfer') {
        scheme = 'Direct Bank Transfer / NIP';
        maskedCard = 'Zenith Bank - 2088****91';
      } else if (transaction.paymentMethod === 'mobile_money') {
        scheme = 'Mobile Money (M-Pesa / MoMo)';
        maskedCard = 'Till # 894021';
      }

      // 7.5% Nigerian Standard VAT calculation
      const vatRate = 0.075;
      const subtotalCalc = Math.round(transaction.amount / (1 + vatRate));
      const vatCalc = transaction.amount - subtotalCalc;

      const fullDetails: ExtendedTransactionReceipt = {
        transaction,
        cardScheme: scheme,
        maskedPan: maskedCard,
        authCode: authNum,
        stan: stanNum,
        rrn: rrnCode,
        batchNumber: batchCode,
        terminalModel: 'MsmeBooks Pay Pro (Android 12 + Dual Printer)',
        terminalSerial: `MSB-${transaction.terminalId.replace(/[^A-Z0-9]/g, '')}-8891`,
        merchantTin: '23901928-0001',
        merchantRc: 'RC 1849204',
        branchAddress: transaction.branch.includes('Lagos')
          ? 'Plot 14, Adeola Hopewell St, Victoria Island, Lagos'
          : transaction.branch.includes('Abuja')
          ? 'Plot 224, Aminu Kano Crescent, Wuse II, Abuja'
          : 'Plot 7, Trans-Amadi Commercial Layout, Port Harcourt',
        emvAid: 'A0000000041010',
        emvTsi: 'E800',
        emvTvr: '0000008000',
        emvCryptogram: '9F26: 8C19D428B701F92A (TC)',
        verificationType: 'PIN VERIFIED / CHIP CONTACTLESS',
        journalDebit: '1010 Operating Clearing Bank',
        journalCredit: '4010 Retail POS Revenue & 2200 Output VAT',
        reconciliationHash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
        subtotal: subtotalCalc,
        vatAmount: vatCalc,
        taxInvoiceNo: `INV-${transaction.id.replace('MSB-', '')}`,
        timestampFetched: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
      };

      setReceiptDetails(fullDetails);
      setIsFetching(false);
    }, 450);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
    };
  }, [transaction]);

  if (!transaction) return null;

  const verificationUrl = `https://pay.msmebooks.com/verify/rcpt_${transaction.id.toLowerCase().replace(/[^a-z0-9]/g, '')}`;

  const handleCopyLink = () => {
    navigator.clipboard.writeText(verificationUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2500);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = () => {
    if (!receiptDetails) return;
    const itemsList = receiptDetails.transaction.items && receiptDetails.transaction.items.length > 0
      ? receiptDetails.transaction.items.map((i) => `  - ${i.name} (x${i.qty}): ${formatAmount(i.price * i.qty)}`).join('\n')
      : `  - General Retail Merchandise (x1): ${formatAmount(receiptDetails.transaction.amount)}`;

    const textContent = `
==================================================
              MSMEBOOKS PAYTERMINAL
           OFFICIAL TRANSACTION RECEIPT
             (${receiptCopyType.toUpperCase()} COPY)
==================================================
Date/Time:      ${receiptDetails.transaction.date}
Receipt Ref:    ${receiptDetails.transaction.id}
Invoice Ref:    ${receiptDetails.taxInvoiceNo}
STAN:           ${receiptDetails.stan}
Auth Code:      ${receiptDetails.authCode}
RRN:            ${receiptDetails.rrn}
Batch No:       ${receiptDetails.batchNumber}

MERCHANT DETAILS:
Store:          MsmeBooks Merchant Suite
Branch:         ${receiptDetails.transaction.branch}
Address:        ${receiptDetails.branchAddress}
Terminal ID:    ${receiptDetails.transaction.terminalId}
Serial No:      ${receiptDetails.terminalSerial}
Cashier:        ${receiptDetails.transaction.cashier}
CAC RC:         ${receiptDetails.merchantRc}
TIN:            ${receiptDetails.merchantTin}

CUSTOMER:
Name:           ${receiptDetails.transaction.customerName}
Phone:          ${receiptDetails.transaction.customerPhone || 'N/A'}
Email:          ${receiptDetails.transaction.customerEmail || 'N/A'}

PURCHASED ITEMS:
${itemsList}

--------------------------------------------------
Subtotal:       ${formatAmount(receiptDetails.subtotal)}
VAT (7.5%):     ${formatAmount(receiptDetails.vatAmount)}
--------------------------------------------------
TOTAL PAID:     ${formatAmount(receiptDetails.transaction.amount)} (${activeCurrency.code})
--------------------------------------------------

PAYMENT SPECIFICATIONS:
Payment Method: ${receiptDetails.transaction.paymentMethod.toUpperCase().replace('_', ' ')}
Card Scheme:    ${receiptDetails.cardScheme}
PAN:            ${receiptDetails.maskedPan}
Gateway Rail:   ${receiptDetails.transaction.gateway.toUpperCase()}
Status:         APPROVED / SUCCESSFUL
Settlement:     ${receiptDetails.transaction.settlementStatus.toUpperCase()}
ERP Ledger:     ${receiptDetails.transaction.accountingRef}
Journal Entry:  ${receiptDetails.journalDebit} -> ${receiptDetails.journalCredit}
EMV Cryptogram: ${receiptDetails.emvCryptogram}

4-WAY RECONCILIATION AUDIT:
[✓] Terminal Flash Storage: Verified
[✓] Gateway Authorization: Confirmed
[✓] Bank Settlement: Credited
[✓] MsmeBooks General Ledger: Balanced

Verify Authenticity Online:
${verificationUrl}
==================================================
Thank you for your business! Powered by MsmeBooks
==================================================
`;

    const blob = new Blob([textContent], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `Receipt-${receiptDetails.transaction.id}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleCopyReceiptText = () => {
    if (!receiptDetails) return;
    const itemsList = receiptDetails.transaction.items && receiptDetails.transaction.items.length > 0
      ? receiptDetails.transaction.items.map((i) => `${i.name} (x${i.qty}) - ${formatAmount(i.price * i.qty)}`).join(', ')
      : 'General POS Merchandise';

    const summary = `MsmeBooks Receipt Ref: ${receiptDetails.transaction.id} | Amount: ${formatAmount(receiptDetails.transaction.amount)} | Date: ${receiptDetails.transaction.date} | Items: ${itemsList} | Branch: ${receiptDetails.transaction.branch} | Status: Approved (STAN: ${receiptDetails.stan}) | Verify: ${verificationUrl}`;

    navigator.clipboard.writeText(summary);
    setCopiedReceiptText(true);
    setTimeout(() => setCopiedReceiptText(false), 2500);
  };

  const handleSendWhatsApp = () => {
    if (!receiptDetails) return;
    const summary = encodeURIComponent(
      `Hello ${receiptDetails.transaction.customerName}! Here is your digital receipt for ${formatAmount(receiptDetails.transaction.amount)} from MsmeBooks (${receiptDetails.transaction.branch}). Ref: ${receiptDetails.transaction.id}. View official copy: ${verificationUrl}`
    );
    window.open(`https://wa.me/${receiptDetails.transaction.customerPhone ? receiptDetails.transaction.customerPhone.replace(/[^0-9]/g, '') : ''}?text=${summary}`, '_blank');
  };

  const handleSendEmail = (e: React.FormEvent) => {
    e.preventDefault();
    if (!emailInput) return;
    setEmailSent(true);
    setTimeout(() => {
      setEmailSent(false);
      setShowEmailInput(false);
      setEmailInput('');
    }, 3000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 overflow-y-auto bg-slate-950/75 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-lg bg-white dark:bg-[#0B1528] rounded-3xl shadow-2xl border border-slate-200 dark:border-blue-900/50 my-6 overflow-hidden flex flex-col max-h-[94vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Top Header Bar */}
        <div className="p-4 sm:px-6 sm:py-3.5 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between shrink-0 bg-slate-50/90 dark:bg-[#070D1E]/90">
          <div className="flex items-center space-x-2.5">
            <div className="w-8 h-8 rounded-xl bg-[#0F4C81] text-white flex items-center justify-center shadow-xs">
              <FileText className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h3 className="font-extrabold text-sm text-slate-900 dark:text-white">
                  Digital Receipt Preview
                </h3>
                <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] flex items-center space-x-1 ${
                  transaction.status === 'successful'
                    ? 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-700 dark:text-emerald-300'
                    : transaction.status === 'refunded'
                    ? 'bg-rose-100 dark:bg-rose-950/80 text-rose-700 dark:text-rose-300'
                    : 'bg-amber-100 dark:bg-amber-950/80 text-amber-700 dark:text-amber-300'
                }`}>
                  <CheckCircle2 className="w-2.5 h-2.5" />
                  <span className="capitalize">{transaction.status}</span>
                </span>
              </div>
              <p className="text-[11px] text-slate-500 font-mono">
                Ref: {transaction.id}
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {/* View Mode Switcher: Thermal Printable Slip vs Modern E-Receipt */}
            <div className="bg-slate-200/70 dark:bg-slate-800 p-0.5 rounded-xl flex items-center text-[10px] font-bold">
              <button
                onClick={() => setReceiptStyle('thermal')}
                className={`px-2.5 py-1 rounded-lg transition-all flex items-center space-x-1 ${
                  receiptStyle === 'thermal'
                    ? 'bg-white dark:bg-blue-600 text-[#0F4C81] dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
                title="Printable thermal POS paper slip"
              >
                <Printer className="w-3 h-3" />
                <span>Printable Slip</span>
              </button>
              <button
                onClick={() => setReceiptStyle('card')}
                className={`px-2.5 py-1 rounded-lg transition-all flex items-center space-x-1 ${
                  receiptStyle === 'card'
                    ? 'bg-white dark:bg-blue-600 text-[#0F4C81] dark:text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900'
                }`}
                title="Modern electronic card layout"
              >
                <Sparkles className="w-3 h-3 text-[#84CC16]" />
                <span>E-Receipt</span>
              </button>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
              title="Close modal (Esc)"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Subheader Toolbar: Copy Selector & Width Toggle (for Thermal Slip) */}
        <div className="px-4 sm:px-6 py-2 bg-slate-100/70 dark:bg-[#0E1B34]/60 border-b border-slate-200/60 dark:border-slate-800 flex items-center justify-between text-[11px]">
          <div className="flex items-center space-x-2">
            <span className="text-slate-500 font-medium">Receipt Docket:</span>
            <div className="inline-flex rounded-lg bg-slate-200/60 dark:bg-slate-800 p-0.5 font-bold text-[10px]">
              <button
                onClick={() => setReceiptCopyType('customer')}
                className={`px-2 py-0.5 rounded-md transition-all ${
                  receiptCopyType === 'customer'
                    ? 'bg-white dark:bg-[#0F4C81] text-slate-900 dark:text-white shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Customer Copy
              </button>
              <button
                onClick={() => setReceiptCopyType('merchant')}
                className={`px-2 py-0.5 rounded-md transition-all ${
                  receiptCopyType === 'merchant'
                    ? 'bg-white dark:bg-[#0F4C81] text-slate-900 dark:text-white shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400'
                }`}
              >
                Merchant Audit Copy
              </button>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            {receiptDetails && (
              <span className="text-[10px] text-slate-400 font-mono hidden sm:inline">
                Verified at {receiptDetails.timestampFetched}
              </span>
            )}
            <button
              onClick={() => {
                setIsFetching(true);
                setFetchStep('Re-fetching latest ledger state...');
                setTimeout(() => setIsFetching(false), 300);
              }}
              className="text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 flex items-center space-x-1 text-[10px] font-semibold"
              title="Refresh ledger data"
            >
              <RefreshCw className={`w-3 h-3 ${isFetching ? 'animate-spin text-[#0F4C81]' : ''}`} />
              <span>Sync</span>
            </button>
          </div>
        </div>

        {/* Scrollable Receipt Preview Body */}
        <div className="overflow-y-auto p-4 sm:p-6 space-y-5 text-slate-900 dark:text-slate-100 flex-1">
          {/* LOADING STATE */}
          {isFetching ? (
            <div className="py-16 px-4 text-center space-y-4">
              <div className="relative w-14 h-14 mx-auto">
                <div className="absolute inset-0 rounded-full border-4 border-[#0F4C81]/20 dark:border-blue-500/20" />
                <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-[#0F4C81] dark:border-t-[#84CC16] animate-spin" />
                <div className="absolute inset-2 rounded-full bg-[#0F4C81] text-white flex items-center justify-center shadow-md">
                  <FileText className="w-5 h-5 text-[#84CC16]" />
                </div>
              </div>

              <div className="space-y-1.5 max-w-xs mx-auto">
                <h4 className="text-sm font-bold text-slate-800 dark:text-slate-200">
                  Fetching Transaction Details
                </h4>
                <p className="text-xs text-slate-500 animate-pulse font-mono">
                  {fetchStep}
                </p>
              </div>

              <div className="flex items-center justify-center space-x-2 text-[10px] text-slate-400 font-mono pt-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping" />
                <span>Encrypted POS Terminal Tunnel Active</span>
              </div>
            </div>
          ) : receiptDetails ? (
            receiptStyle === 'thermal' ? (
              /* ================= 1. AUTHENTIC PRINTABLE THERMAL PAPER SLIP ================= */
              <div
                id="printable-receipt"
                className="font-mono text-slate-900 text-xs p-6 bg-[#FCFBF8] rounded-xl border border-dashed border-slate-300 shadow-md max-w-sm mx-auto space-y-3 relative overflow-hidden"
                style={{
                  boxShadow: '0 4px 20px -2px rgba(0, 0, 0, 0.08), 0 2px 6px -1px rgba(0, 0, 0, 0.04)',
                }}
              >
                {/* Paper Tear Zig-Zag Pattern Top */}
                <div className="absolute top-0 left-0 right-0 h-1.5 bg-repeat-x opacity-40"
                     style={{
                       backgroundImage: 'radial-gradient(circle, transparent 2px, #FCFBF8 2px)',
                       backgroundSize: '8px 8px',
                     }}
                />

                {/* Slip Header */}
                <div className="text-center space-y-1 pb-3 border-b border-dashed border-slate-300">
                  <div className="flex items-center justify-center space-x-1.5 mb-1">
                    <span className="w-5 h-5 rounded bg-[#0F4C81] text-white font-black text-xs flex items-center justify-center">
                      M
                    </span>
                    <p className="font-black text-sm tracking-widest uppercase">MSMEBOOKS PAYTERMINAL</p>
                  </div>
                  <p className="text-[11px] font-bold text-slate-700">MSMEBOOKS ENTERPRISE SUITE</p>
                  <p className="text-[10px] text-slate-600">{receiptDetails.branchAddress}</p>
                  <p className="text-[10px] text-slate-500">
                    RC: {receiptDetails.merchantRc} • TIN: {receiptDetails.merchantTin}
                  </p>
                  <p className="text-[10px] text-slate-500">
                    HELP DESK: +234 1 800-MSME • SUPPORT@MSMEBOOKS.COM
                  </p>

                  <div className="pt-1.5">
                    <span className="inline-block px-2.5 py-0.5 rounded border border-slate-400 text-[10px] font-black uppercase tracking-wider">
                      *** {receiptCopyType.toUpperCase()} COPY ***
                    </span>
                  </div>
                </div>

                {/* Audit & Terminal Metadata */}
                <div className="text-[11px] space-y-0.5 py-1.5 border-b border-dashed border-slate-300">
                  <div className="flex justify-between">
                    <span className="text-slate-500">DATE / TIME:</span>
                    <span className="font-bold">{receiptDetails.transaction.date}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">TX REF:</span>
                    <span className="font-bold">{receiptDetails.transaction.id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">INVOICE NO:</span>
                    <span>{receiptDetails.taxInvoiceNo}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">TERMINAL ID:</span>
                    <span className="font-bold">{receiptDetails.transaction.terminalId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">SERIAL NO:</span>
                    <span>{receiptDetails.terminalSerial}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">BATCH / STAN:</span>
                    <span>{receiptDetails.batchNumber} / {receiptDetails.stan}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">CASHIER:</span>
                    <span>{receiptDetails.transaction.cashier}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">CUSTOMER:</span>
                    <span className="font-bold truncate max-w-[150px]">{receiptDetails.transaction.customerName}</span>
                  </div>
                </div>

                {/* Itemized Sales Basket */}
                <div className="py-2 border-b border-dashed border-slate-300 space-y-1.5">
                  <div className="flex justify-between font-bold text-[10px] text-slate-500 uppercase pb-1 border-b border-dotted border-slate-200">
                    <span>QTY / ITEM DESCRIPTION</span>
                    <span>AMOUNT</span>
                  </div>

                  {receiptDetails.transaction.items && receiptDetails.transaction.items.length > 0 ? (
                    receiptDetails.transaction.items.map((item, idx) => (
                      <div key={idx} className="space-y-0.5 text-[11px]">
                        <div className="flex justify-between font-medium">
                          <span className="truncate max-w-[180px]">{item.name}</span>
                          <span className="font-bold">{formatAmount(item.price * item.qty)}</span>
                        </div>
                        <div className="text-[10px] text-slate-500 pl-2">
                          {item.qty} units @ {formatAmount(item.price)}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="flex justify-between text-[11px]">
                      <span>1x Retail Goods & POS Services</span>
                      <span className="font-bold">{formatAmount(receiptDetails.transaction.amount)}</span>
                    </div>
                  )}
                </div>

                {/* Financial Totals & Tax Calculation */}
                <div className="py-2 border-b border-dashed border-slate-300 space-y-1">
                  <div className="flex justify-between text-[11px] text-slate-600">
                    <span>SUBTOTAL:</span>
                    <span>{formatAmount(receiptDetails.subtotal)}</span>
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-600">
                    <span>VAT (7.5% INCLUDED):</span>
                    <span>{formatAmount(receiptDetails.vatAmount)}</span>
                  </div>
                  <div className="flex justify-between text-[11px] text-slate-500">
                    <span>GATEWAY SURCHARGE:</span>
                    <span>₦0.00 (ABSORBED)</span>
                  </div>
                  <div className="flex justify-between font-black text-sm pt-1.5 border-t border-dotted border-slate-300 text-slate-950">
                    <span>TOTAL AMOUNT:</span>
                    <span className="text-[#0F4C81]">{formatAmount(receiptDetails.transaction.amount)}</span>
                  </div>
                  <div className="text-[9px] text-slate-500 text-right">
                    CURRENCY: {activeCurrency.name} ({activeCurrency.code})
                  </div>
                </div>

                {/* Payment Card & EMV Authorization Details */}
                <div className="text-[10px] space-y-1 py-1.5 border-b border-dashed border-slate-300">
                  <div className="flex justify-between">
                    <span className="text-slate-500">PAYMENT RAIL:</span>
                    <span className="font-bold uppercase">{receiptDetails.cardScheme}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">CARD / ACCT NO:</span>
                    <span className="font-mono font-bold">{receiptDetails.maskedPan}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">GATEWAY SWITCH:</span>
                    <span className="font-bold uppercase">{receiptDetails.transaction.gateway}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">RRN / AUTH:</span>
                    <span className="font-mono">{receiptDetails.rrn} / {receiptDetails.authCode}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">VERIFICATION:</span>
                    <span className="text-slate-700 font-semibold">{receiptDetails.verificationType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">EMV CRYPTOGRAM:</span>
                    <span className="font-mono text-[9px] truncate max-w-[150px]">{receiptDetails.emvCryptogram}</span>
                  </div>

                  {/* Stamp of Approval / Status */}
                  <div className="pt-2 text-center">
                    {receiptDetails.transaction.status === 'successful' ? (
                      <div className="inline-block px-3 py-1 bg-emerald-50 border-2 border-dashed border-emerald-600 rounded text-emerald-800 font-black text-xs tracking-wider">
                        *** APPROVED 00 • TRANSACTION SUCCESSFUL ***
                      </div>
                    ) : receiptDetails.transaction.status === 'refunded' ? (
                      <div className="inline-block px-3 py-1 bg-rose-50 border-2 border-dashed border-rose-600 rounded text-rose-800 font-black text-xs tracking-wider">
                        *** REFUND APPROVED • PROCESSED TO SOURCE ***
                      </div>
                    ) : (
                      <div className="inline-block px-3 py-1 bg-amber-50 border-2 border-dashed border-amber-600 rounded text-amber-800 font-black text-xs tracking-wider">
                        *** STATUS: {receiptDetails.transaction.status.toUpperCase()} ***
                      </div>
                    )}
                  </div>
                </div>

                {/* Merchant Copy Exclusive Section: ERP Journaling */}
                {receiptCopyType === 'merchant' && (
                  <div className="p-2 bg-slate-100 rounded border border-slate-200 text-[9px] space-y-1">
                    <p className="font-bold uppercase text-slate-700">ERP Journal Voucher: {receiptDetails.transaction.accountingRef}</p>
                    <div className="flex justify-between text-slate-600">
                      <span>DR {receiptDetails.journalDebit}:</span>
                      <span>{formatAmount(receiptDetails.transaction.amount)}</span>
                    </div>
                    <div className="flex justify-between text-slate-600">
                      <span>CR {receiptDetails.journalCredit}:</span>
                      <span>{formatAmount(receiptDetails.transaction.amount)}</span>
                    </div>
                    <p className="text-slate-400 font-mono truncate">Audit Hash: {receiptDetails.reconciliationHash}</p>
                  </div>
                )}

                {/* QR Code & Barcode Section */}
                <div className="pt-2 text-center space-y-2">
                  <div className="flex items-center justify-center space-x-3">
                    {/* Compact SVG QR Code */}
                    <div className="p-1.5 bg-white border border-slate-300 rounded shadow-2xs">
                      <svg className="w-14 h-14 text-black" viewBox="0 0 100 100" fill="currentColor">
                        <rect x="5" y="5" width="26" height="26" rx="2" fill="black" />
                        <rect x="10" y="10" width="16" height="16" rx="1" fill="white" />
                        <rect x="14" y="14" width="8" height="8" rx="1" fill="black" />

                        <rect x="69" y="5" width="26" height="26" rx="2" fill="black" />
                        <rect x="74" y="10" width="16" height="16" rx="1" fill="white" />
                        <rect x="78" y="14" width="8" height="8" rx="1" fill="black" />

                        <rect x="5" y="69" width="26" height="26" rx="2" fill="black" />
                        <rect x="10" y="74" width="16" height="16" rx="1" fill="white" />
                        <rect x="14" y="78" width="8" height="8" rx="1" fill="black" />

                        <rect x="36" y="8" width="6" height="6" fill="black" />
                        <rect x="46" y="8" width="6" height="6" fill="black" />
                        <rect x="36" y="22" width="6" height="6" fill="black" />
                        <rect x="50" y="22" width="6" height="6" fill="black" />
                        <rect x="36" y="36" width="10" height="10" fill="#0F4C81" />
                        <rect x="52" y="36" width="8" height="8" fill="black" />
                        <rect x="68" y="36" width="6" height="6" fill="black" />
                        <rect x="36" y="52" width="6" height="6" fill="black" />
                        <rect x="48" y="52" width="10" height="10" fill="black" />
                        <rect x="68" y="52" width="6" height="6" fill="black" />
                        <rect x="36" y="68" width="6" height="6" fill="black" />
                        <rect x="52" y="68" width="6" height="6" fill="black" />
                        <rect x="68" y="68" width="6" height="6" fill="black" />
                      </svg>
                    </div>

                    {/* Simulated High-Res 1D Barcode */}
                    <div className="space-y-1 text-left">
                      <div className="h-9 flex items-center space-x-0.5 overflow-hidden">
                        {[2, 1, 3, 1, 4, 2, 1, 3, 1, 2, 4, 1, 2, 3, 1, 4, 2, 1, 3, 2, 1, 4, 1, 2, 3, 1, 2, 4].map((w, idx) => (
                          <div
                            key={idx}
                            className="h-full bg-slate-900"
                            style={{ width: `${w * 1.6}px` }}
                          />
                        ))}
                      </div>
                      <p className="text-[10px] font-mono tracking-widest text-slate-600">
                        *{receiptDetails.transaction.id.replace(/[^0-9]/g, '') || '881204892'}*
                      </p>
                    </div>
                  </div>

                  <p className="text-[9px] text-slate-500 leading-tight">
                    Scan QR code with any smartphone to verify electronic cryptographic proof on MsmeBooks ledger.
                  </p>
                  <p className="text-[8px] text-slate-400 font-mono">
                    THANK YOU FOR SHOPPING WITH US • ALL SALES FINAL
                  </p>
                </div>
              </div>
            ) : (
              /* ================= 2. MODERN E-RECEIPT CARD ================= */
              <div className="space-y-5">
                {/* Branded Card Header */}
                <div className="p-5 rounded-2xl bg-gradient-to-br from-[#0F4C81] to-[#0A3256] text-white shadow-md relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-48 h-48 bg-white/5 rounded-full blur-2xl -mr-16 -mt-16 pointer-events-none" />
                  <div className="flex items-start justify-between relative z-10">
                    <div className="space-y-1">
                      <div className="flex items-center space-x-2">
                        <div className="w-7 h-7 rounded-lg bg-[#84CC16] text-[#0F172A] font-black text-xs flex items-center justify-center shadow-xs">
                          M
                        </div>
                        <span className="font-extrabold text-sm tracking-wide">MsmeBooks PayTerminal</span>
                      </div>
                      <p className="text-xs text-blue-100/90 font-medium">
                        MsmeBooks Enterprise Suite • {receiptDetails.transaction.branch}
                      </p>
                      <p className="text-[10px] text-blue-200/70 font-mono">
                        RC: {receiptDetails.merchantRc} | TIN: {receiptDetails.merchantTin}
                      </p>
                    </div>

                    <div className="text-right">
                      <span className="inline-flex items-center space-x-1 px-2.5 py-1 rounded-full bg-[#84CC16]/20 border border-[#84CC16]/40 text-[#A3E635] text-[10px] font-bold">
                        <ShieldCheck className="w-3 h-3" />
                        <span>Verified POS</span>
                      </span>
                      <p className="text-[10px] text-blue-200/80 font-mono mt-1">
                        {receiptDetails.transaction.date}
                      </p>
                    </div>
                  </div>

                  {/* Amount Paid Display */}
                  <div className="mt-5 pt-4 border-t border-white/10 flex flex-col sm:flex-row sm:items-end justify-between gap-2 relative z-10">
                    <div>
                      <span className="text-[10px] uppercase font-bold tracking-wider text-blue-200/80">
                        Amount Paid
                      </span>
                      <p className="text-3xl sm:text-4xl font-black tracking-tight text-white">
                        {formatAmount(receiptDetails.transaction.amount)}
                      </p>
                    </div>

                    <div className="sm:text-right">
                      <span className="text-[10px] uppercase font-bold tracking-wider text-blue-200/80">
                        Payment Rail
                      </span>
                      <div className="flex items-center sm:justify-end space-x-1.5 text-xs font-semibold text-blue-100">
                        <CreditCard className="w-3.5 h-3.5 text-[#84CC16]" />
                        <span className="capitalize">{receiptDetails.transaction.paymentMethod.replace('_', ' ')}</span>
                        <span className="font-mono text-[10px] text-blue-200 uppercase">({receiptDetails.transaction.gateway})</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Key Metadata Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">Terminal ID</span>
                    <span className="font-mono font-bold text-slate-800 dark:text-slate-200">{receiptDetails.transaction.terminalId}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">Cashier</span>
                    <span className="font-semibold text-slate-800 dark:text-slate-200 truncate block">{receiptDetails.transaction.cashier}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">STAN</span>
                    <span className="font-mono font-bold text-slate-800 dark:text-slate-200">{receiptDetails.stan}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-100 dark:border-slate-800">
                    <span className="text-[10px] text-slate-400 font-bold uppercase block">Auth Code</span>
                    <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">{receiptDetails.authCode}</span>
                  </div>
                </div>

                {/* Customer Info Card */}
                <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-slate-900/60 border border-slate-100 dark:border-slate-800 text-xs space-y-1.5">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex items-center space-x-1">
                      <User className="w-3 h-3 text-[#0F4C81] dark:text-blue-400" />
                      <span>Customer Details</span>
                    </span>
                    <span className="text-[10px] text-emerald-600 dark:text-emerald-400 font-bold">Verified Payer</span>
                  </div>
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <div>
                      <p className="font-bold text-slate-900 dark:text-white">{receiptDetails.transaction.customerName}</p>
                      <p className="text-[11px] text-slate-500 font-mono">{receiptDetails.transaction.customerPhone || 'Phone: Not recorded'}</p>
                    </div>
                    {receiptDetails.transaction.customerEmail && (
                      <p className="text-[11px] text-slate-500 font-mono">{receiptDetails.transaction.customerEmail}</p>
                    )}
                  </div>
                </div>

                {/* Itemized Breakdown Table */}
                <div className="rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden">
                  <div className="p-3 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                      Purchased Items
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono">
                      {receiptDetails.transaction.items?.length || 1} line {(receiptDetails.transaction.items?.length || 1) === 1 ? 'item' : 'items'}
                    </span>
                  </div>

                  <div className="divide-y divide-slate-100 dark:divide-slate-800/80 text-xs">
                    {receiptDetails.transaction.items && receiptDetails.transaction.items.length > 0 ? (
                      receiptDetails.transaction.items.map((item, idx) => (
                        <div key={idx} className="p-3 flex items-center justify-between hover:bg-slate-50/50 dark:hover:bg-slate-800/40">
                          <div className="space-y-0.5">
                            <p className="font-semibold text-slate-900 dark:text-slate-100">{item.name}</p>
                            <p className="text-[11px] text-slate-500">
                              Qty: <span className="font-bold text-slate-700 dark:text-slate-300">{item.qty}</span> × {formatAmount(item.price)}
                            </p>
                          </div>
                          <span className="font-bold text-slate-900 dark:text-white text-xs">
                            {formatAmount(item.price * item.qty)}
                          </span>
                        </div>
                      ))
                    ) : (
                      <div className="p-3 flex items-center justify-between">
                        <div>
                          <p className="font-semibold text-slate-900 dark:text-slate-100">Standard Retail Goods & POS Services</p>
                          <p className="text-[11px] text-slate-500">In-store terminal transaction</p>
                        </div>
                        <span className="font-bold text-slate-900 dark:text-white text-xs">
                          {formatAmount(receiptDetails.transaction.amount)}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Subtotal, Tax and Total */}
                  <div className="p-3.5 bg-slate-50/80 dark:bg-slate-900/80 border-t border-slate-200 dark:border-slate-800 space-y-1.5 text-xs">
                    <div className="flex justify-between text-slate-500 dark:text-slate-400 text-[11px]">
                      <span>Subtotal</span>
                      <span>{formatAmount(receiptDetails.subtotal)}</span>
                    </div>
                    <div className="flex justify-between text-slate-500 dark:text-slate-400 text-[11px]">
                      <span>VAT (7.5% Included)</span>
                      <span>{formatAmount(receiptDetails.vatAmount)}</span>
                    </div>
                    <div className="flex justify-between text-slate-500 dark:text-slate-400 text-[11px]">
                      <span>Gateway Processing Fee (absorbed)</span>
                      <span className="font-mono text-emerald-600 dark:text-emerald-400">-{formatAmount(receiptDetails.transaction.fee)}</span>
                    </div>
                    <div className="pt-2 border-t border-dashed border-slate-200 dark:border-slate-700 flex justify-between font-black text-sm text-slate-900 dark:text-white">
                      <span>Total Paid</span>
                      <span className="text-[#0F4C81] dark:text-blue-400">{formatAmount(receiptDetails.transaction.amount)}</span>
                    </div>
                  </div>
                </div>

                {/* 4-Way Automated Reconciliation Audit Pillars */}
                <div className="p-3 rounded-2xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200/80 dark:border-emerald-800/50">
                  <div className="flex items-center space-x-1.5 mb-2">
                    <BadgeCheck className="w-4 h-4 text-emerald-600 dark:text-emerald-400" />
                    <span className="text-[11px] font-bold text-emerald-900 dark:text-emerald-200">
                      4-Way Automated Reconciliation Audit
                    </span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[10px]">
                    <div className="bg-white/80 dark:bg-slate-900/60 p-2 rounded-xl border border-emerald-100 dark:border-emerald-900/40">
                      <span className="text-slate-400 block font-medium">Terminal Flash</span>
                      <span className="font-bold text-emerald-700 dark:text-emerald-300">✓ Logged & Synced</span>
                    </div>
                    <div className="bg-white/80 dark:bg-slate-900/60 p-2 rounded-xl border border-emerald-100 dark:border-emerald-900/40">
                      <span className="text-slate-400 block font-medium">Gateway Switch</span>
                      <span className="font-bold text-emerald-700 dark:text-emerald-300">✓ Authorized</span>
                    </div>
                    <div className="bg-white/80 dark:bg-slate-900/60 p-2 rounded-xl border border-emerald-100 dark:border-emerald-900/40">
                      <span className="text-slate-400 block font-medium">Bank Settlement</span>
                      <span className="font-bold text-emerald-700 dark:text-emerald-300">✓ T+0 Credited</span>
                    </div>
                    <div className="bg-white/80 dark:bg-slate-900/60 p-2 rounded-xl border border-emerald-100 dark:border-emerald-900/40">
                      <span className="text-slate-400 block font-medium">ERP Ledger</span>
                      <span className="font-mono font-bold text-emerald-700 dark:text-emerald-300">{receiptDetails.transaction.accountingRef}</span>
                    </div>
                  </div>
                </div>
              </div>
            )
          ) : (
            <div className="p-8 text-center text-rose-500 text-xs">
              Unable to load receipt details. Please try again.
            </div>
          )}

          {/* Quick Email Dispatch Dropdown Form */}
          {showEmailInput && (
            <form onSubmit={handleSendEmail} className="p-3 bg-slate-50 dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 space-y-2 animate-in fade-in">
              <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300 block">
                Send Electronic Copy to Customer Email
              </label>
              <div className="flex items-center space-x-2">
                <input
                  type="email"
                  required
                  placeholder="e.g. customer@domain.com"
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  className="flex-1 px-3 py-1.5 text-xs rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 focus:outline-hidden"
                />
                <button
                  type="submit"
                  className="px-3 py-1.5 rounded-lg bg-[#0F4C81] hover:bg-[#0c3c66] text-white text-xs font-bold transition-colors cursor-pointer"
                >
                  Send
                </button>
              </div>
              {emailSent && (
                <p className="text-[10px] text-emerald-600 font-bold flex items-center space-x-1">
                  <Check className="w-3 h-3" />
                  <span>Receipt dispatched successfully to {emailInput}!</span>
                </p>
              )}
            </form>
          )}
        </div>

        {/* Modal Action Footer Bar */}
        <div className="p-4 sm:px-6 border-t border-slate-100 dark:border-slate-800 bg-slate-50/90 dark:bg-[#070D1E]/90 shrink-0 flex flex-wrap items-center justify-between gap-2.5">
          <div className="flex items-center space-x-2">
            {/* Copy Receipt Text */}
            <button
              onClick={handleCopyReceiptText}
              disabled={isFetching}
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-xs transition-colors flex items-center space-x-1.5 shadow-xs cursor-pointer disabled:opacity-50"
              title="Copy receipt text summary"
            >
              {copiedReceiptText ? (
                <>
                  <Check className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="text-emerald-600 font-bold">Copied!</span>
                </>
              ) : (
                <>
                  <Copy className="w-3.5 h-3.5 text-slate-400" />
                  <span>Copy Text</span>
                </>
              )}
            </button>

            {/* Email dispatch toggle */}
            <button
              onClick={() => setShowEmailInput(!showEmailInput)}
              disabled={isFetching}
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-xs transition-colors flex items-center space-x-1.5 shadow-xs cursor-pointer disabled:opacity-50"
              title="Email digital receipt"
            >
              <Mail className="w-3.5 h-3.5 text-slate-400" />
              <span>Email</span>
            </button>

            {/* WhatsApp trigger */}
            <button
              onClick={handleSendWhatsApp}
              disabled={isFetching}
              className="px-3 py-1.5 rounded-xl border border-emerald-200 dark:border-emerald-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 font-semibold text-xs transition-colors flex items-center space-x-1.5 shadow-xs cursor-pointer disabled:opacity-50"
              title="Share via WhatsApp"
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">WhatsApp</span>
            </button>
          </div>

          <div className="flex items-center space-x-2">
            {/* Download TXT/Receipt */}
            <button
              onClick={handleDownload}
              disabled={isFetching}
              className="px-3 py-1.5 rounded-xl border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-semibold text-xs transition-colors flex items-center space-x-1.5 shadow-xs cursor-pointer disabled:opacity-50"
              title="Download text receipt"
            >
              <Download className="w-3.5 h-3.5 text-slate-400" />
              <span>Download</span>
            </button>

            {/* Print Receipt Button */}
            <button
              onClick={handlePrint}
              disabled={isFetching}
              className="px-4 py-1.5 rounded-xl bg-[#0F4C81] hover:bg-[#0c3c66] text-white font-bold text-xs shadow-xs transition-colors flex items-center space-x-1.5 cursor-pointer disabled:opacity-50"
              title="Print Receipt"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print Receipt</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
