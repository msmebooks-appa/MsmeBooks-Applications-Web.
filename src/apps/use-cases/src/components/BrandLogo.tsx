import React from 'react';
import { MsmeLogo } from '@brand';

interface BrandLogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  lightMode?: boolean;
}

export const BrandLogo: React.FC<BrandLogoProps> = ({
  className = '',
  size = 'md',
  lightMode = false,
}) => {
  return (
    <MsmeLogo
      size={size}
      surface={lightMode ? 'dark' : 'auto'}
      className={className}
    />
  );
};
