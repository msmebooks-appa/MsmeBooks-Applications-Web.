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

export function openBookDemoModal(options?: OpenDemoModalOptions): void {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent<OpenDemoModalOptions>(OPEN_DEMO_MODAL_EVENT, {
      detail: options ?? {},
    })
  );
}
