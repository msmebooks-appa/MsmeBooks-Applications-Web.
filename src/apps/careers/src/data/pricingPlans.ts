import { PricingPlan } from "../types/pricing";

// Benchmark conversion helper aligned with WORLD_CURRENCIES.NGN.ratePerUSD (1550)
const NGN_PER_USD = 1550;
const ngn = (amountNGN: number) => amountNGN / NGN_PER_USD;
const cyclePricesFromNGN = (monthlyNGN: number, originalNGN?: number) => {
  const monthlyUSD = ngn(monthlyNGN);
  return {
    ...(originalNGN ? { originalPriceMonthlyUSD: ngn(originalNGN) } : {}),
    priceMonthlyUSD: monthlyUSD,
    priceQuarterlyUSD: monthlyUSD * 3 * 0.9, // 10% discount
    priceBiYearlyUSD: monthlyUSD * 6 * 0.82, // 18% discount
    priceYearlyUSD: monthlyUSD * 12 * 0.75, // 25% discount
  };
};

export const PRICING_PLANS: PricingPlan[] = [
  // ==========================================
  // EMPLOYER: FREE WEEKLY JOB POST
  // ==========================================
  {
    id: "employer-free-weekly",
    name: "Free Weekly Job Post",
    tagline:
      "Empowering small businesses, retail shops, and startups across Africa with 1 free vacancy post every week.",
    planCategory: "employer",
    targetAudience: "employer",
    postingScope: "free",
    jobPostCredits: 1, // 1 job weekly
    activeDurationDays: 14,
    popularBadge: "Free Weekly · 1 Job/Week",
    priceMonthlyUSD: 0,
    priceQuarterlyUSD: 0,
    priceBiYearlyUSD: 0,
    priceYearlyUSD: 0,
    features: [
      "1 Free Job Vacancy Post every 7 days (renews weekly)",
      "14 Days Active Listing on Pan-African Job Board",
      "Basic candidate application dossier collection",
      "Direct candidate email notifications & resume download",
      "Mobile-optimized candidate application flow",
      "Standard search indexing across 20+ African operations hubs",
    ],
    highlights: [
      "1 Free Post Weekly",
      "No Credit Card Needed",
      "14 Days Active Window",
    ],
    ctaText: "Post Free Weekly Job",
    isPopular: false,
  },

  // ==========================================
  // EMPLOYER: MONTHLY & STARTER JOB POST PLANS
  // ==========================================
  {
    id: "employer-single",
    name: "Employer Monthly Starter",
    tagline:
      "Ideal for MSMEs and growing businesses hiring up to 3 active roles monthly with extended visibility and AI screening.",
    planCategory: "employer",
    targetAudience: "employer",
    postingScope: "single",
    jobPostCredits: 3,
    activeDurationDays: 30,
    ...cyclePricesFromNGN(30000, 44950),
    features: [
      "3 Enhanced Vacancy Listings per month (30 Days active shelf-life)",
      "Gemini AI candidate CV extraction & match score ranking",
      "Verified MsmeBooks Employer Trust Badge",
      "Direct candidate email notifications & WhatsApp alerts",
      "1-Click hire synchronization with MsmeBooks Payroll module",
      "Target interview scheduling calendar integration",
    ],
    highlights: [
      "3 Job Postings/mo",
      "30 Days Visibility",
      "Gemini AI Screening",
      "Verified Badge",
    ],
    ctaText: "Post Monthly Starter",
    isPopular: false,
  },
  {
    id: "agency-single",
    name: "Agency Client Vacancy",
    tagline:
      "Tailored for recruitment agencies managing 5 monthly vacancies across corporate hiring clients.",
    planCategory: "employer",
    targetAudience: "agency",
    postingScope: "single",
    jobPostCredits: 5,
    activeDurationDays: 45,
    ...cyclePricesFromNGN(50000, 106950),
    features: [
      "5 Client Requisition Listings per month (45 Days extended)",
      "Dual Branding (Staffing Agency + Hiring Client logos)",
      "Visual Applicant Pipeline Kanban with rating & notes",
      "Candidate dossier export (Formatted PDF for client review)",
      "Social media syndication to Pan-African talent network",
      "Agency recruiter team collaboration (Up to 3 recruiters)",
    ],
    highlights: [
      "5 Job Postings/mo",
      "45 Days Extended Active",
      "Dual Co-Branding",
      "PDF Dossier Export",
    ],
    ctaText: "Post for Client",
    isPopular: false,
  },
  {
    id: "headhunter-single",
    name: "Stealth Executive Search",
    tagline:
      "Designed for executive headhunters managing up to 7 confidential C-Suite / Director mandates monthly.",
    planCategory: "employer",
    targetAudience: "headhunter",
    postingScope: "single",
    jobPostCredits: 7,
    activeDurationDays: 60,
    ...cyclePricesFromNGN(150000, 199950),
    popularBadge: "Stealth & Confidential",
    features: [
      "7 Confidential / Stealth Search Listings per month (60 Days active)",
      "Company Name & Identity Masked with NDA gate",
      "Priority direct notification to verified C-Suite & VP talent pool",
      "Executive candidate background & salary expectations benchmark",
      "AI Headhunter deep match analysis",
      "Direct WhatsApp & VIP candidate outreach concierge",
    ],
    highlights: [
      "7 Job Postings/mo",
      "60 Days Stealth Window",
      "NDA Candidate Gate",
      "C-Suite Talent Push",
    ],
    ctaText: "Start Confidential Search",
    isPopular: true,
  },

  // ==========================================
  // EMPLOYER: BULK & RECURRING MONTHLY PLANS
  // ==========================================
  {
    id: "employer-bulk-growth",
    name: "Monthly Growth Pack",
    tagline:
      "For scaling companies and high-growth MSMEs hiring across engineering, sales, and operations monthly.",
    planCategory: "employer",
    targetAudience: "employer",
    postingScope: "bulk",
    jobPostCredits: 10,
    activeDurationDays: 90,
    ...cyclePricesFromNGN(200000, 230950),
    popularBadge: "Most Popular for MSMEs",
    features: [
      "10 Active Vacancies per month (Renewable/Replaceable)",
      "Featured Spotlight placement on homepage & top of search",
      "Unlimited applicant storage & resume database searching",
      "Automated Gemini AI batch screening & comparative ranking",
      "Full ATS pipeline with recruiter notes & interview scheduler",
      "Automated 1-Click payroll onboarding for new hires",
      "5 Hiring Manager team seats with access controls",
    ],
    highlights: [
      "10 Active Postings",
      "Homepage Spotlight",
      "Full ATS + Payroll Sync",
    ],
    ctaText: "Get Monthly Growth Pack",
    isPopular: true,
  },
  {
    id: "agency-bulk-pro",
    name: "Recruitment Agency Pro",
    tagline:
      "Full-featured staffing suite for recruitment agencies managing high candidate volumes and multiple clients monthly.",
    planCategory: "employer",
    targetAudience: "agency",
    postingScope: "bulk",
    jobPostCredits: 30,
    activeDurationDays: 180,
    ...cyclePricesFromNGN(400000, 463450),
    popularBadge: "Best Value for Agencies",
    features: [
      "30 Active Client Requisitions across any African country",
      "Multi-tenant Client Rosters (Manage unlimited client accounts)",
      "Client-Shareable Pipeline Portal (Clients review candidates live)",
      "Pan-African candidate pool search (15,000+ pre-screened talent)",
      "Bulk candidate export & customized agency placement reports",
      "Placement commission & recruiter billing tracker",
      "15 Recruiter team seats with activity audit logs",
    ],
    highlights: [
      "30 Active Requisitions",
      "Client-Shareable Portals",
      "15 Recruiter Seats",
    ],
    ctaText: "Activate Agency Pro",
    isPopular: true,
  },
  {
    id: "headhunter-bulk-retainer",
    name: "Headhunter Retainer Suite",
    tagline:
      "Bespoke executive search infrastructure for specialized headhunting boutiques and partner search firms.",
    planCategory: "employer",
    targetAudience: "headhunter",
    postingScope: "bulk",
    jobPostCredits: 30,
    activeDurationDays: 180,
    ...cyclePricesFromNGN(650000, 895950),
    features: [
      "30 Active Retained Executive Searches (Confidential or Public)",
      "Access to African Leadership & Diaspora C-Suite Registry",
      "Stealth mode with custom candidate screening questionnaires",
      "Executive talent benchmarking & equity compensation guides",
      "Dedicated Executive Talent Sourcing Concierge",
      "Executive Assessment & psychometric compatibility facet",
      "Unlimited confidential candidate dossiers & briefings",
    ],
    highlights: [
      "30 Retained Searches",
      "C-Suite Registry Access",
      "Dedicated Concierge",
    ],
    ctaText: "Activate Retainer Plan",
    isPopular: false,
  },
  {
    id: "enterprise-unlimited",
    name: "Pan-African Enterprise Scale",
    tagline:
      "Comprehensive enterprise workforce & staffing infrastructure with custom integrations for large organizations.",
    planCategory: "employer",
    targetAudience: "employer",
    postingScope: "bulk",
    jobPostCredits: "unlimited",
    activeDurationDays: 365,
    ...cyclePricesFromNGN(1200000, 1528450),
    popularBadge: "Enterprise Scale",
    features: [
      "Unlimited Job Postings across all 54 African nations",
      "Unlimited Team & Recruiter Seats across all departments",
      "Custom Branded Career Portal (YourCompany.msmebooks.org)",
      "Direct API & Webhook integration into BambooHR, Workday & SAP",
      "Enterprise SLA & Dedicated Senior Talent Success Director",
      "Quarterly Pan-African Compensation & Talent Market Reports",
      "On-demand custom background checks & education verification",
    ],
    highlights: [
      "Unlimited Vacancies",
      "Direct ATS API & Webhooks",
      "Dedicated Success Director",
    ],
    ctaText: "Contact Enterprise Sales",
    isPopular: false,
  },

  // ==========================================
  // CANDIDATE / JOB SEEKER: FREE & PAID MONTHLY PLANS
  // ==========================================
  {
    id: "candidate-free",
    name: "Free Job Seeker",
    tagline:
      "Essential career tools for professionals exploring opportunities across Africa with 10 free applications monthly.",
    planCategory: "candidate",
    targetAudience: "candidate",
    applicationsLimitMonthly: 10,
    activeDurationDays: 30,
    priceMonthlyUSD: 0,
    priceQuarterlyUSD: 0,
    priceBiYearlyUSD: 0,
    priceYearlyUSD: 0,
    features: [
      "10 Free Job Applications every month (auto-renews)",
      "Automated resume parser & ATS profile extraction",
      "Pan-African & remote vacancy search and bookmarking",
      "Application status tracking in candidate portal",
      "Basic skill gap breakdown against listed requirements",
      "Email alerts for new matching vacancies",
    ],
    highlights: [
      "10 Free Applications/mo",
      "Free Forever",
      "ATS Resume Parsing",
    ],
    ctaText: "Current Free Plan",
    isPopular: false,
  },
  {
    id: "candidate-career-plus",
    name: "Career Plus",
    tagline:
      "Accelerate your job hunt with 100 applications monthly, AI resume optimization, and priority recruiter visibility.",
    planCategory: "candidate",
    targetAudience: "candidate",
    applicationsLimitMonthly: 100,
    activeDurationDays: 30,
    ...cyclePricesFromNGN(15000, 33250),
    features: [
      "100 Job Applications per month (10x standard free allowance)",
      "Gemini AI Resume Keyword Optimizer & ATS Score breakdown",
      "Priority Recruiter Application Inbox Placement",
      "Dynamic Salary Benchmark & Negotiation Range Calculator",
      "Instant WhatsApp & Email notifications when matching roles open",
      "Read receipts when recruiters open your application dossier",
      "Customized cover letter generator for each application",
    ],
    highlights: [
      "100 Applications/mo",
      "Priority Recruiter Placement",
      "AI ATS Optimizer",
    ],
    ctaText: "Upgrade to Career Plus",
    isPopular: false,
  },
  {
    id: "candidate-career-pro",
    name: "Career Pro",
    tagline:
      "Our premier candidate suite with 300 applications monthly, unlimited AI mock voice interviews, and verified badge.",
    planCategory: "candidate",
    targetAudience: "candidate",
    applicationsLimitMonthly: 300,
    activeDurationDays: 30,
    ...cyclePricesFromNGN(50000, 74250),
    popularBadge: "Most Popular for Job Seekers",
    features: [
      "300 Job Applications per month (30x free allowance)",
      "Unlimited AI Mock Voice Interviews with real-time feedback",
      "Direct InMail & WhatsApp messaging to verified hiring managers",
      "Verified Candidate Talent Spotlight Badge on recruiter ATS",
      "AI Skill Gap Deep-Dive & customized interview prep frameworks",
      "Automated LinkedIn profile synchronization & portfolio showcase",
      "Early access to newly posted jobs 24 hours before public board",
    ],
    highlights: [
      "300 Applications/mo",
      "Unlimited Voice Mock Coach",
      "Direct Recruiter InMail",
    ],
    ctaText: "Upgrade to Career Pro",
    isPopular: true,
  },
  {
    id: "candidate-executive-vip",
    name: "Executive VIP Pro",
    tagline:
      "White-glove executive placement for Directors, VPs, and C-Suite leaders seeking high-impact African leadership roles.",
    planCategory: "candidate",
    targetAudience: "candidate",
    applicationsLimitMonthly: "unlimited",
    activeDurationDays: 30,
    ...cyclePricesFromNGN(150000, 197950),
    popularBadge: "Executive White-Glove",
    features: [
      "Unlimited Job Applications each month",
      "Confidential Stealth Mode (Mask identity & apply incognito)",
      "Dedicated 1-on-1 Senior Executive Career Coach & Placement Concierge",
      "Direct inclusion in African Leadership & C-Suite Headhunter Registry",
      "Executive Compensation & Equity Term-Sheet Advisory Review",
      "Guaranteed hiring manager dossier presentation within 48 hours",
      "Exclusive invitations to private Pan-African executive roundtables",
    ],
    highlights: [
      "Unlimited Applications",
      "Dedicated Executive Coach",
      "Stealth Mode Incognito",
    ],
    ctaText: "Join Executive VIP Pro",
    isPopular: false,
  },
];

export const BILLING_DISCOUNTS: Record<
  string,
  {
    label: string;
    periodMonths: number;
    quantity: number;
    discountPercent: number;
    badge?: string;
  }
> = {
  monthly: {
    label: "Monthly",
    periodMonths: 1,
    quantity: 1, // 1 for monthly subscription plan
    discountPercent: 0,
    badge: "Qty: 1 Month",
  },
  quarterly: {
    label: "Quarterly",
    periodMonths: 3,
    quantity: 3,
    discountPercent: 10,
    badge: "Qty: 3 Months · Save 10%",
  },
  biyearly: {
    label: "Bi-Yearly (6 Mo)",
    periodMonths: 6,
    quantity: 6,
    discountPercent: 18,
    badge: "Qty: 6 Months · Save 18%",
  },
  yearly: {
    label: "Yearly (12 Mo)",
    periodMonths: 12,
    quantity: 12, // 12 for yearly subscription plan
    discountPercent: 25,
    badge: "Qty: 12 Months · Save 25%",
  },
};
