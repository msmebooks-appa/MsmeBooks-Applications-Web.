import React, { useState } from 'react';
import { Footer as HomeFooter } from '../../../home/src/components/Footer';
import { LanguageProvider as HomeLanguageProvider } from '../../../home/src/context/LanguageContext';
import type { CurrencyCode } from '../../../home/src/types';

interface FooterProps {
  onOpenPartnerModal?: () => void;
  onOpenDemo?: () => void;
  onOpenPrompt?: () => void;
}

export const Footer: React.FC<FooterProps> = () => {
  const [currentCurrency, setCurrentCurrency] = useState<CurrencyCode>('NGN');

  return (
    <HomeLanguageProvider>
      <HomeFooter
        currentCurrency={currentCurrency}
        onSelectCurrency={setCurrentCurrency}
      />
    </HomeLanguageProvider>
  );
};
