export const OPEN_SUPPORT_MODAL_EVENT = 'msme:open-support-modal';

export interface OpenSupportModalOptions {
  source?: string;
  enquiryType?: string;
}

export function openSupportModal(options: OpenSupportModalOptions = {}): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent<OpenSupportModalOptions>(OPEN_SUPPORT_MODAL_EVENT, {
      detail: options,
    }),
  );
}
