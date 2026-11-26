import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  MessageSquare,
  X,
  Send,
  Clock,
  ShieldCheck,
  CheckCheck,
  Minimize2,
  Sparkles,
} from 'lucide-react';
import { CurrencyCode, TemplateItem } from '../types/marketplace';
import { formatCurrency } from '../utils/currency';

interface AskVendorChatWidgetProps {
  template: TemplateItem;
  selectedCurrency: CurrencyCode;
}

interface ChatMessage {
  id: string;
  sender: 'user' | 'vendor';
  text: string;
  timestamp: string;
  delivered?: boolean;
}

const VENDOR_RESPONSE_TIMES: Record<string, string> = {
  'vnd-msmebooks-official': '28 mins',
  'vnd-hospitality': '52 mins',
  'vnd-hyperion': '1.4 hrs',
  'vnd-couture': '1.8 hrs',
  'vnd-culinary': '1.9 hrs',
  'vnd-enterprise': '2.6 hrs',
};

const getNowTime = (): string => {
  try {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return 'Just now';
  }
};

export const AskVendorChatWidget: React.FC<AskVendorChatWidgetProps> = ({
  template,
  selectedCurrency,
}) => {
  const avgResponseTime =
    template.vendor.averageResponseTime ||
    VENDOR_RESPONSE_TIMES[template.vendor.id] ||
    '1.8 hrs';

  const [isOpen, setIsOpen] = useState(false);
  const [socketStatus, setSocketStatus] = useState<'idle' | 'connecting' | 'connected'>('idle');
  const [isVendorTyping, setIsVendorTyping] = useState(false);
  const [inputText, setInputText] = useState('');
  const [unreadCount, setUnreadCount] = useState(1);
  const [messages, setMessages] = useState<ChatMessage[]>(() => [
    {
      id: `welcome-${template.id}`,
      sender: 'vendor',
      text: `Hi! Welcome to ${template.vendor.name} support for "${template.title}". Ask anything about ${template.compatibleModules[0] || 'MsmeBooks'} integration, pricing, or setup.`,
      timestamp: getNowTime(),
    },
  ]);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const timersRef = useRef<number[]>([]);

  // Reset conversation neatly when switching templates
  useEffect(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
    setMessages([
      {
        id: `welcome-${template.id}`,
        sender: 'vendor',
        text: `Hi! Welcome to ${template.vendor.name} support for "${template.title}". Ask anything about ${template.compatibleModules[0] || 'MsmeBooks'} integration, pricing, or setup.`,
        timestamp: getNowTime(),
      },
    ]);
    setIsVendorTyping(false);
    setUnreadCount(1);
  }, [template.id, template.title, template.vendor.name, template.compatibleModules]);

  // Cleanup simulated socket timers on unmount
  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  // Simulated socket handshake when chat window opens
  useEffect(() => {
    if (!isOpen) return;
    setUnreadCount(0);

    if (socketStatus === 'idle') {
      setSocketStatus('connecting');
      const connectTimer = window.setTimeout(() => {
        setSocketStatus('connected');
      }, 420);
      timersRef.current.push(connectTimer);
    }
  }, [isOpen, socketStatus]);

  // Keep latest message scrolled into view
  useEffect(() => {
    if (isOpen && scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = scrollContainerRef.current.scrollHeight;
    }
  }, [messages, isVendorTyping, isOpen]);

  const quickQueries = useMemo(
    () => [
      `Does this sync with ${template.compatibleModules[0] || 'MsmeBooks POS'}?`,
      template.implementationCostUSD
        ? 'What does optional setup include?'
        : 'What license options are included?',
      'Which payment gateways work out of the box?',
    ],
    [template]
  );

  const buildVendorReply = (query: string): string => {
    const q = query.toLowerCase();

    // Check FAQ match first
    const matchedFaq = template.faqs?.find(
      (f) =>
        f.question.toLowerCase().includes(q) ||
        q
          .split(/\s+/)
          .some((word) => word.length > 4 && f.question.toLowerCase().includes(word))
    );
    if (matchedFaq) {
      return `${matchedFaq.answer} (Verified by ${template.vendor.name})`;
    }

    if (
      q.includes('setup') ||
      q.includes('implement') ||
      q.includes('install') ||
      q.includes('onboard')
    ) {
      if (template.implementationCostUSD && template.implementationCostUSD > 0) {
        return `Optional implementation is ${formatCurrency(
          template.implementationCostUSD,
          selectedCurrency
        )} separated from the theme cost, covering: ${
          template.implementationScope || 'workspace configuration and gateway onboarding'
        }.`;
      }
      return template.isFree
        ? `You can connect "${template.title}" free directly into your active MsmeBooks back office workspace with zero setup fee.`
        : `Deployment takes ~60 seconds via 1-Click MsmeBooks Install, backed by full setup documentation (${template.techSpecs.documentation}).`;
    }

    if (q.includes('price') || q.includes('cost') || q.includes('license') || q.includes('free')) {
      const baseCost = template.isFree
        ? 'Free (MsmeBooks Official Community License)'
        : `${formatCurrency(template.priceUSD, selectedCurrency)} for Single Store (${template.techSpecs.licenseType})`;
      return `Theme Cost: ${baseCost}. Multi-Store (5 workspaces) and Lifetime Corp licenses are also selectable above.`;
    }

    if (
      q.includes('payment') ||
      q.includes('gateway') ||
      q.includes('mpesa') ||
      q.includes('paystack') ||
      q.includes('currency')
    ) {
      return `All regional MsmeBooks gateways work natively — Paystack, Flutterwave, M-Pesa STK Push, Ozow Instant EFT, Fawry, and Stripe — supporting NGN, KES, GHS, ZAR, USD, GBP & EUR.`;
    }

    if (
      q.includes('sync') ||
      q.includes('pos') ||
      q.includes('module') ||
      q.includes('back office') ||
      q.includes('inventory')
    ) {
      return `"${template.title}" natively connects with: ${template.compatibleModules.join(
        ', '
      )}. Updates flow straight to your MsmeBooks ledger with zero duplicate entry.`;
    }

    if (
      q.includes('tech') ||
      q.includes('stack') ||
      q.includes('mobile') ||
      q.includes('responsive') ||
      q.includes('custom')
    ) {
      return `Built with ${template.techSpecs.framework}. ${
        template.techSpecs.responsive ? '100% mobile & tablet responsive. ' : ''
      }Files included: ${template.techSpecs.filesIncluded.join(', ')}.`;
    }

    return `Great question! "${template.title}" includes ${template.features
      .slice(0, 2)
      .join(' & ')}. Our team typically responds to custom workspace inquiries within ${avgResponseTime}.`;
  };

  const handleSendQuery = (overrideText?: string) => {
    const trimmed = (overrideText ?? inputText).trim();
    if (!trimmed) return;

    const msgId = `usr-${Date.now()}`;
    const userMsg: ChatMessage = {
      id: msgId,
      sender: 'user',
      text: trimmed,
      timestamp: getNowTime(),
      delivered: false,
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!overrideText) setInputText('');

    if (socketStatus !== 'connected') {
      setSocketStatus('connected');
    }

    // 1. Simulated socket delivery ack
    const ackTimer = window.setTimeout(() => {
      setMessages((prev) =>
        prev.map((m) => (m.id === msgId ? { ...m, delivered: true } : m))
      );
      setIsVendorTyping(true);
    }, 260);

    // 2. Simulated socket vendor reply payload
    const replyTimer = window.setTimeout(() => {
      setIsVendorTyping(false);
      const replyMsg: ChatMessage = {
        id: `vnd-${Date.now()}`,
        sender: 'vendor',
        text: buildVendorReply(trimmed),
        timestamp: getNowTime(),
      };
      setMessages((prev) => [...prev, replyMsg]);
      if (!isOpen) {
        setUnreadCount((c) => c + 1);
      }
    }, 1050);

    timersRef.current.push(ackTimer, replyTimer);
  };

  return (
    <div
      className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[55]"
      onClick={(e) => e.stopPropagation()}
    >
      {/* Expanded Chat Window */}
      {isOpen && (
        <div
          className="mb-3 w-[320px] sm:w-[360px] max-w-[calc(100vw-2rem)] bg-white dark:bg-[#0F172A] rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col animate-fade-in"
          role="dialog"
          aria-label={`Live chat with ${template.vendor.name}`}
        >
          {/* Chat Header */}
          <div className="px-4 py-3 bg-[#0A3D91] text-white flex items-center justify-between gap-2 shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative shrink-0">
                <img
                  src={template.vendor.avatar}
                  alt={template.vendor.name}
                  className="w-9 h-9 rounded-full object-cover border border-white/30"
                />
                <span
                  className={`absolute bottom-0 right-0 w-2.5 h-2.5 rounded-full ring-2 ring-[#0A3D91] ${
                    socketStatus === 'connected' ? 'bg-[#84CC16]' : 'bg-amber-400 animate-pulse'
                  }`}
                />
              </div>

              <div className="min-w-0">
                <div className="flex items-center gap-1">
                  <span className="text-xs font-extrabold truncate">
                    {template.vendor.name}
                  </span>
                  {template.vendor.verified && (
                    <ShieldCheck className="w-3.5 h-3.5 text-[#84CC16] shrink-0" />
                  )}
                </div>
                <div className="flex items-center gap-1.5 text-[10px] text-blue-100">
                  <span>
                    {socketStatus === 'connecting'
                      ? 'Connecting socket...'
                      : isVendorTyping
                      ? 'Typing reply...'
                      : 'Live channel open'}
                  </span>
                  <span>·</span>
                  <span className="inline-flex items-center gap-0.5 font-bold text-[#84CC16]">
                    <Clock className="w-2.5 h-2.5" />
                    Avg {avgResponseTime}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg text-blue-100 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="Minimize vendor chat"
              >
                <Minimize2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg text-blue-100 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                aria-label="Close vendor chat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Average Response Time SLA Banner */}
          <div className="px-3.5 py-2 bg-blue-50/80 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 flex items-center justify-between text-[11px]">
            <span className="text-slate-600 dark:text-slate-300 font-medium flex items-center gap-1.5">
              <Sparkles className="w-3 h-3 text-[#0F52BA] dark:text-[#84CC16]" />
              Average Response Time:
            </span>
            <strong className="text-[#0F52BA] dark:text-[#84CC16] font-extrabold">
              {avgResponseTime}
            </strong>
          </div>

          {/* Messages Stream */}
          <div
            ref={scrollContainerRef}
            className="p-3.5 h-64 overflow-y-auto space-y-3 bg-slate-50/60 dark:bg-slate-950/40"
          >
            {messages.map((msg) => (
              <div
                key={msg.id}
                className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`max-w-[85%] px-3 py-2 rounded-2xl text-xs leading-relaxed shadow-2xs ${
                    msg.sender === 'user'
                      ? 'bg-[#0F52BA] text-white rounded-br-xs'
                      : 'bg-white dark:bg-slate-800 text-slate-800 dark:text-slate-100 border border-slate-200 dark:border-slate-700 rounded-bl-xs'
                  }`}
                >
                  {msg.text}
                </div>
                <div className="mt-1 flex items-center gap-1 text-[10px] text-slate-400">
                  <span>{msg.timestamp}</span>
                  {msg.sender === 'user' && (
                    <CheckCheck
                      className={`w-3 h-3 ${
                        msg.delivered ? 'text-[#0F52BA] dark:text-[#84CC16]' : 'text-slate-400'
                      }`}
                    />
                  )}
                </div>
              </div>
            ))}

            {isVendorTyping && (
              <div className="flex items-start">
                <div className="px-3 py-2 rounded-2xl rounded-bl-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-300 flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0F52BA] dark:bg-[#84CC16] animate-bounce" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0F52BA] dark:bg-[#84CC16] animate-bounce [animation-delay:150ms]" />
                  <span className="w-1.5 h-1.5 rounded-full bg-[#0F52BA] dark:bg-[#84CC16] animate-bounce [animation-delay:300ms]" />
                  <span className="ml-1 text-[11px] font-medium">Replying...</span>
                </div>
              </div>
            )}
          </div>

          {/* Quick Suggested Queries */}
          <div className="px-3 py-2 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex items-center gap-1.5 overflow-x-auto">
            {quickQueries.map((q) => (
              <button
                key={q}
                type="button"
                onClick={() => handleSendQuery(q)}
                className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 text-[10px] font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Message Input Composer */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSendQuery();
            }}
            className="p-2.5 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2 shrink-0"
          >
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={`Ask ${template.vendor.name.split(' ')[0]} a question...`}
              aria-label="Ask the vendor a question"
              className="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#0F52BA]"
            />
            <button
              type="submit"
              disabled={!inputText.trim()}
              className="p-2 rounded-xl bg-[#0F52BA] hover:bg-[#0A3D91] disabled:opacity-45 text-white transition-colors cursor-pointer shrink-0"
              aria-label="Send message to vendor"
            >
              <Send className="w-4 h-4 text-[#84CC16]" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Chat Bubble Trigger */}
      <div className="flex justify-end">
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          className="group relative inline-flex items-center gap-2.5 pl-2.5 pr-4 py-2 rounded-full bg-[#0F52BA] hover:bg-[#0A3D91] text-white shadow-2xl border border-blue-400/40 transition-all hover:scale-103 cursor-pointer"
          aria-label="Ask the Vendor live chat"
          aria-expanded={isOpen}
        >
          <div className="relative">
            <img
              src={template.vendor.avatar}
              alt={template.vendor.name}
              className="w-8 h-8 rounded-full object-cover border border-white/40"
            />
            <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-[#84CC16] ring-2 ring-[#0F52BA]" />
          </div>

          <div className="text-left">
            <span className="text-xs font-black flex items-center gap-1 leading-tight">
              <MessageSquare className="w-3.5 h-3.5 text-[#84CC16]" />
              <span>Ask the Vendor</span>
            </span>
            <span className="text-[10px] text-blue-100 block leading-tight">
              Avg reply: <strong className="text-[#84CC16]">{avgResponseTime}</strong>
            </span>
          </div>

          {unreadCount > 0 && !isOpen && (
            <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-[#84CC16] text-[#0A3D91] text-[10px] font-black flex items-center justify-center ring-2 ring-white dark:ring-slate-900">
              {unreadCount}
            </span>
          )}
        </button>
      </div>
    </div>
  );
};
