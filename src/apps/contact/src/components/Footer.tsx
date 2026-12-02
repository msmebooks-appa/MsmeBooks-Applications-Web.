import React from 'react';
import { GlobalFooter } from '@footer';

interface FooterProps {
  onScrollToForm: (enquiryType?: string) => void;
  onOpenDemo: () => void;
}

export const Footer: React.FC<FooterProps> = () => {
  return <GlobalFooter />;
};
