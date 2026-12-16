/**
 * Centralized official MsmeBooks WhatsApp & hotline configuration.
 * All pages, topbars, modals, and footers import from here so a single update
 * keeps every WhatsApp touchpoint synchronized site-wide.
 */
export const OFFICIAL_WHATSAPP_DIGITS = "2349052446787";
export const OFFICIAL_WHATSAPP_DISPLAY = "+234 905 244 6787";

export function buildOfficialWhatsAppUrl(message?: string): string {
  if (!message) {
    return `https://wa.me/${OFFICIAL_WHATSAPP_DIGITS}`;
  }
  return `https://wa.me/${OFFICIAL_WHATSAPP_DIGITS}?text=${encodeURIComponent(message)}`;
}
