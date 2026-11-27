import React, { useEffect } from 'react';
import { useMsmeBooks } from '../context/MsmeBooksContext';
import {
  DEMO_BOOKED_EVENT,
  DemoBookingPayload,
  openBookDemoModal,
} from '../../../../shell/demoModalBus';

/**
 * Thin bridge that forwards Special Bulk Offers demo triggers to the unified
 * shell-level GlobalDemoModal and syncs confirmed bookings back into
 * MsmeBooksContext so the Admin Console reflects bookings site-wide.
 */
export const RequestDemoModal: React.FC = () => {
  const {
    isDemoModalOpen,
    setIsDemoModalOpen,
    selectedCurrency,
    addDemoBooking,
  } = useMsmeBooks();

  useEffect(() => {
    if (!isDemoModalOpen) return;
    openBookDemoModal({
      country: selectedCurrency.country,
      source: 'special-bulk-offers',
    });
    setIsDemoModalOpen(false);
  }, [isDemoModalOpen, selectedCurrency.country, setIsDemoModalOpen]);

  useEffect(() => {
    const onBooked = (event: Event) => {
      const booking = (event as CustomEvent<DemoBookingPayload>).detail;
      if (!booking) return;
      addDemoBooking({
        bookingRef: booking.bookingRef,
        fullName: booking.fullName,
        businessName: booking.businessName,
        email: booking.email,
        phone: booking.phone,
        country: booking.country,
        industry: booking.industry,
        interestedModules: booking.interestedModules,
        preferredDate: booking.preferredDate,
        preferredTimeSlot: booking.preferredTimeSlot,
        meetingPlatform: booking.meetingPlatform,
        branchesCount: booking.branchesCount,
        notes: booking.notes,
        status: booking.status,
      });
    };

    window.addEventListener(DEMO_BOOKED_EVENT, onBooked);
    return () => window.removeEventListener(DEMO_BOOKED_EVENT, onBooked);
  }, [addDemoBooking]);

  return null;
};
