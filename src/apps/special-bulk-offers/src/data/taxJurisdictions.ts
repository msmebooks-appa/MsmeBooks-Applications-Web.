import { CurrencyConfig, PaymentGatewayRegion } from '../types';

export interface TaxJurisdictionOption {
  id: string;
  label: string;
  country: string;
  region: PaymentGatewayRegion;
  vatPercentage: number;
}

export const TAX_JURISDICTIONS: TaxJurisdictionOption[] = [
  { id: 'NG', label: 'Nigeria (7.5% VAT Excl.)', country: 'Nigeria', region: 'West Africa', vatPercentage: 7.5 },
  { id: 'ZA', label: 'South Africa (15.0% VAT Excl.)', country: 'South Africa', region: 'Southern Africa', vatPercentage: 15.0 },
  { id: 'KE', label: 'Kenya (16.0% VAT Excl.)', country: 'Kenya', region: 'Eastern Africa', vatPercentage: 16.0 },
  { id: 'GH', label: 'Ghana (15.0% VAT Excl.)', country: 'Ghana', region: 'West Africa', vatPercentage: 15.0 },
  { id: 'EG', label: 'Egypt (14.0% VAT Excl.)', country: 'Egypt', region: 'North Africa', vatPercentage: 14.0 },
  { id: 'UG', label: 'Uganda (18.0% VAT Excl.)', country: 'Uganda', region: 'Eastern Africa', vatPercentage: 18.0 },
  { id: 'TZ', label: 'Tanzania (18.0% VAT Excl.)', country: 'Tanzania', region: 'Eastern Africa', vatPercentage: 18.0 },
  { id: 'RW', label: 'Rwanda (18.0% VAT Excl.)', country: 'Rwanda', region: 'Eastern Africa', vatPercentage: 18.0 },
  { id: 'ZM', label: 'Zambia (16.0% VAT Excl.)', country: 'Zambia', region: 'Southern Africa', vatPercentage: 16.0 },
  { id: 'GB', label: 'United Kingdom (20.0% VAT Excl.)', country: 'United Kingdom', region: 'Global', vatPercentage: 20.0 },
  { id: 'EU', label: 'Europe (20.0% VAT Excl.)', country: 'Europe', region: 'Global', vatPercentage: 20.0 },
  { id: 'US', label: 'Global / US (0% Export VAT)', country: 'Global / US', region: 'Global', vatPercentage: 0 },
];

export function getTaxJurisdictionForCurrency(currency: CurrencyConfig): TaxJurisdictionOption {
  const byCountry = TAX_JURISDICTIONS.find(
    (j) => j.country.toLowerCase() === currency.country.toLowerCase()
  );
  if (byCountry) return byCountry;

  if (currency.code === 'EUR') {
    return TAX_JURISDICTIONS.find((j) => j.id === 'EU') || TAX_JURISDICTIONS[0];
  }
  if (currency.code === 'GBP') {
    return TAX_JURISDICTIONS.find((j) => j.id === 'GB') || TAX_JURISDICTIONS[0];
  }
  if (currency.code === 'USD') {
    return TAX_JURISDICTIONS.find((j) => j.id === 'US') || TAX_JURISDICTIONS[0];
  }

  return {
    id: currency.code,
    label: `${currency.country} (${currency.vatPercentage || 0}% VAT Excl.)`,
    country: currency.country,
    region: 'Global',
    vatPercentage: currency.vatPercentage || 0,
  };
}
