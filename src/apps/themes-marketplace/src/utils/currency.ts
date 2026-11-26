import { CURRENCIES } from '../data/mockData';
import { CurrencyCode } from '../types/marketplace';

export function formatCurrency(
  amountInUSD: number, 
  currencyCode: CurrencyCode = 'USD'
): string {
  const config = CURRENCIES[currencyCode] || CURRENCIES.USD;
  const converted = amountInUSD * config.exchangeRateFromUSD;

  if (amountInUSD === 0) {
    return 'Free';
  }

  // Formatting based on currency
  if (currencyCode === 'NGN') {
    return `₦${Math.round(converted).toLocaleString()}`;
  }
  if (currencyCode === 'GHS') {
    return `GH₵${converted.toFixed(2)}`;
  }
  if (currencyCode === 'KES') {
    return `KSh ${Math.round(converted).toLocaleString()}`;
  }
  if (currencyCode === 'UGX') {
    return `USh ${Math.round(converted).toLocaleString()}`;
  }
  if (currencyCode === 'TZS') {
    return `TSh ${Math.round(converted).toLocaleString()}`;
  }
  if (currencyCode === 'RWF') {
    return `FRw ${Math.round(converted).toLocaleString()}`;
  }
  if (currencyCode === 'ZAR') {
    return `R ${converted.toFixed(2)}`;
  }
  if (currencyCode === 'EGP') {
    return `E£ ${converted.toFixed(2)}`;
  }
  if (currencyCode === 'MAD') {
    return `DH ${converted.toFixed(2)}`;
  }
  if (currencyCode === 'GBP') {
    return `£${converted.toFixed(2)}`;
  }
  if (currencyCode === 'EUR') {
    return `€${converted.toFixed(2)}`;
  }

  return `$${converted.toFixed(2)}`;
}

export function calculateTax(
  amountInUSD: number, 
  currencyCode: CurrencyCode = 'USD'
): { taxAmountInUSD: number; taxRatePercent: number } {
  const config = CURRENCIES[currencyCode] || CURRENCIES.USD;
  const taxAmountInUSD = (amountInUSD * config.taxRatePercent) / 100;
  return {
    taxAmountInUSD,
    taxRatePercent: config.taxRatePercent,
  };
}
