import React from 'react';
import { GlobalFooter } from '@footer';
import { CurrencyCode } from '../types';

interface FooterProps {
  currentCurrency: CurrencyCode;
  onSelectCurrency: (code: CurrencyCode) => void;
}

export const Footer: React.FC<FooterProps> = ({ onSelectCurrency }) => {
  return <GlobalFooter onSelectCurrency={onSelectCurrency} />;
};
