import { Branch, Company, UserRole } from '../types';

export type PendingTaskCategory = 'financial' | 'inventory';
export type PendingTaskPriority = 'critical' | 'high';

export interface InventoryAlertSummary {
  id: string;
  sku: string;
  name: string;
  qty: string;
  price: string;
  low: boolean;
}

export interface PendingTaskItem {
  id: string;
  category: PendingTaskCategory;
  priority: PendingTaskPriority;
  title: string;
  subtitle: string;
  reference: string;
  amountOrStock: string;
  requestedBy: string;
  dueLabel: string;
  primaryActionLabel: string;
  secondaryActionLabel: string;
  linkedInventoryId?: string;
  linkedModal?: 'payroll' | 'expense' | 'invoice';
  requiresFinancialRole?: boolean;
}

export function canUserApproveFinancialTask(role: UserRole): boolean {
  return [
    'super_admin',
    'business_owner',
    'administrator',
    'finance_manager',
    'accountant',
    'branch_manager',
  ].includes(role);
}

export function buildBranchPendingTasks(
  company: Company,
  branch: Branch,
  inventoryItems: InventoryAlertSummary[]
): PendingTaskItem[] {
  const sym = company.currencySymbol || '₦';
  const lowStockItems = inventoryItems.filter((item) => item.low);

  const financialTasks: PendingTaskItem[] = [
    {
      id: `fin_exp_${branch.id}_01`,
      category: 'financial',
      priority: 'critical',
      title: 'Approve Diesel & Generator Maintenance Payout',
      subtitle: `${branch.name} (${branch.code}) utility requisition awaiting payment release`,
      reference: 'AP-2026-412',
      amountOrStock: `${sym}485,000`,
      requestedBy: branch.managerName || 'Branch Operations',
      dueLabel: 'Due Today',
      primaryActionLabel: 'Approve Payment',
      secondaryActionLabel: 'Inspect Expense',
      linkedModal: 'expense',
      requiresFinancialRole: true,
    },
    {
      id: `fin_pay_${branch.id}_02`,
      category: 'financial',
      priority: 'high',
      title: 'Sign Off Monthly Branch Payroll Run',
      subtitle: `Verify overtime & PAYE deductions for ${branch.name} staff roster`,
      reference: 'PAY-2026-11',
      amountOrStock: `${sym}2,940,000`,
      requestedBy: 'HR & Payroll Desk',
      dueLabel: 'In 2 days',
      primaryActionLabel: 'Approve Payroll',
      secondaryActionLabel: 'Open Payroll',
      linkedModal: 'payroll',
      requiresFinancialRole: true,
    },
    {
      id: `fin_inv_${branch.id}_03`,
      category: 'financial',
      priority: 'high',
      title: 'Wholesale Credit Limit Override — Lekki Palms Ltd',
      subtitle: 'Invoice exceeds standard 30-day credit ceiling by 12%',
      reference: 'INV-2026-098',
      amountOrStock: `${sym}1,620,000`,
      requestedBy: 'Commercial Sales',
      dueLabel: 'Awaiting Sign-Off',
      primaryActionLabel: 'Approve Credit',
      secondaryActionLabel: 'View Invoice',
      linkedModal: 'invoice',
      requiresFinancialRole: true,
    },
  ];

  const inventoryTasks: PendingTaskItem[] = lowStockItems.map((item, idx) => ({
    id: `inv_alert_${branch.id}_${item.id}`,
    category: 'inventory',
    priority: idx === 0 ? 'critical' : 'high',
    title: `Low Stock Reorder Alert: ${item.name}`,
    subtitle: `${item.sku} below branch safety threshold at ${branch.name}`,
    reference: item.sku,
    amountOrStock: item.qty,
    requestedBy: 'Automated Stock Monitor',
    dueLabel: idx === 0 ? 'Reorder Immediately' : 'Reorder Soon',
    primaryActionLabel: 'Restock +50 Units',
    secondaryActionLabel: 'Acknowledge',
    linkedInventoryId: item.id,
  }));

  // Interleave critical financial & inventory items for high-priority visibility
  const combined: PendingTaskItem[] = [];
  const maxLen = Math.max(financialTasks.length, inventoryTasks.length);
  for (let i = 0; i < maxLen; i += 1) {
    if (inventoryTasks[i]) combined.push(inventoryTasks[i]);
    if (financialTasks[i]) combined.push(financialTasks[i]);
  }
  return combined;
}

export async function fetchPendingTasksForBranch(
  company: Company,
  branch: Branch,
  inventoryItems: InventoryAlertSummary[],
  delayMs = 260
): Promise<PendingTaskItem[]> {
  await new Promise((resolve) => setTimeout(resolve, delayMs));
  return buildBranchPendingTasks(company, branch, inventoryItems);
}
