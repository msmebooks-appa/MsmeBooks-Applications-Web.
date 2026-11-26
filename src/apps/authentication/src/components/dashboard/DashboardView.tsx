import React, { useState, useEffect, useCallback } from 'react';
import {
  Sparkles,
  DollarSign,
  TrendingUp,
  Package,
  ShoppingCart,
  Users,
  FileText,
  CreditCard,
  ArrowUpRight,
  AlertCircle,
  BarChart3,
  Lock,
  ArrowLeft,
  Sliders,
  ShieldAlert,
  Store,
  ChevronRight,
} from 'lucide-react';
import { WorkflowTopBar } from '../layout/WorkflowTopBar';
import { MsmeBooksAIModal } from './MsmeBooksAIModal';
import { PayrollModal } from './PayrollModal';
import { KeyboardShortcutsModal } from './KeyboardShortcutsModal';
import { QuickInvoiceModal } from './QuickInvoiceModal';
import { QuickExpenseModal } from './QuickExpenseModal';
import { ShortcutToast } from './ShortcutToast';
import { SwipeableListItem } from './SwipeableListItem';
import { SmartBranchSuggestion } from './SmartBranchSuggestion';
import { FiscalYearCalendarWidget } from './FiscalYearCalendarWidget';
import { PendingTasksWidget } from './PendingTasksWidget';
import { InventoryAlertsCard } from './InventoryAlertsCard';
import { Company, Branch, UserRole } from '../../types';
import { USER_ROLES_CATALOG } from '../../data/mockData';
import { useToast } from '../../context/ToastContext';
import { recordBranchAction } from '../../utils/branchActivityTracker';
import {
  CrossBranchStockItem,
  buildCrossBranchStockCatalog,
} from '../../utils/branchInventoryMonitor';

interface DashboardViewProps {
  company: Company;
  branch: Branch;
  role: UserRole;
  userName: string;
  onSwitchCompany: () => void;
  onSwitchBranch: () => void;
  onQuickSelectBranch?: (branch: Branch) => void;
  onUpdateFiscalYearStart?: (companyId: string, nextStart: string) => void;
  onSwitchRole: (newRole: UserRole) => void;
  onOpenSecuritySettings: () => void;
  onTriggerSecurityState: (type: any) => void;
  onRequestLogout: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  company,
  branch,
  role,
  userName,
  onSwitchCompany,
  onSwitchBranch,
  onQuickSelectBranch,
  onUpdateFiscalYearStart,
  onSwitchRole,
  onOpenSecuritySettings,
  onTriggerSecurityState,
  onRequestLogout,
}) => {
  const toast = useToast();
  const [activeModule, setActiveModule] = useState<'accounting' | 'pos' | 'inventory' | 'business'>('accounting');
  const [activeSubTab, setActiveSubTab] = useState('Overview');
  const [mobilePanelViewOpen, setMobilePanelViewOpen] = useState(false);
  const [isAIModalOpen, setIsAIModalOpen] = useState(false);
  const [permissionAlert, setPermissionAlert] = useState<string | null>(null);
  const [activityTick, setActivityTick] = useState(0);

  const trackBranchInteraction = useCallback(
    (label: string) => {
      recordBranchAction(company.id, branch.id, label);
      setActivityTick((t) => t + 1);
    },
    [company.id, branch.id]
  );

  // Mobile-First Swipe-to-Delete Inventory & Customer Lists
  const [inventoryItems, setInventoryItems] = useState([
    { id: 'inv_1', sku: 'SKU-1042', name: 'Dangote Sugar 50kg (Sacks)', qty: '6 units left', price: '₦68,500', low: true },
    { id: 'inv_2', sku: 'SKU-2088', name: 'Golden Penny Veg Oil 5L', qty: '11 cartons left', price: '₦42,000', low: true },
    { id: 'inv_3', sku: 'SKU-3190', name: 'Peak Milk Powder 400g Tin', qty: '148 units in stock', price: '₦3,750', low: false },
    { id: 'inv_4', sku: 'SKU-4412', name: 'Indomie Instant Noodles Carton', qty: '94 cartons in stock', price: '₦7,000', low: false },
  ]);

  const [customerItems, setCustomerItems] = useState([
    { id: 'cust_1', name: 'Eko Logistics Ltd', phone: '+234 802 441 9021', balance: '₦3,200,000', tier: 'Wholesale' },
    { id: 'cust_2', name: 'Zenith Caterers & Events', phone: '+234 809 331 0045', balance: '₦1,850,000', tier: 'Corporate' },
    { id: 'cust_3', name: 'Lekki Palms Store Ltd', phone: '+234 818 772 1930', balance: '₦1,370,000', tier: 'Retail Partner' },
    { id: 'cust_4', name: 'Amina Bello Ventures', phone: '+234 803 910 5542', balance: '₦420,000', tier: 'Credit Account' },
  ]);

  const handleDeleteInventory = (itemId: string) => {
    const removed = inventoryItems.find((i) => i.id === itemId);
    if (!removed) return;
    setInventoryItems((prev) => prev.filter((i) => i.id !== itemId));
    toast.info('Inventory Item Removed', `${removed.name} deleted from branch catalog.`, {
      action: {
        label: 'Undo',
        onClick: () => setInventoryItems((prev) => [removed, ...prev]),
      },
    });
  };

  const handleDeleteCustomer = (custId: string) => {
    const removed = customerItems.find((c) => c.id === custId);
    if (!removed) return;
    setCustomerItems((prev) => prev.filter((c) => c.id !== custId));
    toast.info('Customer Record Removed', `${removed.name} archived from customer directory.`, {
      action: {
        label: 'Undo',
        onClick: () => setCustomerItems((prev) => [removed, ...prev]),
      },
    });
  };

  const [crossBranchStock, setCrossBranchStock] = useState<CrossBranchStockItem[]>(() =>
    buildCrossBranchStockCatalog(company)
  );

  useEffect(() => {
    setCrossBranchStock(buildCrossBranchStockCatalog(company));
  }, [company]);

  const handleRestockInventory = useCallback((inventoryId: string) => {
    setInventoryItems((prev) =>
      prev.map((item) => {
        if (item.id !== inventoryId) return item;
        const numericMatch = /\d+/.exec(item.qty);
        const currentQty = numericMatch ? Number(numericMatch[0]) : 5;
        const unitLabel = item.qty.includes('carton') ? 'cartons' : 'units';
        return {
          ...item,
          qty: `${currentQty + 50} ${unitLabel} in stock`,
          low: false,
        };
      })
    );
    setCrossBranchStock((prev) =>
      prev.map((stock) =>
        stock.linkedDashboardInventoryId === inventoryId
          ? { ...stock, currentStock: stock.currentStock + 50 }
          : stock
      )
    );
  }, []);

  const handleCrossBranchReorder = useCallback(
    (stockItemId: string, addQty: number) => {
      let matchedDashboardId: string | undefined;
      let matchedLabel = '';
      setCrossBranchStock((prev) =>
        prev.map((stock) => {
          if (stock.id !== stockItemId) return stock;
          matchedDashboardId = stock.linkedDashboardInventoryId;
          matchedLabel = `Reorder ${stock.sku} (${stock.branchCode})`;
          return { ...stock, currentStock: stock.currentStock + addQty };
        })
      );
      if (matchedDashboardId) {
        setInventoryItems((prev) =>
          prev.map((item) => {
            if (item.id !== matchedDashboardId) return item;
            const numericMatch = /\d+/.exec(item.qty);
            const currentQty = numericMatch ? Number(numericMatch[0]) : 5;
            const unitLabel = item.qty.includes('carton') ? 'cartons' : 'units';
            return {
              ...item,
              qty: `${currentQty + addQty} ${unitLabel} in stock`,
              low: false,
            };
          })
        );
      }
      if (matchedLabel) trackBranchInteraction(matchedLabel);
    },
    [trackBranchInteraction]
  );

  const handleReorderAllCritical = useCallback(() => {
    const restockedIds: string[] = [];
    setCrossBranchStock((prev) =>
      prev.map((stock) => {
        const isCritical =
          stock.currentStock < stock.minThreshold &&
          stock.currentStock <= Math.floor(stock.minThreshold * 0.5);
        if (!isCritical) return stock;
        if (stock.linkedDashboardInventoryId) {
          restockedIds.push(stock.linkedDashboardInventoryId);
        }
        return {
          ...stock,
          currentStock: stock.currentStock + stock.suggestedReorderQty,
        };
      })
    );
    if (restockedIds.length > 0) {
      setInventoryItems((prev) =>
        prev.map((item) => {
          if (!restockedIds.includes(item.id)) return item;
          const numericMatch = /\d+/.exec(item.qty);
          const currentQty = numericMatch ? Number(numericMatch[0]) : 5;
          const unitLabel = item.qty.includes('carton') ? 'cartons' : 'units';
          return {
            ...item,
            qty: `${currentQty + 50} ${unitLabel} in stock`,
            low: false,
          };
        })
      );
    }
    trackBranchInteraction('Bulk Reorder Critical Stock');
  }, [trackBranchInteraction]);

  const handleUpdateStockThreshold = useCallback(
    (stockItemId: string, nextMin: number) => {
      setCrossBranchStock((prev) =>
        prev.map((stock) =>
          stock.id === stockItemId ? { ...stock, minThreshold: nextMin } : stock
        )
      );
      trackBranchInteraction('Adjusted Stock Threshold');
    },
    [trackBranchInteraction]
  );

  const handleOpenLinkedModal = useCallback((modal: 'payroll' | 'expense' | 'invoice') => {
    if (modal === 'payroll') setIsPayrollModalOpen(true);
    else if (modal === 'expense') setIsExpenseModalOpen(true);
    else if (modal === 'invoice') setIsInvoiceModalOpen(true);
  }, []);

  // Power User Keyboard Shortcuts & Dialog States
  const [isPayrollModalOpen, setIsPayrollModalOpen] = useState(false);
  const [isShortcutsModalOpen, setIsShortcutsModalOpen] = useState(false);
  const [isInvoiceModalOpen, setIsInvoiceModalOpen] = useState(false);
  const [isExpenseModalOpen, setIsExpenseModalOpen] = useState(false);
  const [shortcutToast, setShortcutToast] = useState<{
    shortcutText: string;
    actionText: string;
    visible: boolean;
  }>({
    shortcutText: '',
    actionText: '',
    visible: false,
  });

  const triggerShortcutToast = useCallback((shortcutText: string, actionText: string) => {
    setShortcutToast({
      shortcutText,
      actionText,
      visible: true,
    });
    const timer = setTimeout(() => {
      setShortcutToast((prev) => ({ ...prev, visible: false }));
    }, 2400);
    return () => clearTimeout(timer);
  }, []);

  const currentRoleInfo =
    USER_ROLES_CATALOG.find((r) => r.role === role) || USER_ROLES_CATALOG[0];

  // Role permissions checking
  const canAccessFinancials = [
    'super_admin',
    'business_owner',
    'administrator',
    'finance_manager',
    'accountant',
    'auditor',
    'external_accountant',
  ].includes(role);

  const canAccessTax = [
    'super_admin',
    'business_owner',
    'finance_manager',
    'accountant',
    'external_accountant',
  ].includes(role);

  const canAccessPOS = [
    'super_admin',
    'business_owner',
    'administrator',
    'store_manager',
    'branch_manager',
    'sales_manager',
    'pos_operator',
  ].includes(role);

  const canAccessInventory = [
    'super_admin',
    'business_owner',
    'administrator',
    'store_manager',
    'branch_manager',
    'inventory_manager',
    'sales_manager',
  ].includes(role);

  // Execute shortcut from Cheat Sheet or Programmatic Trigger
  const handleExecuteShortcut = (shortcutKey: string) => {
    switch (shortcutKey) {
      case 'Ctrl+P':
        setIsPayrollModalOpen(true);
        triggerShortcutToast('Ctrl+P', 'Payroll & Compensation');
        break;
      case 'Ctrl+I':
        setIsInvoiceModalOpen(true);
        triggerShortcutToast('Ctrl+I', 'Create Sales Invoice');
        break;
      case 'Ctrl+E':
        setIsExpenseModalOpen(true);
        triggerShortcutToast('Ctrl+E', 'Log Business Expense');
        break;
      case 'Ctrl+S':
        setActiveModule('pos');
        setActiveSubTab('Point of Sale');
        triggerShortcutToast('Ctrl+S', 'POS & Sales Checkout');
        break;
      case 'Ctrl+K':
      case '/':
        setIsAIModalOpen(true);
        triggerShortcutToast('Ctrl+K', 'Ask MsmeBooks AI');
        break;
      case 'Ctrl+B':
        onSwitchBranch();
        triggerShortcutToast('Ctrl+B', 'Switch Active Branch');
        break;
      case 'Ctrl+1':
        setActiveModule('accounting');
        setActiveSubTab('Overview');
        triggerShortcutToast('Ctrl+1', 'Accounting & Financials');
        break;
      case 'Ctrl+2':
        setActiveModule('pos');
        setActiveSubTab('Point of Sale');
        triggerShortcutToast('Ctrl+2', 'POS & Sales');
        break;
      case 'Ctrl+3':
        setActiveModule('inventory');
        setActiveSubTab('Products & Stock');
        triggerShortcutToast('Ctrl+3', 'Inventory & Stock');
        break;
      case 'Ctrl+4':
        setActiveModule('business');
        setActiveSubTab('Branches & Entities');
        triggerShortcutToast('Ctrl+4', 'Business Governance');
        break;
      case 'Ctrl+Shift+S':
        onOpenSecuritySettings();
        triggerShortcutToast('Ctrl+Shift+S', 'Security & Session Controls');
        break;
      default:
        break;
    }
  };

  // GLOBAL KEYBOARD SHORTCUTS LISTENER FOR POWER USERS
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const isInput =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          (target as any).isContentEditable);

      const isModifier = e.ctrlKey || e.metaKey;

      // 1. ESCAPE closes any active modal or menu
      if (e.key === 'Escape') {
        if (isShortcutsModalOpen) {
          setIsShortcutsModalOpen(false);
          return;
        }
        if (isPayrollModalOpen) {
          setIsPayrollModalOpen(false);
          return;
        }
        if (isInvoiceModalOpen) {
          setIsInvoiceModalOpen(false);
          return;
        }
        if (isExpenseModalOpen) {
          setIsExpenseModalOpen(false);
          return;
        }
        if (isAIModalOpen) {
          setIsAIModalOpen(false);
          return;
        }
      }

      // 2. '?' or 'Ctrl+/' opens Keyboard Shortcuts Cheat Sheet (when not typing in form)
      if ((!isInput && e.key === '?') || (isModifier && (e.key === '/' || e.key === '?'))) {
        e.preventDefault();
        setIsShortcutsModalOpen((prev) => !prev);
        triggerShortcutToast('?', 'Keyboard Shortcuts Cheat Sheet');
        return;
      }

      // If user is typing in an input field, do not hijack typing keys unless combined with Ctrl/Cmd
      if (isInput && !isModifier) {
        return;
      }

      // 3. CTRL+P / CMD+P: Payroll & Staff Compensation (Overriding default browser print)
      if (isModifier && e.key.toLowerCase() === 'p') {
        e.preventDefault();
        setIsPayrollModalOpen((prev) => !prev);
        triggerShortcutToast('Ctrl+P', 'Payroll & Compensation');
        return;
      }

      // 4. CTRL+K / CMD+K or non-input '/': Ask MsmeBooks AI & Command Palette
      if ((isModifier && e.key.toLowerCase() === 'k') || (!isInput && e.key === '/')) {
        e.preventDefault();
        setIsAIModalOpen(true);
        triggerShortcutToast(isModifier ? 'Ctrl+K' : '/', 'Ask MsmeBooks AI');
        return;
      }

      // 5. CTRL+I / CMD+I: New Invoice
      if (isModifier && e.key.toLowerCase() === 'i') {
        e.preventDefault();
        setIsInvoiceModalOpen(true);
        triggerShortcutToast('Ctrl+I', 'Create Sales Invoice');
        return;
      }

      // 6. CTRL+E / CMD+E: Quick Expense Logging
      if (isModifier && e.key.toLowerCase() === 'e') {
        e.preventDefault();
        setIsExpenseModalOpen(true);
        triggerShortcutToast('Ctrl+E', 'Log Business Expense');
        return;
      }

      // 7. CTRL+S / CMD+S: POS Terminal Checkout
      if (isModifier && !e.shiftKey && e.key.toLowerCase() === 's') {
        e.preventDefault();
        setActiveModule('pos');
        setActiveSubTab('Point of Sale');
        triggerShortcutToast('Ctrl+S', 'POS & Sales Checkout');
        return;
      }

      // 8. CTRL+SHIFT+S: Security Settings
      if (isModifier && e.shiftKey && e.key.toLowerCase() === 's') {
        e.preventDefault();
        onOpenSecuritySettings();
        triggerShortcutToast('Ctrl+Shift+S', 'Security & Session Controls');
        return;
      }

      // 9. CTRL+B / CMD+B: Switch Business Branch
      if (isModifier && e.key.toLowerCase() === 'b') {
        e.preventDefault();
        onSwitchBranch();
        triggerShortcutToast('Ctrl+B', 'Switch Active Branch');
        return;
      }

      // 10. CTRL+1 to CTRL+4: Module switcher
      if (isModifier && e.key === '1') {
        e.preventDefault();
        setActiveModule('accounting');
        setActiveSubTab('Overview');
        triggerShortcutToast('Ctrl+1', 'Accounting & Financials');
        return;
      }
      if (isModifier && e.key === '2') {
        e.preventDefault();
        setActiveModule('pos');
        setActiveSubTab('Point of Sale');
        triggerShortcutToast('Ctrl+2', 'POS & Sales');
        return;
      }
      if (isModifier && e.key === '3') {
        e.preventDefault();
        setActiveModule('inventory');
        setActiveSubTab('Products & Stock');
        triggerShortcutToast('Ctrl+3', 'Inventory & Stock');
        return;
      }
      if (isModifier && e.key === '4') {
        e.preventDefault();
        setActiveModule('business');
        setActiveSubTab('Branches & Entities');
        triggerShortcutToast('Ctrl+4', 'Business Governance');
        return;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [
    isShortcutsModalOpen,
    isPayrollModalOpen,
    isInvoiceModalOpen,
    isExpenseModalOpen,
    isAIModalOpen,
    onSwitchBranch,
    onOpenSecuritySettings,
    triggerShortcutToast,
  ]);

  const handleSubTabClick = (tabName: string) => {
    // Check if clicking Payroll tab
    if (tabName.includes('Payroll')) {
      setIsPayrollModalOpen(true);
      triggerShortcutToast('Ctrl+P', 'Payroll & Compensation');
      return;
    }
    // Check permission boundaries
    if (tabName.includes('Tax') && !canAccessTax) {
      const msg = `Access Restricted: Role "${currentRoleInfo.label}" is not authorized to inspect Tax Management filings.`;
      setPermissionAlert(msg);
      toast.error('Restricted Financial Module', msg);
      return;
    }
    if ((tabName.includes('Financial') || tabName.includes('Banking')) && !canAccessFinancials) {
      const msg = `Access Restricted: Role "${currentRoleInfo.label}" does not have privileges for Banking & General Ledger.`;
      setPermissionAlert(msg);
      toast.error('Restricted Financial Module', msg);
      return;
    }
    setPermissionAlert(null);
    setActiveSubTab(tabName);
    trackBranchInteraction(tabName);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#071727] flex flex-col text-[#0F172A] dark:text-slate-100 transition-colors">
      {/* TOP HEADER: WorkflowTopBar with Quick Branch Switcher Dropdown */}
      <WorkflowTopBar
        company={company}
        branch={branch}
        role={role}
        currentRoleInfo={currentRoleInfo}
        onSwitchCompany={onSwitchCompany}
        onSwitchBranch={onSwitchBranch}
        onQuickSelectBranch={onQuickSelectBranch || onSwitchBranch}
        onSwitchRole={onSwitchRole}
        onOpenAIModal={() => setIsAIModalOpen(true)}
        onOpenShortcutsModal={() => setIsShortcutsModalOpen(true)}
        onOpenSecuritySettings={onOpenSecuritySettings}
        onRequestLogout={onRequestLogout}
      />

      {/* CORE MODULE NAVIGATION TABS: Accounting, POS, Inventory, Business Management */}
      <div className="bg-white dark:bg-[#0A1F36] border-b border-slate-200 dark:border-slate-800 shadow-2xs transition-colors">
        <div className="max-w-7xl mx-auto px-2.5 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between overflow-x-auto py-1 sm:py-1.5 gap-1.5 sm:gap-2">
            <div className="flex items-center gap-1 sm:gap-2">
              <button
                type="button"
                onClick={() => {
                  setActiveModule('accounting');
                  setActiveSubTab('Overview');
                  setPermissionAlert(null);
                }}
                className={`
                  min-h-[40px] px-2.5 sm:px-3.5 py-2 text-xs sm:text-sm font-bold rounded-xl flex items-center gap-1.5 sm:gap-2 transition-all cursor-pointer whitespace-nowrap
                  ${
                    activeModule === 'accounting'
                      ? 'bg-[#0F4C81] text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-[#072644] dark:hover:text-white'
                  }
                `}
                title="Accounting & Finance (Ctrl+1)"
              >
                <DollarSign className="w-4 h-4 text-[#84CC16]" />
                <span>Accounting & Finance</span>
                <kbd className="hidden md:inline-block px-1.5 py-0.2 rounded bg-black/10 dark:bg-white/10 text-[9px] font-mono opacity-80">
                  Ctrl+1
                </kbd>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveModule('pos');
                  setActiveSubTab('Point of Sale');
                  setPermissionAlert(null);
                }}
                className={`
                  min-h-[40px] px-2.5 sm:px-3.5 py-2 text-xs sm:text-sm font-bold rounded-xl flex items-center gap-1.5 sm:gap-2 transition-all cursor-pointer whitespace-nowrap
                  ${
                    activeModule === 'pos'
                      ? 'bg-[#0F4C81] text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-[#072644] dark:hover:text-white'
                  }
                `}
                title="POS & Sales (Ctrl+2 / Ctrl+S)"
              >
                <ShoppingCart className="w-4 h-4 text-[#84CC16]" />
                <span>POS & Sales</span>
                <kbd className="hidden md:inline-block px-1.5 py-0.2 rounded bg-black/10 dark:bg-white/10 text-[9px] font-mono opacity-80">
                  Ctrl+2
                </kbd>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveModule('inventory');
                  setActiveSubTab('Products & Stock');
                  setPermissionAlert(null);
                }}
                className={`
                  min-h-[40px] px-2.5 sm:px-3.5 py-2 text-xs sm:text-sm font-bold rounded-xl flex items-center gap-1.5 sm:gap-2 transition-all cursor-pointer whitespace-nowrap
                  ${
                    activeModule === 'inventory'
                      ? 'bg-[#0F4C81] text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-[#072644] dark:hover:text-white'
                  }
                `}
                title="Inventory & Stock (Ctrl+3)"
              >
                <Package className="w-4 h-4 text-[#84CC16]" />
                <span>Inventory & Stock</span>
                <kbd className="hidden md:inline-block px-1.5 py-0.2 rounded bg-black/10 dark:bg-white/10 text-[9px] font-mono opacity-80">
                  Ctrl+3
                </kbd>
              </button>

              <button
                type="button"
                onClick={() => {
                  setActiveModule('business');
                  setActiveSubTab('Branches & Entities');
                  setPermissionAlert(null);
                }}
                className={`
                  min-h-[40px] px-2.5 sm:px-3.5 py-2 text-xs sm:text-sm font-bold rounded-xl flex items-center gap-1.5 sm:gap-2 transition-all cursor-pointer whitespace-nowrap
                  ${
                    activeModule === 'business'
                      ? 'bg-[#0F4C81] text-white shadow-xs'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 hover:text-[#072644] dark:hover:text-white'
                  }
                `}
                title="Business Governance (Ctrl+4)"
              >
                <Users className="w-4 h-4 text-[#84CC16]" />
                <span>Business Governance</span>
                <kbd className="hidden md:inline-block px-1.5 py-0.2 rounded bg-black/10 dark:bg-white/10 text-[9px] font-mono opacity-80">
                  Ctrl+4
                </kbd>
              </button>
            </div>

            {/* Security Simulation Quick Triggers */}
            <div className="hidden lg:flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <span className="text-[11px] font-bold text-slate-400">Simulate:</span>
              <button
                type="button"
                onClick={() => onTriggerSecurityState('new-device')}
                className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-[11px] font-semibold cursor-pointer"
              >
                New Device
              </button>
              <button
                type="button"
                onClick={() => onTriggerSecurityState('session-expired')}
                className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-[11px] font-semibold cursor-pointer"
              >
                Session Expired
              </button>
              <button
                type="button"
                onClick={() => onTriggerSecurityState('unauthorized')}
                className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-[11px] font-semibold cursor-pointer"
              >
                Unauthorized
              </button>
              <button
                type="button"
                onClick={() => onTriggerSecurityState('account-locked')}
                className="px-2 py-1 rounded bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 text-[11px] font-semibold cursor-pointer"
              >
                Locked
              </button>
            </div>
          </div>

          {/* Sub-Tabs for Active Module */}
          <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto py-1 sm:py-2 border-t border-slate-100 dark:border-slate-800 text-xs">
            {activeModule === 'accounting' && (
              <>
                {[
                  { name: 'Overview', shortcut: null },
                  { name: 'Invoices', shortcut: 'Ctrl+I' },
                  { name: 'Expenses', shortcut: 'Ctrl+E' },
                  { name: 'Payroll & Salaries', shortcut: 'Ctrl+P' },
                  { name: 'Income', shortcut: null },
                  { name: 'Payments', shortcut: null },
                  { name: 'Banking & Reconciliation', shortcut: null },
                  { name: 'Financial Reports', shortcut: null },
                  { name: 'Tax Management (VAT/WHT)', shortcut: null },
                ].map(({ name, shortcut }) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => handleSubTabClick(name)}
                    className={`
                      min-h-[36px] px-2.5 sm:px-3 py-1 rounded-lg font-semibold transition-colors cursor-pointer whitespace-nowrap flex items-center gap-1.5
                      ${
                        activeSubTab === name
                          ? 'bg-[#84CC16]/20 text-[#072644] dark:text-[#9AE61C] ring-1 ring-[#84CC16]'
                          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }
                    `}
                  >
                    <span>{name}</span>
                    {shortcut && (
                      <kbd className="hidden sm:inline-block px-1 py-0.2 rounded bg-slate-200/80 dark:bg-slate-700 text-[9px] font-mono text-[#0F4C81] dark:text-[#9AE61C] border border-slate-300 dark:border-slate-600">
                        {shortcut}
                      </kbd>
                    )}
                  </button>
                ))}
              </>
            )}

            {activeModule === 'pos' && (
              <>
                {[
                  'Point of Sale',
                  'Sales History',
                  'Returns & Refunds',
                  'Receipts',
                  'Cashier Management',
                  'Registers & Drawer',
                  'Discounts & Promotions',
                ].map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => handleSubTabClick(tab)}
                    className={`
                      min-h-[36px] px-2.5 sm:px-3 py-1 rounded-lg font-semibold transition-colors cursor-pointer whitespace-nowrap
                      ${
                        activeSubTab === tab
                          ? 'bg-[#84CC16]/20 text-[#072644] dark:text-[#9AE61C] ring-1 ring-[#84CC16]'
                          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }
                    `}
                  >
                    {tab}
                  </button>
                ))}
              </>
            )}

            {activeModule === 'inventory' && (
              <>
                {[
                  'Products & Stock',
                  'Categories',
                  'Purchases & Orders',
                  'Stock Transfers',
                  'Warehouses & Depots',
                  'Suppliers',
                  'Stock Adjustments',
                ].map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => handleSubTabClick(tab)}
                    className={`
                      min-h-[36px] px-2.5 sm:px-3 py-1 rounded-lg font-semibold transition-colors cursor-pointer whitespace-nowrap
                      ${
                        activeSubTab === tab
                          ? 'bg-[#84CC16]/20 text-[#072644] dark:text-[#9AE61C] ring-1 ring-[#84CC16]'
                          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }
                    `}
                  >
                    {tab}
                  </button>
                ))}
              </>
            )}

            {activeModule === 'business' && (
              <>
                {[
                  'Branches & Entities',
                  'Employees & RBAC Roles',
                  'Customers',
                  'Vendors',
                  'Consolidated Reports',
                  'Settings & API',
                ].map((tab) => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => handleSubTabClick(tab)}
                    className={`
                      min-h-[36px] px-2.5 sm:px-3 py-1 rounded-lg font-semibold transition-colors cursor-pointer whitespace-nowrap
                      ${
                        activeSubTab === tab
                          ? 'bg-[#84CC16]/20 text-[#072644] dark:text-[#9AE61C] ring-1 ring-[#84CC16]'
                          : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }
                    `}
                  >
                    {tab}
                  </button>
                ))}
              </>
            )}
          </div>
        </div>
      </div>

      {/* MAIN DASHBOARD CONTENT */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-2.5 sm:px-6 lg:px-8 py-2.5 sm:py-6 pb-20 lg:pb-8 space-y-3 sm:space-y-6">
        {/* Permission Boundary Alert Banner if restricted */}
        {permissionAlert && (
          <div className="p-3 sm:p-4 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 flex items-center justify-between text-xs sm:text-sm animate-fade-in">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-amber-600 flex-shrink-0" />
              <span className="font-semibold">{permissionAlert}</span>
            </div>
            <button
              type="button"
              onClick={() => setPermissionAlert(null)}
              className="text-amber-800 hover:underline font-bold text-xs shrink-0 ml-2"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Responsive Flex-Row-to-Col Workspace & Side-Panel Container */}
        <div className="flex flex-col lg:flex-row items-start gap-3 sm:gap-6">
          {/* PRIMARY WORKSPACE COLUMN (Hidden on <lg when full-width mobile side-panel screen is open) */}
          <div
            className={`flex-1 min-w-0 w-full space-y-3 sm:space-y-6 ${
              mobilePanelViewOpen ? 'hidden lg:block' : 'block'
            }`}
          >
            {/* Active Sub-Tab Focus Strip with Quick Back to Overview */}
            {activeSubTab !== 'Overview' && (
              <div className="bg-white dark:bg-[#0A1F36] rounded-xl px-3 py-2 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="px-2 py-0.5 rounded bg-[#0F4C81]/10 text-[#0F4C81] dark:bg-[#9AE61C]/15 dark:text-[#9AE61C] font-bold uppercase text-[10px] shrink-0">
                    {activeModule}
                  </span>
                  <span className="font-bold text-[#072644] dark:text-white truncate">
                    {activeSubTab}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setActiveModule('accounting');
                    setActiveSubTab('Overview');
                  }}
                  className="text-xs font-bold text-[#0F4C81] dark:text-[#9AE61C] hover:underline flex items-center gap-1 shrink-0 cursor-pointer"
                >
                  <ArrowLeft className="w-3.5 h-3.5" />
                  <span>Overview</span>
                </button>
              </div>
            )}

            {/* Workspace Summary Banner */}
            <div className="bg-white dark:bg-[#0A1F36] rounded-2xl p-3 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col md:flex-row md:items-center justify-between gap-2.5 sm:gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-base sm:text-xl font-extrabold text-[#072644] dark:text-white">
                    {company.name}
                  </h1>
                  <span className="text-[11px] sm:text-xs font-bold px-2.5 py-0.5 rounded-full bg-[#0F4C81] text-white">
                    {branch.name}
                  </span>
                  <span className="text-[11px] sm:text-xs font-extrabold px-2.5 py-0.5 rounded-full bg-[#84CC16]/20 text-[#65A30D] dark:text-[#84CC16]">
                    {company.industry}
                  </span>
                </div>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1 leading-relaxed">
                  Active Session: <strong className="text-[#072644] dark:text-white">{userName}</strong> • Role:{' '}
                  <strong className="text-[#0F4C81] dark:text-[#9AE61C] capitalize">{role.replace('_', ' ')}</strong> • Currency:{' '}
                  <strong className="text-[#072644] dark:text-white">{company.currency} ({company.currencySymbol})</strong>
                </p>
              </div>

              <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2 w-full md:w-auto">
                <button
                  type="button"
                  onClick={() => {
                    trackBranchInteraction('New Invoice');
                    setIsInvoiceModalOpen(true);
                  }}
                  className="min-h-[44px] sm:min-h-[38px] px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-[#072644] dark:text-slate-200 text-xs font-semibold flex items-center justify-center sm:justify-start gap-1.5 transition-colors cursor-pointer border border-slate-200/80 dark:border-slate-700"
                  title="Quick Invoice (Ctrl+I)"
                >
                  <FileText className="w-3.5 h-3.5 text-[#0F4C81] dark:text-[#9AE61C] shrink-0" />
                  <span>New Invoice</span>
                  <kbd className="hidden sm:inline-block px-1 py-0.2 rounded bg-white dark:bg-slate-900 text-[9px] font-mono border border-slate-300 dark:border-slate-600">
                    Ctrl+I
                  </kbd>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    trackBranchInteraction('Log Expense');
                    setIsExpenseModalOpen(true);
                  }}
                  className="min-h-[44px] sm:min-h-[38px] px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-[#072644] dark:text-slate-200 text-xs font-semibold flex items-center justify-center sm:justify-start gap-1.5 transition-colors cursor-pointer border border-slate-200/80 dark:border-slate-700"
                  title="Quick Expense (Ctrl+E)"
                >
                  <CreditCard className="w-3.5 h-3.5 text-[#0F4C81] dark:text-[#9AE61C] shrink-0" />
                  <span>Log Expense</span>
                  <kbd className="hidden sm:inline-block px-1 py-0.2 rounded bg-white dark:bg-slate-900 text-[9px] font-mono border border-slate-300 dark:border-slate-600">
                    Ctrl+E
                  </kbd>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    trackBranchInteraction('Payroll');
                    setIsPayrollModalOpen(true);
                  }}
                  className="min-h-[44px] sm:min-h-[38px] px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-[#072644] dark:text-slate-200 text-xs font-semibold flex items-center justify-center sm:justify-start gap-1.5 transition-colors cursor-pointer border border-slate-200/80 dark:border-slate-700"
                  title="Payroll & Staff Compensation (Ctrl+P)"
                >
                  <Users className="w-3.5 h-3.5 text-[#0F4C81] dark:text-[#9AE61C] shrink-0" />
                  <span>Payroll</span>
                  <kbd className="hidden sm:inline-block px-1 py-0.2 rounded bg-white dark:bg-slate-900 text-[9px] font-mono border border-slate-300 dark:border-slate-600">
                    Ctrl+P
                  </kbd>
                </button>

                <button
                  type="button"
                  onClick={() => setIsAIModalOpen(true)}
                  className="min-h-[44px] sm:min-h-[38px] px-3.5 py-2 rounded-xl bg-[#0F4C81] hover:bg-[#0A365C] text-white text-xs font-bold flex items-center justify-center sm:justify-start gap-1.5 transition-all shadow-xs cursor-pointer"
                  title="Ask MsmeBooks AI (Ctrl+K or /)"
                >
                  <Sparkles className="w-4 h-4 text-[#84CC16] shrink-0" />
                  <span>Ask AI</span>
                  <kbd className="hidden sm:inline-block px-1.5 py-0.2 rounded bg-black/30 text-[9px] font-mono text-[#9AE61C] border border-white/20">
                    Ctrl+K
                  </kbd>
                </button>

                <button
                  type="button"
                  onClick={onOpenSecuritySettings}
                  className="min-h-[44px] sm:min-h-[38px] px-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-[#072644] dark:text-slate-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer border border-slate-200 dark:border-slate-700"
                  title="Security & 2FA (Ctrl+Shift+S)"
                >
                  <Lock className="w-3.5 h-3.5 text-[#0F4C81] dark:text-[#9AE61C]" />
                  <span>Security</span>
                </button>

                <button
                  type="button"
                  id="btn-open-mobile-dashboard-panel"
                  onClick={() => {
                    setMobilePanelViewOpen(true);
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="lg:hidden min-h-[44px] px-3 py-2 rounded-xl bg-[#84CC16]/20 hover:bg-[#84CC16]/30 text-[#072644] dark:text-[#9AE61C] text-xs font-bold flex items-center justify-center gap-1.5 transition-colors cursor-pointer border border-[#84CC16]/40"
                >
                  <Sliders className="w-3.5 h-3.5" />
                  <span>Side Panel</span>
                </button>
              </div>
            </div>

            {/* SMART BRANCH: Highlights Most Frequently Accessed Branch for 1-Click Switching */}
            <SmartBranchSuggestion
              company={company}
              currentBranch={branch}
              activityTick={activityTick}
              onQuickSelectBranch={(targetBranch) => {
                if (onQuickSelectBranch) {
                  onQuickSelectBranch(targetBranch);
                } else {
                  onSwitchBranch();
                }
                setActivityTick((t) => t + 1);
              }}
              onOpenBranchDirectory={onSwitchBranch}
            />

        {/* 4 CORE KPI METRICS: Sales, Net Margin, Pending Invoices, Inventory Health */}
        <div className="grid grid-cols-2 xl:grid-cols-4 gap-2 sm:gap-4">
          {/* KPI 1: Today's Revenue */}
          <div className="bg-white dark:bg-[#0A1F36] rounded-2xl p-2.5 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-1.5 sm:space-y-2">
            <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 font-semibold">
              <span className="truncate">Gross Sales (Today)</span>
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#84CC16]/10 text-[#65A30D] dark:text-[#84CC16] flex items-center justify-center shrink-0">
                <DollarSign className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </div>
            </div>
            <div className="text-base sm:text-2xl font-extrabold text-[#072644] dark:text-white tabular-nums truncate">
              {company.currencySymbol}3,842,500
            </div>
            <div className="flex items-center gap-1 text-[11px] sm:text-xs text-[#65A30D] dark:text-[#84CC16] font-bold leading-snug">
              <TrendingUp className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
              <span className="truncate">+18.4% vs yesterday</span>
            </div>
          </div>

          {/* KPI 2: Net Profit Margin */}
          <div className="bg-white dark:bg-[#0A1F36] rounded-2xl p-2.5 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-1.5 sm:space-y-2">
            <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 font-semibold">
              <span className="truncate">Net Profit (MTD)</span>
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-[#0F4C81]/10 dark:bg-[#0F4C81]/30 text-[#0F4C81] dark:text-[#9AE61C] flex items-center justify-center shrink-0">
                <BarChart3 className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </div>
            </div>
            <div className="text-base sm:text-2xl font-extrabold text-[#072644] dark:text-white tabular-nums truncate">
              {company.currencySymbol}12,180,000
            </div>
            <div className="flex items-center gap-1 text-[11px] sm:text-xs text-[#65A30D] dark:text-[#84CC16] font-bold leading-snug">
              <span className="truncate">28.4% gross margin</span>
            </div>
          </div>

          {/* KPI 3: Invoices Receivable */}
          <div className="bg-white dark:bg-[#0A1F36] rounded-2xl p-2.5 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-1.5 sm:space-y-2">
            <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 font-semibold">
              <span className="truncate">Receivables Due</span>
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-[#0F4C81] dark:text-sky-300 flex items-center justify-center shrink-0">
                <FileText className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </div>
            </div>
            <div className="text-base sm:text-2xl font-extrabold text-[#072644] dark:text-white tabular-nums truncate">
              {company.currencySymbol}6,420,000
            </div>
            <div className="flex items-center gap-1 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 font-medium leading-snug">
              <span className="truncate">5 invoices (2 overdue)</span>
            </div>
          </div>

          {/* KPI 4: Inventory Health */}
          <div className="bg-white dark:bg-[#0A1F36] rounded-2xl p-2.5 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-1.5 sm:space-y-2">
            <div className="flex items-center justify-between gap-1 text-[11px] sm:text-xs text-slate-500 dark:text-slate-400 font-semibold">
              <span className="truncate">Stock Tracked</span>
              <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-lg bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-400 flex items-center justify-center shrink-0">
                <Package className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
              </div>
            </div>
            <div className="text-base sm:text-2xl font-extrabold text-[#072644] dark:text-white tabular-nums truncate">
              1,420 SKUs
            </div>
            <div className="flex items-center gap-1 text-[11px] sm:text-xs text-amber-600 dark:text-amber-400 font-bold leading-snug">
              <span className="truncate">4 items low stock</span>
            </div>
          </div>
        </div>

        {/* FISCAL YEAR CALENDAR: Tax & Reporting Deadlines based on Fiscal Start Date */}
        <FiscalYearCalendarWidget
          company={company}
          onUpdateFiscalYearStart={onUpdateFiscalYearStart}
          onMilestoneToggle={(title) => trackBranchInteraction(`Milestone: ${title}`)}
        />

        {/* PENDING TASKS: High-Priority Financial Approvals & Inventory Alerts */}
        <PendingTasksWidget
          company={company}
          branch={branch}
          role={role}
          inventoryItems={inventoryItems}
          onRestockInventory={handleRestockInventory}
          onOpenLinkedModal={handleOpenLinkedModal}
          onTaskActioned={(summary) => trackBranchInteraction(summary)}
        />

        {/* INVENTORY ALERTS: Cross-Branch Stock Threshold Monitoring & Quick Reorder */}
        <InventoryAlertsCard
          company={company}
          currentBranch={branch}
          stockItems={crossBranchStock}
          onReorderItem={handleCrossBranchReorder}
          onReorderAllCritical={handleReorderAllCritical}
          onUpdateThreshold={handleUpdateStockThreshold}
          onResetMonitor={() => setCrossBranchStock(buildCrossBranchStockCatalog(company))}
          onSelectBranch={onQuickSelectBranch}
        />

        {/* RECENT BUSINESS TRANSACTIONS (Full width of primary flex-1 column) */}
        <div className="bg-white dark:bg-[#0A1F36] rounded-2xl p-3 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2.5 sm:space-y-4 text-left">
            <div className="flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h3 className="text-sm sm:text-base font-extrabold text-[#072644] dark:text-white">
                  Recent Business Transactions
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                  Live operational log for {branch.name}
                </p>
              </div>
              <span className="text-xs font-bold text-[#0F4C81] dark:text-[#9AE61C] hover:underline cursor-pointer shrink-0">
                View All
              </span>
            </div>

            {/* Mobile Card List (Zero Horizontal Scroll) */}
            <div className="sm:hidden space-y-2.5">
              {[
                {
                  ref: 'POS-2026-9481',
                  type: 'Retail POS Checkout',
                  party: 'Walk-in Customer',
                  amount: `${company.currencySymbol}48,500`,
                  status: 'Paid (Cash/Card)',
                  badgeClass: 'bg-[#84CC16]/20 text-[#65A30D] dark:text-[#84CC16]',
                },
                {
                  ref: 'INV-2026-095',
                  type: 'Wholesale Invoice',
                  party: 'Lekki Palms Store Ltd',
                  amount: `${company.currencySymbol}1,370,000`,
                  status: 'Due in 7 days',
                  badgeClass: 'bg-blue-100 dark:bg-blue-950/60 text-[#0F4C81] dark:text-sky-300',
                },
                {
                  ref: 'PO-2026-041',
                  type: 'Stock Intake PO',
                  party: 'Dangote Sugar Refinery',
                  amount: `${company.currencySymbol}2,400,000`,
                  status: 'Received',
                  badgeClass: 'bg-[#84CC16]/20 text-[#65A30D] dark:text-[#84CC16]',
                },
                {
                  ref: 'EXP-2026-118',
                  type: 'Utility / Diesel',
                  party: 'Eko Power & Fuel Ltd',
                  amount: `${company.currencySymbol}320,000`,
                  status: 'Approved',
                  badgeClass: 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300',
                },
              ].map((tx) => (
                <div
                  key={tx.ref}
                  className="p-3 rounded-xl border border-slate-100 dark:border-slate-800 bg-slate-50/70 dark:bg-[#071626] space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-[11px] font-bold text-[#0F4C81] dark:text-sky-300">
                      {tx.ref}
                    </span>
                    <span className="text-xs font-extrabold text-[#072644] dark:text-white tabular-nums">
                      {tx.amount}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#072644] dark:text-white truncate">
                        {tx.party}
                      </p>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400">{tx.type}</p>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full font-bold text-[10px] shrink-0 ${tx.badgeClass}`}>
                      {tx.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Desktop & Tablet Table */}
            <div className="hidden sm:block overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-800 text-slate-500 dark:text-slate-400 font-bold uppercase tracking-wider text-[11px]">
                    <th className="py-2.5 px-3">Reference</th>
                    <th className="py-2.5 px-3">Type</th>
                    <th className="py-2.5 px-3">Customer / Vendor</th>
                    <th className="py-2.5 px-3 text-right">Amount</th>
                    <th className="py-2.5 px-3 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium text-slate-700 dark:text-slate-300">
                  <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-3 font-mono font-bold text-[#0F4C81] dark:text-sky-300">POS-2026-9481</td>
                    <td className="py-3 px-3">Retail POS Checkout</td>
                    <td className="py-3 px-3 font-semibold text-[#072644] dark:text-white">Walk-in Customer</td>
                    <td className="py-3 px-3 text-right font-bold text-[#072644] dark:text-white tabular-nums">
                      {company.currencySymbol}48,500
                    </td>
                    <td className="py-3 px-3 text-right">
                      <span className="inline-block px-2 py-0.5 rounded-full bg-[#84CC16]/20 text-[#65A30D] dark:text-[#84CC16] font-bold text-[10px]">
                        Paid (Cash/Card)
                      </span>
                    </td>
                  </tr>
                  <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-3 font-mono font-bold text-[#0F4C81] dark:text-sky-300">INV-2026-095</td>
                    <td className="py-3 px-3">Wholesale Invoice</td>
                    <td className="py-3 px-3 font-semibold text-[#072644] dark:text-white">Lekki Palms Store Ltd</td>
                    <td className="py-3 px-3 text-right font-bold text-[#072644] dark:text-white tabular-nums">
                      {company.currencySymbol}1,370,000
                    </td>
                    <td className="py-3 px-3 text-right">
                      <span className="inline-block px-2 py-0.5 rounded-full bg-blue-100 dark:bg-blue-950/60 text-[#0F4C81] dark:text-sky-300 font-bold text-[10px]">
                        Due in 7 days
                      </span>
                    </td>
                  </tr>
                  <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-3 font-mono font-bold text-[#0F4C81] dark:text-sky-300">PO-2026-041</td>
                    <td className="py-3 px-3">Stock Intake PO</td>
                    <td className="py-3 px-3 font-semibold text-[#072644] dark:text-white">Dangote Sugar Refinery</td>
                    <td className="py-3 px-3 text-right font-bold text-[#072644] dark:text-white tabular-nums">
                      {company.currencySymbol}2,400,000
                    </td>
                    <td className="py-3 px-3 text-right">
                      <span className="inline-block px-2 py-0.5 rounded-full bg-[#84CC16]/20 text-[#65A30D] dark:text-[#84CC16] font-bold text-[10px]">
                        Received
                      </span>
                    </td>
                  </tr>
                  <tr className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                    <td className="py-3 px-3 font-mono font-bold text-[#0F4C81] dark:text-sky-300">EXP-2026-118</td>
                    <td className="py-3 px-3">Utility / Diesel</td>
                    <td className="py-3 px-3 font-semibold text-[#072644] dark:text-white">Eko Power & Fuel Ltd</td>
                    <td className="py-3 px-3 text-right font-bold text-[#072644] dark:text-white tabular-nums">
                      {company.currencySymbol}320,000
                    </td>
                    <td className="py-3 px-3 text-right">
                      <span className="inline-block px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-[10px]">
                        Approved
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

        {/* SWIPE-TO-DELETE MOBILE-FIRST INVENTORY & CUSTOMER LISTS (Flex-col to md:flex-row stacking) */}
        <div className="flex flex-col md:flex-row gap-3 sm:gap-6 items-stretch">
          {/* Inventory List */}
          <div
            id="dashboard-inventory-list"
            className="flex-1 min-w-0 bg-white dark:bg-[#0A1F36] rounded-2xl p-3 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2.5 sm:space-y-3 text-left"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-extrabold text-[#072644] dark:text-white flex items-center gap-2">
                  <Package className="w-4 h-4 text-[#0F4C81] dark:text-[#84CC16]" />
                  <span>Inventory &amp; Stock Catalog</span>
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Swipe left on any item to remove it from {branch.name}
                </p>
              </div>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 tabular-nums">
                {inventoryItems.length} SKUs
              </span>
            </div>

            <div className="space-y-1.5 sm:space-y-2">
              {inventoryItems.map((item) => (
                <SwipeableListItem
                  key={item.id}
                  id={`swipe-inventory-${item.id}`}
                  onDelete={() => handleDeleteInventory(item.id)}
                  deleteLabel="Delete SKU"
                >
                  <div className="p-2.5 sm:p-3 flex items-center justify-between gap-2.5 sm:gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#0F4C81]/10 text-[#0F4C81] dark:text-sky-300">
                          {item.sku}
                        </span>
                        <span className="text-xs font-bold text-[#072644] dark:text-white truncate">
                          {item.name}
                        </span>
                      </div>
                      <p
                        className={`text-[11px] mt-0.5 font-semibold ${
                          item.low
                            ? 'text-amber-600 dark:text-amber-400'
                            : 'text-slate-500 dark:text-slate-400'
                        }`}
                      >
                        {item.qty}
                      </p>
                    </div>
                    <span className="text-xs font-extrabold text-[#072644] dark:text-[#9AE61C] tabular-nums shrink-0">
                      {item.price}
                    </span>
                  </div>
                </SwipeableListItem>
              ))}
              {inventoryItems.length === 0 && (
                <div className="p-4 text-center text-xs text-slate-400 border border-dashed border-slate-200 dark:border-slate-700 rounded-xl">
                  All displayed inventory items removed.
                </div>
              )}
            </div>
          </div>

          {/* Customer Directory List */}
          <div
            id="dashboard-customer-list"
            className="flex-1 min-w-0 bg-white dark:bg-[#0A1F36] rounded-2xl p-3 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2.5 sm:space-y-3 text-left"
          >
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-extrabold text-[#072644] dark:text-white flex items-center gap-2">
                  <Users className="w-4 h-4 text-[#0F4C81] dark:text-[#84CC16]" />
                  <span>Customer Directory</span>
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  Swipe left on any customer row to archive from active list
                </p>
              </div>
              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 tabular-nums">
                {customerItems.length} Accounts
              </span>
            </div>

            <div className="space-y-1.5 sm:space-y-2">
              {customerItems.map((cust) => (
                <SwipeableListItem
                  key={cust.id}
                  id={`swipe-customer-${cust.id}`}
                  onDelete={() => handleDeleteCustomer(cust.id)}
                  deleteLabel="Remove"
                >
                  <div className="p-2.5 sm:p-3 flex items-center justify-between gap-2.5 sm:gap-3">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-[#072644] dark:text-white truncate">
                          {cust.name}
                        </span>
                        <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#84CC16]/20 text-[#65A30D] dark:text-[#84CC16]">
                          {cust.tier}
                        </span>
                      </div>
                      <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-0.5 font-mono">
                        {cust.phone}
                      </p>
                    </div>
                    <span className="text-xs font-extrabold text-[#072644] dark:text-white tabular-nums shrink-0">
                      {cust.balance}
                    </span>
                  </div>
                </SwipeableListItem>
              ))}
              {customerItems.length === 0 && (
                <div className="p-4 text-center text-xs text-slate-400 border border-dashed border-slate-200 dark:border-slate-700 rounded-xl">
                  All displayed customer entries archived.
                </div>
              )}
            </div>
          </div>
        </div>
          </div>

          {/* RIGHT SIDE-PANEL: Ask AI, Branch Settings & Security Controls
              Desktop (lg+): Sticky right side panel in flex-row
              Mobile (<lg): Translates into a full-width screen with Back-Button Navigation when mobilePanelViewOpen === true */}
          <aside
            aria-label="Workspace side panel"
            className={`w-full lg:w-80 xl:w-92 shrink-0 space-y-3 sm:space-y-5 ${
              mobilePanelViewOpen ? 'block' : 'hidden lg:block'
            }`}
          >
            {/* Mobile Full-Width Side-Panel Back-Button Header */}
            <div className="lg:hidden bg-white dark:bg-[#0A1F36] rounded-2xl p-3 border border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 shadow-xs">
              <button
                type="button"
                id="btn-mobile-dashboard-back"
                onClick={() => {
                  setMobilePanelViewOpen(false);
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="min-h-[40px] px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800 text-xs font-extrabold text-[#0F4C81] dark:text-[#9AE61C] flex items-center gap-1.5 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                <span>Back to Dashboard</span>
              </button>
              <span className="text-xs font-extrabold text-[#072644] dark:text-white truncate">
                AI &amp; Branch Controls
              </span>
            </div>

            {/* Ask MsmeBooks AI Side-Panel Card */}
            <div className="bg-white dark:bg-[#0A1F36] rounded-2xl p-3 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-2.5 sm:space-y-4 text-left">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-lg bg-[#84CC16] text-[#072644] flex items-center justify-center font-bold shrink-0">
                  <Sparkles className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-sm font-extrabold text-[#072644] dark:text-white">
                    Ask MsmeBooks AI
                  </h3>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Fast answers about your operations
                  </p>
                </div>
              </div>

              <div className="space-y-2">
                <button
                  type="button"
                  onClick={() => setIsAIModalOpen(true)}
                  className="w-full min-h-[44px] text-left p-2.5 sm:p-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-[#84CC16] hover:bg-[#84CC16]/5 transition-all text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center justify-between gap-2 cursor-pointer"
                >
                  <span>&quot;How much did we sell this month?&quot;</span>
                  <ArrowUpRight className="w-4 h-4 text-[#84CC16] shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => setIsAIModalOpen(true)}
                  className="w-full min-h-[44px] text-left p-2.5 sm:p-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-[#84CC16] hover:bg-[#84CC16]/5 transition-all text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center justify-between gap-2 cursor-pointer"
                >
                  <span>&quot;Which products are running low?&quot;</span>
                  <ArrowUpRight className="w-4 h-4 text-[#84CC16] shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => setIsAIModalOpen(true)}
                  className="w-full min-h-[44px] text-left p-2.5 sm:p-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-[#84CC16] hover:bg-[#84CC16]/5 transition-all text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center justify-between gap-2 cursor-pointer"
                >
                  <span>&quot;Show me my outstanding invoices.&quot;</span>
                  <ArrowUpRight className="w-4 h-4 text-[#84CC16] shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={() => setIsAIModalOpen(true)}
                  className="w-full min-h-[44px] text-left p-2.5 sm:p-3 rounded-xl border border-slate-200 dark:border-slate-700 hover:border-[#84CC16] hover:bg-[#84CC16]/5 transition-all text-xs font-semibold text-slate-700 dark:text-slate-200 flex items-center justify-between gap-2 cursor-pointer"
                >
                  <span>&quot;Compare this month&apos;s sales with last month.&quot;</span>
                  <ArrowUpRight className="w-4 h-4 text-[#84CC16] shrink-0" />
                </button>
              </div>

              <div className="pt-2 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsAIModalOpen(true)}
                  className="w-full min-h-[44px] py-2.5 rounded-xl bg-[#0F4C81] hover:bg-[#0A365C] text-white text-xs font-bold transition-all shadow-xs cursor-pointer"
                >
                  Open Full AI Assistant
                </button>
              </div>
            </div>

            {/* Workspace & Security Quick-Settings Side-Panel */}
            <div className="bg-white dark:bg-[#0A1F36] rounded-2xl p-3 sm:p-5 border border-slate-200 dark:border-slate-800 shadow-xs space-y-3 text-left">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-[#0F4C81]/15 text-[#0F4C81] dark:text-[#9AE61C] flex items-center justify-center shrink-0">
                    <Sliders className="w-4 h-4" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-[#072644] dark:text-white">
                      Branch &amp; Access Panel
                    </h3>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Quick context &amp; security controls
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={onSwitchBranch}
                  className="w-full min-h-[46px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#071626]/70 hover:border-[#0F4C81]/40 flex items-center justify-between gap-2 text-xs transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <Store className="w-4 h-4 text-[#0F4C81] dark:text-[#9AE61C] shrink-0" />
                    <span className="min-w-0 text-left">
                      <span className="font-bold text-[#072644] dark:text-white block truncate">
                        {branch.name}
                      </span>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400 font-mono">
                        {branch.code} · {branch.location}
                      </span>
                    </span>
                  </span>
                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                </button>

                <button
                  type="button"
                  onClick={onOpenSecuritySettings}
                  className="w-full min-h-[46px] px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50/70 dark:bg-[#071626]/70 hover:border-[#0F4C81]/40 flex items-center justify-between gap-2 text-xs transition-colors cursor-pointer"
                >
                  <span className="flex items-center gap-2 min-w-0">
                    <Lock className="w-4 h-4 text-[#65A30D] dark:text-[#84CC16] shrink-0" />
                    <span className="min-w-0 text-left">
                      <span className="font-bold text-[#072644] dark:text-white block">
                        Security &amp; 2FA Settings
                      </span>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400">
                        Expiry policy, geo map &amp; audit logs
                      </span>
                    </span>
                  </span>
                  <ChevronRight className="w-4 h-4 text-slate-400 shrink-0" />
                </button>
              </div>

              {/* Security State Simulation Quick Triggers (Accessible on Mobile & Desktop) */}
              <div className="pt-2.5 border-t border-slate-100 dark:border-slate-800 space-y-2">
                <div className="flex items-center gap-1.5 text-[11px] font-bold text-slate-500 dark:text-slate-400">
                  <ShieldAlert className="w-3.5 h-3.5 text-amber-500" />
                  <span>Simulate Security Guardrails</span>
                </div>
                <div className="grid grid-cols-2 gap-1.5 text-[11px]">
                  <button
                    type="button"
                    onClick={() => onTriggerSecurityState('new-device')}
                    className="min-h-[38px] px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold cursor-pointer text-left"
                  >
                    New Device
                  </button>
                  <button
                    type="button"
                    onClick={() => onTriggerSecurityState('session-expired')}
                    className="min-h-[38px] px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold cursor-pointer text-left"
                  >
                    Session Expired
                  </button>
                  <button
                    type="button"
                    onClick={() => onTriggerSecurityState('unauthorized')}
                    className="min-h-[38px] px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold cursor-pointer text-left"
                  >
                    Unauthorized
                  </button>
                  <button
                    type="button"
                    onClick={() => onTriggerSecurityState('account-locked')}
                    className="min-h-[38px] px-2.5 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-semibold cursor-pointer text-left"
                  >
                    Account Locked
                  </button>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </main>

      {/* Floating Ask MsmeBooks AI Modal */}
      <MsmeBooksAIModal
        isOpen={isAIModalOpen}
        onClose={() => setIsAIModalOpen(false)}
        company={company}
        branch={branch}
        role={role}
      />

      {/* Power User Shortcut Modals */}
      <PayrollModal
        isOpen={isPayrollModalOpen}
        onClose={() => setIsPayrollModalOpen(false)}
        company={company}
        branch={branch}
        role={role}
      />

      <KeyboardShortcutsModal
        isOpen={isShortcutsModalOpen}
        onClose={() => setIsShortcutsModalOpen(false)}
        onExecuteShortcut={handleExecuteShortcut}
      />

      <QuickInvoiceModal
        isOpen={isInvoiceModalOpen}
        onClose={() => setIsInvoiceModalOpen(false)}
        company={company}
        branch={branch}
      />

      <QuickExpenseModal
        isOpen={isExpenseModalOpen}
        onClose={() => setIsExpenseModalOpen(false)}
        company={company}
        branch={branch}
      />

      {/* Visual Feedback Toast for Shortcuts */}
      <ShortcutToast
        shortcutText={shortcutToast.shortcutText}
        actionText={shortcutToast.actionText}
        visible={shortcutToast.visible}
      />

      {/* Mobile Bottom Tab Bar (Thumb-Zone Navigation) */}
      <nav
        aria-label="Mobile workspace navigation"
        className="lg:hidden fixed bottom-0 left-0 right-0 z-40 bg-white/95 dark:bg-[#0A1F36]/95 backdrop-blur-md border-t border-slate-200 dark:border-slate-800 grid grid-cols-5 h-16 shadow-lg"
      >
        {[
          {
            id: 'accounting' as const,
            label: 'Accounting',
            defaultTab: 'Overview',
            icon: DollarSign,
          },
          {
            id: 'pos' as const,
            label: 'POS',
            defaultTab: 'Point of Sale',
            icon: ShoppingCart,
          },
          {
            id: 'inventory' as const,
            label: 'Inventory',
            defaultTab: 'Products & Stock',
            icon: Package,
          },
          {
            id: 'business' as const,
            label: 'Branches',
            defaultTab: 'Branches & Entities',
            icon: Users,
          },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = !mobilePanelViewOpen && activeModule === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => {
                setMobilePanelViewOpen(false);
                setActiveModule(tab.id);
                setActiveSubTab(tab.defaultTab);
                setPermissionAlert(null);
              }}
              className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] text-[10px] font-bold transition-colors cursor-pointer ${
                isActive
                  ? 'text-[#0F4C81] dark:text-[#84CC16]'
                  : 'text-slate-500 dark:text-slate-400'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-[#0F4C81] dark:text-[#84CC16]' : ''}`} />
              <span>{tab.label}</span>
            </button>
          );
        })}

        <button
          type="button"
          id="mobile-dashboard-nav-panel"
          onClick={() => {
            setMobilePanelViewOpen(true);
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          className={`flex flex-col items-center justify-center gap-0.5 min-h-[44px] text-[10px] font-bold transition-colors cursor-pointer ${
            mobilePanelViewOpen
              ? 'text-[#0F4C81] dark:text-[#84CC16]'
              : 'text-slate-500 dark:text-slate-400'
          }`}
        >
          <Sliders className={`w-4 h-4 ${mobilePanelViewOpen ? 'text-[#0F4C81] dark:text-[#84CC16]' : ''}`} />
          <span>Panel</span>
        </button>
      </nav>
    </div>
  );
};
