import React, { useEffect, useState } from 'react';
import { Check, Globe, Sparkles, ChevronLeft, ChevronRight, Play, ExternalLink, X, ArrowRight } from 'lucide-react';
import { MsmeBooksLogo } from '../common/MsmeBooksLogo';
import { ThemeToggle } from '../common/ThemeToggle';
import { SecurityTrustSection } from '../common/SecurityTrustSection';
import { SecurityDetailsPopover } from '../common/SecurityDetailsPopover';

export interface AuthQuote {
  text: string;
  author: string;
  title: string;
  company: string;
  location: string;
}

export interface AuthLayoutProps {
  children: React.ReactNode;
  visualType?: 'supermarket' | 'distribution' | 'pharmacy' | 'agriculture' | 'security' | 'realestate' | 'hospitality';
  heroBadge?: string;
  heroHeadline?: string;
  heroCopy?: string;
  benefits?: string[];
  activeQuote?: AuthQuote;
}

const TESTIMONIALS: AuthQuote[] = [
  {
    text: 'MsmeBooks unified our 3 supermarket branches in Lagos and cut daily register reconciliation time by 80%.',
    author: 'Kemi Adeyemi',
    title: 'Managing Director',
    company: 'ABC Supermarket Ltd',
    location: 'Victoria Island, Lagos',
  },
  {
    text: 'Every financial entry is tamper-proof and role-governed. It feels like an enterprise banking core for MSMEs.',
    author: 'Tunde Balogun',
    title: 'Managing Partner',
    company: 'Balogun Agro-Ventures Ltd',
    location: 'Ibadan, Oyo State',
  },
  {
    text: 'Batch tracking and POS invoicing are rock solid. MsmeBooks gives us confidence during every regulatory audit.',
    author: 'Dr. Ngozi Eze',
    title: 'Superintendent Pharmacist',
    company: 'Prime Health Pharmacy Ltd',
    location: 'GRA, Port Harcourt',
  },
  {
    text: 'Our FMCG distribution network across Abuja and Kano runs on MsmeBooks with zero missing stock discrepancies.',
    author: 'Alhaji Ibrahim Danjuma',
    title: 'Chief Operations Officer',
    company: 'XYZ Distribution Ltd',
    location: 'Wuse 2, Abuja',
  },
  {
    text: 'From grain intake in Kano to packaged distribution nationwide, MsmeBooks keeps our financial health crystal clear.',
    author: 'Mansur Garba',
    title: 'Finance Director',
    company: 'Sahel Agri-Foods Ltd',
    location: 'Bompai, Kano',
  },
  {
    text: 'Multi-currency billing, automated KRA tax reporting, and live branch analytics transformed our finance operations across East Africa.',
    author: 'Wanjiku Karanja',
    title: 'Chief Financial Officer',
    company: 'Rift Valley Logistics Ltd',
    location: 'Westlands, Nairobi',
  },
  {
    text: 'Onboarding 14 retail outlets took under an hour. Our payroll, POS, and supplier ledgers now synchronize effortlessly.',
    author: 'Kwame Mensah',
    title: 'Chief Executive Officer',
    company: 'GoldCoast Retail Group',
    location: 'Airport City, Accra',
  },
];

const SIGNIN_BENEFITS = [
  'Dedicated Domain, Subdomain and Database',
  'Manage Accounting, Inventory, POS, Sales & Purchases',
  'Cashiers Shifts Synchronize Across All Stores',
  'Multi-Workspace, Warehouse and Branches Supported',
  'Smart HR, Payroll, Performance and Recruitment Mgt.',
  'Smart Integration with 100+ Third Party Apps.',
  'Transform how your team collaborate from any supported device',
  'Give Your Users, Employees, Customers and Suppliers Better Tools',
  'Exclusive Templates, Standard, Analytics and AI Reports',
  'Provision of 30+ Payment Rails and Terminals Across Multiple Countries',
];

export const SECURITY_BENEFITS = [
  'Multi-Tenant Business Isolation',
  'Enterprise High-Availability & Disaster Recovery',
  'GDPR & NDPR Fully Certified',
  'Zero Data Selling Guarantee',
  'Military & Banking Grade AES-256-GCM',
];

/** Extra compliance points shown only on sign-up step 3 (email verification). */
export const SIGNUP_STEP3_SECURITY_BENEFITS = [
  ...SECURITY_BENEFITS,
  'African Data Sovereignty Compliant',
  'Fiscal & Tax Engine Certified',
  'Payment Card Industry Data Security Standard',
  'Service Organization Control: Security, Availability & Confidentiality',
  'Information Security Management System (ISMS)',
];

const VISUAL_PRESETS: Record<
  NonNullable<AuthLayoutProps['visualType']>,
  {
    image: string;
    badge: string;
    headline: string;
    highlightPhrase?: string;
    copy: string;
    benefits: string[];
    startQuoteIndex: number;
    /** Short line under the headline */
    tagline?: string;
    /** Optional second paragraph under the main copy */
    copy2?: string;
    /** Pain point -> solution pairs, shown as slides after the sections */
    challenges?: { title: string; items: { pain: string; detail: string; solution: string }[] };
    /** Show sections and challenges as a slider instead of a long list */
    slideSections?: boolean;
    /** Image shown on the right, under the form */
    formImage?: { src: string; alt: string };
    /** "Power up with industry modules" block shown under the checklist */
    industryPromo?: { title: string; copy: string; industries: string[]; ctaLabel: string; ctaHref: string };
    /** Titled checklists shown instead of the plain benefit list */
    sections?: { title: string; items: string[]; subItems?: Record<string, string[]>; tone?: 'positive' | 'negative' }[];
    /** Video card shown instead of testimonials; opens the video in a new tab */
    video?: { url: string; poster: string; title: string; caption: string };
  }
> = {
  supermarket: {
    image: 'https://images.unsplash.com/photo-1578916171728-46686eac8d58?auto=format&fit=crop&w=1600&q=80',
    badge: "#1 African Business Management Tools for Msme's.",
    headline: 'Launch Your Business in Minutes, Run it Easier, Smarter and Better!',
    highlightPhrase: 'Easier, Smarter and Better!',
    copy: 'Boost Productivity, Efficiency, Enhance Collaboration and Free Your Team to Work from anywhere and anytime with MsmeBooks.',
    benefits: SIGNIN_BENEFITS,
    industryPromo: {
      title: 'Power Up Your Business with MsmeBooks Industry specific modules,',
      copy: 'add the tools your business needs, unlock more capabilities and save more when you activate MsmeBooks industry Bundle.',
      industries: [
        'Beauty & Spa',
        'Construction',
        'Gym & Fitness',
        'Hospitals & Clinics',
        'Hotel & Apartment',
        'Real Estate & Property',
        'School & Institution',
        'Haulage & Logistics',
        'Cruise, Tour & Travel',
        'Legal Firm & Cases',
      ],
      ctaLabel: 'Explore More Industries',
      ctaHref: '/use-cases-success-stories',
    },
    startQuoteIndex: 0,
  },
  security: {
    image: 'https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?auto=format&fit=crop&w=1600&q=80',
    badge: "African Leading Accounting, POS & Inventory, Assets and Industry Specific Solutions For Msme's.",
    headline: 'Enterprise Security & Multi-Tenant Database Governance',
    highlightPhrase: 'Multi-Tenant Database Governance',
    copy: 'Two-Factor Cryptographic Verification, Role-Based Branch Privileges and Continuous Audit Trails with Bank Grade 256-Bit Encryption',
    benefits: SECURITY_BENEFITS,
    startQuoteIndex: 1,
  },
  pharmacy: {
    image: '/assets/pharmacy-counter-pos.jpg',
    badge: "#1 African Business Management Tools for Msme's.",
    headline: 'Complete Compliant Hospital & Pharmacy Management System for Healthcare Facilities',
    highlightPhrase: 'Hospital & Pharmacy Management System',
    tagline: 'Connected. Everything Simplified.',
    copy: "Running a hospital shouldn't mean logging into different tools to check a bed, bill a patient, or update a lab result. MsmeBooks hospital software connects every department - patient management, pharmacy & inventory, POS, Fixed Assets, doctors, appointments, Website, laboratory, radiology, blood bank, insurance, and billing - into one seamless workflow.",
    benefits: [],
    sections: [
      {
        title: 'Why Hospitals Choose MsmeBooks',
        items: [
          'Complete ecosystem with 18+ modules',
          'Monitor cashier and staff activities in real-time',
          'Blind Shift Balancing & Cashier Anti-Theft Governance',
          'All modules work together seamlessly',
          'Designed for hospitals, not just software',
          'Easy to use for non-technical users',
          'Improve efficiency and patient satisfaction',
          'Know exactly what medicines are available at any time',
          'Reduce losses from expired or forgotten stock',
          'Manage thousands of medicines without confusion',
          'Organize supplier records and payments in one place',
          'Generate instant profit, inventory, and sales reports',
        ],
      },
      {
        title: 'Hospital Challenges We Solve',
        tone: 'negative',
        items: [
          'Managing multiple disconnected systems',
          'Manual paperwork and human errors',
          'First-Expired, First-Out (FEFO) Batch Enforcement',
          'Track batch numbers and expiry dates automatically',
          'Central Warehouse & Intra-Branch Transfer',
          'Integrated Clinic Doctor EMR & Instant Rx Routing',
          'Long waiting times and queue management',
          'Complex billing and insurance processes',
          'Poor communication and follow-ups',
          'Data scattered across departments',
          'NAFDAC, PCN & Regional Regulatory Compliance',
          'High operational costs and inefficiencies',
        ],
      },
    ],
    slideSections: true,
    video: {
      url: 'https://workdo.io/wp-content/themes/storefront-child/assets/images/industrial-solutions/hospital-management/hospital-connect.mp4',
      poster: '/assets/pharmacy-counter-pos.jpg',
      title: 'See how every hospital department connects',
      caption: 'Watch the video',
    },
    startQuoteIndex: 2,
  },
  hospitality: {
    image: '/assets/hotel-lobby.jpg',
    badge: "#1 African Business Management Tools for Msme's.",
    headline: 'Turn Every Guest Stay into a Seamless and Well-Run Hotel and Apartment Experience',
    highlightPhrase: 'Hotel and Apartment Experience',
    copy: 'Manage room bookings, front desk check-ins, dining and events from one dashboard, so your team can focus on hospitality instead of hopping systems.',
    copy2: 'MsmeBooks Hotel and Apartment Management System makes it easy to manage everything from bookings and rooms to finances and customer interactions. It provides a smooth experience for both hotel staff and guests with real-time updates, detailed reports, and personalized features.',
    benefits: [],
    sections: [
      {
        title: 'Why Hotel Owners Choose MsmeBooks',
        items: [
          'All-in-One Hotel & Apartment Management',
          'Smart Reservation & Booking Management',
          'Real-Time Room & Apartment Management',
          'Comprehensive Guest Management',
          'Integrated POS & Additional Service Billing',
          'Housekeeping & Room Maintenance Management',
          'Integrated Accounting & Financial Management',
          'Revenue & Occupancy Performance Monitoring',
          'Inventory & Procurement Management',
          'Multi-Branch & Multi-Property Management',
          'Staff Management, Roles & Accountability',
          'Cloud-Based Access & Business Intelligence',
        ],
      },
    ],
    challenges: {
      title: 'Hotel & Apartment Challenges We Solve',
      items: [
        { pain: 'Double bookings and reservation conflicts', detail: 'Multiple bookings for the same room and overlapping reservations.', solution: 'Centralized reservation management and room availability tracking.' },
        { pain: 'Poor room allocation and occupancy visibility', detail: 'Difficulty knowing which rooms are occupied, vacant, reserved, or under maintenance.', solution: 'Real-time room status and allocation management.' },
        { pain: 'Slow guest check-in and check-out', detail: 'Manual registration and billing processes create queues and delays.', solution: 'Structured front desk, guest registration, and checkout workflows.' },
        { pain: 'Untracked guest charges', detail: 'Restaurant, laundry, bar, and other service charges are sometimes omitted from guest bills.', solution: 'Consolidated guest folios and integrated departmental billing.' },
        { pain: 'Revenue leakages and billing errors', detail: 'Incorrect room rates, missed charges, and inaccurate invoices reduce profitability.', solution: 'Centralized billing, rate management, transaction records, and financial controls.' },
        { pain: 'Poor financial visibility', detail: 'Hotel owners cannot easily determine daily income, expenditure, or actual profitability.', solution: 'Integrated accounting, financial statements, and management dashboards.' },
        { pain: 'Inefficient housekeeping operations', detail: 'Delays in cleaning rooms and communicating room readiness to reception.', solution: 'Housekeeping assignments, room status updates, and task tracking.' },
        { pain: 'Uncontrolled inventory and stock losses', detail: 'Missing supplies, excessive consumption, wastage, and poor stock records.', solution: 'Inventory tracking, stock control, purchase management, and consumption monitoring.' },
        { pain: 'Unmonitored maintenance activities', detail: 'Delayed repairs, unresolved complaints, and poor maintenance coordination.', solution: 'Maintenance requests, work orders, and maintenance activity monitoring.' },
        { pain: 'Poor guest information management', detail: 'Difficulty retrieving guest history, preferences, and previous transactions.', solution: 'Centralized guest profiles and booking history.' },
        { pain: 'Lack of departmental accountability', detail: 'Difficulty monitoring staff transactions and operational responsibilities.', solution: 'User permissions, transaction tracking, and staff activity records.' },
      ],
    },
    slideSections: true,
    formImage: { src: '/assets/hotel-lobby.jpg', alt: 'Hotel lobby with front desk staff' },
    startQuoteIndex: 1,
  },
  realestate: {
    image: 'https://images.unsplash.com/photo-1560518883-ce09059eeffa?auto=format&fit=crop&w=1600&q=80',
    badge: "#1 African Business Management Tools for Msme's.",
    headline: 'Manage Every Property, Tenant & Lease Without the Spreadsheet Chaos or Guess Work',
    highlightPhrase: 'Property, Tenant & Lease',
    copy: 'MsmeBooks Real Estate & Property Management Software is designed to help property owners, real estate developers, estate managers, landlords, property management companies, and real estate agencies manage their properties, tenants, leases, track rental income, expenses, construction and improvement, maintenance request, contracts, tenant communication, and financial operations from one integrated business management platform.',
    copy2: 'Transform your property management operations with our comprehensive all-in-one platform designed for maximum efficiency and scalable growth. The system revolutionizes tenant management through automated workflows, intelligent lease tracking, and seamless communication tools. Built-in invoice generation with payment integration reduces administrative overhead while ensuring consistent cash flow. Create professional public listing websites with custom branding to attract qualified tenants automatically. Advanced analytics provide real-time business insights for informed decision-making. Perfect for property managers, landlords, and real estate professionals seeking to streamline operations while maximizing profitability and tenant satisfaction.',
    benefits: [],
    sections: [
      {
        title: 'Why Property Managers Choose MsmeBooks',
        items: [
          'Centralized Property Management',
          'Smart Tenant & Lease Management',
          'Automated Rental Billing & Collections',
          'Integrated Accounting & Financial Management',
          'Property Maintenance & Work Order Management',
          'Real-Time Business Intelligence & Reporting',
          'Multi-Property & Multi-Branch Management',
          'Digital Document & Contract Management',
          'Improved Tenant & Customer Experience',
          'Staff Roles, Permissions & Accountability',
          'Cloud-Based Access & Business Flexibility',
          'Scalable All-in-One Business Management',
        ],
      },
    ],
    challenges: {
      title: 'Property Management Challenges We Solve',
      items: [
        { pain: 'Poor property records management', detail: 'Difficulty tracking multiple properties, units, and ownership records.', solution: 'Centralized property and unit database.' },
        { pain: 'Tenant information scattered across spreadsheets', detail: 'Missing or outdated tenant information.', solution: 'Centralized tenant profiles and tenancy history.' },
        { pain: 'Late rental payments', detail: 'Difficulty monitoring rent due dates and following up with tenants.', solution: 'Rental invoicing, payment tracking, and automated reminders.' },
        { pain: 'Untracked rental arrears', detail: 'Property managers struggle to identify tenants with outstanding balances.', solution: 'Real-time rent arrears and outstanding payment reports.' },
        { pain: 'Manual accounting processes', detail: 'Multiple spreadsheets and disconnected accounting records.', solution: 'Integrated accounting and financial management.' },
        { pain: 'Uncontrolled property expenses', detail: 'Difficulty monitoring repairs, utilities, security, and operational costs.', solution: 'Expense tracking, categorization, and financial reporting.' },
        { pain: 'Poor maintenance coordination', detail: 'Delayed repairs, forgotten requests, and unmonitored contractors.', solution: 'Maintenance requests, work orders, and activity tracking.' },
        { pain: 'Missed lease renewals and expirations', detail: 'Contracts expire without timely follow-up.', solution: 'Lease records, expiry monitoring, and renewal reminders.' },
        { pain: 'Lack of financial transparency', detail: 'Owners cannot easily establish the actual performance of their properties.', solution: 'Property-level income, expenses, profitability, and financial reports.' },
        { pain: 'Inefficient management of multiple locations', detail: 'Difficulty supervising different estates and property branches.', solution: 'Multi-property and multi-branch management.' },
        { pain: 'Lost documents and poor record keeping', detail: 'Missing agreements, receipts, inspection reports, and invoices.', solution: 'Digital document storage and organized record management.' },
        { pain: 'Poor management accountability', detail: 'Difficulty knowing which staff handled transactions, payments, and tenant requests.', solution: 'Staff roles, permissions, and operational activity tracking.' },
      ],
    },
    slideSections: true,
    formImage: { src: '/assets/real-estate-team.jpg', alt: 'Property team reviewing a residential development plan' },
    startQuoteIndex: 0,
  },
  distribution: {
    image: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1600&q=80',
    badge: "#1 African Business Management Tools for Msme's.",
    headline: 'High-Velocity Wholesale & Distribution Control.',
    highlightPhrase: 'Distribution Control.',
    copy: 'Manage purchase orders, bulk pallet dispatch, multi-depot stock transfers, and credit terms seamlessly.',
    benefits: [
      'Smart Accounting & Financial Management',
      'Powerful POS & Inventory Control',
      'Multi-Branch Business Management',
      'Multi-Workspace, Warehouse and Branches Supported',
    ],
    startQuoteIndex: 3,
  },
  agriculture: {
    image: 'https://images.unsplash.com/photo-1595974482597-4b8da8879bc5?auto=format&fit=crop&w=1600&q=80',
    badge: "#1 African Business Management Tools for Msme's.",
    headline: 'Agri-Business & Food Processing Operations.',
    highlightPhrase: 'Processing Operations.',
    copy: 'Track harvest procurement, processing costs, warehouse silos, and direct wholesale trade sales.',
    benefits: [
      'Smart Accounting & Financial Management',
      'Powerful POS & Inventory Control',
      'Multi-Branch Business Management',
      'Exclusive Templates, Standard, Analytics and AI Reports',
    ],
    startQuoteIndex: 4,
  },
};

/* -------------------------------------------------------------------------- */
/* Slider for long left-panel content: one section (or 4 challenges) per slide */
/* -------------------------------------------------------------------------- */
type SliderSlide =
  | { kind: 'list'; title: string; items: string[]; subItems?: Record<string, string[]>; tone?: 'positive' | 'negative' }
  | { kind: 'challenges'; title: string; items: { pain: string; detail: string; solution: string }[] };

const CHALLENGES_PER_SLIDE = 3;

const SectionSlider: React.FC<{
  sections: { title: string; items: string[]; subItems?: Record<string, string[]>; tone?: 'positive' | 'negative' }[];
  challenges?: { title: string; items: { pain: string; detail: string; solution: string }[] };
}> = ({ sections, challenges }) => {
  const slides: SliderSlide[] = [
    ...sections.map((s) => ({ kind: 'list' as const, title: s.title, items: s.items, subItems: s.subItems, tone: s.tone })),
  ];
  if (challenges) {
    for (let i = 0; i < challenges.items.length; i += CHALLENGES_PER_SLIDE) {
      slides.push({ kind: 'challenges', title: challenges.title, items: challenges.items.slice(i, i + CHALLENGES_PER_SLIDE) });
    }
  }
  const [index, setIndex] = useState(0);
  const go = (next: number) => setIndex((next + slides.length) % slides.length);
  const slide = slides[index];

  return (
    <div className="pt-3 pb-6" aria-roledescription="carousel" aria-label="Why MsmeBooks and challenges we solve">
      <div className="rounded-2xl bg-white/[0.06] border border-white/12 p-4 xl:p-5 min-h-[300px]" aria-live="polite">
        <div className="flex items-start justify-between gap-3 mb-3.5">
          <h2 className="min-w-0 flex-1 pt-1 text-sm xl:text-[15px] font-extrabold text-white leading-snug">{slide.title}</h2>
          {/* Controls: arrows and dots, top right on the heading line */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              aria-label="Previous slide"
              onClick={() => go(index - 1)}
              className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <div className="flex items-center gap-1.5">
              {slides.map((s, i) => (
                <button
                  key={i}
                  type="button"
                  aria-label={`Go to slide ${i + 1}: ${s.title}`}
                  aria-current={i === index}
                  onClick={() => setIndex(i)}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    i === index ? 'w-5 bg-[#B7F000]' : 'w-1.5 bg-white/30 hover:bg-white/60'
                  }`}
                />
              ))}
            </div>
            <button
              type="button"
              aria-label="Next slide"
              onClick={() => go(index + 1)}
              className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white transition-colors cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {slide.kind === 'list' ? (
          <ul className="columns-1 xl:columns-2 gap-x-8">
            {slide.items.map((item) => (
              <li key={item} className="flex items-start gap-2 break-inside-avoid mb-3">
                {slide.tone === 'negative' ? (
                  <span className="w-4 h-4 mt-0.5 rounded-full bg-rose-500 flex items-center justify-center flex-shrink-0" aria-hidden="true">
                    <X className="w-2.5 h-2.5 text-white stroke-[3]" />
                  </span>
                ) : (
                  <span className="w-4 h-4 mt-0.5 rounded-full bg-[#B7F000]/20 border border-[#B7F000] flex items-center justify-center flex-shrink-0">
                    <Check className="w-2.5 h-2.5 text-[#B7F000] stroke-[3]" />
                  </span>
                )}
                <span className="min-w-0">
                  <span className="block text-xs xl:text-[13px] font-semibold text-slate-100 leading-relaxed">{item}</span>
                  {slide.subItems?.[item] && (
                    <ul className="mt-1.5 space-y-1 border-l border-[#B7F000]/40 pl-2.5">
                      {slide.subItems[item].map((sub) => (
                        <li key={sub} className="flex items-start gap-1.5 text-[11.5px] xl:text-xs text-slate-300 leading-snug">
                          <span className="mt-1.5 w-1 h-1 rounded-full bg-[#B7F000] shrink-0" aria-hidden="true" />
                          <span>{sub}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <div className="space-y-3">
            <div className="hidden xl:grid grid-cols-2 gap-4 text-[10.5px] font-extrabold uppercase tracking-wider text-slate-400">
              <span>Industry pain point or challenge</span>
              <span>How MsmeBooks solves it</span>
            </div>
            {slide.items.map((c) => (
              <div key={c.pain} className="grid grid-cols-1 xl:grid-cols-2 gap-2 xl:gap-4 rounded-xl bg-white/[0.05] border border-white/10 p-3">
                <div>
                  <p className="text-xs xl:text-[13px] font-bold text-white leading-snug">{c.pain}</p>
                  <p className="text-[11.5px] xl:text-xs text-slate-300 leading-relaxed mt-0.5">{c.detail}</p>
                </div>
                <div className="flex items-start gap-2">
                  <span className="w-4 h-4 mt-0.5 rounded-full bg-[#B7F000]/20 border border-[#B7F000] flex items-center justify-center flex-shrink-0">
                    <Check className="w-2.5 h-2.5 text-[#B7F000] stroke-[3]" />
                  </span>
                  <span className="text-xs xl:text-[13px] font-semibold text-[#D9F99D] leading-relaxed">{c.solution}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

    </div>
  );
};

export const AuthCard: React.FC<{ children: React.ReactNode; className?: string }> = ({
  children,
  className = '',
}) => {
  return (
    <div
      className={`w-full max-w-[560px] mx-auto bg-white dark:bg-[#0A1F36] rounded-2xl shadow-xl shadow-slate-900/5 dark:shadow-black/40 border border-slate-200/80 dark:border-slate-800 p-5 sm:p-6 transition-all ${className}`}
    >
      {children}
    </div>
  );
};

export const AuthLayout: React.FC<AuthLayoutProps> = ({
  children,
  visualType = 'supermarket',
  heroBadge,
  heroHeadline,
  heroCopy,
  benefits,
  activeQuote,
}) => {
  const preset = VISUAL_PRESETS[visualType] || VISUAL_PRESETS.supermarket;
  const finalBadge = heroBadge || preset.badge;
  const finalHeadline = heroHeadline || preset.headline;
  const finalCopy = heroCopy || preset.copy;
  const finalBenefits = benefits || preset.benefits;

  const slides = activeQuote
    ? [activeQuote, ...TESTIMONIALS.filter((t) => t.author !== activeQuote.author)]
    : TESTIMONIALS;

  const [slideIdx, setSlideIdx] = useState<number>(activeQuote ? 0 : preset.startQuoteIndex);

  useEffect(() => {
    setSlideIdx(activeQuote ? 0 : preset.startQuoteIndex);
  }, [visualType, activeQuote, preset.startQuoteIndex]);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setSlideIdx((prev) => (prev + 1) % slides.length);
    }, 5200);
    return () => window.clearInterval(timer);
  }, [slides.length]);

  const currentQuote = slides[slideIdx % slides.length] || slides[0];

  const renderStyledHeadline = () => {
    const phrase = preset.highlightPhrase;
    if (!heroHeadline && phrase && finalHeadline.includes(phrase)) {
      const idx = finalHeadline.indexOf(phrase);
      const before = finalHeadline.slice(0, idx);
      const after = finalHeadline.slice(idx + phrase.length);
      return (
        <>
          {before}
          <span className="bg-gradient-to-r from-[#B7F000] via-[#7DD3FC] to-[#38BDF8] bg-clip-text text-transparent">
            {phrase}
          </span>
          {after}
        </>
      );
    }
    return finalHeadline;
  };

  const isCompactChecklist = finalBenefits.length > 5;

  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-[#F8FAFC] dark:bg-[#071727]">
      {/* LEFT COLUMN: Brand Value Showcase & Sliding Testimonials (Desktop) */}
      <div className="relative hidden lg:flex lg:w-[49%] xl:w-[52%] flex-col overflow-hidden bg-[#061E3C] text-white px-7 py-6 xl:px-10 xl:py-7">
        {/* Background Image Overlay */}
        <div className="absolute inset-0 z-0">
          <img
            src={preset.image}
            alt="African Business Visual"
            className="w-full h-full object-cover object-center opacity-25 mix-blend-luminosity scale-105 transition-transform duration-1000 ease-out"
          />
          <div className="absolute inset-0 bg-gradient-to-br from-[#051B38]/95 via-[#072B59]/92 to-[#0866FF]/55" />
          <div className="absolute inset-0 opacity-15 bg-[radial-gradient(#B7F000_1px,transparent_1px)] [background-size:24px_24px]" />
        </div>

        {/* Top Row: Main MsmeBooks Logo + Colorful Bold Tagline Pill */}
        <div className="relative z-10 flex items-center justify-between gap-3 flex-wrap">
          <MsmeBooksLogo variant="dark" size="md" showTagline={false} />
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#0866FF]/45 via-emerald-500/30 to-[#B7F000]/35 backdrop-blur-md border border-[#B7F000]/65 shadow-lg shadow-[#0866FF]/20">
            <span className="w-2 h-2 rounded-full bg-[#B7F000] animate-pulse shrink-0" />
            <span className="text-xs font-extrabold tracking-wide bg-gradient-to-r from-[#B7F000] via-white to-[#7DD3FC] bg-clip-text text-transparent">
              Built For African Businesses. Ready For The World
            </span>
          </div>
        </div>

        {/* Main Hero Content (Shifted Upwards to Eliminate Top Gap) */}
        <div className="relative z-10 w-full max-w-2xl mt-7 xl:mt-9 pb-4 space-y-4 flex-1 flex flex-col">
          {/* Colorful Eyebrow Pill */}
          <div className="self-start w-fit inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-gradient-to-r from-[#B7F000]/20 via-[#0866FF]/30 to-sky-400/20 border border-[#B7F000]/50 text-[#D9F99D] text-[11px] font-extrabold tracking-wide leading-snug">
            <Sparkles className="w-3.5 h-3.5 text-[#B7F000] shrink-0" />
            <span>{finalBadge}</span>
          </div>

          {/* Headline */}
          <h1 className="text-2xl xl:text-[34px] font-extrabold tracking-tight leading-[1.16] text-white">
            {renderStyledHeadline()}
          </h1>

          {preset.tagline && !heroHeadline && (
            <p className="text-base xl:text-lg font-extrabold tracking-tight text-[#B7F000]">
              {preset.tagline}
            </p>
          )}

          {/* Subtitle */}
          <p className="text-sm xl:text-[15px] text-slate-200 leading-relaxed font-normal">
            {finalCopy}
          </p>
          {preset.copy2 && !heroCopy && (
            <p className="text-sm xl:text-[15px] text-slate-300 leading-relaxed font-normal">{preset.copy2}</p>
          )}

          {/* Titled checklists (hospital & pharmacy preset) */}
          {preset.sections && !benefits && preset.slideSections && (
            <SectionSlider sections={preset.sections} challenges={preset.challenges} />
          )}

          {preset.sections && !benefits && !preset.slideSections && (
            <div className="flex flex-col gap-8 pt-3 pb-6">
              {preset.sections.map((section) => (
                <div key={section.title} className="space-y-3.5">
                  <h2 className="text-sm xl:text-[15px] font-extrabold text-white">{section.title}</h2>
                  <ul className="columns-1 xl:columns-2 gap-x-8">
                    {section.items.map((item) => (
                      <li key={item} className="flex items-start gap-2 break-inside-avoid mb-3">
                        <span className="w-4 h-4 mt-0.5 rounded-full bg-[#B7F000]/20 border border-[#B7F000] flex items-center justify-center flex-shrink-0">
                          <Check className="w-2.5 h-2.5 text-[#B7F000] stroke-[3]" />
                        </span>
                        <span className="text-xs xl:text-[13px] font-semibold text-slate-100 leading-relaxed">{item}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          )}

          {/* Feature Checklist (NextSoftHr-inspired crisp card/grid) */}
          {finalBenefits.length > 0 && (
          <div
            className={`pt-1 ${
              isCompactChecklist
                ? 'grid grid-cols-1 xl:grid-cols-2 gap-x-4 gap-y-2'
                : 'space-y-2.5'
            }`}
          >
            {finalBenefits.map((benefit, idx) => (
              <div key={idx} className="flex items-start gap-2.5">
                <div className="w-4.5 h-4.5 mt-0.5 rounded-full bg-[#B7F000]/20 border border-[#B7F000] flex items-center justify-center flex-shrink-0">
                  <Check className="w-3 h-3 text-[#B7F000] stroke-[3]" />
                </div>
                <span
                  className={`${
                    isCompactChecklist ? 'text-xs xl:text-[12.5px]' : 'text-sm xl:text-[15px]'
                  } font-semibold text-slate-100 leading-snug`}
                >
                  {benefit}
                </span>
              </div>
            ))}
          </div>
          )}

          {preset.industryPromo && (
            <div className="rounded-2xl bg-white/[0.06] border border-white/12 p-4 xl:p-5 space-y-3">
              <p className="text-sm xl:text-[15px] leading-relaxed text-slate-200">
                <span className="font-extrabold text-white">{preset.industryPromo.title}</span>{' '}
                <span>{preset.industryPromo.copy}</span>
              </p>
              <ul className="grid grid-cols-2 gap-x-6 gap-y-2">
                {preset.industryPromo.industries.map((ind) => (
                  <li key={ind} className="flex items-center gap-2 text-xs xl:text-[13px] font-semibold text-slate-100">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#B7F000] shrink-0" aria-hidden="true" />
                    <span>{ind}</span>
                  </li>
                ))}
              </ul>
              <a
                href={preset.industryPromo.ctaHref}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#B7F000] hover:bg-[#a6dc00] text-[#051B38] text-xs xl:text-sm font-extrabold transition-colors"
              >
                <span>{preset.industryPromo.ctaLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </a>
            </div>
          )}

          {preset.video && !activeQuote ? (
            <a
              href={preset.video.url}
              target="_blank"
              rel="noopener noreferrer"
              className="group relative block !mt-auto pt-0 overflow-hidden rounded-2xl border border-white/15 shadow-lg focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#B7F000]"
            >
              <img
                src={preset.video.poster}
                alt="Pharmacist using MsmeBooks POS at a pharmacy counter"
                className="w-full h-40 xl:h-48 object-cover transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
              />
              <span className="absolute inset-0 bg-gradient-to-t from-[#051B38]/90 via-[#051B38]/35 to-transparent" />
              <span className="absolute inset-0 flex items-center justify-center">
                <span className="w-14 h-14 rounded-full bg-[#B7F000] text-[#051B38] flex items-center justify-center shadow-xl ring-4 ring-white/25 transition-transform group-hover:scale-110">
                  <Play className="w-6 h-6 ml-0.5 fill-current" />
                </span>
              </span>
              <span className="absolute bottom-0 left-0 right-0 p-3.5 flex items-end justify-between gap-3">
                <span className="min-w-0">
                  <span className="block text-sm font-bold text-white truncate">{preset.video.title}</span>
                  <span className="block text-[11px] text-slate-200">{preset.video.caption}</span>
                </span>
                <ExternalLink className="w-4 h-4 text-[#B7F000] shrink-0" />
              </span>
            </a>
          ) : (
          /* Sliding Testimonials Card (Centered, Auto-Advancing with Manual Dots/Arrows) */
          <div className="pt-3">
            <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-4 xl:p-5 shadow-lg space-y-3 transition-all">
              <div className="min-h-[54px] flex items-center">
                <p className="text-xs xl:text-sm italic text-slate-100 leading-relaxed">
                  &ldquo;{currentQuote.text}&rdquo;
                </p>
              </div>
              <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10 text-xs">
                <div>
                  <span className="font-bold text-white block">{currentQuote.author}</span>
                  <span className="text-slate-300 text-[11px]">
                    {currentQuote.title}, {currentQuote.company}
                  </span>
                </div>
                <span className="text-[#B7F000] font-bold text-right shrink-0">
                  {currentQuote.location}
                </span>
              </div>

              {/* Clean Carousel Controls (Dots + Prev/Next, no count text) */}
              <div className="flex items-center justify-between pt-1">
                <div className="flex items-center gap-1.5" role="tablist" aria-label="Customer testimonies">
                  {slides.map((item, idx) => (
                    <button
                      key={item.author}
                      type="button"
                      role="tab"
                      aria-selected={idx === slideIdx}
                      aria-label={`View testimony from ${item.author}`}
                      onClick={() => setSlideIdx(idx)}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        idx === slideIdx
                          ? 'w-6 bg-[#B7F000]'
                          : 'w-1.5 bg-white/30 hover:bg-white/60'
                      }`}
                    />
                  ))}
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    aria-label="Previous testimony"
                    onClick={() => setSlideIdx((prev) => (prev - 1 + slides.length) % slides.length)}
                    className="w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Next testimony"
                    onClick={() => setSlideIdx((prev) => (prev + 1) % slides.length)}
                    className="w-6 h-6 rounded-full bg-white/10 hover:bg-white/20 border border-white/15 flex items-center justify-center text-white transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
          )}
        </div>

        {/* Bottom Trust Strip */}
        <div className="relative z-10 mt-auto flex items-center justify-between text-xs text-slate-300 pt-4 border-t border-white/10 gap-3">
          <SecurityTrustSection
            variant="sidebar"
            text="Bank-grade 256-bit encryption"
          />
          <div className="flex items-center gap-1.5 text-slate-300 text-[11px] flex-shrink-0">
            <Globe className="w-3.5 h-3.5 text-[#B7F000]" />
            <span>Serving 18+ African nations</span>
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: Tight, Balanced Interactive Form Area */}
      <div className="flex-1 flex flex-col justify-between px-3 sm:px-5 lg:px-6 pt-2.5 pb-4 overflow-y-auto bg-[#F8FAFC] dark:bg-[#071727] transition-colors">
        {/* Compact Top Session Bar */}
        <div className="flex items-center justify-between pb-2.5 mb-2 border-b border-slate-200/80 dark:border-slate-800">
          <div className="lg:hidden">
            <MsmeBooksLogo size="sm" showTagline={false} />
          </div>
          <div className="hidden lg:flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400">
            <span className="w-1.5 h-1.5 rounded-full bg-[#84CC16]" />
            <span>Secure Cloud Session</span>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden sm:block">
              <SecurityDetailsPopover
                variant="badge"
                triggerText="Security Details"
              />
            </div>
            <ThemeToggle variant="icon" />
          </div>
        </div>

        {/* Main Content Card Container (Minimal Top/Side Empty Whitespace) */}
        <div className="flex-1 flex flex-col items-center justify-start gap-5 pt-1 pb-2">
          {children}
          {preset.formImage && (
            <img
              src={preset.formImage.src}
              alt={preset.formImage.alt}
              loading="lazy"
              decoding="async"
              style={{ maxWidth: 560 }}
              className="w-full h-56 sm:h-72 object-cover object-[center_40%] rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-lg"
            />
          )}
        </div>

        {/* Shared Bottom Footer with Working Links & Updated Copyright */}
        <div className="pt-4 text-center text-xs text-slate-500 dark:text-slate-400 space-y-1.5">
          <div className="flex items-center justify-center gap-3 sm:gap-4 flex-wrap">
            <a
              href="/privacy-policy"
              className="hover:text-[#0866FF] dark:hover:text-[#B7F000] font-medium transition-colors"
            >
              Privacy Policy
            </a>
            <span>•</span>
            <a
              href="/terms-and-conditions"
              className="hover:text-[#0866FF] dark:hover:text-[#B7F000] font-medium transition-colors"
            >
              Terms &amp; Conditions
            </a>
            <span>•</span>
            <SecurityDetailsPopover
              variant="link"
              triggerText="Security & Compliance"
            />
            <span>•</span>
            <a
              href="/contact-us"
              className="hover:text-[#0866FF] dark:hover:text-[#B7F000] font-medium transition-colors"
            >
              Support Center
            </a>
          </div>
          <p className="text-slate-500 dark:text-slate-400">
            © 2026 MsmeBooks Powered By NextSoft-Group. All Rights Reserved
          </p>
        </div>
      </div>
    </div>
  );
};
