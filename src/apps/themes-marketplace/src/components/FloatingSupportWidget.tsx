import React, { useEffect, useRef, useState } from 'react';
import QRCode from 'qrcode';
import {
  MessageCircle,
  Headphones,
  X,
  Send,
  CheckCheck,
  Clock,
  ExternalLink,
  BookOpen,
  Mail,
  Copy,
  Check,
  Minimize2,
  Phone,
  PhoneCall,
  Loader2,
  Calendar,
  CheckCircle2,
  Store,
  ShieldCheck,
  QrCode,
  Smartphone,
  Palette,
  History,
  Download,
  BarChart2,
  Layers,
  Volume2,
  VolumeX,
  HelpCircle,
  ChevronDown,
  Zap,
  BadgeCheck,
  Star,
  Search,
} from 'lucide-react';
import { OFFICIAL_WHATSAPP_DIGITS, OFFICIAL_WHATSAPP_DISPLAY } from '../../../../shell/contactConfig';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { CurrencyCode, LanguageCode, TemplateItem } from '../types/marketplace';
import { TEMPLATES_DATA, VENDOR_PROFILES } from '../data/mockData';
import { buildWhatsApptemplateUrl } from '../utils/whatsapp';
import { formatCurrency } from '../utils/currency';
import {
  evaluateSupportResponseTime,
  formatScanCount,
  getQrScanCount,
  getVendorLiveStatusSnapshot,
  incrementQrScanCount,
  VendorLiveStatusSnapshot,
} from '../utils/qrAnalytics';
import { getVendor30DayTrustMetrics } from '../utils/vendorMetrics';

interface FloatingSupportWidgetProps {
  selectedCurrency: CurrencyCode;
  language?: LanguageCode;
  theme?: 'light' | 'dark';
  isHidden?: boolean;
  offsetForCompareBar?: boolean;
  vendorLiveStatus?: 'online' | 'away';
  templates?: TemplateItem[];
  activeTemplate?: TemplateItem | null;
  onOpenSupportModal: (tab?: 'docs' | 'support' | 'legal') => void;
}

interface SupportMessage {
  id: string;
  sender: 'user' | 'agent';
  text: string;
  timestamp: string;
  delivered?: boolean;
}

interface RegionalWhatsAppDesk {
  id: string;
  label: string;
  phoneDisplay: string;
  waNumber: string;
  hours: string;
}

// Every WhatsApp touchpoint on this page goes to the official MsmeBooks number.
const WHATSAPP_DESKS: RegionalWhatsAppDesk[] = [
  {
    id: 'west-africa',
    label: 'MsmeBooks Official WhatsApp Desk',
    phoneDisplay: OFFICIAL_WHATSAPP_DISPLAY,
    waNumber: OFFICIAL_WHATSAPP_DIGITS,
    hours: 'Mon–Sat · 8am–8pm WAT',
  },
];

const WHATSAPP_PRESETS = [
  {
    label: '1-Click Install Help',
    text: 'Hello MsmeBooks Support, I need assistance installing a template to my MsmeBooks workspace.',
  },
  {
    label: 'Payment & VAT Receipt',
    text: 'Hello MsmeBooks Support, I have a question regarding Paystack / M-Pesa payment and my VAT invoice.',
  },
  {
    label: 'Bulk License Quote',
    text: 'Hello MsmeBooks Support, our business needs multi-branch template licensing (5+ stores).',
  },
];

const getTimeLabel = (): string => {
  try {
    return new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return 'Just now';
  }
};

const CONSULT_TIME_SLOTS = ['09:30 WAT', '11:00 WAT', '14:30 WAT', '16:00 WAT'];

interface QrVectorData {
  qrPathData: string;
  viewBoxSize: number;
}

const buildQrVector = (targetUrl: string): QrVectorData => {
  try {
    const qr = QRCode.create(targetUrl, { errorCorrectionLevel: 'M' });
    const size = qr.modules.size;
    const data = qr.modules.data;
    const parts: string[] = [];
    const pad = 2;

    for (let r = 0; r < size; r += 1) {
      for (let c = 0; c < size; c += 1) {
        if (data[r * size + c]) {
          parts.push(`M${c + pad} ${r + pad}h1v1h-1z`);
        }
      }
    }

    return {
      qrPathData: parts.join(''),
      viewBoxSize: size + pad * 2,
    };
  } catch {
    return {
      qrPathData: '',
      viewBoxSize: 29,
    };
  }
};

const QR_REFRESH_INTERVAL_MS = 60_000;
const INITIAL_RETRY_DELAY_MS = 2_000;
const MAX_RETRY_DELAY_MS = 60_000;
const MAX_CONSECUTIVE_RETRIES = 4;
const RECENTLY_SCANNED_QR_KEY = 'msmebooks_recently_scanned_qr';
const MAX_RECENTLY_SCANNED = 6;
const CONTEXTUAL_INQUIRY_KEY = 'msmebooks_contextual_inquiry';
const QR_SOUND_MUTED_KEY = 'msmebooks_qr_sound_muted';

interface WindowWithWebkitAudio extends Window {
  webkitAudioContext?: typeof AudioContext;
}

const getAudioContextConstructor = (): typeof AudioContext | null => {
  if (typeof window === 'undefined') return null;
  return (
    window.AudioContext ||
    (window as WindowWithWebkitAudio).webkitAudioContext ||
    null
  );
};

const computeBackoffDelayMs = (attempt: number): number => {
  const exponential = Math.min(
    MAX_RETRY_DELAY_MS,
    INITIAL_RETRY_DELAY_MS * Math.pow(2, attempt)
  );
  const jitter = exponential * 0.15 * (Math.random() * 2 - 1);
  return Math.max(INITIAL_RETRY_DELAY_MS, Math.round(exponential + jitter));
};

const formatRelativeScanTime = (scannedAt?: number): string => {
  if (!scannedAt || Number.isNaN(scannedAt)) return 'Recently';
  const diffSec = Math.max(0, Math.floor((Date.now() - scannedAt) / 1000));
  if (diffSec < 60) return 'Just now';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHr = Math.floor(diffMin / 60);
  if (diffHr < 24) return `${diffHr}h ago`;
  return `${Math.floor(diffHr / 24)}d ago`;
};

const parseRgbRelativeLuminance = (cssColor: string): number | null => {
  const match = cssColor.match(
    /rgba?\(\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)(?:\s*,\s*(\d+(?:\.\d+)?))?\s*\)/i
  );
  if (!match) return null;
  const r = Number(match[1]);
  const g = Number(match[2]);
  const b = Number(match[3]);
  const a = match[4] !== undefined ? Number(match[4]) : 1;
  if (a <= 0.05 || Number.isNaN(r) || Number.isNaN(g) || Number.isNaN(b)) {
    return null;
  }
  return (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255;
};

const detectSystemBackgroundTheme = (
  explicitTheme?: 'light' | 'dark'
): 'light' | 'dark' => {
  if (typeof window !== 'undefined' && typeof document !== 'undefined') {
    const candidates: Array<Element | null> = [
      document.body?.firstElementChild ?? null,
      document.body ?? null,
      document.documentElement ?? null,
    ];

    for (const el of candidates) {
      if (!el) continue;
      try {
        const bg = window.getComputedStyle(el).backgroundColor;
        const luminance = bg ? parseRgbRelativeLuminance(bg) : null;
        if (luminance !== null) {
          return luminance < 0.5 ? 'dark' : 'light';
        }
      } catch {
        // ignore style inspection errors
      }
    }

    if (document.documentElement.classList.contains('dark')) {
      return 'dark';
    }
  }

  if (explicitTheme) {
    return explicitTheme;
  }

  if (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  ) {
    return 'dark';
  }

  return 'light';
};

interface FaqReadingTimeEstimate {
  seconds: number;
  wordCount: number;
  label: string;
  complexityLabel: 'Quick' | 'Moderate' | 'Detailed';
}

const estimateFaqReadingTime = (answer: string): FaqReadingTimeEstimate => {
  const words = answer.trim().split(/\s+/).filter(Boolean);
  const wordCount = words.length;
  // ~180 WPM (3 words/sec) calibrated for technical/business FAQ answers
  const seconds = Math.max(5, Math.ceil((wordCount / 180) * 60));
  const label =
    seconds >= 60 ? `~${Math.ceil(seconds / 60)}m read` : `~${seconds}s read`;
  const complexityLabel: FaqReadingTimeEstimate['complexityLabel'] =
    seconds <= 8 ? 'Quick' : seconds <= 13 ? 'Moderate' : 'Detailed';

  return { seconds, wordCount, label, complexityLabel };
};

const matchesFaqKeyword = (
  faq: { question: string; answer: string; category?: string },
  rawQuery: string
): boolean => {
  const tokens = rawQuery.trim().toLowerCase().split(/\s+/).filter(Boolean);
  if (tokens.length === 0) return true;
  const haystack = `${faq.question} ${faq.answer} ${faq.category || ''}`.toLowerCase();
  return tokens.every((token) => haystack.includes(token));
};

interface RecentlyScannedTemplate {
  templateId: string;
  templateTitle: string;
  vendorName: string;
  whatsappUrl: string;
  scannedAt: number;
  scanCount?: number;
}

interface UseRefreshedWhatsAppQrUrlParams {
  qrTargetMode: 'expert' | 'desk';
  currentExpertTemplate: TemplateItem | undefined;
  templates: TemplateItem[];
  selectedCurrency: CurrencyCode;
  deskWaNumber: string;
  whatsAppDraft: string;
  includeContextualInquiry: boolean;
  isActive: boolean;
}

interface RefreshedWhatsAppQrState {
  qrUrl: string;
  isLoading: boolean;
  refreshSeq: number;
}

const MIN_QR_SKELETON_MS = 220;

const useRefreshedWhatsAppQrUrl = ({
  qrTargetMode,
  currentExpertTemplate,
  templates,
  selectedCurrency,
  deskWaNumber,
  whatsAppDraft,
  includeContextualInquiry,
  isActive,
}: UseRefreshedWhatsAppQrUrlParams): RefreshedWhatsAppQrState => {
  const resolveLatestTemplate = React.useCallback((): TemplateItem | undefined => {
    if (!currentExpertTemplate) return undefined;
    return (
      templates.find((tpl) => tpl.id === currentExpertTemplate.id) ||
      templates.find((tpl) => tpl.vendor.id === currentExpertTemplate.vendor.id) ||
      currentExpertTemplate
    );
  }, [currentExpertTemplate, templates]);

  const computeFreshQrUrl = React.useCallback(
    (overrideWhatsappNumber?: string): string => {
      const deskUrl = `https://wa.me/${deskWaNumber}?text=${encodeURIComponent(
        whatsAppDraft.trim() || 'Hello MsmeBooks Support, I need assistance.'
      )}`;

      if (qrTargetMode === 'expert') {
        const latestTemplate = resolveLatestTemplate();
        if (latestTemplate) {
          const targetTemplate = overrideWhatsappNumber
            ? {
                ...latestTemplate,
                vendor: {
                  ...latestTemplate.vendor,
                  whatsappNumber: overrideWhatsappNumber,
                },
              }
            : latestTemplate;

          return buildWhatsApptemplateUrl(targetTemplate, selectedCurrency, {
            includeContextualInquiry,
          });
        }
      }

      return deskUrl;
    },
    [
      qrTargetMode,
      resolveLatestTemplate,
      selectedCurrency,
      deskWaNumber,
      whatsAppDraft,
      includeContextualInquiry,
    ]
  );

  const [refreshedQrUrl, setRefreshedQrUrl] = useState<string>(() => computeFreshQrUrl());
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [refreshSeq, setRefreshSeq] = useState<number>(0);
  const retryAttemptRef = useRef<number>(0);

  useEffect(() => {
    retryAttemptRef.current = 0;
    setRefreshedQrUrl(computeFreshQrUrl());
  }, [computeFreshQrUrl]);

  useEffect(() => {
    let isDisposed = false;
    let scheduledTimerId: number | null = null;
    let activeController: AbortController | null = null;

    const clearScheduledTimer = () => {
      if (scheduledTimerId !== null) {
        window.clearTimeout(scheduledTimerId);
        scheduledTimerId = null;
      }
    };

    const scheduleNextRun = (delayMs: number) => {
      if (isDisposed) return;
      clearScheduledTimer();
      scheduledTimerId = window.setTimeout(() => {
        void runRefreshCycle();
      }, delayMs);
    };

    const scheduleBackoffRetry = () => {
      if (isDisposed) return;
      const attempt = retryAttemptRef.current;
      if (attempt >= MAX_CONSECUTIVE_RETRIES) {
        // Cooldown until the regular 60s refresh window to avoid spamming the API
        retryAttemptRef.current = 0;
        scheduleNextRun(QR_REFRESH_INTERVAL_MS);
        return;
      }
      const delayMs = computeBackoffDelayMs(attempt);
      retryAttemptRef.current = attempt + 1;
      scheduleNextRun(delayMs);
    };

    const runRefreshCycle = async () => {
      if (isDisposed) return;

      const latestTemplate = resolveLatestTemplate();

      if (qrTargetMode !== 'expert' || !latestTemplate) {
        setIsLoading(false);
        setRefreshedQrUrl(computeFreshQrUrl());
        retryAttemptRef.current = 0;
        scheduleNextRun(QR_REFRESH_INTERVAL_MS);
        return;
      }

      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        setIsLoading(false);
        setRefreshedQrUrl(computeFreshQrUrl());
        scheduleBackoffRetry();
        return;
      }

      if (activeController) {
        activeController.abort();
      }
      const controller = new AbortController();
      activeController = controller;
      setIsLoading(true);
      const startedAt = Date.now();

      try {
        const response = await fetch(
          `/api/vendor-whatsapp?vendorId=${encodeURIComponent(latestTemplate.vendor.id)}`,
          {
            method: 'GET',
            headers: { Accept: 'application/json' },
            signal: controller.signal,
          }
        );

        if (!response.ok) {
          throw new Error(`HTTP ${response.status}`);
        }

        const payload = (await response.json()) as { whatsappNumber?: string };
        const elapsed = Date.now() - startedAt;
        if (elapsed < MIN_QR_SKELETON_MS) {
          await new Promise<void>((resolve) => {
            window.setTimeout(resolve, MIN_QR_SKELETON_MS - elapsed);
          });
        }

        if (isDisposed || controller.signal.aborted) return;

        const validatedNumber =
          typeof payload.whatsappNumber === 'string' &&
          payload.whatsappNumber.replace(/\D/g, '').length >= 7
            ? payload.whatsappNumber
            : undefined;

        retryAttemptRef.current = 0;
        setRefreshedQrUrl(computeFreshQrUrl(validatedNumber));
        setRefreshSeq((prev) => prev + 1);
        setIsLoading(false);
        scheduleNextRun(QR_REFRESH_INTERVAL_MS);
      } catch (err) {
        if (isDisposed || (err instanceof DOMException && err.name === 'AbortError')) {
          return;
        }
        // Keep local fallback QR URL active and schedule exponential backoff retry
        setRefreshedQrUrl(computeFreshQrUrl());
        setIsLoading(false);
        scheduleBackoffRetry();
      }
    };

    const handleOnline = () => {
      retryAttemptRef.current = 0;
      clearScheduledTimer();
      void runRefreshCycle();
    };

    window.addEventListener('online', handleOnline);

    if (isActive && qrTargetMode === 'expert' && currentExpertTemplate) {
      void runRefreshCycle();
    } else {
      setIsLoading(false);
      scheduleNextRun(QR_REFRESH_INTERVAL_MS);
    }

    return () => {
      isDisposed = true;
      window.removeEventListener('online', handleOnline);
      clearScheduledTimer();
      if (activeController) {
        activeController.abort();
      }
      setIsLoading(false);
    };
  }, [
    computeFreshQrUrl,
    qrTargetMode,
    resolveLatestTemplate,
    isActive,
    currentExpertTemplate?.id,
  ]);

  return { qrUrl: refreshedQrUrl, isLoading, refreshSeq };
};

export const FloatingSupportWidget: React.FC<FloatingSupportWidgetProps> = ({
  selectedCurrency,
  language = 'en',
  theme,
  isHidden = false,
  offsetForCompareBar = false,
  vendorLiveStatus = 'online',
  templates = TEMPLATES_DATA,
  activeTemplate = null,
  onOpenSupportModal,
}) => {
  const shouldReduceMotion = useReducedMotion();
  const [isOpen, setIsOpen] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'chat' | 'whatsapp' | 'consult'>('chat');
  const [inputText, setInputText] = useState<string>('');
  const [isAgentTyping, setIsAgentTyping] = useState<boolean>(false);
  const [unreadCount, setUnreadCount] = useState<number>(1);
  const [consultDate, setConsultDate] = useState<string>('2026-11-20');
  const [consultSlot, setConsultSlot] = useState<string>('11:00 WAT');
  const [consultPhone, setConsultPhone] = useState<string>('+234 803 123 4567');
  const [consultTopic, setConsultTopic] = useState<string>('POS & Inventory Setup');
  const [consultBooked, setConsultBooked] = useState<boolean>(false);
  const [selectedDeskId, setSelectedDeskId] = useState<string>(() => {
    if (selectedCurrency === 'KES' || selectedCurrency === 'UGX' || selectedCurrency === 'TZS' || selectedCurrency === 'RWF') {
      return 'east-africa';
    }
    if (selectedCurrency === 'ZAR') {
      return 'south-africa';
    }
    return 'west-africa';
  });
  const [whatsAppDraft, setWhatsAppDraft] = useState<string>(
    `Hello MsmeBooks Support, I'm browsing the Marketplace (${selectedCurrency} / ${language.toUpperCase()}) and would like help with a template.`
  );
  const [copiedPhone, setCopiedPhone] = useState<boolean>(false);
  const [copiedQrUrl, setCopiedQrUrl] = useState<boolean>(false);
  const [downloadedQrPng, setDownloadedQrPng] = useState<boolean>(false);
  const [showQuickQrPopover, setShowQuickQrPopover] = useState<boolean>(false);
  const [showQuickCallbackPopover, setShowQuickCallbackPopover] = useState<boolean>(false);
  const [isDialogCallbackOpen, setIsDialogCallbackOpen] = useState<boolean>(false);
  const [callbackPhone, setCallbackPhone] = useState<string>('');
  const [callbackStatus, setCallbackStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle');
  const [callbackError, setCallbackError] = useState<string>('');
  const [callbackConfirmation, setCallbackConfirmation] = useState<{
    leadId: string;
    phoneNumber: string;
    estimatedCallbackWindow: string;
  } | null>(null);
  const [openQuickHelpQuestion, setOpenQuickHelpQuestion] = useState<string | null>(null);
  const [quickHelpSearchQuery, setQuickHelpSearchQuery] = useState<string>('');
  const [openVendorFaqMap, setOpenVendorFaqMap] = useState<Record<string, boolean>>({});
  const [vendorFaqSearchMap, setVendorFaqSearchMap] = useState<Record<string, string>>({});
  const [openVendorFaqAnswerKey, setOpenVendorFaqAnswerKey] = useState<string | null>(null);
  const [qrTargetMode, setQrTargetMode] = useState<'expert' | 'desk'>('expert');
  const [qrColorScheme, setQrColorScheme] = useState<'classic' | 'theme'>('theme');
  const [contextualInquiry, setContextualInquiry] = useState<boolean>(() => {
    try {
      const saved = window.localStorage.getItem(CONTEXTUAL_INQUIRY_KEY);
      return saved === null ? true : saved === 'true';
    } catch {
      return true;
    }
  });
  const [isSoundMuted, setIsSoundMuted] = useState<boolean>(() => {
    try {
      return window.localStorage.getItem(QR_SOUND_MUTED_KEY) === 'true';
    } catch {
      return false;
    }
  });
  const [vendorTemplateChoice, setVendorTemplateChoice] = useState<Record<string, string>>({});
  const [selectedRecentTemplateId, setSelectedRecentTemplateId] = useState<string | null>(null);
  const [recentlyScanned, setRecentlyScanned] = useState<RecentlyScannedTemplate[]>(() => {
    try {
      const raw = window.localStorage.getItem(RECENTLY_SCANNED_QR_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed
        .filter(
          (item): item is RecentlyScannedTemplate =>
            Boolean(item) &&
            typeof item.templateId === 'string' &&
            typeof item.templateTitle === 'string' &&
            typeof item.vendorName === 'string' &&
            typeof item.whatsappUrl === 'string'
        )
        .slice(0, MAX_RECENTLY_SCANNED);
    } catch {
      return [];
    }
  });

  const [messages, setMessages] = useState<SupportMessage[]>(() => [
    {
      id: 'sup-welcome',
      sender: 'agent',
      text: 'Welcome to MsmeBooks Live Support! Ask about 1-Click install, POS sync, regional gateways, or switch to WhatsApp for direct mobile assistance.',
      timestamp: getTimeLabel(),
    },
  ]);

  const scrollRef = useRef<HTMLDivElement | null>(null);
  const whatsappViewportRef = useRef<HTMLDivElement | null>(null);
  const whatsappSectionRef = useRef<HTMLDivElement | null>(null);
  const qrCardRef = useRef<HTMLDivElement | null>(null);
  const prevIsOpenRef = useRef<boolean>(false);
  const shouldScrollToQrOnOpenRef = useRef<boolean>(false);
  const timersRef = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      timersRef.current.forEach((id) => window.clearTimeout(id));
      timersRef.current = [];
    };
  }, []);

  const scrollInteriorViewportToQr = React.useCallback(
    (targetEl?: HTMLElement | null) => {
      const viewport = whatsappViewportRef.current;
      const target = targetEl ?? whatsappSectionRef.current ?? qrCardRef.current;
      if (!viewport || !target) return;

      // Compute offset relative to the scroll viewport so enter scale transforms never skew position
      let offsetTop = 0;
      let cursor: HTMLElement | null = target;
      while (cursor && cursor !== viewport) {
        offsetTop += cursor.offsetTop;
        cursor = cursor.offsetParent as HTMLElement | null;
      }

      const nextScrollTop =
        cursor === viewport
          ? offsetTop - 10
          : viewport.scrollTop +
            (target.getBoundingClientRect().top -
              viewport.getBoundingClientRect().top) -
            10;

      viewport.scrollTo({
        top: Math.max(0, nextScrollTop),
        behavior: shouldReduceMotion ? 'auto' : 'smooth',
      });
    },
    [shouldReduceMotion]
  );

  useEffect(() => {
    const wasOpen = prevIsOpenRef.current;
    prevIsOpenRef.current = isOpen;

    if (isOpen) {
      setUnreadCount(0);
      setShowQuickQrPopover(false);
      setShowQuickCallbackPopover(false);
      if (!wasOpen) {
        shouldScrollToQrOnOpenRef.current = true;
        setActiveTab('whatsapp');
      }
    } else {
      shouldScrollToQrOnOpenRef.current = false;
    }
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen || activeTab !== 'whatsapp' || !shouldScrollToQrOnOpenRef.current) {
      return;
    }

    let cancelled = false;
    let rafId = 0;
    let timerId = 0;

    rafId = window.requestAnimationFrame(() => {
      if (cancelled) return;
      timerId = window.setTimeout(() => {
        if (cancelled) return;
        shouldScrollToQrOnOpenRef.current = false;
        scrollInteriorViewportToQr(whatsappSectionRef.current);
      }, shouldReduceMotion ? 0 : 120);
    });

    return () => {
      cancelled = true;
      if (rafId) window.cancelAnimationFrame(rafId);
      if (timerId) window.clearTimeout(timerId);
    };
  }, [isOpen, activeTab, shouldReduceMotion, scrollInteriorViewportToQr]);

  useEffect(() => {
    if (isOpen && activeTab === 'chat' && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isAgentTyping, isOpen, activeTab]);

  const vendorDirectory = React.useMemo(() => {
    const map = new Map<
      string,
      { vendor: TemplateItem['vendor']; templates: TemplateItem[] }
    >();
    templates.forEach((tpl) => {
      const key = tpl.vendor.id || tpl.vendor.name;
      const existing = map.get(key);
      if (existing) {
        existing.templates.push(tpl);
      } else {
        map.set(key, { vendor: tpl.vendor, templates: [tpl] });
      }
    });
    return Array.from(map.values());
  }, [templates]);

  useEffect(() => {
    setSelectedRecentTemplateId(null);
  }, [activeTemplate?.id]);

  const currentExpertTemplate = React.useMemo(() => {
    if (selectedRecentTemplateId) {
      const recentMatched =
        templates.find((tpl) => tpl.id === selectedRecentTemplateId) ||
        TEMPLATES_DATA.find((tpl) => tpl.id === selectedRecentTemplateId);
      if (recentMatched) return recentMatched;
    }
    const baseTemplate = activeTemplate || templates[0] || TEMPLATES_DATA[0];
    if (!baseTemplate) return undefined;
    const chosenId = vendorTemplateChoice[baseTemplate.vendor.id];
    if (chosenId) {
      const matched = templates.find((tpl) => tpl.id === chosenId);
      if (matched) return matched;
    }
    return baseTemplate;
  }, [selectedRecentTemplateId, activeTemplate, templates, vendorTemplateChoice]);

  const selectedDesk =
    WHATSAPP_DESKS.find((d) => d.id === selectedDeskId) || WHATSAPP_DESKS[0];

  const whatsAppUrl = `https://wa.me/${selectedDesk.waNumber}?text=${encodeURIComponent(
    whatsAppDraft.trim() || 'Hello MsmeBooks Support, I need assistance.'
  )}`;

  const expertWhatsAppUrl = currentExpertTemplate
    ? buildWhatsApptemplateUrl(currentExpertTemplate, selectedCurrency, {
        includeContextualInquiry: contextualInquiry,
      })
    : whatsAppUrl;

  const isQrViewVisible =
    !isHidden &&
    ((isOpen && activeTab === 'whatsapp') || (showQuickQrPopover && !isOpen));

  const {
    qrUrl: activeQrTargetUrl,
    isLoading: isQrLoading,
    refreshSeq: qrRefreshSeq,
  } = useRefreshedWhatsAppQrUrl({
    qrTargetMode,
    currentExpertTemplate,
    templates,
    selectedCurrency,
    deskWaNumber: selectedDesk.waNumber,
    whatsAppDraft,
    includeContextualInquiry: contextualInquiry,
    isActive: isQrViewVisible,
  });

  const audioCtxRef = useRef<AudioContext | null>(null);
  const lastChimeSeqRef = useRef<number>(0);

  const ensureAudioContext = React.useCallback((): AudioContext | null => {
    const AudioCtx = getAudioContextConstructor();
    if (!AudioCtx) return null;
    try {
      if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
        audioCtxRef.current = new AudioCtx();
      }
      if (audioCtxRef.current.state === 'suspended') {
        void audioCtxRef.current.resume().catch(() => {});
      }
      return audioCtxRef.current;
    } catch {
      return null;
    }
  }, []);

  const playQrRefreshChime = React.useCallback(() => {
    const ctx = ensureAudioContext();
    if (!ctx) return;

    const triggerNotes = () => {
      if (ctx.state !== 'running') return;
      try {
        const now = ctx.currentTime;
        const notes = [
          { freq: 659.25, start: 0, duration: 0.1 },
          { freq: 880, start: 0.08, duration: 0.15 },
        ];
        notes.forEach(({ freq, start, duration }) => {
          const osc = ctx.createOscillator();
          const gain = ctx.createGain();
          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, now + start);

          gain.gain.setValueAtTime(0.0001, now + start);
          gain.gain.exponentialRampToValueAtTime(0.032, now + start + 0.016);
          gain.gain.exponentialRampToValueAtTime(0.0001, now + start + duration);

          osc.connect(gain);
          gain.connect(ctx.destination);
          osc.start(now + start);
          osc.stop(now + start + duration + 0.01);
        });
      } catch {
        // ignore audio scheduling failures
      }
    };

    if (ctx.state === 'running') {
      triggerNotes();
    } else if (ctx.state === 'suspended') {
      void ctx.resume().then(triggerNotes).catch(() => {});
    }
  }, [ensureAudioContext]);

  useEffect(() => {
    return () => {
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        void audioCtxRef.current.close().catch(() => {});
      }
      audioCtxRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (qrRefreshSeq <= 0 || qrRefreshSeq === lastChimeSeqRef.current) {
      return;
    }
    lastChimeSeqRef.current = qrRefreshSeq;
    if (!isSoundMuted && isQrViewVisible) {
      playQrRefreshChime();
    }
  }, [qrRefreshSeq, isSoundMuted, isQrViewVisible, playQrRefreshChime]);

  const handleToggleSoundMuted = () => {
    setIsSoundMuted((prev) => {
      const next = !prev;
      if (!next) {
        ensureAudioContext();
      }
      try {
        window.localStorage.setItem(QR_SOUND_MUTED_KEY, String(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const handleToggleContextualInquiry = () => {
    setContextualInquiry((prev) => {
      const next = !prev;
      try {
        window.localStorage.setItem(CONTEXTUAL_INQUIRY_KEY, String(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const qrVector = React.useMemo(
    () => buildQrVector(activeQrTargetUrl),
    [activeQrTargetUrl]
  );

  const qrTransitionKey = `${qrTargetMode}:${
    currentExpertTemplate?.id || selectedDesk.id
  }:${activeQrTargetUrl}`;

  const recordScannedTemplateEntry = React.useCallback(
    (template: TemplateItem, whatsappUrl: string, incrementScan = false) => {
      setRecentlyScanned((prev) => {
        const existing = prev.find((item) => item.templateId === template.id);
        const existingTop = prev[0];
        if (
          !incrementScan &&
          existingTop &&
          existingTop.templateId === template.id &&
          existingTop.whatsappUrl === whatsappUrl
        ) {
          return prev;
        }

        const nextCount = incrementScan
          ? (existing?.scanCount ?? 1) + 1
          : existing?.scanCount ?? 1;

        const entry: RecentlyScannedTemplate = {
          templateId: template.id,
          templateTitle: template.title,
          vendorName: template.vendor.name,
          whatsappUrl,
          scannedAt: Date.now(),
          scanCount: nextCount,
        };

        const next = [
          entry,
          ...prev.filter((item) => item.templateId !== template.id),
        ].slice(0, MAX_RECENTLY_SCANNED);

        try {
          window.localStorage.setItem(RECENTLY_SCANNED_QR_KEY, JSON.stringify(next));
        } catch {
          // storage unavailable
        }

        return next;
      });
    },
    []
  );

  useEffect(() => {
    if (
      !isQrViewVisible ||
      isQrLoading ||
      qrTargetMode !== 'expert' ||
      !currentExpertTemplate
    ) {
      return;
    }

    recordScannedTemplateEntry(currentExpertTemplate, activeQrTargetUrl, false);
  }, [
    isQrViewVisible,
    isQrLoading,
    qrTargetMode,
    currentExpertTemplate,
    activeQrTargetUrl,
    recordScannedTemplateEntry,
  ]);

  const [systemBgTheme, setSystemBgTheme] = useState<'light' | 'dark'>(() =>
    detectSystemBackgroundTheme(theme)
  );

  useEffect(() => {
    const syncBackgroundTheme = () => {
      // Allow CSS class / style updates from theme toggles to flush before sampling computed styles
      window.requestAnimationFrame(() => {
        setSystemBgTheme(detectSystemBackgroundTheme(theme));
      });
    };

    syncBackgroundTheme();

    const mediaQuery =
      typeof window !== 'undefined' && typeof window.matchMedia === 'function'
        ? window.matchMedia('(prefers-color-scheme: dark)')
        : null;

    if (mediaQuery) {
      mediaQuery.addEventListener('change', syncBackgroundTheme);
    }

    const observer =
      typeof MutationObserver !== 'undefined' && typeof document !== 'undefined'
        ? new MutationObserver(syncBackgroundTheme)
        : null;

    if (observer && typeof document !== 'undefined') {
      observer.observe(document.documentElement, {
        attributes: true,
        attributeFilter: ['class', 'style', 'data-theme'],
      });
      if (document.body) {
        observer.observe(document.body, {
          attributes: true,
          attributeFilter: ['class', 'style'],
        });
      }
    }

    return () => {
      if (mediaQuery) {
        mediaQuery.removeEventListener('change', syncBackgroundTheme);
      }
      if (observer) {
        observer.disconnect();
      }
    };
  }, [theme]);

  const effectiveTheme: 'light' | 'dark' = systemBgTheme;

  const currentQrAnalyticsKey =
    qrTargetMode === 'expert' && currentExpertTemplate
      ? `tpl:${currentExpertTemplate.id}`
      : `desk:${selectedDesk.id}`;

  const currentSeedDownloads =
    qrTargetMode === 'expert' && currentExpertTemplate
      ? currentExpertTemplate.downloadsCount
      : 320;

  const [timesScanned, setTimesScanned] = useState<number>(() =>
    getQrScanCount(currentQrAnalyticsKey, currentSeedDownloads)
  );

  useEffect(() => {
    setTimesScanned(getQrScanCount(currentQrAnalyticsKey, currentSeedDownloads));
  }, [currentQrAnalyticsKey, currentSeedDownloads]);

  const analyticsStatusKey =
    qrTargetMode === 'expert' && currentExpertTemplate
      ? currentExpertTemplate.vendor.id
      : `desk:${selectedDesk.id}`;

  const [vendorStatusSnapshot, setVendorStatusSnapshot] = useState<VendorLiveStatusSnapshot>(
    () => getVendorLiveStatusSnapshot(analyticsStatusKey, vendorLiveStatus)
  );

  useEffect(() => {
    const syncVendorStatus = () => {
      setVendorStatusSnapshot(
        getVendorLiveStatusSnapshot(analyticsStatusKey, vendorLiveStatus)
      );
    };

    syncVendorStatus();
    const pollTimer = window.setInterval(syncVendorStatus, 20_000);
    return () => window.clearInterval(pollTimer);
  }, [analyticsStatusKey, vendorLiveStatus]);

  const effectiveLiveStatus = vendorStatusSnapshot.status;
  const expertCtaStatusSnapshot = React.useMemo(
    () =>
      currentExpertTemplate
        ? getVendorLiveStatusSnapshot(currentExpertTemplate.vendor.id, vendorLiveStatus)
        : vendorStatusSnapshot,
    [currentExpertTemplate, vendorLiveStatus, vendorStatusSnapshot]
  );

  const activeVendorSupportLabel =
    qrTargetMode === 'expert' && currentExpertTemplate
      ? currentExpertTemplate.vendor.name
      : selectedDesk.label;

  const activeVendorSupportHours =
    qrTargetMode === 'expert' && currentExpertTemplate
      ? currentExpertTemplate.vendor.supportOperatingHours ||
        'Mon–Fri · 08:30–18:00 Local'
      : selectedDesk.hours;

  const expertCtaSupportHours =
    currentExpertTemplate?.vendor.supportOperatingHours || selectedDesk.hours;

  const activeResponseEstimate = React.useMemo(
    () =>
      evaluateSupportResponseTime({
        supportOperatingHours: activeVendorSupportHours,
        averageResponseTime:
          qrTargetMode === 'expert' && currentExpertTemplate
            ? currentExpertTemplate.vendor.averageResponseTime
            : undefined,
        fallbackEstimate: vendorStatusSnapshot.responseEstimate,
        liveStatus: effectiveLiveStatus,
        now: new Date(vendorStatusSnapshot.updatedAt),
      }),
    [
      activeVendorSupportHours,
      qrTargetMode,
      currentExpertTemplate,
      vendorStatusSnapshot.responseEstimate,
      vendorStatusSnapshot.updatedAt,
      effectiveLiveStatus,
    ]
  );

  const expertCtaResponseEstimate = React.useMemo(
    () =>
      evaluateSupportResponseTime({
        supportOperatingHours: expertCtaSupportHours,
        averageResponseTime: currentExpertTemplate?.vendor.averageResponseTime,
        fallbackEstimate: expertCtaStatusSnapshot.responseEstimate,
        liveStatus: expertCtaStatusSnapshot.status,
        now: new Date(expertCtaStatusSnapshot.updatedAt),
      }),
    [
      expertCtaSupportHours,
      currentExpertTemplate?.vendor.averageResponseTime,
      expertCtaStatusSnapshot.responseEstimate,
      expertCtaStatusSnapshot.status,
      expertCtaStatusSnapshot.updatedAt,
    ]
  );

  const headerTrustVendor = React.useMemo(() => {
    if (qrTargetMode === 'expert' && currentExpertTemplate) {
      return currentExpertTemplate.vendor;
    }
    return (
      templates.find((tpl) => tpl.vendor.id === 'vnd-msmebooks-official')?.vendor ||
      TEMPLATES_DATA.find((tpl) => tpl.vendor.id === 'vnd-msmebooks-official')?.vendor ||
      currentExpertTemplate?.vendor
    );
  }, [qrTargetMode, currentExpertTemplate, templates]);

  const trustedVendorMetrics = React.useMemo(
    () =>
      getVendor30DayTrustMetrics(
        headerTrustVendor,
        templates.length > 0 ? templates : TEMPLATES_DATA
      ),
    [headerTrustVendor, templates]
  );

  useEffect(() => {
    setOpenQuickHelpQuestion(null);
    setQuickHelpSearchQuery('');
  }, [currentExpertTemplate?.id]);

  const handleAskVendorFaqInChat = (targetTemplate: TemplateItem, question: string) => {
    const trimmedQuestion = question.trim();
    buildWhatsApptemplateUrl(targetTemplate, selectedCurrency, {
      prependedQuestion: trimmedQuestion,
      includeContextualInquiry: contextualInquiry,
    });
    const vendorConsultMessage = `Hello ${targetTemplate.vendor.name} team, I'd like a Direct WhatsApp Consult about "${targetTemplate.title}" (${targetTemplate.industry}) on MsmeBooks Marketplace. Could you share setup details and availability?`;
    setWhatsAppDraft(
      trimmedQuestion
        ? `FAQ Question: "${trimmedQuestion}"\n\n${vendorConsultMessage}`
        : vendorConsultMessage
    );
  };

  const quickHelpFaqs = React.useMemo(() => {
    const items: Array<{ question: string; answer: string; category?: string }> = [];
    const seen = new Set<string>();

    const pushUnique = (question?: string, answer?: string, category?: string) => {
      const q = (question || '').trim();
      const a = (answer || '').trim();
      if (!q || !a) return;
      const key = q.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      items.push({ question: q, answer: a, category });
    };

    if (currentExpertTemplate) {
      const resolvedVendorFaqs =
        currentExpertTemplate.vendor.faqs && currentExpertTemplate.vendor.faqs.length > 0
          ? currentExpertTemplate.vendor.faqs
          : VENDOR_PROFILES[currentExpertTemplate.vendor.id]?.faqs || [];

      resolvedVendorFaqs.forEach((faq) => {
        pushUnique(faq.question, faq.answer, faq.category);
      });

      currentExpertTemplate.faqs?.forEach((faq) => {
        pushUnique(faq.question, faq.answer);
      });

      const moduleList =
        currentExpertTemplate.compatibleModules?.slice(0, 3).join(', ') ||
        'MsmeBooks Core';
      pushUnique(
        `Which MsmeBooks modules work with ${currentExpertTemplate.title}?`,
        `Ready for 1-Click install with ${moduleList} (${currentExpertTemplate.techSpecs.framework}).`,
        'compatibility'
      );
    }

    const fallbackFaqs = [
      {
        question: 'How does 1-Click Workspace Installation work?',
        answer:
          'Purchase or pick a free kit, select your active MsmeBooks business workspace, and sync POS, tax rules, and storefront branding automatically.',
        category: 'setup',
      },
      {
        question: 'What local payment & VAT options are supported?',
        answer:
          'Templates support Paystack, M-Pesa STK Push, Ozow Instant EFT, Fawry & Stripe with automated localized VAT PDF receipts.',
        category: 'compatibility',
      },
      {
        question: 'Can I request customization or multi-branch setup?',
        answer:
          'Yes — check the vendor operating hours above or tap Send Direct WhatsApp Message for turnkey onboarding assistance.',
        category: 'support',
      },
    ];

    for (const faq of fallbackFaqs) {
      if (items.length >= 6) break;
      pushUnique(faq.question, faq.answer, faq.category);
    }

    return items;
  }, [currentExpertTemplate]);

  const filteredQuickHelpFaqs = React.useMemo(
    () => quickHelpFaqs.filter((faq) => matchesFaqKeyword(faq, quickHelpSearchQuery)),
    [quickHelpFaqs, quickHelpSearchQuery]
  );

  const qrPalette =
    qrColorScheme === 'theme'
      ? effectiveTheme === 'light'
        ? {
            wrapperClass:
              'bg-[#ECFCCB] border-[#84CC16] ring-2 ring-[#84CC16]/35',
            bgFill: '#D9F99D',
            fgFill: '#1A2E05',
            label: 'Lime Theme',
            dotClass: 'bg-[#84CC16]',
          }
        : {
            wrapperClass:
              'bg-white border-white ring-2 ring-white/40',
            bgFill: '#FFFFFF',
            fgFill: '#0F172A',
            label: 'White Theme',
            dotClass: 'bg-white border border-slate-300',
          }
      : {
          wrapperClass:
            'bg-white dark:bg-slate-200 border-slate-300 dark:border-slate-500',
          bgFill: '#FFFFFF',
          fgFill: '#0F172A',
          label: 'Standard',
          dotClass: 'bg-slate-800 dark:bg-slate-300',
        };

  if (isHidden) return null;

  const buildSupportReply = (query: string): string => {
    const q = query.toLowerCase();

    if (q.includes('whatsapp') || q.includes('phone') || q.includes('call') || q.includes('number')) {
      return `You can message our ${selectedDesk.label} desk directly on WhatsApp (${selectedDesk.phoneDisplay}) via the "WhatsApp Direct" tab above — your message is pre-filled and ready to send.`;
    }
    if (q.includes('pay') || q.includes('mpesa') || q.includes('paystack') || q.includes('ozow') || q.includes('invoice') || q.includes('refund')) {
      return `Checkout supports Paystack, M-Pesa STK Push, Ozow Instant EFT, Fawry & Stripe in ${selectedCurrency}, with automatic localized VAT PDF receipts and our 14-day technical guarantee.`;
    }
    if (q.includes('install') || q.includes('sync') || q.includes('pos') || q.includes('workspace') || q.includes('back office')) {
      return `Every template connects natively to your MsmeBooks Accounting, POS & Inventory workspace via 1-Click Install. Need hands-on onboarding? Check the Knowledge Base or ping us on WhatsApp.`;
    }
    if (q.includes('bulk') || q.includes('discount') || q.includes('5+') || q.includes('enterprise')) {
      return `Adding 5+ units of any template in your cart unlocks the Bulk Licensing quote request right inside the Cart Drawer, or message our team directly on WhatsApp for multi-store pricing.`;
    }

    return `Thanks for reaching out! An MsmeBooks specialist is reviewing "${query}". For immediate mobile follow-up, click "Continue on WhatsApp" below or email msmesbooks@gmail.com (avg reply < 15 mins).`;
  };

  const handleSendChat = (overrideText?: string) => {
    const trimmed = (overrideText ?? inputText).trim();
    if (!trimmed) return;

    const msgId = `user-${Date.now()}`;
    setMessages((prev) => [
      ...prev,
      {
        id: msgId,
        sender: 'user',
        text: trimmed,
        timestamp: getTimeLabel(),
        delivered: false,
      },
    ]);
    if (!overrideText) setInputText('');

    const ackTimer = window.setTimeout(() => {
      setMessages((prev) =>
        prev.map((m) => (m.id === msgId ? { ...m, delivered: true } : m))
      );
      setIsAgentTyping(true);
    }, 220);

    const replyTimer = window.setTimeout(() => {
      setIsAgentTyping(false);
      setMessages((prev) => [
        ...prev,
        {
          id: `agent-${Date.now()}`,
          sender: 'agent',
          text: buildSupportReply(trimmed),
          timestamp: getTimeLabel(),
        },
      ]);
      if (!isOpen) {
        setUnreadCount((c) => c + 1);
      }
    }, 900);

    timersRef.current.push(ackTimer, replyTimer);
  };

  const handleCopyPhone = () => {
    navigator.clipboard.writeText(selectedDesk.phoneDisplay);
    setCopiedPhone(true);
    window.setTimeout(() => setCopiedPhone(false), 2000);
  };

  const handleCopyQrUrl = async () => {
    try {
      await navigator.clipboard.writeText(activeQrTargetUrl);
      setCopiedQrUrl(true);
      setTimesScanned(incrementQrScanCount(currentQrAnalyticsKey, currentSeedDownloads));
      if (qrTargetMode === 'expert' && currentExpertTemplate) {
        recordScannedTemplateEntry(currentExpertTemplate, activeQrTargetUrl, true);
      }
      window.setTimeout(() => setCopiedQrUrl(false), 2000);
    } catch {
      setCopiedQrUrl(false);
    }
  };

  const handleRestoreHistoryQr = (templateId: string) => {
    setSelectedRecentTemplateId(templateId);
    setQrTargetMode('expert');
    if (isOpen && activeTab !== 'whatsapp') {
      shouldScrollToQrOnOpenRef.current = true;
      setActiveTab('whatsapp');
      return;
    }
    window.requestAnimationFrame(() => {
      scrollInteriorViewportToQr(qrCardRef.current);
    });
  };

  const handleRemoveHistoryItem = (templateId: string) => {
    setRecentlyScanned((prev) => {
      const next = prev.filter((item) => item.templateId !== templateId);
      try {
        if (next.length === 0) {
          window.localStorage.removeItem(RECENTLY_SCANNED_QR_KEY);
        } else {
          window.localStorage.setItem(RECENTLY_SCANNED_QR_KEY, JSON.stringify(next));
        }
      } catch {
        // ignore storage errors
      }
      return next;
    });
    if (selectedRecentTemplateId === templateId) {
      setSelectedRecentTemplateId(null);
    }
  };

  const handleClearScanHistory = () => {
    setRecentlyScanned([]);
    setSelectedRecentTemplateId(null);
    try {
      window.localStorage.removeItem(RECENTLY_SCANNED_QR_KEY);
    } catch {
      // ignore storage errors
    }
  };

  const handleDownloadQrPng = async () => {
    const targetUrl = activeQrTargetUrl || expertWhatsAppUrl;
    if (!targetUrl) return;
    try {
      const dataUrl = await QRCode.toDataURL(targetUrl, {
        width: 512,
        margin: 2,
        errorCorrectionLevel: 'M',
        color: {
          dark: qrPalette.fgFill,
          light: qrPalette.bgFill,
        },
      });

      const rawSlug =
        qrTargetMode === 'expert' && currentExpertTemplate
          ? `${currentExpertTemplate.vendor.name}-${currentExpertTemplate.slug || currentExpertTemplate.id}`
          : selectedDesk.id;
      const safeFileSlug =
        rawSlug
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/^-+|-+$/g, '') || 'msmebooks';

      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = `whatsapp-qr-${safeFileSlug}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      setTimesScanned(incrementQrScanCount(currentQrAnalyticsKey, currentSeedDownloads));
      if (qrTargetMode === 'expert' && currentExpertTemplate) {
        recordScannedTemplateEntry(currentExpertTemplate, targetUrl, true);
      }
      setDownloadedQrPng(true);
      window.setTimeout(() => setDownloadedQrPng(false), 2000);
    } catch {
      setDownloadedQrPng(false);
    }
  };

  const handleEscalateToWhatsApp = () => {
    const latestUserMessages = messages
      .filter((m) => m.sender === 'user')
      .slice(-2)
      .map((m) => m.text);
    if (latestUserMessages.length > 0) {
      setWhatsAppDraft(
        `Hello MsmeBooks Support (${selectedCurrency}), following up from live chat:\n- ${latestUserMessages.join(
          '\n- '
        )}`
      );
    }
    shouldScrollToQrOnOpenRef.current = true;
    setActiveTab('whatsapp');
  };

  const handleResetCallbackForm = () => {
    setCallbackStatus('idle');
    setCallbackError('');
    setCallbackConfirmation(null);
    setCallbackPhone('');
  };

  const handleToggleQuickCallbackPopover = () => {
    setShowQuickQrPopover(false);
    setCallbackError('');
    setShowQuickCallbackPopover((prev) => !prev);
  };

  const handleToggleDialogCallback = () => {
    setCallbackError('');
    setIsDialogCallbackOpen((prev) => !prev);
  };

  const handleSubmitCallback = async (
    e: React.FormEvent,
    source: 'quick_launcher' | 'widget_dialog'
  ) => {
    e.preventDefault();
    const trimmedPhone = callbackPhone.trim();
    const digitsOnly = trimmedPhone.replace(/\D/g, '');

    if (!trimmedPhone || !/^[0-9+\-()\s.]+$/.test(trimmedPhone)) {
      setCallbackStatus('error');
      setCallbackError('Enter a valid phone number (e.g. +234 803 123 4567).');
      return;
    }

    if (digitsOnly.length < 7 || digitsOnly.length > 15) {
      setCallbackStatus('error');
      setCallbackError('Phone number must contain 7 to 15 digits.');
      return;
    }

    setCallbackStatus('submitting');
    setCallbackError('');

    try {
      const response = await fetch('/api/lead-capture', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
        body: JSON.stringify({
          phoneNumber: trimmedPhone,
          vendorId:
            qrTargetMode === 'expert' && currentExpertTemplate
              ? currentExpertTemplate.vendor.id
              : selectedDesk.id,
          vendorName: activeVendorSupportLabel,
          templateId: currentExpertTemplate?.id || '',
          templateTitle: currentExpertTemplate?.title || '',
          currency: selectedCurrency,
          source,
        }),
      });

      const payload = (await response.json().catch(() => ({}))) as {
        ok?: boolean;
        leadId?: string;
        phoneNumber?: string;
        estimatedCallbackWindow?: string;
        error?: string;
      };

      if (!response.ok || !payload.ok) {
        throw new Error(payload.error || 'Could not submit callback request.');
      }

      setCallbackConfirmation({
        leadId: payload.leadId || 'CB-CONFIRMED',
        phoneNumber: payload.phoneNumber || trimmedPhone,
        estimatedCallbackWindow:
          payload.estimatedCallbackWindow || 'Within 10 minutes',
      });
      setCallbackStatus('success');
    } catch (err) {
      setCallbackStatus('error');
      setCallbackError(
        err instanceof Error
          ? err.message
          : 'Unable to submit right now. Please try again.'
      );
    }
  };

  const transitionEase = [0.16, 1, 0.3, 1] as const;

  return (
    <motion.div
      initial={shouldReduceMotion ? { opacity: 1, y: 0 } : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: shouldReduceMotion ? 0 : 0.32, ease: transitionEase }}
      className={`fixed right-4 sm:right-6 z-40 flex flex-col items-end transition-[bottom] duration-200 ${
        offsetForCompareBar ? 'bottom-20 sm:bottom-24' : 'bottom-4 sm:bottom-6'
      }`}
    >
      {/* Expanded Live Support & WhatsApp Popover */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            key="support-popover"
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.2, ease: transitionEase }}
            role="dialog"
            aria-label="MsmeBooks Live Support and WhatsApp Helpdesk"
            className="mb-3 w-[340px] sm:w-[376px] max-w-[calc(100vw-2rem)] bg-white dark:bg-slate-900 rounded-2xl shadow-2xl border border-slate-200 dark:border-slate-700 overflow-hidden flex flex-col"
          >
            {/* Header */}
            <div className="px-4 py-3 bg-[#0A3D91] text-white flex items-center justify-between gap-2 shrink-0">
              <div className="flex items-center gap-2.5 min-w-0">
                <div className="w-9 h-9 rounded-xl bg-[#0F52BA] border border-white/20 flex items-center justify-center shrink-0">
                  <Headphones className="w-4.5 h-4.5 text-[#84CC16]" />
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <h4 className="text-xs sm:text-sm font-extrabold truncate">
                      MsmeBooks Live Support
                    </h4>
                    <span
                      role="status"
                      aria-live="polite"
                      tabIndex={0}
                      aria-label={`${activeVendorSupportLabel} status: ${vendorStatusSnapshot.statusLabel}. Operating hours: ${activeVendorSupportHours}`}
                      title={`${activeVendorSupportLabel} · ${vendorStatusSnapshot.statusLabel} (${vendorStatusSnapshot.responseEstimate}) · Hours: ${activeVendorSupportHours}`}
                      className={`group relative inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-black uppercase border transition-colors duration-300 shrink-0 cursor-help focus:outline-hidden focus:ring-2 focus:ring-[#84CC16] ${
                        effectiveLiveStatus === 'online'
                          ? 'bg-emerald-500/25 text-emerald-100 border-emerald-400/60'
                          : 'bg-amber-500/25 text-amber-100 border-amber-400/60'
                      }`}
                    >
                      <span className="relative flex h-1.5 w-1.5">
                        {effectiveLiveStatus === 'online' && !shouldReduceMotion && (
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-75" />
                        )}
                        <span
                          className={`relative inline-flex rounded-full h-1.5 w-1.5 transition-colors duration-300 ${
                            effectiveLiveStatus === 'online' ? 'bg-emerald-400' : 'bg-amber-400'
                          }`}
                        />
                      </span>
                      <span>{vendorStatusSnapshot.statusLabel}</span>
                      <span
                        role="tooltip"
                        className="pointer-events-none absolute top-full right-0 mt-1.5 w-56 px-2.5 py-2 rounded-xl bg-slate-900 dark:bg-slate-800 text-white border border-slate-700/80 shadow-xl normal-case tracking-normal text-left opacity-0 -translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:translate-y-0 transition-all duration-150 z-30"
                      >
                        <span className="flex items-center justify-between gap-2 text-[10px] font-extrabold text-white">
                          <span className="truncate">{activeVendorSupportLabel}</span>
                          <span
                            className={`shrink-0 ${
                              effectiveLiveStatus === 'online'
                                ? 'text-emerald-300'
                                : 'text-amber-300'
                            }`}
                          >
                            {vendorStatusSnapshot.statusLabel}
                          </span>
                        </span>
                        <span className="mt-1 flex items-center gap-1 text-[10px] font-semibold text-blue-100 leading-snug">
                          <Clock className="w-3 h-3 text-[#84CC16] shrink-0" />
                          <span>{activeVendorSupportHours}</span>
                        </span>
                        <span className="mt-0.5 block text-[9px] font-medium text-slate-300">
                          Est. reply: {activeResponseEstimate.estimatedReply} ({activeResponseEstimate.windowLabel})
                        </span>
                      </span>
                    </span>
                  </div>
                    <div className="mt-0.5 flex flex-wrap items-center gap-1.5 min-w-0">
                    {trustedVendorMetrics?.isTrustedVendor && headerTrustVendor && (
                      <span
                        tabIndex={0}
                        aria-label={`Verified Trusted Vendor: ${headerTrustVendor.name} maintained a ${trustedVendorMetrics.rolling30DayRating.toFixed(
                          2
                        )} star rating over the last 30 days`}
                        title={`Trusted Vendor · ${trustedVendorMetrics.rolling30DayRating.toFixed(
                          2
                        )}★ 30-day rating (${trustedVendorMetrics.reviewsCount.toLocaleString()} reviews)`}
                        className="group relative inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-white/15 border border-[#84CC16]/60 text-[9px] font-black text-white shrink-0 cursor-help focus:outline-hidden focus:ring-2 focus:ring-[#84CC16]"
                      >
                        <BadgeCheck className="w-3 h-3 text-[#84CC16] shrink-0" />
                        <span>Trusted Vendor</span>
                        <span
                          role="tooltip"
                          className="pointer-events-none absolute top-full left-0 mt-1.5 w-56 px-2.5 py-2 rounded-xl bg-slate-900 dark:bg-slate-800 text-white border border-slate-700/80 shadow-xl text-left opacity-0 -translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:translate-y-0 transition-all duration-150 z-30"
                        >
                          <span className="flex items-center gap-1 text-[10px] font-extrabold text-[#84CC16]">
                            <BadgeCheck className="w-3.5 h-3.5 shrink-0" />
                            <span>Verified Trusted Vendor</span>
                          </span>
                          <span className="mt-1 flex items-center gap-1 text-[10px] font-bold text-white">
                            <Star className="w-3 h-3 text-amber-400 fill-amber-400 shrink-0" />
                            <span>
                              {trustedVendorMetrics.rolling30DayRating.toFixed(2)}★ 30-day rating (4.5+ qualified)
                            </span>
                          </span>
                          <span className="mt-0.5 block text-[9px] font-medium text-slate-300">
                            {headerTrustVendor.name} · {trustedVendorMetrics.reviewsCount.toLocaleString()} marketplace reviews
                          </span>
                        </span>
                      </span>
                    )}
                    <span
                      className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[9px] font-extrabold border shrink-0 transition-colors duration-300 ${
                        activeResponseEstimate.tier === 'instant' ||
                        activeResponseEstimate.tier === 'fast'
                          ? 'bg-emerald-500/25 text-emerald-100 border-emerald-400/50'
                          : 'bg-amber-500/25 text-amber-100 border-amber-400/50'
                      }`}
                      title={`Estimated reply time based on support hours (${activeVendorSupportHours})`}
                    >
                      {activeResponseEstimate.tier === 'instant' ||
                      activeResponseEstimate.tier === 'fast' ? (
                        <Zap className="w-2.5 h-2.5 text-[#84CC16] shrink-0" />
                      ) : (
                        <Clock className="w-2.5 h-2.5 text-amber-300 shrink-0" />
                      )}
                      <span>Est. {activeResponseEstimate.estimatedReply}</span>
                    </span>
                    <span className="text-[10px] text-blue-100 truncate">
                      {activeVendorSupportLabel} · {activeResponseEstimate.windowLabel}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Minimize support widget"
                  className="p-1.5 rounded-lg text-blue-100 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <Minimize2 className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setIsOpen(false)}
                  aria-label="Close support widget"
                  className="p-1.5 rounded-lg text-blue-100 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Channel Segmented Tabs */}
            <div className="px-2.5 py-2 bg-slate-50 dark:bg-slate-950 border-b border-slate-200 dark:border-slate-800 grid grid-cols-3 gap-1 shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab('chat')}
                className={`py-1.5 px-2 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'chat'
                    ? 'bg-white dark:bg-slate-800 text-[#0F52BA] dark:text-[#84CC16] shadow-2xs border border-slate-200 dark:border-slate-700'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Headphones className="w-3.5 h-3.5" />
                <span>Live Chat</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('whatsapp')}
                className={`py-1.5 px-2 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'whatsapp'
                    ? 'bg-[#16A34A] text-white shadow-2xs'
                    : 'text-slate-600 dark:text-slate-400 hover:text-emerald-700 dark:hover:text-emerald-400'
                }`}
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('consult')}
                className={`py-1.5 px-2 rounded-lg text-[11px] font-bold flex items-center justify-center gap-1 transition-colors whitespace-nowrap cursor-pointer ${
                  activeTab === 'consult'
                    ? 'bg-white dark:bg-slate-800 text-[#0F52BA] dark:text-[#84CC16] shadow-2xs border border-slate-200 dark:border-slate-700'
                    : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white'
                }`}
              >
                <Calendar className="w-3.5 h-3.5" />
                <span>Book a Consult</span>
              </button>
            </div>

            {/* TAB 1: LIVE SUPPORT CHAT */}
            {activeTab === 'chat' && (
              <>
                <div
                  ref={scrollRef}
                  className="p-3.5 h-64 overflow-y-auto space-y-3 bg-slate-50/70 dark:bg-slate-950/40"
                >
                  {messages.map((msg) => (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${
                        msg.sender === 'user' ? 'items-end' : 'items-start'
                      }`}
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
                      <div className="mt-1 flex items-center gap-1 text-[10px] text-slate-400 tabular-nums">
                        <span>{msg.timestamp}</span>
                        {msg.sender === 'user' && (
                          <CheckCheck
                            className={`w-3 h-3 ${
                              msg.delivered
                                ? 'text-[#0F52BA] dark:text-[#84CC16]'
                                : 'text-slate-400'
                            }`}
                          />
                        )}
                      </div>
                    </div>
                  ))}

                  {isAgentTyping && (
                    <div className="flex items-start">
                      <div className="px-3 py-2 rounded-2xl rounded-bl-xs bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-xs text-slate-500 dark:text-slate-300 flex items-center gap-1.5">
                        <span className="text-[11px] font-medium">Support specialist is typing...</span>
                      </div>
                    </div>
                  )}
                </div>

                {/* Quick Support Topic Prompts */}
                <div className="px-3 py-2 bg-white dark:bg-slate-900 border-t border-slate-100 dark:border-slate-800 flex items-center gap-1.5 overflow-x-auto">
                  {[
                    'Help with 1-Click Install',
                    'Paystack / M-Pesa payment issue',
                    'How does Bulk Licensing work?',
                  ].map((prompt) => (
                    <button
                      key={prompt}
                      type="button"
                      onClick={() => handleSendChat(prompt)}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 text-[10px] font-semibold text-slate-700 dark:text-slate-200 whitespace-nowrap shrink-0 transition-colors cursor-pointer"
                    >
                      {prompt}
                    </button>
                  ))}
                </div>

                {/* Chat Composer */}
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSendChat();
                  }}
                  className="p-2.5 bg-white dark:bg-slate-900 border-t border-slate-200 dark:border-slate-800 flex items-center gap-2"
                >
                  <input
                    type="text"
                    value={inputText}
                    onChange={(e) => setInputText(e.target.value)}
                    placeholder="Ask MsmeBooks Support..."
                    aria-label="Message live support"
                    className="flex-1 px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#0F52BA]"
                  />
                  <button
                    type="submit"
                    disabled={!inputText.trim()}
                    aria-label="Send support message"
                    className="p-2 rounded-xl bg-[#0F52BA] hover:bg-[#0A3D91] disabled:opacity-45 text-white transition-colors cursor-pointer shrink-0"
                  >
                    <Send className="w-4 h-4 text-[#84CC16]" />
                  </button>
                </form>

                {/* Bottom Handoff Strip */}
                <div className="px-3.5 py-2 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between gap-2 text-[11px]">
                  <button
                    type="button"
                    onClick={() => {
                      setIsOpen(false);
                      onOpenSupportModal('docs');
                    }}
                    className="text-slate-600 dark:text-slate-300 hover:text-[#0F52BA] dark:hover:text-[#84CC16] font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Docs &amp; Guides</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleEscalateToWhatsApp}
                    className="text-emerald-700 dark:text-emerald-400 hover:underline font-bold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Continue on WhatsApp</span>
                  </button>
                </div>
              </>
            )}

            {/* TAB 2: DIRECT WHATSAPP & SUPPORT CHANNELS */}
            {activeTab === 'whatsapp' && (
              <div
                ref={whatsappViewportRef}
                className="relative p-4 space-y-3.5 max-h-[380px] overflow-y-auto bg-white dark:bg-slate-900"
              >
                <div>
                  <label
                    htmlFor="wa-desk-select"
                    className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1"
                  >
                    Select Regional Support Desk
                  </label>
                  <select
                    id="wa-desk-select"
                    value={selectedDesk.id}
                    onChange={(e) => setSelectedDeskId(e.target.value)}
                    className="w-full px-3 py-2 text-xs font-semibold rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-emerald-600 cursor-pointer"
                  >
                    {WHATSAPP_DESKS.map((desk) => (
                      <option key={desk.id} value={desk.id}>
                        {desk.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Desk Phone & Hours */}
                <div className="p-2.5 rounded-xl bg-emerald-50/70 dark:bg-emerald-950/30 border border-emerald-200 dark:border-emerald-800/60 flex items-center justify-between gap-2 text-xs">
                  <div className="min-w-0">
                    <span className="font-mono font-bold text-emerald-900 dark:text-emerald-300 flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{selectedDesk.phoneDisplay}</span>
                    </span>
                    <span className="text-[10px] text-emerald-800/80 dark:text-emerald-400/80 block mt-0.5">
                      {selectedDesk.hours}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={handleCopyPhone}
                    className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-emerald-200 dark:border-emerald-700 text-[11px] font-bold text-emerald-800 dark:text-emerald-300 flex items-center gap-1 hover:bg-emerald-50 dark:hover:bg-slate-700 shrink-0 cursor-pointer"
                  >
                    {copiedPhone ? (
                      <>
                        <Check className="w-3 h-3" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Quick Help: Top Template FAQs before WhatsApp Chat */}
                <div
                  aria-label="Quick Help FAQs"
                  className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold text-slate-900 dark:text-white inline-flex items-center gap-1.5 min-w-0">
                      <HelpCircle className="w-3.5 h-3.5 text-[#0F52BA] dark:text-[#84CC16] shrink-0" />
                      <span>Quick Help</span>
                      {currentExpertTemplate && (
                        <span className="text-[10px] font-semibold text-slate-500 dark:text-slate-400 truncate">
                          · {currentExpertTemplate.vendor.name}
                        </span>
                      )}
                    </span>
                    <span className="px-1.5 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[9px] font-bold text-slate-600 dark:text-slate-300 tabular-nums shrink-0">
                      {quickHelpSearchQuery.trim()
                        ? `${filteredQuickHelpFaqs.length}/${quickHelpFaqs.length}`
                        : `${quickHelpFaqs.length} FAQs`}
                    </span>
                  </div>

                  {/* Keyword Search Bar for Vendor & Template FAQs */}
                  <div className="relative">
                    <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="search"
                      value={quickHelpSearchQuery}
                      onChange={(e) => setQuickHelpSearchQuery(e.target.value)}
                      placeholder="Filter vendor FAQs by keyword (e.g. POS, VAT, setup)..."
                      aria-label="Filter FAQs by keyword"
                      className="w-full pl-8 pr-7 py-1.5 text-[11px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#0F52BA] dark:focus:ring-[#84CC16]"
                    />
                    {quickHelpSearchQuery && (
                      <button
                        type="button"
                        onClick={() => setQuickHelpSearchQuery('')}
                        aria-label="Clear FAQ search"
                        className="absolute right-2 top-1/2 -translate-y-1/2 p-0.5 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    )}
                  </div>

                  {filteredQuickHelpFaqs.length === 0 ? (
                    <div className="p-2.5 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700/90 text-center space-y-1">
                      <p className="text-[10px] text-slate-500 dark:text-slate-400">
                        No FAQ items match &ldquo;{quickHelpSearchQuery.trim()}&rdquo;.
                      </p>
                      <button
                        type="button"
                        onClick={() => setQuickHelpSearchQuery('')}
                        className="text-[10px] font-bold text-[#0F52BA] dark:text-[#84CC16] hover:underline cursor-pointer"
                      >
                        Reset search
                      </button>
                    </div>
                  ) : (
                    <div className="space-y-1.5 max-h-56 overflow-y-auto pr-0.5">
                      {filteredQuickHelpFaqs.map((faq) => {
                        const isExpanded = openQuickHelpQuestion === faq.question;
                        const readingTime = estimateFaqReadingTime(faq.answer);
                        const faqWhatsAppUrl = currentExpertTemplate
                          ? buildWhatsApptemplateUrl(
                              currentExpertTemplate,
                              selectedCurrency,
                              {
                                prependedQuestion: faq.question,
                                includeContextualInquiry: contextualInquiry,
                              }
                            )
                          : `https://wa.me/${selectedDesk.waNumber}?text=${encodeURIComponent(
                              `FAQ Question: "${faq.question}"\n\n${
                                whatsAppDraft.trim() ||
                                'Hello MsmeBooks Support, I need assistance.'
                              }`
                            )}`;

                        return (
                          <div
                            key={faq.question}
                            className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700/90 overflow-hidden"
                          >
                            <div className="px-2.5 py-1.5 flex items-center justify-between gap-2">
                              <button
                                type="button"
                                onClick={() =>
                                  setOpenQuickHelpQuestion((prev) =>
                                    prev === faq.question ? null : faq.question
                                  )
                                }
                                aria-expanded={isExpanded}
                                className="flex-1 min-w-0 text-left flex items-center gap-1.5 hover:text-[#0F52BA] dark:hover:text-[#84CC16] transition-colors cursor-pointer"
                              >
                                <ChevronDown
                                  className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform duration-150 ${
                                    isExpanded ? 'rotate-180 text-[#0F52BA] dark:text-[#84CC16]' : ''
                                  }`}
                                />
                                <span className="text-[10px] font-bold text-slate-800 dark:text-slate-100 leading-snug">
                                  {faq.question}
                                </span>
                              </button>

                            <div className="flex items-center gap-1 shrink-0">
                              <span
                                title={`Estimated answer reading time: ${readingTime.label} (${readingTime.wordCount} words · ${readingTime.complexityLabel})`}
                                aria-label={`Estimated reading time ${readingTime.seconds} seconds`}
                                className="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-[9px] font-semibold text-slate-500 dark:text-slate-400 inline-flex items-center gap-0.5 tabular-nums whitespace-nowrap"
                              >
                                <Clock className="w-2.5 h-2.5 shrink-0 text-slate-400 dark:text-slate-500" />
                                <span>{readingTime.label}</span>
                              </span>

                              <a
                                href={faqWhatsAppUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => {
                                  if (currentExpertTemplate) {
                                    handleAskVendorFaqInChat(currentExpertTemplate, faq.question);
                                    return;
                                  }
                                  setWhatsAppDraft((prev) => {
                                    const cleanedPrev = prev.replace(
                                      /^FAQ Question:\s*"[^"]*"\s*\n*/i,
                                      ''
                                    );
                                    return `FAQ Question: "${faq.question}"\n\n${cleanedPrev}`;
                                  });
                                }}
                                aria-label={`Ask in Chat about ${faq.question}`}
                                title={`Ask in Chat: "${faq.question}"`}
                                className="p-1 rounded-md text-slate-400 dark:text-slate-500 hover:text-[#16A34A] dark:hover:text-[#84CC16] hover:bg-emerald-50 dark:hover:bg-emerald-950/50 inline-flex items-center justify-center shrink-0 transition-colors focus:outline-hidden focus:ring-2 focus:ring-[#16A34A]"
                              >
                                <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                              </a>
                            </div>
                          </div>

                          {isExpanded && (
                            <div className="px-2.5 pb-2 pt-1.5 border-t border-slate-100 dark:border-slate-800 flex items-start justify-between gap-2">
                              <p className="text-[10px] text-slate-600 dark:text-slate-300 leading-relaxed flex-1 min-w-0">
                                {faq.answer}
                              </p>
                              <a
                                href={faqWhatsAppUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => {
                                  if (currentExpertTemplate) {
                                    handleAskVendorFaqInChat(currentExpertTemplate, faq.question);
                                    return;
                                  }
                                  setWhatsAppDraft((prev) => {
                                    const cleanedPrev = prev.replace(
                                      /^FAQ Question:\s*"[^"]*"\s*\n*/i,
                                      ''
                                    );
                                    return `FAQ Question: "${faq.question}"\n\n${cleanedPrev}`;
                                  });
                                }}
                                aria-label={`Ask in Chat about ${faq.question}`}
                                title={`Pre-fill WhatsApp chat with "${faq.question}"`}
                                className="px-2 py-1 rounded-md bg-[#16A34A] hover:bg-[#15803D] text-white text-[9px] font-extrabold inline-flex items-center gap-1 shrink-0 transition-colors whitespace-nowrap shadow-2xs"
                              >
                                <MessageCircle className="w-2.5 h-2.5 shrink-0" />
                                <span>Ask in Chat</span>
                              </a>
                            </div>
                          )}
                        </div>
                      );
                    })}
                    </div>
                  )}
                </div>

                {/* Quick Presets */}
                <div>
                  <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
                    Quick Message Templates
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {WHATSAPP_PRESETS.map((preset) => (
                      <button
                        key={preset.label}
                        type="button"
                        onClick={() => setWhatsAppDraft(preset.text)}
                        className="px-2.5 py-1 rounded-lg bg-slate-100 dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/50 text-[10px] font-semibold text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 transition-colors cursor-pointer"
                      >
                        {preset.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Editable Message Textarea */}
                <div>
                  <label
                    htmlFor="wa-message-draft"
                    className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1"
                  >
                    Your Direct WhatsApp Message
                  </label>
                  <textarea
                    id="wa-message-draft"
                    rows={3}
                    value={whatsAppDraft}
                    onChange={(e) => setWhatsAppDraft(e.target.value)}
                    placeholder="Type your message for our WhatsApp support desk..."
                    className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-emerald-600 resize-none"
                  />
                </div>

                {/* Primary WhatsApp Chat & QR Handoff Section */}
                <div
                  ref={whatsappSectionRef}
                  id="widget-whatsapp-section"
                  className="space-y-3.5"
                >
                {/* Send Direct WhatsApp Action */}
                <a
                  href={whatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-4 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-extrabold shadow-sm flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Send Direct WhatsApp Message</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>

                {/* Mobile QR Code Handoff Card */}
                <div
                  ref={qrCardRef}
                  className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2.5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                      <Smartphone className="w-3.5 h-3.5 text-[#16A34A] dark:text-[#84CC16]" />
                      <span>Scan to Chat on Mobile</span>
                    </span>

                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={handleToggleSoundMuted}
                        aria-pressed={isSoundMuted}
                        aria-label={
                          isSoundMuted
                            ? 'Unmute QR refresh notification sound'
                            : 'Mute QR refresh notification sound'
                        }
                        title={
                          isSoundMuted
                            ? 'Sound muted — click to unmute QR refresh chime'
                            : 'Plays subtle chime on QR refresh — click to mute'
                        }
                        className={`px-2 py-0.5 rounded-lg border text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                          isSoundMuted
                            ? 'bg-slate-200/80 dark:bg-slate-900 text-slate-500 dark:text-slate-400 border-slate-300 dark:border-slate-700'
                            : 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-700'
                        }`}
                      >
                        {isSoundMuted ? (
                          <>
                            <VolumeX className="w-3 h-3 shrink-0" />
                            <span>Muted</span>
                          </>
                        ) : (
                          <>
                            <Volume2 className="w-3 h-3 shrink-0" />
                            <span>Sound</span>
                          </>
                        )}
                      </button>

                      {currentExpertTemplate && (
                        <div className="inline-flex items-center p-0.5 rounded-lg bg-slate-200/80 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[10px] font-bold">
                          <button
                            type="button"
                            onClick={() => setQrTargetMode('expert')}
                            className={`px-2 py-0.5 rounded-md cursor-pointer transition-colors ${
                              qrTargetMode === 'expert'
                                ? 'bg-white dark:bg-[#0F52BA] text-[#0F52BA] dark:text-white shadow-2xs'
                                : 'text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            Vendor Expert
                          </button>
                          <button
                            type="button"
                            onClick={() => setQrTargetMode('desk')}
                            className={`px-2 py-0.5 rounded-md cursor-pointer transition-colors ${
                              qrTargetMode === 'desk'
                                ? 'bg-white dark:bg-[#0F52BA] text-[#0F52BA] dark:text-white shadow-2xs'
                                : 'text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            Support Desk
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  {currentExpertTemplate && (
                    <div className="p-2 rounded-xl bg-white dark:bg-slate-900 border border-slate-200/90 dark:border-slate-700 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="min-w-0 flex items-center gap-1.5">
                          <Layers className="w-3.5 h-3.5 text-[#0F52BA] dark:text-[#84CC16] shrink-0" />
                          <div className="min-w-0">
                            <span className="text-[11px] font-bold text-slate-800 dark:text-slate-100 block leading-tight">
                              Contextual Inquiry
                            </span>
                            <span className="text-[9px] text-slate-500 dark:text-slate-400 block truncate">
                              {contextualInquiry
                                ? 'Attaches modules & pricing to WhatsApp'
                                : 'Standard WhatsApp message only'}
                            </span>
                          </div>
                        </div>

                        <button
                          type="button"
                          role="switch"
                          aria-checked={contextualInquiry}
                          aria-label="Toggle Contextual Inquiry"
                          onClick={handleToggleContextualInquiry}
                          className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full border transition-colors duration-200 cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-[#0F52BA] ${
                            contextualInquiry
                              ? 'bg-[#16A34A] border-[#16A34A]'
                              : 'bg-slate-300 dark:bg-slate-700 border-slate-300 dark:border-slate-600'
                          }`}
                        >
                          <span
                            className={`inline-block h-3.5 w-3.5 transform rounded-full bg-white shadow-xs transition-transform duration-200 ${
                              contextualInquiry ? 'translate-x-4.5' : 'translate-x-0.5'
                            }`}
                          />
                        </button>
                      </div>

                      {contextualInquiry && (
                        <div className="pt-1.5 border-t border-slate-100 dark:border-slate-800 text-[10px] text-slate-600 dark:text-slate-300 space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="font-semibold truncate text-slate-700 dark:text-slate-200">
                              {currentExpertTemplate.title}
                            </span>
                            <span className="font-extrabold text-[#0F52BA] dark:text-[#84CC16] shrink-0 tabular-nums">
                              {currentExpertTemplate.isFree
                                ? 'Free'
                                : formatCurrency(currentExpertTemplate.priceUSD, selectedCurrency)}
                            </span>
                          </div>
                          <div className="flex flex-wrap gap-1">
                            {(currentExpertTemplate.compatibleModules?.length
                              ? currentExpertTemplate.compatibleModules.slice(0, 3)
                              : ['MsmeBooks Core']
                            ).map((mod) => (
                              <span
                                key={mod}
                                className="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[9px] font-semibold text-slate-700 dark:text-slate-200"
                              >
                                {mod}
                              </span>
                            ))}
                            {currentExpertTemplate.compatibleModules &&
                              currentExpertTemplate.compatibleModules.length > 3 && (
                                <span className="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[9px] font-bold text-slate-500 dark:text-slate-400">
                                  +{currentExpertTemplate.compatibleModules.length - 3} more
                                </span>
                              )}
                          </div>
                        </div>
                      )}
                    </div>
                  )}

                  {isQrLoading ? (
                    <div
                      role="status"
                      aria-busy="true"
                      aria-label="Fetching vendor WhatsApp QR code and link"
                      className="space-y-2.5"
                    >
                      <div className="flex items-start gap-3">
                        <div className="flex flex-col items-center gap-1.5 shrink-0 w-24">
                          <div
                            className={`w-24 h-24 rounded-xl p-2 border border-slate-200 dark:border-slate-700 bg-slate-200/80 dark:bg-slate-700/70 grid grid-cols-3 grid-rows-3 gap-1 ${
                              shouldReduceMotion ? '' : 'animate-pulse'
                            }`}
                          >
                            <span className="rounded-xs border-2 border-slate-300 dark:border-slate-500 bg-slate-300/60 dark:bg-slate-600/60" />
                            <span />
                            <span className="rounded-xs border-2 border-slate-300 dark:border-slate-500 bg-slate-300/60 dark:bg-slate-600/60" />
                            <span />
                            <span className="rounded-xs bg-slate-300/70 dark:bg-slate-500/70" />
                            <span />
                            <span className="rounded-xs border-2 border-slate-300 dark:border-slate-500 bg-slate-300/60 dark:bg-slate-600/60" />
                            <span />
                            <span className="rounded-xs bg-slate-300/60 dark:bg-slate-500/60" />
                          </div>
                          <span
                            className={`h-2.5 w-20 rounded bg-slate-200 dark:bg-slate-700 ${
                              shouldReduceMotion ? '' : 'animate-pulse'
                            }`}
                          />
                        </div>

                        <div className="min-w-0 flex-1 space-y-2">
                          <div className="flex items-center justify-between gap-2">
                            <span
                              className={`h-3.5 w-28 rounded bg-slate-200 dark:bg-slate-700 ${
                                shouldReduceMotion ? '' : 'animate-pulse'
                              }`}
                            />
                            <span
                              className={`h-4 w-12 rounded-full bg-slate-200 dark:bg-slate-700 ${
                                shouldReduceMotion ? '' : 'animate-pulse'
                              }`}
                            />
                          </div>
                          <span
                            className={`block h-4 w-32 rounded-md bg-slate-200 dark:bg-slate-700 ${
                              shouldReduceMotion ? '' : 'animate-pulse'
                            }`}
                          />
                          <div className="space-y-1.5">
                            <span
                              className={`block h-2.5 w-full rounded bg-slate-200 dark:bg-slate-700 ${
                                shouldReduceMotion ? '' : 'animate-pulse'
                              }`}
                            />
                            <span
                              className={`block h-2.5 w-4/5 rounded bg-slate-200 dark:bg-slate-700 ${
                                shouldReduceMotion ? '' : 'animate-pulse'
                              }`}
                            />
                          </div>
                          <div className="flex items-center gap-1.5 pt-0.5">
                            <span
                              className={`h-6 w-20 rounded-lg bg-slate-200 dark:bg-slate-700 ${
                                shouldReduceMotion ? '' : 'animate-pulse'
                              }`}
                            />
                            <span
                              className={`h-6 w-20 rounded-lg bg-slate-200 dark:bg-slate-700 ${
                                shouldReduceMotion ? '' : 'animate-pulse'
                              }`}
                            />
                          </div>
                        </div>
                      </div>

                      <div
                        className={`w-full h-8 rounded-xl bg-slate-200/80 dark:bg-slate-700/70 ${
                          shouldReduceMotion ? '' : 'animate-pulse'
                        }`}
                      />
                      <span className="sr-only">
                        Fetching live WhatsApp QR code and vendor link...
                      </span>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-start gap-3">
                        <div className="flex flex-col items-center gap-1.5 shrink-0 w-24">
                          <motion.div
                            key="tab-qr-frame"
                            initial={shouldReduceMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.88 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{
                              duration: shouldReduceMotion ? 0 : 0.24,
                              delay: shouldReduceMotion ? 0 : 0.04,
                              ease: transitionEase,
                            }}
                            tabIndex={0}
                            title="Scan to connect"
                            aria-label="WhatsApp QR code — Scan to connect"
                            className={`group relative w-24 h-24 rounded-xl p-1.5 border shadow-2xs flex items-center justify-center transition-colors transition-shadow duration-200 hover:scale-[1.03] hover:shadow-md focus:outline-hidden focus:ring-2 focus:ring-[#16A34A] ${qrPalette.wrapperClass}`}
                          >
                            <span
                              role="tooltip"
                              className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-md bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-[10px] font-bold shadow-md whitespace-nowrap opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:translate-y-0 transition-all duration-150 inline-flex items-center gap-1 z-10"
                            >
                              <span className="w-1.5 h-1.5 rounded-full bg-[#84CC16]" />
                              <span>Scan to connect</span>
                            </span>

                            <div className="relative w-full h-full overflow-hidden rounded-lg flex items-center justify-center">
                              <AnimatePresence mode="popLayout" initial={false}>
                                <motion.div
                                  key={qrTransitionKey}
                                  initial={
                                    shouldReduceMotion
                                      ? { opacity: 1 }
                                      : { opacity: 0, x: 14, scale: 0.9 }
                                  }
                                  animate={{ opacity: 1, x: 0, scale: 1 }}
                                  exit={
                                    shouldReduceMotion
                                      ? { opacity: 0 }
                                      : { opacity: 0, x: -14, scale: 0.9 }
                                  }
                                  transition={{
                                    duration: shouldReduceMotion ? 0 : 0.22,
                                    ease: transitionEase,
                                  }}
                                  className="w-full h-full flex items-center justify-center"
                                >
                                  {qrVector.qrPathData ? (
                                    <svg
                                      viewBox={`0 0 ${qrVector.viewBoxSize} ${qrVector.viewBoxSize}`}
                                      className="w-full h-full"
                                      role="img"
                                      aria-label={
                                        qrTargetMode === 'expert' && currentExpertTemplate
                                          ? `WhatsApp QR Code for ${currentExpertTemplate.vendor.name}`
                                          : `WhatsApp QR Code for ${selectedDesk.label}`
                                      }
                                    >
                                      <rect
                                        width={qrVector.viewBoxSize}
                                        height={qrVector.viewBoxSize}
                                        fill={qrPalette.bgFill}
                                      />
                                      <path d={qrVector.qrPathData} fill={qrPalette.fgFill} />
                                    </svg>
                                  ) : (
                                    <QrCode className="w-10 h-10 text-slate-700" />
                                  )}
                                </motion.div>
                              </AnimatePresence>
                            </div>
                          </motion.div>
                          <span className="text-[10px] font-semibold text-slate-600 dark:text-slate-300 text-center leading-tight">
                            Scan to chat on mobile
                          </span>
                        </div>

                        <div className="min-w-0 flex-1 space-y-1.5">
                          <div className="flex items-center justify-between gap-1.5">
                            <AnimatePresence mode="wait" initial={false}>
                              <motion.p
                                key={`tab-label-${qrTargetMode}-${currentExpertTemplate?.id || selectedDesk.id}`}
                                initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 4 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                                transition={{
                                  duration: shouldReduceMotion ? 0 : 0.16,
                                  ease: transitionEase,
                                }}
                                className="text-[11px] font-bold text-slate-800 dark:text-slate-100 truncate"
                              >
                                {qrTargetMode === 'expert' && currentExpertTemplate
                                  ? currentExpertTemplate.vendor.name
                                  : selectedDesk.label}
                              </motion.p>
                            </AnimatePresence>
                            <span
                              role="status"
                              tabIndex={0}
                              aria-label={`${activeVendorSupportLabel} is ${vendorStatusSnapshot.statusLabel}. Support hours: ${activeVendorSupportHours}`}
                              title={`${activeVendorSupportLabel} · ${vendorStatusSnapshot.statusLabel} (${vendorStatusSnapshot.responseEstimate}) · Hours: ${activeVendorSupportHours}`}
                              className={`group relative inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-extrabold border shrink-0 transition-colors duration-300 cursor-help focus:outline-hidden focus:ring-2 focus:ring-[#0F52BA] ${
                                effectiveLiveStatus === 'online'
                                  ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-700'
                                  : 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-700'
                              }`}
                            >
                              <span
                                className={`w-1.5 h-1.5 rounded-full transition-colors duration-300 ${
                                  effectiveLiveStatus === 'online' ? 'bg-emerald-500' : 'bg-amber-500'
                                }`}
                              />
                              <span>{vendorStatusSnapshot.statusLabel}</span>
                              <span
                                role="tooltip"
                                className="pointer-events-none absolute bottom-full right-0 mb-1.5 w-52 px-2.5 py-2 rounded-xl bg-slate-900 dark:bg-slate-800 text-white border border-slate-700/80 shadow-xl text-left opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:translate-y-0 transition-all duration-150 z-30"
                              >
                                <span className="block text-[10px] font-extrabold text-white truncate">
                                  {activeVendorSupportLabel}
                                </span>
                                <span className="mt-1 flex items-center gap-1 text-[10px] font-semibold text-blue-100 leading-snug">
                                  <Clock className="w-3 h-3 text-[#84CC16] shrink-0" />
                                  <span>{activeVendorSupportHours}</span>
                                </span>
                                <span className="mt-0.5 block text-[9px] font-medium text-slate-300">
                                  {vendorStatusSnapshot.statusLabel} · Est. reply {activeResponseEstimate.estimatedReply}
                                </span>
                              </span>
                            </span>
                          </div>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <div
                              title={`Support hours: ${activeVendorSupportHours}`}
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-extrabold transition-colors duration-300 ${
                                activeResponseEstimate.tier === 'instant' ||
                                activeResponseEstimate.tier === 'fast'
                                  ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-700'
                                  : 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-700'
                              }`}
                            >
                              {activeResponseEstimate.tier === 'instant' ||
                              activeResponseEstimate.tier === 'fast' ? (
                                <Zap className="w-3 h-3 shrink-0" />
                              ) : (
                                <Clock className="w-3 h-3 shrink-0" />
                              )}
                              <span>
                                Est. reply: {activeResponseEstimate.estimatedReply}
                              </span>
                            </div>
                            <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-200/70 dark:bg-slate-900 border border-slate-300/70 dark:border-slate-700 text-[10px] font-bold text-slate-700 dark:text-slate-200 tabular-nums">
                              <BarChart2 className="w-3 h-3 text-[#0F52BA] dark:text-[#84CC16]" />
                              <span>Times Scanned: {formatScanCount(timesScanned)}</span>
                            </div>
                          </div>
                          <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-snug">
                            {qrTargetMode === 'expert' && currentExpertTemplate
                              ? `Scan with your phone camera to open WhatsApp pre-filled for "${currentExpertTemplate.title}".`
                              : `Scan to continue your drafted support conversation on ${selectedDesk.phoneDisplay}.`}
                          </p>
                          <div className="flex flex-wrap items-center gap-1.5">
                            <button
                              type="button"
                              onClick={handleCopyQrUrl}
                              className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px] font-bold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1 cursor-pointer transition-colors"
                            >
                              {copiedQrUrl ? (
                                <>
                                  <Check className="w-3 h-3 text-emerald-600" />
                                  <span>Copied</span>
                                </>
                              ) : (
                                <>
                                  <Copy className="w-3 h-3" />
                                  <span>Copy Link</span>
                                </>
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                setQrColorScheme((prev) =>
                                  prev === 'theme' ? 'classic' : 'theme'
                                )
                              }
                              aria-pressed={qrColorScheme === 'theme'}
                              title={`Switch QR color scheme (${
                                effectiveTheme === 'light'
                                  ? 'Lime-green for light mode'
                                  : 'White for dark mode'
                              })`}
                              className={`px-2 py-1 rounded-lg border text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                                qrColorScheme === 'theme'
                                  ? effectiveTheme === 'light'
                                    ? 'bg-[#ECFCCB] text-[#3F6212] border-[#84CC16]'
                                    : 'bg-white text-slate-900 border-white'
                                  : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800'
                              }`}
                            >
                              <Palette className="w-3 h-3 shrink-0" />
                              <span>
                                {qrColorScheme === 'theme'
                                  ? effectiveTheme === 'light'
                                    ? 'Lime QR'
                                    : 'White QR'
                                  : 'Theme Color'}
                              </span>
                            </button>
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={handleDownloadQrPng}
                        aria-label="Download QR Code as PNG image"
                        className="w-full py-1.5 px-3 rounded-xl bg-white dark:bg-slate-900 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-slate-800 dark:text-slate-100 inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors shadow-2xs"
                      >
                        {downloadedQrPng ? (
                          <>
                            <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-[#84CC16]" />
                            <span>QR PNG Downloaded</span>
                          </>
                        ) : (
                          <>
                            <Download className="w-3.5 h-3.5 text-[#0F52BA] dark:text-[#84CC16]" />
                            <span>Download QR Code</span>
                          </>
                        )}
                      </button>
                    </>
                  )}
                </div>
                </div>

                {/* Dedicated Scan History List Section */}
                <section
                  aria-label="Scan History"
                  className="p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200 dark:border-slate-700 space-y-2"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <History className="w-3.5 h-3.5 text-[#0F52BA] dark:text-[#84CC16] shrink-0" />
                      <h5 className="text-[11px] font-extrabold text-slate-900 dark:text-white truncate">
                        Scan History
                      </h5>
                      <span className="px-1.5 py-0.5 rounded-md bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[9px] font-bold text-slate-600 dark:text-slate-300 tabular-nums shrink-0">
                        {recentlyScanned.length}
                      </span>
                    </div>
                    {recentlyScanned.length > 0 && (
                      <button
                        type="button"
                        onClick={handleClearScanHistory}
                        className="text-[10px] text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 font-semibold cursor-pointer transition-colors shrink-0"
                      >
                        Clear all
                      </button>
                    )}
                  </div>

                  {recentlyScanned.length === 0 ? (
                    <p className="text-[10px] text-slate-500 dark:text-slate-400 leading-relaxed">
                      No templates scanned via WhatsApp QR yet. View or scan any template QR code above to track it here for quick re-opening.
                    </p>
                  ) : (
                    <div className="space-y-1.5 max-h-44 overflow-y-auto pr-0.5">
                      {recentlyScanned.map((item) => {
                        const matchedTpl =
                          templates.find((tpl) => tpl.id === item.templateId) ||
                          TEMPLATES_DATA.find((tpl) => tpl.id === item.templateId);
                        const revisitUrl = matchedTpl
                          ? buildWhatsApptemplateUrl(matchedTpl, selectedCurrency, {
                              includeContextualInquiry: contextualInquiry,
                            })
                          : item.whatsappUrl;
                        const isSelected =
                          qrTargetMode === 'expert' &&
                          currentExpertTemplate?.id === item.templateId;

                        return (
                          <div
                            key={item.templateId}
                            className={`flex items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-xl border text-[10px] transition-colors ${
                              isSelected
                                ? 'bg-blue-50/90 dark:bg-blue-950/40 border-[#0F52BA]/40 dark:border-[#84CC16]/40'
                                : 'bg-white dark:bg-slate-900 border-slate-200/80 dark:border-slate-700'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => handleRestoreHistoryQr(item.templateId)}
                              title={`Re-open QR code for ${item.templateTitle}`}
                              className="min-w-0 flex-1 text-left cursor-pointer group"
                            >
                              <span className="font-bold text-slate-800 dark:text-slate-100 group-hover:text-[#0F52BA] dark:group-hover:text-[#84CC16] block truncate">
                                {item.templateTitle}
                              </span>
                              <span className="text-[9px] text-slate-500 dark:text-slate-400 block truncate">
                                {item.vendorName} · {formatRelativeScanTime(item.scannedAt)}
                                {item.scanCount && item.scanCount > 1
                                  ? ` · ${item.scanCount} scans`
                                  : ''}
                              </span>
                            </button>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleRestoreHistoryQr(item.templateId)}
                                aria-label={`Re-open QR code for ${item.templateTitle}`}
                                className={`px-2 py-1 rounded-md font-bold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                                  isSelected
                                    ? 'bg-[#0F52BA] text-white dark:bg-[#84CC16] dark:text-slate-950'
                                    : 'bg-slate-100 dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 text-[#0F52BA] dark:text-[#84CC16]'
                                }`}
                              >
                                <QrCode className="w-2.5 h-2.5 shrink-0" />
                                <span>{isSelected ? 'Active QR' : 'Re-open QR'}</span>
                              </button>

                              <a
                                href={revisitUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => {
                                  if (matchedTpl) {
                                    recordScannedTemplateEntry(matchedTpl, revisitUrl, true);
                                  }
                                }}
                                aria-label={`Open WhatsApp support link for ${item.templateTitle}`}
                                title={`Open WhatsApp for ${item.templateTitle}`}
                                className="p-1 rounded-md bg-emerald-50 dark:bg-emerald-950/50 hover:bg-emerald-100 dark:hover:bg-emerald-900/60 text-emerald-700 dark:text-emerald-300 transition-colors"
                              >
                                <ExternalLink className="w-3 h-3" />
                              </a>

                              <button
                                type="button"
                                onClick={() => handleRemoveHistoryItem(item.templateId)}
                                aria-label={`Remove ${item.templateTitle} from Scan History`}
                                title="Remove from Scan History"
                                className="p-1 rounded-md text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/40 transition-colors cursor-pointer"
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>

                {/* Direct-to-Vendor WhatsApp Consultation Links */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-extrabold text-slate-800 dark:text-slate-100 flex items-center gap-1.5">
                      <Store className="w-3.5 h-3.5 text-[#0F52BA] dark:text-[#84CC16]" />
                      <span>Direct Vendor WhatsApp Links</span>
                    </span>
                    <span className="text-[10px] font-bold text-slate-400">
                      {vendorDirectory.length} verified teams
                    </span>
                  </div>

                  <div className="space-y-2">
                    {vendorDirectory.map(({ vendor, templates: vendorTpls }) => {
                      const chosenTplId = vendorTemplateChoice[vendor.id];
                      const activeTemplate =
                        vendorTpls.find((item) => item.id === chosenTplId) || vendorTpls[0];
                      const vendorWhatsAppUrl = buildWhatsApptemplateUrl(
                        activeTemplate,
                        selectedCurrency,
                        { includeContextualInquiry: contextualInquiry }
                      );
                      const rowStatusSnapshot = getVendorLiveStatusSnapshot(
                        vendor.id,
                        vendorLiveStatus
                      );
                      const vendorSupportHours =
                        vendor.supportOperatingHours || selectedDesk.hours;
                      const rowResponseEstimate = evaluateSupportResponseTime({
                        supportOperatingHours: vendorSupportHours,
                        averageResponseTime: vendor.averageResponseTime,
                        fallbackEstimate: rowStatusSnapshot.responseEstimate,
                        liveStatus: rowStatusSnapshot.status,
                        now: new Date(rowStatusSnapshot.updatedAt),
                      });

                      return (
                        <div
                          key={vendor.id}
                          className="p-2.5 rounded-xl bg-slate-50 dark:bg-slate-800/70 border border-slate-200/80 dark:border-slate-700 space-y-1.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <div className="flex items-center gap-2 min-w-0">
                              <div className="relative shrink-0">
                                <img
                                  src={vendor.avatar}
                                  alt={vendor.name}
                                  className="w-7 h-7 rounded-lg object-cover border border-slate-200 dark:border-slate-600"
                                />
                                <span
                                  aria-label={`${vendor.name} is ${rowStatusSnapshot.statusLabel}. Support hours: ${vendorSupportHours}`}
                                  title={`${rowStatusSnapshot.statusLabel} · Est. reply ${rowResponseEstimate.estimatedReply} · Hours: ${vendorSupportHours}`}
                                  className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white dark:border-slate-800 transition-colors duration-300 ${
                                    rowStatusSnapshot.status === 'online'
                                      ? 'bg-emerald-500'
                                      : 'bg-amber-500'
                                  }`}
                                />
                              </div>
                              <div className="min-w-0">
                                <div className="flex items-center gap-1">
                                  <span className="text-[11px] font-extrabold text-slate-900 dark:text-white truncate">
                                    {vendor.name}
                                  </span>
                                  {vendor.verified && (
                                    <ShieldCheck className="w-3 h-3 text-[#0F52BA] dark:text-[#84CC16] shrink-0" />
                                  )}
                                  <span
                                    role="status"
                                    tabIndex={0}
                                    aria-label={`${vendor.name} is ${rowStatusSnapshot.statusLabel}. Support hours: ${vendorSupportHours}`}
                                    title={`${vendor.name} · ${rowStatusSnapshot.statusLabel} · Hours: ${vendorSupportHours}`}
                                    className={`group relative inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[9px] font-bold border transition-colors duration-300 shrink-0 cursor-help focus:outline-hidden focus:ring-2 focus:ring-[#0F52BA] ${
                                      rowStatusSnapshot.status === 'online'
                                        ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-700'
                                        : 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-700'
                                    }`}
                                  >
                                    <span>{rowStatusSnapshot.statusLabel}</span>
                                    <span
                                      role="tooltip"
                                      className="pointer-events-none absolute bottom-full right-0 mb-1.5 w-52 px-2.5 py-2 rounded-xl bg-slate-900 dark:bg-slate-800 text-white border border-slate-700/80 shadow-xl text-left opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:translate-y-0 transition-all duration-150 z-30"
                                    >
                                      <span className="block text-[10px] font-extrabold text-white truncate">
                                        {vendor.name} Support Hours
                                      </span>
                                      <span className="mt-1 flex items-center gap-1 text-[10px] font-semibold text-blue-100 leading-snug">
                                        <Clock className="w-3 h-3 text-[#84CC16] shrink-0" />
                                        <span>{vendorSupportHours}</span>
                                      </span>
                                      <span className="mt-0.5 block text-[9px] font-medium text-slate-300">
                                        {rowResponseEstimate.windowLabel} · Est. {rowResponseEstimate.estimatedReply}
                                      </span>
                                    </span>
                                  </span>
                                </div>
                                <div className="mt-0.5 flex flex-wrap items-center gap-1">
                                  <span
                                    className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[9px] font-bold border ${
                                      rowResponseEstimate.tier === 'instant' ||
                                      rowResponseEstimate.tier === 'fast'
                                        ? 'bg-emerald-50/90 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200/80 dark:border-emerald-800'
                                        : 'bg-amber-50/90 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border-amber-200/80 dark:border-amber-800'
                                    }`}
                                  >
                                    {rowResponseEstimate.tier === 'instant' ||
                                    rowResponseEstimate.tier === 'fast' ? (
                                      <Zap className="w-2.5 h-2.5 shrink-0" />
                                    ) : (
                                      <Clock className="w-2.5 h-2.5 shrink-0" />
                                    )}
                                    <span>Est. reply: {rowResponseEstimate.estimatedReply}</span>
                                  </span>
                                  <span className="text-[9px] text-slate-500 dark:text-slate-400 truncate">
                                    {rowResponseEstimate.windowLabel}
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleRestoreHistoryQr(activeTemplate.id)}
                                aria-label={`Show QR code for ${vendor.name} (${activeTemplate.title})`}
                                title={`Load WhatsApp QR code for ${activeTemplate.title}`}
                                className="px-2 py-1.5 rounded-lg bg-white dark:bg-slate-900 hover:bg-slate-100 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-600 text-[10px] font-bold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1 cursor-pointer transition-colors shadow-2xs"
                              >
                                <QrCode className="w-3 h-3 text-[#0F52BA] dark:text-[#84CC16]" />
                                <span>QR</span>
                              </button>

                              <a
                                href={vendorWhatsAppUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                aria-label={`Direct WhatsApp link for ${vendor.name}`}
                                title={`WhatsApp ${vendor.name} regarding ${activeTemplate.title}`}
                                className="px-2.5 py-1.5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white text-[10px] font-extrabold inline-flex items-center gap-1 transition-colors shadow-2xs"
                              >
                                <MessageCircle className="w-3 h-3" />
                                <span>WhatsApp</span>
                                <ExternalLink className="w-2.5 h-2.5" />
                              </a>
                            </div>
                          </div>

                          {vendorTpls.length > 1 ? (
                            <select
                              aria-label={`Select template for ${vendor.name} WhatsApp consultation`}
                              value={activeTemplate.id}
                              onChange={(e) =>
                                setVendorTemplateChoice((prev) => ({
                                  ...prev,
                                  [vendor.id]: e.target.value,
                                }))
                              }
                              className="w-full px-2 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[10px] font-semibold text-slate-700 dark:text-slate-200 truncate cursor-pointer"
                            >
                              {vendorTpls.map((tpl) => (
                                <option key={tpl.id} value={tpl.id}>
                                  {tpl.title}
                                </option>
                              ))}
                            </select>
                          ) : (
                            <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                              Template: <strong className="text-slate-700 dark:text-slate-200">{activeTemplate.title}</strong>
                            </p>
                          )}

                          {(() => {
                            const profileFaqs =
                              vendor.faqs && vendor.faqs.length > 0
                                ? vendor.faqs
                                : VENDOR_PROFILES[vendor.id]?.faqs;
                            const vendorSpecificFaqs =
                              profileFaqs && profileFaqs.length > 0
                                ? profileFaqs
                                : activeTemplate.faqs.map((tplFaq, faqIdx) => ({
                                    id: `${vendor.id}-tpl-faq-${faqIdx}`,
                                    category: 'support' as const,
                                    question: tplFaq.question,
                                    answer: tplFaq.answer,
                                  }));

                            if (vendorSpecificFaqs.length === 0) return null;

                            const activeHighlightVendorId =
                              currentExpertTemplate?.vendor.id || vendorDirectory[0]?.vendor.id;
                            const isVendorFaqListOpen =
                              openVendorFaqMap[vendor.id] ??
                              vendor.id === activeHighlightVendorId;

                            return (
                              <div className="pt-1.5 border-t border-slate-200/70 dark:border-slate-700/70 space-y-1.5">
                                <button
                                  type="button"
                                  onClick={() =>
                                    setOpenVendorFaqMap((prev) => ({
                                      ...prev,
                                      [vendor.id]: !isVendorFaqListOpen,
                                    }))
                                  }
                                  aria-expanded={isVendorFaqListOpen}
                                  aria-label={`Toggle vendor FAQs for ${vendor.name}`}
                                  className="w-full flex items-center justify-between gap-2 text-[10px] font-bold text-slate-700 dark:text-slate-200 hover:text-[#0F52BA] dark:hover:text-[#84CC16] transition-colors cursor-pointer"
                                >
                                  <span className="inline-flex items-center gap-1 min-w-0">
                                    <HelpCircle className="w-3 h-3 text-[#0F52BA] dark:text-[#84CC16] shrink-0" />
                                    <span className="truncate">
                                      Vendor FAQs ({vendorSpecificFaqs.length})
                                    </span>
                                  </span>
                                  <ChevronDown
                                    className={`w-3.5 h-3.5 text-slate-400 shrink-0 transition-transform duration-150 ${
                                      isVendorFaqListOpen ? 'rotate-180 text-[#0F52BA] dark:text-[#84CC16]' : ''
                                    }`}
                                  />
                                </button>

                                {isVendorFaqListOpen && (
                                  <div
                                    aria-label={`${vendor.name} vendor FAQs`}
                                    className="space-y-1.5"
                                  >
                                    {(() => {
                                      const vendorQuery = vendorFaqSearchMap[vendor.id] || '';
                                      const filteredVendorFaqs = vendorSpecificFaqs.filter((faq) =>
                                        matchesFaqKeyword(faq, vendorQuery)
                                      );

                                      return (
                                        <>
                                          <div className="relative">
                                            <Search className="w-3 h-3 text-slate-400 absolute left-2 top-1/2 -translate-y-1/2 pointer-events-none" />
                                            <input
                                              type="search"
                                              value={vendorQuery}
                                              onChange={(e) =>
                                                setVendorFaqSearchMap((prev) => ({
                                                  ...prev,
                                                  [vendor.id]: e.target.value,
                                                }))
                                              }
                                              placeholder={`Search ${vendor.name} FAQs...`}
                                              aria-label={`Search FAQs for ${vendor.name}`}
                                              className="w-full pl-7 pr-6 py-1 text-[10px] rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#0F52BA] dark:focus:ring-[#84CC16]"
                                            />
                                            {vendorQuery && (
                                              <button
                                                type="button"
                                                onClick={() =>
                                                  setVendorFaqSearchMap((prev) => ({
                                                    ...prev,
                                                    [vendor.id]: '',
                                                  }))
                                                }
                                                aria-label={`Clear FAQ search for ${vendor.name}`}
                                                className="absolute right-1.5 top-1/2 -translate-y-1/2 p-0.5 rounded text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 cursor-pointer"
                                              >
                                                <X className="w-2.5 h-2.5" />
                                              </button>
                                            )}
                                          </div>

                                          {filteredVendorFaqs.length === 0 ? (
                                            <div className="p-2 rounded-lg bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700/90 text-center space-y-1">
                                              <p className="text-[10px] text-slate-500 dark:text-slate-400">
                                                No FAQs match &ldquo;{vendorQuery.trim()}&rdquo;.
                                              </p>
                                              <button
                                                type="button"
                                                onClick={() =>
                                                  setVendorFaqSearchMap((prev) => ({
                                                    ...prev,
                                                    [vendor.id]: '',
                                                  }))
                                                }
                                                className="text-[10px] font-bold text-[#0F52BA] dark:text-[#84CC16] hover:underline cursor-pointer"
                                              >
                                                Clear filter
                                              </button>
                                            </div>
                                          ) : (
                                            filteredVendorFaqs.map((faq) => {
                                      const faqKey = `${vendor.id}:${faq.id}`;
                                      const isAnswerExpanded = openVendorFaqAnswerKey === faqKey;
                                      const readingTime = estimateFaqReadingTime(faq.answer);
                                      const vendorFaqWhatsAppUrl = buildWhatsApptemplateUrl(
                                        activeTemplate,
                                        selectedCurrency,
                                        {
                                          prependedQuestion: faq.question,
                                          includeContextualInquiry: contextualInquiry,
                                        }
                                      );

                                      return (
                                        <div
                                          key={faqKey}
                                          className="rounded-lg bg-white dark:bg-slate-900 border border-slate-200/80 dark:border-slate-700/90 overflow-hidden"
                                        >
                                          <div className="px-2 py-1.5 flex items-center justify-between gap-2">
                                            <button
                                              type="button"
                                              onClick={() =>
                                                setOpenVendorFaqAnswerKey((prev) =>
                                                  prev === faqKey ? null : faqKey
                                                )
                                              }
                                              aria-expanded={isAnswerExpanded}
                                              className="flex-1 min-w-0 text-left flex items-center gap-1.5 hover:text-[#0F52BA] dark:hover:text-[#84CC16] transition-colors cursor-pointer"
                                            >
                                              <ChevronDown
                                                className={`w-3 h-3 text-slate-400 shrink-0 transition-transform duration-150 ${
                                                  isAnswerExpanded
                                                    ? 'rotate-180 text-[#0F52BA] dark:text-[#84CC16]'
                                                    : ''
                                                }`}
                                              />
                                              <span className="text-[10px] font-bold text-slate-800 dark:text-slate-100 leading-snug">
                                                {faq.question}
                                              </span>
                                            </button>

                                            <div className="flex items-center gap-1 shrink-0">
                                              <span
                                                title={`Estimated answer reading time: ${readingTime.label} (${readingTime.wordCount} words · ${readingTime.complexityLabel})`}
                                                aria-label={`Estimated reading time ${readingTime.seconds} seconds`}
                                                className="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 border border-slate-200/80 dark:border-slate-700 text-[9px] font-semibold text-slate-500 dark:text-slate-400 inline-flex items-center gap-0.5 tabular-nums whitespace-nowrap"
                                              >
                                                <Clock className="w-2.5 h-2.5 shrink-0 text-slate-400 dark:text-slate-500" />
                                                <span>{readingTime.label}</span>
                                              </span>

                                              <a
                                                href={vendorFaqWhatsAppUrl}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                onClick={() =>
                                                  handleAskVendorFaqInChat(
                                                    activeTemplate,
                                                    faq.question
                                                  )
                                                }
                                                aria-label={`Ask in Chat with ${vendor.name} about ${faq.question}`}
                                                title={`Ask in Chat: "${faq.question}"`}
                                                className="p-1 rounded-md text-slate-400 dark:text-slate-500 hover:text-[#16A34A] dark:hover:text-[#84CC16] hover:bg-emerald-50 dark:hover:bg-emerald-950/50 inline-flex items-center justify-center shrink-0 transition-colors focus:outline-hidden focus:ring-2 focus:ring-[#16A34A]"
                                              >
                                                <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                                              </a>
                                            </div>
                                          </div>

                                          {isAnswerExpanded && (
                                            <div className="px-2 pb-2 pt-1.5 border-t border-slate-100 dark:border-slate-800 space-y-1.5">
                                              <div className="flex items-start justify-between gap-2">
                                                <p className="text-[10px] text-slate-600 dark:text-slate-300 leading-relaxed flex-1 min-w-0">
                                                  {faq.answer}
                                                </p>
                                                <a
                                                  href={vendorFaqWhatsAppUrl}
                                                  target="_blank"
                                                  rel="noopener noreferrer"
                                                  onClick={() =>
                                                    handleAskVendorFaqInChat(
                                                      activeTemplate,
                                                      faq.question
                                                    )
                                                  }
                                                  aria-label={`Ask in Chat with ${vendor.name} about ${faq.question}`}
                                                  title={`Pre-fill WhatsApp chat with "${faq.question}" for ${vendor.name}`}
                                                  className="px-2 py-1 rounded-md bg-[#16A34A] hover:bg-[#15803D] text-white text-[9px] font-extrabold inline-flex items-center gap-1 shrink-0 transition-colors whitespace-nowrap shadow-2xs"
                                                >
                                                  <MessageCircle className="w-2.5 h-2.5 shrink-0" />
                                                  <span>Ask in Chat</span>
                                                </a>
                                              </div>
                                              <p className="text-[9px] font-semibold text-slate-400 dark:text-slate-500">
                                                Topic: {faq.category} · Template: {activeTemplate.title}
                                              </p>
                                            </div>
                                          )}
                                        </div>
                                      );
                                    })
                                          )}
                                        </>
                                      );
                                    })()}
                                  </div>
                                )}
                              </div>
                            );
                          })()}
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Alternative Support Shortcuts */}
                <div className="pt-2 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between gap-2 text-[11px]">
                  <a
                    href="mailto:msmesbooks@gmail.com"
                    className="text-[#0F52BA] dark:text-[#84CC16] hover:underline font-semibold inline-flex items-center gap-1"
                  >
                    <Mail className="w-3.5 h-3.5" />
                    <span>Email Helpdesk</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setIsOpen(false);
                      onOpenSupportModal('support');
                    }}
                    className="text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white font-semibold inline-flex items-center gap-1 cursor-pointer"
                  >
                    <BookOpen className="w-3.5 h-3.5" />
                    <span>Support Center</span>
                  </button>
                </div>
              </div>
            )}
            {/* TAB 3: BOOK A 15-MIN CONSULT */}
            {activeTab === 'consult' && (
              <div className="p-4 space-y-3.5 max-h-[380px] overflow-y-auto bg-white dark:bg-slate-900">
                {consultBooked ? (
                  <div className="p-4 rounded-2xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-center space-y-2.5">
                    <CheckCircle2 className="w-8 h-8 text-emerald-600 dark:text-[#84CC16] mx-auto" />
                    <h5 className="text-xs font-black text-slate-900 dark:text-white">
                      15-Minute Consultation Confirmed
                    </h5>
                    <p className="text-[11px] text-slate-600 dark:text-slate-300 leading-relaxed">
                      Our specialist will call <strong>{consultPhone}</strong> on{' '}
                      <strong>{consultDate}</strong> at <strong>{consultSlot}</strong> regarding{' '}
                      <em>{consultTopic}</em>.
                    </p>
                    <button
                      type="button"
                      onClick={() => setConsultBooked(false)}
                      className="px-3 py-1.5 rounded-lg bg-white dark:bg-slate-800 border border-emerald-200 dark:border-emerald-700 text-[11px] font-bold text-emerald-800 dark:text-emerald-300 cursor-pointer"
                    >
                      Reschedule Callback Slot
                    </button>
                  </div>
                ) : (
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      setConsultBooked(true);
                    }}
                    className="space-y-3 text-xs"
                  >
                    <div>
                      <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">
                        Select Preferred Date
                      </label>
                      <input
                        type="date"
                        required
                        value={consultDate}
                        onChange={(e) => setConsultDate(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                      />
                    </div>

                    <div>
                      <span className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1.5">
                        15-Minute Callback Slot
                      </span>
                      <div className="grid grid-cols-2 gap-1.5">
                        {CONSULT_TIME_SLOTS.map((slot) => (
                          <button
                            key={slot}
                            type="button"
                            onClick={() => setConsultSlot(slot)}
                            className={`py-1.5 px-2 rounded-lg text-[11px] font-bold border transition-colors cursor-pointer ${
                              consultSlot === slot
                                ? 'bg-[#0F52BA] text-white border-[#0F52BA]'
                                : 'bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                            }`}
                          >
                            {slot}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">
                        Phone or WhatsApp Callback Number
                      </label>
                      <input
                        type="text"
                        required
                        value={consultPhone}
                        onChange={(e) => setConsultPhone(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white font-mono"
                      />
                    </div>

                    <div>
                      <label className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1">
                        Consultation Topic
                      </label>
                      <input
                        type="text"
                        required
                        value={consultTopic}
                        onChange={(e) => setConsultTopic(e.target.value)}
                        className="w-full px-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white"
                      />
                    </div>

                    <button
                      type="submit"
                      className="w-full py-2.5 px-4 rounded-xl bg-[#0F52BA] hover:bg-[#0A3D91] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Calendar className="w-3.5 h-3.5 text-[#84CC16]" />
                      <span>Confirm 15-Min Callback</span>
                    </button>
                  </form>
                )}
              </div>
            )}

            {/* Persistent Request a Callback Strip inside Dialog */}
            <div className="px-3.5 py-2.5 bg-slate-50 dark:bg-slate-950 border-t border-slate-200 dark:border-slate-800 shrink-0 space-y-2">
              <div className="flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={handleToggleDialogCallback}
                  aria-expanded={isDialogCallbackOpen}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold border transition-colors cursor-pointer ${
                    isDialogCallbackOpen
                      ? 'bg-[#0F52BA] text-white border-[#0F52BA]'
                      : 'bg-white dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-slate-800 text-[#0F52BA] dark:text-[#84CC16] border-slate-200 dark:border-slate-700'
                  }`}
                >
                  <PhoneCall className="w-3.5 h-3.5 shrink-0" />
                  <span>Request a Callback</span>
                </button>
                <span className="text-[10px] font-medium text-slate-500 dark:text-slate-400 truncate">
                  {callbackStatus === 'success' && callbackConfirmation
                    ? `Requested · ${callbackConfirmation.leadId}`
                    : 'Free specialist call back'}
                </span>
              </div>

              <AnimatePresence initial={false}>
                {isDialogCallbackOpen && (
                  <motion.div
                    key="dialog-callback-panel"
                    initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, height: 0 }}
                    transition={{ duration: shouldReduceMotion ? 0 : 0.16, ease: transitionEase }}
                    className="overflow-hidden"
                  >
                    {callbackStatus === 'success' && callbackConfirmation ? (
                      <div className="p-2.5 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 text-[11px] space-y-1.5">
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-start gap-1.5">
                            <CheckCircle2 className="w-4 h-4 text-emerald-600 dark:text-[#84CC16] shrink-0 mt-0.5" />
                            <div>
                              <p className="font-extrabold text-emerald-950 dark:text-emerald-200">
                                Callback scheduled ({callbackConfirmation.estimatedCallbackWindow})
                              </p>
                              <p className="text-[10px] text-emerald-800 dark:text-emerald-300 font-mono">
                                {callbackConfirmation.phoneNumber} · Ref: {callbackConfirmation.leadId}
                              </p>
                            </div>
                          </div>
                          <button
                            type="button"
                            onClick={handleResetCallbackForm}
                            className="text-[10px] font-bold text-[#0F52BA] dark:text-[#84CC16] hover:underline shrink-0 cursor-pointer"
                          >
                            Change
                          </button>
                        </div>
                      </div>
                    ) : (
                      <form
                        onSubmit={(e) => void handleSubmitCallback(e, 'widget_dialog')}
                        className="space-y-1.5 pt-0.5"
                      >
                        <div className="flex items-center gap-1.5">
                          <div className="relative flex-1 min-w-0">
                            <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                            <input
                              type="tel"
                              value={callbackPhone}
                              onChange={(e) => {
                                setCallbackPhone(e.target.value);
                                if (callbackStatus === 'error') {
                                  setCallbackStatus('idle');
                                  setCallbackError('');
                                }
                              }}
                              placeholder="+234 803 123 4567"
                              aria-label="Phone number for callback"
                              disabled={callbackStatus === 'submitting'}
                              className="w-full pl-8 pr-2.5 py-1.5 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#0F52BA] font-mono"
                            />
                          </div>
                          <button
                            type="submit"
                            disabled={callbackStatus === 'submitting' || !callbackPhone.trim()}
                            className="px-3 py-1.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] disabled:opacity-50 text-white text-[11px] font-extrabold inline-flex items-center gap-1 shrink-0 cursor-pointer transition-colors"
                          >
                            {callbackStatus === 'submitting' ? (
                              <>
                                <Loader2 className="w-3 h-3 animate-spin" />
                                <span>Sending</span>
                              </>
                            ) : (
                              <span>Submit</span>
                            )}
                          </button>
                        </div>
                        {callbackStatus === 'error' && callbackError && (
                          <p role="alert" className="text-[10px] font-semibold text-rose-600 dark:text-rose-400">
                            {callbackError}
                          </p>
                        )}
                      </form>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Compact Quick-Scan WhatsApp QR Popover (when full drawer is closed) */}
      <AnimatePresence>
        {showQuickQrPopover && !isOpen && (
          <motion.div
            key="whatsapp-qr-popover"
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.18, ease: transitionEase }}
            role="dialog"
            aria-label="Scan WhatsApp QR Code to Continue on Mobile"
            className="mb-3 w-[280px] sm:w-[300px] max-w-[calc(100vw-2rem)] p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <div className="w-7 h-7 rounded-lg bg-emerald-50 dark:bg-emerald-950/60 border border-emerald-200 dark:border-emerald-800 flex items-center justify-center shrink-0">
                  <QrCode className="w-4 h-4 text-[#16A34A] dark:text-[#84CC16]" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                    Scan WhatsApp QR
                  </p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                    Continue on your phone
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={handleToggleSoundMuted}
                  aria-pressed={isSoundMuted}
                  aria-label={
                    isSoundMuted
                      ? 'Unmute QR refresh notification sound'
                      : 'Mute QR refresh notification sound'
                  }
                  title={
                    isSoundMuted
                      ? 'Sound muted — click to unmute QR refresh chime'
                      : 'Mute QR refresh notification sound'
                  }
                  className={`px-2 py-1 rounded-lg border text-[10px] font-bold inline-flex items-center gap-1 cursor-pointer transition-colors ${
                    isSoundMuted
                      ? 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700'
                      : 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-700'
                  }`}
                >
                  {isSoundMuted ? (
                    <>
                      <VolumeX className="w-3 h-3 shrink-0" />
                      <span>Muted</span>
                    </>
                  ) : (
                    <>
                      <Volume2 className="w-3 h-3 shrink-0" />
                      <span>Sound</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => setShowQuickQrPopover(false)}
                  aria-label="Close WhatsApp QR code"
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {currentExpertTemplate && (
              <div className="grid grid-cols-2 gap-1 p-0.5 rounded-xl bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-[10px] font-bold">
                <button
                  type="button"
                  onClick={() => setQrTargetMode('expert')}
                  className={`py-1 px-2 rounded-lg cursor-pointer transition-colors truncate ${
                    qrTargetMode === 'expert'
                      ? 'bg-white dark:bg-[#0F52BA] text-[#0F52BA] dark:text-white shadow-2xs'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Vendor Expert
                </button>
                <button
                  type="button"
                  onClick={() => setQrTargetMode('desk')}
                  className={`py-1 px-2 rounded-lg cursor-pointer transition-colors truncate ${
                    qrTargetMode === 'desk'
                      ? 'bg-white dark:bg-[#0F52BA] text-[#0F52BA] dark:text-white shadow-2xs'
                      : 'text-slate-600 dark:text-slate-300'
                  }`}
                >
                  Support Desk
                </button>
              </div>
            )}

            {currentExpertTemplate && (
              <div className="px-2.5 py-2 rounded-xl bg-slate-50 dark:bg-slate-800/80 border border-slate-200/90 dark:border-slate-700 space-y-1">
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-slate-800 dark:text-slate-100">
                    <Layers className="w-3 h-3 text-[#0F52BA] dark:text-[#84CC16] shrink-0" />
                    <span>Contextual Inquiry</span>
                  </span>
                  <button
                    type="button"
                    role="switch"
                    aria-checked={contextualInquiry}
                    aria-label="Toggle Contextual Inquiry"
                    onClick={handleToggleContextualInquiry}
                    className={`relative inline-flex h-4.5 w-8 shrink-0 items-center rounded-full border transition-colors duration-200 cursor-pointer focus:outline-hidden focus:ring-2 focus:ring-[#0F52BA] ${
                      contextualInquiry
                        ? 'bg-[#16A34A] border-[#16A34A]'
                        : 'bg-slate-300 dark:bg-slate-700 border-slate-300 dark:border-slate-600'
                    }`}
                  >
                    <span
                      className={`inline-block h-3 w-3 transform rounded-full bg-white shadow-xs transition-transform duration-200 ${
                        contextualInquiry ? 'translate-x-4' : 'translate-x-0.5'
                      }`}
                    />
                  </button>
                </div>
                <p className="text-[9px] text-slate-500 dark:text-slate-400 truncate">
                  {contextualInquiry
                    ? `${
                        currentExpertTemplate.isFree
                          ? 'Free'
                          : formatCurrency(currentExpertTemplate.priceUSD, selectedCurrency)
                      } · ${
                        currentExpertTemplate.compatibleModules?.slice(0, 2).join(', ') ||
                        'MsmeBooks Core'
                      }`
                    : 'Off — attaches modules & pricing when enabled'}
                </p>
              </div>
            )}

            {isQrLoading ? (
              <div
                role="status"
                aria-busy="true"
                aria-label="Fetching WhatsApp QR code and link"
                className="space-y-3"
              >
                <div className="flex flex-col items-center p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800">
                  <div
                    className={`w-36 h-36 rounded-xl p-3 border border-slate-200 dark:border-slate-700 bg-slate-200/80 dark:bg-slate-800 grid grid-cols-3 grid-rows-3 gap-1.5 ${
                      shouldReduceMotion ? '' : 'animate-pulse'
                    }`}
                  >
                    <span className="rounded-sm border-2 border-slate-300 dark:border-slate-600 bg-slate-300/60 dark:bg-slate-700/60" />
                    <span />
                    <span className="rounded-sm border-2 border-slate-300 dark:border-slate-600 bg-slate-300/60 dark:bg-slate-700/60" />
                    <span />
                    <span className="rounded-sm bg-slate-300/70 dark:bg-slate-600/70" />
                    <span />
                    <span className="rounded-sm border-2 border-slate-300 dark:border-slate-600 bg-slate-300/60 dark:bg-slate-700/60" />
                    <span />
                    <span className="rounded-sm bg-slate-300/60 dark:bg-slate-600/60" />
                  </div>
                  <span
                    className={`mt-2 h-3 w-28 rounded bg-slate-200 dark:bg-slate-800 ${
                      shouldReduceMotion ? '' : 'animate-pulse'
                    }`}
                  />
                  <span
                    className={`mt-1.5 h-4 w-32 rounded-md bg-slate-200 dark:bg-slate-800 ${
                      shouldReduceMotion ? '' : 'animate-pulse'
                    }`}
                  />
                  <div className="mt-2 w-full flex items-center justify-between gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-800">
                    <div className="space-y-1">
                      <span
                        className={`block h-3 w-28 rounded bg-slate-200 dark:bg-slate-800 ${
                          shouldReduceMotion ? '' : 'animate-pulse'
                        }`}
                      />
                      <span
                        className={`block h-2.5 w-20 rounded bg-slate-200 dark:bg-slate-800 ${
                          shouldReduceMotion ? '' : 'animate-pulse'
                        }`}
                      />
                    </div>
                    <span
                      className={`h-6 w-16 rounded-lg bg-slate-200 dark:bg-slate-800 ${
                        shouldReduceMotion ? '' : 'animate-pulse'
                      }`}
                    />
                  </div>
                </div>

                <div
                  className={`w-full h-8 rounded-xl bg-slate-200/80 dark:bg-slate-800 ${
                    shouldReduceMotion ? '' : 'animate-pulse'
                  }`}
                />
                <div className="grid grid-cols-2 gap-1.5">
                  <div
                    className={`h-8 rounded-xl bg-slate-200/80 dark:bg-slate-800 ${
                      shouldReduceMotion ? '' : 'animate-pulse'
                    }`}
                  />
                  <div
                    className={`h-8 rounded-xl bg-slate-200/80 dark:bg-slate-800 ${
                      shouldReduceMotion ? '' : 'animate-pulse'
                    }`}
                  />
                </div>
                <span className="sr-only">
                  Fetching live WhatsApp QR code and vendor link...
                </span>
              </div>
            ) : (
              <>
                <div className="flex flex-col items-center p-3 rounded-xl bg-slate-50 dark:bg-slate-950/60 border border-slate-200/80 dark:border-slate-800">
                  <motion.div
                    key="popover-qr-frame"
                    initial={shouldReduceMotion ? { opacity: 1, scale: 1 } : { opacity: 0, scale: 0.88 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{
                      duration: shouldReduceMotion ? 0 : 0.24,
                      delay: shouldReduceMotion ? 0 : 0.05,
                      ease: transitionEase,
                    }}
                    tabIndex={0}
                    title="Scan to connect"
                    aria-label="WhatsApp QR code — Scan to connect"
                    className={`group relative w-36 h-36 rounded-xl p-2 border shadow-2xs flex items-center justify-center transition-colors transition-shadow duration-200 hover:scale-[1.02] hover:shadow-md focus:outline-hidden focus:ring-2 focus:ring-[#16A34A] ${qrPalette.wrapperClass}`}
                  >
                    <span
                      role="tooltip"
                      className="pointer-events-none absolute -top-7 left-1/2 -translate-x-1/2 px-2 py-0.5 rounded-md bg-slate-900 dark:bg-white text-white dark:text-slate-900 text-[10px] font-bold shadow-md whitespace-nowrap opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:translate-y-0 transition-all duration-150 inline-flex items-center gap-1 z-10"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[#84CC16]" />
                      <span>Scan to connect</span>
                    </span>

                    <div className="relative w-full h-full overflow-hidden rounded-lg flex items-center justify-center">
                      <AnimatePresence mode="popLayout" initial={false}>
                        <motion.div
                          key={qrTransitionKey}
                          initial={
                            shouldReduceMotion
                              ? { opacity: 1 }
                              : { opacity: 0, x: 16, scale: 0.9 }
                          }
                          animate={{ opacity: 1, x: 0, scale: 1 }}
                          exit={
                            shouldReduceMotion
                              ? { opacity: 0 }
                              : { opacity: 0, x: -16, scale: 0.9 }
                          }
                          transition={{
                            duration: shouldReduceMotion ? 0 : 0.22,
                            ease: transitionEase,
                          }}
                          className="w-full h-full flex items-center justify-center"
                        >
                          {qrVector.qrPathData ? (
                            <svg
                              viewBox={`0 0 ${qrVector.viewBoxSize} ${qrVector.viewBoxSize}`}
                              className="w-full h-full"
                              role="img"
                              aria-label={
                                qrTargetMode === 'expert' && currentExpertTemplate
                                  ? `Scannable WhatsApp QR Code for ${currentExpertTemplate.vendor.name}`
                                  : `Scannable WhatsApp QR Code for ${selectedDesk.label}`
                              }
                            >
                              <rect
                                width={qrVector.viewBoxSize}
                                height={qrVector.viewBoxSize}
                                fill={qrPalette.bgFill}
                              />
                              <path d={qrVector.qrPathData} fill={qrPalette.fgFill} />
                            </svg>
                          ) : (
                            <QrCode className="w-16 h-16 text-slate-700" />
                          )}
                        </motion.div>
                      </AnimatePresence>
                    </div>
                  </motion.div>

                  <p className="mt-2 text-[11px] font-bold text-slate-700 dark:text-slate-200 text-center leading-tight">
                    Scan to chat on mobile
                  </p>

                  <div className="mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-200/70 dark:bg-slate-900 border border-slate-300/60 dark:border-slate-700 text-[10px] font-bold text-slate-700 dark:text-slate-200 tabular-nums">
                    <BarChart2 className="w-3 h-3 text-[#0F52BA] dark:text-[#84CC16]" />
                    <span>Times Scanned: {formatScanCount(timesScanned)}</span>
                  </div>

                  <div className="mt-2 w-full flex items-center justify-between gap-2 pt-2 border-t border-slate-200/70 dark:border-slate-800">
                    <div className="min-w-0 text-left">
                      <div className="flex items-center gap-1.5">
                        <AnimatePresence mode="wait" initial={false}>
                          <motion.p
                            key={`popover-label-${qrTargetMode}-${currentExpertTemplate?.id || selectedDesk.id}`}
                            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 4 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: -4 }}
                            transition={{
                              duration: shouldReduceMotion ? 0 : 0.16,
                              ease: transitionEase,
                            }}
                            className="text-[11px] font-bold text-slate-900 dark:text-white truncate"
                          >
                            {qrTargetMode === 'expert' && currentExpertTemplate
                              ? currentExpertTemplate.vendor.name
                              : selectedDesk.label}
                          </motion.p>
                        </AnimatePresence>
                        <span
                          role="status"
                          tabIndex={0}
                          aria-label={`${activeVendorSupportLabel} availability: ${vendorStatusSnapshot.statusLabel}. Support hours: ${activeVendorSupportHours}`}
                          title={`${activeVendorSupportLabel} · ${vendorStatusSnapshot.statusLabel} (${vendorStatusSnapshot.responseEstimate}) · Hours: ${activeVendorSupportHours}`}
                          className={`group relative inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[9px] font-extrabold border shrink-0 transition-colors duration-300 cursor-help focus:outline-hidden focus:ring-2 focus:ring-[#0F52BA] ${
                            effectiveLiveStatus === 'online'
                              ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-700'
                              : 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-700'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full transition-colors duration-300 ${
                              effectiveLiveStatus === 'online' ? 'bg-emerald-500' : 'bg-amber-500'
                            }`}
                          />
                          <span>{vendorStatusSnapshot.statusLabel}</span>
                          <span
                            role="tooltip"
                            className="pointer-events-none absolute bottom-full right-0 mb-1.5 w-52 px-2.5 py-2 rounded-xl bg-slate-900 dark:bg-slate-800 text-white border border-slate-700/80 shadow-xl text-left opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:translate-y-0 transition-all duration-150 z-30"
                          >
                            <span className="block text-[10px] font-extrabold text-white truncate">
                              {activeVendorSupportLabel}
                            </span>
                            <span className="mt-1 flex items-center gap-1 text-[10px] font-semibold text-blue-100 leading-snug">
                              <Clock className="w-3 h-3 text-[#84CC16] shrink-0" />
                              <span>{activeVendorSupportHours}</span>
                            </span>
                            <span className="mt-0.5 block text-[9px] font-medium text-slate-300">
                              {activeResponseEstimate.windowLabel} · Est. reply {activeResponseEstimate.estimatedReply}
                            </span>
                          </span>
                        </span>
                      </div>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                        {qrTargetMode === 'expert' && currentExpertTemplate
                          ? currentExpertTemplate.title
                          : selectedDesk.phoneDisplay}
                      </p>
                      <span
                        className={`mt-1 inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md border text-[9px] font-bold ${
                          activeResponseEstimate.tier === 'instant' ||
                          activeResponseEstimate.tier === 'fast'
                            ? 'bg-emerald-50 dark:bg-emerald-950/60 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-700'
                            : 'bg-amber-50 dark:bg-amber-950/60 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-700'
                        }`}
                      >
                        {activeResponseEstimate.tier === 'instant' ||
                        activeResponseEstimate.tier === 'fast' ? (
                          <Zap className="w-2.5 h-2.5 shrink-0" />
                        ) : (
                          <Clock className="w-2.5 h-2.5 shrink-0" />
                        )}
                        <span>
                          Est. {activeResponseEstimate.estimatedReply} · {activeResponseEstimate.windowLabel}
                        </span>
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() =>
                        setQrColorScheme((prev) =>
                          prev === 'theme' ? 'classic' : 'theme'
                        )
                      }
                      aria-pressed={qrColorScheme === 'theme'}
                      title={`Toggle QR color scheme (${
                        effectiveTheme === 'light'
                          ? 'Lime-green for light mode'
                          : 'White for dark mode'
                      })`}
                      className={`px-2 py-1 rounded-lg border text-[10px] font-bold inline-flex items-center gap-1 shrink-0 cursor-pointer transition-colors ${
                        qrColorScheme === 'theme'
                          ? effectiveTheme === 'light'
                            ? 'bg-[#ECFCCB] text-[#3F6212] border-[#84CC16]'
                            : 'bg-white text-slate-900 border-white'
                          : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-700'
                      }`}
                    >
                      <span className={`w-2 h-2 rounded-full ${qrPalette.dotClass}`} />
                      <span>
                        {qrColorScheme === 'theme'
                          ? effectiveTheme === 'light'
                            ? 'Lime QR'
                            : 'White QR'
                          : 'Theme QR'}
                      </span>
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={handleDownloadQrPng}
                  aria-label="Download QR Code as PNG image"
                  className="w-full py-1.5 px-2.5 rounded-xl bg-white dark:bg-slate-800 hover:bg-emerald-50 dark:hover:bg-emerald-950/40 border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-slate-800 dark:text-slate-100 inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors shadow-2xs"
                >
                  {downloadedQrPng ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-emerald-600 dark:text-[#84CC16]" />
                      <span>QR PNG Downloaded</span>
                    </>
                  ) : (
                    <>
                      <Download className="w-3.5 h-3.5 text-[#0F52BA] dark:text-[#84CC16]" />
                      <span>Download QR Code</span>
                    </>
                  )}
                </button>

                <div
                  aria-label="Scan History"
                  className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2 text-[10px]">
                    <span className="font-bold text-slate-700 dark:text-slate-200 inline-flex items-center gap-1">
                      <History className="w-3 h-3 text-[#0F52BA] dark:text-[#84CC16]" />
                      <span>Scan History ({recentlyScanned.length})</span>
                    </span>
                    {recentlyScanned.length > 0 && (
                      <button
                        type="button"
                        onClick={handleClearScanHistory}
                        className="text-slate-400 hover:text-rose-600 dark:hover:text-rose-400 font-semibold cursor-pointer transition-colors"
                      >
                        Clear
                      </button>
                    )}
                  </div>

                  {recentlyScanned.length === 0 ? (
                    <p className="text-[9px] text-slate-500 dark:text-slate-400">
                      Scanned template QR codes will appear here for quick re-opening.
                    </p>
                  ) : (
                    <div className="space-y-1 max-h-28 overflow-y-auto pr-0.5">
                      {recentlyScanned.map((item) => {
                        const matchedTpl =
                          templates.find((tpl) => tpl.id === item.templateId) ||
                          TEMPLATES_DATA.find((tpl) => tpl.id === item.templateId);
                        const revisitUrl = matchedTpl
                          ? buildWhatsApptemplateUrl(matchedTpl, selectedCurrency, {
                              includeContextualInquiry: contextualInquiry,
                            })
                          : item.whatsappUrl;
                        const isSelected =
                          qrTargetMode === 'expert' &&
                          currentExpertTemplate?.id === item.templateId;

                        return (
                          <div
                            key={item.templateId}
                            className={`flex items-center justify-between gap-1.5 px-2 py-1 rounded-lg border text-[10px] transition-colors ${
                              isSelected
                                ? 'bg-blue-50/90 dark:bg-blue-950/40 border-[#0F52BA]/40 dark:border-[#84CC16]/40'
                                : 'bg-slate-50 dark:bg-slate-800/70 border-slate-200/80 dark:border-slate-700'
                            }`}
                          >
                            <button
                              type="button"
                              onClick={() => handleRestoreHistoryQr(item.templateId)}
                              title={`Tap to re-open QR code for ${item.templateTitle}`}
                              className="min-w-0 flex-1 text-left cursor-pointer group"
                            >
                              <span className="font-bold text-slate-800 dark:text-slate-100 group-hover:text-[#0F52BA] dark:group-hover:text-[#84CC16] block truncate">
                                {item.templateTitle}
                              </span>
                            </button>

                            <div className="flex items-center gap-1 shrink-0">
                              <button
                                type="button"
                                onClick={() => handleRestoreHistoryQr(item.templateId)}
                                aria-label={`Re-open QR code for ${item.templateTitle}`}
                                className={`px-1.5 py-0.5 rounded-md font-bold inline-flex items-center gap-0.5 cursor-pointer transition-colors ${
                                  isSelected
                                    ? 'bg-[#0F52BA] text-white dark:bg-[#84CC16] dark:text-slate-950'
                                    : 'bg-white dark:bg-slate-900 hover:bg-blue-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-[#0F52BA] dark:text-[#84CC16]'
                                }`}
                              >
                                <QrCode className="w-2.5 h-2.5" />
                                <span>{isSelected ? 'Active' : 'Re-open QR'}</span>
                              </button>

                              <a
                                href={revisitUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                onClick={() => {
                                  if (matchedTpl) {
                                    recordScannedTemplateEntry(matchedTpl, revisitUrl, true);
                                  }
                                }}
                                aria-label={`Revisit WhatsApp link for ${item.templateTitle}`}
                                title={`Open WhatsApp for ${item.templateTitle}`}
                                className="text-emerald-700 dark:text-emerald-300 hover:underline font-bold inline-flex items-center gap-0.5"
                              >
                                <span>Open</span>
                                <ExternalLink className="w-2.5 h-2.5" />
                              </a>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={handleCopyQrUrl}
                    className="flex-1 py-1.5 px-2.5 rounded-xl bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-[11px] font-bold text-slate-700 dark:text-slate-200 inline-flex items-center justify-center gap-1 cursor-pointer transition-colors"
                  >
                    {copiedQrUrl ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Copy Link</span>
                      </>
                    )}
                  </button>
                  <a
                    href={activeQrTargetUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      setTimesScanned(
                        incrementQrScanCount(currentQrAnalyticsKey, currentSeedDownloads)
                      );
                      if (qrTargetMode === 'expert' && currentExpertTemplate) {
                        recordScannedTemplateEntry(
                          currentExpertTemplate,
                          activeQrTargetUrl,
                          true
                        );
                      }
                    }}
                    className="flex-1 py-1.5 px-2.5 rounded-xl bg-[#16A34A] hover:bg-[#15803D] text-white text-[11px] font-extrabold inline-flex items-center justify-center gap-1 transition-colors"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Open Link</span>
                  </a>
                </div>
              </>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Compact Quick Request-a-Callback Popover (when full drawer is closed) */}
      <AnimatePresence>
        {showQuickCallbackPopover && !isOpen && (
          <motion.div
            key="quick-callback-popover"
            initial={shouldReduceMotion ? { opacity: 1 } : { opacity: 0, y: 12, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={shouldReduceMotion ? { opacity: 0 } : { opacity: 0, y: 10, scale: 0.96 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.18, ease: transitionEase }}
            role="dialog"
            aria-label="Request a Callback"
            className="mb-3 w-[280px] sm:w-[300px] max-w-[calc(100vw-2rem)] p-3.5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 shadow-2xl space-y-3"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 min-w-0">
                <div className="w-7 h-7 rounded-lg bg-blue-50 dark:bg-blue-950/60 border border-blue-200 dark:border-blue-800 flex items-center justify-center shrink-0">
                  <PhoneCall className="w-4 h-4 text-[#0F52BA] dark:text-[#84CC16]" />
                </div>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-slate-900 dark:text-white truncate">
                    Request a Callback
                  </p>
                  <p className="text-[10px] text-slate-500 dark:text-slate-400 truncate">
                    {activeVendorSupportLabel}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowQuickCallbackPopover(false)}
                aria-label="Close callback request form"
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 dark:hover:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {callbackStatus === 'success' && callbackConfirmation ? (
              <div className="p-3 rounded-xl bg-emerald-50 dark:bg-emerald-950/40 border border-emerald-200 dark:border-emerald-800 space-y-2 text-center">
                <CheckCircle2 className="w-7 h-7 text-emerald-600 dark:text-[#84CC16] mx-auto" />
                <div>
                  <p className="text-xs font-extrabold text-slate-900 dark:text-white">
                    Callback Request Received
                  </p>
                  <p className="text-[10px] text-slate-600 dark:text-slate-300 mt-0.5">
                    We will call <span className="font-mono font-bold">{callbackConfirmation.phoneNumber}</span>{' '}
                    ({callbackConfirmation.estimatedCallbackWindow}).
                  </p>
                  <p className="text-[10px] font-mono text-emerald-700 dark:text-emerald-300 mt-1">
                    Ref: {callbackConfirmation.leadId}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleResetCallbackForm}
                  className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 border border-emerald-200 dark:border-emerald-700 text-[10px] font-bold text-emerald-800 dark:text-emerald-300 cursor-pointer hover:bg-emerald-50 dark:hover:bg-slate-700 transition-colors"
                >
                  Request Another Number
                </button>
              </div>
            ) : (
              <form
                onSubmit={(e) => void handleSubmitCallback(e, 'quick_launcher')}
                className="space-y-2.5"
              >
                <div>
                  <label
                    htmlFor="quick-callback-phone"
                    className="text-[11px] font-bold text-slate-700 dark:text-slate-300 block mb-1"
                  >
                    Your Phone Number
                  </label>
                  <div className="relative">
                    <Phone className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      id="quick-callback-phone"
                      type="tel"
                      required
                      value={callbackPhone}
                      onChange={(e) => {
                        setCallbackPhone(e.target.value);
                        if (callbackStatus === 'error') {
                          setCallbackStatus('idle');
                          setCallbackError('');
                        }
                      }}
                      placeholder="+234 803 123 4567"
                      disabled={callbackStatus === 'submitting'}
                      className="w-full pl-8 pr-3 py-2 text-xs rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800 text-slate-900 dark:text-white placeholder-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#0F52BA] font-mono"
                    />
                  </div>
                </div>

                {callbackStatus === 'error' && callbackError && (
                  <p role="alert" className="text-[10px] font-semibold text-rose-600 dark:text-rose-400">
                    {callbackError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={callbackStatus === 'submitting' || !callbackPhone.trim()}
                  className="w-full py-2 px-3 rounded-xl bg-[#0F52BA] hover:bg-[#0A3D91] disabled:opacity-50 text-white text-xs font-extrabold inline-flex items-center justify-center gap-1.5 cursor-pointer transition-colors"
                >
                  {callbackStatus === 'submitting' ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-[#84CC16]" />
                      <span>Submitting...</span>
                    </>
                  ) : (
                    <>
                      <PhoneCall className="w-3.5 h-3.5 text-[#84CC16]" />
                      <span>Call Me Back</span>
                    </>
                  )}
                </button>
              </form>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Compact Floating Launcher Controls & Chat with Expert CTA */}
      <div className="flex flex-col items-end gap-2">
        {currentExpertTemplate && (
          <a
            href={expertWhatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={`Chat with Expert from ${currentExpertTemplate.vendor.name} on WhatsApp (${expertCtaStatusSnapshot.statusLabel}). Est. reply ${expertCtaResponseEstimate.estimatedReply}. Support hours: ${expertCtaSupportHours}`}
            title={`Direct WhatsApp consultation with ${currentExpertTemplate.vendor.name} · ${expertCtaResponseEstimate.windowLabel} · Est. reply ${expertCtaResponseEstimate.estimatedReply} · Hours: ${expertCtaSupportHours}`}
            className="hidden md:flex group relative max-w-[calc(100vw-2rem)] sm:max-w-[330px] pl-2.5 pr-3.5 py-2 rounded-2xl bg-gradient-to-r from-[#0F52BA] via-[#135DD1] to-[#16A34A] hover:brightness-105 text-white shadow-xl border border-white/25 items-center gap-2.5 transition-all hover:-translate-y-0.5"
          >
            <span
              role="tooltip"
              className="pointer-events-none absolute bottom-full right-0 mb-2 w-60 px-2.5 py-2 rounded-xl bg-slate-900 dark:bg-slate-800 text-white border border-slate-700/80 shadow-xl text-left opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:translate-y-0 transition-all duration-150 z-30"
            >
              <span className="flex items-center justify-between gap-2 text-[10px] font-extrabold text-white">
                <span className="truncate">{currentExpertTemplate.vendor.name}</span>
                <span
                  className={`shrink-0 ${
                    expertCtaStatusSnapshot.status === 'online'
                      ? 'text-emerald-300'
                      : 'text-amber-300'
                  }`}
                >
                  {expertCtaStatusSnapshot.statusLabel}
                </span>
              </span>
              <span className="mt-1 flex items-center gap-1 text-[10px] font-semibold text-blue-100 leading-snug">
                <Clock className="w-3 h-3 text-[#84CC16] shrink-0" />
                <span>{expertCtaSupportHours}</span>
              </span>
              <span className="mt-0.5 block text-[9px] font-medium text-emerald-300">
                Est. reply: {expertCtaResponseEstimate.estimatedReply} ({expertCtaResponseEstimate.windowLabel})
              </span>
            </span>
            <span className="relative flex items-center justify-center w-8 h-8 rounded-xl bg-white/15 border border-white/20 shrink-0">
              <MessageCircle className="w-4 h-4 text-[#84CC16]" />
              <span className="absolute -top-0.5 -right-0.5 flex h-2.5 w-2.5">
                {expertCtaStatusSnapshot.status === 'online' && !shouldReduceMotion && (
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-75" />
                )}
                <span
                  className={`relative inline-flex rounded-full h-2.5 w-2.5 border-2 border-[#0F52BA] transition-colors duration-300 ${
                    expertCtaStatusSnapshot.status === 'online' ? 'bg-emerald-400' : 'bg-amber-400'
                  }`}
                />
              </span>
            </span>
            <span className="flex flex-col min-w-0 text-left">
              <span className="text-xs font-extrabold tracking-tight flex items-center gap-1.5 leading-tight">
                <span>Chat with Expert</span>
                <span
                  className={`px-1.5 py-0.5 rounded-md text-[9px] font-black uppercase tracking-wider shrink-0 border transition-colors duration-300 ${
                    expertCtaStatusSnapshot.status === 'online'
                      ? 'bg-emerald-500/30 text-emerald-100 border-emerald-300/40'
                      : 'bg-amber-500/30 text-amber-100 border-amber-300/40'
                  }`}
                >
                  {expertCtaStatusSnapshot.statusLabel}
                </span>
              </span>
              <span className="text-[10px] font-medium text-blue-50 truncate leading-tight mt-0.5 flex items-center gap-1">
                {expertCtaResponseEstimate.tier === 'instant' ||
                expertCtaResponseEstimate.tier === 'fast' ? (
                  <Zap className="w-2.5 h-2.5 text-[#84CC16] shrink-0" />
                ) : (
                  <Clock className="w-2.5 h-2.5 text-amber-300 shrink-0" />
                )}
                <span className="truncate">
                  {currentExpertTemplate.vendor.name} · Est. {expertCtaResponseEstimate.estimatedReply}
                </span>
              </span>
            </span>
            <ExternalLink className="w-3.5 h-3.5 text-white/85 group-hover:translate-x-0.5 transition-transform shrink-0 ml-0.5" />
          </a>
        )}

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => {
              if (isOpen) {
                setIsDialogCallbackOpen(true);
              } else {
                handleToggleQuickCallbackPopover();
              }
            }}
            aria-label="Request a Callback"
            aria-expanded={!isOpen && showQuickCallbackPopover}
            title="Request a specialist callback"
            className={`hidden sm:flex h-11 px-3 rounded-2xl shadow-lg border items-center gap-1.5 text-xs font-extrabold transition-transform hover:scale-103 whitespace-nowrap cursor-pointer ${
              showQuickCallbackPopover && !isOpen
                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-700 dark:border-slate-300'
                : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <PhoneCall className="w-4 h-4 text-[#0F52BA] dark:text-[#84CC16] shrink-0" />
            <span className="hidden sm:inline">Request a Callback</span>
          </button>

          <button
            type="button"
            onClick={() => {
              if (!isSoundMuted) {
                ensureAudioContext();
              }
              if (isOpen) {
                shouldScrollToQrOnOpenRef.current = true;
                if (activeTab !== 'whatsapp') {
                  setActiveTab('whatsapp');
                } else {
                  shouldScrollToQrOnOpenRef.current = false;
                  scrollInteriorViewportToQr();
                }
              } else {
                setShowQuickCallbackPopover(false);
                setShowQuickQrPopover((prev) => !prev);
              }
            }}
            aria-label="Show WhatsApp QR code for mobile scan"
            aria-expanded={!isOpen && showQuickQrPopover}
            title="Scan WhatsApp QR code on mobile"
            className={`hidden sm:flex h-11 px-3 rounded-2xl shadow-lg border items-center gap-1.5 text-xs font-extrabold transition-transform hover:scale-103 whitespace-nowrap cursor-pointer ${
              showQuickQrPopover && !isOpen
                ? 'bg-slate-900 dark:bg-white text-white dark:text-slate-900 border-slate-700 dark:border-slate-300'
                : 'bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 border-slate-200 dark:border-slate-700 hover:bg-slate-50 dark:hover:bg-slate-800'
            }`}
          >
            <QrCode className="w-4 h-4 text-[#16A34A] dark:text-[#84CC16] shrink-0" />
            <span className="hidden sm:inline">Scan QR</span>
          </button>

          <a
            href={whatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Send direct WhatsApp message to MsmeBooks Support"
            title={`WhatsApp Direct (${selectedDesk.phoneDisplay})`}
            className="h-11 px-3.5 rounded-2xl bg-[#16A34A] hover:bg-[#15803D] text-white shadow-lg border border-emerald-400/40 flex items-center gap-1.5 text-xs font-extrabold transition-transform hover:scale-103 whitespace-nowrap"
          >
            <MessageCircle className="w-4 h-4 shrink-0" />
            <span className="hidden sm:inline">WhatsApp</span>
          </a>

          <button
            type="button"
            onClick={() => setIsOpen((prev) => !prev)}
            aria-label={
              isOpen
                ? 'Close live support chat'
                : `Open live support chat (${vendorStatusSnapshot.statusLabel}). Hours: ${activeVendorSupportHours}`
            }
            aria-expanded={isOpen}
            title={`${activeVendorSupportLabel} · ${vendorStatusSnapshot.statusLabel} (${vendorStatusSnapshot.responseEstimate} reply) · Hours: ${activeVendorSupportHours}`}
            className="group relative h-11 px-4 rounded-2xl bg-[#0F52BA] hover:bg-[#0A3D91] text-white shadow-xl border border-blue-400/40 flex items-center gap-2 text-xs font-extrabold transition-transform hover:scale-103 whitespace-nowrap cursor-pointer"
          >
            {!isOpen && (
              <span
                role="tooltip"
                className="pointer-events-none absolute bottom-full right-0 mb-2 w-60 px-2.5 py-2 rounded-xl bg-slate-900 dark:bg-slate-800 text-white border border-slate-700/80 shadow-xl text-left whitespace-normal opacity-0 translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 group-focus-within:opacity-100 group-focus-within:translate-y-0 transition-all duration-150 z-30"
              >
                <span className="flex items-center justify-between gap-2 text-[10px] font-extrabold text-white">
                  <span className="truncate">{activeVendorSupportLabel}</span>
                  <span
                    className={`shrink-0 ${
                      effectiveLiveStatus === 'online' ? 'text-emerald-300' : 'text-amber-300'
                    }`}
                  >
                    {vendorStatusSnapshot.statusLabel}
                  </span>
                </span>
                <span className="mt-1 flex items-center gap-1 text-[10px] font-semibold text-blue-100 leading-snug">
                  <Clock className="w-3 h-3 text-[#84CC16] shrink-0" />
                  <span>{activeVendorSupportHours}</span>
                </span>
              </span>
            )}
            <span className="relative flex h-2.5 w-2.5 shrink-0">
              {effectiveLiveStatus === 'online' && !shouldReduceMotion && (
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-75" />
              )}
              <span
                className={`relative inline-flex rounded-full h-2.5 w-2.5 transition-colors duration-300 ${
                  effectiveLiveStatus === 'online' ? 'bg-emerald-400' : 'bg-amber-400'
                }`}
              />
            </span>
            {isOpen ? (
              <X className="w-4 h-4 text-[#84CC16]" />
            ) : (
              <Headphones className="w-4 h-4 text-[#84CC16]" />
            )}
            <span>{isOpen ? 'Close Support' : 'Live Support'}</span>
            {unreadCount > 0 && !isOpen && (
              <span className="px-1.5 py-0.5 rounded-md bg-[#84CC16] text-[#0A3D91] text-[10px] font-black leading-none tabular-nums">
                {unreadCount}
              </span>
            )}
          </button>
        </div>
      </div>
    </motion.div>
  );
};
