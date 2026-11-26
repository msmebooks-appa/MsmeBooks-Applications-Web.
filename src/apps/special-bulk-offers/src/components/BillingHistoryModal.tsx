import React, { useState } from 'react';
import {
  X,
  Receipt,
  Heart,
  Download,
  PlusCircle,
  Trash2,
  CheckCircle2,
  CreditCard,
} from 'lucide-react';
import { useMsmeBooks } from '../context/MsmeBooksContext';
import { generateExecutiveBrochurePDF } from '../utils/pdfGenerator';
import { convertFromNGN, getTierForCount, getPaidAddonCount } from '../utils/pricingEngine';

export const BillingHistoryModal: React.FC = () => {
  const {
    isBillingHistoryOpen,
    setIsBillingHistoryOpen,
    orders,
    modules,
    bulkTiers,
    wishlistModuleIds,
    toggleWishlistModule,
    selectedModuleIds,
    selectMultipleModules,
    formatPrice,
    selectedCurrency,
    billingCycle,
  } = useMsmeBooks();

  const [activeTab, setActiveTab] = useState<'orders' | 'wishlist'>('orders');

  if (!isBillingHistoryOpen) return null;

  const wishlistModules = modules.filter((m) => wishlistModuleIds.includes(m.id));

  const handleDownloadReceipt = (orderId: string) => {
    const order = orders.find((o) => o.id === orderId);
    if (!order) return;
    const orderModules = modules.filter((m) => order.selectedModules.includes(m.id));
    const bulkTier = getTierForCount(getPaidAddonCount(orderModules), bulkTiers);
    const savingsNGN = order.bulkDiscountAmount + order.couponDiscountAmount;
    const taxSuffix = order.taxExempt
      ? ` · Tax-Exempt (${order.taxExemptEntityType || 'Verified'}, Tax ID: ${order.taxExemptId || 'N/A'})`
      : '';
    const doc = generateExecutiveBrochurePDF({
      companyName: order.companyName,
      attentionName: order.customerName,
      email: order.email,
      phone: order.phone,
      notes: `Verified Order Receipt (${order.paymentGateway} • ${order.status}) · ${order.usersCount} users, ${order.branchesCount} branches, ${order.warehousesCount} warehouses${taxSuffix}`,
      currency: {
        ...selectedCurrency,
        vatPercentage: order.vatPercentage ?? selectedCurrency.vatPercentage,
      },
      billingCycle: order.billingCycle,
      selectedModules: orderModules,
      bulkTier,
      regularPrice: convertFromNGN(order.regularAmount, selectedCurrency),
      discountPercentage: bulkTier.discountPercentage,
      savings: convertFromNGN(savingsNGN, selectedCurrency),
      taxAmount: convertFromNGN(order.taxAmount, selectedCurrency),
      finalPrice: convertFromNGN(order.finalTotal, selectedCurrency),
      referenceId: order.orderNumber,
    });
    doc.save(`MsmeBooks-Receipt-${order.orderNumber}.pdf`);
  };

  return (
    <div
      className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-labelledby="billing-wishlist-title"
    >
      <div className="relative w-full max-w-3xl rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl overflow-hidden max-h-[88vh] flex flex-col">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-slate-900 text-white border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-blue-600/30 border border-blue-500/40 flex items-center justify-center">
              <Receipt className="w-5 h-5 text-lime-400" />
            </div>
            <div>
              <h3 id="billing-wishlist-title" className="text-base font-black tracking-tight">
                Billing History & Saved Wishlist
              </h3>
              <p className="text-xs text-slate-300">
                Download paid receipts or move saved wishlist modules into your active bundle
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setIsBillingHistoryOpen(false)}
            aria-label="Close billing history modal"
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Bar */}
        <div className="flex items-center gap-2 px-6 pt-3 pb-2 border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/60">
          <button
            type="button"
            onClick={() => setActiveTab('orders')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'orders'
                ? 'bg-blue-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
            }`}
          >
            <CreditCard className="w-3.5 h-3.5" />
            Orders & Receipts ({orders.length})
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('wishlist')}
            className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === 'wishlist'
                ? 'bg-rose-600 text-white shadow-sm'
                : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200/70 dark:hover:bg-slate-800'
            }`}
          >
            <Heart className="w-3.5 h-3.5" />
            Saved Wishlist ({wishlistModules.length})
          </button>
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto space-y-3 flex-1">
          {activeTab === 'orders' ? (
            orders.length === 0 ? (
              <p className="text-center py-10 text-sm text-slate-500 dark:text-slate-400">
                No billing records yet. Complete a checkout or Quick Buy to see receipts here.
              </p>
            ) : (
              orders.map((order) => (
                <div
                  key={order.id}
                  className="p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-black text-slate-900 dark:text-white">
                        {order.orderNumber}
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                          order.status === 'Paid'
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300'
                            : 'bg-amber-100 text-amber-700 dark:bg-amber-950/60 dark:text-amber-300'
                        }`}
                      >
                        {order.status}
                      </span>
                      <span className="text-[11px] text-slate-500 dark:text-slate-400">
                        {new Date(order.createdAt).toLocaleDateString()} • {order.paymentGateway}
                        {order.paymentRegion ? ` (${order.paymentRegion})` : ''}
                      </span>
                      {order.taxExempt && (
                        <span className="px-2 py-0.5 rounded-md text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                          Tax-Exempt · {order.taxExemptEntityType || 'Entity'}
                          {order.taxExemptId ? ` (${order.taxExemptId})` : ''}
                        </span>
                      )}
                    </div>
                    <p className="text-xs font-semibold text-slate-700 dark:text-slate-200">
                      {order.companyName} • {order.selectedModules.length} modules ({order.billingCycle})
                      {order.paymentChannel ? ` · ${order.paymentChannel}` : ''}
                    </p>
                  </div>

                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <div className="text-sm font-black text-slate-900 dark:text-white tabular-nums">
                        {formatPrice(order.finalTotal)}
                      </div>
                      <div className="text-[10px] text-slate-500 dark:text-slate-400">
                        {order.usersCount} users • {order.branchesCount} branches
                        {order.taxExempt
                          ? ' · 0% VAT (Tax-Exempt)'
                          : typeof order.vatPercentage === 'number'
                          ? ` · ${order.vatPercentage}% Excl. VAT`
                          : ''}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleDownloadReceipt(order.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-900 dark:bg-blue-600 hover:bg-slate-800 dark:hover:bg-blue-700 text-white text-xs font-bold transition-colors"
                    >
                      <Download className="w-3.5 h-3.5" />
                      Receipt
                    </button>
                  </div>
                </div>
              ))
            )
          ) : wishlistModules.length === 0 ? (
            <div className="text-center py-10 space-y-2">
              <Heart className="w-10 h-10 mx-auto text-slate-300 dark:text-slate-600" />
              <p className="text-sm font-bold text-slate-700 dark:text-slate-200">
                Your wishlist is empty
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Click the heart icon on any module card in the marketplace to bookmark it for later.
              </p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-600 dark:text-slate-300">
                  {wishlistModules.length} saved module{wishlistModules.length === 1 ? '' : 's'}
                </span>
                <button
                  type="button"
                  onClick={() => selectMultipleModules(wishlistModules.map((m) => m.id))}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  Add All to Bundle
                </button>
              </div>
              {wishlistModules.map((mod) => {
                const isSelected = selectedModuleIds.includes(mod.id);
                const price =
                  billingCycle === 'annual' ? mod.regularPriceAnnual : mod.regularPriceMonthly;
                return (
                  <div
                    key={mod.id}
                    className="p-3.5 rounded-2xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-800/60 flex items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-black text-slate-900 dark:text-white">
                          {mod.name}
                        </span>
                        <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-slate-200 dark:bg-slate-700 text-slate-700 dark:text-slate-200">
                          {mod.category}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 line-clamp-1">
                        {mod.shortDescription}
                      </p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <span className="text-xs font-black text-slate-900 dark:text-white tabular-nums">
                        {mod.isCore ? 'Core Free' : formatPrice(price)}
                      </span>
                      <button
                        type="button"
                        disabled={isSelected}
                        onClick={() => selectMultipleModules([mod.id])}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-xs font-bold ${
                          isSelected
                            ? 'bg-emerald-100 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300 cursor-default'
                            : 'bg-blue-600 hover:bg-blue-700 text-white'
                        }`}
                      >
                        {isSelected ? (
                          <>
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            In Bundle
                          </>
                        ) : (
                          'Add'
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleWishlistModule(mod.id)}
                        aria-label={`Remove ${mod.name} from wishlist`}
                        className="p-1.5 rounded-lg text-slate-400 hover:text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
