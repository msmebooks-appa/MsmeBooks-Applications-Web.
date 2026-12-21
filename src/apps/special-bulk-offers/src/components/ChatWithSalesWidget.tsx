import React, { useState, useEffect, useRef } from 'react';
import { useMsmeBooks } from '../context/MsmeBooksContext';
import { formatCurrencyFromNGN, getTierForCount, getPaidAddonCount } from '../utils/pricingEngine';
import {
  X, Send, Phone, ArrowRight, Sparkles, ShoppingBag,
  MessageSquare, PhoneCall, Bot, Check, Plus, Layers,
  Building2, Users, Sliders, ChevronDown, ChevronUp,
  Wand2
} from 'lucide-react';

import {
  BUSINESS_SIZE_OPTIONS,
  BusinessSizeId,
  INDUSTRY_OPTIONS,
  SalesRecommendationPayload,
  fetchAiSalesRecommendation
} from '../utils/aiSalesAdvisor';

interface ChatMessage {
  id: string;
  sender: 'assistant' | 'user';
  text: string;
  timestamp: string;
  recommendation?: SalesRecommendationPayload;
}

const STARTER_PROMPTS = [
  'Best stack for a 3-branch supermarket with 18 staff',
  'Which plan & add-ons fit a pharmacy with expiry alerts?',
  'We manufacture products with 35 employees — what do we need?'
];

export const ChatWithSalesWidget: React.FC = () => {
  const {
    isChatOpen,
    setIsChatOpen,
    isOnboardingOpen,
    modules,
    bulkTiers,
    selectedModuleIds,
    toggleModule,
    selectMultipleModules,
    setPackageBuilder,
    setIsCheckoutOpen,
    setIsQuoteModalOpen,
    selectedCurrency,
    billingCycle,
    preseededExpertModule,
    clearPreseededExpertModule
  } = useMsmeBooks();

  const [selectedSizeId, setSelectedSizeId] = useState<BusinessSizeId>('small');
  const [selectedIndustry, setSelectedIndustry] = useState<string>('Retail & Supermarket');
  const [isProfilerOpen, setIsProfilerOpen] = useState<boolean>(true);
  const [isCallbackView, setIsCallbackView] = useState<boolean>(false);

  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: 'msg-welcome',
      sender: 'assistant',
      text: "Hello! I'm your MsmeBooks AI Sales Assistant. Select your business size and industry above—or tell me about your operations below—and I'll recommend the right product tier and add-on modules with bulk savings.",
      timestamp: 'Just now'
    }
  ]);

  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showTeaser, setShowTeaser] = useState(false);
  const [hasInteracted, setHasInteracted] = useState(false);
  const [callbackName, setCallbackName] = useState('');
  const [callbackPhone, setCallbackPhone] = useState('');
  const [callbackSubmitted, setCallbackSubmitted] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const timer = setTimeout(() => {
      // Phones: no auto teaser bubble; it would cover the page content.
      if (window.matchMedia('(max-width: 639px)').matches) return;
      if (!isChatOpen && !isOnboardingOpen && !hasInteracted) {
        setShowTeaser(true);
      }
    }, 4500);
    return () => clearTimeout(timer);
  }, [isChatOpen, isOnboardingOpen, hasInteracted]);

  useEffect(() => {
    if (isChatOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isLoading, isChatOpen]);

  useEffect(() => {
    if (isChatOpen) {
      setShowTeaser(false);
      setHasInteracted(true);
      setTimeout(() => {
        inputRef.current?.focus();
      }, 200);
    }
  }, [isChatOpen]);

  useEffect(() => {
    if (isChatOpen && preseededExpertModule) {
      const modulePrompt = `Can you advise how ${preseededExpertModule} fits our setup and pricing?`;
      clearPreseededExpertModule();
      setMessages((prev) => [
        ...prev,
        {
          id: `msg-user-${Date.now()}`,
          sender: 'user',
          text: modulePrompt,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
      requestAiRecommendation(modulePrompt, true);
    }
  }, [isChatOpen, preseededExpertModule]);

  const activeSizeConfig =
    BUSINESS_SIZE_OPTIONS.find((s) => s.id === selectedSizeId) || BUSINESS_SIZE_OPTIONS[1];

  const requestAiRecommendation = async (customMessage: string, collapseProfilerAfter = false) => {
    if (isLoading) return;
    setIsLoading(true);

    try {
      const { recommendation: rec } = await fetchAiSalesRecommendation({
        message: customMessage,
        businessSize: activeSizeConfig.label,
        sizeId: activeSizeConfig.id,
        industry: selectedIndustry,
        employeesCount: activeSizeConfig.users,
        branchesCount: activeSizeConfig.branches,
        warehousesCount: activeSizeConfig.warehouses,
        currentModuleIds: selectedModuleIds,
        modules,
        currencyCode: selectedCurrency.code,
        conversationHistory: messages.slice(-6).map((m) => ({
          sender: m.sender === 'assistant' ? 'assistant' : 'user',
          text: m.text
        }))
      });

      setMessages((prev) => [
        ...prev,
        {
          id: `msg-ai-${Date.now()}`,
          sender: 'assistant',
          text: rec.reply,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          recommendation: rec
        }
      ]);

      if (collapseProfilerAfter) {
        setIsProfilerOpen(false);
      }
    } finally {
      setIsLoading(false);
    }
  };

  const handleAnalyzeProfile = () => {
    const promptText = `Recommend product plan & add-on modules for a ${activeSizeConfig.label} business in ${selectedIndustry}.`;
    setMessages((prev) => [
      ...prev,
      {
        id: `msg-user-${Date.now()}`,
        sender: 'user',
        text: `${activeSizeConfig.label} · ${selectedIndustry}`,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);
    requestAiRecommendation(promptText, true);
  };

  const handleSendMessage = (e?: React.FormEvent, overridePrompt?: string) => {
    if (e) e.preventDefault();
    const userText = (overridePrompt ?? inputText).trim();
    if (!userText || isLoading) return;

    if (!overridePrompt) setInputText('');

    setMessages((prev) => [
      ...prev,
      {
        id: `msg-user-${Date.now()}`,
        sender: 'user',
        text: userText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      }
    ]);

    requestAiRecommendation(userText, false);
  };

  const handleApplyBundleToCart = (rec: SalesRecommendationPayload) => {
    const ids = rec.recommendedModules.map((m) => m.moduleId);
    if (ids.length > 0) {
      selectMultipleModules(ids);
      setIsChatOpen(false);
      setIsCheckoutOpen(true);
    }
  };

  const handlePreviewInBuilder = (rec: SalesRecommendationPayload) => {
    const ids = rec.recommendedModules.map((m) => m.moduleId);
    if (ids.length > 0) {
      selectMultipleModules(ids);
    }
    setPackageBuilder((prev) => ({
      ...prev,
      businessType: selectedIndustry,
      users: rec.suggestedScale.users || prev.users,
      branches: rec.suggestedScale.branches || prev.branches,
      warehouses: rec.suggestedScale.warehouses || prev.warehouses
    }));
    setIsChatOpen(false);
    const el = document.getElementById('package-builder');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const handleCallbackSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!callbackPhone.trim()) return;

    setCallbackSubmitted(true);
    setTimeout(() => {
      setMessages((prev) => [
        ...prev,
        {
          id: `msg-callback-${Date.now()}`,
          sender: 'assistant',
          text: `Callback logged for ${callbackName || 'your team'} at ${callbackPhone}. An MsmeBooks solutions advisor will reach out within 15 minutes.`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }
      ]);
      setIsCallbackView(false);
      setCallbackSubmitted(false);
      setCallbackName('');
      setCallbackPhone('');
    }, 900);
  };

  const whatsappMessage = encodeURIComponent(
    `Hello MsmeBooks Sales! I need product & add-on advice for a ${activeSizeConfig.label} business in ${selectedIndustry}.`
  );
  const whatsappUrl = `https://wa.me/2349052446787?text=${whatsappMessage}`;

  return (
    <>
      {/* Floating Trigger Button (Bottom-Right) */}
      <div className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-40 flex flex-col items-end pointer-events-auto">
        {!isChatOpen && showTeaser && (
          <div className="mb-3 max-w-xs bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 p-3.5 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-800 text-xs animate-fade-in relative">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setShowTeaser(false);
              }}
              className="absolute top-2 right-2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 p-0.5 cursor-pointer"
              aria-label="Dismiss AI assistant preview"
            >
              <X className="w-3.5 h-3.5" />
            </button>

            <div className="flex items-start gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-blue-700 text-lime-400 font-bold flex items-center justify-center shrink-0 border border-blue-600">
                <Bot className="w-4 h-4" />
              </div>
              <div className="pr-3">
                <div className="font-bold text-[11px] text-blue-900 dark:text-lime-400 flex items-center gap-1">
                  <span>AI Sales Assistant</span>
                  <span className="w-1.5 h-1.5 rounded-full bg-lime-500 animate-pulse" />
                </div>
                <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-0.5 leading-snug">
                  Tell me your business size & industry—I&apos;ll recommend the ideal plan &amp; add-on modules.
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsChatOpen(true)}
              className="mt-2.5 w-full py-1.5 px-2 rounded-lg bg-blue-700 hover:bg-blue-800 text-white font-bold text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
            >
              <Sparkles className="w-3 h-3 text-lime-400" />
              <span>Get Module Recommendations</span>
              <ArrowRight className="w-3 h-3" />
            </button>
          </div>
        )}

        <button
          type="button"
          onClick={() => {
            setIsChatOpen(!isChatOpen);
            setShowTeaser(false);
            setHasInteracted(true);
          }}
          className={`group flex items-center gap-2.5 px-4 py-3 rounded-full shadow-2xl transition-all duration-300 cursor-pointer transform hover:scale-105 active:scale-95 ${
            isChatOpen
              ? 'bg-slate-900 dark:bg-slate-800 text-white border border-slate-700'
              : 'bg-blue-700 hover:bg-blue-800 text-white border-2 border-lime-400/80'
          }`}
          aria-label={isChatOpen ? 'Close AI Sales Assistant' : 'Open AI Sales Assistant'}
        >
          {isChatOpen ? (
            <>
              <X className="w-5 h-5 text-white" />
              <span className="text-xs font-bold">Close Assistant</span>
            </>
          ) : (
            <>
              <div className="relative">
                <div className="w-8 h-8 rounded-full bg-blue-900 text-lime-400 flex items-center justify-center border border-lime-400">
                  <Bot className="w-4 h-4" />
                </div>
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full bg-lime-400 border-2 border-blue-700 animate-pulse" />
              </div>

              <div className="text-left hidden xs:block">
                <div className="text-xs font-black tracking-tight leading-none text-white flex items-center gap-1">
                  <span>AI Sales Assistant</span>
                  <Sparkles className="w-3 h-3 text-lime-300" />
                </div>
                <div className="text-[10px] text-lime-300 font-medium leading-none mt-1">
                  Plan &amp; Module Advisor
                </div>
              </div>

              <Sparkles className="w-5 h-5 text-lime-400 xs:hidden" />
            </>
          )}
        </button>
      </div>

      {/* AI Sales Assistant Drawer */}
      {isChatOpen && (
        <div className="fixed bottom-20 right-4 sm:bottom-22 sm:right-6 z-40 w-[calc(100vw-2rem)] sm:w-[460px] max-h-[80dvh] h-[640px] bg-white dark:bg-slate-900 rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden animate-fade-in transition-colors duration-200">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-950 via-blue-900 to-slate-900 text-white p-4 flex items-center justify-between border-b border-blue-800/60 shrink-0">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-10 h-10 rounded-xl bg-blue-800 text-lime-400 flex items-center justify-center border-2 border-lime-400/90 shadow-md">
                  <Bot className="w-5 h-5" />
                </div>
                <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 rounded-full bg-lime-400 border-2 border-blue-950" />
              </div>

              <div>
                <div className="flex items-center gap-1.5">
                  <h3 className="text-sm font-extrabold text-white leading-tight">
                    MsmeBooks AI Sales Assistant
                  </h3>
                  <span className="text-[9px] uppercase font-bold tracking-wider px-1.5 py-0.5 rounded bg-lime-400 text-slate-950">
                    AI
                  </span>
                </div>
                <p className="text-[11px] text-blue-200 leading-tight mt-0.5">
                  Tailored Plans &amp; Add-On Bundles by Size &amp; Industry
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="p-1.5 rounded-lg text-emerald-400 hover:text-emerald-300 hover:bg-blue-800/80 transition-colors"
                title="Chat on WhatsApp"
                aria-label="Continue on WhatsApp"
              >
                <MessageSquare className="w-4 h-4" />
              </a>
              <a
                href="tel:+2349158482622"
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-blue-800/80 transition-colors"
                title="Call +234 915 848 2622"
                aria-label="Call sales hotline"
              >
                <Phone className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={() => setIsChatOpen(false)}
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-blue-800/80 transition-colors cursor-pointer"
                aria-label="Close AI Sales Assistant"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Context Bar + Mode Switch */}
          <div className="bg-blue-50 dark:bg-blue-950/60 border-b border-blue-100 dark:border-blue-900/60 px-4 py-2 flex items-center justify-between text-xs shrink-0">
            <div className="flex items-center gap-2 text-blue-900 dark:text-blue-200 truncate">
              <ShoppingBag className="w-3.5 h-3.5 text-blue-700 dark:text-lime-400 shrink-0" />
              <span className="font-semibold truncate">
                {selectedModuleIds.length === 0
                  ? 'No modules selected yet'
                  : `${selectedModuleIds.length} module${selectedModuleIds.length > 1 ? 's' : ''} in bundle · ${billingCycle}`}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0 ml-2">
              {!isCallbackView && (
                <button
                  type="button"
                  onClick={() => setIsProfilerOpen(!isProfilerOpen)}
                  className="text-[11px] font-bold text-slate-600 dark:text-slate-300 hover:text-blue-700 dark:hover:text-lime-400 flex items-center gap-1 cursor-pointer"
                >
                  <Sliders className="w-3 h-3" />
                  <span>Profile</span>
                  {isProfilerOpen ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
                </button>
              )}
              <span className="text-slate-300 dark:text-slate-700">·</span>
              <button
                type="button"
                onClick={() => setIsCallbackView(!isCallbackView)}
                className="text-[11px] font-bold text-blue-700 dark:text-lime-400 hover:underline flex items-center gap-1 cursor-pointer"
              >
                <PhoneCall className="w-3 h-3" />
                <span>{isCallbackView ? 'AI Advisor' : 'Callback'}</span>
              </button>
            </div>
          </div>

          {isCallbackView ? (
            /* Callback Form View */
            <div className="flex-1 p-5 overflow-y-auto space-y-4 bg-slate-50 dark:bg-slate-900 text-xs">
              <div className="text-center max-w-xs mx-auto pt-2">
                <div className="w-10 h-10 rounded-2xl bg-blue-100 dark:bg-blue-950 text-blue-700 dark:text-lime-400 flex items-center justify-center mx-auto mb-2">
                  <PhoneCall className="w-5 h-5" />
                </div>
                <h4 className="text-sm font-bold text-slate-900 dark:text-white">
                  Request Human Advisor Callback
                </h4>
                <p className="text-[11px] text-slate-500 dark:text-slate-400 mt-1">
                  Leave your number and an MsmeBooks deployment specialist will call you within 15 minutes.
                </p>
              </div>

              <form onSubmit={handleCallbackSubmit} className="space-y-3 pt-2">
                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Name or Company
                  </label>
                  <input
                    type="text"
                    required
                    value={callbackName}
                    onChange={(e) => setCallbackName(e.target.value)}
                    placeholder="e.g. Amina Bello (Kano Foods Ltd)"
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-hidden focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                    Phone / WhatsApp Number
                  </label>
                  <input
                    type="tel"
                    required
                    value={callbackPhone}
                    onChange={(e) => setCallbackPhone(e.target.value)}
                    placeholder="+234 800 000 0000"
                    className="w-full px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white focus:outline-hidden focus:border-blue-500 font-mono"
                  />
                </div>

                <button
                  type="submit"
                  disabled={callbackSubmitted}
                  className="w-full py-2.5 rounded-xl bg-lime-400 hover:bg-lime-300 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                >
                  {callbackSubmitted ? (
                    <>
                      <Check className="w-4 h-4 stroke-[3]" />
                      <span>Callback Scheduled!</span>
                    </>
                  ) : (
                    <>
                      <PhoneCall className="w-3.5 h-3.5" />
                      <span>Schedule Instant Callback</span>
                    </>
                  )}
                </button>
              </form>

              <div className="pt-2 text-center text-[11px] text-slate-500 dark:text-slate-400">
                Or{' '}
                <button
                  type="button"
                  onClick={() => {
                    setIsChatOpen(false);
                    setIsQuoteModalOpen(true);
                  }}
                  className="text-blue-700 dark:text-lime-400 font-bold underline cursor-pointer"
                >
                  submit a full Custom Enterprise Quote
                </button>
              </div>
            </div>
          ) : (
            <>
              {/* Business Size & Industry Interactive Profiler */}
              {isProfilerOpen && (
                <div className="p-3.5 bg-slate-50 dark:bg-slate-950/80 border-b border-slate-200 dark:border-slate-800 space-y-2.5 shrink-0">
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 flex items-center gap-1">
                        <Users className="w-3 h-3 text-blue-700 dark:text-lime-400" />
                        <span>1. Business Size</span>
                      </span>
                      <span className="text-[10px] text-slate-500 dark:text-slate-400">
                        {activeSizeConfig.branches} branch{activeSizeConfig.branches > 1 ? 'es' : ''} · {activeSizeConfig.warehouses} depot{activeSizeConfig.warehouses > 1 ? 's' : ''}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-1.5">
                      {BUSINESS_SIZE_OPTIONS.map((size) => {
                        const active = selectedSizeId === size.id;
                        return (
                          <button
                            key={size.id}
                            type="button"
                            onClick={() => setSelectedSizeId(size.id)}
                            className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold text-left border transition-all cursor-pointer ${
                              active
                                ? 'bg-blue-700 text-white border-blue-700 shadow-2xs'
                                : 'bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-750 hover:border-blue-400'
                            }`}
                          >
                            {size.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex items-end gap-2">
                    <div className="flex-1 min-w-0">
                      <label
                        htmlFor="ai-industry-select"
                        className="block text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-1 flex items-center gap-1"
                      >
                        <Building2 className="w-3 h-3 text-blue-700 dark:text-lime-400" />
                        <span>2. Industry</span>
                      </label>
                      <select
                        id="ai-industry-select"
                        value={selectedIndustry}
                        onChange={(e) => setSelectedIndustry(e.target.value)}
                        className="w-full px-2.5 py-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-750 text-xs font-semibold text-slate-900 dark:text-white focus:outline-hidden focus:border-blue-500"
                      >
                        {INDUSTRY_OPTIONS.map((ind) => (
                          <option key={ind} value={ind}>
                            {ind}
                          </option>
                        ))}
                      </select>
                    </div>

                    <button
                      type="button"
                      onClick={handleAnalyzeProfile}
                      disabled={isLoading}
                      className="px-3.5 py-2 rounded-lg bg-lime-400 hover:bg-lime-300 disabled:opacity-50 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 shadow-xs transition-all cursor-pointer shrink-0"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Recommend</span>
                    </button>
                  </div>
                </div>
              )}

              {/* Conversation Thread */}
              <div className="flex-1 p-4 overflow-y-auto space-y-3.5 bg-slate-50/60 dark:bg-slate-950/60">
                {messages.map((msg) => {
                  const isAssistant = msg.sender === 'assistant';
                  const rec = msg.recommendation;
                  const recPaidModulesCount = rec
                    ? getPaidAddonCount(
                        rec.recommendedModules
                          .map((item) => modules.find((m) => m.id === item.moduleId))
                          .filter((m): m is NonNullable<typeof m> => Boolean(m))
                      )
                    : 0;
                  const recTier = recPaidModulesCount > 0 ? getTierForCount(recPaidModulesCount, bulkTiers) : null;

                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${isAssistant ? 'items-start' : 'items-end'}`}
                    >
                      <div
                        className={`max-w-[92%] rounded-2xl p-3 text-xs leading-relaxed shadow-2xs ${
                          isAssistant
                            ? 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-800 rounded-tl-xs'
                            : 'bg-blue-700 text-white rounded-tr-xs'
                        }`}
                      >
                        <p>{msg.text}</p>

                        {/* Structured AI Product & Add-On Recommendation Card */}
                        {rec && (
                          <div className="mt-3 space-y-2.5 pt-2.5 border-t border-slate-100 dark:border-slate-800">
                            {/* Product Tier Card */}
                            <div className="p-2.5 rounded-xl bg-blue-50/90 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800/80">
                              <div className="flex items-center justify-between gap-2">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-blue-700 dark:text-lime-400">
                                  Recommended Product Option
                                </span>
                                <span className="px-2 py-0.5 rounded bg-blue-700 text-white text-[11px] font-extrabold">
                                  {rec.recommendedPlan} Plan
                                </span>
                              </div>
                              <p className="text-[11px] text-slate-700 dark:text-slate-200 mt-1">
                                {rec.planSummary}
                              </p>
                              <div className="mt-1.5 text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                                Suggested scale: {rec.suggestedScale.users} users · {rec.suggestedScale.branches} branch{rec.suggestedScale.branches > 1 ? 'es' : ''} · {rec.suggestedScale.warehouses} warehouse{rec.suggestedScale.warehouses > 1 ? 's' : ''}
                              </div>
                            </div>

                            {/* Curated Add-On Modules */}
                            <div className="space-y-1.5">
                              <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                                <span className="flex items-center gap-1">
                                  <Layers className="w-3 h-3 text-blue-700 dark:text-lime-400" />
                                  <span>Recommended Add-Ons ({rec.recommendedModules.length})</span>
                                </span>
                                {recTier && recTier.discountPercentage > 0 && (
                                  <span className="text-emerald-700 dark:text-lime-400 font-extrabold">
                                    Unlocks {recTier.discountPercentage}% Bulk Off
                                  </span>
                                )}
                              </div>

                              {rec.recommendedModules.map((item) => {
                                const mod = modules.find((m) => m.id === item.moduleId);
                                if (!mod) return null;
                                const isInCart = selectedModuleIds.includes(mod.id);
                                const monthlyPrice =
                                  billingCycle === 'annual'
                                    ? Math.round(mod.regularPriceAnnual / 12)
                                    : mod.regularPriceMonthly;

                                return (
                                  <div
                                    key={mod.id}
                                    className="p-2 rounded-xl bg-slate-50 dark:bg-slate-850 border border-slate-200 dark:border-slate-750 flex items-start justify-between gap-2"
                                  >
                                    <div className="min-w-0 flex-1">
                                      <div className="flex items-center gap-1.5 flex-wrap">
                                        <span className="font-bold text-[11px] text-slate-900 dark:text-white truncate">
                                          {mod.name}
                                        </span>
                                        <span className="text-[9px] font-bold px-1.5 py-0.2 rounded bg-slate-200/80 dark:bg-slate-800 text-slate-700 dark:text-lime-300">
                                          {item.priority}
                                        </span>
                                      </div>
                                      <p className="text-[10px] text-slate-600 dark:text-slate-400 mt-0.5 leading-snug">
                                        {item.reason}
                                      </p>
                                      <div className="text-[10px] font-mono font-bold text-blue-700 dark:text-blue-300 mt-1">
                                        {formatCurrencyFromNGN(monthlyPrice, selectedCurrency)}/mo
                                      </div>
                                    </div>

                                    <button
                                      type="button"
                                      onClick={() => toggleModule(mod.id)}
                                      className={`px-2 py-1 rounded-lg text-[10px] font-bold flex items-center gap-1 transition-all cursor-pointer shrink-0 ${
                                        isInCart
                                          ? 'bg-emerald-600 text-white'
                                          : 'bg-blue-700 hover:bg-blue-800 text-white'
                                      }`}
                                    >
                                      {isInCart ? (
                                        <>
                                          <Check className="w-3 h-3" />
                                          <span>Added</span>
                                        </>
                                      ) : (
                                        <>
                                          <Plus className="w-3 h-3" />
                                          <span>Add</span>
                                        </>
                                      )}
                                    </button>
                                  </div>
                                );
                              })}
                            </div>

                            {/* One-Click Actions */}
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-1">
                              <button
                                type="button"
                                onClick={() => handleApplyBundleToCart(rec)}
                                className="py-2 px-2.5 rounded-xl bg-lime-400 hover:bg-lime-300 text-slate-950 font-extrabold text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-xs"
                              >
                                <ShoppingBag className="w-3.5 h-3.5" />
                                <span>Select Bundle &amp; Cart</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => handlePreviewInBuilder(rec)}
                                className="py-2 px-2.5 rounded-xl bg-blue-700 hover:bg-blue-800 text-white font-bold text-[11px] flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                              >
                                <Wand2 className="w-3.5 h-3.5 text-lime-300" />
                                <span>Open in Builder</span>
                              </button>
                            </div>

                            {/* Follow-up suggestions */}
                            {rec.quickFollowUps && rec.quickFollowUps.length > 0 && (
                              <div className="flex flex-wrap gap-1 pt-1">
                                {rec.quickFollowUps.map((q) => (
                                  <button
                                    key={q}
                                    type="button"
                                    onClick={() => handleSendMessage(undefined, q)}
                                    className="px-2 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-750 text-[10px] font-semibold text-slate-700 dark:text-slate-300 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer text-left"
                                  >
                                    {q}
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        )}
                      </div>

                      <span className="text-[9px] text-slate-400 px-1 mt-1 font-mono">
                        {msg.timestamp}
                      </span>
                    </div>
                  );
                })}

                {isLoading && (
                  <div className="flex items-center gap-2 text-xs text-slate-500 dark:text-slate-400 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-2.5 rounded-2xl rounded-tl-xs w-48 shadow-2xs">
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-bounce" />
                    <div className="w-1.5 h-1.5 rounded-full bg-blue-600 animate-bounce [animation-delay:0.2s]" />
                    <div className="w-1.5 h-1.5 rounded-full bg-lime-400 animate-bounce [animation-delay:0.4s]" />
                    <span className="text-[11px] font-medium">Matching modules...</span>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Starter Question Chips */}
              <div className="px-3 py-2 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex items-center gap-1.5 overflow-x-auto scrollbar-none shrink-0">
                <span className="text-[10px] uppercase font-bold text-slate-400 shrink-0">
                  Try:
                </span>
                {STARTER_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => handleSendMessage(undefined, prompt)}
                    disabled={isLoading}
                    className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-750 text-slate-700 dark:text-slate-300 hover:text-blue-700 dark:hover:text-lime-400 text-[11px] font-medium whitespace-nowrap transition-colors border border-slate-200 dark:border-slate-700 cursor-pointer shrink-0"
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              {/* Conversational Input Bar */}
              <form
                onSubmit={(e) => handleSendMessage(e)}
                className="p-3 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2 shrink-0"
              >
                <input
                  ref={inputRef}
                  type="text"
                  value={inputText}
                  onChange={(e) => setInputText(e.target.value)}
                  placeholder="Describe your business size, branches & needs..."
                  className="flex-1 px-3.5 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-hidden focus:border-blue-500 focus:ring-1 focus:ring-blue-500"
                />

                <button
                  type="submit"
                  disabled={!inputText.trim() || isLoading}
                  className={`p-2 rounded-xl transition-all cursor-pointer shrink-0 ${
                    inputText.trim() && !isLoading
                      ? 'bg-blue-700 hover:bg-blue-800 text-white shadow-xs'
                      : 'bg-slate-100 dark:bg-slate-800 text-slate-400 cursor-not-allowed'
                  }`}
                  aria-label="Ask AI Sales Assistant"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </>
          )}
        </div>
      )}
    </>
  );
};
