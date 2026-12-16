import { CurrencyCode, TemplateItem } from '../types/marketplace';
import { formatCurrency } from './currency';
import { OFFICIAL_WHATSAPP_DIGITS } from '../../../../shell/contactConfig';

// All template consultations are handled by the official MsmeBooks WhatsApp desk,
// which then routes the enquiry to the right vendor.
const DEFAULT_WHATSAPP_NUMBER = OFFICIAL_WHATSAPP_DIGITS;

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
  const phoneNumber = sanitizePhoneDigits(DEFAULT_WHATSAPP_NUMBER);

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
