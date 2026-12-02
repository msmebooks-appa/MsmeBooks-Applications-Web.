import React from 'react';
import { GlobalFooter } from '@footer';
import type { AppView } from './Header';

interface PayTerminalFooterProps {
  onNavigate?: (view: AppView) => void;
}

export const PayTerminalFooter: React.FC<PayTerminalFooterProps> = () => {
  return <GlobalFooter />;
};
