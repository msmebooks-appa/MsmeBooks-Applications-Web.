import React from 'react';
import { GlobalFooter } from '@footer';

interface FooterProps {
  onNavigate: (path: string) => void;
  onOpenDemo: () => void;
}

export const Footer: React.FC<FooterProps> = () => {
  return <GlobalFooter />;
};
