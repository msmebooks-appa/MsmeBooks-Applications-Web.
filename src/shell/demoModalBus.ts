export interface OpenDemoModalOptions {
  industry?: string;
  source?: string;
  notes?: string;
  modules?: string[];
  country?: string;
}

export interface DemoBookingPayload {
  bookingRef: string;
  fullName: string;
  businessName: string;
  email: string;
  phone: string;
  country: string;
  industry: string;
  interestedModules: string[];
  /** Subscription plan chosen in the demo form */
  plan?: string;
  preferredDate: string;
  preferredTimeSlot: string;
  meetingPlatform: 'Google Meet' | 'Zoom' | 'WhatsApp Video' | 'In-Person (HQ)';
  branchesCount: string;
  notes: string;
  status: 'Scheduled';
  source?: string;
  createdAt: string;
}

export const OPEN_DEMO_MODAL_EVENT = 'msmebooks:open-demo-modal';
export const DEMO_BOOKED_EVENT = 'msmebooks:demo-booked';

let pendingDemoOptions: OpenDemoModalOptions | null = null;

export function consumePendingDemoModal(): OpenDemoModalOptions | null {
  const next = pendingDemoOptions;
  pendingDemoOptions = null;
  return next;
}

export function openBookDemoModal(options?: OpenDemoModalOptions): void {
  if (typeof window === 'undefined') return;
  pendingDemoOptions = options ?? {};
  window.dispatchEvent(
    new CustomEvent<OpenDemoModalOptions>(OPEN_DEMO_MODAL_EVENT, {
      detail: options ?? {},
    })
  );
}
