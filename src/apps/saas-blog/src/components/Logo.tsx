import React from 'react';
import { MsmeLogo } from '@brand';

interface LogoProps {
  className?: string;
  variant?: 'light' | 'dark';
  size?: 'sm' | 'md' | 'lg';
}

export const Logo: React.FC<LogoProps> = ({
  className = '',
  variant = 'dark',
  size = 'md',
}) => {
  return (
    <MsmeLogo
      size={size}
      surface={variant === 'light' ? 'dark' : 'auto'}
      className={className}
    />
  );
};
