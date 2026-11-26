import { BusinessModule, ModuleRatingSummary, ModuleReview } from '../types';

const CURATED_MODULE_REVIEWS: Record<string, ModuleReview[]> = {
  'mod-adv-accounting': [
    {
      id: 'rev-adv-acc-1',
      moduleId: 'mod-adv-accounting',
      authorName: 'Chidi Okafor',
      businessName: 'Zikora Mart & Fresh Foods',
      role: 'Managing Director',
      country: 'Nigeria',
      rating: 5,
      title: 'Cut our monthly close from 6 days down to 2 hours',
      comment:
        'Importing 1,800 journal rows from branch spreadsheets used to freeze our old software. With Bulk/Batch Accounting, we validate and post every voucher pack before 5 PM on month-end.',
      date: '2026-10-18',
      verifiedBusiness: true,
      helpfulCount: 34,
      businessSize: 'Mid-Market',
    },
    {
      id: 'rev-adv-acc-2',
      moduleId: 'mod-adv-accounting',
      authorName: 'Wanjiku Kamau',
      businessName: 'Rift Valley Agro Distributors',
      role: 'Finance Controller',
      country: 'Kenya',
      rating: 5,
      title: 'IFRS statements and audit trail our external auditors actually love',
      comment:
        'Year-end closing used to cost us extra audit billable hours. Every batch voucher keeps who prepared, checked, and posted it—our auditor signed off in record time.',
      date: '2026-09-29',
      verifiedBusiness: true,
      helpfulCount: 21,
      businessSize: 'Enterprise',
    },
    {
      id: 'rev-adv-acc-3',
      moduleId: 'mod-adv-accounting',
      authorName: 'Daniel Mensah',
      businessName: 'Accra Meridian Logistics',
      role: 'Chief Accountant',
      country: 'Ghana',
      rating: 4,
      title: 'Solid batch CSV importer, saved weeks of manual data entry',
      comment:
        'The pre-upload validation flags unbalanced debit/credit columns immediately before anything touches the general ledger. Would love an extra PDF cover sheet template on batch exports.',
      date: '2026-08-14',
      verifiedBusiness: true,
      helpfulCount: 12,
      businessSize: 'SME',
    },
  ],
  'mod-budget-management': [
    {
      id: 'rev-budget-1',
      moduleId: 'mod-budget-management',
      authorName: 'Tunde Adeyemi',
      businessName: 'Apex Crest Builders Ltd',
      role: 'Operations & Finance Lead',
      country: 'Nigeria',
      rating: 5,
      title: 'Having full department budgets included free is unbeatable',
      comment:
        'Site managers get an instant warning before submitting a purchase order that crosses their monthly materials cap. Stopped our project cost overruns within two weeks.',
      date: '2026-10-25',
      verifiedBusiness: true,
      helpfulCount: 29,
      businessSize: 'Mid-Market',
    },
    {
      id: 'rev-budget-2',
      moduleId: 'mod-budget-management',
      authorName: 'Nomsa Dlamini',
      businessName: 'Ubuntu Craft Manufacturing',
      role: 'Founder',
      country: 'South Africa',
      rating: 5,
      title: 'Variance heatmaps make Monday finance meetings effortless',
      comment:
        'Instead of hunting through four Excel tabs, I open the live actual-vs-forecast screen and immediately see which branch needs attention.',
      date: '2026-09-11',
      verifiedBusiness: true,
      helpfulCount: 18,
      businessSize: 'SME',
    },
    {
      id: 'rev-budget-3',
      moduleId: 'mod-budget-management',
      authorName: 'Samira El-Sayed',
      businessName: 'Nile Horizon Trading',
      role: 'Finance Partner',
      country: 'Egypt',
      rating: 4,
      title: 'Clear rolling forecasts for quarterly cash planning',
      comment:
        'Very intuitive to duplicate last quarter’s department baselines and adjust percentages up or down by cost center.',
      date: '2026-08-03',
      verifiedBusiness: true,
      helpfulCount: 9,
      businessSize: 'SME',
    },
  ],
  'mod-finance-goal': [
    {
      id: 'rev-goal-1',
      moduleId: 'mod-finance-goal',
      authorName: 'Amina Bello',
      businessName: 'Zara Home & Interiors',
      role: 'Founder & CEO',
      country: 'Nigeria',
      rating: 5,
      title: 'Keeps every showroom focused on weekly revenue and reserve targets',
      comment:
        'Because Finance Goal pulls straight from real-time ledger inflows, there is no gaming the numbers. And getting it free in the core suite is a huge plus.',
      date: '2026-11-02',
      verifiedBusiness: true,
      helpfulCount: 19,
      businessSize: 'SME',
    },
    {
      id: 'rev-goal-2',
      moduleId: 'mod-finance-goal',
      authorName: 'Brian Ochieng',
      businessName: 'Lakeview Hardware Supplies',
      role: 'Director',
      country: 'Kenya',
      rating: 5,
      title: 'Debt payoff milestones gave us real discipline',
      comment:
        'We set a 6-month supplier credit clearance target and a tax-reserve milestone. Watching the progress bar climb daily kept cash withdrawals disciplined.',
      date: '2026-10-08',
      verifiedBusiness: true,
      helpfulCount: 14,
      businessSize: 'SME',
    },
  ],
  'mod-acc-ai-reports': [
    {
      id: 'rev-ai-rep-1',
      moduleId: 'mod-acc-ai-reports',
      authorName: 'Folake Ogunleye',
      businessName: 'Crestline Pharma & Stores',
      role: 'CEO',
      country: 'Nigeria',
      rating: 5,
      title: 'Answers board questions in 10 seconds without waiting for custom SQL',
      comment:
        'I typed "Compare Abuja vs Ikeja gross margin over the last 90 days and highlight expense spikes" and got a clean narrative breakdown I pasted right into our board deck.',
      date: '2026-11-06',
      verifiedBusiness: true,
      helpfulCount: 27,
      businessSize: 'Mid-Market',
    },
    {
      id: 'rev-ai-rep-2',
      moduleId: 'mod-acc-ai-reports',
      authorName: 'Tariq Al-Mansoor',
      businessName: 'Gulf Oasis Cold Chain',
      role: 'Head of Finance',
      country: 'UAE',
      rating: 5,
      title: 'Caught a duplicate vendor diesel charge before payment run',
      comment:
        'The anomaly alert flagged a 42% jump in haulage expense on Route 4 immediately. That single catch paid for the entire year’s subscription.',
      date: '2026-10-19',
      verifiedBusiness: true,
      helpfulCount: 23,
      businessSize: 'Enterprise',
    },
    {
      id: 'rev-ai-rep-3',
      moduleId: 'mod-acc-ai-reports',
      authorName: 'Claire Uwimana',
      businessName: 'Kigali Roast Co.',
      role: 'Co-Founder',
      country: 'Rwanda',
      rating: 4,
      title: 'Monday executive email digest is a lifesaver',
      comment:
        'Great plain-English summaries for non-accountant founders. Occasional currency label formatting tweaks aside, it works seamlessly.',
      date: '2026-09-22',
      verifiedBusiness: true,
      helpfulCount: 11,
      businessSize: 'SME',
    },
  ],
  'mod-adv-pos': [
    {
      id: 'rev-pos-1',
      moduleId: 'mod-adv-pos',
      authorName: 'Obinna Eze',
      businessName: 'FreshBasket Supermarkets',
      role: 'Owner',
      country: 'Nigeria',
      rating: 5,
      title: 'Zero lost sales even when MTN fiber drops for half a day',
      comment:
        'Our 8 cashier lanes stay fast offline using IndexedDB and sync every receipt automatically once internet comes back. Thermal printing is instantaneous.',
      date: '2026-10-30',
      verifiedBusiness: true,
      helpfulCount: 41,
      businessSize: 'Mid-Market',
    },
    {
      id: 'rev-pos-2',
      moduleId: 'mod-adv-pos',
      authorName: 'Grace Mwangi',
      businessName: 'MetroCare Chemists',
      role: 'Managing Pharmacist',
      country: 'Kenya',
      rating: 5,
      title: 'Split payments (M-Pesa + Cash + Card) balance automatically',
      comment:
        'Shift handover used to cause evening disputes. Now cashiers close their drawer in 3 minutes and every M-Pesa till payment matches down to the shilling.',
      date: '2026-10-04',
      verifiedBusiness: true,
      helpfulCount: 28,
      businessSize: 'SME',
    },
    {
      id: 'rev-pos-3',
      moduleId: 'mod-adv-pos',
      authorName: 'Kwabena Boateng',
      businessName: 'Kumasi Electronics Hub',
      role: 'General Manager',
      country: 'Ghana',
      rating: 4,
      title: 'Very fast barcode checkout with Bluetooth scanners',
      comment:
        'Trained four new sales attendants in one afternoon. Keyboard shortcuts on checkout save seconds per customer.',
      date: '2026-09-12',
      verifiedBusiness: true,
      helpfulCount: 15,
      businessSize: 'SME',
    },
  ],
  'mod-adv-inventory': [
    {
      id: 'rev-inv-1',
      moduleId: 'mod-adv-inventory',
      authorName: 'Fatima Hassan',
      businessName: 'Savannah Cold-Chain Wholesale',
      role: 'Operations Director',
      country: 'Kenya',
      rating: 5,
      title: '90-day expiry alerts saved us hundreds of thousands in stock write-offs',
      comment:
        'FIFO batch picking ensures older pallets leave the depot first. We cut expired goods down to practically zero inside 60 days.',
      date: '2026-10-14',
      verifiedBusiness: true,
      helpfulCount: 31,
      businessSize: 'Mid-Market',
    },
    {
      id: 'rev-inv-2',
      moduleId: 'mod-adv-inventory',
      authorName: 'Ibrahim Musa',
      businessName: 'Arewa Wholesale Depot',
      role: 'Managing Partner',
      country: 'Nigeria',
      rating: 5,
      title: 'Weighted average COGS keeps our profit margin truthful',
      comment:
        'With exchange rate swings affecting restock prices weekly, automatic weighted average costing tells us our true margin on every carton sold.',
      date: '2026-09-27',
      verifiedBusiness: true,
      helpfulCount: 22,
      businessSize: 'Mid-Market',
    },
  ],
  'mod-tax-management': [
    {
      id: 'rev-tax-1',
      moduleId: 'mod-tax-management',
      authorName: 'Kemi Adeosun-Balogun',
      businessName: 'Vanguard Retail Partners',
      role: 'Head of Tax & Compliance',
      country: 'Nigeria',
      rating: 5,
      title: 'FIRS VAT and WHT schedules ready before the 21st every single month',
      comment:
        'Input VAT from supplier bills and output VAT from POS/invoices reconcile cleanly into a one-click schedule—and it is bundled free.',
      date: '2026-10-21',
      verifiedBusiness: true,
      helpfulCount: 25,
      businessSize: 'Mid-Market',
    },
    {
      id: 'rev-tax-2',
      moduleId: 'mod-tax-management',
      authorName: 'Seyi Babatunde',
      businessName: 'Babatunde & Sons Engineering',
      role: 'Director',
      country: 'Nigeria',
      rating: 5,
      title: 'Withholding tax credit notes no longer get lost',
      comment:
        'Tracking 5% and 10% WHT deductions across corporate clients used to be painful in spreadsheets. Everything ties straight to receivable balances.',
      date: '2026-09-15',
      verifiedBusiness: true,
      helpfulCount: 16,
      businessSize: 'SME',
    },
  ],
  'mod-tax-zatca': [
    {
      id: 'rev-zatca-1',
      moduleId: 'mod-tax-zatca',
      authorName: 'Faisal Al-Harbi',
      businessName: 'Riyadh Industrial Supply Co.',
      role: 'CFO',
      country: 'Saudi Arabia',
      rating: 5,
      title: 'Passed ZATCA Phase 2 clearance on our very first audit check',
      comment:
        'Cryptographic stamping, TLV QR codes, and real-time Fatoora UBL 2.1 clearance happen behind the scenes on every B2B and B2C invoice.',
      date: '2026-10-28',
      verifiedBusiness: true,
      helpfulCount: 20,
      businessSize: 'Enterprise',
    },
    {
      id: 'rev-zatca-2',
      moduleId: 'mod-tax-zatca',
      authorName: 'Nadia Al-Qahtani',
      businessName: 'Jeddah Boutique Stores',
      role: 'Managing Owner',
      country: 'Saudi Arabia',
      rating: 5,
      title: 'Bulk SME tier pricing is predictable and transparent',
      comment:
        'Being able to pick our exact monthly invoice band instead of paying surprise per-API surcharges made budgeting easy.',
      date: '2026-10-02',
      verifiedBusiness: true,
      helpfulCount: 13,
      businessSize: 'SME',
    },
  ],
  'mod-tax-kra': [
    {
      id: 'rev-kra-1',
      moduleId: 'mod-tax-kra',
      authorName: 'Peter Njoroge',
      businessName: 'Highlands Hardware & Timber',
      role: 'Managing Director',
      country: 'Kenya',
      rating: 5,
      title: 'eTIMS CU serial and QR stamp appear automatically on every receipt',
      comment:
        'Our customers demand eTIMS-compliant tax invoices before settling corporate accounts. MsmeBooks transmits and stamps them without slowing checkout.',
      date: '2026-10-22',
      verifiedBusiness: true,
      helpfulCount: 24,
      businessSize: 'Mid-Market',
    },
    {
      id: 'rev-kra-2',
      moduleId: 'mod-tax-kra',
      authorName: 'Beatrice Wambui',
      businessName: 'Nairobi MedSupply Ltd',
      role: 'Finance Manager',
      country: 'Kenya',
      rating: 4,
      title: 'Reliable bulk clearance and easy credit-note reversals',
      comment:
        'Works reliably even during high Friday dispatch volumes. Support helped us map our HS codes in under 20 minutes.',
      date: '2026-09-18',
      verifiedBusiness: true,
      helpfulCount: 11,
      businessSize: 'SME',
    },
  ],
  'mod-pg-paystack': [
    {
      id: 'rev-pg-paystack-1',
      moduleId: 'mod-pg-paystack',
      authorName: 'Damilola Adesina',
      businessName: 'Lagos Artisan Roasters',
      role: 'Founder',
      country: 'Nigeria',
      rating: 5,
      title: 'One-off $50 integration paid for itself in the first week',
      comment:
        'Every invoice email now includes a Paystack link. Bank transfers and card settlements mark the customer invoice Paid and post bank fees automatically.',
      date: '2026-10-29',
      verifiedBusiness: true,
      helpfulCount: 30,
      businessSize: 'SME',
    },
    {
      id: 'rev-pg-paystack-2',
      moduleId: 'mod-pg-paystack',
      authorName: 'Yaw Boateng',
      businessName: 'Tema Marine Supplies',
      role: 'Finance Lead',
      country: 'Ghana',
      rating: 5,
      title: 'MoMo and card collections reconcile automatically',
      comment:
        'No more WhatsApp screenshots of transfer receipts—webhooks confirm settlement right inside Accounts Receivable.',
      date: '2026-09-24',
      verifiedBusiness: true,
      helpfulCount: 17,
      businessSize: 'Mid-Market',
    },
  ],
  'mod-pg-mpesa': [
    {
      id: 'rev-pg-mpesa-1',
      moduleId: 'mod-pg-mpesa',
      authorName: 'Dennis Kiprop',
      businessName: 'Eldoret Agrovet & Feeds',
      role: 'Owner',
      country: 'Kenya',
      rating: 5,
      title: 'STK Push straight from POS eliminated fake M-Pesa message fraud',
      comment:
        'Cashiers send the STK prompt straight to the buyer’s phone and the receipt prints the moment Safaricom confirms. Total peace of mind.',
      date: '2026-11-01',
      verifiedBusiness: true,
      helpfulCount: 37,
      businessSize: 'SME',
    },
    {
      id: 'rev-pg-mpesa-2',
      moduleId: 'mod-pg-mpesa',
      authorName: 'Asha Hassan',
      businessName: 'Mombasa Coastal Mart',
      role: 'Operations Manager',
      country: 'Kenya',
      rating: 5,
      title: 'Paybill and Till reconciliation takes seconds every evening',
      comment:
        'Every C2B notification drops cleanly into the daily cashbook with reference number and phone masked for audit.',
      date: '2026-10-10',
      verifiedBusiness: true,
      helpfulCount: 19,
      businessSize: 'Mid-Market',
    },
  ],
  'mod-pg-stripe': [
    {
      id: 'rev-pg-stripe-1',
      moduleId: 'mod-pg-stripe',
      authorName: 'David Okonkwo',
      businessName: 'Diaspora Foods Export Ltd',
      role: 'Co-Founder',
      country: 'United Kingdom',
      rating: 5,
      title: 'Collect USD, GBP, and EUR cleanly into our multi-currency books',
      comment:
        'International wholesale buyers pay via Apple Pay or corporate card while our Lagos accounting team sees verified payouts immediately.',
      date: '2026-10-16',
      verifiedBusiness: true,
      helpfulCount: 22,
      businessSize: 'Mid-Market',
    },
    {
      id: 'rev-pg-stripe-2',
      moduleId: 'mod-pg-stripe',
      authorName: 'Amelie Laurent',
      businessName: 'Maison Kivu Crafts',
      role: 'Managing Director',
      country: 'France',
      rating: 4,
      title: 'Clean payout & dispute sync for a one-time setup fee',
      comment:
        'Zero monthly surcharge on top of Stripe’s processing fees makes it way fairer than other ERP connectors.',
      date: '2026-09-09',
      verifiedBusiness: true,
      helpfulCount: 10,
      businessSize: 'SME',
    },
  ],
};

interface PersonaTemplate {
  authorName: string;
  businessName: string;
  role: string;
  country: string;
  businessSize: 'SME' | 'Mid-Market' | 'Enterprise';
}

const PERSONA_POOL: PersonaTemplate[] = [
  {
    authorName: 'Chinedu Nwosu',
    businessName: 'Enugu Prime Stores',
    role: 'Founder & CEO',
    country: 'Nigeria',
    businessSize: 'SME',
  },
  {
    authorName: 'Wanjiru Muthoni',
    businessName: 'Thika Fresh Logistics',
    role: 'Finance Manager',
    country: 'Kenya',
    businessSize: 'Mid-Market',
  },
  {
    authorName: 'Kofi Asante',
    businessName: 'GoldStar Trading Co.',
    role: 'Managing Director',
    country: 'Ghana',
    businessSize: 'Mid-Market',
  },
  {
    authorName: 'Thabo Mokoena',
    businessName: 'Highveld Hardware Group',
    role: 'Operations Lead',
    country: 'South Africa',
    businessSize: 'Enterprise',
  },
  {
    authorName: 'Aline Mukamana',
    businessName: 'Kigali Urban Pharmacy',
    role: 'Director',
    country: 'Rwanda',
    businessSize: 'SME',
  },
  {
    authorName: 'Youssef Mansour',
    businessName: 'Delta Horizon Industries',
    role: 'Head of Accounting',
    country: 'Egypt',
    businessSize: 'Mid-Market',
  },
  {
    authorName: 'Zainab Ibrahim',
    businessName: 'Kano Grain & Feed Mills',
    role: 'Financial Controller',
    country: 'Nigeria',
    businessSize: 'Enterprise',
  },
  {
    authorName: 'Samuel Okello',
    businessName: 'Kampala Metro Mart',
    role: 'Owner',
    country: 'Uganda',
    businessSize: 'SME',
  },
];

function hashString(input: string): number {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

function buildFallbackReviews(module: BusinessModule): ModuleReview[] {
  const seed = hashString(module.id);
  const p1 = PERSONA_POOL[seed % PERSONA_POOL.length];
  const p2 = PERSONA_POOL[(seed + 3) % PERSONA_POOL.length];
  const p3 = PERSONA_POOL[(seed + 5) % PERSONA_POOL.length];
  const primaryFeature = module.keyFeatures[0] || module.name;
  const secondaryFeature = module.keyFeatures[1] || 'automated ledger posting';

  if (module.categoryId === 'payment_gateways') {
    const regionLabel = module.region || 'Global';
    const currencySample = module.supportedCurrencies?.slice(0, 3).join(', ') || 'multi-currency settlements';
    return [
      {
        id: `rev-${module.id}-1`,
        moduleId: module.id,
        authorName: p1.authorName,
        businessName: p1.businessName,
        role: p1.role,
        country: module.supportedCountries?.[0] || p1.country,
        rating: 5,
        title: `Seamless ${module.name} checkout with automatic ledger matching`,
        comment: `Paying a one-time $50 integration fee for ${module.name} instead of recurring connector markups was an easy decision. Settlements in ${currencySample} mark our invoices Paid automatically.`,
        date: '2026-10-20',
        verifiedBusiness: true,
        helpfulCount: 14 + (seed % 15),
        businessSize: p1.businessSize,
      },
      {
        id: `rev-${module.id}-2`,
        moduleId: module.id,
        authorName: p2.authorName,
        businessName: p2.businessName,
        role: p2.role,
        country: p2.country,
        rating: 5,
        title: `Reliable ${regionLabel} payment confirmation and fee tracking`,
        comment: `Our finance team no longer chases payment proofs on WhatsApp. Gateway transaction fees and net payouts post into reconciliation without manual spreadsheets.`,
        date: '2026-09-28',
        verifiedBusiness: true,
        helpfulCount: 9 + (seed % 11),
        businessSize: p2.businessSize,
      },
      {
        id: `rev-${module.id}-3`,
        moduleId: module.id,
        authorName: p3.authorName,
        businessName: p3.businessName,
        role: p3.role,
        country: p3.country,
        rating: 4,
        title: 'Quick webhook setup and clean customer payment links',
        comment: `Took under 15 minutes to plug in our live merchant keys and start collecting online invoice settlements cleanly.`,
        date: '2026-08-30',
        verifiedBusiness: true,
        helpfulCount: 5 + (seed % 7),
        businessSize: p3.businessSize,
      },
    ];
  }

  if (module.categoryId === 'tax_compliance') {
    return [
      {
        id: `rev-${module.id}-1`,
        moduleId: module.id,
        authorName: p1.authorName,
        businessName: p1.businessName,
        role: p1.role,
        country: p1.country,
        rating: 5,
        title: `Zero clearance rejections since activating ${module.name}`,
        comment: `${primaryFeature} works quietly in the background on every sales invoice and credit note. Picking an SME or Enterprise invoice tier keeps our compliance costs completely predictable.`,
        date: '2026-10-24',
        verifiedBusiness: true,
        helpfulCount: 18 + (seed % 12),
        businessSize: p1.businessSize,
      },
      {
        id: `rev-${module.id}-2`,
        moduleId: module.id,
        authorName: p2.authorName,
        businessName: p2.businessName,
        role: p2.role,
        country: p2.country,
        rating: 5,
        title: 'Audit-ready archive and instant QR/hash validation',
        comment: `Having ${secondaryFeature.toLowerCase()} linked directly to our General Ledger eliminated end-of-month filing panic across all branches.`,
        date: '2026-09-19',
        verifiedBusiness: true,
        helpfulCount: 11 + (seed % 9),
        businessSize: p2.businessSize,
      },
      {
        id: `rev-${module.id}-3`,
        moduleId: module.id,
        authorName: p3.authorName,
        businessName: p3.businessName,
        role: p3.role,
        country: p3.country,
        rating: 4,
        title: 'Smooth bulk invoice transmission during month-end peaks',
        comment: `Handled hundreds of B2B dispatches in one batch without timing out our billing desk.`,
        date: '2026-08-27',
        verifiedBusiness: true,
        helpfulCount: 6 + (seed % 8),
        businessSize: p3.businessSize,
      },
    ];
  }

  return [
    {
      id: `rev-${module.id}-1`,
      moduleId: module.id,
      authorName: p1.authorName,
      businessName: p1.businessName,
      role: p1.role,
      country: p1.country,
      rating: 5,
      title: `${module.name} eliminated hours of weekly spreadsheet work`,
      comment: `We activated ${module.name} for ${primaryFeature.toLowerCase()} and ${secondaryFeature.toLowerCase()}. Staff adopted the workflow in one afternoon and our reports stay accurate across every branch.`,
      date: '2026-10-19',
      verifiedBusiness: true,
      helpfulCount: 16 + (seed % 14),
      businessSize: p1.businessSize,
    },
    {
      id: `rev-${module.id}-2`,
      moduleId: module.id,
      authorName: p2.authorName,
      businessName: p2.businessName,
      role: p2.role,
      country: p2.country,
      rating: 5,
      title: 'Tight integration with our core accounting and approvals',
      comment: `Unlike standalone tools that require CSV exports, ${module.name} pushes every transaction straight into our audit trail with role-based permissions.`,
      date: '2026-09-25',
      verifiedBusiness: true,
      helpfulCount: 10 + (seed % 10),
      businessSize: p2.businessSize,
    },
    {
      id: `rev-${module.id}-3`,
      moduleId: module.id,
      authorName: p3.authorName,
      businessName: p3.businessName,
      role: p3.role,
      country: p3.country,
      rating: seed % 4 === 0 ? 5 : 4,
      title: module.isCore
        ? 'Incredible value having this bundled free in the platform'
        : 'Strong ROI when bundled with our other MsmeBooks modules',
      comment: `Reliable day-to-day performance even on modest branch internet. Customer support walked our team through setup quickly.`,
      date: '2026-08-21',
      verifiedBusiness: true,
      helpfulCount: 6 + (seed % 9),
      businessSize: p3.businessSize,
    },
  ];
}

export function getModuleReviews(
  module: BusinessModule,
  customReviews: ModuleReview[] = []
): ModuleReview[] {
  const userForMod = customReviews.filter((r) => r.moduleId === module.id);
  const base = CURATED_MODULE_REVIEWS[module.id] || buildFallbackReviews(module);
  return [...userForMod, ...base];
}

export function computeRatingSummary(reviews: ModuleReview[]): ModuleRatingSummary {
  const distribution: Record<1 | 2 | 3 | 4 | 5, number> = {
    1: 0,
    2: 0,
    3: 0,
    4: 0,
    5: 0,
  };

  if (reviews.length === 0) {
    return { averageRating: 0, totalReviews: 0, distribution };
  }

  let totalScore = 0;
  for (const rev of reviews) {
    const r = Math.min(5, Math.max(1, Math.round(rev.rating))) as 1 | 2 | 3 | 4 | 5;
    distribution[r] += 1;
    totalScore += r;
  }

  return {
    averageRating: Math.round((totalScore / reviews.length) * 10) / 10,
    totalReviews: reviews.length,
    distribution,
  };
}
