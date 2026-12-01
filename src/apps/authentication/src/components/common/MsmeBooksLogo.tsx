import React from 'react';

interface MsmeBooksLogoProps {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'light' | 'dark';
  showTagline?: boolean;
  className?: string;
}

export const MsmeBooksLogo: React.FC<MsmeBooksLogoProps> = ({
  size = 'md',
  variant = 'light',
  showTagline = false,
  className = '',
}) => {
  const isDark = variant === 'dark';

  const iconSizes = {
    sm: 'w-8 h-8 text-xs rounded-[9px]',
    md: 'w-9 h-9 text-[13px] rounded-[10px]',
    lg: 'w-11 h-11 text-base rounded-xl',
    xl: 'w-14 h-14 text-xl rounded-2xl',
  };

  const textSizes = {
    sm: 'text-lg',
    md: 'text-xl',
    lg: 'text-2xl sm:text-3xl',
    xl: 'text-3xl sm:text-4xl',
  };

  const dotSizes = {
    sm: 'w-1.5 h-1.5 mb-1.5',
    md: 'w-2 h-2 mb-2',
    lg: 'w-2.5 h-2.5 mb-2.5',
    xl: 'w-3 h-3 mb-3',
  };

  return (
    <div className={`inline-flex items-center gap-2.5 select-none ${className}`} data-no-translate="true">
      {/* Main MsmeBooks Brand Icon Mark (matching global site header & footer) */}
      <div
        className={`${iconSizes[size]} relative flex items-center justify-center bg-[#0866FF] text-white font-black tracking-tight shadow-md shadow-[#0866FF]/30 flex-shrink-0`}
      >
        <span>MB</span>
      </div>

      {/* Brand Wordmark */}
      <div className="flex flex-col text-left">
        <div className="flex items-center leading-none">
          <span
            className={`${textSizes[size]} font-extrabold tracking-tight ${
              isDark ? 'text-white' : 'text-[#0F172A] dark:text-white'
            }`}
          >
            Msme
            <span className={isDark ? 'text-[#60A5FA]' : 'text-[#0866FF] dark:text-[#60A5FA]'}>
              Books
            </span>
          </span>
          <span
            className={`inline-block ${dotSizes[size]} rounded-full bg-[#B7F000] ml-1 shadow-sm shadow-[#B7F000]/50 flex-shrink-0`}
          />
        </div>
        {showTagline && (
          <span
            className={`text-xs font-medium tracking-wide mt-0.5 ${
              isDark ? 'text-slate-300' : 'text-slate-500 dark:text-slate-400'
            }`}
          >
            Manage Your Business Smarter
          </span>
        )}
      </div>
    </div>
  );
};
