import React from 'react';
import { MsmeLogo } from '@brand';

interface LogoProps {
  className?: string;
  size?: 'sm' | 'md' | 'lg';
  showTagline?: boolean;
  surface?: 'light' | 'dark' | 'auto';
}

export const Logo: React.FC<LogoProps> = ({
  className = '',
  size = 'md',
  surface = 'auto',
}) => {
  return <MsmeLogo size={size} surface={surface} className={className} />;
};
