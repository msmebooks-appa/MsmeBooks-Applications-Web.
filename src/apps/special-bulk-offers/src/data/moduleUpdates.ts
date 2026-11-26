import { BusinessModule, ModuleUpdateInfo } from '../types';

/**
 * Curated release & security updates for marketplace modules.
 * Purchased modules with entries here trigger update alerts in the Navbar notification bell,
 * and every listed module displays a 'New Update' badge on its marketplace card.
 */
export const MODULE_UPDATES: Record<string, ModuleUpdateInfo> = {
  'mod-adv-accounting': {
    id: 'upd-adv-accounting-2026-11',
    releasedAt: 'Nov 14, 2026',
    updateType: 'security',
    title: 'Signed Batch Journal Locks & Period Freeze',
    summary:
      'Adds cryptographic approval locks on closed accounting periods and role-verified reversal permissions for high-volume bulk journal imports.',
    highlights: [
      'Cryptographic lock hashes on closed fiscal months',
      'Dual-signoff requirement before journal reversals',
      'Automated anomaly alerts on off-hours ledger edits',
    ],
  },
  'mod-adv-pos': {
    id: 'upd-adv-pos-2026-11',
    releasedAt: 'Nov 15, 2026',
    updateType: 'feature',
    title: 'Split Tender Receipts & Offline Queue Compression',
    summary:
      'Cashiers can now split single checkouts across cash, card, and transfer while offline transactions sync 3x faster on low-bandwidth branches.',
    highlights: [
      'Instant Cash + Transfer + Card split payments on one receipt',
      'Compressed offline IndexedDB receipt queue sync',
      'Customizable thermal barcode footer QR links',
    ],
  },
  'mod-adv-inventory': {
    id: 'upd-adv-inventory-2026-11',
    releasedAt: 'Nov 13, 2026',
    updateType: 'feature',
    title: 'Smart Low-Stock Velocity & Batch Margin Alerts',
    summary:
      'Automatically flags fast-moving SKUs ahead of stockout using 30-day sales velocity and highlights batch cost price shifts at goods receipt.',
    highlights: [
      'Dynamic safety-stock thresholds per warehouse',
      'Supplier cost variance alerts during stock-in',
      'One-click CSV export for cyclic stock counts',
    ],
  },
  'mod-multi-branch-inv': {
    id: 'upd-multi-branch-inv-2026-11',
    releasedAt: 'Nov 12, 2026',
    updateType: 'security',
    title: 'Branch Isolation Guards & Cross-Store Token Rotation',
    summary:
      'Hardens branch-level stock visibility rules and enforces short-lived scoped tokens for remote store managers accessing HQ balances.',
    highlights: [
      'Strict branch-scoped inventory read/write policies',
      'Automatic hourly session token rotation per terminal',
      'Full audit log of inter-branch transfer overrides',
    ],
  },
  'mod-multi-warehouse': {
    id: 'upd-multi-warehouse-2026-11',
    releasedAt: 'Nov 11, 2026',
    updateType: 'feature',
    title: 'Bin-Level Putaway Routing & Cold-Chain Logs',
    summary:
      'Introduces zone and bin-shelf routing sheets for receiving teams alongside optional temperature check logging for sensitive stock.',
    highlights: [
      'Guided aisle and bin putaway picklists',
      'Batch cold-chain compliance timestamps',
      'Live depot capacity utilization bar in HQ view',
    ],
  },
  'mod-stock-transfer': {
    id: 'upd-stock-transfer-2026-11',
    releasedAt: 'Nov 10, 2026',
    updateType: 'security',
    title: 'OTP Dispatch Handover & Discrepancy Signing',
    summary:
      'Requires recipient branch PIN or OTP confirmation before in-transit stock leaves the clearing ledger, eliminating phantom transfer losses.',
    highlights: [
      'Mandatory receiver PIN verification on arrival',
      'Locked variance notes for damaged-in-transit units',
      'Automatic shrink posting to branch audit trail',
    ],
  },
  'mod-tax-management': {
    id: 'upd-tax-management-2026-11',
    releasedAt: 'Nov 15, 2026',
    updateType: 'feature',
    title: 'Statutory VAT & WHT Rate Schedule Refresh',
    summary:
      'Includes updated Withholding Tax exemption thresholds and streamlined monthly remittance summary exports across Nigeria, Ghana, and Kenya.',
    highlights: [
      'Updated WHT schedule classifications by vendor type',
      'One-click monthly VAT input/output schedule export',
      'Automated credit note tax reversal matching',
    ],
  },
  'mod-tax-zatca': {
    id: 'upd-tax-zatca-2026-11',
    releasedAt: 'Nov 14, 2026',
    updateType: 'security',
    title: 'ZATCA Wave Phase-2 CSID Auto-Renewal & XML Hardening',
    summary:
      'Adds automated Cryptographic Stamp Identifier renewal reminders and strict XSD schema pre-checks before Fatoora gateway clearance.',
    highlights: [
      'Proactive 30-day CSID certificate renewal alerts',
      'Pre-submission UBL 2.1 XML schema validation',
      'Tamper-evident hash chain continuity checks',
    ],
  },
  'mod-tax-nrs': {
    id: 'upd-tax-nrs-2026-11',
    releasedAt: 'Nov 15, 2026',
    updateType: 'feature',
    title: 'Batch IRN Signing & Bulk Clearance Retry Queue',
    summary:
      'Processes high-volume retail and B2B invoices in parallel batches with automatic backoff retries when revenue gateway latency spikes.',
    highlights: [
      'Bulk IRN batch signing for Enterprise volumes',
      'Resilient retry queue for intermittent connectivity',
      'Instant downloadable NRS clearance verification PDF',
    ],
  },
  'mod-tax-kra': {
    id: 'upd-tax-kra-2026-11',
    releasedAt: 'Nov 12, 2026',
    updateType: 'feature',
    title: 'eTIMS VSCU Offline Buffer & Credit Note Linking',
    summary:
      'Buffers Control Unit signatures cleanly during brief internet drops and links credit notes automatically to original KRA receipt numbers.',
    highlights: [
      'Zero-loss eTIMS offline receipt queue',
      'Direct parent-invoice linking on credit memos',
      'Synced HS code lookup inside item master',
    ],
  },
  'mod-financial-reporting': {
    id: 'upd-fin-reporting-2026-11',
    releasedAt: 'Nov 11, 2026',
    updateType: 'feature',
    title: 'Consolidated Multi-Currency Cash Flow & Board Pack PDF',
    summary:
      'Adds one-click boardroom PDF packs combining branch P&L comparison, gross margin trends, and multi-currency FX translation notes.',
    highlights: [
      'Side-by-side branch profitability scorecards',
      'Automatic FX gain/loss breakdown lines',
      'Scheduled weekly PDF delivery to finance leads',
    ],
  },
  'mod-payroll-core': {
    id: 'upd-payroll-core-2026-11',
    releasedAt: 'Nov 16, 2026',
    updateType: 'security',
    title: 'Bundled Free + Encrypted Payslip Vault & Checksums',
    summary:
      'African Payroll & Statutory Tax is now included free in every plan, with SHA-256 salary file checksums and password-locked employee PDF payslips sent automatically each cycle.',
    highlights: [
      'Now 100% Free with Core Plan',
      'SHA-256 tamper verification on salary bank files',
      'Encrypted employee self-service payslip delivery',
    ],
  },
  'mod-ai-copilot': {
    id: 'upd-ai-copilot-2026-11',
    releasedAt: 'Nov 15, 2026',
    updateType: 'feature',
    title: 'Margin Leak Detection & Natural-Language Reorder Prompts',
    summary:
      'Flags products sold below landed cost after supplier price hikes and drafts ready-to-send supplier restock orders from plain-text queries.',
    highlights: [
      'Daily negative-margin & shrinkage digest',
      'Conversational PO drafts from live stock alerts',
      'Strict read-only tenant data isolation',
    ],
  },
  'mod-dev-webhooks': {
    id: 'upd-dev-webhooks-2026-11',
    releasedAt: 'Nov 13, 2026',
    updateType: 'security',
    title: 'HMAC-SHA256 Payload Signing & Key Scoping',
    summary:
      'Upgrades all outgoing webhook deliveries with rotating HMAC-SHA256 verification headers and per-endpoint read/write token scopes.',
    highlights: [
      'Dual-secret zero-downtime webhook key rotation',
      'Granular module-level API scope permissions',
      'Dead-letter replay inspector for failed deliveries',
    ],
  },
  'mod-dev-backup-audit': {
    id: 'upd-dev-backup-2026-11',
    releasedAt: 'Nov 14, 2026',
    updateType: 'security',
    title: 'Immutable WORM Snapshot Locks & IP Allowlisting',
    summary:
      'Introduces write-once-read-many daily database vault snapshots and strict office IP CIDR allowlist enforcement for admin exports.',
    highlights: [
      'Ransomware-resistant immutable backup retention',
      'Geo-IP & office CIDR allowlist controls',
      'Real-time export download alert notifications',
    ],
  },
  'mod-pg-paystack': {
    id: 'upd-pg-paystack-2026-11',
    releasedAt: 'Nov 14, 2026',
    updateType: 'security',
    title: 'Signed Transfer Webhooks & Virtual Account Auto-Match',
    summary:
      'Strengthens Paystack webhook signature verification and matches dedicated virtual account bank transfers to open POS invoices in under 3 seconds.',
    highlights: [
      'Strict x-paystack-signature verification guard',
      'Sub-3s dedicated NUBAN transfer reconciliation',
      'Automated split-settlement fee journal entries',
    ],
  },
  'mod-pg-flutterwave-pay': {
    id: 'upd-pg-flutterwave-2026-11',
    releasedAt: 'Nov 13, 2026',
    updateType: 'feature',
    title: 'Expanded Pan-African Mobile Money & FX Settlement Tracking',
    summary:
      'Adds real-time settlement currency tracking across M-Pesa, MTN MoMo, and Airtel Money collections with automated gateway fee reconciliation.',
    highlights: [
      'Instant mobile money callback status updates',
      'Automated multi-currency payout fee ledger sync',
      'Customer payment link expiry reminders',
    ],
  },
  'mod-pg-stripe': {
    id: 'upd-pg-stripe-2026-11',
    releasedAt: 'Nov 12, 2026',
    updateType: 'security',
    title: '3DS2 Adaptive Fraud Filtering & Tokenized Mandates',
    summary:
      'Enforces updated 3D Secure 2 authentication rules and Stripe Radar risk score thresholds directly inside MsmeBooks invoice checkout links.',
    highlights: [
      'Automatic 3DS2 challenge routing for high-value invoices',
      'Radar risk-threshold hold triggers before dispatch',
      'Zero raw card storage PCI-DSS compliance',
    ],
  },
  'mod-acc-ai-reports': {
    id: 'upd-acc-ai-reports-2026-11',
    releasedAt: 'Nov 16, 2026',
    updateType: 'feature',
    title: 'Standard AI Reports Included Free + Variance Narratives',
    summary:
      'Standard AI Reports is now bundled free in every MsmeBooks plan, generating natural-language explanations for gross margin shifts, branch expense spikes, and overdue receivable trends in one click.',
    highlights: [
      'Now 100% Free with Core Plan',
      'Plain-English P&L variance commentary',
      'Instant executive PDF summary export',
    ],
  },
  'mod-acc-plaid-sync': {
    id: 'upd-acc-plaid-sync-2026-11',
    releasedAt: 'Nov 15, 2026',
    updateType: 'security',
    title: 'Tokenized Bank OAuth Refresh & Encrypted Treasury Feeds',
    summary:
      'Upgrades Plaid Link bank token rotation and adds zero-knowledge encryption for imported corporate card and checking statement lines.',
    highlights: [
      'Automatic OAuth bank token health checks',
      'Encrypted multi-bank balance aggregation',
      'Read-only bank feed permission guarantees',
    ],
  },
};

export function getModuleUpdateInfo(module: BusinessModule): ModuleUpdateInfo | undefined {
  return module.latestUpdate || MODULE_UPDATES[module.id];
}

export interface ModuleVersionCompatibility {
  coreEngineMin: string;
  apiProtocol: string;
  platforms: string;
  requiredModules: string[];
  migrationNote: string;
}

export interface ModuleVersionEntry {
  version: string;
  releasedAt: string;
  type: 'feature' | 'security' | 'performance';
  title: string;
  changes: string[];
  compatibilityRequirements: ModuleVersionCompatibility;
}

export function getModuleVersionHistory(module: BusinessModule): ModuleVersionEntry[] {
  const latest = getModuleUpdateInfo(module);
  const featA = module.keyFeatures?.[0] || `${module.name} workflow engine`;
  const featB = module.keyFeatures?.[1] || 'Multi-branch synchronization';
  const cat = (module.categoryId || '').toLowerCase();

  let baseReqs = ['MsmeBooks Core Cloud Ledger', 'General Ledger'];
  let platformHint = 'Web, Desktop Sync Agent & Mobile PWA';
  if (cat.includes('pos')) {
    baseReqs = ['Inventory Core', 'Receipt Engine', 'General Ledger'];
    platformHint = 'Web POS, Android APK, Windows/Mac Electron & Thermal ESC/POS';
  } else if (cat.includes('tax') || cat.includes('compliance')) {
    baseReqs = ['Tax Management Core', 'General Ledger', 'Financial Reporting'];
    platformHint = 'Web Cloud & Encrypted Government API Gateway';
  } else if (cat.includes('inventory') || cat.includes('purchasing')) {
    baseReqs = ['Core Ledger Sync', 'Barcode & SKU Index'];
    platformHint = 'Web, Mobile Scanner PWA & Warehouse Terminal';
  } else if (cat.includes('hrm') || cat.includes('operations')) {
    baseReqs = ['Employee Directory Core', 'Approval Workflows'];
    platformHint = 'Web, Employee Self-Service Mobile & Biometric Bridge';
  }

  const entries: ModuleVersionEntry[] = [];
  if (latest) {
    entries.push({
      version: 'v4.8.0',
      releasedAt: latest.releasedAt,
      type: latest.updateType,
      title: latest.title,
      changes: latest.highlights,
      compatibilityRequirements: {
        coreEngineMin: 'MsmeBooks Core v4.6+',
        apiProtocol: 'REST v3 · TLS 1.3 + HMAC-SHA256',
        platforms: platformHint,
        requiredModules: baseReqs,
        migrationNote: 'Zero-downtime auto-migration; preserves all active fiscal periods and webhook secrets.',
      },
    });
  } else {
    entries.push({
      version: 'v4.8.0',
      releasedAt: 'Nov 14, 2026',
      type: 'feature',
      title: `${module.name} Smart Performance & Sync Refresh`,
      changes: [
        `Accelerated ${featA} processing by 2.4x across branches`,
        'Added audit-verified role permissions and export CSV/PDF templates',
        'Zero-downtime cloud schema sync with offline fallback cache',
      ],
      compatibilityRequirements: {
        coreEngineMin: 'MsmeBooks Core v4.6+',
        apiProtocol: 'REST v3 · WebSocket Sync v2',
        platforms: platformHint,
        requiredModules: baseReqs,
        migrationNote: 'Automatic schema upgrade; backward-compatible with v4.5 exports.',
      },
    });
  }

  entries.push(
    {
      version: 'v4.5.2',
      releasedAt: 'Sep 22, 2026',
      type: 'security',
      title: 'Role-Based Audit Guard & Multi-Currency Precision',
      changes: [
        `Introduced immutable audit timestamps for ${featB}`,
        'Strict tenant data isolation and encrypted webhook payload verification',
        'Improved rounding accuracy across NGN, USD, EUR, GBP, KES, EGP, and ZAR',
      ],
      compatibilityRequirements: {
        coreEngineMin: 'MsmeBooks Core v4.4+',
        apiProtocol: 'REST v2.4 · OAuth 2.1 PKCE',
        platforms: 'Chrome 118+, Edge 118+, Safari 17+, Android 11+',
        requiredModules: [baseReqs[0], 'Role-Based Access Control'],
        migrationNote: 'Requires TLS 1.2+ on edge POS/scanner terminals before activating audit lock.',
      },
    },
    {
      version: 'v4.2.0',
      releasedAt: 'Jun 10, 2026',
      type: 'performance',
      title: 'Offline Resilience & Bulk Batch Processing Engine',
      changes: [
        `Launched initial ${module.category} deep ledger integration`,
        'Compressed local IndexedDB sync queues for low-bandwidth branches',
        'Added keyboard-first shortcuts and mobile responsive layout controls',
      ],
      compatibilityRequirements: {
        coreEngineMin: 'MsmeBooks Core v4.0+',
        apiProtocol: 'REST v2.0 · IndexedDB Queue v1',
        platforms: 'Modern Evergreen Browsers (min 2GB RAM)',
        requiredModules: ['General Ledger'],
        migrationNote: 'Legacy v3 CSV templates auto-mapped on first import.',
      },
    }
  );

  return entries;
}

export type RoadmapStatus = 'in-qa' | 'in-development' | 'planned';

export interface ModuleRoadmapItem {
  id: string;
  version: string;
  targetWindow: string;
  anticipatedDate: string;
  status: RoadmapStatus;
  statusLabel: string;
  pillar: 'feature' | 'security' | 'performance';
  title: string;
  summary: string;
  deliverables: string[];
  customerBenefit: string;
  initialInterestCount: number;
}

function getRoadmapSeed(id: string): number {
  let sum = 0;
  for (let i = 0; i < id.length; i += 1) {
    sum = (sum * 17 + id.charCodeAt(i)) % 101;
  }
  return sum;
}

export function getModuleReleaseRoadmap(module: BusinessModule): ModuleRoadmapItem[] {
  const seed = getRoadmapSeed(module.id);
  const cat = (module.categoryId || '').toLowerCase();
  const blob = `${module.name} ${module.shortDescription} ${module.keyFeatures.join(' ')}`.toLowerCase();
  const coreFeature = module.keyFeatures?.[0] || `${module.name} core workflow`;
  const secondaryFeature = module.keyFeatures?.[1] || `${module.category} reporting`;

  let q4Title = `Smart Exception Rules & Automated ${module.category} Digest`;
  let q4Summary = `Brings configurable approval thresholds and scheduled executive digests directly into ${module.name}, reducing end-of-week manual reviews.`;
  let q4Deliverables = [
    `Configurable rule triggers built around ${coreFeature.toLowerCase()}`,
    `One-click scheduled PDF & Excel pack exports for ${secondaryFeature.toLowerCase()}`,
    'Granular maker-checker signoff audit trail for sensitive edits',
  ];
  let q4Benefit = 'Cuts weekly review & signoff delays by ~35%.';

  let q1Title = `Multi-Branch Orchestration & Real-Time Webhook Sync 2.0`;
  let q1Summary = `Upgrades cross-branch concurrency and introduces sub-second event streaming so HQ ledgers reflect store-level updates instantaneously.`;
  let q1Deliverables = [
    'Live multi-branch variance comparison inside the main workspace',
    'Automatic offline-to-cloud conflict resolution queue with side-by-side diff view',
    'Open REST & HMAC-signed webhook events for external ERP/BI tools',
  ];
  let q1Benefit = 'Eliminates branch reconciliation lag at month-end.';

  let q2Title = `Predictive Anomaly Guard & Zero-Touch Period Close`;
  let q2Summary = `Introduces machine-assisted anomaly checks calibrated to historical ${module.category.toLowerCase()} patterns before statements lock.`;
  let q2Deliverables = [
    'Automated outlier detection across postings, discounts, and supplier shifts',
    'One-click pre-close readiness checklist with unresolved item routing',
    '7-year immutable statutory archive bundle generator',
  ];
  let q2Benefit = 'Shortens audit prep from days to minutes.';

  if (cat.includes('pos') || blob.includes('pos') || blob.includes('checkout')) {
    q4Title = 'NFC Tap-to-Pay Terminals & Instant Offline Receipt SMS';
    q4Summary = `Adds direct contactless card/wallet terminal handoff and queued SMS receipt dispatch when branches operate on intermittent 2G/3G links.`;
    q4Deliverables = [
      'Direct BLE/USB tap-to-pay checkout handoff with instant settlement match',
      'Offline-queued WhatsApp & SMS customer receipt templates',
      'Shift-close blind cash count variance wizard for supervisors',
    ];
    q4Benefit = 'Speeds up counter checkouts by 22% during peak hours.';

    q1Title = 'Dynamic Shelf-Edge Price Sync & Kitchen/Dispatch Display Link';
    q1Summary = `Pushes HQ price or promo adjustments live to all active registers and syncs order fulfillment tickets in real time.`;
    q1Deliverables = [
      'Scheduled happy-hour and bulk wholesale tier auto-pricing at till',
      'Live order routing screen sync for warehouse & fulfillment counters',
      'Cashier productivity & void-rate supervisor heatmap',
    ];
    q1Benefit = 'Prevents pricing mismatches across multi-store checkouts.';
  } else if (cat.includes('tax') || cat.includes('compliance') || blob.includes('firs') || blob.includes('zatca') || blob.includes('kra')) {
    q4Title = 'Pre-Submission Statutory Rule Linter & Batch Filing Preview';
    q4Summary = `Validates TIN, HS codes, VAT exemptions, and invoice hashes locally before transmitting batches to revenue authority gateways.`;
    q4Deliverables = [
      'Pre-flight statutory validation catching rejected line items before submission',
      'Side-by-side input vs. output tax credit reconciliation worksheet',
      'Automated exemption certificate expiry notifications',
    ];
    q4Benefit = 'Brings gateway rejection rates below 0.2%.';

    q1Title = 'Multi-Entity Consolidated Tax Hub & 2027 Statutory Packs';
    q1Summary = `Unifies tax liability tracking across subsidiary TINs with ready-made 2027 regional statutory return templates.`;
    q1Deliverables = [
      'Group-level VAT & WHT liability dashboard across subsidiaries',
      'Updated 2027 regional fiscal calendar & automated deadline alerts',
      'External auditor read-only evidence room with digital timestamps',
    ];
    q1Benefit = 'Centralizes compliance across multi-company structures.';
  } else if (cat.includes('ai') || blob.includes('ai') || blob.includes('forecast')) {
    q4Title = 'Automated Cash-Crunch Early Warning & What-If Margin Simulator';
    q4Summary = `Lets finance owners stress-test supplier price hikes, FX moves, or credit term changes across the next 90 days of cash flow.`;
    q4Deliverables = [
      'Interactive 90-day scenario sliders for FX, COGS, and receivables collection',
      'Automated Monday morning WhatsApp/email executive risk brief',
      'Explainable source-ledger citations on every forecast figure',
    ];
    q4Benefit = 'Turns raw ledger history into proactive cash-flow defense.';

    q1Title = 'Autonomous Month-End Close Copilot & Natural-Language Audit Q&A';
    q1Summary = `Scans uncategorized entries, suggests journal classifications from historical patterns, and answers plain-English board questions.`;
    q1Deliverables = [
      'One-click auto-classification review queue for bank & expense lines',
      'Natural-language drilldown from board summary straight to source vouchers',
      'Strict zero-retention tenant privacy boundary guarantee',
    ];
    q1Benefit = 'Reclaims up to 9.5 hours of manual finance prep weekly.';
  } else if (cat.includes('inventory') || cat.includes('supply') || cat.includes('procure') || cat.includes('warehouse')) {
    q4Title = 'Supplier Lead-Time Scoring & Barcode Cycle-Count App Sync';
    q4Summary = `Tracks vendor on-time delivery reliability and enables mobile camera barcode counts across bins without freezing live sales.`;
    q4Deliverables = [
      'Vendor fulfillment scorecard comparing PO ETA vs. actual goods receipt',
      'Non-blocking live cycle counting by aisle, zone, or SKU category',
      'FEFO/FIFO expiry countdown warnings 45 days before shelf-life cutoff',
    ];
    q4Benefit = 'Cuts dead-stock write-offs and emergency restock premiums.';

    q1Title = 'Automated Multi-Depot Stock Rebalancing & Landed-Cost Wizard';
    q1Summary = `Recommends branch-to-branch stock transfers when one store overstocks while another runs low, and apportions freight/duty automatically.`;
    q1Deliverables = [
      'HQ stock rebalancing transfer suggestions based on 30-day branch velocity',
      'Automated freight, clearing, and duty capitalization into unit SKU cost',
      'QR-verified dispatch notes signed on mobile at depot arrival',
    ];
    q1Benefit = 'Keeps fast-moving SKUs in stock without bloating working capital.';
  } else if (cat.includes('payment') || cat.includes('bank')) {
    q4Title = 'Instant Split-Payout Routing & Dispute Evidence Auto-Pack';
    q4Summary = `Automatically routes commission/vendor splits on settlement and compiles signed delivery proofs for chargeback inquiries.`;
    q4Deliverables = [
      'Automated merchant fee + tax breakdown posted on every payout batch',
      'One-click PDF dispute pack combining invoice, receipt, and dispatch log',
      'Real-time failed-payout retry & alternate bank fallback alerts',
    ];
    q4Benefit = 'Eliminates manual payout spreadsheet matching.';

    q1Title = 'Multi-Currency Treasury Sweeps & Smart Payment Link Reminders';
    q1Summary = `Schedules automated WhatsApp/email nudges for aging invoices with embedded one-tap local and international payment links.`;
    q1Deliverables = [
      'Escalating overdue invoice nudges (3d, 7d, 14d) with instant pay links',
      'Live FX rate lock preview for cross-border USD/GBP/EUR/NGN settlements',
      'Continuous bank statement auto-match with 99.4% rule coverage',
    ];
    q1Benefit = 'Accelerates debtor collection cycles by up to 11 days.';
  }

  return [
    {
      id: `${module.id}-rm-490`,
      version: 'v4.9.0',
      targetWindow: 'Dec 2026',
      anticipatedDate: 'Dec 18, 2026',
      status: 'in-qa',
      statusLabel: 'In QA · Final Testing',
      pillar: 'feature',
      title: q4Title,
      summary: q4Summary,
      deliverables: q4Deliverables,
      customerBenefit: q4Benefit,
      initialInterestCount: 42 + (seed % 38),
    },
    {
      id: `${module.id}-rm-500`,
      version: 'v5.0.0',
      targetWindow: 'Q1 2027',
      anticipatedDate: 'Feb 24, 2027',
      status: 'in-development',
      statusLabel: 'In Active Development',
      pillar: 'performance',
      title: q1Title,
      summary: q1Summary,
      deliverables: q1Deliverables,
      customerBenefit: q1Benefit,
      initialInterestCount: 28 + ((seed * 3) % 45),
    },
    {
      id: `${module.id}-rm-510`,
      version: 'v5.1.0',
      targetWindow: 'Q2 2027',
      anticipatedDate: 'May 19, 2027',
      status: 'planned',
      statusLabel: 'Planned · Scoping',
      pillar: 'security',
      title: q2Title,
      summary: q2Summary,
      deliverables: q2Deliverables,
      customerBenefit: q2Benefit,
      initialInterestCount: 19 + ((seed * 5) % 30),
    },
  ];
}


