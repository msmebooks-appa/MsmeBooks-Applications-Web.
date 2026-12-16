import React, { useEffect, useState } from 'react';
import { 
  X, 
  HelpCircle, 
  FileText, 
  ShieldCheck, 
  BookOpen, 
  Terminal, 
  ExternalLink, 
  Check, 
  ChevronRight, 
  Lock, 
  Sparkles,
  PhoneCall,
  Mail,
  MessageCircle,
} from 'lucide-react';
import { OFFICIAL_WHATSAPP_DIGITS } from '../../../../shell/contactConfig';

interface SupportAndDocsModalProps {
  isOpen: boolean;
  onClose: () => void;
  defaultTab?: 'docs' | 'support' | 'legal';
}

export const SupportAndDocsModal: React.FC<SupportAndDocsModalProps> = ({
  isOpen,
  onClose,
  defaultTab = 'docs',
}) => {
  const [activeTab, setActiveTab] = useState<'docs' | 'support' | 'legal'>(defaultTab);

  useEffect(() => {
    if (isOpen) {
      setActiveTab(defaultTab);
    }
  }, [isOpen, defaultTab]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/80 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 animate-fade-in">
      <div className="bg-white rounded-3xl shadow-2xl max-w-4xl w-full max-h-[92vh] flex flex-col overflow-hidden border border-slate-200">
        
        {/* Top Header */}
        <div className="px-6 py-4 bg-slate-900 text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#0F52BA] text-white flex items-center justify-center font-bold">
              <BookOpen className="w-5 h-5 text-[#84CC16]" />
            </div>
            <div>
              <h3 className="font-extrabold text-base text-white">
                MsmeBooks Documentation & Knowledge Base
              </h3>
              <p className="text-xs text-slate-400">
                Installation Guides, Technical References & Ecosystem Policies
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

        {/* Tab Controls */}
        <div className="px-6 bg-slate-50 border-b border-slate-200 flex items-center gap-6 text-xs font-bold text-slate-600 shrink-0">
          <button
            onClick={() => setActiveTab('docs')}
            className={`py-3 border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'docs' ? 'text-[#0F52BA] border-[#0F52BA]' : 'border-transparent hover:text-slate-900'
            }`}
          >
            <BookOpen className="w-4 h-4" />
            <span>Installation & POS Guides</span>
          </button>

          <button
            onClick={() => setActiveTab('support')}
            className={`py-3 border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'support' ? 'text-[#0F52BA] border-[#0F52BA]' : 'border-transparent hover:text-slate-900'
            }`}
          >
            <HelpCircle className="w-4 h-4" />
            <span>Support & Contact Helpdesk</span>
          </button>

          <button
            onClick={() => setActiveTab('legal')}
            className={`py-3 border-b-2 transition-all flex items-center gap-1.5 ${
              activeTab === 'legal' ? 'text-[#0F52BA] border-[#0F52BA]' : 'border-transparent hover:text-slate-900'
            }`}
          >
            <ShieldCheck className="w-4 h-4" />
            <span>Licensing, Terms & Refund Policy</span>
          </button>
        </div>

        {/* Modal Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-6 text-xs text-slate-700 leading-relaxed space-y-6">
          
          {/* TAB 1: DOCS */}
          {activeTab === 'docs' && (
            <div className="space-y-6">
              
              <div className="p-4 bg-blue-50/70 rounded-2xl border border-blue-200 space-y-2">
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-sm text-[#0F52BA]">
                    How 1-Click Installation Works
                  </span>
                  <span className="text-[10px] font-bold px-2 py-0.2 rounded bg-lime-200 text-lime-900 uppercase">
                    Ecosystem Native
                  </span>
                </div>
                <p>
                  Every theme on the MsmeBooks Marketplace is compiled with native connectors to your MsmeBooks Accounting, POS, and Inventory ledgers. When you click <strong>"1-Click Install to My MsmeBooks Account"</strong>:
                </p>
                <ol className="list-decimal pl-5 space-y-1 font-medium text-slate-800">
                  <li>Your workspace tenant token is authenticated securely.</li>
                  <li>The storefront database schemas automatically bind to your product barcode catalog.</li>
                  <li>Real-time stock deduction is enabled (a physical scan at your checkout till immediately updates web stock).</li>
                  <li>Local payment webhooks (Paystack, M-Pesa, Ozow, Fawry) are linked without re-entering API keys.</li>
                </ol>
              </div>

              <div>
                <h4 className="text-sm font-bold text-slate-900 mb-2">
                  Stock Discrepancy Prevention & Barcode Sync
                </h4>
                <p className="text-slate-600">
                  Unlike traditional third-party WordPress or Shopify integrations which rely on delayed polling cron jobs, MsmeBooks uses server-sent events (SSE). When an in-store cashier completes a sale on your physical POS tablet, all online customers browsing your theme see the stock availability updated in milliseconds.
                </p>
              </div>

              <div>
                <h4 className="text-sm font-bold text-slate-900 mb-2">
                  Manual Installation via ZIP Archive
                </h4>
                <p className="text-slate-600 mb-2">
                  If deploying to a custom domain or private server:
                </p>
                <pre className="p-3 bg-slate-900 text-slate-100 rounded-xl font-mono text-[11px] overflow-x-auto">
{`# 1. Extract the downloaded archive
unzip msmebooks-theme-release.zip -d ./my-store

# 2. Bind your MsmeBooks Workspace Key
export MSMEBOOKS_WORKSPACE_KEY="MSME-AURA-9921-XKQ7-LIVE"
export MSMEBOOKS_REGION="west-africa" # or east-africa, south-africa

# 3. Compile and launch storefront
npm install && npm run build && npm run start`}
                </pre>
              </div>

            </div>
          )}

          {/* TAB 2: SUPPORT */}
          {activeTab === 'support' && (
            <div className="space-y-6">
              <div>
                <h4 className="text-sm font-bold text-slate-900">Get Assistance from the Core Team</h4>
                <p className="text-slate-500">
                  Dedicated 24/7 technical support for African merchants, designers, and developers.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-[#0F52BA]" />
                    <span className="font-bold text-slate-900">Developer Helpdesk</span>
                  </div>
                  <p className="text-slate-500">Email our engineering team directly:</p>
                  <a href="mailto:msmesbooks@gmail.com" className="font-bold text-[#0F52BA] hover:underline block font-mono">
                    msmesbooks@gmail.com
                  </a>
                  <p className="text-[11px] text-slate-400">Average response time: &lt; 2 hours</p>
                </div>

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2">
                  <div className="flex items-center gap-2">
                    <PhoneCall className="w-4 h-4 text-emerald-600" />
                    <span className="font-bold text-slate-900">Regional Priority Lines</span>
                  </div>
                  <p className="text-slate-500">Lagos, Nairobi, Johannesburg & Accra:</p>
                  <p className="font-bold text-slate-800 font-mono">+234 (01) MSME-BOOK</p>
                  <p className="text-[11px] text-slate-400">Available Monday – Saturday, 8am – 8pm WAT</p>
                </div>

                <div className="p-4 bg-emerald-50/70 rounded-2xl border border-emerald-200 space-y-2.5">
                  <div className="flex items-center gap-2">
                    <MessageCircle className="w-4 h-4 text-[#16A34A]" />
                    <span className="font-bold text-slate-900">Direct WhatsApp Support</span>
                  </div>
                  <p className="text-slate-600">Instant mobile assistance for store setup &amp; billing:</p>
                  <a
                    href={`https://wa.me/${OFFICIAL_WHATSAPP_DIGITS}?text=${encodeURIComponent(
                      'Hello MsmeBooks Support, I need assistance with a marketplace template.'
                    )}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white font-bold text-xs transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Message on WhatsApp</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                  <p className="text-[11px] text-emerald-800/80">Typical reply under 15 mins</p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: LEGAL & POLICIES */}
          {activeTab === 'legal' && (
            <div className="space-y-6 text-slate-600">
              <div>
                <h4 className="text-sm font-bold text-slate-900 mb-1">
                  1. Digital Product Licensing Policy
                </h4>
                <p className="leading-relaxed">
                  Every template and business document purchased on MsmeBooks Marketplace is granted under either a Single Store License, Multi-Store Agency License, or Official Community License. Licenses allow perpetual commercial deployment on the customer's specified domain or MsmeBooks workspace. Sublicensing or redistribution of raw source code outside the MsmeBooks ecosystem is prohibited.
                </p>
              </div>

              <div>
                <h4 className="text-sm font-bold text-slate-900 mb-1">
                  2. Refund & Technical Guarantee Policy
                </h4>
                <p className="leading-relaxed">
                  We offer a 14-day technical satisfaction guarantee. If a purchased template fails to synchronize with your active MsmeBooks POS, Invoicing, or Inventory module and our support team is unable to resolve the incompatibility within 48 hours, a 100% refund will be issued via the original payment method (Paystack, M-Pesa, Ozow, or Stripe).
                </p>
              </div>

              <div>
                <h4 className="text-sm font-bold text-slate-900 mb-1">
                  3. Multi-Vendor Terms & Payouts
                </h4>
                <p className="leading-relaxed">
                  Verified third-party vendors retain 75% of gross customer payments. The 25% marketplace commission covers local payment processing charges, cloud hosting, and SSL certificates. Payouts are reconciled and released on demand to authorized bank accounts or mobile money accounts.
                </p>
              </div>
            </div>
          )}

        </div>

      </div>
    </div>
  );
};
