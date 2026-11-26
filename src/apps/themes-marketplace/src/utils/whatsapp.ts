import { CurrencyCode, TemplateItem } from '../types/marketplace';
import { formatCurrency } from './currency';

const VENDOR_WHATSAPP_DESKS: Record<string, { number: string; office: string }> = {
  'vnd-hyperion': { number: '2348031234567', office: 'Lagos Retail Desk' },
  'vnd-couture': { number: '233244123456', office: 'Accra Design Studio' },
  'vnd-hospitality': { number: '27105004120', office: 'Cape Town Hospitality Desk' },
  'vnd-culinary': { number: '254712345678', office: 'Nairobi FoodTech Desk' },
  'vnd-enterprise': { number: '2348094455120', office: 'Pan-African Enterprise Desk' },
  'vnd-msmebooks-official': { number: '2348031234567', office: 'MsmeBooks Official Advisory' },
};

const CURRENCY_FALLBACK_DESKS: Partial<Record<CurrencyCode, string>> = {
  NGN: '2348031234567',
  GHS: '233244123456',
  KES: '254712345678',
  UGX: '256772123456',
  TZS: '255754123456',
  RWF: '250788123456',
  ZAR: '27105004120',
  EGP: '201001234567',
  MAD: '212661123456',
};

const DEFAULT_WHATSAPP_NUMBER = '2348031234567';

const sanitizePhoneDigits = (raw?: string): string => {
  if (!raw) return '';
  return raw.replace(/\D/g, '');
};

export interface WhatsAppTemplateUrlOptions {
  customNote?: string;
  includeContextualInquiry?: boolean;
  prependedQuestion?: string;
  previewUrl?: string;
  shareToContact?: boolean;
}

/**
 * Builds a pre-filled WhatsApp click-to-chat consultation or share URL tailored
 * to a specific template and its vendor firm on the MsmeBooks Marketplace.
 */
export function buildWhatsApptemplateUrl(
  template: TemplateItem,
  selectedCurrency: CurrencyCode = 'USD',
  customNoteOrOptions?: string | WhatsAppTemplateUrlOptions
): string {
  const vendorDigits = sanitizePhoneDigits(template.vendor.whatsappNumber);
  const directoryDigits = sanitizePhoneDigits(VENDOR_WHATSAPP_DESKS[template.vendor.id]?.number);
  const regionalDigits = sanitizePhoneDigits(CURRENCY_FALLBACK_DESKS[selectedCurrency]);

  const phoneNumber =
    vendorDigits || directoryDigits || regionalDigits || DEFAULT_WHATSAPP_NUMBER;

  const options: WhatsAppTemplateUrlOptions =
    typeof customNoteOrOptions === 'string'
      ? { customNote: customNoteOrOptions, includeContextualInquiry: true }
      : customNoteOrOptions ?? { includeContextualInquiry: true };

  const includeContextualInquiry = options.includeContextualInquiry ?? true;

  const priceSummary = template.isFree
    ? 'Free Official License'
    : formatCurrency(template.priceUSD, selectedCurrency);

  const originalPriceSummary =
    !template.isFree &&
    typeof template.originalPriceUSD === 'number' &&
    template.originalPriceUSD > template.priceUSD
      ? ` (Regular ${formatCurrency(template.originalPriceUSD, selectedCurrency)})`
      : '';

  const setupFeeSummary =
    typeof template.implementationCostUSD === 'number' && template.implementationCostUSD > 0
      ? ` + Setup ${formatCurrency(template.implementationCostUSD, selectedCurrency)}${
          template.implementationScope ? ` (${template.implementationScope})` : ''
        }`
      : '';

  const modulesList =
    template.compatibleModules && template.compatibleModules.length > 0
      ? template.compatibleModules.join(', ')
      : 'MsmeBooks Core Workspace';

  const baseMessage =
    options.customNote?.trim() ||
    (options.shareToContact
      ? `Check out "${template.title}" (${template.industry}) by ${template.vendor.name} on MsmeBooks Marketplace!`
      : `Hello ${template.vendor.name} team, I'd like a Direct WhatsApp Consult about "${template.title}" (${template.industry}) on MsmeBooks Marketplace. Could you share setup details and availability?`);

  const prependedBlock = options.prependedQuestion?.trim()
    ? `FAQ Question: "${options.prependedQuestion.trim()}"\n\n`
    : '';

  const previewBlock = options.previewUrl?.trim()
    ? `\n\nPreview Link: ${options.previewUrl.trim()}`
    : '';

  const fullBody = `${prependedBlock}${baseMessage}${previewBlock}`;

  const message = includeContextualInquiry
    ? `${fullBody}\n\n[Contextual Inquiry]\n• Pricing (${selectedCurrency}): ${priceSummary}${originalPriceSummary}${setupFeeSummary}\n• Compatibility Modules: ${modulesList}`
    : fullBody;

  const targetPhone = options.shareToContact ? '' : phoneNumber;

  return `https://wa.me/${targetPhone}?text=${encodeURIComponent(message)}`;
}
