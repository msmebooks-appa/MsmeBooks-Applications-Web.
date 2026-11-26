import React from 'react';
import { useLanguage } from '../context/LanguageContext';
import { CheckCircle2, Zap, Sparkles } from 'lucide-react';

interface ModuleTierBadgeProps {
  isCore: boolean;
  size?: 'xs' | 'sm' | 'md' | 'lg';
  showIcon?: boolean;
  variant?: 'pill' | 'subtle' | 'banner';
  className?: string;
}

export const ModuleTierBadge: React.FC<ModuleTierBadgeProps> = ({
  isCore,
  size = 'md',
  showIcon = true,
  variant = 'pill',
  className = ''
}) => {
  const { t } = useLanguage();
  const bundledText = t('marketplace.bundledFreeBadge');
  const paidText = t('marketplace.paidAddonBadge');

  // Size classes
  const sizeClasses = {
    xs: 'text-[9px] px-1.5 py-0.5 gap-1',
    sm: 'text-[10px] px-2 py-0.5 gap-1 font-bold',
    md: 'text-[11px] px-2.5 py-1 gap-1.5 font-extrabold',
    lg: 'text-xs px-3 py-1.5 gap-2 font-black'
  }[size];

  const iconSizes = {
    xs: 'w-2.5 h-2.5',
    sm: 'w-3 h-3',
    md: 'w-3.5 h-3.5',
    lg: 'w-4 h-4'
  }[size];

  if (isCore) {
    // FREE / BUNDLED ON CORE MODULES
    // Brand Electric Lime with crisp dark text & emerald accents
    if (variant === 'subtle') {
      return (
        <span
          className={`inline-flex items-center rounded-lg bg-lime-100 dark:bg-lime-950/70 text-lime-900 dark:text-lime-300 border border-lime-300 dark:border-lime-700/60 uppercase tracking-wider ${sizeClasses} ${className}`}
          title="Core Module - Bundled free with your MsmeBooks base subscription"
        >
          {showIcon && <CheckCircle2 className={`${iconSizes} text-lime-700 dark:text-lime-400 stroke-[2.5]`} />}
          <span>{bundledText}</span>
        </span>
      );
    }

    return (
      <span
        className={`inline-flex items-center rounded-full bg-gradient-to-r from-lime-400 via-lime-300 to-emerald-400 text-slate-950 uppercase tracking-wider shadow-xs shadow-lime-400/30 border border-lime-500/50 hover:brightness-105 transition-all select-none ${sizeClasses} ${className}`}
        title="Core Module - Bundled free with your MsmeBooks base subscription"
      >
        {showIcon && (
          <span className="p-0.5 rounded-full bg-slate-950/15 flex items-center justify-center">
            <CheckCircle2 className={`${iconSizes} text-slate-950 stroke-[3]`} />
          </span>
        )}
        <span>{bundledText}</span>
      </span>
    );
  }

  // PAID ON EXTRA ADD-ON MODULES
  // Brand Royal Navy Blue / Indigo with electric blue accent
  if (variant === 'subtle') {
    return (
      <span
        className={`inline-flex items-center rounded-lg bg-blue-50 dark:bg-blue-950/60 text-blue-800 dark:text-blue-300 border border-blue-200 dark:border-blue-800 uppercase tracking-wider ${sizeClasses} ${className}`}
        title="Paid Extra Add-On - Eligible for up to 40% bulk bundle discount"
      >
        {showIcon && <Zap className={`${iconSizes} text-blue-600 dark:text-blue-400`} />}
        <span>{paidText}</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center rounded-full bg-gradient-to-r from-blue-700 via-indigo-700 to-blue-800 text-white uppercase tracking-wider shadow-xs shadow-blue-700/30 border border-blue-400/40 hover:brightness-110 transition-all select-none ${sizeClasses} ${className}`}
      title="Paid Extra Add-On - Eligible for up to 40% bulk bundle discount"
    >
      {showIcon && (
        <span className="p-0.5 rounded-full bg-white/20 flex items-center justify-center">
          <Sparkles className={`${iconSizes} text-lime-300`} />
        </span>
      )}
      <span>{paidText}</span>
    </span>
  );
};
