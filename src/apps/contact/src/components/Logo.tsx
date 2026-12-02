import React from 'react';
import { MsmeIcon, MsmeLogo } from '@brand';

interface LogoProps {
  className?: string;
  variant?: 'full' | 'compact' | 'light';
  size?: 'sm' | 'md' | 'lg';
}

export const Logo: React.FC<LogoProps> = ({
  className = '',
  variant = 'full',
  size = 'md',
}) => {
  if (variant === 'compact') {
    return <MsmeIcon size={size} className={className} />;
  }

  return (
    <MsmeLogo
      size={size}
      surface={variant === 'light' ? 'dark' : 'auto'}
      className={className}
    />
  );
};
