import chineduAvatar from '../assets/images/cpa_chinedu_okafor_1795470252729.jpg';
import wanjikuAvatar from '../assets/images/cpa_wanjiku_karanja_1795470252529.jpg';
import kofiAvatar from '../assets/images/cpa_kofi_boateng_1795470253029.jpg';
import leratoAvatar from '../assets/images/avatar_lerato_sithole_1795470250814.jpg';
import aminaAvatar from '../assets/images/avatar_amina_uwase_1795470250385.jpg';
import kwameAvatar from '../assets/images/avatar_kwame_mensah_1795470486934.jpg';
import chinyereAvatar from '../assets/images/avatar_chinyere_fca_1795470249741.jpg';
import type { TaxRegionCode } from './regionalTaxLaws';

export interface QuickPrompt {
  id: string;
  label: string;
  category: 'year-end' | 'tax' | 'banks' | 'pricing' | 'auditor' | 'security';
  question: string;
  answer: string;
  actionType?: 'trial' | 'consultation' | 'pricing' | 'live-chat';
  actionLabel?: string;
}

export interface FaqItem {
  question: string;
  answer: string;
  tags: string[];
}

export const QUICK_PROMPTS: QuickPrompt[] = [
  {
    id: 'year-end-close',
    label: '⚡ 1-Click Year-End Close',
    category: 'year-end',
    question: 'How does the 1-Click Year-End Account Closure work?',
    answer: `MsmeBooks simplifies year-end account closing into a 4-step automated pipeline:

1. **Automated Trial Balance Verification**: Automatically checks that total debits match credits and flags any unposted suspense transactions.
2. **Accruals & Prepayments Schedule**: Spreads annual insurance, rent, and depreciation according to IFRS for SMEs.
3. **P&L to Retained Earnings Sweep**: Generates the closing journal entry transferring net income to equity with one click.
4. **Audit-Ready Export Pack**: Packages your balance sheet, general ledger, fixed asset register, and bank reconciliation summaries in auditor-approved PDF and Excel formats.

Clients report closing financial years in **under 4 days**, compared to 6–8 months of spreadsheet back-and-forth.`,
    actionType: 'consultation',
    actionLabel: 'See 1-Click Close Demo'
  },
  {
    id: 'african-taxes',
    label: '🏛️ FIRS, KRA, GRA & SARS Taxes',
    category: 'tax',
    question: 'How does MsmeBooks handle African tax compliance (FIRS, KRA, SARS, GRA)?',
    answer: `MsmeBooks features native statutory modules tailored to your country:

• **Nigeria (FIRS)**: Automated 7.5% VAT calculation, 5%/10% Withholding Tax (WHT) deduction credit note tracking, and Companies Income Tax (CIT) schedules.
• **Kenya (KRA)**: Direct eTIMS electronic tax invoice matching, 16% VAT schedules, and automated withholding VAT tracking.
• **Ghana (GRA)**: VAT Flat Rate Scheme (3%) & Standard VAT, NHIL, GETFund, and COVID levies mapped directly to invoices.
• **South Africa (SARS)**: 15% VAT return compilation, PAYE seasonal payroll schedules, and eFiling-ready exports.
• **Egypt (ETA)**: Integration with ETA e-invoicing and merchant terminal POS settlement reconciliation.

Every transaction automatically calculates correct withholdings so you avoid penalty assessments.`,
    actionType: 'trial',
    actionLabel: 'Try Tax Reconciliation Free'
  },
  {
    id: 'bank-feeds',
    label: '🏦 45+ African Banks & M-Pesa',
    category: 'banks',
    question: 'Which African banks and mobile money services are supported?',
    answer: `MsmeBooks connects to over **45 commercial banks and digital payment rails** across Africa:

• **Nigeria**: Zenith Bank, Access Bank, GTBank, First Bank, UBA, Providus, Moniepoint, OPay
• **Kenya & East Africa**: Safaricom M-Pesa (Daraja C2B/B2B), Equity Bank, KCB, Stanbic, NCBA
• **Ghana**: Ecobank Ghana, GCB, Stanbic Ghana, MTN Mobile Money, Telecel Cash
• **South Africa**: Standard Bank, First National Bank (FNB), Absa, Nedbank, Capitec
• **Egypt & North Africa**: Commercial International Bank (CIB), Banque Misr, National Bank of Egypt, Fawry

Bank statements sync via secure direct API feeds or 1-click CSV/OFX statement parsers with automatic deduplication.`,
    actionType: 'trial',
    actionLabel: 'Connect Your Bank'
  },
  {
    id: 'pricing-plans',
    label: '💰 Which plan is right for me?',
    category: 'pricing',
    question: 'How do I choose the best MsmeBooks pricing plan for my business?',
    answer: `Here is our quick plan recommendation:

• **Starter Plan (₦12,500 / $15 / KES 1,950 / mo)**: Ideal for solo entrepreneurs, freelancers, and single-shop owners needing invoicing, expense logging, and 1 bank feed.
• **Growth Plan (₦28,000 / $35 / KES 4,500 / mo)**: ⭐ **Most Popular** — For multi-staff businesses needing automated bank reconciliation, VAT/WHT tax filing schedules, inventory, and 1-Click Year-End close.
• **Scale / Multi-Branch Plan (₦55,000 / $70 / KES 9,000 / mo)**: For expanding enterprises with multiple branches, multi-currency ledgers, custom approval workflows, and priority dedicated accountant support.

All plans include a **14-day free trial** with no credit card required.`,
    actionType: 'pricing',
    actionLabel: 'Compare All Plans'
  },
  {
    id: 'auditor-portal',
    label: '👨‍💼 External Auditor Access',
    category: 'auditor',
    question: 'Can my external auditor or consulting accountant access our books?',
    answer: `Yes! Every MsmeBooks account comes with **complimentary read-only Auditor & Accountant Seats**.

• You can invite your external Chartered Accountant (ICAN, ACCA, ICAG, SAICA) without paying for extra licenses.
• Auditors get dedicated access to the General Ledger, Trial Balance, Bank Reconciliation Reports, and Fixed Asset Register.
• Built-in audit trail timestamps every invoice creation, edit, payment, and journal entry to eliminate suspicion during annual audits.`,
    actionType: 'consultation',
    actionLabel: 'Invite Your Accountant'
  },
  {
    id: 'data-security',
    label: '🔒 Data Security & Privacy',
    category: 'security',
    question: 'Is my financial data secure and compliant with African data regulations?',
    answer: `Security is central to MsmeBooks:

• **256-bit AES Encryption** for all financial records at rest and in transit (TLS 1.3).
• **Bank-Grade Read-Only Feeds**: We use tokenized read-only connections; MsmeBooks can never move your funds.
• **African Data Protection Compliance**: Fully compliant with the Nigeria Data Protection Act (NDPA), Kenya Data Protection Act, and South Africa POPIA.
• **Automated Daily Backups**: Redundant geo-replicated backups ensure you never lose a ledger entry.`,
    actionType: 'trial',
    actionLabel: 'Start Secure Trial'
  }
];

export const KNOWLEDGE_BASE: FaqItem[] = [
  {
    question: 'What happens if our internet connection drops in rural areas?',
    answer: 'MsmeBooks supports local offline receipt and invoice drafting on mobile. Once your device reconnects to 3G/4G or Wi-Fi, transactions automatically sync to the cloud ledger.',
    tags: ['offline', 'connectivity', 'mobile']
  },
  {
    question: 'Can I manage multiple currencies like USD, GBP, NGN, and KES?',
    answer: 'Yes! The Growth and Scale tiers support multi-currency ledgers with live central bank FX feeds and automatic unrealized FX gain/loss adjustments.',
    tags: ['currency', 'fx', 'usd', 'multi-currency']
  },
  {
    question: 'Can I migrate my data from Excel or QuickBooks?',
    answer: 'Yes. Our smart CSV onboarding wizard automatically cleans, maps, and imports your existing customers, vendors, chart of accounts, and historical transactions in minutes.',
    tags: ['migration', 'quickbooks', 'excel', 'import']
  },
  {
    question: 'Do you provide onboarding training for our bookkeeping team?',
    answer: 'Yes! Every paid subscriber receives an onboarding walkthrough video session, interactive guided tours, and complimentary WhatsApp support from our African accounting specialists.',
    tags: ['onboarding', 'training', 'support']
  }
];

export interface LiveSupportSpecialist {
  region: TaxRegionCode;
  authorityShort: string;
  name: string;
  title: string;
  location: string;
  flag: string;
  avatar: string;
  specialties: string;
}

export const LIVE_SUPPORT_SPECIALISTS: LiveSupportSpecialist[] = [
  {
    region: 'NG',
    authorityShort: 'FIRS / SIRS',
    name: 'Chinedu Okafor, FCA',
    title: 'Senior Tax & Compliance Specialist',
    location: 'Lagos, Nigeria',
    flag: '🇳🇬',
    avatar: chineduAvatar,
    specialties: 'FIRS TaxPro-Max, 7.5% VAT, WHT & Year-End Close',
  },
  {
    region: 'KE',
    authorityShort: 'KRA',
    name: 'Wanjiku Karanja, CPA(K)',
    title: 'East Africa Financial Operations Lead',
    location: 'Nairobi, Kenya',
    flag: '🇰🇪',
    avatar: wanjikuAvatar,
    specialties: 'KRA eTIMS, iTax 16% VAT, M-Pesa B2B/C2B',
  },
  {
    region: 'GH',
    authorityShort: 'GRA',
    name: 'Kofi Boateng, CA',
    title: 'West Africa Audit Specialist',
    location: 'Accra, Ghana',
    flag: '🇬🇭',
    avatar: kofiAvatar,
    specialties: 'GRA VAT Flat-Rate, NHIL/GETFund Levies & CIT',
  },
  {
    region: 'ZA',
    authorityShort: 'SARS',
    name: 'Lerato Sithole, CA(SA)',
    title: 'Southern Africa Tax Advisory Lead',
    location: 'Johannesburg, South Africa',
    flag: '🇿🇦',
    avatar: leratoAvatar,
    specialties: 'SARS eFiling, VAT201, EMP201 & Section 12E SBC',
  },
  {
    region: 'RW',
    authorityShort: 'RRA',
    name: 'Amina Uwase, CPA(R)',
    title: 'Rwanda EBM & Statutory Compliance Lead',
    location: 'Kigali, Rwanda',
    flag: '🇷🇼',
    avatar: aminaAvatar,
    specialties: 'RRA e-Tax, EBM v2 Invoicing & 18% VAT',
  },
  {
    region: 'CI',
    authorityShort: 'DGI',
    name: 'Kouadio Mensah, DEC',
    title: 'OHADA & Francophone Tax Specialist',
    location: "Abidjan, Côte d'Ivoire",
    flag: '🇨🇮',
    avatar: kwameAvatar,
    specialties: 'SYSCOHADA Révisé, DGI e-impôts & 18% TVA',
  },
  {
    region: 'EG',
    authorityShort: 'ETA',
    name: 'Nadia El-Mansouri, ESAA',
    title: 'North Africa e-Invoicing & Tax Advisor',
    location: 'Cairo, Egypt',
    flag: '🇪🇬',
    avatar: chinyereAvatar,
    specialties: 'ETA e-Invoice & e-Receipt, 14% VAT & Law 152',
  },
];

export function getSpecialistForTaxRegion(
  region: TaxRegionCode | 'AUTO' | 'ALL'
): LiveSupportSpecialist {
  if (region === 'AUTO' || region === 'ALL') {
    return LIVE_SUPPORT_SPECIALISTS[0];
  }
  return (
    LIVE_SUPPORT_SPECIALISTS.find((s) => s.region === region) ??
    LIVE_SUPPORT_SPECIALISTS[0]
  );
}

export function findSmartAssistantAnswer(
  query: string,
  formatPriceUSD?: (usd: number) => string,
  currencyCode?: string
): string {
  const q = query.toLowerCase().trim();

  if (!q) {
    return "Please feel free to ask any question regarding bookkeeping, year-end account closure, FIRS/KRA/GRA/SARS taxes, or connecting your African bank feeds.";
  }

  // Check for year-end close
  if (q.includes('year-end') || q.includes('close') || q.includes('audit') || q.includes('annual report') || q.includes('financial statement')) {
    return `MsmeBooks' **1-Click Year-End Account Closure** automates your entire fiscal closing workflow:
1. Validates the trial balance and flags suspense accounts.
2. Automates depreciation, accruals, and prepayments under IFRS for SMEs.
3. Automatically rolls net profit/loss into equity retained earnings.
4. Generates an auditor-ready pack in PDF and Excel formats.

Would you like to book a 1-on-1 walkthrough with an accounting specialist or start a free 14-day trial?`;
  }

  // Check for tax questions
  if (q.includes('tax') || q.includes('firs') || q.includes('kra') || q.includes('sars') || q.includes('gra') || q.includes('vat') || q.includes('wht') || q.includes('etims')) {
    return `MsmeBooks is pre-configured for African revenue authorities:
• **Nigeria (FIRS)**: 7.5% VAT computation, automated Withholding Tax (WHT) deduction credit certificates, and CIT schedules.
• **Kenya (KRA)**: Direct eTIMS integration, automated invoice QR codes, and 16% VAT schedules.
• **Ghana (GRA)**: VAT Flat-Rate Scheme (3%), NHIL, GETFund, and Standard VAT schedules.
• **South Africa (SARS)**: 15% VAT filing packs and PAYE payroll schedules.

All invoices and expenses automatically track tax obligations in real-time so your tax filings are error-free.`;
  }

  // Check for banks and mobile money
  if (q.includes('bank') || q.includes('m-pesa') || q.includes('mpesa') || q.includes('zenith') || q.includes('access') || q.includes('gtbank') || q.includes('equity') || q.includes('statement') || q.includes('feed') || q.includes('reconcil')) {
    return `MsmeBooks connects to over **45+ commercial banks and mobile money services** across Africa:
• Safaricom M-Pesa (Daraja API for C2B Till and B2B disbursements)
• Nigerian Tier-1 & Tier-2 banks: Zenith, Access, GTBank, First Bank, UBA, Moniepoint, OPay
• Kenya & East Africa: Equity Bank, KCB, Stanbic Bank
• Ghana: Ecobank Ghana, GCB, MTN Mobile Money
• South Africa: Standard Bank, FNB, Nedbank, Capitec

Transactions sync daily with automated matching against your sales invoices and expense vouchers.`;
  }

  // Check for pricing
  if (q.includes('price') || q.includes('pricing') || q.includes('cost') || q.includes('fee') || q.includes('plan') || q.includes('how much') || q.includes('free trial')) {
    const starterStr = formatPriceUSD ? formatPriceUSD(12) : '₦12,500 / $12';
    const growthStr = formatPriceUSD ? formatPriceUSD(29) : '₦28,000 / $29';
    const scaleStr = formatPriceUSD ? formatPriceUSD(59) : '₦55,000 / $59';
    const curLabel = currencyCode ? ` (${currencyCode})` : '';

    return `MsmeBooks pricing is designed specifically for African MSMEs with localized global currency billing${curLabel}:
• **Starter Plan (Micro)**: From **${starterStr} / month** (single user & entity, mobile receipt capture, 1 bank feed).
• **Growth Plan (SME)**: From **${growthStr} / month** (⭐ **Most Popular**: automated bank reconciliation for 5 banks, statutory tax schedules, 1-Click Year-End close).
• **Pro & Practices**: From **${scaleStr} / month** (multi-branch, consolidated ledgers, Practice Portal for external accountants).

All plans come with an unconditional **14-day free trial** with zero credit card required!`;
  }

  // Check for human support / contact / consultation
  if (q.includes('human') || q.includes('agent') || q.includes('live') || q.includes('call') || q.includes('phone') || q.includes('whatsapp') || q.includes('consult')) {
    return `Our certified African accounting specialists are available to speak with you directly! You can switch to the **Live Support Session** tab right here in this window to chat immediately, or schedule a free 30-minute consultation call with our team.`;
  }

  // Check for inventory / multi-branch
  if (q.includes('inventory') || q.includes('stock') || q.includes('branch') || q.includes('store') || q.includes('shop')) {
    return `MsmeBooks includes comprehensive multi-branch inventory tracking:
• Landed cost valuation including import duties and freight fees.
• Real-time stock alerts across multiple physical retail locations or warehouses.
• Branch-segregated P&L statements so you see exactly which location is most profitable.`;
  }

  // Fallback intelligent response
  return `Thank you for your question! MsmeBooks provides automated bookkeeping, 1-click year-end closing, bank & M-Pesa reconciliation, and local statutory tax compliance (FIRS, KRA, GRA, SARS) for businesses across Africa.

Would you like to:
1. Explore our 14-day free trial
2. Book a consultation with a chartered accountant
3. Switch to our **Live Support** tab to chat with a live advisor?`;
}
