import babatundeAvatar from '../assets/images/avatar_babatunde_adeleke_1795470251698.jpg';
import aminaAvatar from '../assets/images/avatar_amina_uwase_1795470250385.jpg';
import kwameAvatar from '../assets/images/avatar_kwame_mensah_1795470486934.jpg';
import leratoAvatar from '../assets/images/avatar_lerato_sithole_1795470250814.jpg';

export interface StoryMilestone {
  month: string;
  title: string;
  description: string;
  metric: string;
}

export interface GrowthStory {
  id: string;
  businessName: string;
  founder: string;
  founderRole: string;
  industry: string;
  city: string;
  country: string;
  region: 'West Africa' | 'East Africa' | 'Southern Africa' | 'North Africa';
  flag: string;
  currency: string;
  avatar: string;
  businessSize: string;
  coordinates: { x: number; y: number }; // SVG percentage coordinates on Africa map (0-100)
  highlightStat: string;
  highlightLabel: string;
  beforeSituation: string;
  solutionProvided: string;
  keyOutcomes: string[];
  metrics: {
    label: string;
    value: string;
    change: string;
  }[];
  timeline: StoryMilestone[];
  quote: string;
}

export const GROWTH_STORIES: GrowthStory[] = [
  {
    id: 'eko-haulage',
    businessName: 'Eko Freight & Haulage Ltd',
    founder: 'Babatunde Adeleke',
    founderRole: 'Managing Director & Founder',
    industry: 'Logistics & Haulage',
    city: 'Lagos',
    country: 'Nigeria',
    region: 'West Africa',
    flag: '🇳🇬',
    currency: 'NGN (₦)',
    avatar: babatundeAvatar,
    businessSize: '42 Employees • 36 Trucks',
    coordinates: { x: 38, y: 52 }, // West Africa (Nigeria)
    highlightStat: '₦34.2M',
    highlightLabel: 'Tax credits reconciled with FIRS',
    beforeSituation: 'Drivers returned paper fuel receipts in crumpled envelopes weeks late. Missing Withholding Tax (WHT) credit notes caused dual-taxation penalties and an 8-month delay in audited year-end accounts.',
    solutionProvided: 'MsmeBooks automated SMS/WhatsApp expense submission for fleet drivers, direct Zenith & Access Bank API feed reconciliation, and automated monthly FIRS VAT/WHT computation schedules.',
    keyOutcomes: [
      'Year-end accounts closed in 4 business days vs 8 months previously',
      'Zero penalty assessments across 2 consecutive financial audits',
      'Bank credit line increased from ₦25M to ₦120M backed by clean books'
    ],
    metrics: [
      { label: 'Reconciliation Speed', value: '4 mins/day', change: '96% faster' },
      { label: 'WHT Leakage', value: '₦0', change: '100% recovered' },
      { label: 'Fleet Growth', value: '36 Trucks', change: '+14 trucks in 18 mo' }
    ],
    timeline: [
      {
        month: 'Month 1',
        title: 'Centralized 5 Commercial Accounts',
        description: 'Linked Zenith, Access, and GTBank corporate accounts; automatically ingested 6,800 historic transactions.',
        metric: '100% historical data mapped'
      },
      {
        month: 'Month 3',
        title: 'Driver Expense Automation',
        description: 'Onboarded 36 drivers to mobile receipt logging; fuel allowances tracked against actual GPS odometer logs.',
        metric: '₦4.8M monthly leakage cut'
      },
      {
        month: 'Month 6',
        title: 'Automated FIRS Tax Filing',
        description: 'Accountant reconciled all vendor WHT deductions with automated deduction credit notes directly exportable.',
        metric: 'Audit-ready tax pack'
      },
      {
        month: 'Month 12',
        title: '1-Click Year-End Closure',
        description: 'Locked books on Dec 31st with zero discrepancy; generated IFRS-compliant trial balance for commercial lenders.',
        metric: '₦120M credit facility secured'
      }
    ],
    quote: "Before MsmeBooks, our year-end closing was an exhausting 8-month battle that cost us huge fines. Today, our external auditor inspects reconciled books within 48 hours."
  },
  {
    id: 'kigali-fresh',
    businessName: 'Kigali Harvest Agricoop',
    founder: 'Amina Uwase & David Mwangi',
    founderRole: 'Co-Founders & Chief Agronomist',
    industry: 'Agri-processing & Export',
    city: 'Kigali & Nairobi',
    country: 'Rwanda & Kenya',
    region: 'East Africa',
    flag: '🇷🇼',
    currency: 'RWF / KES',
    avatar: aminaAvatar,
    businessSize: '85 Outgrowers • 18 Full-time',
    coordinates: { x: 67, y: 55 }, // East Africa
    highlightStat: '4,200+',
    highlightLabel: 'Monthly M-Pesa farmer payments auto-matched',
    beforeSituation: 'Dispersed payments sent via M-Pesa and mobile money to rural smallholders caused massive unreconciled ledger discrepancies with Equity Bank accounts and KRA eTIMS e-invoicing compliance.',
    solutionProvided: 'Unified M-Pesa Till & Bank automated synchronization, multi-currency ledger (KES/RWF/USD), and real-time electronic tax invoice matching.',
    keyOutcomes: [
      'Eliminated 3-week payment reconciliation delay for 85 smallholder co-ops',
      'Full compliance with KRA eTIMS statutory invoicing requirements',
      'Secured $350k African Development Bank export acceleration grant'
    ],
    metrics: [
      { label: 'Auto-Match Rate', value: '99.4%', change: 'Zero manual matching' },
      { label: 'Farmer Settlement', value: 'Same Day', change: 'From 18 days' },
      { label: 'Export Volume', value: '48 Tonnes/mo', change: '+220% YoY' }
    ],
    timeline: [
      {
        month: 'Month 1',
        title: 'M-Pesa & Bank API Sync',
        description: 'Integrated Safaricom M-Pesa Daraja API and Equity Bank business accounts with automated categorization.',
        metric: '4,200 txns/mo synced'
      },
      {
        month: 'Month 4',
        title: 'Statutory eTIMS Integration',
        description: 'Configured automated digital tax receipts for every outward consignment leaving the packhouse.',
        metric: '100% tax compliant'
      },
      {
        month: 'Month 8',
        title: 'Multi-Currency Hedging Ledger',
        description: 'Real-time conversion of European buyer Euro contracts into local RWF and KES farmer disbursements.',
        metric: '0 FX reconciliation errors'
      },
      {
        month: 'Month 12',
        title: 'Institutional Audit Clean Sheet',
        description: 'Clean financial audit presented to development finance partners without a single qualification note.',
        metric: '$350k grant unlocked'
      }
    ],
    quote: "Our rural farmers get paid on time because we don't spend weeks untangling mobile money receipts. MsmeBooks is the financial engine behind our export scale."
  },
  {
    id: 'africraft-ghana',
    businessName: 'AfriCraft Leatherworks',
    founder: 'Kwame Mensah',
    founderRole: 'Creative Director & CEO',
    industry: 'Fashion, Manufacturing & Retail',
    city: 'Accra',
    country: 'Ghana',
    region: 'West Africa',
    flag: '🇬🇭',
    currency: 'GHS (GH₵)',
    avatar: kwameAvatar,
    businessSize: '24 Craftsmen • 3 Stores + Online',
    coordinates: { x: 31, y: 53 }, // West Africa (Ghana)
    highlightStat: '3.4x',
    highlightLabel: 'Revenue growth with investor-grade statements',
    beforeSituation: 'Three retail stores in Osu, Accra Mall, and Kumasi were running separate POS software with no centralized inventory valuation or GRA VAT flat-rate reconciliation.',
    solutionProvided: 'Multi-branch cloud consolidation, automated landed cost of goods tracking for imported hardware, and GRA VAT invoice integration.',
    keyOutcomes: [
      'Inventory write-offs slashed by 78% via accurate cost-of-goods ledgers',
      'Daily consolidated P&L across all 3 retail branches and global Shopify store',
      'Raised $180k Angel round within 3 weeks using audited MsmeBooks statements'
    ],
    metrics: [
      { label: 'Branch Audit Time', value: '45 mins', change: 'From 5 days' },
      { label: 'Gross Margin Visibility', value: '54.2%', change: '+12% optimized' },
      { label: 'Export Markets', value: '9 Countries', change: 'US, UK, Germany, Kenya' }
    ],
    timeline: [
      {
        month: 'Month 1',
        title: 'Consolidated Branch Ledgers',
        description: 'Connected Accra, Kumasi, and online stores into a single chart of accounts with branch segregation.',
        metric: '3 branches synchronized'
      },
      {
        month: 'Month 3',
        title: 'Landed Cost Inventory Calculation',
        description: 'Auto-attributed import duties, air freight, and tannery raw materials directly into unit margins.',
        metric: 'True SKU profit margins'
      },
      {
        month: 'Month 6',
        title: 'GRA VAT Flat-Rate Reconciliation',
        description: 'Automated 3% VAT Flat Rate Scheme computation for domestic sales and zero-rated exports.',
        metric: 'Zero filing penalties'
      },
      {
        month: 'Month 12',
        title: 'Due Diligence Data Room',
        description: 'Exported complete historical general ledger, bank statements, and tax clearances to angel investors.',
        metric: '$180k Seed round closed'
      }
    ],
    quote: "Investors told us our financial records looked cleaner than most Series-A tech companies. MsmeBooks gave a traditional craft business Silicon Valley-grade financial clarity."
  },
  {
    id: 'ubuntu-hospitality',
    businessName: 'Ubuntu Sanctuary Lodges & Dining',
    founder: 'Lerato Sithole & Pieter van Zyl',
    founderRole: 'Operating Partners',
    industry: 'Hospitality & Eco-Tourism',
    city: 'Cape Town & Kruger',
    country: 'South Africa',
    region: 'Southern Africa',
    flag: '🇿🇦',
    currency: 'ZAR (R)',
    avatar: leratoAvatar,
    businessSize: '4 Lodges • 62 Staff Members',
    coordinates: { x: 54, y: 88 }, // Southern Africa
    highlightStat: 'R180,000',
    highlightLabel: 'Saved annually in accounting overtime & audit fees',
    beforeSituation: 'Seasonal occupancy created erratic cash flow peaks and valleys. Bookkeepers struggled with multi-location petty cash, seasonal hospitality wages, SARS PAYE, and tourist VAT refunds.',
    solutionProvided: 'MsmeBooks multi-entity lodge ledger, automated Standard Bank & FNB feeds, accountant real-time portal, and seasonal staff payroll reconciliation.',
    keyOutcomes: [
      'Accountant practice reviews financial health in 2 hours instead of 14 days',
      'Transparent cash-flow runway forecasting 6 months in advance of low season',
      'Flawless SARS compliance with zero discrepancies in PAYE and tourist VAT'
    ],
    metrics: [
      { label: 'Monthly Close', value: 'Day 2', change: 'From Day 22' },
      { label: 'Petty Cash Discrepancy', value: '0.00%', change: '100% digital vouchers' },
      { label: 'Occupancy Margin', value: '38.6%', change: '+8.4% profit increase' }
    ],
    timeline: [
      {
        month: 'Month 1',
        title: 'Multi-Lodge Digital Shift',
        description: 'Connected 4 properties with decentralized manager approvals and centralized head office ledger.',
        metric: '4 lodges unified'
      },
      {
        month: 'Month 3',
        title: 'Seasonal Payroll & SARS PAYE',
        description: 'Automated seasonal guide and kitchen staff tax deductions with direct SARS eFiling reconciliation.',
        metric: '100% PAYE accuracy'
      },
      {
        month: 'Month 7',
        title: 'Cash Runway Predictor',
        description: 'Used historical cash trends to prepare working capital cushions for low-season maintenance periods.',
        metric: '6-month runway secured'
      },
      {
        month: 'Month 12',
        title: 'Year-End Audit Signoff',
        description: 'External Chartered Accountant signed off complete annual financial statements within 5 days of year-end.',
        metric: 'R180k cost saved'
      }
    ],
    quote: "Managing remote safari lodges used to mean endless lost receipts and delayed financial reports. With MsmeBooks, our partner accountant in Johannesburg has real-time visibility every single morning."
  },
  {
    id: 'nile-roasters',
    businessName: 'Nile Artisan Specialty Roasters',
    founder: 'Tarek Mansour',
    founderRole: 'Founder & Head of Operations',
    industry: 'Food & Beverage / Retail Chain',
    city: 'Cairo & Alexandria',
    country: 'Egypt',
    region: 'North Africa',
    flag: '🇪🇬',
    currency: 'EGP (E£)',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80',
    businessSize: '9 Cafes • 1 Central Roastery',
    coordinates: { x: 62, y: 19 }, // North Africa (Egypt)
    highlightStat: '99.8%',
    highlightLabel: 'POS card-settlement automated bank reconciliation',
    beforeSituation: 'Nine retail branches handling thousands of daily credit card, Fawry, and cash transactions resulted in chronic settlement timing delays and unexplained bank charges.',
    solutionProvided: 'High-frequency merchant settlement reconciliation with CIB and Banque Misr feeds, centralized supplier ledger for green coffee bean imports.',
    keyOutcomes: [
      'Eliminated unrecorded bank merchant processing fee deductions of over 140,000 EGP',
      'Streamlined supplier payments for imported Ethiopian & Colombian coffee lots',
      'Opened 4 new storefronts ahead of schedule with clear cash flow predictability'
    ],
    metrics: [
      { label: 'Reconciliation Match', value: '99.8%', change: 'From 72% manual' },
      { label: 'Hidden Fee Recoveries', value: '142,000 EGP', change: 'Overcharged fees reclaimed' },
      { label: 'Store Footprint', value: '9 Locations', change: '+4 new cafes in 1 yr' }
    ],
    timeline: [
      {
        month: 'Month 1',
        title: 'Bank & POS Feed Synchronization',
        description: 'Linked CIB merchant terminal settlement files directly to bank deposits, eliminating ghost charges.',
        metric: '22,000 txns/mo reconciled'
      },
      {
        month: 'Month 4',
        title: 'Central Roastery Cost Allocation',
        description: 'Automated transfer pricing and batch roasting expenses across the 9 retail retail branches.',
        metric: 'Precise store profit center P&L'
      },
      {
        month: 'Month 8',
        title: 'ETA Electronic Invoicing Compliance',
        description: 'Full integration with Egyptian Tax Authority (ETA) e-invoice and e-receipt systems.',
        metric: 'Fully compliant e-receipts'
      },
      {
        month: 'Month 12',
        title: 'Franchise & Expansion Deck',
        description: 'Utilized verified unit economics and multi-branch financial reports to secure regional franchise partners.',
        metric: '4 new locations funded'
      }
    ],
    quote: "In high-volume retail cafes, you lose thousands if POS terminal settlements don't match bank deposits. MsmeBooks spots every single discrepancy before you go to bed."
  }
];

export const REGIONAL_STATS = {
  westAfrica: {
    label: 'West Africa',
    countries: 'Nigeria, Ghana, Côte d\'Ivoire, Senegal',
    activeBusinesses: '6,400+',
    avgCloseTime: '3.2 days',
    taxComplianceRate: '99.1%',
    capitalUnlocked: '$42M+'
  },
  eastAfrica: {
    label: 'East Africa',
    countries: 'Kenya, Rwanda, Tanzania, Uganda',
    activeBusinesses: '4,800+',
    avgCloseTime: '2.8 days',
    taxComplianceRate: '99.6%',
    capitalUnlocked: '$38M+'
  },
  southernAfrica: {
    label: 'Southern Africa',
    countries: 'South Africa, Zambia, Botswana, Namibia',
    activeBusinesses: '3,200+',
    avgCloseTime: '3.0 days',
    taxComplianceRate: '98.9%',
    capitalUnlocked: '$31M+'
  },
  northAfrica: {
    label: 'North Africa',
    countries: 'Egypt, Morocco, Tunisia',
    activeBusinesses: '2,100+',
    avgCloseTime: '3.5 days',
    taxComplianceRate: '99.3%',
    capitalUnlocked: '$24M+'
  }
};
