import React from 'react';
import { GlobalFooter } from '@footer';

interface FooterProps {
  onNavigateSection: (sectionId: string) => void;
  onOpenPartnerModal: () => void;
  onOpenPartnerOnboardingModal?: () => void;
}

export const Footer: React.FC<FooterProps> = () => {
  return <GlobalFooter />;
};
