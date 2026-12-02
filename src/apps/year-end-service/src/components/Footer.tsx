import React from 'react';
import { GlobalFooter } from '@footer';
import { CurrencyCode } from '../types';

interface FooterProps {
  selectedCurrency: CurrencyCode;
  onSelectCurrency: (code: CurrencyCode) => void;
  onOpenGetStarted: () => void;
  onOpenConsultation: () => void;
  onOpenPartnerOnboarding?: () => void;
}

export const Footer: React.FC<FooterProps> = ({ onSelectCurrency }) => {
  return <GlobalFooter onSelectCurrency={onSelectCurrency} />;
};
