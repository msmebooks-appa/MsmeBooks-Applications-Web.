import { BusinessModule, PaymentGatewayRegion } from '../types';

export interface PaymentChannelOption {
  id: string;
  label: string;
  description: string;
  protocol: string;
  inputMode: 'hosted-token' | 'mobile-prompt' | 'virtual-account' | 'bank-wire';
}

export interface GatewayIntegrationSpec {
  protocolLabel: string;
  webhookStandard: string;
  channels: PaymentChannelOption[];
}

const DEFAULT_CHANNEL_BY_SLUG: Record<string, PaymentChannelOption[]> = {
  paystack: [
    {
      id: 'card-3ds2',
      label: 'Debit / Credit Card (3DS2)',
      description: 'Visa, Mastercard & Verve via tokenized Paystack Popup / 3DS2',
      protocol: 'PCI-DSS SAQ-A Tokenized Popup',
      inputMode: 'hosted-token',
    },
    {
      id: 'bank-nuban',
      label: 'Dedicated Virtual Bank Transfer',
      description: 'Instant NIP transfer verified via signed Paystack webhook',
      protocol: 'Virtual NUBAN + HMAC Webhook',
      inputMode: 'virtual-account',
    },
    {
      id: 'ussd',
      label: 'USSD (*737# / *901#)',
      description: 'Offline-capable bank USSD dial authorization',
      protocol: 'USSD Session Token',
      inputMode: 'mobile-prompt',
    },
  ],
  'flutterwave-pay': [
    {
      id: 'card-3ds2',
      label: 'Pan-African & Global Cards',
      description: 'Hosted 3DS2 card checkout across 30+ African & USD rails',
      protocol: 'Flutterwave Standard v3 + 3DS2',
      inputMode: 'hosted-token',
    },
    {
      id: 'mobile-money',
      label: 'MTN / Airtel / M-Pesa Wallet',
      description: 'Mobile money push confirmation directly on subscriber phone',
      protocol: 'Async MoMo Authorization + Webhook',
      inputMode: 'mobile-prompt',
    },
    {
      id: 'bank-transfer',
      label: 'Instant Bank Transfer',
      description: 'Single-use clearing account settled automatically',
      protocol: 'Bank Clearing + Verif-Hash',
      inputMode: 'virtual-account',
    },
  ],
  monnify: [
    {
      id: 'virtual-account',
      label: 'Reserved Virtual Account (NIP)',
      description: 'Zero-screenshot auto-reconciled bank transfer reference',
      protocol: 'Monnify Reserved Account + Webhook',
      inputMode: 'virtual-account',
    },
    {
      id: 'card-3ds2',
      label: 'Card & USSD Fallback',
      description: 'Tokenized Nigerian card checkout with instant settlement',
      protocol: 'Monnify SDK + 3DS2',
      inputMode: 'hosted-token',
    },
  ],
  cinetpay: [
    {
      id: 'waemu-momo',
      label: 'Orange / MTN / Moov / Wave',
      description: 'Francophone West Africa mobile wallet STK/OTP authorization',
      protocol: 'CinetPay Guichet Unique + IPN',
      inputMode: 'mobile-prompt',
    },
    {
      id: 'card-xof',
      label: 'CFA / International Card',
      description: 'Hosted 3DS2 Visa & Mastercard checkout for XOF/XAF',
      protocol: 'Hosted Checkout Session',
      inputMode: 'hosted-token',
    },
  ],
  payfast: [
    {
      id: 'instant-eft',
      label: 'Instant EFT (SA Banks)',
      description: 'Real-time bank-to-bank EFT via FNB, Standard, ABSA, Nedbank & Capitec',
      protocol: 'Payfast ITN Signed Redirect',
      inputMode: 'virtual-account',
    },
    {
      id: 'card-zar',
      label: 'Credit / Cheque Card + SnapScan',
      description: '3DS2 card vault or Zapper / SnapScan QR payment',
      protocol: '3DS2 Tokenized Checkout',
      inputMode: 'hosted-token',
    },
  ],
  ozow: [
    {
      id: 'instant-eft',
      label: 'Ozow Automated Instant EFT',
      description: 'Cardless real-time bank authorization with zero chargebacks',
      protocol: 'Ozow Hash-Verified Redirect',
      inputMode: 'virtual-account',
    },
  ],
  yoco: [
    {
      id: 'card-apple-pay',
      label: 'Visa / Mastercard / Apple Pay',
      description: 'Encrypted Yoco web checkout session with instant ZAR settlement',
      protocol: 'Yoco Checkout API + Svix Webhook',
      inputMode: 'hosted-token',
    },
  ],
  'm-pesa': [
    {
      id: 'stk-push',
      label: 'M-Pesa Daraja STK Push',
      description: 'Instant M-Pesa PIN prompt sent directly to buyer mobile device',
      protocol: 'Safaricom Daraja OAuth2 + STK Callback',
      inputMode: 'mobile-prompt',
    },
    {
      id: 'paybill',
      label: 'Paybill / Till Confirmation',
      description: 'Automatic C2B validation & confirmation ledger sync',
      protocol: 'C2B Paybill Validation API',
      inputMode: 'virtual-account',
    },
  ],
  pesapal: [
    {
      id: 'east-africa-wallet',
      label: 'M-Pesa, Airtel & MTN Money',
      description: 'Unified East African mobile money prompt across KES, UGX, TZS, RWF',
      protocol: 'Pesapal API v3 + IPN Listener',
      inputMode: 'mobile-prompt',
    },
    {
      id: 'card-3ds2',
      label: 'Visa / Mastercard (3DS2)',
      description: 'Tokenized hosted card session with multi-currency settlement',
      protocol: 'Hosted iFrame / 3DS2',
      inputMode: 'hosted-token',
    },
  ],
  paymob: [
    {
      id: 'meeza-card',
      label: 'Meeza / Visa / Mastercard',
      description: '3DS2 local Egyptian & MENA card checkout via Paymob Intention API',
      protocol: 'Paymob Intention + HMAC Callback',
      inputMode: 'hosted-token',
    },
    {
      id: 'vodafone-cash',
      label: 'Mobile Wallet (Vodafone Cash)',
      description: 'Instant wallet OTP push for EGP mobile subscribers',
      protocol: 'Wallet Pay API + HMAC',
      inputMode: 'mobile-prompt',
    },
    {
      id: 'fawry-kiosk',
      label: 'Fawry Cash Kiosk Reference',
      description: 'Generate single-use cash reference settled on confirmation',
      protocol: 'Kiosk Reference Token',
      inputMode: 'virtual-account',
    },
  ],
  stripe: [
    {
      id: 'payment-element-card',
      label: 'Universal Card Vault (3DS2)',
      description: 'PCI-compliant tokenized Visa, Mastercard, Amex across 135+ currencies',
      protocol: 'Stripe PaymentIntent + 3DS2',
      inputMode: 'hosted-token',
    },
    {
      id: 'apple-google-pay',
      label: 'Apple Pay / Google Pay / Link',
      description: 'Biometric express wallet token authorization',
      protocol: 'Express Payment Request API',
      inputMode: 'hosted-token',
    },
    {
      id: 'sepa-ach',
      label: 'ACH / SEPA Direct Bank Debit',
      description: 'Verified bank-to-bank settlement for US & EU corporate accounts',
      protocol: 'Micro-Deposit / Instant Bank Auth',
      inputMode: 'virtual-account',
    },
  ],
  paypal: [
    {
      id: 'paypal-express',
      label: 'PayPal Express / Pay Later',
      description: 'OAuth-authenticated PayPal Smart Checkout order capture',
      protocol: 'PayPal Orders v2 Capture API',
      inputMode: 'hosted-token',
    },
  ],
  adyen: [
    {
      id: 'adyen-dropin',
      label: 'Adyen Global Drop-in (3DS2)',
      description: 'Enterprise multi-region card & local wallet acquiring with RevenueProtect',
      protocol: 'Adyen Sessions + HMAC Notification',
      inputMode: 'hosted-token',
    },
  ],
};

export function getGatewayIntegrationSpec(
  gatewayModule: BusinessModule | null,
  region: PaymentGatewayRegion
): GatewayIntegrationSpec {
  if (!gatewayModule) {
    return {
      protocolLabel: 'Direct Corporate Bank Wire (SWIFT / NIP / EFT)',
      webhookStandard: 'Proforma Invoice & Manual Treasury Reconciliation',
      channels: [
        {
          id: 'bank-wire',
          label: 'Direct Bank Wire / Corporate EFT',
          description: 'Generate bank routing reference for instant treasury verification',
          protocol: 'ISO 20022 / NIP Reference',
          inputMode: 'bank-wire',
        },
      ],
    };
  }

  const slug = gatewayModule.iconName.replace(/^gw:/, '');
  if (DEFAULT_CHANNEL_BY_SLUG[slug]) {
    return {
      protocolLabel:
        region === 'Global'
          ? 'Universal Global PaymentIntent (PCI-DSS Level 1 · 3DS2)'
          : `${region} Regional Gateway Session (Signed Webhook)`,
      webhookStandard: 'Idempotent HMAC-SHA256 Event Verification',
      channels: DEFAULT_CHANNEL_BY_SLUG[slug],
    };
  }

  const isEastOrWestMomo =
    region === 'Eastern Africa' ||
    gatewayModule.shortDescription.toLowerCase().includes('mobile money') ||
    gatewayModule.shortDescription.toLowerCase().includes('wallet');

  const channels: PaymentChannelOption[] = [
    {
      id: 'card-3ds2',
      label: region === 'Global' ? 'Universal Card / Express Wallet (3DS2)' : 'Local & International Cards (3DS2)',
      description: `Hosted PCI-tokenized checkout via ${gatewayModule.name}`,
      protocol: `${gatewayModule.name} Checkout Session + 3DS2`,
      inputMode: 'hosted-token',
    },
  ];

  if (isEastOrWestMomo) {
    channels.push({
      id: 'mobile-prompt',
      label: 'Mobile Money Push Authorization',
      description: `Send real-time payment prompt to customer mobile number via ${gatewayModule.name}`,
      protocol: 'Async Mobile Push + Webhook',
      inputMode: 'mobile-prompt',
    });
  } else {
    channels.push({
      id: 'bank-rail',
      label: 'Instant Bank Transfer / Reference',
      description: `Single-use bank clearing reference reconciled automatically by ${gatewayModule.name}`,
      protocol: 'Virtual Clearing + Webhook',
      inputMode: 'virtual-account',
    });
  }

  return {
    protocolLabel:
      region === 'Global'
        ? `Universal Global Checkout (${gatewayModule.name} · PCI-DSS SAQ-A)`
        : `${region} Gateway Session (${gatewayModule.name})`,
    webhookStandard: 'Idempotent HMAC-SHA256 Webhook Verification',
    channels,
  };
}

export function createPaymentIntentRef(region: PaymentGatewayRegion): {
  intentId: string;
  idempotencyKey: string;
} {
  const prefixMap: Record<PaymentGatewayRegion, string> = {
    'West Africa': 'wa',
    'Southern Africa': 'za',
    'Eastern Africa': 'ea',
    'North Africa': 'na',
    Global: 'glb',
  };
  const rand = Math.random().toString(36).slice(2, 10).toUpperCase();
  const stamp = Date.now().toString(36).toUpperCase();
  return {
    intentId: `pi_${prefixMap[region]}_${stamp}_${rand}`,
    idempotencyKey: `idem_${stamp}_${rand}`,
  };
}
