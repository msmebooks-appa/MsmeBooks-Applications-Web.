import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  Copy,
  ExternalLink,
  Globe,
  Link2,
  Mail,
  MessageCircle,
  Percent,
  RefreshCw,
  Share2,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import { CurrencyCode, TemplateItem } from '../types/marketplace';
import { formatCurrency } from '../utils/currency';

interface ShareTemplateModalProps {
  isOpen: boolean;
  onClose: () => void;
  template: TemplateItem;
  selectedCurrency: CurrencyCode;
  initialIncludeReferral?: boolean;
}

export const ShareTemplateModal: React.FC<ShareTemplateModalProps> = ({
  isOpen,
  onClose,
  template,
  selectedCurrency,
  initialIncludeReferral = false,
}) => {
  const [targetMode, setTargetMode] = useState<'details' | 'live'>('details');
  const [includeReferral, setIncludeReferral] = useState<boolean>(initialIncludeReferral);
  const [copied, setCopied] = useState<boolean>(false);
  const [affiliateId, setAffiliateId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem('msmebooks_affiliate_id');
      if (saved) return saved;
    } catch {
      // ignore storage errors
    }
    return 'PARTNER26';
  });
  const [trackingNonce, setTrackingNonce] = useState<string>(() =>
    template.id.replace('tpl-', '').slice(0, 4).toUpperCase()
  );

  // Sync modal state when opened or template changes
  useEffect(() => {
    if (!isOpen) return;
    setIncludeReferral(initialIncludeReferral);
    setCopied(false);
    setTargetMode('details');
    setTrackingNonce(template.id.replace('tpl-', '').slice(0, 4).toUpperCase());
  }, [isOpen, initialIncludeReferral, template.id]);

  // Close only the Share modal on Escape without dismissing underlying details modal
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown, true);
    return () => window.removeEventListener('keydown', handleKeyDown, true);
  }, [isOpen, onClose]);

  const sanitizedPartner =
    affiliateId
      .toUpperCase()
      .replace(/[^A-Z0-9_-]/g, '') || 'PARTNER';

  const referralCode = `MSME-${sanitizedPartner}-${trackingNonce}`;

  const cleanFormattedUrl = useMemo(() => {
    const cleanUrl =
      typeof window !== 'undefined'
        ? new URL(window.location.pathname || '/', window.location.origin)
        : new URL('https://marketplace.msmebooks.store/');

    // Strip any extraneous path trailing noise beyond root while keeping subpath deployments intact
    if (cleanUrl.pathname.length > 1 && cleanUrl.pathname.endsWith('/')) {
      cleanUrl.pathname = cleanUrl.pathname.slice(0, -1);
    }

    // Clear all inherited query params & hashes for a clean professional link
    cleanUrl.search = '';
    cleanUrl.hash = '';

    if (targetMode === 'live') {
      cleanUrl.searchParams.set('live', template.slug);
    } else {
      cleanUrl.searchParams.set('template', template.slug);
    }

    if (includeReferral) {
      cleanUrl.searchParams.set('ref', referralCode);
    }

    return cleanUrl.toString();
  }, [targetMode, template.slug, includeReferral, referralCode]);

  if (!isOpen) return null;

  const handleAffiliateIdChange = (val: string) => {
    setAffiliateId(val);
    try {
      localStorage.setItem('msmebooks_affiliate_id', val);
    } catch {
      // ignore storage errors
    }
  };

  const handleRegenerateCode = () => {
    const token = Math.random().toString(36).substring(2, 6).toUpperCase();
    setTrackingNonce(token);
  };

  const handleCopyLink = async () => {
    let didCopy = false;

    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      try {
        await navigator.clipboard.writeText(cleanFormattedUrl);
        didCopy = true;
      } catch {
        didCopy = false;
      }
    }

    if (!didCopy && typeof document !== 'undefined') {
      try {
        const textarea = document.createElement('textarea');
        textarea.value = cleanFormattedUrl;
        textarea.setAttribute('readonly', '');
        textarea.className = 'fixed opacity-0 pointer-events-none';
        document.body.appendChild(textarea);
        textarea.select();
        didCopy = document.execCommand('copy');
        document.body.removeChild(textarea);
      } catch {
        didCopy = false;
      }
    }

    if (didCopy) {
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    }
  };

  const handleNativeShare = async () => {
    if (typeof navigator === 'undefined' || typeof navigator.share !== 'function') return;
    try {
      await navigator.share({
        title: `${template.title} — MsmeBooks Marketplace`,
        text: `${template.tagline} (${template.industry})`,
        url: cleanFormattedUrl,
      });
    } catch {
      // user cancelled native share sheet
    }
  };

  const formattedPrice = template.isFree
    ? 'Free'
    : formatCurrency(template.priceUSD, selectedCurrency);

  const shareSummaryText = `${template.title} — ${template.tagline} on MsmeBooks Marketplace`;
  const emailSubject = `Recommended ERP Template: ${template.title} (${template.industry})`;
  const emailBody = `Hi,\n\nSharing "${template.title}" by ${template.vendor.name} on MsmeBooks Marketplace.\n\nOverview: ${template.tagline}\nPricing: ${formattedPrice}\n\nView template:\n${cleanFormattedUrl}\n`;

  const socialChannels = [
    {
      name: 'LinkedIn',
      subtitle: 'Professional network',
      href: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(
        cleanFormattedUrl
      )}`,
      badgeText: 'in',
      badgeClass: 'bg-[#0A66C2] text-white',
    },
    {
      name: 'X (Twitter)',
      subtitle: 'Post template link',
      href: `https://twitter.com/intent/tweet?text=${encodeURIComponent(
        shareSummaryText
      )}&url=${encodeURIComponent(cleanFormattedUrl)}`,
      badgeText: '𝕏',
      badgeClass: 'bg-slate-900 dark:bg-slate-700 text-white',
    },
    {
      name: 'WhatsApp',
      subtitle: 'Send to client or team',
      href: `https://wa.me/?text=${encodeURIComponent(
        `${shareSummaryText}\n${cleanFormattedUrl}`
      )}`,
      badgeIcon: <MessageCircle className="w-4 h-4" />,
      badgeClass: 'bg-emerald-600 text-white',
    },
    {
      name: 'Facebook',
      subtitle: 'Share to page or group',
      href: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(
        cleanFormattedUrl
      )}`,
      badgeText: 'f',
      badgeClass: 'bg-[#1877F2] text-white',
    },
    {
      name: 'Email',
      subtitle: 'Formatted proposal mail',
      href: `mailto:?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(
        emailBody
      )}`,
      badgeIcon: <Mail className="w-4 h-4" />,
      badgeClass: 'bg-[#0F52BA] text-white',
    },
  ];

  const supportsNativeShare =
    typeof navigator !== 'undefined' && typeof navigator.share === 'function';

  return (
    <div
      className="fixed inset-0 z-[70] bg-slate-900/75 backdrop-blur-xs flex items-center justify-center p-4 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="share-template-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="bg-white dark:bg-[#0F172A] w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 overflow-hidden flex flex-col">
        {/* Modal Header */}
        <div className="px-6 py-4 bg-slate-50 dark:bg-[#0B1120] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#0F52BA] text-white flex items-center justify-center shrink-0 shadow-xs">
              <Share2 className="w-5 h-5 text-[#84CC16]" />
            </div>
            <div className="min-w-0">
              <h3
                id="share-template-modal-title"
                className="text-base font-extrabold text-slate-900 dark:text-white truncate"
              >
                Share Template
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                Clean, client-ready link &amp; quick social distribution
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close share modal"
            className="p-2 rounded-xl text-slate-400 hover:text-slate-700 dark:hover:text-white hover:bg-slate-200/70 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 space-y-5 overflow-y-auto max-h-[82vh]">
          {/* Compact Template Identity Preview */}
          <div className="flex items-center gap-3.5 p-3.5 rounded-2xl bg-slate-50 dark:bg-slate-900/70 border border-slate-200/80 dark:border-slate-800">
            <img
              src={template.thumbnail}
              alt={template.title}
              className="w-16 h-12 rounded-xl object-cover border border-slate-200 dark:border-slate-700 shrink-0"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-sm font-bold text-slate-900 dark:text-white truncate">
                  {template.title}
                </h4>
                <span className="text-xs font-black text-[#0F52BA] dark:text-[#84CC16] shrink-0 tabular-nums">
                  {formattedPrice}
                </span>
              </div>
              <div className="flex items-center gap-1.5 mt-1 text-xs text-slate-500 dark:text-slate-400 truncate">
                {template.vendor.verified && (
                  <ShieldCheck className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                )}
                <span className="truncate font-medium text-slate-700 dark:text-slate-300">
                  {template.vendor.name}
                </span>
                <span>•</span>
                <span className="truncate">{template.industry}</span>
              </div>
            </div>
          </div>

          {/* Link Destination Selector + Clean Formatted URL Box */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300 flex items-center gap-1.5">
                <Link2 className="w-3.5 h-3.5 text-[#0F52BA] dark:text-[#84CC16]" />
                <span>Professional Share Link</span>
              </label>

              {/* Segmented Target Toggle */}
              <div
                className="inline-flex rounded-xl bg-slate-100 dark:bg-slate-900 p-0.5 border border-slate-200 dark:border-slate-700 text-[11px] font-bold"
                role="group"
                aria-label="Share destination format"
              >
                <button
                  type="button"
                  onClick={() => setTargetMode('details')}
                  className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer ${
                    targetMode === 'details'
                      ? 'bg-[#0F52BA] text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  Overview Page
                </button>
                <button
                  type="button"
                  onClick={() => setTargetMode('live')}
                  className={`px-2.5 py-1 rounded-lg transition-colors cursor-pointer flex items-center gap-1 ${
                    targetMode === 'live'
                      ? 'bg-[#0F52BA] text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                  }`}
                >
                  <Globe className="w-3 h-3" />
                  <span>Live Demo</span>
                </button>
              </div>
            </div>

            <div className="flex items-stretch gap-2">
              <div className="relative flex-1 min-w-0">
                <input
                  type="text"
                  readOnly
                  value={cleanFormattedUrl}
                  onFocus={(e) => e.currentTarget.select()}
                  onClick={(e) => e.currentTarget.select()}
                  aria-label="Formatted template share URL"
                  className="w-full h-full px-3.5 py-2.5 text-xs font-mono font-semibold rounded-xl border border-slate-300 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-100 focus:outline-hidden focus:ring-2 focus:ring-[#0F52BA] truncate"
                />
              </div>

              <button
                type="button"
                onClick={handleCopyLink}
                className={`px-4 py-2.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 shrink-0 transition-all cursor-pointer shadow-xs ${
                  copied
                    ? 'bg-emerald-600 text-white'
                    : 'bg-[#0F52BA] hover:bg-[#0A3D91] text-white'
                }`}
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4 text-[#84CC16]" />
                    <span>Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4 text-[#84CC16]" />
                    <span>Copy Link</span>
                  </>
                )}
              </button>
            </div>

            <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-emerald-500" />
                {includeReferral
                  ? 'Partner referral attribution appended'
                  : 'Clean canonical URL — free of session or filter clutter'}
              </span>
              {copied && (
                <span className="font-bold text-emerald-600 dark:text-emerald-400">
                  Ready to paste
                </span>
              )}
            </div>
          </div>

          {/* Quick Social Media Sharing Buttons */}
          <div className="space-y-2.5">
            <p className="text-xs font-extrabold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              Quick Social &amp; Team Share
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {socialChannels.map((channel) => (
                <a
                  key={channel.name}
                  href={channel.href}
                  target={channel.name === 'Email' ? undefined : '_blank'}
                  rel={channel.name === 'Email' ? undefined : 'noopener noreferrer'}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/80 hover:border-[#0F52BA]/50 dark:hover:border-blue-700 hover:bg-blue-50/40 dark:hover:bg-slate-800 transition-all group"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span
                      className={`w-8 h-8 rounded-xl text-xs font-black flex items-center justify-center shrink-0 shadow-xs ${channel.badgeClass}`}
                    >
                      {channel.badgeIcon || channel.badgeText}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                        {channel.name}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        {channel.subtitle}
                      </p>
                    </div>
                  </div>
                  <ExternalLink className="w-3.5 h-3.5 text-slate-400 group-hover:text-[#0F52BA] dark:group-hover:text-[#84CC16] shrink-0 transition-colors" />
                </a>
              ))}

              {supportsNativeShare && (
                <button
                  type="button"
                  onClick={handleNativeShare}
                  className="flex items-center justify-between gap-3 px-3.5 py-2.5 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900/50 hover:border-[#0F52BA] hover:bg-blue-50/40 dark:hover:bg-slate-800 transition-all cursor-pointer text-left"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-8 h-8 rounded-xl bg-slate-200 dark:bg-slate-800 text-slate-700 dark:text-slate-200 flex items-center justify-center shrink-0">
                      <Share2 className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                        More Apps
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                        Device share sheet
                      </p>
                    </div>
                  </div>
                </button>
              )}
            </div>
          </div>

          {/* Optional Partner Affiliate Attribution Section (Off by default for clean URLs) */}
          <div className="pt-3 border-t border-slate-200 dark:border-slate-800">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2 min-w-0">
                <span className="w-7 h-7 rounded-lg bg-lime-100 dark:bg-lime-950/60 text-[#0A3D91] dark:text-[#84CC16] flex items-center justify-center shrink-0">
                  <Percent className="w-3.5 h-3.5" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-bold text-slate-800 dark:text-slate-200 truncate">
                    Partner Referral Attribution (15%)
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400 truncate">
                    {template.isFree
                      ? 'Optional attribution parameter (?ref=)'
                      : `Earn ${formatCurrency(
                          Number((template.priceUSD * 0.15).toFixed(2)),
                          selectedCurrency
                        )} per referred purchase`}
                  </p>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={includeReferral}
                onClick={() => setIncludeReferral((prev) => !prev)}
                className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors focus:outline-hidden focus:ring-2 focus:ring-[#0F52BA] ${
                  includeReferral ? 'bg-[#0F52BA]' : 'bg-slate-300 dark:bg-slate-700'
                }`}
                aria-label="Toggle partner referral parameter"
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-xs transition-transform ${
                    includeReferral ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>

            {includeReferral && (
              <div className="mt-3 p-3.5 rounded-2xl bg-blue-50/60 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-900/70 space-y-2 animate-fade-in">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-bold text-slate-700 dark:text-slate-300">
                    Partner Tag &amp; Tracking Code
                  </span>
                  <span className="font-mono font-bold text-[#0F52BA] dark:text-[#84CC16]">
                    {referralCode}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={affiliateId}
                    onChange={(e) => handleAffiliateIdChange(e.target.value)}
                    placeholder="PARTNER26"
                    aria-label="Partner affiliate tag"
                    className="flex-1 px-3 py-1.5 text-xs font-mono font-bold uppercase rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#0F52BA]"
                  />
                  <button
                    type="button"
                    onClick={handleRegenerateCode}
                    className="px-2.5 py-1.5 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-800 hover:bg-slate-100 dark:hover:bg-slate-700 text-xs font-bold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1 shrink-0 cursor-pointer"
                    title="Generate new tracking suffix"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    <span>New Code</span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
