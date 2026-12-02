import React from 'react';
import { GlobalFooter } from '@footer';

interface FooterProps {
  onOpenApply: () => void;
  onOpenPortal: () => void;
  onOpenAdmin: () => void;
  onOpenSchedule: (letter: 'A' | 'B' | 'C' | 'D' | 'E' | 'F' | 'G') => void;
}

export const Footer: React.FC<FooterProps> = () => {
  return <GlobalFooter />;
};
