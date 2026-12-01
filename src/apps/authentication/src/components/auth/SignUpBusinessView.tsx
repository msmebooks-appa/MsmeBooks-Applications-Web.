import React, { useState, useMemo } from 'react';
import { Building2, Globe, MapPin, Coins, ArrowRight, ArrowLeft } from 'lucide-react';
import { InputField } from '../common/FormInputs';
import { PrimaryButton, SecondaryButton } from '../common/Buttons';
import { ProgressIndicator } from '../common/ProgressIndicator';
import { MsmeBooksLogo } from '../common/MsmeBooksLogo';
import { SearchableSelectField, SearchableOption } from '../common/SearchableSelectField';
import { AuthCard } from '../layout/AuthLayout';
import { BUSINESS_TYPES } from '../../data/mockData';
import { ALL_COUNTRIES, ALL_CURRENCIES } from '../../data/worldGeoCurrencyData';

interface SignUpBusinessViewProps {
  initialData: {
    businessName: string;
    businessType: string;
    country: string;
    stateRegion: string;
    currency: string;
    businessSize: 'Micro' | 'Small' | 'Medium' | 'Large';
  };
  onContinue: (data: {
    businessName: string;
    businessType: string;
    country: string;
    stateRegion: string;
    currency: string;
    businessSize: 'Micro' | 'Small' | 'Medium' | 'Large';
  }) => void;
  onBack: () => void;
}

export const SignUpBusinessView: React.FC<SignUpBusinessViewProps> = ({
  initialData,
  onContinue,
  onBack,
}) => {
  const [formData, setFormData] = useState(initialData);
  const [errors, setErrors] = useState<Record<string, string>>({});

  const countryOptions: SearchableOption[] = useMemo(
    () =>
      ALL_COUNTRIES.map((c) => ({
        value: c.name,
        label: c.name,
        secondary: `${c.code} · Default Currency: ${c.currency} (${c.symbol})`,
        group: c.region,
        keywords: `${c.code} ${c.currency} ${c.defaultState}`,
      })),
    []
  );

  const currencyOptions: SearchableOption[] = useMemo(
    () =>
      ALL_CURRENCIES.map((cur) => ({
        value: cur.code,
        label: `${cur.code} (${cur.symbol}) — ${cur.name}`,
        secondary: cur.region === 'Africa' ? 'African Market Currency' : 'Global Currency',
        group: cur.region,
        keywords: `${cur.code} ${cur.symbol} ${cur.name}`,
      })),
    []
  );

  const validate = () => {
    const newErrors: Record<string, string> = {};
    if (!formData.businessName.trim()) newErrors.businessName = 'Business name is required';
    if (!formData.businessType) newErrors.businessType = 'Please select a business type';
    if (!formData.country) newErrors.country = 'Country is required';
    if (!formData.stateRegion.trim()) newErrors.stateRegion = 'State / Region is required';
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleCountryChange = (countryName: string) => {
    const matched = ALL_COUNTRIES.find((c) => c.name === countryName);
    setFormData((prev) => ({
      ...prev,
      country: countryName,
      stateRegion: matched ? matched.defaultState : prev.stateRegion,
      currency: matched ? matched.currency : prev.currency,
    }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (validate()) {
      onContinue(formData);
    }
  };

  return (
    <AuthCard>
      {/* Progress Indicator */}
      <ProgressIndicator currentStep={2} className="mb-4" />

      {/* Header */}
      <div className="text-center space-y-1.5 mb-6">
        <div className="flex justify-center mb-1">
          <MsmeBooksLogo size="sm" showTagline={false} />
        </div>
        <h2 className="text-2xl font-extrabold text-[#072644] dark:text-white tracking-tight">
          Tell Us About Your Business
        </h2>
        <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
          Configure your organization entity, local currency, and operational scale.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Step Indicator Sub-header */}
        <div className="text-left pb-1 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between">
          <span className="text-xs font-bold text-[#0866FF] dark:text-[#60A5FA] uppercase tracking-wider">
            Step 2 — Business Profile
          </span>
          <span className="text-[11px] text-slate-400">2 of 5</span>
        </div>

        {/* Business Name */}
        <InputField
          label="Business Name"
          placeholder="e.g. ABC Supermarket Ltd"
          value={formData.businessName}
          onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
          error={errors.businessName}
          isRequired
          leftIcon={<Building2 className="w-4 h-4" />}
        />

        {/* Business Type Dropdown */}
        <div className="w-full space-y-1.5 text-left">
          <label className="block text-xs font-bold text-[#072644] dark:text-slate-200 tracking-tight uppercase">
            Business Type <span className="text-[#84CC16] font-extrabold">*</span>
          </label>
          <div className="relative">
            <select
              value={formData.businessType}
              onChange={(e) => setFormData({ ...formData, businessType: e.target.value })}
              className={`
                w-full min-h-[44px] sm:min-h-[42px] rounded-xl border bg-white dark:bg-[#071626] px-3.5 py-2.5 text-base sm:text-sm text-[#0F172A] dark:text-white
                transition-all duration-200 cursor-pointer
                ${
                  errors.businessType
                    ? 'border-red-400 focus:border-red-500 ring-2 ring-red-100 dark:ring-red-950/40'
                    : 'border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600 focus:border-[#0F4C81] focus:ring-2 focus:ring-[#0F4C81]/15'
                }
                focus:outline-none appearance-none
              `}
            >
              <option value="" disabled>
                Select your business type
              </option>
              {BUSINESS_TYPES.map((type) => (
                <option key={type} value={type}>
                  {type}
                </option>
              ))}
            </select>
            <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-slate-400">
              ▼
            </div>
          </div>
          {errors.businessType && (
            <p className="text-xs text-red-600 dark:text-red-400 font-medium">{errors.businessType}</p>
          )}
        </div>

        {/* Country (Africa + Global) & State */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <SearchableSelectField
            id="select-business-country"
            label="Country"
            value={formData.country}
            options={countryOptions}
            onChange={handleCountryChange}
            placeholder="Select country"
            searchPlaceholder="Search Africa (54) or global countries..."
            isRequired
            error={errors.country}
            leftIcon={<Globe className="w-4 h-4" />}
            africaGroupLabel="Africa (All 54 Countries)"
            globalGroupLabel="Global Countries"
          />

          <InputField
            label="State / Region"
            placeholder="e.g. Lagos State"
            value={formData.stateRegion}
            onChange={(e) => setFormData({ ...formData, stateRegion: e.target.value })}
            error={errors.stateRegion}
            isRequired
            leftIcon={<MapPin className="w-4 h-4" />}
          />
        </div>

        {/* Operating Currency (African Currencies First -> All World Currencies) & Business Size */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <SearchableSelectField
            id="select-operating-currency"
            label="Operating Currency"
            value={formData.currency}
            options={currencyOptions}
            onChange={(currencyCode) => setFormData({ ...formData, currency: currencyCode })}
            placeholder="Select currency"
            searchPlaceholder="Search NGN, KES, USD, EUR, JPY..."
            isRequired
            leftIcon={<Coins className="w-4 h-4" />}
            africaGroupLabel="African Currencies (Primary)"
            globalGroupLabel="Global World Currencies"
          />

          <div className="w-full space-y-1.5 text-left">
            <label className="block text-xs font-bold text-[#072644] dark:text-slate-200 tracking-tight uppercase">
              Business Size
            </label>
            <div className="grid grid-cols-4 gap-1 pt-0.5">
              {(['Micro', 'Small', 'Medium', 'Large'] as const).map((size) => {
                const isSelected = formData.businessSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    onClick={() => setFormData({ ...formData, businessSize: size })}
                    className={`
                      min-h-[42px] py-2 text-xs font-bold rounded-lg border transition-all cursor-pointer
                      ${
                        isSelected
                          ? 'border-[#84CC16] bg-[#84CC16]/15 text-[#072644] dark:text-[#9AE61C] ring-1 ring-[#84CC16]'
                          : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-[#071626] text-slate-600 dark:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600'
                      }
                    `}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="pt-3 flex items-center gap-3">
          <SecondaryButton
            type="button"
            onClick={onBack}
            leftIcon={<ArrowLeft className="w-4 h-4" />}
            className="flex-1"
          >
            Back
          </SecondaryButton>
          <PrimaryButton
            type="submit"
            rightIcon={<ArrowRight className="w-4 h-4" />}
            className="flex-2"
          >
            Continue
          </PrimaryButton>
        </div>
      </form>
    </AuthCard>
  );
};

