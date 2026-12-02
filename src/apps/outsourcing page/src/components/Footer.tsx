import React from 'react';
import { GlobalFooter } from '@footer';

interface FooterProps {
  onOpenPortal: () => void;
  onOpenPartnerPortal: () => void;
  onOpenAdmin: () => void;
  onOpenConsultation: () => void;
  onNavigateSection: (sectionId: string) => void;
}

export const Footer: React.FC<FooterProps> = () => {
  return <GlobalFooter />;
};
