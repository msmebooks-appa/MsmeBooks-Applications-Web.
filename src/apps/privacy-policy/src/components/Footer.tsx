import React from 'react';
import { GlobalFooter } from '@footer';

interface FooterProps {
  onOpenCookieModal: () => void;
  onOpenRightsModal: () => void;
  onOpenPromptModal: () => void;
}

export const Footer: React.FC<FooterProps> = () => {
  return <GlobalFooter />;
};
