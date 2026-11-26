import React from 'react';

// MsmeBooks Official Brand Logo Component
export const MsmeBooksLogo: React.FC<{ className?: string; size?: 'sm' | 'md' | 'lg' }> = ({
  className = '',
  size = 'md',
}) => {
  const heightClass = size === 'sm' ? 'h-7' : size === 'lg' ? 'h-11' : 'h-9';

  return (
    <div className={`flex items-center gap-2.5 select-none ${className}`}>
      {/* Official MsmeBooks Emblem: Stacked open accounting ledger with lemon-green growth notch */}
      <svg
        className={heightClass}
        viewBox="0 0 36 36"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
      >
        <rect width="36" height="36" rx="8" fill="#0A58CA" />
        {/* Ledger Base Pages */}
        <path
          d="M9 13C9 11.8954 9.89543 11 11 11H23C24.1046 11 25 11.8954 25 13V24C25 25.1046 24.1046 26 23 26H11C9.89543 26 9 25.1046 9 24V13Z"
          fill="white"
          fillOpacity="0.15"
        />
        <path
          d="M11 14C11 12.8954 11.8954 12 13 12H25C26.1046 12 27 12.8954 27 14V25C27 26.1046 26.1046 27 25 27H13C11.8954 27 11 26.1046 11 25V14Z"
          fill="white"
        />
        {/* Lemon green ledger ribbon / growth indicator */}
        <path
          d="M17 12V21L19.5 19L22 21V12H17Z"
          fill="#84CC16"
        />
        {/* Accounting ledger subtle lines */}
        <line x1="14" y1="23.5" x2="23" y2="23.5" stroke="#0A58CA" strokeWidth="1.5" strokeLinecap="round" />
        <line x1="14" y1="20" x2="16" y2="20" stroke="#94A3B8" strokeWidth="1.5" strokeLinecap="round" />
      </svg>

      <div className="flex flex-col justify-center">
        <div className="flex items-baseline font-bold tracking-tight text-slate-900 dark:text-white leading-none">
          <span className="text-xl text-[#0A58CA] dark:text-blue-400">Msme</span>
          <span className="text-xl text-slate-900 dark:text-white">Books</span>
          <span className="w-1.5 h-1.5 rounded-full bg-[#84CC16] ml-0.5 inline-block" />
        </div>
        <span className="text-[10px] uppercase tracking-wider font-semibold text-slate-400 dark:text-slate-500 mt-0.5">Marketplace</span>
      </div>
    </div>
  );
};

// Brand icons for partners
export const PaystackIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg className={className} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="32" height="32" rx="6" fill="#00C3F7" fillOpacity="0.15" />
    <path d="M7 10h18v3H7v-3zm0 5h14v3H7v-3zm0 5h18v3H7v-3z" fill="#008080" />
    <path d="M7 10h18v3H7v-3zm0 5h12v3H7v-3z" fill="#00C3F7" />
  </svg>
);

export const FlutterwaveIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg className={className} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="32" height="32" rx="6" fill="#FB9129" fillOpacity="0.15" />
    <path
      d="M12 9c-3.3 0-6 2.7-6 6s2.7 6 6 6h2c2.2 0 4-1.8 4-4s-1.8-4-4-4h-2"
      stroke="#FB9129"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
    <path
      d="M20 23c3.3 0 6-2.7 6-6s-2.7-6-6-6h-2c-2.2 0-4 1.8-4 4s1.8 4 4 4h2"
      stroke="#000000"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
  </svg>
);

export const StripeIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg className={className} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="32" height="32" rx="6" fill="#635BFF" fillOpacity="0.15" />
    <path
      d="M17.5 13.5c-.8-.4-1.5-.6-2.2-.6-1 0-1.6.5-1.6 1.3 0 .8.6 1.1 2 1.6 2 .7 3 1.6 3 3.3 0 2.2-1.8 3.5-4.2 3.5-1.3 0-2.4-.3-3.2-.8v-2.3c.9.5 2 1 3.1 1 1 0 1.8-.5 1.8-1.4 0-.9-.6-1.3-2.1-1.8-1.9-.7-2.9-1.6-2.9-3.1 0-2 1.6-3.4 4-3.4 1.1 0 2.1.3 2.9.7v2.4z"
      fill="#635BFF"
    />
  </svg>
);

export const WhatsAppIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg className={className} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="32" height="32" rx="6" fill="#25D366" fillOpacity="0.15" />
    <path
      d="M16 6a10 10 0 0 0-8.6 15.1L6 26l5-1.3A10 10 0 1 0 16 6zm0 18a8 8 0 0 1-4.1-1.1l-.3-.2-3.1.8.8-3-.2-.3A8 8 0 1 1 16 24z"
      fill="#25D366"
    />
    <path
      d="M20.5 18.5c-.3-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.5.1-.2.2-.6.8-.7.9-.1.2-.3.2-.5.1a6.8 6.8 0 0 1-2-1.2 7.5 7.5 0 0 1-1.4-1.7c-.1-.2 0-.4.1-.5l.4-.5c.1-.2.2-.3.2-.4a.5.5 0 0 0 0-.5c-.1-.1-.5-1.3-.7-1.8-.2-.4-.4-.4-.5-.4h-.4c-.2 0-.5.1-.7.3a3 3 0 0 0-1 2.2c0 1.3.9 2.5 1 2.7.2.2 2 3 4.8 4.2.7.3 1.2.5 1.6.6.7.2 1.3.2 1.8.1.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.1-1.2-.1-.1-.3-.2-.5-.3z"
      fill="#25D366"
    />
  </svg>
);

export const ShopifyIcon: React.FC<{ className?: string }> = ({ className = 'w-6 h-6' }) => (
  <svg className={className} viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
    <rect width="32" height="32" rx="6" fill="#95BF47" fillOpacity="0.15" />
    <path
      d="M22.5 9.5l-2.7-.8c-.2-.1-.4 0-.5.2l-1.4 3-2.6.8-.7-1.8c-.3-.8-1.2-1.3-2-1-.7.2-1.2 1-1.1 1.7l.5 3.3-3.6 1.1c-.5.1-.6.6-.2.9l6 4.3 2.5 5.8c.2.4.7.5 1 .3l6.5-3.3c.4-.2.6-.6.5-1l-2.2-14.6zm-8.8 2.8c0-.4.3-.8.7-.9.4 0 .8.2.9.6l.7 1.8-2-.2-.3-1.3z"
      fill="#5E8E3E"
    />
  </svg>
);
