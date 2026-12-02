import React from 'react';
import { MsmeLogo } from '@brand';

interface BrandLogoProps {
  className?: string;
  variant?: 'light' | 'dark' | 'white';
  showTagline?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  className = '',
  variant = 'dark',
}) => {
  return (
    <MsmeLogo
      size="md"
      surface={variant === 'white' ? 'dark' : 'auto'}
      className={className}
    />
  );
};
