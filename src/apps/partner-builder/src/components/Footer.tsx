import React from 'react';
import { GlobalFooter } from '@footer';

interface FooterProps {
  onOpenApply: () => void;
  onOpenVerify: () => void;
}

export const Footer: React.FC<FooterProps> = () => {
  return <GlobalFooter />;
};
