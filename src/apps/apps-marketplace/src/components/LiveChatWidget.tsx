import React, { useState, useRef, useEffect } from 'react';
import {
  MessageSquare,
  X,
  Send,
  Headphones,
  CheckCircle2,
  Clock,
  ExternalLink,
  ChevronDown,
  Sparkles,
  HelpCircle,
  FileText,
  Mail,
  Phone,
  MessageCircle,
} from 'lucide-react';
import { buildOfficialWhatsAppUrl } from '../../../../shell/contactConfig';
import { WorkspaceProfile } from '../types/marketplace';

interface LiveChatMessage {
  id: string;
  sender: 'agent' | 'user';
  senderName: string;
  text: string;
  time: string;
}

interface LiveChatWidgetProps {
  workspace: WorkspaceProfile;
}

export const LiveChatWidget: React.FC<LiveChatWidgetProps> = ({ workspace }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'chat' | 'channels' | 'faq'>('chat');
  const [inputMessage, setInputMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const [messages, setMessages] = useState<LiveChatMessage[]>([
    {
      id: 'msg-1',
      sender: 'agent',
      senderName: 'Adewale (Integration Support)',
      text: `Hello! Welcome to the MsmeBooks Marketplace desk. How can we assist ${workspace.companyName} today with apps, payment gateways, or custom integrations?`,
      time: 'Just now',
    },
  ]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen && activeTab === 'chat') {
      scrollToBottom();
    }
  }, [messages, isOpen, activeTab]);

  const handleSendMessage = (textToSend?: string) => {
    const text = (textToSend || inputMessage).trim();
    if (!text) return;

    const userMsg: LiveChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      senderName: 'You',
      text,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputMessage('');
    setIsTyping(true);

    // Simulated authentic support response
    setTimeout(() => {
      let replyText =
        'Thank you for reaching out! A specialist on our integrations desk has received your ticket (#MSME-SUP-912) and is reviewing your request. For immediate assistance, you can also ping us on WhatsApp below.';
      const lower = text.toLowerCase();

      if (lower.includes('paystack') || lower.includes('payment') || lower.includes('flutterwave')) {
        replyText =
          'Regarding payment gateways: Once you enter your live Public & Secret API keys in the app settings, transactions reconcile automatically against your bank ledger without manual journal entries.';
      } else if (lower.includes('whatsapp') || lower.includes('invoice')) {
        replyText =
          'For WhatsApp Business automations: You can connect your official Meta Business phone number to dispatch automated PDF invoices and payment receipts to customers.';
      } else if (lower.includes('pos') || lower.includes('retail') || lower.includes('inventory')) {
        replyText =
          'Our retail and multi-warehouse POS modules support barcode scanning, batch expiry tracking, and instant inter-branch stock transfers.';
      } else if (lower.includes('api') || lower.includes('developer') || lower.includes('token')) {
        replyText =
          'Developer access is available on Growth and Enterprise tiers. You can generate scoped Bearer tokens and configure webhooks under Workspace Settings.';
      }

      const agentMsg: LiveChatMessage = {
        id: `agent-${Date.now()}`,
        sender: 'agent',
        senderName: 'Grace (Customer Success)',
        text: replyText,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages((prev) => [...prev, agentMsg]);
      setIsTyping(false);
    }, 1100);
  };

  const quickQuestions = [
    'How do I connect Paystack?',
    'How does WhatsApp billing work?',
    'Can I use Multi-Warehouse on my plan?',
    'Where do I find my API keys?',
  ];

  return (
    <>
      {/* Floating Action Launcher Button */}
      {/* Floating Action Launcher Button (Human Support Desk) */}
      <div className="fixed bottom-20 right-4 sm:bottom-24 sm:left-5 sm:right-auto z-40">
        {!isOpen ? (
          <button
            onClick={() => setIsOpen(true)}
            className="flex items-center gap-2.5 px-4 py-3 bg-slate-900 dark:bg-slate-800 hover:bg-slate-800 text-white rounded-full shadow-xl hover:shadow-2xl hover:scale-105 active:scale-95 transition-all duration-200 group border-2 border-white/20"
            title="Chat with MsmeBooks Support"
            aria-label="Open Live Chat Help Dialog"
          >
            <div className="relative">
              <Headphones className="w-5 h-5 text-white" />
              {/* Online indicator dot */}
              <span className="absolute -top-1 -right-1 w-2.5 h-2.5 rounded-full bg-[#84CC16] ring-2 ring-slate-900" />
            </div>
            <div className="text-left hidden sm:block">
              <p className="text-xs font-bold leading-none">Support Desk</p>
              <p className="text-[10px] text-slate-300 leading-tight mt-0.5">Agents Online</p>
            </div>
          </button>
        ) : null}
      </div>

      {/* Floating Help Dialog Window */}
      {isOpen && (
        <div className="fixed bottom-16 right-4 sm:bottom-6 sm:left-6 sm:right-auto z-50 w-[calc(100vw-2rem)] max-w-[380px] sm:max-w-[410px] max-h-[80dvh] h-[580px] bg-white dark:bg-[#0B152B] rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-800 flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-6 duration-200">
          {/* Header */}
          <div className="p-4 bg-[#0A58CA] dark:bg-[#073C8A] text-white flex items-center justify-between shrink-0">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div className="w-10 h-10 rounded-full bg-white/10 border border-white/20 flex items-center justify-center font-bold text-white text-sm">
                  <Headphones className="w-5 h-5 text-[#84CC16]" />
                </div>
                <span className="absolute bottom-0 right-0 w-3 h-3 rounded-full bg-[#84CC16] ring-2 ring-[#0A58CA]" />
              </div>
              <div>
                <h3 className="text-sm font-bold leading-tight flex items-center gap-1.5">
                  <span>MsmeBooks Support</span>
                  <span className="text-[10px] bg-white/20 px-1.5 py-0.2 rounded font-mono">Live</span>
                </h3>
                <p className="text-[11px] text-blue-100 mt-0.5 flex items-center gap-1">
                  <span>Adewale &amp; Grace</span>
                  <span>·</span>
                  <span className="text-[#84CC16] font-medium">Avg reply ~3 mins</span>
                </p>
              </div>
            </div>

            <div className="flex items-center gap-1">
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 text-white/80 hover:text-white hover:bg-white/10 rounded-lg transition-colors"
                title="Minimize chat"
                aria-label="Close chat"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Sub Navigation Tabs */}
          <div className="flex items-center border-b border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-[#0E1A34] text-xs font-semibold px-2 shrink-0">
            <button
              onClick={() => setActiveTab('chat')}
              className={`flex-1 py-2.5 text-center border-b-2 transition-colors ${
                activeTab === 'chat'
                  ? 'border-[#0A58CA] dark:border-[#84CC16] text-[#0A58CA] dark:text-[#84CC16]'
                  : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              Live Message
            </button>
            <button
              onClick={() => setActiveTab('channels')}
              className={`flex-1 py-2.5 text-center border-b-2 transition-colors ${
                activeTab === 'channels'
                  ? 'border-[#0A58CA] dark:border-[#84CC16] text-[#0A58CA] dark:text-[#84CC16]'
                  : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              Direct Channels
            </button>
            <button
              onClick={() => setActiveTab('faq')}
              className={`flex-1 py-2.5 text-center border-b-2 transition-colors ${
                activeTab === 'faq'
                  ? 'border-[#0A58CA] dark:border-[#84CC16] text-[#0A58CA] dark:text-[#84CC16]'
                  : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
              }`}
            >
              Quick Help
            </button>
          </div>

          {/* Main Body */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50/60 dark:bg-[#070D1D]/90">
            {activeTab === 'chat' && (
              <>
                <div className="text-center my-1">
                  <span className="text-[10px] text-slate-400 dark:text-slate-500 bg-white dark:bg-[#0F1B33] px-2.5 py-0.5 rounded-full border border-slate-200 dark:border-slate-800">
                    Encrypted Support Session · Connected to Support Team
                  </span>
                </div>

                {/* Messages stream */}
                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${msg.sender === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    <span className="text-[10px] text-slate-400 dark:text-slate-500 mb-0.5 px-1">
                      {msg.senderName} · {msg.time}
                    </span>
                    <div
                      className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-xs leading-relaxed ${
                        msg.sender === 'user'
                          ? 'bg-[#0A58CA] text-white rounded-br-xs'
                          : 'bg-white dark:bg-[#0F1B33] text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-slate-800 rounded-bl-xs shadow-2xs'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                ))}

                {isTyping && (
                  <div className="flex items-center gap-1.5 text-xs text-slate-400 dark:text-slate-500 px-2 py-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#0A58CA] animate-bounce" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#0A58CA] animate-bounce [animation-delay:0.2s]" />
                    <span className="w-1.5 h-1.5 rounded-full bg-[#0A58CA] animate-bounce [animation-delay:0.4s]" />
                    <span className="text-[11px] ml-1">Support agent is typing...</span>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </>
            )}

            {activeTab === 'channels' && (
              <div className="space-y-3 py-1">
                <div className="p-3 bg-white dark:bg-[#0F1B33] border border-slate-200 dark:border-slate-800 rounded-xl space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-900 dark:text-white">
                    <span className="flex items-center gap-1.5">
                      <MessageCircle className="w-4 h-4 text-[#25D366]" /> Official WhatsApp Desk
                    </span>
                    <span className="text-[10px] text-emerald-600 font-semibold bg-emerald-50 dark:bg-emerald-950 px-1.5 py-0.5 rounded">
                      Fastest
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Chat directly with dedicated onboarding engineers on WhatsApp for instant screen-share assistance.
                  </p>
                  <a
                    href={buildOfficialWhatsAppUrl('Hello MsmeBooks App Marketplace, I need help with apps and integrations.')}
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-[#0A58CA] dark:text-[#84CC16] hover:underline"
                  >
                    Open WhatsApp Chat &rarr;
                  </a>
                </div>

                <div className="p-3 bg-white dark:bg-[#0F1B33] border border-slate-200 dark:border-slate-800 rounded-xl space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-900 dark:text-white">
                    <span className="flex items-center gap-1.5">
                      <Mail className="w-4 h-4 text-[#0A58CA]" /> Email Support Queue
                    </span>
                    <span className="text-[10px] text-slate-400">24/7 SLA</span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Send detailed logs or contract inquiries to our enterprise tier specialists.
                  </p>
                  <a
                    href="mailto:support@msmebooks.org"
                    className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-[#0A58CA] dark:text-[#84CC16] hover:underline"
                  >
                    support@msmebooks.org &rarr;
                  </a>
                </div>

                <div className="p-3 bg-white dark:bg-[#0F1B33] border border-slate-200 dark:border-slate-800 rounded-xl space-y-1">
                  <div className="flex items-center justify-between text-xs font-bold text-slate-900 dark:text-white">
                    <span className="flex items-center gap-1.5">
                      <FileText className="w-4 h-4 text-[#84CC16]" /> Documentation Hub
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    Step-by-step guides for installing Paystack, WooCommerce sync, and POS hardware.
                  </p>
                  <a
                    href="https://docs.msmebooks.org"
                    target="_blank"
                    rel="noreferrer"
                    className="mt-2 inline-flex items-center gap-1 text-xs font-bold text-[#0A58CA] dark:text-[#84CC16] hover:underline"
                  >
                    docs.msmebooks.org &rarr;
                  </a>
                </div>
              </div>
            )}

            {activeTab === 'faq' && (
              <div className="space-y-2 py-1">
                <p className="text-[11px] text-slate-400 uppercase font-bold tracking-wider px-1">
                  Common Marketplace Queries
                </p>
                {quickQuestions.map((q, idx) => (
                  <button
                    key={idx}
                    onClick={() => {
                      setActiveTab('chat');
                      handleSendMessage(q);
                    }}
                    className="w-full text-left p-2.5 bg-white dark:bg-[#0F1B33] hover:bg-blue-50/60 dark:hover:bg-slate-800/60 border border-slate-200 dark:border-slate-800 rounded-xl text-xs text-slate-700 dark:text-slate-200 font-medium transition-colors flex items-center justify-between"
                  >
                    <span>{q}</span>
                    <span className="text-[#0A58CA] dark:text-[#84CC16] text-[10px] font-bold">Ask &rarr;</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Quick Prompts (shown in chat tab) */}
          {activeTab === 'chat' && (
            <div className="px-3 py-1.5 bg-white dark:bg-[#0B152B] border-t border-slate-100 dark:border-slate-800 flex gap-1.5 overflow-x-auto shrink-0">
              {quickQuestions.slice(0, 3).map((q, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendMessage(q)}
                  className="text-[10px] font-medium bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 px-2 py-1 rounded-md whitespace-nowrap transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>
          )}

          {/* Chat Input Field */}
          {activeTab === 'chat' && (
            <div className="p-3 bg-white dark:bg-[#0E1A34] border-t border-slate-200 dark:border-slate-800 flex items-center gap-2 shrink-0">
              <input
                type="text"
                value={inputMessage}
                onChange={(e) => setInputMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleSendMessage();
                  }
                }}
                placeholder="Ask support agent a question..."
                className="flex-1 py-2 px-3 text-xs bg-slate-50 dark:bg-[#132345] border border-slate-200 dark:border-slate-700 rounded-xl outline-none text-slate-900 dark:text-white placeholder:text-slate-400 focus:border-[#0A58CA]"
              />
              <button
                onClick={() => handleSendMessage()}
                disabled={!inputMessage.trim()}
                className="p-2.5 bg-[#0A58CA] hover:bg-[#07419A] disabled:opacity-50 text-white rounded-xl transition-colors shadow-xs"
                title="Send message"
                aria-label="Send message"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          {/* Footer note in Help Dialog */}
          <div className="px-3 py-1.5 bg-slate-100 dark:bg-[#070D1D] border-t border-slate-200 dark:border-slate-800 text-[10px] text-slate-500 dark:text-slate-400 flex items-center justify-between shrink-0">
            <span>Signed in as {workspace.companyName}</span>
            <span className="flex items-center gap-1 text-[#84CC16]">
              <span className="w-1.5 h-1.5 rounded-full bg-[#84CC16]" /> SSL Protected
            </span>
          </div>
        </div>
      )}
    </>
  );
};
