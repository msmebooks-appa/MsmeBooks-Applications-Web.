import React, { useState } from 'react';
import { useCurrency } from '../context/CurrencyContext';
import {
  Code2,
  Terminal as TermIcon,
  Copy,
  Check,
  Zap,
  Globe,
  Layers,
  Cpu,
  ArrowRight,
  ShieldCheck,
  Send,
  Sparkles,
} from 'lucide-react';

export const DeveloperPlatform: React.FC = () => {
  const { formatAmount } = useCurrency();
  const [activeTab, setActiveTab] = useState<'architecture' | 'api' | 'webhooks' | 'sdks'>('architecture');
  const [copiedCode, setCopiedCode] = useState(false);
  const [webhookSimulated, setWebhookSimulated] = useState(false);

  const samplePayload = `{
  "terminal_id": "TERM-LG-01",
  "amount": 2500000,
  "currency": "NGN",
  "customer": {
    "name": "Oluwaseun Adeyemi",
    "phone": "+2348031234567"
  },
  "smart_routing": {
    "allowed_gateways": ["paystack", "flutterwave", "transactpay"],
    "fallback_enabled": true,
    "fee_optimization": "lowest_fee"
  },
  "accounting_sync": {
    "auto_post_ledger": true,
    "revenue_account": "4000",
    "inventory_sku": "SKU-NIG-001"
  }
}`;

  return (
    <div className="bg-slate-50 dark:bg-slate-950 min-h-screen py-8 text-slate-900 dark:text-slate-100 transition-colors">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
        {/* Header */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center space-x-3">
            <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#0F4C81] to-[#0A2540] flex items-center justify-center text-white shadow-md">
              <Code2 className="w-6 h-6 text-[#84CC16]" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 className="text-xl font-black text-slate-900 dark:text-white">
                  Developer Platform & API
                </h1>
                <span className="text-[10px] font-mono bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 px-2 py-0.5 rounded font-bold">
                  v1.2 REST
                </span>
              </div>
              <p className="text-xs text-slate-500">
                Payment Gateway Abstraction Layer, Connector Adapters, and ISO 8583 hardware drivers
              </p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <span className="text-xs font-bold text-emerald-600 bg-emerald-50 dark:bg-emerald-950/40 px-3 py-1 rounded-lg border border-emerald-200 dark:border-emerald-800 flex items-center">
              <span className="w-2 h-2 rounded-full bg-emerald-500 mr-1.5 animate-pulse"></span>
              Sandbox Ready
            </span>
          </div>
        </div>

        {/* Tab Selector */}
        <div className="flex gap-2 border-b border-slate-200 dark:border-slate-800 pb-1">
          {[
            { id: 'architecture', label: 'Abstraction Layer Architecture' },
            { id: 'api', label: 'REST API Endpoints' },
            { id: 'webhooks', label: 'Webhook Engine & Simulator' },
            { id: 'sdks', label: 'Hardware SDK & Drivers' },
          ].map((t) => (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as any)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                activeTab === t.id
                  ? 'bg-[#0F4C81] text-white shadow-xs'
                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400 border border-slate-200 dark:border-slate-800 hover:text-slate-900'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* TAB 1: ARCHITECTURE DIAGRAM */}
        {activeTab === 'architecture' && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-xs space-y-6">
            <div>
              <h2 className="text-base font-extrabold text-slate-900 dark:text-white">
                Payment Gateway Abstraction Layer (PGAL)
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                A unified API contract decoupling physical terminal devices and POS software from individual third-party acquiring rails.
              </p>
            </div>

            {/* Architecture Flow Visualization */}
            <div className="p-6 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 space-y-6">
              {/* Layer 1: Hardware & Client */}
              <div className="text-center">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                  Client & Hardware Layer
                </span>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mt-2">
                  <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs">
                    <p className="font-bold text-xs">MsmeBooks PayTerminal</p>
                    <p className="text-[10px] text-slate-500">Android EMV / NFC Device</p>
                  </div>
                  <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs">
                    <p className="font-bold text-xs">MsmeBooks Cloud POS</p>
                    <p className="text-[10px] text-slate-500">Web / Tablet Registers</p>
                  </div>
                  <div className="p-3 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-2xs">
                    <p className="font-bold text-xs">E-Commerce & Pay Links</p>
                    <p className="text-[10px] text-slate-500">WhatsApp / Web Stores</p>
                  </div>
                </div>
              </div>

              <div className="flex justify-center">
                <div className="w-0.5 h-6 bg-slate-300 dark:bg-slate-700"></div>
              </div>

              {/* Layer 2: Core Abstraction & Smart Routing */}
              <div className="p-4 rounded-xl bg-gradient-to-r from-blue-50 to-emerald-50 dark:from-blue-950/40 dark:to-emerald-950/40 border-2 border-[#0F4C81] text-center space-y-1">
                <span className="text-[10px] font-black uppercase text-[#0F4C81] dark:text-blue-300 tracking-wider">
                  MsmeBooks Universal Gateway Abstraction & Smart Router
                </span>
                <p className="text-xs text-slate-700 dark:text-slate-300 max-w-xl mx-auto">
                  Normalizes payloads, evaluates fee & uptime rules, executes automatic failovers, and triggers double-entry ledger bookkeeping.
                </p>
              </div>

              <div className="flex justify-center">
                <div className="w-0.5 h-6 bg-slate-300 dark:bg-slate-700"></div>
              </div>

              {/* Layer 3: Connector Adapters */}
              <div className="text-center">
                <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">
                  Pluggable Gateway Connectors (African & Global)
                </span>
                <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 mt-2 text-xs">
                  {['Paystack Adapter', 'Flutterwave Adapter', 'M-Pesa Adapter', 'TransactPay Adapter', 'Stripe Adapter', 'ISO 8583 Switch'].map((c, i) => (
                    <div
                      key={i}
                      className="p-2.5 bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 text-[11px] font-bold text-slate-800 dark:text-slate-200"
                    >
                      {c}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 2: REST API ENDPOINTS */}
        {activeTab === 'api' && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-xs space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                  Push Payment to Terminal Endpoint
                </h3>
                <p className="text-xs text-slate-500 font-mono mt-0.5">
                  POST https://api.msmebooks.org/v1/terminals/charge
                </p>
              </div>

              <button
                onClick={() => {
                  setCopiedCode(true);
                  setTimeout(() => setCopiedCode(false), 2000);
                }}
                className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-xs font-bold text-slate-700 dark:text-slate-300 flex items-center space-x-1"
              >
                {copiedCode ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                <span>{copiedCode ? 'Copied' : 'Copy Payload'}</span>
              </button>
            </div>

            {/* Code Block */}
            <div className="p-4 bg-slate-950 text-slate-200 rounded-2xl font-mono text-xs overflow-x-auto border border-slate-800">
              <pre>{samplePayload}</pre>
            </div>
          </div>
        )}

        {/* TAB 3: WEBHOOK ENGINE */}
        {activeTab === 'webhooks' && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-xs space-y-6">
            <div>
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
                Live Webhook Simulator
              </h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Simulate an asynchronous inbound webhook from Paystack or Flutterwave and observe instant accounting entry generation.
              </p>
            </div>

            <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700 space-y-3">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-slate-800 dark:text-slate-200">Event: charge.success</span>
                <span className="font-mono text-emerald-600">HMAC-SHA512 Verified</span>
              </div>
              <p className="text-xs text-slate-600 dark:text-slate-400">
                Payload: {formatAmount(25000)} paid via Contactless Card on Terminal <code>TERM-LG-01</code>.
              </p>

              <button
                onClick={() => {
                  setWebhookSimulated(true);
                  setTimeout(() => setWebhookSimulated(false), 3000);
                }}
                className="px-4 py-2 rounded-xl bg-[#0F4C81] hover:bg-[#0B3B60] text-white text-xs font-bold shadow-xs flex items-center space-x-1.5"
              >
                <Send className="w-3.5 h-3.5 text-[#84CC16]" />
                <span>Simulate Inbound Webhook</span>
              </button>

              {webhookSimulated && (
                <div className="p-3 bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 rounded-xl text-xs text-emerald-800 dark:text-emerald-300">
                  <p className="font-bold">Webhook Processed in 12ms</p>
                  <p className="text-[11px] mt-0.5">
                    ✓ POS sale marked Paid • ✓ Stock deducted • ✓ GL journal entry REV-2026-9912 posted • ✓ Receipt dispatched.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 4: HARDWARE SDK */}
        {activeTab === 'sdks' && (
          <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 sm:p-8 border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
            <h3 className="text-base font-extrabold text-slate-900 dark:text-white">
              Terminal Hardware Client Libraries
            </h3>
            <p className="text-xs text-slate-500">
              Native SDKs for custom POS applications running on MsmeBooks Android hardware terminals:
            </p>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-2">
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
                <p className="font-bold text-xs">Android Kotlin SDK</p>
                <p className="text-[10px] text-slate-500 mt-1">EMV L1/L2 contact, NFC contactless, and integrated ESC/POS printer driver.</p>
              </div>
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
                <p className="font-bold text-xs">React Native / Flutter</p>
                <p className="text-[10px] text-slate-500 mt-1">Bridge modules for hybrid merchant applications.</p>
              </div>
              <div className="p-4 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800">
                <p className="font-bold text-xs">JavaScript / TypeScript</p>
                <p className="text-[10px] text-slate-500 mt-1">WebSocket server protocol for local register-to-terminal pairing.</p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
