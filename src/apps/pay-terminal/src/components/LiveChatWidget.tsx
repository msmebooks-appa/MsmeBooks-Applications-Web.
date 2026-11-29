import React, { useState, useEffect, useRef } from 'react';
import {
  MessageSquare,
  MessageCircle,
  X,
  Send,
  Phone,
  Mail,
  Globe,
  Clock,
  CheckCircle2,
  Headphones,
  User,
  ChevronRight,
  ExternalLink,
  ShieldCheck,
  Minimize2,
  AlertCircle,
} from 'lucide-react';

interface ChatMessage {
  id: string;
  sender: 'agent' | 'user' | 'system';
  text: string;
  time: string;
  agentName?: string;
}

const QUICK_TOPICS = [
  { label: '📶 Terminal Offline', query: 'My POS terminal shows offline or network error. How do I reconnect it?' },
  { label: '💰 Settlement Inquiry', query: 'When will today\'s card transactions settle into my bank account?' },
  { label: '🧾 Reorder Paper Rolls', query: 'I need to reorder 57mm thermal paper rolls for my terminal.' },
  { label: '🔒 Terminal PIN / Lock', query: 'My POS terminal is locked or asking for supervisor PIN reset.' },
  { label: '👨‍💼 Speak to Agent', query: 'Please connect me with a live human support specialist.' },
];

export function LiveChatWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'chat' | 'channels' | 'ticket'>('chat');
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [unreadCount, setUnreadCount] = useState(1);
  const [showTooltip, setShowTooltip] = useState(true);

  // Ticket form state
  const [merchantName, setMerchantName] = useState('');
  const [phoneOrWhatsApp, setPhoneOrWhatsApp] = useState('');
  const [terminalId, setTerminalId] = useState('');
  const [ticketIssue, setTicketIssue] = useState('');
  const [ticketSubmitted, setTicketSubmitted] = useState(false);

  // Initial messages
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'msg-init-1',
      sender: 'agent',
      agentName: 'Chioma (Senior Support Agent)',
      text: 'Hello! Welcome to MsmeBooks Merchant Support Desk. 👋 How can our team assist your POS terminal, instant settlements, or merchant account today?',
      time: 'Just now',
    },
  ]);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    if (isOpen) {
      setUnreadCount(0);
      setShowTooltip(false);
      scrollToBottom();
    }
  }, [isOpen, messages, isTyping]);

  // Handle user sending a message
  const handleSendMessage = (textToSend?: string) => {
    const messageContent = (textToSend || inputText).trim();
    if (!messageContent) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: 'user',
      text: messageContent,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInputText('');

    // Trigger realistic support agent typing & reply
    setIsTyping(true);

    setTimeout(() => {
      let replyText = '';
      const lower = messageContent.toLowerCase();

      if (lower.includes('offline') || lower.includes('network') || lower.includes('wifi') || lower.includes('connect')) {
        replyText =
          'For offline terminals, please check the SIM network signal in the top status bar or toggle WiFi. You can also press "Fleet Audit" in your Merchant Dashboard to run edge diagnostics or call our field support hotline at +2349158482622.';
      } else if (lower.includes('settle') || lower.includes('payout') || lower.includes('bank') || lower.includes('money')) {
        replyText =
          'MsmeBooks operates real-time instant settlement directly to your nominated commercial bank via NIBSS and Interswitch routes. Payouts occur automatically within 60-120 seconds of card approval. You can view real-time settlement logs in your Merchant Dashboard!';
      } else if (lower.includes('paper') || lower.includes('roll') || lower.includes('receipt') || lower.includes('order')) {
        replyText =
          'Thermal paper roll replenishment (standard 57mm x 40mm) is available with 24h delivery. We have logged your supply request, and our dispatch team will confirm your delivery address via WhatsApp or call.';
      } else if (lower.includes('pin') || lower.includes('lock') || lower.includes('supervisor')) {
        replyText =
          'To unlock your terminal or reset the supervisor security PIN, please provide your registered Terminal Serial Number (e.g., POS-NG-0091) or call our verification line (+2349158482622) for instant remote unlock over-the-air.';
      } else if (lower.includes('human') || lower.includes('agent') || lower.includes('speak') || lower.includes('call') || lower.includes('specialist')) {
        replyText =
          'Agent Babatunde and Agent Chioma are both active on our Tier-2 Merchant Desk. You can reach our dedicated line right now at +2349158482622, or tap the WhatsApp button in the "Direct Channels" tab to message an agent directly with zero wait time.';
      } else {
        replyText =
          'Thank you for contacting MsmeBooks Support. I have logged ticket #MB-' +
          Math.floor(100000 + Math.random() * 900000) +
          ' for your request. Our support team is actively reviewing your terminal records. You can also reach us directly 24/7 on +2349158482622.';
      }

      setIsTyping(false);
      setMessages((prev) => [
        ...prev,
        {
          id: `agent-${Date.now()}`,
          sender: 'agent',
          agentName: 'Chioma (Senior Support Agent)',
          text: replyText,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        },
      ]);
    }, 1200);
  };

  const handleTicketSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!merchantName || !phoneOrWhatsApp || !ticketIssue) return;

    setTicketSubmitted(true);
    // Add confirmation message to chat
    setMessages((prev) => [
      ...prev,
      {
        id: `sys-${Date.now()}`,
        sender: 'system',
        text: `Priority callback request created for ${merchantName} (${phoneOrWhatsApp}). Our dispatch agent will ring you shortly.`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  };

  return (
    <>
      {/* Floating Live Chat Dialog Box */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="MsmeBooks Live Support Chat"
          className="fixed bottom-24 right-4 sm:right-6 z-50 w-[calc(100vw-2rem)] sm:w-[410px] h-[560px] max-h-[85vh] bg-white dark:bg-[#0B1528] rounded-2xl shadow-2xl border border-slate-200 dark:border-blue-900/60 flex flex-col overflow-hidden animate-in slide-in-from-bottom-5 duration-200 transition-colors"
        >
          {/* Header */}
          <div className="bg-[#0F4C81] text-white p-4 shrink-0 flex items-center justify-between border-b border-blue-800/60">
            <div className="flex items-center space-x-3">
              <div className="relative">
                <div className="w-10 h-10 rounded-full bg-white/10 border border-white/20 flex items-center justify-center text-white font-bold">
                  <Headphones className="w-5 h-5 text-[#84CC16]" />
                </div>
                <span className="absolute bottom-0 right-0 w-3 h-3 bg-[#84CC16] border-2 border-[#0F4C81] rounded-full"></span>
              </div>
              <div>
                <div className="flex items-center space-x-1.5">
                  <h3 className="font-bold text-sm tracking-tight text-white">MsmeBooks Live Support</h3>
                  <span className="bg-[#84CC16] text-[#0F172A] text-[9px] font-black uppercase px-1.5 py-0.2 rounded">
                    Active
                  </span>
                </div>
                <p className="text-[11px] text-blue-100 flex items-center space-x-1">
                  <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#84CC16] animate-pulse"></span>
                  <span>Agents Online • Avg reply &lt; 2 mins</span>
                </p>
              </div>
            </div>

            <div className="flex items-center space-x-1">
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg text-blue-100 hover:text-white hover:bg-white/10 transition-colors"
                title="Minimize support dialog"
                aria-label="Minimize support dialog"
              >
                <Minimize2 className="w-4 h-4" />
              </button>
              <button
                onClick={() => setIsOpen(false)}
                className="p-1.5 rounded-lg text-blue-100 hover:text-white hover:bg-white/10 transition-colors"
                title="Close support chat"
                aria-label="Close support chat"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Navigation Sub-bar */}
          <div className="bg-slate-50 dark:bg-[#070D1E] border-b border-slate-200 dark:border-blue-900/40 px-3 py-1.5 flex items-center justify-between text-xs shrink-0">
            <div className="flex items-center space-x-1">
              <button
                onClick={() => setActiveTab('chat')}
                className={`px-3 py-1 rounded-lg font-semibold transition-colors flex items-center space-x-1.5 ${
                  activeTab === 'chat'
                    ? 'bg-[#0F4C81] text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                <MessageSquare className="w-3.5 h-3.5" />
                <span>Live Chat</span>
              </button>

              <button
                onClick={() => setActiveTab('channels')}
                className={`px-3 py-1 rounded-lg font-semibold transition-colors flex items-center space-x-1.5 ${
                  activeTab === 'channels'
                    ? 'bg-[#0F4C81] text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                <Phone className="w-3.5 h-3.5" />
                <span>Contact Channels</span>
              </button>

              <button
                onClick={() => setActiveTab('ticket')}
                className={`px-3 py-1 rounded-lg font-semibold transition-colors flex items-center space-x-1.5 ${
                  activeTab === 'ticket'
                    ? 'bg-[#0F4C81] text-white shadow-xs'
                    : 'text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>Request Call</span>
              </button>
            </div>
          </div>

          {/* TAB 1: Live Chat Conversation */}
          {activeTab === 'chat' && (
            <div className="flex-1 flex flex-col min-h-0 bg-slate-50/50 dark:bg-[#0E1B34]">
              {/* Messages scroll area */}
              <div className="flex-1 overflow-y-auto p-4 space-y-3.5 text-xs">
                {/* Security Assurance Notice */}
                <div className="p-2.5 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/50 text-blue-900 dark:text-blue-200 text-[11px] flex items-center space-x-2">
                  <ShieldCheck className="w-4 h-4 text-[#0F4C81] dark:text-blue-400 shrink-0" />
                  <span>
                    Official MsmeBooks Support. Never disclose merchant bank account passwords or cardholder PINs.
                  </span>
                </div>

                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${
                      msg.sender === 'user' ? 'items-end' : 'items-start'
                    }`}
                  >
                    {msg.sender === 'agent' && msg.agentName && (
                      <span className="text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1 flex items-center space-x-1">
                        <User className="w-3 h-3 text-[#84CC16]" />
                        <span>{msg.agentName}</span>
                      </span>
                    )}

                    {msg.sender === 'system' ? (
                      <div className="w-full text-center my-1.5">
                        <span className="inline-block px-3 py-1 rounded-full bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-[11px] font-medium">
                          {msg.text}
                        </span>
                      </div>
                    ) : (
                      <div
                        className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 leading-relaxed ${
                          msg.sender === 'user'
                            ? 'bg-[#0F4C81] text-white rounded-br-none shadow-xs'
                            : 'bg-white dark:bg-[#070D1E] text-slate-800 dark:text-slate-200 border border-slate-200 dark:border-blue-900/50 rounded-bl-none shadow-xs'
                        }`}
                      >
                        <p className="whitespace-pre-wrap">{msg.text}</p>
                        <span
                          className={`text-[9px] mt-1 block text-right ${
                            msg.sender === 'user' ? 'text-blue-200' : 'text-slate-400 dark:text-slate-500'
                          }`}
                        >
                          {msg.time}
                        </span>
                      </div>
                    )}
                  </div>
                ))}

                {isTyping && (
                  <div className="flex items-center space-x-2 text-slate-500 dark:text-slate-400 text-xs">
                    <div className="w-7 h-7 rounded-full bg-[#0F4C81] text-[#84CC16] flex items-center justify-center font-bold text-[11px]">
                      MB
                    </div>
                    <div className="bg-white dark:bg-[#070D1E] border border-slate-200 dark:border-blue-900/50 px-3 py-2 rounded-2xl rounded-bl-none flex items-center space-x-1 shadow-xs">
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-400 dark:bg-slate-500 animate-bounce"></span>
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-400 dark:bg-slate-500 animate-bounce [animation-delay:0.2s]"></span>
                      <span className="w-1.5 h-1.5 rounded-full bg-slate-400 dark:bg-slate-500 animate-bounce [animation-delay:0.4s]"></span>
                      <span className="text-[10px] text-slate-400 ml-1">Agent Chioma typing...</span>
                    </div>
                  </div>
                )}

                <div ref={messagesEndRef} />
              </div>

              {/* Quick Suggestion Chips */}
              <div className="px-3 py-2 bg-white dark:bg-[#0B1528] border-t border-slate-100 dark:border-blue-950/60 overflow-x-auto flex items-center space-x-1.5 no-scrollbar shrink-0">
                <span className="text-[10px] font-bold text-slate-400 shrink-0 uppercase tracking-wide">
                  Quick Topics:
                </span>
                {QUICK_TOPICS.map((topic, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSendMessage(topic.query)}
                    className="shrink-0 px-2.5 py-1 rounded-full text-[11px] font-semibold bg-slate-100 dark:bg-[#070D1E] text-slate-700 dark:text-slate-200 hover:bg-[#84CC16]/20 hover:text-[#0F4C81] dark:hover:text-[#84CC16] border border-slate-200 dark:border-blue-900/40 transition-colors"
                  >
                    {topic.label}
                  </button>
                ))}
              </div>

              {/* Input bar */}
              <div className="p-3 bg-white dark:bg-[#070D1E] border-t border-slate-200 dark:border-blue-900/60 shrink-0">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSendMessage();
                  }}
                  className="flex items-center space-x-2"
                >
                  <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Type your question or terminal issue..."
                    className="flex-1 px-3.5 py-2.5 text-xs rounded-xl bg-slate-100 dark:bg-[#0E1B34] border border-slate-200 dark:border-blue-900/60 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0F4C81] transition-all"
                  />
                  <button
                    type="submit"
                    disabled={!inputText.trim()}
                    className="p-2.5 rounded-xl bg-[#0F4C81] text-white hover:bg-[#0c3c66] disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-xs shrink-0 flex items-center justify-center"
                    title="Send message"
                    aria-label="Send message"
                  >
                    <Send className="w-4 h-4 text-[#84CC16]" />
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* TAB 2: Direct Contact Channels */}
          {activeTab === 'channels' && (
            <div className="flex-1 p-4 overflow-y-auto bg-slate-50/50 dark:bg-[#0E1B34] space-y-3 text-xs">
              <div className="p-3 rounded-xl bg-white dark:bg-[#070D1E] border border-slate-200 dark:border-blue-900/50 shadow-xs">
                <div className="flex items-center space-x-2.5 mb-2">
                  <div className="w-8 h-8 rounded-lg bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 flex items-center justify-center">
                    <MessageCircle className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-slate-100">Official WhatsApp Support</h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Direct agent chat & photo receipt validation</p>
                  </div>
                </div>
                <a
                  href="https://wa.me/2349158482622?text=Hello%20MsmeBooks%20Support%2C%20I%20need%20assistance%20with%20my%20POS%20terminal."
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-2 px-3 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center justify-center space-x-1.5 transition-colors shadow-xs"
                >
                  <MessageCircle className="w-3.5 h-3.5" />
                  <span>Chat on WhatsApp (+2349158482622)</span>
                  <ExternalLink className="w-3 h-3 ml-1" />
                </a>
              </div>

              <div className="p-3 rounded-xl bg-white dark:bg-[#070D1E] border border-slate-200 dark:border-blue-900/50 shadow-xs">
                <div className="flex items-center space-x-2.5 mb-2">
                  <div className="w-8 h-8 rounded-lg bg-blue-500/10 text-[#0F4C81] dark:text-blue-400 flex items-center justify-center">
                    <Phone className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-slate-100">24/7 Telephone Hotline</h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Toll-free priority merchant desk</p>
                  </div>
                </div>
                <a
                  href="tel:+2349158482622"
                  className="w-full py-2 px-3 rounded-lg bg-[#0F4C81] hover:bg-[#0c3c66] text-white font-bold text-xs flex items-center justify-center space-x-1.5 transition-colors shadow-xs"
                >
                  <Phone className="w-3.5 h-3.5 text-[#84CC16]" />
                  <span>Call +234 915 848 2622</span>
                </a>
              </div>

              <div className="p-3 rounded-xl bg-white dark:bg-[#070D1E] border border-slate-200 dark:border-blue-900/50 shadow-xs">
                <div className="flex items-center space-x-2.5 mb-2">
                  <div className="w-8 h-8 rounded-lg bg-purple-500/10 text-purple-600 dark:text-purple-400 flex items-center justify-center">
                    <Mail className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-slate-100">Official Email Inquiries</h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Formal statements & merchant onboarding</p>
                  </div>
                </div>
                <a
                  href="mailto:support@msmebooks.org"
                  className="w-full py-2 px-3 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 font-bold text-xs flex items-center justify-center space-x-1.5 transition-colors border border-slate-200 dark:border-slate-700"
                >
                  <Mail className="w-3.5 h-3.5 text-[#0F4C81] dark:text-blue-400" />
                  <span>support@msmebooks.org</span>
                </a>
              </div>

              <div className="p-3 rounded-xl bg-white dark:bg-[#070D1E] border border-slate-200 dark:border-blue-900/50 shadow-xs">
                <div className="flex items-center space-x-2.5 mb-2">
                  <div className="w-8 h-8 rounded-lg bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center">
                    <Globe className="w-4 h-4" />
                  </div>
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-slate-100">Official Portal & Docs</h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">Knowledge base & documentation</p>
                  </div>
                </div>
                <a
                  href="https://www.msmebooks.org"
                  target="_blank"
                  rel="noreferrer"
                  className="w-full py-2 px-3 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-900 dark:text-slate-100 font-bold text-xs flex items-center justify-center space-x-1.5 transition-colors border border-slate-200 dark:border-slate-700"
                >
                  <Globe className="w-3.5 h-3.5 text-[#84CC16]" />
                  <span>www.msmebooks.org</span>
                  <ExternalLink className="w-3 h-3 ml-1" />
                </a>
              </div>
            </div>
          )}

          {/* TAB 3: Request Callback / Ticket */}
          {activeTab === 'ticket' && (
            <div className="flex-1 p-4 overflow-y-auto bg-slate-50/50 dark:bg-[#0E1B34] text-xs">
              {ticketSubmitted ? (
                <div className="p-6 text-center space-y-3 animate-in fade-in">
                  <div className="w-12 h-12 rounded-full bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 mx-auto flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
                  </div>
                  <h4 className="text-sm font-bold text-slate-900 dark:text-slate-100">
                    Callback Requested Successfully!
                  </h4>
                  <p className="text-slate-600 dark:text-slate-400 text-xs leading-relaxed">
                    Agent Babatunde from MsmeBooks Priority Support has received your request and will call{' '}
                    <span className="font-bold text-[#0F4C81] dark:text-blue-400">{phoneOrWhatsApp}</span> within 15 minutes.
                  </p>
                  <div className="pt-2">
                    <button
                      onClick={() => {
                        setTicketSubmitted(false);
                        setActiveTab('chat');
                      }}
                      className="px-4 py-2 rounded-xl bg-[#0F4C81] text-white font-bold text-xs hover:bg-[#0c3c66] transition-colors"
                    >
                      Return to Live Chat
                    </button>
                  </div>
                </div>
              ) : (
                <form onSubmit={handleTicketSubmit} className="space-y-3">
                  <div>
                    <h4 className="font-bold text-slate-900 dark:text-slate-100 text-sm">Request Agent Callback</h4>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Need immediate assistance over phone or WhatsApp? Submit this quick form.
                    </p>
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Merchant / Business Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={merchantName}
                      onChange={(e) => setMerchantName(e.target.value)}
                      placeholder="e.g. Apex Supermarket Ikeja"
                      className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#070D1E] border border-slate-200 dark:border-blue-900/60 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0F4C81]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Phone Number or WhatsApp *
                    </label>
                    <input
                      type="tel"
                      required
                      value={phoneOrWhatsApp}
                      onChange={(e) => setPhoneOrWhatsApp(e.target.value)}
                      placeholder="e.g. 08012345678"
                      className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#070D1E] border border-slate-200 dark:border-blue-900/60 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0F4C81]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Terminal Serial Number (Optional)
                    </label>
                    <input
                      type="text"
                      value={terminalId}
                      onChange={(e) => setTerminalId(e.target.value)}
                      placeholder="e.g. POS-NG-0091"
                      className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#070D1E] border border-slate-200 dark:border-blue-900/60 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0F4C81]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-slate-700 dark:text-slate-300 mb-1">
                      Issue Description *
                    </label>
                    <textarea
                      required
                      rows={3}
                      value={ticketIssue}
                      onChange={(e) => setTicketIssue(e.target.value)}
                      placeholder="Briefly describe what you need help with (e.g., transaction failure, settlement question, hardware replacement)..."
                      className="w-full px-3 py-2 text-xs rounded-lg bg-white dark:bg-[#070D1E] border border-slate-200 dark:border-blue-900/60 text-slate-900 dark:text-slate-100 placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-[#0F4C81]"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-2.5 rounded-xl bg-[#0F4C81] hover:bg-[#0c3c66] text-white font-bold text-xs flex items-center justify-center space-x-2 transition-colors shadow-sm"
                  >
                    <Headphones className="w-4 h-4 text-[#84CC16]" />
                    <span>Request Urgent Callback</span>
                  </button>
                </form>
              )}
            </div>
          )}

          {/* Footer Bar */}
          <div className="bg-slate-100 dark:bg-[#070D1E] px-3.5 py-2 border-t border-slate-200 dark:border-blue-950 flex items-center justify-between text-[10px] text-slate-500 dark:text-slate-400 shrink-0">
            <div className="flex items-center space-x-1.5">
              <Clock className="w-3 h-3 text-[#84CC16]" />
              <span>24/7 Monitoring & Support</span>
            </div>
            <span>Powered by MsmeBooks</span>
          </div>
        </div>
      )}

      {/* Floating Action Trigger Button at Bottom-Right */}
      <div className="fixed bottom-6 right-6 z-40 flex items-center space-x-2.5">
        {/* Helper Tooltip preview when closed */}
        {!isOpen && showTooltip && (
          <div className="hidden sm:flex items-center space-x-2 px-3 py-1.5 rounded-full bg-slate-900 dark:bg-[#0E1B34] text-white text-xs shadow-xl border border-slate-700 dark:border-blue-800 animate-in fade-in slide-in-from-right-4 duration-300">
            <span className="w-2 h-2 rounded-full bg-[#84CC16] animate-ping"></span>
            <span className="font-semibold text-slate-200">Support Agents Online</span>
            <button
              onClick={(e) => {
                e.stopPropagation();
                setShowTooltip(false);
              }}
              className="text-slate-400 hover:text-white ml-1"
              aria-label="Dismiss tooltip"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        )}

        {/* The Main Floating 'Live Chat' Button */}
        <button
          id="msmebooks-floating-live-chat"
          onClick={() => {
            setIsOpen(!isOpen);
            if (!isOpen) {
              setUnreadCount(0);
              setShowTooltip(false);
            }
          }}
          aria-label={isOpen ? 'Close Live Support Chat' : 'Open Live Support Chat'}
          className={`group relative flex items-center space-x-2.5 px-4 py-3 rounded-full font-bold shadow-2xl transition-all duration-300 transform hover:scale-105 active:scale-95 ${
            isOpen
              ? 'bg-slate-800 dark:bg-[#0E1B34] text-white border-2 border-[#84CC16]/80'
              : 'bg-gradient-to-r from-[#0F4C81] to-[#0A3357] text-white hover:shadow-[#0F4C81]/40 border-2 border-white/20'
          }`}
        >
          <div className="relative flex items-center justify-center">
            {isOpen ? (
              <X className="w-5 h-5 text-white" />
            ) : (
              <MessageSquare className="w-5 h-5 text-[#84CC16]" />
            )}

            {/* Unread indicator badge */}
            {!isOpen && unreadCount > 0 && (
              <span className="absolute -top-1.5 -right-2 flex h-4 w-4">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#84CC16] opacity-75"></span>
                <span className="relative inline-flex rounded-full h-4 w-4 bg-[#84CC16] text-[#0F172A] font-black text-[9px] items-center justify-center">
                  {unreadCount}
                </span>
              </span>
            )}
          </div>

          <span className="text-xs sm:text-sm font-extrabold tracking-tight">
            {isOpen ? 'Close Chat' : 'Live Chat'}
          </span>

          {/* Green pulse indicator */}
          {!isOpen && (
            <span className="hidden sm:inline-flex relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#84CC16] opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-[#84CC16]"></span>
            </span>
          )}
        </button>
      </div>
    </>
  );
}
