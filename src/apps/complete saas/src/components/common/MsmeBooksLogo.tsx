import React from 'react';
import { MsmeLogo } from '@brand';

interface MsmeBooksLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'light' | 'dark';
  showTagline?: boolean;
  className?: string;
}

export const MsmeBooksLogo: React.FC<MsmeBooksLogoProps> = ({
  size = 'md',
  variant = 'light',
  className = '',
}) => {
  return (
    <MsmeLogo
      size={size}
      surface={variant === 'dark' ? 'dark' : 'auto'}
      className={className}
    />
  );
};
