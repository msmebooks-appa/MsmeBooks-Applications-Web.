import { BusinessModule } from '../types';

/**
 * Curated one-sentence primary benefits for modules whose raw descriptions
 * open with a short tagline or audience label instead of a standalone benefit.
 */
const CURATED_PRIMARY_BENEFITS: Record<string, string> = {
  'mod-adv-accounting':
    'Import thousands of journal lines from Excel or CSV, post batch closing vouchers, and produce IFRS financial statements with deep audit trails.',
  'mod-acc-ai-reports':
    'Ask plain-English finance questions free inside your plan to uncover margin leaks, expense spikes, and boardroom P&L narratives in seconds.',
  'mod-acc-google-sheets':
    'Sync live trial balances, P&L tables, and general ledger movements into Google Sheets automatically without manual CSV downloads.',
  'mod-acc-plaid-sync':
    'Stream live bank balances and verified transaction feeds from 12,000+ financial institutions directly into your reconciliation ledger.',
  'mod-acc-advance-procurement':
    'Prevent budget overruns by enforcing vendor RFQ comparisons, pre-spend commitment checks, and 3-way invoice matching.',
  'mod-ecom-woocommerce-sync':
    'Sync WordPress WooCommerce products, stock quantities, and web orders directly into MsmeBooks accounting for a single $30 setup fee.',
  'mod-ecom-shopify-sync':
    'Keep Shopify inventory, payouts, refunds, and tax-ready sales receipts aligned in real time for a flat $30 one-time cost.',
  'mod-ecom-jumia-sync':
    'Automate Jumia Seller Center order imports, warehouse stock reservations, and marketplace fee tracking for a one-off $30 fee.',
  'mod-hrm-biometric-attendance':
    'Eliminate buddy-punching and feed verified ZKTeco or facial scanner clock-ins straight into monthly overtime and payroll runs.',
  'mod-hrm-team-workload':
    'Spot over-allocated staff early and balance tasks across departments using real-time capacity heatmaps.',
  'mod-hrm-exam-certificates':
    'Verify staff SOP mastery and compliance readiness with automated online exams and QR-verifiable completion certificates.',
  'mod-stock-transfer':
    'Eliminate in-transit inventory theft by requiring biometric or PIN receiving confirmation on digital inter-branch waybills.',
  'mod-batch-serial':
    'Trace every warranty claim or product recall in seconds by linking serial numbers and batch lots directly to purchase and sales dates.',
  'mod-expiry-management':
    'Prevent costly stock write-offs with First-Expired-First-Out (FEFO) picking guidance and automated clearance discount alerts.',
  'mod-stock-adjustment':
    'Protect stock margins with mandatory loss categorization and dual-manager approval before inventory balances can be adjusted.',
  'mod-stock-counting':
    'Run fast mobile barcode cycle counts without closing your store and reconcile book-versus-physical stock variances instantly.',
  'mod-reorder-management':
    'Avoid stockouts on top-selling items with daily sales-velocity forecasting that auto-drafts supplier purchase orders early.',
  'mod-sales-pipeline':
    'Spot deal bottlenecks early and forecast quarterly revenue accurately across every stage from first inquiry to signed contract.',
  'mod-quotations':
    'Win deals faster by sending interactive quotes via WhatsApp or email that convert into invoices with a single client approval click.',
  'mod-sales-orders':
    'Prevent overselling by reserving committed stock upon order confirmation and coordinating warehouse packing before dispatch.',
  'mod-sales-commission':
    'Boost sales team performance with automated commission tracking tied strictly to collected payments and revenue milestones.',
  'mod-crm-google-leads':
    'Build targeted local B2B prospect lists directly from Google Maps and Search into your CRM pipeline in one click.',
  'mod-crm-salesforce-sync':
    'Keep field reps on Salesforce synchronized with MsmeBooks invoices, customer balances, and won-deal orders automatically.',
  'mod-ops-esignature':
    'Sign employment offers, NDAs, and vendor contracts digitally with timestamped IP audit trails for ₦2,500/month.',
  'mod-ops-custom-alert':
    'Catch cash voiding, low-margin sales, and expense policy exceptions instantly with custom alert rules for ₦1,500/month.',
  'mod-mkt-mailchimp-sync':
    'Sync CRM segments, purchase history, and opted-in subscribers to Mailchimp automatically for targeted product campaigns.',
  'mod-mkt-msmebooks-marketing':
    'Run unified email, WhatsApp, SMS, and promo coupon campaigns inside MsmeBooks with live revenue attribution.',
  'mod-purchase-requests':
    'Control departmental spending before money leaves the business by requiring justified purchase requisitions and approvals.',
  'mod-supplier-portal':
    'Reduce vendor follow-up calls by giving suppliers self-service access to approved POs, delivery uploads, and payment dates.',
  'mod-supplier-invoices':
    'Prevent procurement overbilling by automatically flagging price or quantity mismatches between purchase orders and vendor bills.',
  'mod-online-store':
    'Launch a branded online storefront whose orders sync inventory, pricing, and accounting entries into MsmeBooks in real time.',
  'mod-online-payments':
    'Get paid faster across Africa and globally by accepting cards, USSD, M-Pesa, and bank transfers with automatic reconciliation.',
  'mod-customer-accounts-web':
    'Increase repeat online orders by letting shoppers save delivery addresses, track shipments, and resume saved carts effortlessly.',
  'mod-employee-management':
    'Centralize employee contracts, salary histories, compliance documents, and next-of-kin records securely across every branch.',
  'mod-attendance-leave':
    'Eliminate time-theft and buddy-punching with biometric scanner sync and GPS-verified mobile clock-ins tied directly to payroll.',
  'mod-staff-expenses':
    'Speed up field-staff reimbursements by letting employees snap receipt photos that flow straight into approval chains and ledgers.',
  'mod-task-project':
    'Keep client deliverables on schedule and turn tracked project milestones directly into transparent billable invoices.',
  'mod-approval-workflows':
    'Prevent operational bottlenecks by enforcing custom spend limits and auto-escalating pending approvals after 24 hours.',
  'mod-ind-pharmacy':
    'Stay compliant with pharmacy regulations through strict controlled-drug workflows, batch expiry alerts, and prescription tracking.',
  'mod-ind-hotel':
    'Unify room charges, restaurant tabs, and laundry bills into a single automated guest folio at checkout across every property.',
  'mod-ind-fashion':
    'Simplify multi-variant retail by organizing sizes, colors, and seasonal garment tags inside one unified inventory matrix.',
  'mod-ind-electronics':
    'Resolve warranty and repair claims instantly by looking up device serial numbers, IMEI history, and customer purchase dates.',
  'mod-ind-construction':
    'Protect project profitability by tracking labor, materials, and subcontractor costs live against your Bill of Quantities (BOQ).',
  'mod-ind-automobile':
    'Speed up workshop turnarounds by matching OEM spare parts to vehicle models and billing labor plus parts on digital job cards.',
  'mod-ind-services':
    'Maximize firm billable utilization by tracking client retainers, partner hours, and reimbursable disbursements in one ledger.',
  'mod-ind-manufacturing':
    'Capture true unit production cost by accounting for raw materials, labor, machine depreciation, packaging, and scrap waste.',
  'mod-ecom-website-builder':
    'Publish high-converting company websites and landing pages without coding while routing every lead straight into your CRM.',
  'mod-ecom-elearning':
    'Monetize training courses effortlessly by gating video lessons behind local checkouts and issuing verifiable digital certificates.',
  'mod-ind-gym-fitness':
    'Prevent unpaid access and simplify club revenue with QR membership check-ins, auto-expiry gates, and trainer commission tracking.',
  'mod-ind-garage-workshop':
    'Build customer trust and boost bay throughput with intake vehicle photos, itemized repair quotes, and live service-bay tracking.',
  'mod-ind-courier-parcel':
    'Run dependable parcel logistics with barcode air waybills, inter-hub transfer tracking, and rider Cash-on-Delivery wallet reconciliation.',
  'mod-ind-legal-practice':
    'Keep legal chambers audit-ready by separating client escrow retainers from operating funds alongside automated court reminders.',
  'mod-ind-agriculture':
    'Measure real farm profitability by tracking seed, feed, fertilizer, and labor per plot or batch alongside outgrower settlements.',
  'mod-mkt-sms-whatsapp':
    'Drive repeat sales immediately by triggering targeted WhatsApp and SMS campaigns to VIP shoppers or lapsed customers.',
  'mod-sub-recurring':
    'Stabilize recurring revenue with automated subscription invoicing, card auto-debits, plan upgrades, and live churn analytics.',
  'mod-sub-rental':
    'Eliminate double-booked equipment and protect asset value with timeline reservation calendars and refundable caution-deposit tracking.',
  'mod-hd-field-service':
    'Improve first-visit fix rates by dispatching technicians with mobile checklists, van-stock deductions, and digital client sign-off.',
  'mod-doc-ocr':
    'Cut manual data entry by scanning vendor invoice photos into pre-filled, VAT-ready Accounts Payable drafts automatically.',
  'mod-doc-esign':
    'Close contracts and onboard staff in minutes by collecting legally timestamped digital signatures from any smartphone.',
  'mod-doc-spreadsheet-bi':
    'Eliminate Friday spreadsheet chaos with live-synced KPI scorecards, branch margin comparisons, and automated commission sheets.',
  'mod-mrp-quality':
    'Stop defective batches from reaching buyers by triggering mandatory quality inspections at receiving, assembly, and final packaging.',
  'mod-mrp-maintenance':
    'Maximize factory uptime by scheduling preventive equipment servicing while tracking spare-part costs and failure intervals.',
  'mod-hrm-recruitment':
    'Hire top talent faster across branches by posting vacancies, scoring applicants collaboratively, and converting hires into staff profiles.',
  'mod-hrm-appraisal':
    'Connect employee performance to company growth with 360-degree reviews tied directly into annual bonus and payroll runs.',
  'mod-ai-copilot':
    'Make smarter inventory and cash decisions early with AI forecasts that flag slow-moving stock and predict upcoming reorder dates.',
};

const GENERIC_LEAD_IN_PATTERN =
  /^(ideal for|built for|designed for|purpose-built for|tailored for|essential for|engineered for|comprehensive\b|full property management|stop\b|prevent\b|eliminate\b|avoid\b|cut\b|close\b|streamline\b|motivate\b|protect\b|empower\b|count\b|track\b|run\b|sell\b|manage\b)/i;

/**
 * Splits prose into clean sentences while protecting common abbreviations like "e.g.".
 */
function splitSentencesSafe(text: string): string[] {
  const normalized = text.replace(/\be\.g\./gi, 'e__g__').replace(/\bi\.e\./gi, 'i__e__').trim();
  return normalized
    .split(/(?<=[.!?])\s+/)
    .map((s) => s.replace(/e__g__/g, 'e.g.').replace(/i__e__/g, 'i.e.').trim())
    .filter(Boolean);
}

function ensurePeriod(sentence: string): string {
  const cleaned = sentence.trim().replace(/\s+/g, ' ');
  if (!cleaned) return '';
  return /[.!?]$/.test(cleaned) ? cleaned : `${cleaned}.`;
}

/**
 * Returns a crisp, one-sentence summary of the module's primary business benefit
 * for display inside hover-activated marketplace card tooltips.
 */
export function getPrimaryModuleBenefit(module: BusinessModule): string {
  if (CURATED_PRIMARY_BENEFITS[module.id]) {
    return CURATED_PRIMARY_BENEFITS[module.id];
  }

  const fullText = (module.fullDescription || '').trim();
  const shortText = (module.shortDescription || '').trim();
  const sentences = splitSentencesSafe(fullText);

  if (sentences.length > 0) {
    const first = sentences[0];
    const second = sentences[1];

    // If the opening sentence is a short audience label or brief punchline and a richer second sentence exists, prefer the second sentence
    if (
      second &&
      (first.length < 52 || /^(ideal for|built for|designed for|purpose-built for|tailored for|essential for|comprehensive\b)/i.test(first))
    ) {
      return ensurePeriod(second);
    }

    // If the first sentence clearly explains a concrete benefit and differs meaningfully from shortDescription, return it
    if (first.length >= 42 && first.toLowerCase() !== shortText.toLowerCase()) {
      return ensurePeriod(first);
    }

    if (second) {
      return ensurePeriod(second);
    }

    return ensurePeriod(first);
  }

  if (shortText) {
    if (GENERIC_LEAD_IN_PATTERN.test(shortText)) {
      return ensurePeriod(shortText);
    }
    return ensurePeriod(`Helps your team ${shortText.charAt(0).toLowerCase()}${shortText.slice(1).replace(/\.$/, '')}`);
  }

  return `Unlocks dedicated ${module.name} capabilities directly inside your MsmeBooks workspace.`;
}
