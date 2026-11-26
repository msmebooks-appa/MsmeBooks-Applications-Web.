import React from 'react';
import { useMsmeBooks } from '../context/MsmeBooksContext';
import {
  Network, GitBranch, Warehouse, Users,
  Lock, BarChart3, Building2, Layers,
  RefreshCw, ShieldCheck, ArrowRight, CheckCircle2
} from 'lucide-react';

const MULTI_BRANCH_CAPABILITIES = [
  {
    icon: Building2,
    title: 'Multi-Company Architecture',
    desc: 'Operate distinct registered business entities with individual tax IDs under a single unified group login.'
  },
  {
    icon: GitBranch,
    title: 'Multi-Branch Operations',
    desc: 'Connect physical retail outlets, city showrooms, and regional depots with real-time transaction syncing.'
  },
  {
    icon: Warehouse,
    title: 'Multi-Warehouse & Depots',
    desc: 'Track bin locations, transit stock between hubs, and prevent theft with mandatory waybill approvals.'
  },
  {
    icon: Users,
    title: 'Granular Multi-User Roles',
    desc: 'Set custom permissions for Cashiers, Store Keepers, Branch Managers, Accountants, and Auditors.'
  },
  {
    icon: Lock,
    title: 'Role-Based Access Control',
    desc: 'Restricted cashier views prevent unauthorized discounts, voided receipts, or viewing general ledger costs.'
  },
  {
    icon: BarChart3,
    title: 'Consolidated Reporting',
    desc: 'Roll up total sales, expenses, and cash balances across all locations in one executive view.'
  },
  {
    icon: Layers,
    title: 'Branch-Level P&L Statements',
    desc: 'Drill down to evaluate which individual retail branches or sales depots are driving maximum profitability.'
  },
  {
    icon: Network,
    title: 'Company-Level Financials',
    desc: 'Produce independent audited balance sheets for each registered subsidiary company in your portfolio.'
  },
  {
    icon: ShieldCheck,
    title: 'Centralized Administration',
    desc: 'Update product retail prices, create promotions, and manage user passwords from headquarters in one click.'
  },
  {
    icon: RefreshCw,
    title: 'Cross-Branch Live Inventory',
    desc: 'Cashiers check stock in neighboring branches instantly when an in-store shopper requests an item.'
  },
  {
    icon: BarChart3,
    title: 'Consolidated Accounting',
    desc: 'Automated inter-company balancing, fund transfers, and eliminated double-entry journal postings.'
  }
];

export const MultiBranchSection: React.FC = () => {
  const { setPackageBuilder } = useMsmeBooks();

  const handleBuildMultiBranch = () => {
    setPackageBuilder(prev => ({
      ...prev,
      branches: 4,
      warehouses: 2,
      users: 12
    }));
    const el = document.getElementById('package-builder');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <section id="multi-branch" className="py-20 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 relative transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-100 dark:bg-blue-950 text-blue-900 dark:text-blue-200 border border-blue-200 dark:border-blue-800 text-xs font-bold mb-3">
            <Network className="w-3.5 h-3.5 text-lime-600 dark:text-lime-400" />
            <span>Enterprise Multi-Entity Capabilities</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-slate-900 dark:text-white tracking-tight">
            One Platform. Multiple Businesses. Multiple Branches.
          </h2>
          <p className="mt-3 text-base text-slate-600 dark:text-slate-400">
            Eliminate fragmented spreadsheets and separate local databases. MsmeBooks links all your regional operations, retail outlets, and holding companies into a single command center.
          </p>
        </div>

        {/* 11 Highlights Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {MULTI_BRANCH_CAPABILITIES.map((item, idx) => {
            const IconComp = item.icon;
            return (
              <div
                key={idx}
                className="rounded-2xl bg-white dark:bg-slate-900 p-6 border border-slate-200/90 dark:border-slate-800 shadow-2xs hover:shadow-md hover:border-blue-300 dark:hover:border-blue-600 transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="w-11 h-11 rounded-xl bg-blue-50 dark:bg-blue-950/80 text-blue-700 dark:text-lime-400 flex items-center justify-center mb-4">
                    <IconComp className="w-5 h-5" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 dark:text-white mb-2">
                    {item.title}
                  </h3>
                  <p className="text-xs text-slate-600 dark:text-slate-400 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
                <div className="pt-4 mt-4 border-t border-slate-100 dark:border-slate-800 flex items-center gap-1.5 text-[11px] font-bold text-lime-700 dark:text-lime-400">
                  <CheckCircle2 className="w-3.5 h-3.5 text-lime-600 dark:text-lime-400" />
                  <span>Certified Enterprise Feature</span>
                </div>
              </div>
            );
          })}
        </div>

        {/* Callout Action Banner */}
        <div className="rounded-2xl bg-gradient-to-r from-blue-900 via-blue-800 to-slate-900 text-white p-8 sm:p-10 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl border border-blue-700">
          <div className="space-y-2 text-center md:text-left">
            <span className="text-xs font-bold uppercase tracking-wider text-lime-400">
              Ready to Connect Your Outlets?
            </span>
            <h3 className="text-2xl sm:text-3xl font-extrabold text-white">
              Scale From 1 Location to 50+ Branches Seamlessly
            </h3>
            <p className="text-xs sm:text-sm text-blue-100 max-w-xl">
              Configure your multi-branch deployment in the interactive builder and instantly review bulk module pricing with live multi-currency conversions.
            </p>
          </div>

          <button
            onClick={handleBuildMultiBranch}
            className="shrink-0 px-8 py-4 rounded-xl bg-lime-400 hover:bg-lime-300 text-slate-950 font-extrabold text-sm shadow-lg shadow-lime-400/20 hover:shadow-lime-400/30 transition-all flex items-center gap-2 cursor-pointer transform hover:-translate-y-0.5"
          >
            <span>Build My Multi-Branch Package</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>

      </div>
    </section>
  );
};
