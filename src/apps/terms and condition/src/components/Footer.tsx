import React from 'react';
import { GlobalFooter } from '@footer';
import { TranslationDictionary } from '../data/translations';

interface FooterProps {
  t: TranslationDictionary;
}

export const Footer: React.FC<FooterProps> = () => {
  return <GlobalFooter />;
};
