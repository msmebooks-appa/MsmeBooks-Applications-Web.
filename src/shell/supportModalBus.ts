export const OPEN_SUPPORT_MODAL_EVENT = 'msme:open-support-modal';

export interface OpenSupportModalOptions {
  source?: string;
  enquiryType?: string;
}

let pendingSupportOptions: OpenSupportModalOptions | null = null;

export function consumePendingSupportModal(): OpenSupportModalOptions | null {
  const next = pendingSupportOptions;
  pendingSupportOptions = null;
  return next;
}

export function openSupportModal(options: OpenSupportModalOptions = {}): void {
  if (typeof window === 'undefined') return;
  pendingSupportOptions = options;
  window.dispatchEvent(
    new CustomEvent<OpenSupportModalOptions>(OPEN_SUPPORT_MODAL_EVENT, {
      detail: options,
    }),
  );
}
