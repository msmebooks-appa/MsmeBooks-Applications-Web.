import React from 'react';

export const getInitials = (name: string): string => {
  if (!name) return 'MB';
  const cleaned = name
    .split(',')[0]
    .replace(/\b(Dr|Hon|Engr|Barrister|Prof|Mr|Mrs|Ms|Alhaji|Chief)\.?\s+/gi, '')
    .trim();
  const parts = cleaned.split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'MB';
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

interface InitialsBadgeProps {
  name: string;
  className?: string;
}

export const InitialsBadge: React.FC<InitialsBadgeProps> = ({
  name,
  className = 'w-7 h-7 text-[10px]'
}) => (
  <div
    aria-hidden="true"
    className={`rounded-full bg-[#0B4F9C] dark:bg-blue-900 text-white dark:text-lime-300 font-extrabold tracking-wider flex items-center justify-center shrink-0 border border-blue-200/70 dark:border-slate-700 ${className}`}
  >
    {getInitials(name)}
  </div>
);
