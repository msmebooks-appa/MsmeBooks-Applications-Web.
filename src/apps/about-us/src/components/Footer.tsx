import React from 'react';
import { GlobalFooter } from '@footer';

interface FooterProps {
  onOpenPartnerModal?: () => void;
  onOpenDemo?: () => void;
  onOpenPrompt?: () => void;
}

export const Footer: React.FC<FooterProps> = () => {
  return <GlobalFooter />;
};
