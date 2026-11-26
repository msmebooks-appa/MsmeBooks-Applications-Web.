import React, { useState } from 'react';
import { Footer as HomeFooter } from '../../../home/src/components/Footer';
import { LanguageProvider as HomeLanguageProvider } from '../../../home/src/context/LanguageContext';
import type { CurrencyCode } from '../../../home/src/types';

interface FooterProps {
  onNavigateHome?: () => void;
  onSelectCategory?: (category: string) => void;
  onOpenAdmin?: () => void;
  onOpenLiveChat?: () => void;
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
