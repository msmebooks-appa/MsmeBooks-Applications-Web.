import React from 'react';
import { useCurrency } from '../context/CurrencyContext';
import { useLanguage } from '../context/LanguageContext';
import { BillingCycle } from '../types/marketplace';
import { Sparkles, Check } from 'lucide-react';

interface BillingCycleSwitcherProps {
  size?: 'sm' | 'md' | 'lg';
  variant?: 'pill' | 'segmented' | 'inline' | 'compact';
  value?: BillingCycle;
  onChange?: (cycle: BillingCycle) => void;
  showBadge?: boolean;
  className?: string;
  showLabel?: boolean;
}

export const BillingCycleSwitcher: React.FC<BillingCycleSwitcherProps> = ({
  size = 'md',
  variant = 'segmented',
  value,
  onChange,
  showBadge = true,
  className = '',
  showLabel = false,
}) => {
  const { billingCycle: contextCycle, setBillingCycle: setContextCycle, yearlyDiscountPercent } = useCurrency();
  const { t } = useLanguage();

  const currentCycle = value ?? contextCycle;
  const handleSelect = (cycle: BillingCycle) => {
    if (onChange) {
      onChange(cycle);
    } else {
      setContextCycle(cycle);
    }
  };

  const isMonthly = currentCycle === 'monthly';
  const isYearly = currentCycle === 'yearly';

  // Sizing styles
  const sizeConfig = {
    sm: {
      container: 'p-0.5 text-xs',
      button: 'px-2.5 py-1 text-xs',
      badge: 'text-[9px] px-1.5 py-0.2',
    },
    md: {
      container: 'p-1 text-xs sm:text-sm',
      button: 'px-3.5 py-1.5 text-xs sm:text-sm font-semibold',
      badge: 'text-[10px] px-2 py-0.5',
    },
    lg: {
      container: 'p-1.5 text-sm sm:text-base',
      button: 'px-5 py-2 text-sm font-bold',
      badge: 'text-xs px-2.5 py-0.5',
    },
  }[size];

  if (variant === 'compact') {
    return (
      <div className={`inline-flex items-center gap-1.5 ${className}`}>
        {showLabel && (
          <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
            {t('billing.cadence')}:
          </span>
        )}
        <div
          role="radiogroup"
          aria-label={t('billing.cadence')}
          className={`inline-flex items-center bg-slate-100 dark:bg-[#0B152B] border border-slate-200/80 dark:border-slate-700/80 rounded-lg p-0.5 shadow-2xs ${sizeConfig.container}`}
        >
          <button
            type="button"
            role="radio"
            aria-checked={isMonthly}
            onClick={() => handleSelect('monthly')}
            className={`rounded-md transition-all font-semibold ${
              isMonthly
                ? 'bg-white dark:bg-[#0A58CA] text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            } px-2 py-1 text-xs`}
          >
            {t('billing.monthly')}
          </button>
          <button
            type="button"
            role="radio"
            aria-checked={isYearly}
            onClick={() => handleSelect('yearly')}
            className={`rounded-md transition-all font-semibold flex items-center gap-1 ${
              isYearly
                ? 'bg-white dark:bg-[#0A58CA] text-slate-900 dark:text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
            } px-2 py-1 text-xs`}
          >
            <span>{t('billing.yearly')}</span>
            {showBadge && (
              <span className="bg-[#84CC16] text-slate-950 font-black text-[9px] px-1 rounded-sm leading-tight">
                -20%
              </span>
            )}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`inline-flex flex-col sm:flex-row items-center gap-2 ${className}`}>
      {showLabel && (
        <span className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {t('billing.cadence')}
        </span>
      )}

      <div
        role="radiogroup"
        aria-label={t('billing.cadence')}
        className={`relative inline-flex items-center bg-slate-100 dark:bg-[#0B152B] border border-slate-200/90 dark:border-slate-700/90 rounded-xl shadow-inner ${sizeConfig.container}`}
      >
        {/* Monthly Option Button */}
        <button
          type="button"
          role="radio"
          aria-checked={isMonthly}
          onClick={() => handleSelect('monthly')}
          className={`relative z-10 flex items-center justify-center gap-1.5 rounded-lg transition-all select-none ${
            sizeConfig.button
          } ${
            isMonthly
              ? 'bg-white dark:bg-[#0A58CA] text-[#0A58CA] dark:text-white font-bold shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium'
          }`}
        >
          {isMonthly && <Check className="w-3.5 h-3.5 text-[#0A58CA] dark:text-white" />}
          <span>{t('billing.monthly')}</span>
        </button>

        {/* Yearly Option Button with Discount Pill */}
        <button
          type="button"
          role="radio"
          aria-checked={isYearly}
          onClick={() => handleSelect('yearly')}
          className={`relative z-10 flex items-center justify-center gap-1.5 rounded-lg transition-all select-none ${
            sizeConfig.button
          } ${
            isYearly
              ? 'bg-white dark:bg-[#0A58CA] text-[#0A58CA] dark:text-white font-bold shadow-xs'
              : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white font-medium'
          }`}
        >
          {isYearly && <Check className="w-3.5 h-3.5 text-[#0A58CA] dark:text-white" />}
          <span>{t('billing.yearly')}</span>

          {showBadge && (
            <span
              className={`inline-flex items-center gap-0.5 font-extrabold rounded-full tracking-tight transition-transform ${
                sizeConfig.badge
              } ${
                isYearly
                  ? 'bg-[#84CC16] text-slate-950 animate-pulse'
                  : 'bg-emerald-100 dark:bg-emerald-950/80 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700'
              }`}
            >
              <Sparkles className="w-2.5 h-2.5 shrink-0" />
              <span>{t('billing.save20')}</span>
            </span>
          )}
        </button>
      </div>
    </div>
  );
};
