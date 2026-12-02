import React from 'react';
import { GlobalFooter } from '@footer';

interface FooterProps {
  onOpenApplyModal: () => void;
  onOpenContactModal: () => void;
}

export const Footer: React.FC<FooterProps> = () => {
  return <GlobalFooter />;
};
