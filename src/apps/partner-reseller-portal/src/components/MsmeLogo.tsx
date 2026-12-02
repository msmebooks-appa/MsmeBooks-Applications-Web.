import React from 'react';
import { MsmeLogo as SharedMsmeLogo } from '@brand';

interface MsmeLogoProps {
  className?: string;
  variant?: 'color' | 'white' | 'dark';
  size?: 'sm' | 'md' | 'lg';
}

export const MsmeLogo: React.FC<MsmeLogoProps> = ({
  className = '',
  variant = 'color',
  size = 'md',
}) => {
  return (
    <SharedMsmeLogo
      size={size}
      surface={variant === 'white' ? 'dark' : 'auto'}
      className={className}
    />
  );
};
