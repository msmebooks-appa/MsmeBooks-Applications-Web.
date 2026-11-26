import React, { useState, useRef, useEffect } from 'react';
import {
  Sparkles,
  X,
  Send,
  MapPin,
  DollarSign,
  RotateCcw,
  Bot,
  ChevronDown,
  ChevronUp,
  SlidersHorizontal,
  ExternalLink,
  ShieldCheck,
  Star,
  Check,
  CheckCircle2,
  Calendar,
  Layers,
  ArrowRight,
  Info,
  Maximize2,
  Minimize2,
} from 'lucide-react';
import { MarketplaceApp, WorkspaceProfile } from '../types/marketplace';
import { useCurrency } from '../context/CurrencyContext';
import { useLanguage } from '../context/LanguageContext';
import { DynamicIcon } from './DynamicIcon';
import { queryMarketplaceAssistant, AssistantChatTurn } from '../services/aiAssistantService';

interface MarketplaceAiAssistantProps {
  allApps: MarketplaceApp[];
  installedAppIds: string[];
  workspace: WorkspaceProfile;
  onViewDetails: (app: MarketplaceApp) => void;
  onToggleInstall: (app: MarketplaceApp) => void;
  isOpenExternal?: boolean;
  onCloseExternal?: () => void;
}

const POPULAR_LOCATIONS = [
  { id: 'All', label: 'All Regions (Global)' },
  { id: 'Nigeria', label: 'Nigeria 🇳🇬' },
  { id: 'Kenya', label: 'Kenya 🇰🇪' },
  { id: 'Ghana', label: 'Ghana 🇬🇭' },
  { id: 'South Africa', label: 'South Africa 🇿🇦' },
  { id: 'Egypt', label: 'Egypt 🇪🇬' },
  { id: 'United Kingdom', label: 'United Kingdom 🇬🇧' },
  { id: 'Global', label: 'Worldwide 🌐' },
];

export const MarketplaceAiAssistant: React.FC<MarketplaceAiAssistantProps> = ({
  allApps,
  installedAppIds,
  workspace,
  onViewDetails,
  onToggleInstall,
  isOpenExternal,
  onCloseExternal,
}) => {
  const { currency, currencyInfo, formatMoney, formatAppPrice, getSubscriptionPricing, billingCycle, setBillingCycle } =
    useCurrency();
  const { t } = useLanguage();

  const [isOpenInternal, setIsOpenInternal] = useState(false);
  const isOpen = isOpenExternal !== undefined ? isOpenExternal : isOpenInternal;
  const setIsOpen = (open: boolean) => {
    if (onCloseExternal && !open) {
      onCloseExternal();
    }
    setIsOpenInternal(open);
  };

  // Filter configuration
  const [selectedLocation, setSelectedLocation] = useState<string>('All');
  const [selectedBudgetTier, setSelectedBudgetTier] = useState<number | null>(null);
  const [showFilterBar, setShowFilterBar] = useState(false);

  // Chat message state
  const [inputMessage, setInputMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Starter quick questions
  const samplePrompts = [
    {
      label: 'Retail store in Lagos needing POS & barcode cashier',
      query: 'I run a retail supermarket with 2 branches in Lagos, Nigeria. I need a fast POS cashier terminal and barcode inventory management with a moderate budget.',
      location: 'Nigeria',
    },
    {
      label: 'Kenya business looking for M-Pesa & WhatsApp receipts',
      query: 'We are a wholesale distributor in Nairobi, Kenya. We need M-Pesa automated bank reconciliation and instant WhatsApp PDF invoices.',
      location: 'Kenya',
    },
    {
      label: 'Pharmacy tracking drug batch expiry dates',
      query: 'I manage a pharmacy and clinic. I need inventory software with batch tracking and expiry date alerts to comply with healthcare audits.',
      location: 'All',
    },
    {
      label: 'Free bookkeeping tools for early-stage startup',
      query: 'What free or included tools can I connect right now for basic invoicing, general ledger, and cash-flow reports without paying a monthly fee?',
      location: 'All',
    },
    {
      label: 'South Africa multi-currency payroll & PAYE tax',
      query: 'We have 15 staff members in Johannesburg, South Africa. Need automated PAYE payroll, UIF computations, and employee pay slips.',
      location: 'South Africa',
    },
  ];

  const [messages, setMessages] = useState<AssistantChatTurn[]>([
    {
      id: 'welcome-msg',
      role: 'assistant',
      text: `Hello! I'm your **MsmeBooks Marketplace AI Consultant**.\n\nTell me about your business type, operational goals, budget limit, and location, and I will recommend the exact verified apps, payment rails, and modular add-ons that fit your setup.`,
      timestamp: 'Just now',
    },
  ]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      setTimeout(() => inputRef.current?.focus(), 150);
    }
  }, [isOpen, messages, isLoading]);

  const handleSend = async (textOverride?: string) => {
    const text = (textOverride || inputMessage).trim();
    if (!text || isLoading) return;

    const userTurn: AssistantChatTurn = {
      id: `user-${Date.now()}`,
      role: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      filtersUsed: {
        location: selectedLocation,
        budget: selectedBudgetTier,
        currency,
        billingCycle,
      },
    };

    setMessages((prev) => [...prev, userTurn]);
    setInputMessage('');
    setIsLoading(true);

    try {
      const history = messages
        .filter((m) => m.id !== 'welcome-msg')
        .map((m) => ({
          role: (m.role === 'user' ? 'user' : 'model') as 'user' | 'model',
          text: m.text,
        }));

      const result = await queryMarketplaceAssistant({
        message: text,
        history,
        location: selectedLocation,
        budget: selectedBudgetTier,
        currency,
        billingCycle,
        allApps,
      });

      const assistantTurn: AssistantChatTurn = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        text: result.reply,
        recommendedApps: result.recommendedApps,
        source: result.source,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        filtersUsed: {
          location: selectedLocation,
          budget: selectedBudgetTier,
          currency,
          billingCycle,
        },
      };

      setMessages((prev) => [...prev, assistantTurn]);
    } catch (err) {
      console.error('Error in assistant query:', err);
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text: 'I encountered an issue processing your consultation. Please check your connection or try another business query.',
          timestamp: 'Just now',
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClearHistory = () => {
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: 'assistant',
        text: `Consultation reset. How can I help you discover and configure tools for **${workspace.companyName}**?`,
        timestamp: 'Just now',
      },
    ]);
  };

  const handleStarterPromptClick = (prompt: { query: string; location?: string }) => {
    if (prompt.location) {
      setSelectedLocation(prompt.location);
    }
    handleSend(prompt.query);
  };

  // Dynamic budget options based on current currency
  const budgetOptions = [
    { label: 'Any Budget', value: null },
    { label: 'Free Only', value: 0 },
    { label: `< ${currencyInfo.symbol}${convertAmount(10000).toLocaleString('en-US', { maximumFractionDigits: 0 })}`, value: convertAmount(10000) },
    { label: `< ${currencyInfo.symbol}${convertAmount(25000).toLocaleString('en-US', { maximumFractionDigits: 0 })}`, value: convertAmount(25000) },
    { label: `< ${currencyInfo.symbol}${convertAmount(50000).toLocaleString('en-US', { maximumFractionDigits: 0 })}`, value: convertAmount(50000) },
  ];

  function convertAmount(amountNGN: number): number {
    return Math.round(amountNGN * currencyInfo.rateToNGN);
  }

  return (
    <>
      {/* Floating Action Trigger Button (Bottom Right) */}
      {!isOpen && (
        <div className="fixed bottom-6 right-6 z-40 flex items-center gap-2">
          <button
            onClick={() => setIsOpen(true)}
            className="flex items-center gap-2.5 px-4 py-3 bg-gradient-to-r from-[#0A58CA] via-[#084298] to-[#0B1B3D] text-white rounded-full shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 transition-all duration-200 border-2 border-white/25 group"
            title="Ask Marketplace AI Assistant"
            aria-label="Open Marketplace AI Assistant Dialog"
          >
            <div className="relative">
              <Sparkles className="w-5 h-5 text-[#84CC16] animate-pulse" />
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#84CC16] ring-2 ring-[#0A58CA]" />
            </div>
            <div className="text-left hidden sm:block">
              <div className="flex items-center gap-1.5">
                <p className="text-xs font-bold leading-none text-white">Ask Marketplace AI</p>
                <span className="bg-[#84CC16] text-slate-950 text-[9px] font-black px-1 rounded-sm uppercase tracking-wider">
                  Smart Match
                </span>
              </div>
              <p className="text-[10px] text-blue-200 leading-tight mt-0.5">
                Needs · Budget · Location
              </p>
            </div>
          </button>
        </div>
      )}

      {/* Floating Assistant Dialog Window */}
      {isOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="ai-assistant-heading"
          className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-50 w-[calc(100vw-2rem)] sm:w-[480px] md:w-[540px] h-[640px] max-h-[90vh] bg-white dark:bg-[#080E20] border border-slate-200 dark:border-slate-800 rounded-2xl shadow-2xl flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200"
        >
          {/* Header */}
          <div className="p-3.5 sm:p-4 bg-gradient-to-r from-[#0A58CA] via-[#0948A8] to-[#06245C] text-white flex items-center justify-between shrink-0 shadow-xs">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 shrink-0">
                <Sparkles className="w-5 h-5 text-[#84CC16]" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 id="ai-assistant-heading" className="text-sm font-bold text-white truncate">
                    Marketplace AI Assistant
                  </h3>
                  <span className="bg-[#84CC16] text-slate-950 font-black text-[9px] px-1.5 py-0.2 rounded-full uppercase tracking-wider">
                    Gemini 3.8
                  </span>
                </div>
                <p className="text-[11px] text-blue-100 truncate">
                  Personalized matching by business need, budget & location
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setShowFilterBar(!showFilterBar)}
                className={`p-1.5 rounded-lg transition-colors ${
                  showFilterBar
                    ? 'bg-white/25 text-[#84CC16]'
                    : 'text-white/80 hover:text-white hover:bg-white/10'
                }`}
                title="Toggle Location & Budget Requirements"
                aria-label="Toggle Requirements Filters"
              >
                <SlidersHorizontal className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={handleClearHistory}
                className="p-1.5 text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                title="Reset conversation"
                aria-label="Reset conversation"
              >
                <RotateCcw className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                title="Close AI Assistant"
                aria-label="Close AI Assistant"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Active Constraints Summary Strip */}
          <div className="px-3.5 py-2 bg-slate-50 dark:bg-[#0B152B] border-b border-slate-200/90 dark:border-slate-800 flex items-center justify-between text-xs text-slate-600 dark:text-slate-300 overflow-x-auto shrink-0 gap-2">
            <div className="flex items-center gap-1.5 flex-wrap">
              {/* Location Badge */}
              <button
                onClick={() => setShowFilterBar(true)}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white dark:bg-[#132345] border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-800 dark:text-slate-200 hover:border-[#0A58CA]"
              >
                <MapPin className="w-3 h-3 text-[#0A58CA] dark:text-[#84CC16]" />
                <span>{selectedLocation === 'All' ? 'All Regions' : selectedLocation}</span>
              </button>

              {/* Budget Badge */}
              <button
                onClick={() => setShowFilterBar(true)}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white dark:bg-[#132345] border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-800 dark:text-slate-200 hover:border-[#0A58CA]"
              >
                <DollarSign className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                <span>
                  {selectedBudgetTier === null
                    ? 'Any Budget'
                    : selectedBudgetTier === 0
                    ? 'Free Only'
                    : `< ${currencyInfo.symbol}${selectedBudgetTier.toLocaleString()}`}
                </span>
              </button>

              {/* Cadence Badge */}
              <button
                onClick={() => setBillingCycle(billingCycle === 'monthly' ? 'yearly' : 'monthly')}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-white dark:bg-[#132345] border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-800 dark:text-slate-200 hover:border-[#0A58CA]"
                title="Click to toggle billing cycle"
              >
                <Calendar className="w-3 h-3 text-blue-500" />
                <span className="capitalize">{billingCycle}</span>
                {billingCycle === 'yearly' && (
                  <span className="bg-[#84CC16] text-slate-950 font-black text-[9px] px-1 rounded-xs">
                    -20%
                  </span>
                )}
              </button>
            </div>

            <button
              onClick={() => setShowFilterBar(!showFilterBar)}
              className="text-[11px] text-[#0A58CA] dark:text-[#84CC16] font-semibold hover:underline shrink-0"
            >
              {showFilterBar ? 'Hide Constraints' : 'Edit Constraints'}
            </button>
          </div>

          {/* Collapsible Requirements Filter Drawer */}
          {showFilterBar && (
            <div className="p-3.5 bg-slate-100/80 dark:bg-[#0D182E] border-b border-slate-200 dark:border-slate-800 space-y-3 text-xs shrink-0 animate-in fade-in duration-150">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {/* Location Requirement */}
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1.5 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-[#0A58CA] dark:text-[#84CC16]" />
                    <span>Business Location</span>
                  </label>
                  <select
                    value={selectedLocation}
                    onChange={(e) => setSelectedLocation(e.target.value)}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#132345] text-slate-800 dark:text-white font-medium outline-none text-xs"
                  >
                    {POPULAR_LOCATIONS.map((loc) => (
                      <option key={loc.id} value={loc.id} className="dark:bg-[#132345]">
                        {loc.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Budget Limit in Active Currency */}
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1.5 flex items-center gap-1">
                    <DollarSign className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>Monthly Budget ({currency})</span>
                  </label>
                  <select
                    value={selectedBudgetTier === null ? 'any' : selectedBudgetTier}
                    onChange={(e) => {
                      const val = e.target.value;
                      setSelectedBudgetTier(val === 'any' ? null : Number(val));
                    }}
                    className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-[#132345] text-slate-800 dark:text-white font-medium outline-none text-xs"
                  >
                    {budgetOptions.map((opt, i) => (
                      <option key={i} value={opt.value === null ? 'any' : opt.value} className="dark:bg-[#132345]">
                        {opt.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400 pt-1">
                <span>Apps will be filtered to match your selected location and budget.</span>
                <button
                  type="button"
                  onClick={() => {
                    setSelectedLocation('All');
                    setSelectedBudgetTier(null);
                  }}
                  className="text-xs text-rose-600 dark:text-rose-400 font-semibold hover:underline"
                >
                  Reset constraints
                </button>
              </div>
            </div>
          )}

          {/* Chat Messages Stream */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-slate-50/50 dark:bg-[#070D1D]">
            {messages.map((turn) => {
              const isUser = turn.role === 'user';

              return (
                <div
                  key={turn.id}
                  className={`flex flex-col ${isUser ? 'items-end' : 'items-start'} max-w-full`}
                >
                  <div
                    className={`rounded-2xl p-3.5 sm:p-4 text-xs sm:text-sm leading-relaxed max-w-[92%] sm:max-w-[85%] ${
                      isUser
                        ? 'bg-[#0A58CA] text-white rounded-br-xs shadow-md'
                        : 'bg-white dark:bg-[#0F1B33] text-slate-800 dark:text-slate-200 border border-slate-200/90 dark:border-slate-800/90 rounded-bl-xs shadow-sm'
                    }`}
                  >
                    {/* Role header */}
                    <div className="flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider mb-1.5 opacity-80">
                      {isUser ? (
                        <span>You</span>
                      ) : (
                        <div className="flex items-center gap-1 text-[#0A58CA] dark:text-[#84CC16]">
                          <Bot className="w-3 h-3" />
                          <span>MsmeBooks AI Matcher</span>
                        </div>
                      )}
                      <span>·</span>
                      <span className="font-normal lowercase">{turn.timestamp}</span>
                    </div>

                    {/* Text Body */}
                    <div className="whitespace-pre-line leading-relaxed">
                      {turn.text}
                    </div>

                    {/* Embedded Recommended Apps Cards */}
                    {turn.recommendedApps && turn.recommendedApps.length > 0 && (
                      <div className="mt-4 pt-3.5 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                        <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 dark:text-slate-400">
                          <span className="flex items-center gap-1">
                            <Layers className="w-3.5 h-3.5 text-[#0A58CA] dark:text-[#84CC16]" />
                            Recommended Tools ({turn.recommendedApps.length})
                          </span>
                          <span className="text-[10px] text-emerald-700 dark:text-[#84CC16]">
                            Verified Compatible
                          </span>
                        </div>

                        <div className="space-y-2">
                          {turn.recommendedApps.map((app) => {
                            const isInstalled = installedAppIds.includes(app.id);
                            const pricingDetails = getSubscriptionPricing(app.pricing);

                            return (
                              <div
                                key={app.id}
                                className="p-3 bg-slate-50 dark:bg-[#132345]/90 rounded-xl border border-slate-200/90 dark:border-slate-700 hover:border-[#0A58CA] transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 group"
                              >
                                <div className="flex items-start gap-2.5 min-w-0">
                                  <div className="w-9 h-9 rounded-lg bg-white dark:bg-[#0F1B33] border border-slate-200 dark:border-slate-700 p-1.5 flex items-center justify-center shrink-0">
                                    <DynamicIcon name={app.iconName} className="w-5 h-5" />
                                  </div>

                                  <div className="min-w-0">
                                    <div className="flex items-center gap-1.5 flex-wrap">
                                      <h4 className="font-bold text-slate-900 dark:text-white group-hover:text-[#0A58CA] dark:group-hover:text-[#84CC16] text-xs sm:text-sm truncate">
                                        {app.name}
                                      </h4>
                                      {app.developer.verified && (
                                        <span title="Verified Certified Developer">
                                          <ShieldCheck className="w-3.5 h-3.5 text-[#84CC16] shrink-0" />
                                        </span>
                                      )}
                                    </div>

                                    <p className="text-[11px] text-slate-500 dark:text-slate-400 line-clamp-1 mt-0.5">
                                      {app.tagline}
                                    </p>

                                    {/* Meta pills: Price, Region, Rating */}
                                    <div className="flex items-center gap-2 mt-1 flex-wrap text-[10px]">
                                      <span className="font-extrabold text-slate-900 dark:text-white">
                                        {pricingDetails.displayPrice}
                                      </span>
                                      {pricingDetails.isDiscounted && (
                                        <span className="text-[9px] font-black uppercase text-emerald-700 dark:text-[#84CC16] bg-emerald-50 dark:bg-emerald-950/80 px-1 rounded">
                                          -20%
                                        </span>
                                      )}
                                      <span className="text-slate-300 dark:text-slate-600">·</span>
                                      <span className="text-slate-500 dark:text-slate-400 truncate max-w-[120px]">
                                        {app.supportedRegions.slice(0, 2).join(', ')}
                                      </span>
                                      {app.rating && (
                                        <>
                                          <span className="text-slate-300 dark:text-slate-600">·</span>
                                          <span className="flex items-center gap-0.5 text-amber-500 font-bold">
                                            <Star className="w-2.5 h-2.5 fill-amber-400" />
                                            <span>{app.rating.toFixed(1)}</span>
                                          </span>
                                        </>
                                      )}
                                    </div>
                                  </div>
                                </div>

                                {/* Action Buttons */}
                                <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
                                  <button
                                    type="button"
                                    onClick={() => onViewDetails(app)}
                                    className="px-2.5 py-1 text-xs font-semibold text-slate-700 dark:text-slate-200 bg-white dark:bg-[#0F1B33] hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 rounded-lg transition-colors"
                                  >
                                    Details
                                  </button>

                                  <button
                                    type="button"
                                    onClick={() => onToggleInstall(app)}
                                    className={`px-3 py-1 text-xs font-semibold rounded-lg transition-all inline-flex items-center gap-1 ${
                                      isInstalled
                                        ? 'bg-emerald-50 dark:bg-emerald-950/70 text-emerald-800 dark:text-emerald-300 border border-emerald-300 dark:border-emerald-700'
                                        : 'bg-[#0A58CA] text-white hover:bg-[#07419A]'
                                    }`}
                                  >
                                    {isInstalled ? (
                                      <>
                                        <Check className="w-3 h-3 text-emerald-600 dark:text-emerald-400" />
                                        <span>Connected</span>
                                      </>
                                    ) : (
                                      <span>Connect</span>
                                    )}
                                  </button>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}

            {/* Typing Indicator */}
            {isLoading && (
              <div className="flex items-start gap-2 max-w-[80%]">
                <div className="w-7 h-7 rounded-lg bg-blue-50 dark:bg-[#132345] border border-blue-200 dark:border-slate-700 flex items-center justify-center shrink-0 mt-1">
                  <Sparkles className="w-4 h-4 text-[#0A58CA] dark:text-[#84CC16] animate-spin" />
                </div>
                <div className="bg-white dark:bg-[#0F1B33] border border-slate-200/90 dark:border-slate-800 p-3.5 rounded-2xl rounded-bl-xs shadow-xs text-xs">
                  <div className="flex items-center gap-1.5 text-slate-500 dark:text-slate-400">
                    <span className="w-2 h-2 rounded-full bg-[#0A58CA] dark:bg-[#84CC16] animate-ping" />
                    <span className="font-medium">
                      Consulting MsmeBooks catalog for {selectedLocation !== 'All' ? selectedLocation : 'global'} businesses...
                    </span>
                  </div>
                </div>
              </div>
            )}

            <div ref={messagesEndRef} />
          </div>

          {/* Suggested Starter Chips */}
          {messages.length <= 2 && (
            <div className="p-3 bg-white dark:bg-[#0B152B] border-t border-slate-200/80 dark:border-slate-800 shrink-0">
              <span className="text-[11px] font-bold text-slate-400 dark:text-slate-500 block mb-1.5 uppercase tracking-wider">
                Try a quick scenario:
              </span>
              <div className="flex flex-wrap gap-1.5">
                {samplePrompts.map((p, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleStarterPromptClick(p)}
                    className="text-left text-[11px] px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-blue-50 dark:bg-[#132345] dark:hover:bg-[#192f5d] text-slate-700 hover:text-[#0A58CA] dark:text-slate-300 dark:hover:text-[#84CC16] border border-slate-200 dark:border-slate-700 transition-colors"
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Input & Action Bar */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="p-3 bg-white dark:bg-[#0B152B] border-t border-slate-200 dark:border-slate-800 flex items-center gap-2 shrink-0"
          >
            <input
              ref={inputRef}
              type="text"
              value={inputMessage}
              onChange={(e) => setInputMessage(e.target.value)}
              placeholder="e.g., Pharmacy in Lagos needing POS & WhatsApp receipts under ₦15,000..."
              disabled={isLoading}
              className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-[#132345] text-slate-900 dark:text-white placeholder:text-slate-400 text-xs sm:text-sm outline-none focus:border-[#0A58CA] dark:focus:border-[#84CC16] transition-colors"
            />

            <button
              type="submit"
              disabled={!inputMessage.trim() || isLoading}
              className="px-4 py-2.5 bg-[#0A58CA] hover:bg-[#07419A] active:bg-[#053275] disabled:opacity-50 text-white rounded-xl font-bold text-xs flex items-center gap-1.5 transition-all shadow-xs shrink-0"
              aria-label="Send message to AI assistant"
            >
              <Send className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Ask AI</span>
            </button>
          </form>
        </div>
      )}
    </>
  );
};
