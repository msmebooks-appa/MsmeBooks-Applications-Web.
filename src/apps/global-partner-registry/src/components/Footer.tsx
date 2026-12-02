import React from 'react';
import { GlobalFooter } from '@footer';

interface FooterProps {
  onOpenDirectory: () => void;
  onOpenBecomePartner: () => void;
}

export const Footer: React.FC<FooterProps> = () => {
  return <GlobalFooter />;
};
