import React from 'react';
import { GlobalFooter } from '@footer';

interface FooterProps {
  onSelectTab?: (tab: string) => void;
}

export const Footer: React.FC<FooterProps> = () => {
  return <GlobalFooter />;
};
