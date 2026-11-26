import React from 'react';

interface GatewayBrandStyle {
  bg: string;
  fg: string;
  accent: string;
  monogram: string;
  shape:
    | 'bars'
    | 'wave'
    | 'stripe'
    | 'doubleP'
    | 'prism'
    | 'square'
    | 'hex'
    | 'coin'
    | 'shield'
    | 'ring'
    | 'bolt'
    | 'bird'
    | 'grid';
}

const GATEWAY_BRANDS: Record<string, GatewayBrandStyle> = {
  // West Africa
  paystack: { bg: '#00C3F7', fg: '#FFFFFF', accent: '#09223B', monogram: 'PS', shape: 'bars' },
  'flutterwave-pay': { bg: '#F5A623', fg: '#1D1D1F', accent: '#00AB55', monogram: 'FW', shape: 'wave' },
  transactpay: { bg: '#0D47A1', fg: '#FFFFFF', accent: '#00E5FF', monogram: 'TP', shape: 'bolt' },
  monnify: { bg: '#0B5FFF', fg: '#FFFFFF', accent: '#38BDF8', monogram: 'MN', shape: 'grid' },
  cinetpay: { bg: '#009E49', fg: '#FFFFFF', accent: '#FCD116', monogram: 'CP', shape: 'ring' },
  fedapay: { bg: '#1E40AF', fg: '#FFFFFF', accent: '#22C55E', monogram: 'FP', shape: 'shield' },
  ligdicash: { bg: '#EA580C', fg: '#FFFFFF', accent: '#FDE047', monogram: 'LC', shape: 'coin' },

  // Southern Africa
  payfast: { bg: '#D91B24', fg: '#FFFFFF', accent: '#FCA5A5', monogram: 'PF', shape: 'bolt' },
  ozow: { bg: '#00B87C', fg: '#FFFFFF', accent: '#064E3B', monogram: 'OZ', shape: 'hex' },
  yoco: { bg: '#00A3FF', fg: '#FFFFFF', accent: '#0F172A', monogram: 'YO', shape: 'ring' },
  'peach-payment': { bg: '#FF5E4D', fg: '#FFFFFF', accent: '#FDBA74', monogram: 'PP', shape: 'wave' },
  paynow: { bg: '#1D4ED8', fg: '#FFFFFF', accent: '#FACC15', monogram: 'PN', shape: 'bolt' },

  // Eastern Africa
  'm-pesa': { bg: '#34B233', fg: '#FFFFFF', accent: '#EF4444', monogram: 'MP', shape: 'wave' },
  pesapal: { bg: '#155EEF', fg: '#FFFFFF', accent: '#EF4444', monogram: 'PP', shape: 'ring' },
  'dpo-pay': { bg: '#4338CA', fg: '#FFFFFF', accent: '#22D3EE', monogram: 'DPO', shape: 'shield' },

  // North Africa
  paymob: { bg: '#0066FF', fg: '#FFFFFF', accent: '#93C5FD', monogram: 'PM', shape: 'ring' },
  xpay: { bg: '#0F766E', fg: '#FFFFFF', accent: '#5EEAD4', monogram: 'XP', shape: 'prism' },
  paytabs: { bg: '#0052CC', fg: '#FFFFFF', accent: '#38BDF8', monogram: 'PT', shape: 'bars' },
  payfort: { bg: '#1E293B', fg: '#FFFFFF', accent: '#FF9900', monogram: 'PF', shape: 'shield' },
  fatora: { bg: '#2563EB', fg: '#FFFFFF', accent: '#A3E635', monogram: 'FT', shape: 'grid' },

  // Global
  stripe: { bg: '#635BFF', fg: '#FFFFFF', accent: '#A5B4FC', monogram: 'ST', shape: 'stripe' },
  paypal: { bg: '#003087', fg: '#FFFFFF', accent: '#0079C1', monogram: 'PP', shape: 'doubleP' },
  adyen: { bg: '#0ABF53', fg: '#FFFFFF', accent: '#064E3B', monogram: 'AD', shape: 'prism' },
  square: { bg: '#18181B', fg: '#FFFFFF', accent: '#E4E4E7', monogram: 'SQ', shape: 'square' },
  razorpay: { bg: '#072654', fg: '#FFFFFF', accent: '#3395FF', monogram: 'RZ', shape: 'prism' },
  paytm: { bg: '#002E6E', fg: '#FFFFFF', accent: '#00BAF2', monogram: 'PTM', shape: 'bars' },
  cashfree: { bg: '#4B2882', fg: '#FFFFFF', accent: '#00D09C', monogram: 'CF', shape: 'bolt' },
  phonepe: { bg: '#5F259F', fg: '#FFFFFF', accent: '#DDD6FE', monogram: 'Pe', shape: 'ring' },
  braintree: { bg: '#111827', fg: '#FFFFFF', accent: '#38BDF8', monogram: 'BT', shape: 'grid' },
  mollie: { bg: '#09090B', fg: '#FFFFFF', accent: '#38BDF8', monogram: 'MO', shape: 'wave' },
  authorizenet: { bg: '#004B87', fg: '#FFFFFF', accent: '#FACC15', monogram: 'AN', shape: 'shield' },
  '2checkout': { bg: '#00A3E0', fg: '#FFFFFF', accent: '#0F172A', monogram: '2CO', shape: 'hex' },
  'checkout-payment': { bg: '#0C1E3E', fg: '#FFFFFF', accent: '#38BDF8', monogram: 'CK', shape: 'shield' },
  cybersource: { bg: '#1A1F71', fg: '#FFFFFF', accent: '#F7B600', monogram: 'CS', shape: 'prism' },
  xendit: { bg: '#1C2D4F', fg: '#FFFFFF', accent: '#3B82F6', monogram: 'XD', shape: 'prism' },
  midtrans: { bg: '#002855', fg: '#FFFFFF', accent: '#00A9E0', monogram: 'MT', shape: 'bars' },
  toyyibpay: { bg: '#047857', fg: '#FFFFFF', accent: '#FDE047', monogram: 'TY', shape: 'coin' },
  'mercado-pago': { bg: '#009EE3', fg: '#FFFFFF', accent: '#FFE600', monogram: 'MP', shape: 'wave' },
  payu: { bg: '#A6C307', fg: '#0F172A', accent: '#1E293B', monogram: 'PU', shape: 'ring' },
  bluesnap: { bg: '#0076CE', fg: '#FFFFFF', accent: '#93C5FD', monogram: 'BS', shape: 'wave' },
  paytr: { bg: '#0F4C81', fg: '#FFFFFF', accent: '#F97316', monogram: 'TR', shape: 'bars' },
  iyzipay: { bg: '#1E64FF', fg: '#FFFFFF', accent: '#BAE6FD', monogram: 'IZ', shape: 'ring' },
  yookassa: { bg: '#0070F0', fg: '#FFFFFF', accent: '#93C5FD', monogram: 'YK', shape: 'coin' },
  coingate: { bg: '#16A34A', fg: '#FFFFFF', accent: '#BBF7D0', monogram: 'CG', shape: 'coin' },
  bitpay: { bg: '#1A3B8B', fg: '#FFFFFF', accent: '#60A5FA', monogram: 'BP', shape: 'coin' },
  btcpay: { bg: '#51B13E', fg: '#FFFFFF', accent: '#DCFCE7', monogram: 'BTC', shape: 'coin' },
  coinpayments: { bg: '#0F172A', fg: '#FFFFFF', accent: '#38BDF8', monogram: 'CPY', shape: 'coin' },
  skrill: { bg: '#862165', fg: '#FFFFFF', accent: '#F9A8D4', monogram: 'SK', shape: 'doubleP' },
  tap: { bg: '#18181B', fg: '#FFFFFF', accent: '#2DD4BF', monogram: 'TAP', shape: 'ring' },
  benefit: { bg: '#C8102E', fg: '#FFFFFF', accent: '#FDE047', monogram: 'BN', shape: 'shield' },
  myfotoorah: { bg: '#0284C7', fg: '#FFFFFF', accent: '#BAE6FD', monogram: 'MF', shape: 'bars' },
  moyasar: { bg: '#1E3A8A', fg: '#FFFFFF', accent: '#34D399', monogram: 'MY', shape: 'hex' },
  aamarpay: { bg: '#D97706', fg: '#FFFFFF', accent: '#FEF08A', monogram: 'AP', shape: 'bolt' },
  senanpay: { bg: '#E11D48', fg: '#FFFFFF', accent: '#FDA4AF', monogram: 'SP', shape: 'wave' },
  nmi: { bg: '#0F172A', fg: '#FFFFFF', accent: '#22C55E', monogram: 'NMI', shape: 'grid' },
  khalti: { bg: '#5C2D91', fg: '#FFFFFF', accent: '#F97316', monogram: 'KH', shape: 'prism' },
  payhere: { bg: '#2563EB', fg: '#FFFFFF', accent: '#FACC15', monogram: 'PH', shape: 'bolt' },
  moneris: { bg: '#005596', fg: '#FFFFFF', accent: '#4ADE80', monogram: 'MO', shape: 'shield' },
  powertranz: { bg: '#0E7490', fg: '#FFFFFF', accent: '#67E8F9', monogram: 'PZ', shape: 'bolt' },
  esewa: { bg: '#60BB46', fg: '#FFFFFF', accent: '#DCFCE7', monogram: 'eS', shape: 'ring' },
  instamojo: { bg: '#4338CA', fg: '#FFFFFF', accent: '#F472B6', monogram: 'IM', shape: 'bolt' },
  easebuzz: { bg: '#4F46E5', fg: '#FFFFFF', accent: '#34D399', monogram: 'EB', shape: 'wave' },
  uddoktapay: { bg: '#0284C7', fg: '#FFFFFF', accent: '#FDE047', monogram: 'UP', shape: 'prism' },
  linepay: { bg: '#06C755', fg: '#FFFFFF', accent: '#DCFCE7', monogram: 'LP', shape: 'square' },
  paypay: { bg: '#FF0033', fg: '#FFFFFF', accent: '#FCA5A5', monogram: 'PP', shape: 'doubleP' },
  sslcommerz: { bg: '#0369A1', fg: '#FFFFFF', accent: '#A3E635', monogram: 'SSL', shape: 'shield' },
  bkash: { bg: '#E2136E', fg: '#FFFFFF', accent: '#FBCFE8', monogram: 'bK', shape: 'bird' },
  'dodo-payments': { bg: '#111827', fg: '#FFFFFF', accent: '#A3E635', monogram: 'DD', shape: 'hex' },
};

function renderBrandEmblem(brand: GatewayBrandStyle) {
  switch (brand.shape) {
    case 'bars':
      return (
        <g opacity="0.28">
          <rect x="7" y="9" width="22" height="3.2" rx="1.6" fill={brand.fg} />
          <rect x="7" y="15" width="16" height="3.2" rx="1.6" fill={brand.accent} />
          <rect x="7" y="21" width="11" height="3.2" rx="1.6" fill={brand.fg} />
        </g>
      );
    case 'wave':
      return (
        <path
          d="M6 25C11 16 17 31 23 19C26 14 29 15 34 11"
          stroke={brand.accent}
          strokeWidth="3.2"
          strokeLinecap="round"
          fill="none"
          opacity="0.45"
        />
      );
    case 'stripe':
      return (
        <path
          d="M6 28L34 14V21L6 35Z"
          fill={brand.accent}
          opacity="0.32"
        />
      );
    case 'doubleP':
      return (
        <g opacity="0.32">
          <circle cx="15" cy="16" r="7.5" fill={brand.accent} />
          <circle cx="24" cy="21" r="7.5" fill={brand.fg} />
        </g>
      );
    case 'prism':
      return (
        <polygon
          points="26,6 35,28 17,28"
          fill={brand.accent}
          opacity="0.32"
        />
      );
    case 'square':
      return (
        <rect
          x="7"
          y="7"
          width="26"
          height="26"
          rx="5"
          stroke={brand.accent}
          strokeWidth="2.4"
          fill="none"
          opacity="0.35"
        />
      );
    case 'hex':
      return (
        <polygon
          points="20,6 32,13 32,27 20,34 8,27 8,13"
          stroke={brand.accent}
          strokeWidth="2.2"
          fill="none"
          opacity="0.35"
        />
      );
    case 'coin':
      return (
        <g opacity="0.32">
          <circle cx="20" cy="20" r="12" stroke={brand.accent} strokeWidth="2.4" fill="none" />
          <circle cx="20" cy="20" r="8" stroke={brand.fg} strokeWidth="1.2" strokeDasharray="2 2" fill="none" />
        </g>
      );
    case 'shield':
      return (
        <path
          d="M20 7L31 11.5V20C31 26.8 26.2 31.8 20 34C13.8 31.8 9 26.8 9 20V11.5L20 7Z"
          fill={brand.accent}
          opacity="0.28"
        />
      );
    case 'ring':
      return (
        <g opacity="0.34">
          <circle cx="20" cy="20" r="12" stroke={brand.accent} strokeWidth="3.2" fill="none" />
        </g>
      );
    case 'bolt':
      return (
        <polygon
          points="22,7 12,21 19,21 17,33 28,18 21,18"
          fill={brand.accent}
          opacity="0.35"
        />
      );
    case 'bird':
      return (
        <polygon
          points="9,12 22,19 32,11 24,29 14,22"
          fill={brand.accent}
          opacity="0.38"
        />
      );
    case 'grid':
      return (
        <g opacity="0.28" fill={brand.accent}>
          <rect x="8" y="8" width="6" height="6" rx="1.5" />
          <rect x="17" y="8" width="6" height="6" rx="1.5" />
          <rect x="26" y="8" width="6" height="6" rx="1.5" />
          <rect x="8" y="26" width="6" height="6" rx="1.5" />
        </g>
      );
  }
}

interface PaymentGatewayLogoProps {
  slug: string;
  className?: string;
}

export const PaymentGatewayLogo: React.FC<PaymentGatewayLogoProps> = ({
  slug,
  className = 'w-12 h-12',
}) => {
  const brand = GATEWAY_BRANDS[slug] || {
    bg: '#1D4ED8',
    fg: '#FFFFFF',
    accent: '#93C5FD',
    monogram: slug.slice(0, 2).toUpperCase(),
    shape: 'shield',
  };

  const fontSize = brand.monogram.length >= 3 ? 11.5 : 14.5;

  return (
    <svg
      viewBox="0 0 40 40"
      className={`${className} rounded-xl shadow-xs shrink-0`}
      role="img"
      aria-label={`${slug} logo`}
    >
      <rect width="40" height="40" rx="10" fill={brand.bg} />
      {renderBrandEmblem(brand)}
      <text
        x="20"
        y="21.5"
        textAnchor="middle"
        dominantBaseline="central"
        fill={brand.fg}
        fontFamily="ui-sans-serif, system-ui, -apple-system, sans-serif"
        fontWeight="800"
        fontSize={fontSize}
        letterSpacing="-0.03em"
      >
        {brand.monogram}
      </text>
      <circle cx="33.5" cy="6.5" r="2.2" fill={brand.accent} opacity="0.9" />
    </svg>
  );
};
