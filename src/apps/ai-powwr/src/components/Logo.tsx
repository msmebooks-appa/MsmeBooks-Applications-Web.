import React from 'react';
import { MsmeLogo } from '@brand';

interface LogoProps {
  className?: string;
  variant?: 'light' | 'dark' | 'white';
  showTagline?: boolean;
}

export const Logo: React.FC<LogoProps> = ({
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
