import React from 'react';
import { GlobalFooter } from '@footer';

interface FooterProps {
  onNavClick: (tabId: string) => void;
  onOpenRegisterFirm: () => void;
  onOpenProviderPortal: () => void;
  selectedCountry?: string;
}

export const Footer: React.FC<FooterProps> = () => {
  return <GlobalFooter />;
};
