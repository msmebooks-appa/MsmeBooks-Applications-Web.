import React from 'react';
import { GlobalFooter } from '@footer';
import { MarketplaceCategory, Industry } from '../types/marketplace';

interface FooterProps {
  onSelectCategory: (cat: MarketplaceCategory, ind?: Industry) => void;
  onOpenVendorPortal: () => void;
  onOpenPartnerOnboarding?: () => void;
  onOpenAdminPanel: () => void;
  onOpenSupport: () => void;
  onOpenCustomizer: () => void;
  onOpenAiAssistant: () => void;
}

export const Footer: React.FC<FooterProps> = () => {
  return <GlobalFooter />;
};
