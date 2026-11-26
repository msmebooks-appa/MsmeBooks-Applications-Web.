import { BundleSummaryInfo, CartItem } from '../types/marketplace';

export const calculateBundlePricing = (selectedItems: CartItem[]): BundleSummaryInfo => {
  const paidItems = selectedItems.filter((i) => !i.template.isFree && i.priceInUSD > 0);
  const count = paidItems.length;
  const originalTotalUSD = selectedItems.reduce(
    (sum, i) => sum + i.priceInUSD * (i.quantity ?? 1),
    0
  );

  let discountPercent = 0;
  let tierLabel = 'Standard Cart';

  if (count >= 3) {
    discountPercent = 20;
    tierLabel = 'Pro Business Bundle (3+ Items • 20% Off)';
  } else if (count === 2) {
    discountPercent = 10;
    tierLabel = 'Starter Duo Bundle (2 Items • 10% Off)';
  }

  const discountAmountUSD = Number(((originalTotalUSD * discountPercent) / 100).toFixed(2));

  return {
    isBundle: discountPercent > 0,
    itemCount: selectedItems.length,
    discountPercent,
    tierLabel,
    originalTotalUSD,
    discountAmountUSD,
  };
};
