import React from 'react';
import { GlobalFooter } from '@footer';

interface FooterProps {
  onNavigateHome?: () => void;
  onSelectCategory?: (category: string) => void;
  onOpenAdmin?: () => void;
  onOpenLiveChat?: () => void;
}

export const Footer: React.FC<FooterProps> = () => {
  return <GlobalFooter />;
};
