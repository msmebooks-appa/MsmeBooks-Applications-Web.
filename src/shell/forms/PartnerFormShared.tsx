import React, { useEffect, useRef, useState } from 'react';
import { ExternalLink } from 'lucide-react';

/**
 * Pieces shared by the two partner onboarding forms
 * (Partner page form and About Us / Reseller Portal form) so both offer the same features.
 */

export type PartnerTierKey = 'bronze' | 'silver' | 'gold' | 'platinum';

export const PARTNER_TIER_OPTIONS: { id: PartnerTierKey; label: string; rate: string; clients: string }[] = [
  { id: 'bronze', label: 'Bronze', rate: '15%', clients: '1–15 SMEs' },
  { id: 'silver', label: 'Silver', rate: '20%', clients: '16–50 SMEs' },
  { id: 'gold', label: 'Gold / Partner', rate: '30%', clients: '51–150 SMEs' },
  { id: 'platinum', label: 'Platinum', rate: '40%', clients: '151+ SMEs' },
];

/** Partnership scope & business models (incl. the service areas listed on the Partner Registry). */
export const PARTNER_SCOPE_OPTIONS = [
  'Referral sales & commission earning',
  'Software resale & direct customer invoicing',
  'POS hardware sales & bundle installation',
  'Data migration from legacy accounting systems',
  'Client staff onboarding & ongoing training',
  'Outsourced monthly bookkeeping retainers',
  'Tax filing & statutory audit advisory',
  'Regional distribution & sub-agent management',
  'Accounting setup & chart of accounts configuration',
  'Inventory & multi-warehouse setup',
  'Multi-branch rollout & consolidation',
  'Payroll, HR & statutory deductions setup',
  'Software integration & API implementation',
  'Business consulting & process advisory',
  'Industry-specific implementation (retail, pharmacy, hospitality)',
  'E-commerce store setup & online sales integration',
  'Post go-live support & managed services',
  'Co-marketing, events & lead generation',
];

/** Categories offered on the About Us / Reseller form that the Partner page form did not list yet. */
export const EXTRA_PARTNER_CATEGORIES: { id: string; title: string; shortDesc: string; group: string }[] = [
  {
    id: 'outsourced_accounting',
    title: 'Outsourced Accounting Providers',
    group: 'finance',
    shortDesc: 'Firms running finance, payroll and compliance back-offices for SMEs on a monthly retainer.',
  },
  {
    id: 'bizdev_consultants',
    title: 'Business Development Consultants',
    group: 'advisory',
    shortDesc: 'Growth and market-entry consultants who help SMEs scale sales, branches and partnerships.',
  },
  {
    id: 'training_providers',
    title: 'Professional Training Providers',
    group: 'advisory',
    shortDesc: 'Institutes and trainers delivering accounting, POS and business software courses.',
  },
  {
    id: 'digital_skills',
    title: 'Digital Skills Training Organisations',
    group: 'advisory',
    shortDesc: 'Organisations teaching digital, cloud and data skills to entrepreneurs and their teams.',
  },
  {
    id: 'content_creators',
    title: 'Content Creators & YouTubers',
    group: 'advisory',
    shortDesc: 'Creators producing business, finance and tech content who refer audiences to MsmeBooks.',
  },
  {
    id: 'business_influencers',
    title: 'Business Influencers',
    group: 'advisory',
    shortDesc: 'Trusted SME voices and community leaders recommending tools to their networks.',
  },
  {
    id: 'ecommerce_providers',
    title: 'E-commerce Service Providers',
    group: 'technology',
    shortDesc: 'Agencies building online stores and marketplaces that connect to MsmeBooks inventory and sales.',
  },
  {
    id: 'strategic_alliances',
    title: 'Strategic Alliance Partners',
    group: 'advisory',
    shortDesc: 'Banks, telcos, NGOs and large organisations bundling MsmeBooks into SME programmes.',
  },
];

/* -------------------------------------------------------------------------- */
/* Desired tier picker                                                         */
/* -------------------------------------------------------------------------- */
export const PartnerTierPicker: React.FC<{
  value: PartnerTierKey;
  onChange: (tier: PartnerTierKey) => void;
}> = ({ value, onChange }) => (
  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2" role="radiogroup" aria-label="Desired partner tier">
    {PARTNER_TIER_OPTIONS.map((tier) => {
      const active = value === tier.id;
      return (
        <button
          key={tier.id}
          type="button"
          role="radio"
          aria-checked={active}
          onClick={() => onChange(tier.id)}
          className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
            active
              ? 'border-[#0A3981] dark:border-[#8CE600] bg-blue-50 dark:bg-[#061F4A] ring-1 ring-[#0A3981]/30 dark:ring-[#8CE600]/40'
              : 'border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
          }`}
        >
          <div className="text-xs font-extrabold text-slate-900 dark:text-white leading-tight">{tier.label}</div>
          <div className="text-sm font-black font-mono text-[#0A3981] dark:text-[#8CE600] mt-0.5">{tier.rate}</div>
          <div className="text-[10px] text-slate-500 dark:text-slate-400">{tier.clients}</div>
        </button>
      );
    })}
  </div>
);

/* -------------------------------------------------------------------------- */
/* Classification guarantee note                                               */
/* -------------------------------------------------------------------------- */
export const ClassificationGuarantee: React.FC = () => (
  <div className="bg-blue-50/80 dark:bg-blue-950/60 p-4 rounded-xl border border-blue-200 dark:border-blue-900/60 text-xs text-slate-700 dark:text-slate-300 space-y-1">
    <p className="font-bold text-[#0046B8] dark:text-blue-300">Classification Guarantee:</p>
    <p>
      Your category assignment establishes your authorized promotional scope under Schedule A of the Master Agreement.
      Certified practitioners may bill clients directly for migration and setup services.
    </p>
  </div>
);

/* -------------------------------------------------------------------------- */
/* Agreements checklist with links that open each policy in a new tab         */
/* -------------------------------------------------------------------------- */
export interface PolicyConsent {
  partnerAgreement: boolean;
  commissionPolicy: boolean;
  privacyPolicy: boolean;
}

const PolicyLink: React.FC<{ href: string; children: React.ReactNode }> = ({ href, children }) => (
  <a
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    onClick={(e) => e.stopPropagation()}
    className="inline-flex items-center gap-1 font-bold text-[#0A3981] dark:text-[#B7F000] underline decoration-dotted underline-offset-2 hover:decoration-solid"
  >
    {children}
    <ExternalLink className="w-3 h-3 shrink-0" aria-hidden="true" />
    <span className="sr-only">(opens in a new tab)</span>
  </a>
);

export const PolicyAgreementChecklist: React.FC<{
  value: PolicyConsent;
  onChange: (next: PolicyConsent) => void;
}> = ({ value, onChange }) => {
  const rows: { key: keyof PolicyConsent; content: React.ReactNode }[] = [
    {
      key: 'partnerAgreement',
      content: (
        <>
          I accept the <PolicyLink href="/partner-reseller-portal">MsmeBooks Master Partner Agreement</PolicyLink>,
          confirming that our organization will represent MsmeBooks software ethically, adhere to brand guidelines, and
          preserve customer confidentiality.
        </>
      ),
    },
    {
      key: 'commissionPolicy',
      content: (
        <>
          I understand the <PolicyLink href="/partner-commission">Commission &amp; Payout Policy</PolicyLink>,
          recognizing that commissions (15%–40%) are paid on qualifying collected subscription payments and subject to
          applicable partner agreement terms.
        </>
      ),
    },
    {
      key: 'privacyPolicy',
      content: (
        <>
          I consent to the <PolicyLink href="/privacy-policy">Data Privacy &amp; Security Policy</PolicyLink> governing
          partner directory publishing, lead routing, and customer communication.
        </>
      ),
    },
  ];
  return (
    <div className="space-y-4 bg-slate-50 dark:bg-slate-950/60 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 text-xs sm:text-sm">
      {rows.map((row) => (
        <label key={row.key} className="flex items-start gap-3 cursor-pointer">
          <input
            type="checkbox"
            required
            checked={value[row.key]}
            onChange={(e) => onChange({ ...value, [row.key]: e.target.checked })}
            className="mt-1 w-4 h-4 shrink-0 rounded text-[#0A3981] dark:text-[#8CE600] focus:ring-[#0A3981] dark:focus:ring-[#8CE600]"
          />
          <span className="text-slate-700 dark:text-slate-300 leading-relaxed">{row.content}</span>
        </label>
      ))}
    </div>
  );
};

export const allPoliciesAccepted = (v: PolicyConsent) => v.partnerAgreement && v.commissionPolicy && v.privacyPolicy;

/* -------------------------------------------------------------------------- */
/* Electronic signature (draw or type)                                         */
/* -------------------------------------------------------------------------- */
export const SignaturePad: React.FC<{
  signerName: string;
  onSignedChange: (signed: boolean) => void;
}> = ({ signerName, onSignedChange }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawing = useRef(false);
  const [mode, setMode] = useState<'draw' | 'type'>('draw');
  const [hasDrawn, setHasDrawn] = useState(false);
  const [typed, setTyped] = useState(signerName);

  useEffect(() => {
    if (mode === 'type' && !typed) setTyped(signerName);
  }, [mode, signerName, typed]);

  useEffect(() => {
    onSignedChange(mode === 'draw' ? hasDrawn : typed.trim().length > 1);
  }, [mode, hasDrawn, typed, onSignedChange]);

  useEffect(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    const isDark = document.documentElement.classList.contains('dark');
    ctx.strokeStyle = isDark ? '#84CC16' : '#0046B8';
    ctx.lineWidth = 2.5;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
  }, [mode]);

  const point = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current!;
    const rect = canvas.getBoundingClientRect();
    return {
      x: (e.clientX - rect.left) * (canvas.width / rect.width),
      y: (e.clientY - rect.top) * (canvas.height / rect.height),
    };
  };

  const clear = () => {
    const canvas = canvasRef.current;
    canvas?.getContext('2d')?.clearRect(0, 0, canvas.width, canvas.height);
    setHasDrawn(false);
  };

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-bold text-slate-700 dark:text-slate-300">
          Digital Signature <span className="text-rose-500">*</span>
        </span>
        <div className="flex items-center gap-2 text-xs">
          <button
            type="button"
            onClick={() => setMode('draw')}
            className={`px-2 py-0.5 rounded font-semibold cursor-pointer ${
              mode === 'draw'
                ? 'bg-[#0046B8] dark:bg-blue-600 text-white'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            Draw Signature
          </button>
          <button
            type="button"
            onClick={() => setMode('type')}
            className={`px-2 py-0.5 rounded font-semibold cursor-pointer ${
              mode === 'type'
                ? 'bg-[#0046B8] dark:bg-blue-600 text-white'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
            }`}
          >
            Type Font Signature
          </button>
          {mode === 'draw' && (
            <button
              type="button"
              onClick={clear}
              className="text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-white underline text-[11px] cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>
      </div>

      {mode === 'draw' ? (
        <div className="border border-slate-300 dark:border-slate-700 rounded-xl p-1 bg-white dark:bg-slate-900 relative">
          <canvas
            ref={canvasRef}
            width={600}
            height={120}
            aria-label="Signature drawing area"
            onPointerDown={(e) => {
              const ctx = canvasRef.current?.getContext('2d');
              if (!ctx) return;
              drawing.current = true;
              (e.target as HTMLCanvasElement).setPointerCapture(e.pointerId);
              const { x, y } = point(e);
              ctx.beginPath();
              ctx.moveTo(x, y);
            }}
            onPointerMove={(e) => {
              if (!drawing.current) return;
              const ctx = canvasRef.current?.getContext('2d');
              if (!ctx) return;
              const { x, y } = point(e);
              ctx.lineTo(x, y);
              ctx.stroke();
              if (!hasDrawn) setHasDrawn(true);
            }}
            onPointerUp={() => {
              drawing.current = false;
            }}
            onPointerLeave={() => {
              drawing.current = false;
            }}
            className="w-full h-28 bg-slate-50 dark:bg-slate-950/80 rounded-lg cursor-crosshair touch-none"
          />
          {!hasDrawn && (
            <p className="absolute inset-0 flex items-center justify-center text-xs text-slate-400 dark:text-slate-500 pointer-events-none">
              Draw your signature here with mouse or finger
            </p>
          )}
        </div>
      ) : (
        <div className="border border-slate-300 dark:border-slate-700 rounded-xl p-4 bg-slate-50 dark:bg-slate-950/80 text-center">
          <input
            type="text"
            placeholder="Type signature..."
            aria-label="Typed signature"
            value={typed}
            onChange={(e) => setTyped(e.target.value)}
            className="w-full text-center text-2xl font-serif italic text-[#0046B8] dark:text-lime-400 bg-transparent border-0 focus:outline-none"
          />
          <p className="text-[10px] text-slate-400 dark:text-slate-500 mt-1">Electronic Font Signature</p>
        </div>
      )}
    </div>
  );
};
