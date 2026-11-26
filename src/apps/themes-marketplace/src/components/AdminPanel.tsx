import React, { useState } from 'react';
import { 
  X, 
  ShieldCheck, 
  DollarSign, 
  Users, 
  Store, 
  Package, 
  CheckCircle2, 
  XCircle, 
  AlertTriangle, 
  Activity, 
  Sliders, 
  TrendingUp, 
  RefreshCw,
  Search,
  ExternalLink,
  Zap,
  ArrowRight
} from 'lucide-react';
import { CurrencyCode, TemplateItem } from '../types/marketplace';
import { RECENT_WEBHOOK_LOGS, TEMPLATES_DATA } from '../data/mockData';
import { formatCurrency } from '../utils/currency';

interface AdminPanelProps {
  isOpen: boolean;
  onClose: () => void;
  selectedCurrency: CurrencyCode;
}

export const AdminPanel: React.FC<AdminPanelProps> = ({
  isOpen,
  onClose,
  selectedCurrency,
}) => {
  if (!isOpen) return null;

  const [activeTab, setActiveTab] = useState<'kpis' | 'moderation' | 'webhooks' | 'commission'>('kpis');
  const [defaultCommission, setDefaultCommission] = useState<number>(25);
  const [promotionalRate, setPromotionalRate] = useState<number>(10);

  // Pending Submissions Queue
  const [pendingQueue, setPendingQueue] = useState([
    {
      id: 'sub-01',
      title: 'Karisma Modern Barber & Grooming PMS',
      author: 'Savannah Digital Labs',
      category: 'booking-templates',
      industry: 'Beauty & Spa',
      priceUSD: 29,
      status: 'pending',
      date: '2 hours ago',
    },
    {
      id: 'sub-02',
      title: 'SolarFlow Clean Energy Retail & Invoicing',
      author: 'SunPower Africa Systems',
      category: 'ecommerce-templates',
      industry: 'Electronics & Gadgets',
      priceUSD: 49,
      status: 'pending',
      date: '5 hours ago',
    },
  ]);

  const [approvedNotification, setApprovedNotification] = useState<string | null>(null);

  const handleApprove = (id: string, title: string) => {
    setPendingQueue((prev) => prev.filter((item) => item.id !== id));
    setApprovedNotification(`Approved "${title}"! Published live to marketplace.`);
    setTimeout(() => setApprovedNotification(null), 3000);
  };

  const handleReject = (id: string, title: string) => {
    setPendingQueue((prev) => prev.filter((item) => item.id !== id));
    setApprovedNotification(`Rejected "${title}". Vendor notified with feedback.`);
    setTimeout(() => setApprovedNotification(null), 3000);
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl max-w-5xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-slate-200">
        
        {/* Top Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-blue-600 text-white flex items-center justify-center font-bold">
              <ShieldCheck className="w-5 h-5 text-white" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-extrabold text-base text-white">
                  MsmeBooks Marketplace Administration
                </h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-blue-500 text-white uppercase">
                  Super Admin
                </span>
              </div>
              <p className="text-xs text-slate-400">
                Ecosystem Health, Moderation & Regional Webhooks Engine
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Navigation Tabs */}
        <div className="px-6 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs font-bold text-slate-600 shrink-0">
          <div className="flex items-center gap-6">
            <button
              onClick={() => setActiveTab('kpis')}
              className={`py-3 border-b-2 transition-all ${
                activeTab === 'kpis' ? 'text-[#0F52BA] border-[#0F52BA]' : 'border-transparent hover:text-slate-900'
              }`}
            >
              Marketplace KPIs
            </button>
            <button
              onClick={() => setActiveTab('moderation')}
              className={`py-3 border-b-2 transition-all flex items-center gap-1 ${
                activeTab === 'moderation' ? 'text-[#0F52BA] border-[#0F52BA]' : 'border-transparent hover:text-slate-900'
              }`}
            >
              <span>Submissions Queue</span>
              {pendingQueue.length > 0 && (
                <span className="w-5 h-5 rounded-full bg-amber-500 text-white text-[10px] font-bold flex items-center justify-center">
                  {pendingQueue.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('webhooks')}
              className={`py-3 border-b-2 transition-all flex items-center gap-1 ${
                activeTab === 'webhooks' ? 'text-[#0F52BA] border-[#0F52BA]' : 'border-transparent hover:text-slate-900'
              }`}
            >
              <Activity className="w-3.5 h-3.5 text-emerald-600" />
              <span>Live Webhook Audit Feed</span>
            </button>
            <button
              onClick={() => setActiveTab('commission')}
              className={`py-3 border-b-2 transition-all ${
                activeTab === 'commission' ? 'text-[#0F52BA] border-[#0F52BA]' : 'border-transparent hover:text-slate-900'
              }`}
            >
              Commission & Payout Policy
            </button>
          </div>
        </div>

        {/* Tab Content Body */}
        <div className="flex-1 overflow-y-auto p-6">
          
          {/* TAB 1: KPIS */}
          {activeTab === 'kpis' && (
            <div className="space-y-6">
              
              {/* Top Stats Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                    Total Marketplace GMV
                  </span>
                  <div className="mt-1 flex items-baseline justify-between">
                    <span className="text-xl sm:text-2xl font-black text-slate-900">
                      {formatCurrency(1490200, selectedCurrency)}
                    </span>
                    <TrendingUp className="w-4 h-4 text-emerald-600" />
                  </div>
                  <span className="text-[10px] text-emerald-700 font-bold block mt-1">+24.8% YoY</span>
                </div>

                <div className="p-4 bg-blue-50/70 rounded-2xl border border-blue-200">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                    Marketplace Net Revenue ({defaultCommission}%)
                  </span>
                  <div className="mt-1 flex items-baseline justify-between">
                    <span className="text-xl sm:text-2xl font-black text-[#0F52BA]">
                      {formatCurrency(Math.round(1490200 * (defaultCommission / 100)), selectedCurrency)}
                    </span>
                    <DollarSign className="w-4 h-4 text-[#0F52BA]" />
                  </div>
                  <span className="text-[10px] text-slate-500 block mt-1">Retained commission</span>
                </div>

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                    Active Verified Authors
                  </span>
                  <div className="mt-1 flex items-baseline justify-between">
                    <span className="text-xl sm:text-2xl font-black text-slate-900">312</span>
                    <Store className="w-4 h-4 text-slate-600" />
                  </div>
                  <span className="text-[10px] text-slate-500 block mt-1">In 14 countries</span>
                </div>

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
                    Active Catalog Themes
                  </span>
                  <div className="mt-1 flex items-baseline justify-between">
                    <span className="text-xl sm:text-2xl font-black text-slate-900">1,248</span>
                    <Package className="w-4 h-4 text-slate-600" />
                  </div>
                  <span className="text-[10px] text-slate-500 block mt-1">45,200 installs</span>
                </div>
              </div>

              {/* Regional Sales Breakdown */}
              <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-3">
                <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                  Regional Sales Volume Breakdown
                </h4>
                
                <div className="space-y-2 text-xs">
                  <div>
                    <div className="flex justify-between font-semibold mb-1">
                      <span>West Africa (NGN & GHS - Paystack & Flutterwave)</span>
                      <span>44% (₦980M+)</span>
                    </div>
                    <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                      <div className="bg-[#0F52BA] h-full rounded-full" style={{ width: '44%' }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between font-semibold mb-1">
                      <span>East Africa (KES & UGX - Safaricom M-Pesa & Pesapal)</span>
                      <span>28% (KSh 54M+)</span>
                    </div>
                    <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                      <div className="bg-[#84CC16] h-full rounded-full" style={{ width: '28%' }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between font-semibold mb-1">
                      <span>South Africa (ZAR - Ozow Instant EFT & SnapScan)</span>
                      <span>16% (R 4.2M+)</span>
                    </div>
                    <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                      <div className="bg-indigo-600 h-full rounded-full" style={{ width: '16%' }} />
                    </div>
                  </div>

                  <div>
                    <div className="flex justify-between font-semibold mb-1">
                      <span>Global & North Africa (USD / EUR / Fawry)</span>
                      <span>12% ($178K+)</span>
                    </div>
                    <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                      <div className="bg-slate-700 h-full rounded-full" style={{ width: '12%' }} />
                    </div>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* TAB 2: MODERATION QUEUE */}
          {activeTab === 'moderation' && (
            <div className="space-y-4">
              <div>
                <h4 className="text-sm font-bold text-slate-900">
                  Pending Vendor Submissions ({pendingQueue.length})
                </h4>
                <p className="text-xs text-slate-500">
                  Verify source code integrity, license compliance, and MsmeBooks POS compatibility.
                </p>
              </div>

              {approvedNotification && (
                <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200 text-xs text-emerald-800 flex items-center gap-2 animate-fade-in">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                  <span>{approvedNotification}</span>
                </div>
              )}

              {pendingQueue.length === 0 ? (
                <div className="p-8 text-center bg-slate-50 rounded-2xl border border-slate-200">
                  <CheckCircle2 className="w-8 h-8 text-emerald-600 mx-auto mb-2" />
                  <p className="font-bold text-xs text-slate-800">All submissions reviewed!</p>
                  <p className="text-[11px] text-slate-500">No pending products in the moderation queue.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {pendingQueue.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                    >
                      <div>
                        <div className="flex items-center gap-2">
                          <h5 className="font-bold text-xs sm:text-sm text-slate-900">{item.title}</h5>
                          <span className="text-[10px] font-bold px-2 py-0.2 rounded bg-amber-100 text-amber-800">
                            Awaiting QA Review
                          </span>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Submitted by <strong className="text-slate-700">{item.author}</strong> • {item.date}
                        </p>
                        <p className="text-[11px] text-slate-600 mt-1">
                          Industry: {item.industry} • Pricing: {formatCurrency(item.priceUSD, selectedCurrency)}
                        </p>
                      </div>

                      <div className="flex items-center gap-2 shrink-0">
                        <button
                          onClick={() => handleReject(item.id, item.title)}
                          className="px-3 py-1.5 bg-white hover:bg-rose-50 text-rose-700 text-xs font-bold rounded-xl border border-rose-200 transition-colors"
                        >
                          Reject
                        </button>
                        <button
                          onClick={() => handleApprove(item.id, item.title)}
                          className="px-4 py-1.5 bg-[#0F52BA] hover:bg-[#0A3D91] text-white text-xs font-bold rounded-xl shadow-xs transition-colors flex items-center gap-1"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#84CC16]" />
                          <span>Approve & Publish</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 3: LIVE WEBHOOK FEED */}
          {activeTab === 'webhooks' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-sm font-bold text-slate-900">
                    Live Webhook Transaction Audit Feed
                  </h4>
                  <p className="text-xs text-slate-500">
                    Real-time automated purchase verification callbacks from deployed regional gateways.
                  </p>
                </div>
                <span className="text-[10px] font-bold px-2 py-1 bg-emerald-100 text-emerald-800 rounded-full flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600 animate-ping" />
                  Listener Active
                </span>
              </div>

              <div className="border border-slate-200 rounded-2xl overflow-hidden font-mono text-xs">
                <table className="w-full text-left">
                  <thead className="bg-slate-100 text-slate-700 font-bold border-b border-slate-200">
                    <tr>
                      <th className="p-3">Gateway</th>
                      <th className="p-3">Event Type</th>
                      <th className="p-3">Reference</th>
                      <th className="p-3">Amount</th>
                      <th className="p-3">Webhook Status</th>
                      <th className="p-3">Time</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {RECENT_WEBHOOK_LOGS.map((log) => (
                      <tr key={log.id} className="hover:bg-slate-50">
                        <td className="p-3 font-bold text-slate-900">{log.gateway}</td>
                        <td className="p-3 text-blue-600">{log.event}</td>
                        <td className="p-3 text-slate-600">{log.reference}</td>
                        <td className="p-3 font-bold text-slate-900">{log.amount}</td>
                        <td className="p-3 text-emerald-700 font-bold">{log.status}</td>
                        <td className="p-3 text-slate-400">{log.timestamp}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 4: COMMISSION & SETTINGS */}
          {activeTab === 'commission' && (
            <div className="max-w-2xl mx-auto space-y-5">
              <div>
                <h4 className="text-base font-extrabold text-slate-900">
                  Configure Marketplace Commission Structures
                </h4>
                <p className="text-xs text-slate-500">
                  Global defaults and promotional rates applied to vendor template sales.
                </p>
              </div>

              <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 space-y-4 text-xs">
                <div>
                  <label className="text-slate-800 font-bold block mb-1">
                    Default Marketplace Commission Rate (%)
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      value={defaultCommission}
                      onChange={(e) => setDefaultCommission(Number(e.target.value))}
                      className="w-28 px-3 py-2 rounded-xl border border-slate-300 font-bold text-slate-900 bg-white"
                    />
                    <span className="text-slate-600">
                      Author receives <strong>{100 - defaultCommission}%</strong> of gross sales
                    </span>
                  </div>
                </div>

                <div>
                  <label className="text-slate-800 font-bold block mb-1">
                    Promotional / Early Bird Rate (%)
                  </label>
                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      value={promotionalRate}
                      onChange={(e) => setPromotionalRate(Number(e.target.value))}
                      className="w-28 px-3 py-2 rounded-xl border border-slate-300 font-bold text-slate-900 bg-white"
                    />
                    <span className="text-slate-600">
                      Applied to newly onboarded African designers during first 90 days
                    </span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => {
                  alert('Commission policies updated successfully across all deployed gateways.');
                }}
                className="w-full py-3 bg-[#0F52BA] hover:bg-[#0A3D91] text-white text-xs font-black rounded-xl shadow-md transition-all cursor-pointer"
              >
                Save Commission Settings
              </button>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
