import React, { useState, useRef, useEffect } from 'react';
import { 
  Bot, 
  MessageSquareText, 
  X, 
  Send, 
  Sparkles, 
  Headphones, 
  HelpCircle, 
  ArrowRight, 
  Calendar, 
  ExternalLink, 
  RefreshCw, 
  Maximize2,
  Minimize2,
  Search,
  Scale,
  BookMarked
} from 'lucide-react';
import { 
  QUICK_PROMPTS, 
  KNOWLEDGE_BASE, 
  LIVE_SUPPORT_SPECIALISTS, 
  QuickPrompt, 
  findSmartAssistantAnswer,
  getSpecialistForTaxRegion,
} from '../data/assistantKnowledge';
import {
  REGIONAL_TAX_PROFILES,
  TAX_LAW_RULES,
  TaxRegionCode,
  queryRegionalTaxLaw,
} from '../data/regionalTaxLaws';
import { useCurrency } from '../context/CurrencyContext';
import { useLanguage } from '../context/LanguageContext';
import {
  LiveConsultationInquiryPrefill,
  useTaxRegion,
} from '../context/TaxRegionContext';
import { RegionalTaxCalendar } from './RegionalTaxCalendar';

interface Message {
  id: string;
  sender: 'user' | 'assistant' | 'agent';
  agentName?: string;
  agentAvatar?: string;
  text: string;
  timestamp: string;
  actionType?: 'trial' | 'consultation' | 'pricing' | 'live-chat';
  actionLabel?: string;
  citations?: {
    authority: string;
    statute: string;
    topic: string;
  }[];
  followUpQuestions?: string[];
}

interface SupportAssistantProps {
  onOpenGetStarted: (planName?: string) => void;
  onOpenConsultation: () => void;
}

const renderFormattedText = (text: string) => {
  const parts = text.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={index} className="font-bold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    return <React.Fragment key={index}>{part}</React.Fragment>;
  });
};

export const SupportAssistant: React.FC<SupportAssistantProps> = ({
  onOpenGetStarted,
  onOpenConsultation,
}) => {
  const { formatFromUSD, currencyConfig } = useCurrency();
  const { t, currentLanguage } = useLanguage();
  const {
    selectedTaxRegion: sharedTaxRegion,
    setSelectedTaxRegion: setSharedTaxRegion,
    assistantRequest,
    clearAssistantRequest,
  } = useTaxRegion();
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'ai' | 'tax' | 'calendar' | 'live' | 'faq'>('ai');
  const [showTooltip, setShowTooltip] = useState(true);
  const [isMinimized, setIsMinimized] = useState(false);
  const [selectedTaxRegion, setSelectedTaxRegion] = useState<TaxRegionCode | 'AUTO'>('AUTO');
  const [taxSearchQuery, setTaxSearchQuery] = useState('');

  // AI Chat state
  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'welcome-1',
      sender: 'assistant',
      text: t('support.welcomeAi', "👋 Welcome to **MsmeBooks**! I'm your AI accounting assistant.\n\nAsk me about **1-click year-end account closure**, **FIRS/KRA/GRA/SARS taxes**, connecting **45+ African banks and M-Pesa**, or choosing the right plan for your business."),
      timestamp: 'Just now'
    }
  ]);

  useEffect(() => {
    setMessages(prev =>
      prev.map(m =>
        m.id === 'welcome-1'
          ? {
              ...m,
              text: t('support.welcomeAi', "👋 Welcome to **MsmeBooks**! I'm your AI accounting assistant.\n\nAsk me about **1-click year-end account closure**, **FIRS/KRA/GRA/SARS taxes**, connecting **45+ African banks and M-Pesa**, or choosing the right plan for your business."),
            }
          : m
      )
    );
  }, [currentLanguage, t]);
  const [inputValue, setInputValue] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Live Support State
  const [liveSessionActive, setLiveSessionActive] = useState(false);
  const [liveJurisdictionFilter, setLiveJurisdictionFilter] = useState<
    TaxRegionCode | 'ALL'
  >(() => sharedTaxRegion);
  const [liveInquiryPrefillMeta, setLiveInquiryPrefillMeta] = useState<
    (LiveConsultationInquiryPrefill & { region: TaxRegionCode }) | null
  >(null);
  const [liveSpecialist, setLiveSpecialist] = useState(() =>
    getSpecialistForTaxRegion(sharedTaxRegion)
  );
  const initialRegionProfile =
    REGIONAL_TAX_PROFILES.find((p) => p.code === sharedTaxRegion) ??
    REGIONAL_TAX_PROFILES[0];
  const [liveFormData, setLiveFormData] = useState({
    name: '',
    businessName: '',
    taxRegion: initialRegionProfile.code as TaxRegionCode,
    country: `${initialRegionProfile.country} ${initialRegionProfile.flag}`,
    topic: `${initialRegionProfile.authorityShort} Regulatory Compliance & Filing Review`,
    inquiryDetails: `Seeking guidance on ${initialRegionProfile.country} (${initialRegionProfile.authorityShort}) statutory deadlines, VAT/CIT filings, and audit readiness via ${initialRegionProfile.portalName}.`,
    priority: 'High',
  });
  const [liveMessages, setLiveMessages] = useState<Message[]>([]);
  const [liveInput, setLiveInput] = useState('');
  const [isAgentTyping, setIsAgentTyping] = useState(false);
  const [connectingProgress, setConnectingProgress] = useState(false);

  // FAQ Search state
  const [faqSearchQuery, setFaqSearchQuery] = useState('');

  // Auto-scroll chat
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
      setShowTooltip(false);
    }
  }, [messages, liveMessages, isOpen, activeTab]);

  // Hide tooltip after 12 seconds or when user scrolls past 600px (avoid overlapping BackToTopButton)
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowTooltip(false);
    }, 12000);

    const handleScroll = () => {
      if (window.scrollY > 600) {
        setShowTooltip(false);
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      clearTimeout(timer);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const handleSendAiMessage = (queryText?: string, regionOverride?: TaxRegionCode | 'AUTO') => {
    const textToSend = (queryText || inputValue).trim();
    if (!textToSend) return;

    const effectiveScope = regionOverride ?? selectedTaxRegion;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    if (!queryText) setInputValue('');
    setIsTyping(true);

    // Check ground-truth regional tax law engine first, then general assistant knowledge
    setTimeout(() => {
      const taxMatch = queryRegionalTaxLaw(textToSend, effectiveScope);

      let answer: string;
      let actionType: Message['actionType'];
      let actionLabel: string | undefined;
      let citations: Message['citations'];
      let followUpQuestions: string[] | undefined;

      if (taxMatch.isTaxLawMatch) {
        answer = taxMatch.answerText;
        citations = taxMatch.citations;
        followUpQuestions = taxMatch.suggestedFollowUps;
        actionType = 'trial';
        actionLabel = taxMatch.regionProfile
          ? `Automate ${taxMatch.regionProfile.authorityShort} Compliance`
          : 'Try Tax Reconciliation Free';
      } else {
        answer = findSmartAssistantAnswer(
          textToSend,
          (usd) => formatFromUSD(usd),
          currencyConfig.code
        );

        const lower = textToSend.toLowerCase();
        if (lower.includes('close') || lower.includes('audit') || lower.includes('year-end')) {
          actionType = 'consultation';
          actionLabel = 'Book Year-End Walkthrough';
        } else if (lower.includes('price') || lower.includes('plan') || lower.includes('cost')) {
          actionType = 'pricing';
          actionLabel = 'View Pricing Tiers';
        } else if (lower.includes('human') || lower.includes('agent') || lower.includes('live')) {
          actionType = 'live-chat';
          actionLabel = 'Switch to Live Advisor';
        } else {
          actionType = 'trial';
          actionLabel = 'Start 14-Day Free Trial';
        }
      }

      const assistantMsg: Message = {
        id: `assistant-${Date.now()}`,
        sender: 'assistant',
        text: answer,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        actionType,
        actionLabel,
        citations,
        followUpQuestions,
      };

      setMessages(prev => [...prev, assistantMsg]);
      setIsTyping(false);
    }, 550);
  };

  const applyLiveJurisdictionSelection = (
    region: TaxRegionCode,
    prefill?: LiveConsultationInquiryPrefill
  ) => {
    const profile =
      REGIONAL_TAX_PROFILES.find((p) => p.code === region) ??
      REGIONAL_TAX_PROFILES[0];
    const matchedSpecialist = getSpecialistForTaxRegion(profile.code);

    setLiveJurisdictionFilter(profile.code);
    setLiveSpecialist(matchedSpecialist);
    setLiveInquiryPrefillMeta(
      prefill ? { ...prefill, region: profile.code } : null
    );
    setLiveFormData((prev) => ({
      ...prev,
      taxRegion: profile.code,
      country: `${profile.country} ${profile.flag}`,
      topic:
        prefill?.topic ??
        `${profile.authorityShort} Regulatory Compliance & Filing Review`,
      inquiryDetails:
        prefill?.inquirySummary ??
        `Requesting expert review for ${profile.country} (${profile.authorityShort}) compliance, VAT (${profile.vatRate}), and statutory filings on ${profile.portalName}.`,
      priority: 'High',
    }));
  };

  useEffect(() => {
    if (!assistantRequest) return;
    setIsOpen(true);
    setIsMinimized(false);
    setShowTooltip(false);
    setSelectedTaxRegion(assistantRequest.region);
    setActiveTab(assistantRequest.targetTab);

    if (assistantRequest.targetTab === 'live') {
      setLiveSessionActive(false);
      applyLiveJurisdictionSelection(
        assistantRequest.region,
        assistantRequest.inquiryPrefill
      );
    } else if (assistantRequest.question && assistantRequest.targetTab === 'ai') {
      handleSendAiMessage(assistantRequest.question, assistantRequest.region);
    }

    clearAssistantRequest();
  }, [assistantRequest, clearAssistantRequest]);

  const handleSelectQuickPrompt = (prompt: QuickPrompt) => {
    const userMsg: Message = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: prompt.question,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setMessages(prev => [...prev, userMsg]);
    setIsTyping(true);

    setTimeout(() => {
      const assistantMsg: Message = {
        id: `assistant-${Date.now()}`,
        sender: 'assistant',
        text: prompt.answer,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        actionType: prompt.actionType,
        actionLabel: prompt.actionLabel
      };
      setMessages(prev => [...prev, assistantMsg]);
      setIsTyping(false);
    }, 500);
  };

  const handleActionClick = (actionType?: string) => {
    if (actionType === 'trial') {
      onOpenGetStarted();
    } else if (actionType === 'consultation') {
      onOpenConsultation();
    } else if (actionType === 'pricing') {
      const pricingEl = document.getElementById('pricing');
      if (pricingEl) {
        pricingEl.scrollIntoView({ behavior: 'smooth' });
      }
    } else if (actionType === 'live-chat') {
      setActiveTab('live');
    }
  };

  // Start Live Support Session
  const handleStartLiveSession = (e: React.FormEvent) => {
    e.preventDefault();
    if (!liveFormData.name.trim()) return;

    setConnectingProgress(true);

    const specialist = getSpecialistForTaxRegion(liveFormData.taxRegion);
    const activeProfile =
      REGIONAL_TAX_PROFILES.find((p) => p.code === liveFormData.taxRegion) ??
      REGIONAL_TAX_PROFILES[0];

    setLiveSpecialist(specialist);

    setTimeout(() => {
      setConnectingProgress(false);
      setLiveSessionActive(true);

      const trimmedDetails = liveFormData.inquiryDetails.trim();
      const initialMsgs: Message[] = [];

      if (trimmedDetails) {
        initialMsgs.push({
          id: `user-prefill-${Date.now()}`,
          sender: 'user',
          text: trimmedDetails,
          timestamp: 'Just now',
        });
      }

      const welcomeAgentMsg: Message = {
        id: `agent-welcome-${Date.now() + 1}`,
        sender: 'agent',
        agentName: specialist.name,
        agentAvatar: specialist.avatar,
        text: `Hello ${liveFormData.name}! I'm ${specialist.name} from our ${specialist.location} desk (${activeProfile.authorityShort}).\n\nI have your **${activeProfile.country}** regulatory dossier for **${liveFormData.businessName || 'your business'}** covering **${liveFormData.topic}** (${activeProfile.portalName}). Let's review your open statutory items and filing schedule right now.`,
        timestamp: 'Just now',
        actionType: 'consultation',
        actionLabel: 'Book Priority Screen Share',
      };

      initialMsgs.push(welcomeAgentMsg);
      setLiveMessages(initialMsgs);
    }, 850);
  };

  const handleSendLiveMessage = () => {
    const text = liveInput.trim();
    if (!text) return;

    const userMsg: Message = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    setLiveMessages(prev => [...prev, userMsg]);
    setLiveInput('');
    setIsAgentTyping(true);

    setTimeout(() => {
      const replies = [
        `Understood! For ${liveFormData.country}, we can immediately connect your bank feeds and reconcile your transactions according to local statutory rules. Would you like me to reserve a guided setup slot or send our official checklist directly to your WhatsApp?`,
        `That is a very common challenge before year-end closing. With MsmeBooks, we can auto-match your unrecorded invoices and generate an auditor-approved trial balance in under 4 days. Let's schedule a brief 15-minute screen share with our team.`,
        `I have flagged your ticket (#MSME-${Math.floor(1000 + Math.random() * 9000)}) as ${liveFormData.priority} priority. One of our senior chartered accountants is also reviewing your case.`
      ];

      const chosenReply = replies[Math.floor(Math.random() * replies.length)];

      const agentReply: Message = {
        id: `agent-${Date.now()}`,
        sender: 'agent',
        agentName: liveSpecialist.name,
        agentAvatar: liveSpecialist.avatar,
        text: chosenReply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        actionType: 'consultation',
        actionLabel: 'Schedule 15-Min Live Screen Share'
      };

      setLiveMessages(prev => [...prev, agentReply]);
      setIsAgentTyping(false);
    }, 1500);
  };

  return (
    <>
      {/* Floating Launcher Button (Bottom-Right, persistent) */}
      <div className="fixed bottom-4 sm:bottom-6 right-4 sm:right-6 z-50 flex flex-col items-end pointer-events-auto">
        
        {/* Teaser notification bubble if closed (desktop only to keep mobile hero clean) */}
        {!isOpen && showTooltip && (
          <div className="hidden md:block mb-3 max-w-xs bg-white dark:bg-[#0c1527] text-slate-800 dark:text-slate-100 p-3.5 rounded-2xl shadow-xl border border-slate-200 dark:border-slate-700 animate-bounce transition-all duration-300 relative group">
            <button 
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setShowTooltip(false);
              }}
              className="absolute -top-1.5 -right-1.5 w-5 h-5 rounded-full bg-slate-200 dark:bg-slate-700 text-slate-600 dark:text-slate-300 flex items-center justify-center text-xs hover:bg-slate-300"
            >
              ×
            </button>
            <div className="flex items-start gap-2.5">
              <div className="w-8 h-8 rounded-full bg-[#84cc16]/20 text-[#65a30d] dark:text-[#84cc16] flex items-center justify-center shrink-0">
                <Sparkles className="w-4 h-4" />
              </div>
              <div className="text-xs">
                <div className="font-bold text-[#0866FF] dark:text-blue-300">
                  {t('support.tooltipTitle', 'African Accounting Question?')}
                </div>
                <div className="text-slate-600 dark:text-slate-400 mt-0.5 leading-snug">
                  {t('support.tooltipDesc', 'Ask our AI or chat live with certified African CPAs about taxes, bank feeds & year-end closing.')}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Main Floating Trigger Button */}
        <button
          type="button"
          id="floating-support-button"
          onClick={() => {
            setIsOpen(!isOpen);
            setIsMinimized(false);
          }}
          className={`group flex items-center gap-3 px-4 py-3.5 rounded-full shadow-2xl transition-all duration-300 ${
            isOpen 
              ? 'bg-[#0866FF] text-white hover:bg-[#0652CC] scale-95 ring-4 ring-[#84cc16]/30' 
              : 'bg-[#0866FF] hover:bg-[#0652CC] text-white hover:scale-105 active:scale-95 shadow-[#0866FF]/40'
          }`}
          aria-label="Open MsmeBooks Support & AI Assistant"
        >
          <div className="relative">
            <div className="w-8 h-8 rounded-full bg-[#84cc16] text-[#0866FF] flex items-center justify-center font-bold">
              {isOpen ? (
                <X className="w-4 h-4 text-[#0866FF] stroke-[2.5]" />
              ) : (
                <MessageSquareText className="w-4 h-4 text-[#0866FF] fill-current" />
              )}
            </div>
            {/* Live Green Status Pulse */}
            <span className="absolute -top-1 -right-1 w-3 h-3 rounded-full bg-emerald-500 border-2 border-[#0866FF] animate-pulse" />
          </div>

          <div className="hidden sm:flex flex-col items-start pr-1">
            <div className="text-xs font-bold text-white flex items-center gap-1.5">
              <span>{t('support.launcherLabel', 'Support & AI')}</span>
              <span className="text-[10px] font-semibold text-[#84cc16] bg-[#84cc16]/20 px-1.5 py-0.2 rounded">
                {t('nav.liveBadge', 'Live')}
              </span>
            </div>
            <div className="text-[10px] text-slate-300 font-normal">
              {t('support.launcherSub', 'Ask anything or chat with CPA')}
            </div>
          </div>
        </button>
      </div>

      {/* Expanded Floating Chat Panel */}
      {isOpen && (
        <div 
          className={`fixed bottom-20 sm:bottom-24 right-4 sm:right-6 z-50 w-[calc(100vw-2rem)] sm:w-[420px] bg-white dark:bg-[#0c1527] rounded-3xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden transition-all duration-300 ${
            isMinimized ? 'h-16' : 'h-[580px] max-h-[82vh]'
          }`}
          style={{ boxShadow: '0 25px 60px -15px rgba(15, 43, 92, 0.35)' }}
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-[#0866FF] via-[#123673] to-[#0866FF] text-white p-4 shrink-0 flex items-center justify-between border-b border-white/10">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-2xl bg-white/10 border border-white/20 flex items-center justify-center text-[#84cc16] shadow-sm">
                <Bot className="w-5 h-5" />
              </div>
              <div>
                <div className="text-sm font-bold flex items-center gap-2">
                  <span>{t('support.title', 'MsmeBooks Assistant')}</span>
                  <span className="w-2 h-2 rounded-full bg-[#84cc16] animate-pulse" />
                </div>
                <div className="text-[11px] text-slate-300 font-normal">
                  {t('support.onlineSub', '⚡ Online • African CPAs & AI Ready')}
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setIsMinimized(!isMinimized)}
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
                title={isMinimized ? "Expand" : "Minimize"}
              >
                {isMinimized ? <Maximize2 className="w-4 h-4" /> : <Minimize2 className="w-4 h-4" />}
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg text-slate-300 hover:text-white hover:bg-white/10 transition-colors"
                title="Close chat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {!isMinimized && (
            <>
              {/* Tab Navigation */}
              <div className="flex items-center overflow-x-auto no-scrollbar border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-[#081020] px-1.5 pt-2 shrink-0 gap-0.5">
                <button
                  type="button"
                  onClick={() => setActiveTab('ai')}
                  className={`shrink-0 flex items-center justify-center gap-1 py-2.5 px-2.5 text-[11px] font-bold rounded-t-xl transition-all whitespace-nowrap ${
                    activeTab === 'ai'
                      ? 'bg-white dark:bg-[#0c1527] text-[#0866FF] dark:text-[#84cc16] border-t-2 border-[#84cc16] shadow-xs'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5 shrink-0" />
                  <span>{t('support.tabAi', 'AI Advisor')}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('tax')}
                  className={`shrink-0 flex items-center justify-center gap-1 py-2.5 px-2.5 text-[11px] font-bold rounded-t-xl transition-all whitespace-nowrap ${
                    activeTab === 'tax'
                      ? 'bg-white dark:bg-[#0c1527] text-[#0866FF] dark:text-[#84cc16] border-t-2 border-[#84cc16] shadow-xs'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <Scale className="w-3.5 h-3.5 shrink-0" />
                  <span>Tax Laws</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('calendar')}
                  className={`shrink-0 flex items-center justify-center gap-1 py-2.5 px-2.5 text-[11px] font-bold rounded-t-xl transition-all whitespace-nowrap ${
                    activeTab === 'calendar'
                      ? 'bg-white dark:bg-[#0c1527] text-[#0866FF] dark:text-[#84cc16] border-t-2 border-[#84cc16] shadow-xs'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <Calendar className="w-3.5 h-3.5 shrink-0" />
                  <span>Calendar</span>
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('live')}
                  className={`shrink-0 flex items-center justify-center gap-1 py-2.5 px-2.5 text-[11px] font-bold rounded-t-xl transition-all relative whitespace-nowrap ${
                    activeTab === 'live'
                      ? 'bg-white dark:bg-[#0c1527] text-[#0866FF] dark:text-[#84cc16] border-t-2 border-[#84cc16] shadow-xs'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <Headphones className="w-3.5 h-3.5 shrink-0" />
                  <span>{t('support.tabCpa', 'Live CPA')}</span>
                  {liveSessionActive && (
                    <span className="w-2 h-2 rounded-full bg-[#84cc16] animate-ping ml-0.5" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setActiveTab('faq')}
                  className={`shrink-0 flex items-center justify-center gap-1 py-2.5 px-2.5 text-[11px] font-bold rounded-t-xl transition-all whitespace-nowrap ${
                    activeTab === 'faq'
                      ? 'bg-white dark:bg-[#0c1527] text-[#0866FF] dark:text-[#84cc16] border-t-2 border-[#84cc16] shadow-xs'
                      : 'text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                  }`}
                >
                  <HelpCircle className="w-3.5 h-3.5 shrink-0" />
                  <span>{t('support.tabFaq', 'FAQs')}</span>
                </button>
              </div>

              {/* TAB 1: AI ASSISTANT CHAT */}
              {activeTab === 'ai' && (
                <div className="flex-1 flex flex-col min-h-0 bg-slate-50/50 dark:bg-[#0a1222]">
                  {/* Ground-Truth Tax Region Selector Bar */}
                  <div className="px-3 py-2 bg-white dark:bg-[#0c1527] border-b border-slate-100 dark:border-slate-800 shrink-0">
                    <div className="flex items-center justify-between gap-2 mb-1.5">
                      <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 flex items-center gap-1">
                        <Scale className="w-3 h-3 text-[#84cc16]" />
                        <span>Local Tax Law Scope:</span>
                      </span>
                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={() => setActiveTab('calendar')}
                          className="text-[10px] font-bold text-emerald-700 dark:text-[#84cc16] hover:underline"
                        >
                          Due Dates →
                        </button>
                        <button
                          type="button"
                          onClick={() => setActiveTab('tax')}
                          className="text-[10px] font-bold text-[#0866FF] dark:text-blue-300 hover:underline"
                        >
                          Statutes →
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 overflow-x-auto pb-0.5 scrollbar-thin">
                      <button
                        type="button"
                        onClick={() => setSelectedTaxRegion('AUTO')}
                        className={`shrink-0 px-2 py-1 rounded-lg text-[10px] font-bold transition-colors border ${
                          selectedTaxRegion === 'AUTO'
                            ? 'bg-[#0866FF] dark:bg-blue-600 text-white border-[#0866FF] dark:border-blue-500'
                            : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:text-slate-900 dark:hover:text-white'
                        }`}
                      >
                        Auto-Detect
                      </button>
                      {REGIONAL_TAX_PROFILES.map((region) => (
                        <button
                          key={region.code}
                          type="button"
                          onClick={() => {
                            setSelectedTaxRegion(region.code);
                            setSharedTaxRegion(region.code);
                          }}
                          className={`shrink-0 px-2 py-1 rounded-lg text-[10px] font-bold transition-colors border ${
                            selectedTaxRegion === region.code
                              ? 'bg-[#0866FF] dark:bg-blue-600 text-white border-[#0866FF] dark:border-blue-500'
                              : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:text-slate-900 dark:hover:text-white'
                          }`}
                        >
                          {region.flag} {region.code}
                        </button>
                      ))}
                    </div>
                  </div>
                  
                  {/* Messages Scroll Area */}
                  <div className="flex-1 overflow-y-auto p-4 space-y-3.5 text-xs">
                    
                    {messages.map((msg) => {
                      const isUser = msg.sender === 'user';
                      return (
                        <div 
                          key={msg.id}
                          className={`flex items-start gap-2.5 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
                        >
                          {!isUser && (
                            <div className="w-7 h-7 rounded-full bg-[#0866FF] text-[#84cc16] flex items-center justify-center shrink-0 mt-0.5">
                              <Bot className="w-4 h-4" />
                            </div>
                          )}

                          <div className={`max-w-[85%] rounded-2xl p-3.5 ${
                            isUser 
                              ? 'bg-[#0866FF] text-white rounded-tr-xs' 
                              : 'bg-white dark:bg-[#0e192e] text-slate-800 dark:text-slate-200 border border-slate-200/80 dark:border-slate-800 rounded-tl-xs shadow-xs'
                          }`}>
                            <div className="whitespace-pre-line leading-relaxed">
                              {renderFormattedText(msg.text)}
                            </div>

                            {/* Ground-Truth Statutory Citations */}
                            {msg.citations && msg.citations.length > 0 && (
                              <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
                                <div className="text-[10px] font-bold text-[#0866FF] dark:text-[#84cc16] flex items-center gap-1">
                                  <BookMarked className="w-3 h-3 shrink-0" />
                                  <span>Verified Statutory Ground Truth</span>
                                </div>
                                {msg.citations.map((cit, cIdx) => (
                                  <div
                                    key={cIdx}
                                    className="text-[10px] leading-snug p-2 rounded-lg bg-slate-50 dark:bg-[#081020] border border-slate-200/70 dark:border-slate-800 text-slate-600 dark:text-slate-300"
                                  >
                                    <span className="font-bold text-slate-800 dark:text-slate-100">{cit.authority}</span>
                                    <span aria-hidden="true"> · </span>
                                    <span>{cit.statute}</span>
                                  </div>
                                ))}
                              </div>
                            )}

                            {/* Follow-up Regional Tax Law Questions */}
                            {msg.followUpQuestions && msg.followUpQuestions.length > 0 && (
                              <div className="mt-2.5 flex flex-wrap gap-1.5">
                                {msg.followUpQuestions.slice(0, 2).map((fq, fIdx) => (
                                  <button
                                    key={fIdx}
                                    type="button"
                                    onClick={() => handleSendAiMessage(fq)}
                                    className="text-left text-[10px] font-semibold px-2 py-1 rounded-lg bg-blue-50 dark:bg-blue-950/50 text-[#0866FF] dark:text-blue-300 border border-blue-200/70 dark:border-blue-800 hover:bg-blue-100 dark:hover:bg-blue-900/60 transition-colors"
                                  >
                                    {fq}
                                  </button>
                                ))}
                              </div>
                            )}

                            {/* Action Button if attached */}
                            {msg.actionType && (
                              <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                                <button
                                  type="button"
                                  onClick={() => handleActionClick(msg.actionType)}
                                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0866FF] dark:bg-blue-600 text-white font-bold hover:bg-[#0652CC] text-[11px] transition-all"
                                >
                                  <span>{msg.actionLabel || 'Learn More'}</span>
                                  <ArrowRight className="w-3 h-3 text-[#84cc16]" />
                                </button>
                              </div>
                            )}

                            <div className={`text-[9px] mt-1.5 text-right ${isUser ? 'text-blue-200' : 'text-slate-400'}`}>
                              {msg.timestamp}
                            </div>
                          </div>
                        </div>
                      );
                    })}

                    {/* Typing indicator */}
                    {isTyping && (
                      <div className="flex items-center gap-2 text-slate-400 italic">
                        <div className="w-7 h-7 rounded-full bg-[#0866FF]/10 dark:bg-slate-800 flex items-center justify-center text-[#84cc16]">
                          <Bot className="w-4 h-4" />
                        </div>
                        <div className="flex items-center gap-1 bg-white dark:bg-slate-800 px-3 py-2 rounded-2xl border border-slate-200 dark:border-slate-700">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#84cc16] animate-bounce" />
                          <span className="w-1.5 h-1.5 rounded-full bg-[#84cc16] animate-bounce [animation-delay:0.2s]" />
                          <span className="w-1.5 h-1.5 rounded-full bg-[#84cc16] animate-bounce [animation-delay:0.4s]" />
                        </div>
                      </div>
                    )}

                    <div ref={messagesEndRef} />
                  </div>

                  {/* Suggested Quick Prompt Chips (Regional Tax Prompts when scoped, else general) */}
                  <div className="p-2.5 bg-white dark:bg-[#0c1527] border-t border-slate-100 dark:border-slate-800 shrink-0">
                    <div className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2 flex items-center justify-between">
                      <span>
                        {selectedTaxRegion === 'AUTO'
                          ? 'Suggested African MSME Questions:'
                          : `${
                              REGIONAL_TAX_PROFILES.find((p) => p.code === selectedTaxRegion)?.flag ?? ''
                            } ${
                              REGIONAL_TAX_PROFILES.find((p) => p.code === selectedTaxRegion)?.authorityShort ?? ''
                            } Local Tax Questions:`}
                      </span>
                      <span className="text-[#84cc16] font-semibold">Grounded Answers</span>
                    </div>

                    <div className="flex gap-1.5 overflow-x-auto pb-1 scrollbar-thin">
                      {selectedTaxRegion !== 'AUTO'
                        ? REGIONAL_TAX_PROFILES.find((p) => p.code === selectedTaxRegion)?.sampleQuestions.map(
                            (sampleQ, qIdx) => (
                              <button
                                key={qIdx}
                                type="button"
                                onClick={() => handleSendAiMessage(sampleQ, selectedTaxRegion)}
                                className="shrink-0 px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-slate-700 dark:text-slate-300 hover:text-[#0866FF] dark:hover:text-blue-300 border border-slate-200/70 dark:border-slate-700 text-[11px] font-medium transition-colors"
                              >
                                {sampleQ}
                              </button>
                            )
                          )
                        : QUICK_PROMPTS.map((prompt) => (
                            <button
                              key={prompt.id}
                              type="button"
                              onClick={() => handleSelectQuickPrompt(prompt)}
                              className="shrink-0 px-2.5 py-1.5 rounded-xl bg-slate-100 dark:bg-slate-800/80 hover:bg-blue-50 dark:hover:bg-blue-950/40 text-slate-700 dark:text-slate-300 hover:text-[#0866FF] dark:hover:text-blue-300 border border-slate-200/70 dark:border-slate-700 text-[11px] font-medium transition-colors"
                            >
                              {prompt.label}
                            </button>
                          ))}
                    </div>
                  </div>

                  {/* Chat Input Bar */}
                  <div className="p-3 bg-white dark:bg-[#0c1527] border-t border-slate-200 dark:border-slate-800 shrink-0">
                    <form 
                      onSubmit={(e) => {
                        e.preventDefault();
                        handleSendAiMessage();
                      }}
                      className="flex items-center gap-2"
                    >
                      <input
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        placeholder={
                          selectedTaxRegion === 'AUTO'
                            ? t('support.placeholder', 'Ask local tax laws (FIRS, KRA, GRA, SARS), banks...')
                            : `Ask about ${
                                REGIONAL_TAX_PROFILES.find((p) => p.code === selectedTaxRegion)?.country ?? ''
                              } tax rates, deadlines, penalties...`
                        }
                        className="flex-1 bg-slate-100 dark:bg-slate-800/70 text-slate-900 dark:text-white placeholder:text-slate-400 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-hidden focus:ring-2 focus:ring-[#0866FF] dark:focus:ring-blue-500"
                      />
                      <button
                        type="submit"
                        disabled={!inputValue.trim() || isTyping}
                        className="p-2.5 rounded-xl bg-[#0866FF] dark:bg-blue-600 hover:bg-[#0652CC] text-white disabled:opacity-40 disabled:pointer-events-none transition-all"
                        aria-label="Send query"
                      >
                        <Send className="w-4 h-4 text-[#84cc16]" />
                      </button>
                    </form>
                  </div>

                </div>
              )}

              {/* TAB 2: LOCAL TAX LAWS GROUND-TRUTH EXPLORER */}
              {activeTab === 'tax' && (
                <div className="flex-1 flex flex-col min-h-0 bg-slate-50/50 dark:bg-[#0a1222]">
                  {/* Country Filter & Search Header */}
                  <div className="p-3 bg-white dark:bg-[#0c1527] border-b border-slate-200 dark:border-slate-800 space-y-2.5 shrink-0">
                    <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 scrollbar-thin">
                      {REGIONAL_TAX_PROFILES.map((profile) => {
                        const isSelected = sharedTaxRegion === profile.code;
                        return (
                          <button
                            key={profile.code}
                            type="button"
                            onClick={() => setSharedTaxRegion(profile.code)}
                            className={`shrink-0 px-2.5 py-1.5 rounded-xl text-[11px] font-bold border transition-colors ${
                              isSelected
                                ? 'bg-[#0866FF] dark:bg-blue-600 text-white border-[#0866FF] dark:border-blue-500'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-200 dark:hover:bg-slate-700'
                            }`}
                          >
                            {profile.flag} {profile.country}
                          </button>
                        );
                      })}
                    </div>

                    <div className="relative">
                      <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
                      <input
                        type="text"
                        placeholder="Filter statutes (e.g. VAT, CIT, eTIMS, PAYE, penalty)..."
                        value={taxSearchQuery}
                        onChange={(e) => setTaxSearchQuery(e.target.value)}
                        className="w-full text-xs pl-8 pr-3 py-2 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white focus:outline-hidden"
                      />
                    </div>
                  </div>

                  {/* Statutory Rules List */}
                  <div className="flex-1 overflow-y-auto p-3.5 space-y-3 text-xs">
                    {(() => {
                      const activeProfile = REGIONAL_TAX_PROFILES.find(
                        (p) => p.code === sharedTaxRegion
                      );
                      const matchingRules = TAX_LAW_RULES.filter((rule) => {
                        if (rule.region !== sharedTaxRegion) return false;
                        if (!taxSearchQuery.trim()) return true;
                        const q = taxSearchQuery.toLowerCase();
                        return (
                          rule.title.toLowerCase().includes(q) ||
                          rule.topicLabel.toLowerCase().includes(q) ||
                          rule.summary.toLowerCase().includes(q) ||
                          rule.penaltyForNonCompliance.toLowerCase().includes(q) ||
                          rule.keywords.some((kw) => kw.includes(q))
                        );
                      });

                      return (
                        <>
                          {activeProfile && (
                            <div className="p-3 rounded-2xl bg-[#0866FF] text-white space-y-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <span className="font-bold text-xs">
                                  {activeProfile.flag} {activeProfile.authorityFull}
                                </span>
                                <span className="text-[10px] font-bold text-[#84cc16]">
                                  {activeProfile.portalName}
                                </span>
                              </div>
                              <div className="flex items-center justify-between gap-2">
                                <div className="text-[11px] text-slate-200 tabular-nums">
                                  VAT: <strong>{activeProfile.vatRate}</strong> · CIT:{' '}
                                  <strong>{activeProfile.citStandard}</strong>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => setActiveTab('calendar')}
                                  className="shrink-0 text-[10px] font-bold text-[#0b1528] bg-[#84cc16] px-2 py-0.5 rounded-md cursor-pointer"
                                >
                                  View Deadlines →
                                </button>
                              </div>
                            </div>
                          )}

                          {matchingRules.length === 0 ? (
                            <div className="p-4 rounded-2xl bg-white dark:bg-[#0e192e] border border-slate-200 dark:border-slate-800 text-center space-y-2.5">
                              <div className="text-xs font-bold text-slate-800 dark:text-slate-100">
                                No matching {activeProfile?.country ?? ''} statutes for “{taxSearchQuery}”
                              </div>
                              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                                Ask the AI Advisor directly or clear the filter to view all verified rules.
                              </p>
                              <div className="flex items-center justify-center gap-2 pt-1">
                                <button
                                  type="button"
                                  onClick={() => {
                                    const q = taxSearchQuery.trim();
                                    setSelectedTaxRegion(sharedTaxRegion);
                                    setActiveTab('ai');
                                    handleSendAiMessage(
                                      `${q} tax rules in ${activeProfile?.country ?? sharedTaxRegion}`,
                                      sharedTaxRegion
                                    );
                                  }}
                                  className="px-3 py-1.5 rounded-lg bg-[#0866FF] dark:bg-blue-600 text-white font-bold text-[11px]"
                                >
                                  Ask AI Advisor
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setTaxSearchQuery('')}
                                  className="px-3 py-1.5 rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-[11px]"
                                >
                                  Clear Filter
                                </button>
                              </div>
                            </div>
                          ) : (
                            matchingRules.map((rule) => (
                              <div
                                key={rule.id}
                                className="p-3.5 rounded-2xl bg-white dark:bg-[#0e192e] border border-slate-200/90 dark:border-slate-800 space-y-2 shadow-2xs"
                              >
                                <div className="flex items-start justify-between gap-2">
                                  <div>
                                    <div className="text-[10px] font-bold text-[#0866FF] dark:text-[#84cc16]">
                                      {rule.topicLabel}
                                    </div>
                                    <h4 className="text-xs font-bold text-slate-900 dark:text-white leading-snug">
                                      {rule.title}
                                    </h4>
                                  </div>
                                </div>

                                <div className="text-[11px] font-semibold text-slate-800 dark:text-slate-200 bg-slate-50 dark:bg-[#081020] px-2.5 py-1.5 rounded-lg border border-slate-200/70 dark:border-slate-800 tabular-nums">
                                  {rule.rateOrThreshold}
                                </div>

                                <div className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                                  {rule.summary}
                                </div>

                                <div className="text-[10px] text-slate-500 dark:text-slate-400">
                                  <strong className="text-slate-700 dark:text-slate-200">Deadline:</strong>{' '}
                                  {rule.filingDeadline}
                                </div>

                                <div className="text-[10px] text-rose-700 dark:text-rose-300 bg-rose-50/70 dark:bg-rose-950/30 px-2.5 py-1.5 rounded-lg border border-rose-200/60 dark:border-rose-900/50">
                                  <strong>Penalty:</strong> {rule.penaltyForNonCompliance}
                                </div>

                                <div className="pt-1.5 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2">
                                  <span className="text-[9px] text-slate-400 truncate">
                                    Source: {rule.statuteCitation}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setSelectedTaxRegion(rule.region);
                                      setActiveTab('ai');
                                      handleSendAiMessage(
                                        `Explain ${rule.title} in ${activeProfile?.country ?? rule.region}`,
                                        rule.region
                                      );
                                    }}
                                    className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#0866FF] dark:bg-blue-600 text-white font-bold text-[10px]"
                                  >
                                    <span>Ask Assistant</span>
                                    <ArrowRight className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>
                            ))
                          )}
                        </>
                      );
                    })()}
                  </div>
                </div>
              )}

              {/* TAB 3: REGIONAL TAX CALENDAR & GOOGLE CALENDAR REMINDERS */}
              {activeTab === 'calendar' && (
                <RegionalTaxCalendar
                  variant="compact"
                  onAskAssistantQuestion={(region, question) => {
                    setSelectedTaxRegion(region);
                    setActiveTab('ai');
                    handleSendAiMessage(question, region);
                  }}
                />
              )}

              {/* TAB 4: LIVE SUPPORT SESSION */}
              {activeTab === 'live' && (
                <div className="flex-1 flex flex-col min-h-0 bg-slate-50/50 dark:bg-[#0a1222]">
                  
                  {!liveSessionActive ? (
                    // Pre-Filled Regional Tax & Accounting Inquiry Window
                    <div className="flex-1 overflow-y-auto p-4 space-y-3.5">
                      {/* Jurisdiction Filter Header */}
                      <div className="p-3 bg-white dark:bg-[#0e192e] rounded-2xl border border-slate-200 dark:border-slate-800 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5 text-[11px] font-bold text-[#0866FF] dark:text-[#84cc16]">
                            <Scale className="w-3.5 h-3.5 shrink-0" />
                            <span>
                              {liveJurisdictionFilter === 'ALL'
                                ? 'All Regional Tax Desks'
                                : `Filtered for ${
                                    REGIONAL_TAX_PROFILES.find(
                                      (p) => p.code === liveJurisdictionFilter
                                    )?.country ?? ''
                                  } (${
                                    REGIONAL_TAX_PROFILES.find(
                                      (p) => p.code === liveJurisdictionFilter
                                    )?.authorityShort ?? ''
                                  })`}
                            </span>
                          </div>
                          {liveJurisdictionFilter !== 'ALL' && (
                            <button
                              type="button"
                              onClick={() => setLiveJurisdictionFilter('ALL')}
                              className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white whitespace-nowrap shrink-0 cursor-pointer"
                            >
                              Show All 7 Desks
                            </button>
                          )}
                        </div>

                        <div className="flex items-center gap-1 overflow-x-auto pb-0.5 scrollbar-thin">
                          <button
                            type="button"
                            onClick={() => setLiveJurisdictionFilter('ALL')}
                            className={`shrink-0 px-2 py-1 rounded-lg text-[10px] font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                              liveJurisdictionFilter === 'ALL'
                                ? 'bg-[#0866FF] dark:bg-[#84cc16] text-white dark:text-[#0b1528] border-[#0866FF] dark:border-[#84cc16]'
                                : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            All
                          </button>
                          {REGIONAL_TAX_PROFILES.map((profile) => {
                            const isSelected = liveJurisdictionFilter === profile.code;
                            return (
                              <button
                                key={profile.code}
                                type="button"
                                onClick={() => {
                                  setSharedTaxRegion(profile.code);
                                  applyLiveJurisdictionSelection(profile.code);
                                }}
                                className={`shrink-0 px-2 py-1 rounded-lg text-[10px] font-bold border transition-colors cursor-pointer whitespace-nowrap ${
                                  isSelected
                                    ? 'bg-[#0866FF] dark:bg-[#84cc16] text-white dark:text-[#0b1528] border-[#0866FF] dark:border-[#84cc16]'
                                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-slate-300'
                                }`}
                              >
                                {profile.flag} {profile.code}
                              </button>
                            );
                          })}
                        </div>

                        {/* Matched Specialist(s) */}
                        <div className="pt-1 border-t border-slate-100 dark:border-slate-800">
                          {liveJurisdictionFilter === 'ALL' ? (
                            <div className="flex flex-wrap items-center gap-1.5">
                              {LIVE_SUPPORT_SPECIALISTS.map((s) => (
                                <button
                                  key={s.region}
                                  type="button"
                                  onClick={() => {
                                    setSharedTaxRegion(s.region);
                                    applyLiveJurisdictionSelection(s.region);
                                  }}
                                  className="inline-flex items-center gap-1.5 bg-slate-50 dark:bg-slate-800/90 hover:bg-blue-50 dark:hover:bg-slate-800 px-2 py-1 rounded-lg text-[10px] font-semibold text-slate-700 dark:text-slate-200 border border-slate-200/70 dark:border-slate-700 cursor-pointer whitespace-nowrap"
                                >
                                  <span>{s.flag}</span>
                                  <span>{s.name.split(',')[0]}</span>
                                  <span className="text-slate-400">· {s.authorityShort}</span>
                                </button>
                              ))}
                            </div>
                          ) : (
                            (() => {
                              const specialist = getSpecialistForTaxRegion(
                                liveJurisdictionFilter
                              );
                              return (
                                <div className="flex items-center gap-2.5">
                                  <img
                                    src={specialist.avatar}
                                    alt={specialist.name}
                                    className="w-9 h-9 rounded-full object-cover object-top border border-[#84cc16] shrink-0"
                                    referrerPolicy="no-referrer"
                                  />
                                  <div className="min-w-0 flex-1">
                                    <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1.5 truncate">
                                      <span>{specialist.name}</span>
                                      <span aria-hidden="true">{specialist.flag}</span>
                                    </div>
                                    <div className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                                      {specialist.location} · {specialist.specialties}
                                    </div>
                                  </div>
                                </div>
                              );
                            })()
                          )}
                        </div>
                      </div>

                      {/* Pre-filled Dashboard Context Summary when launched from Compliance Dashboard */}
                      {liveInquiryPrefillMeta && (
                        <div className="px-3 py-2.5 rounded-xl bg-blue-50/70 dark:bg-blue-950/30 border border-blue-200/80 dark:border-blue-800/70 text-[11px] space-y-1">
                          <div className="flex items-center justify-between gap-2 font-bold text-[#0866FF] dark:text-blue-200">
                            <span>Pre-Filled Compliance Context</span>
                            {typeof liveInquiryPrefillMeta.readinessPercent ===
                              'number' && (
                              <span className="tabular-nums">
                                Readiness: {liveInquiryPrefillMeta.readinessPercent}%
                              </span>
                            )}
                          </div>
                          {liveInquiryPrefillMeta.obligationsDue &&
                            liveInquiryPrefillMeta.obligationsDue.length > 0 && (
                              <div className="text-[10px] text-slate-600 dark:text-slate-300 leading-snug">
                                Open filings:{' '}
                                {liveInquiryPrefillMeta.obligationsDue.join(' · ')}
                              </div>
                            )}
                        </div>
                      )}

                      {/* Launch Form */}
                      <form onSubmit={handleStartLiveSession} className="space-y-2.5">
                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">
                              Your Name *
                            </label>
                            <input
                              type="text"
                              required
                              placeholder="e.g. Amara Nwosu"
                              value={liveFormData.name}
                              onChange={(e) =>
                                setLiveFormData({ ...liveFormData, name: e.target.value })
                              }
                              className="w-full text-xs px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-hidden focus:ring-1 focus:ring-[#0866FF]"
                            />
                          </div>

                          <div>
                            <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">
                              Business Name
                            </label>
                            <input
                              type="text"
                              placeholder="e.g. Apex Logistics Ltd"
                              value={liveFormData.businessName}
                              onChange={(e) =>
                                setLiveFormData({
                                  ...liveFormData,
                                  businessName: e.target.value,
                                })
                              }
                              className="w-full text-xs px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-hidden focus:ring-1 focus:ring-[#0866FF]"
                            />
                          </div>
                        </div>

                        <div className="grid grid-cols-2 gap-2">
                          <div>
                            <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">
                              Tax Jurisdiction
                            </label>
                            <select
                              value={liveFormData.taxRegion}
                              onChange={(e) => {
                                const nextRegion = e.target.value as TaxRegionCode;
                                setSharedTaxRegion(nextRegion);
                                applyLiveJurisdictionSelection(nextRegion);
                              }}
                              className="w-full text-xs px-2.5 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                            >
                              {REGIONAL_TAX_PROFILES.map((profile) => (
                                <option key={profile.code} value={profile.code}>
                                  {profile.flag} {profile.country} ({profile.authorityShort})
                                </option>
                              ))}
                            </select>
                          </div>

                          <div>
                            <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">
                              Consultation Subject
                            </label>
                            <select
                              value={liveFormData.topic}
                              onChange={(e) =>
                                setLiveFormData({ ...liveFormData, topic: e.target.value })
                              }
                              className="w-full text-xs px-2.5 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white"
                            >
                              {REGIONAL_TAX_PROFILES.map((profile) => (
                                <option
                                  key={profile.code}
                                  value={`${profile.authorityShort} Regulatory Compliance & Filing Review`}
                                >
                                  {profile.authorityShort} Compliance & Filing Review
                                </option>
                              ))}
                              <option value="Tax Audit & Withholding">
                                Tax Audit & Withholding
                              </option>
                              <option value="Year-End Account Closure">
                                Year-End Account Closure
                              </option>
                              <option value="Bank / M-Pesa Feed Sync">
                                Bank / M-Pesa Feed Sync
                              </option>
                              <option value="General Inquiry">General Question</option>
                            </select>
                          </div>
                        </div>

                        <div>
                          <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">
                            Pre-Filled Inquiry Summary
                          </label>
                          <textarea
                            rows={3}
                            value={liveFormData.inquiryDetails}
                            onChange={(e) =>
                              setLiveFormData({
                                ...liveFormData,
                                inquiryDetails: e.target.value,
                              })
                            }
                            placeholder="Describe your VAT, CIT, WHT, or e-invoicing inquiry..."
                            className="w-full text-xs px-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-900 dark:text-white focus:outline-hidden focus:ring-1 focus:ring-[#0866FF] resize-none leading-relaxed"
                          />
                        </div>

                        <button
                          type="submit"
                          disabled={connectingProgress}
                          className="w-full py-2.5 rounded-xl bg-[#0866FF] dark:bg-blue-600 hover:bg-[#0652CC] text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-[#0866FF]/25 transition-all cursor-pointer"
                        >
                          {connectingProgress ? (
                            <>
                              <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                              <span>
                                Connecting to {liveSpecialist.name.split(',')[0]}...
                              </span>
                            </>
                          ) : (
                            <>
                              <Headphones className="w-3.5 h-3.5 text-[#84cc16]" />
                              <span>
                                Start {liveSpecialist.authorityShort} Expert Session
                              </span>
                            </>
                          )}
                        </button>
                      </form>
                    </div>
                  ) : (
                    // Active Live Support Session
                    <div className="flex-1 flex flex-col min-h-0">
                      
                      {/* Active Agent Banner */}
                      <div className="p-3 bg-white dark:bg-[#0c1527] border-b border-slate-200 dark:border-slate-800 flex items-center justify-between shrink-0">
                        <div className="flex items-center gap-2.5">
                          <img
                            src={liveSpecialist.avatar}
                            alt={liveSpecialist.name}
                            className="w-8 h-8 rounded-full object-cover object-top border border-[#84cc16]"
                            referrerPolicy="no-referrer"
                          />
                          <div>
                            <div className="text-xs font-bold text-slate-900 dark:text-white flex items-center gap-1">
                              <span>{liveSpecialist.name}</span>
                              <span>{liveSpecialist.flag}</span>
                            </div>
                            <div className="text-[10px] text-slate-500 dark:text-slate-400">
                              {liveSpecialist.title}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => {
                              window.open('https://wa.me/2348000000000?text=Hello%20MsmeBooks%20Support,%20I%20am%20chatting%20regarding%20my%20business%20books', '_blank');
                            }}
                            className="px-2 py-1 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-[10px] font-bold flex items-center gap-1"
                            title="Continue in WhatsApp"
                          >
                            <span>WhatsApp</span>
                            <ExternalLink className="w-2.5 h-2.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => setLiveSessionActive(false)}
                            className="p-1 rounded-lg text-slate-400 hover:text-slate-600 text-[10px]"
                            title="End Session"
                          >
                            End
                          </button>
                        </div>
                      </div>

                      {/* Live Messages List */}
                      <div className="flex-1 overflow-y-auto p-4 space-y-3.5 text-xs">
                        {liveMessages.map((msg) => {
                          const isUser = msg.sender === 'user';
                          return (
                            <div 
                              key={msg.id}
                              className={`flex items-start gap-2 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
                            >
                              {!isUser && (
                                <img
                                  src={msg.agentAvatar}
                                  alt={msg.agentName}
                                  className="w-6 h-6 rounded-full object-cover object-top shrink-0 mt-0.5"
                                  referrerPolicy="no-referrer"
                                />
                              )}

                              <div className={`max-w-[85%] rounded-2xl p-3 ${
                                isUser 
                                  ? 'bg-[#0866FF] text-white rounded-tr-xs' 
                                  : 'bg-white dark:bg-[#0e192e] text-slate-800 dark:text-slate-200 border border-slate-200/80 dark:border-slate-800 rounded-tl-xs shadow-xs'
                              }`}>
                                <div className="whitespace-pre-line leading-relaxed">
                                  {msg.text}
                                </div>

                                {msg.actionType === 'consultation' && (
                                  <div className="mt-2.5 pt-2 border-t border-slate-100 dark:border-slate-800">
                                    <button
                                      type="button"
                                      onClick={onOpenConsultation}
                                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#84cc16] text-[#0866FF] font-extrabold text-[10px] shadow-xs"
                                    >
                                      <Calendar className="w-3 h-3" />
                                      <span>Book Priority Zoom Video</span>
                                    </button>
                                  </div>
                                )}

                                <div className={`text-[9px] mt-1 text-right ${isUser ? 'text-blue-200' : 'text-slate-400'}`}>
                                  {msg.timestamp}
                                </div>
                              </div>
                            </div>
                          );
                        })}

                        {isAgentTyping && (
                          <div className="flex items-center gap-2 text-slate-400 text-xs italic">
                            <span>{liveSpecialist.name.split(' ')[0]} is typing...</span>
                            <span className="w-1.5 h-1.5 rounded-full bg-[#84cc16] animate-ping" />
                          </div>
                        )}
                        <div ref={messagesEndRef} />
                      </div>

                      {/* Live Input */}
                      <div className="p-3 bg-white dark:bg-[#0c1527] border-t border-slate-200 dark:border-slate-800 shrink-0">
                        <form 
                          onSubmit={(e) => {
                            e.preventDefault();
                            handleSendLiveMessage();
                          }}
                          className="flex items-center gap-2"
                        >
                          <input
                            type="text"
                            value={liveInput}
                            onChange={(e) => setLiveInput(e.target.value)}
                            placeholder={`Reply to ${liveSpecialist.name.split(' ')[0]}...`}
                            className="flex-1 bg-slate-100 dark:bg-slate-800/70 text-slate-900 dark:text-white placeholder:text-slate-400 text-xs px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 focus:outline-hidden"
                          />
                          <button
                            type="submit"
                            disabled={!liveInput.trim() || isAgentTyping}
                            className="p-2.5 rounded-xl bg-[#0866FF] dark:bg-blue-600 hover:bg-[#0652CC] text-white disabled:opacity-40 transition-all"
                          >
                            <Send className="w-4 h-4 text-[#84cc16]" />
                          </button>
                        </form>
                      </div>

                    </div>
                  )}

                </div>
              )}

              {/* TAB 3: QUICK FAQS */}
              {activeTab === 'faq' && (
                <div className="flex-1 flex flex-col min-h-0 bg-slate-50/50 dark:bg-[#0a1222] p-4 overflow-y-auto">
                  
                  {/* Search Bar */}
                  <div className="relative mb-4">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-3" />
                    <input
                      type="text"
                      placeholder="Search topics (e.g. offline, Excel, VAT, multi-currency)..."
                      value={faqSearchQuery}
                      onChange={(e) => setFaqSearchQuery(e.target.value)}
                      className="w-full text-xs pl-8 pr-3 py-2 rounded-xl bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-800 dark:text-white"
                    />
                  </div>

                  <div className="space-y-2.5">
                    {KNOWLEDGE_BASE
                      .filter(faq => 
                        !faqSearchQuery.trim() || 
                        faq.question.toLowerCase().includes(faqSearchQuery.toLowerCase()) || 
                        faq.answer.toLowerCase().includes(faqSearchQuery.toLowerCase()) ||
                        faq.tags.some(t => t.toLowerCase().includes(faqSearchQuery.toLowerCase()))
                      )
                      .map((faq, idx) => (
                        <div 
                          key={idx}
                          className="p-3.5 bg-white dark:bg-[#0e192e] rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-2xs"
                        >
                          <div className="text-xs font-bold text-slate-900 dark:text-white flex items-start gap-2">
                            <span className="text-[#84cc16] font-extrabold shrink-0">Q:</span>
                            <span>{faq.question}</span>
                          </div>
                          <p className="text-xs text-slate-600 dark:text-slate-300 mt-2 leading-relaxed">
                            {faq.answer}
                          </p>
                          <div className="mt-2.5 flex items-center gap-1 flex-wrap">
                            {faq.tags.map((tag, tIdx) => (
                              <span key={tIdx} className="text-[9px] bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 px-2 py-0.5 rounded-md">
                                #{tag}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                  </div>

                  {/* Footer callout */}
                  <div className="mt-6 p-4 rounded-2xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 text-center">
                    <div className="text-xs font-bold text-[#0866FF] dark:text-blue-300 mb-1">
                      Need specialized advice?
                    </div>
                    <p className="text-[11px] text-slate-600 dark:text-slate-400 mb-3">
                      Our chartered accounting team can review your specific trial balance or tax query.
                    </p>
                    <button
                      type="button"
                      onClick={onOpenConsultation}
                      className="px-4 py-2 rounded-xl bg-[#0866FF] dark:bg-blue-600 text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-sm"
                    >
                      <Calendar className="w-3.5 h-3.5 text-[#84cc16]" />
                      <span>Book Free Specialist Call</span>
                    </button>
                  </div>

                </div>
              )}
            </>
          )}

        </div>
      )}
    </>
  );
};
