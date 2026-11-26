import { FaqItem } from '../types';

export const FAQS_DATA: FaqItem[] = [
  {
    id: 'faq-1',
    category: 'General',
    question: 'What is MsmeBooks?',
    answer: 'MsmeBooks is a modern, enterprise-grade business management and accounting platform engineered specifically for African micro, small, and medium-sized enterprises (MSMEs). It integrates bookkeeping, automated bank reconciliation, tax and regulatory compliance tracking, and year-end accounts closure into one easy-to-use, cloud-hosted workspace.',
  },
  {
    id: 'faq-2',
    category: 'General',
    question: 'Who is MsmeBooks designed for?',
    answer: 'MsmeBooks is designed for African business owners, growing startups, retail shops, contractors, hospitality businesses, professional service providers, and the accounting professionals (chartered accountants, bookkeepers, tax advisors) who support them. Whether you are a sole entrepreneur or managing a 5-branch company, MsmeBooks scales to your volume.',
  },
  {
    id: 'faq-3',
    category: 'Accountants',
    question: 'Can my accountant access my business records?',
    answer: 'Yes! MsmeBooks features a dedicated "Accountant & Advisor Portal". You can invite your internal bookkeeper or external accounting firm with granular role-based permissions. They can review general ledgers, leave audit notes, post adjusting journal vouchers, verify tax calculations, and generate certified financial statements without having permission to initiate bank transfers or alter sensitive owner settings.',
  },
  {
    id: 'faq-4',
    category: 'Reconciliation',
    question: 'Does MsmeBooks support bank reconciliation?',
    answer: 'Absolutely. Bank reconciliation is one of our flagship capabilities. MsmeBooks supports automated bank statement uploads and direct bank feeds across major African commercial banks and mobile money services (Access Bank, GTBank, Zenith, KCB, Stanbic, Flutterwave, Paystack, M-Pesa, etc.). Our intelligent matching engine matches up to 98.6% of entries automatically and highlights unmatched discrepancies for fast resolution.',
  },
  {
    id: 'faq-5',
    category: 'Reconciliation',
    question: 'Can I manage year-end accounts?',
    answer: 'Yes. Year-end financial closing is streamlined through an interactive 5-step guided closing pipeline: Review Transactions → Reconcile Accounts → Adjust Entries → Generate Reports → Close Financial Year. Once finalized, you can lock the financial period to prevent accidental historical tampering and export a full audit-ready binder for external statutory auditors.',
  },
  {
    id: 'faq-6',
    category: 'Tax & Compliance',
    question: 'Can MsmeBooks help with tax reconciliation and compliance?',
    answer: 'Yes. MsmeBooks provides automated tax reconciliation for Value Added Tax (VAT), Withholding Tax (WHT), PAYE employee payroll deductions, and Company Income Tax (CIT). The system tracks your statutory deadlines, maintains digital invoice documentation, identifies tax exceptions, and generates tax-ready schedules aligned with revenue services like FIRS (Nigeria), KRA eTIMS (Kenya), GRA (Ghana), and SARS (South Africa).',
  },
  {
    id: 'faq-7',
    category: 'General',
    question: 'Can multiple users collaborate on one business?',
    answer: 'Yes, MsmeBooks offers multi-user collaboration with customized user roles (Owner, Financial Controller, Cashier / Invoicer, Auditor, and External Accountant). Team members can work simultaneously from different devices with real-time updates and an immutable activity audit trail.',
  },
  {
    id: 'faq-8',
    category: 'Security',
    question: 'Is my financial data secure?',
    answer: 'Security and confidentiality are foundational. MsmeBooks employs bank-grade 256-bit TLS/SSL encryption in transit and AES-256 encryption at rest. All infrastructure is hosted in enterprise ISO-27001 certified cloud environments with multi-region redundancy, automated hourly offsite backups, and strict adherence to the Nigeria Data Protection Act (NDPA), POPIA, and international data protection standards.',
  },
  {
    id: 'faq-9',
    category: 'General',
    question: 'Can I manage multiple branches or businesses?',
    answer: 'Yes. You can manage multiple subsidiaries, sister companies, or distinct retail/hospitality branches under one login account. Our Multi-Branch feature allows you to view individual branch Profit & Loss statements or consolidate group accounts with a single click.',
  },
  {
    id: 'faq-10',
    category: 'General',
    question: 'Can I access MsmeBooks from my phone?',
    answer: 'Yes! MsmeBooks is fully responsive and optimized for mobile devices, tablets, laptops, and POS terminals. You can snap receipts directly with your smartphone camera, issue invoices on WhatsApp to customers while on the move, and review daily cash positions from any mobile web browser.',
  },
];
