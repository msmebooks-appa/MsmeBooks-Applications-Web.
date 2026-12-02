import React from 'react';
import { MsmeIcon, MsmeLogo } from '@brand';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  variant?: 'full' | 'mark' | 'white';
}

export const MsmeBooksLogo: React.FC<LogoProps> = ({
  className = '',
  size = 'md',
  variant = 'full',
}) => {
  if (variant === 'mark') {
    return <MsmeIcon size={size} className={className} />;
  }

  return (
    <MsmeLogo
      size={size}
      surface={variant === 'white' ? 'dark' : 'auto'}
      className={className}
    />
  );
};
