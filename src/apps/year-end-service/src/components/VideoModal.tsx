import React, { useState, useEffect } from 'react';
import { 
  X, 
  Play, 
  Pause, 
  RotateCcw, 
  Volume2, 
  VolumeX, 
  CheckCircle2, 
  ArrowRight,
  ShieldCheck,
  Sparkles
} from 'lucide-react';
import videoCh1RecordImg from '../assets/images/video_ch1_record_txns_1795470905721.jpg';
import videoCh2OrganizeImg from '../assets/images/video_ch2_organize_books_1795470906541.jpg';
import videoCh3ReconcileImg from '../assets/images/video_ch3_reconcile_bank_1795470906818.jpg';
import videoCh4TaxImg from '../assets/images/video_ch4_tax_compliance_1795470907452.jpg';
import videoYearEndCloseImg from '../assets/images/video_yearend_close_1795470248177.jpg';
import videoAuditReportsImg from '../assets/images/video_audit_reports_1795470249591.jpg';

interface VideoModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialChapterIndex?: number;
  onOpenGetStarted: () => void;
}

export const VideoModal: React.FC<VideoModalProps> = ({
  isOpen,
  onClose,
  initialChapterIndex = 0,
  onOpenGetStarted,
}) => {
  const [currentChapter, setCurrentChapter] = useState(initialChapterIndex);
  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setCurrentChapter(initialChapterIndex);
    }
  }, [isOpen, initialChapterIndex]);

  if (!isOpen) return null;

  const CHAPTERS = [
    {
      title: '01. Record Transactions',
      headline: 'Instant mobile capture & POS synchronization',
      desc: 'Watch how an assistant manager snaps a paper invoice on their smartphone. MsmeBooks performs instant OCR to extract supplier name, tax identification, and line items, posting directly to the ledger.',
      screenshot: videoCh1RecordImg,
    },
    {
      title: '02. Organize Your Books',
      headline: 'Automated double-entry categorization',
      desc: 'Learn how smart rules map recurring utility bills, inventory purchases, and payroll into accurate Chart of Accounts without requiring manual bookkeeper intervention.',
      screenshot: videoCh2OrganizeImg,
    },
    {
      title: '03. Reconcile Your Bank',
      headline: '45+ African banks matched in seconds',
      desc: 'See 98.6% auto-matching across commercial African bank feeds and mobile money statements. Discrepancies, bank stamp duties, and SMS charges are reconciled automatically.',
      screenshot: videoCh3ReconcileImg,
    },
    {
      title: '04. Review Tax & Compliance',
      headline: 'Statutory schedules & withholding tax certificates',
      desc: 'Generate monthly VAT returns, PAYE employee deductions, and track withholding tax credits ready for local tax authority electronic filing.',
      screenshot: videoCh4TaxImg,
    },
    {
      title: '05. Close Your Financial Year',
      headline: '5-step guided pipeline with tamper-proof period lock',
      desc: 'Walk through inventory adjustments, depreciation schedules, and accruals. Lock the period with one click to prevent unauthorized retroactive ledger edits.',
      screenshot: videoYearEndCloseImg,
    },
    {
      title: '06. Generate Financial Reports',
      headline: '1-click auditor binders & IFRS-compliant statements',
      desc: 'Export complete audit packages for external chartered accountants and commercial lenders with full trial balance, cash flows, and notes to the accounts.',
      screenshot: videoAuditReportsImg,
    },
  ];

  const active = CHAPTERS[currentChapter] || CHAPTERS[0];

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center p-3 sm:p-4 bg-black/85 backdrop-blur-md"
      onClick={onClose}
    >
      <div 
        className="relative w-full max-w-4xl rounded-3xl bg-slate-900 border border-white/20 shadow-2xl overflow-hidden flex flex-col max-h-[92vh]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Header */}
        <div className="px-4 sm:px-6 py-3.5 sm:py-4 bg-[#0b1528] border-b border-white/10 flex items-center justify-between text-white shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-2.5 h-2.5 rounded-full bg-[#84cc16] animate-pulse shrink-0" />
            <h3 className="font-bold text-xs sm:text-sm truncate">MsmeBooks Product Walkthrough Demo</h3>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close video walkthrough modal"
            className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center text-white transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Video Canvas Area */}
        <div className="relative aspect-video min-h-[210px] sm:min-h-0 shrink-0 bg-black overflow-hidden group">
          <img
            src={active.screenshot}
            alt={active.headline}
            className="w-full h-full object-cover object-top sm:object-center opacity-90"
            referrerPolicy="no-referrer"
          />

          <div className="absolute inset-0 bg-gradient-to-t from-slate-950/90 via-slate-950/20 to-slate-950/40" />

          {/* Floating Chapter Badge */}
          <div className="absolute top-3 left-3 right-3 sm:top-4 sm:left-4 sm:right-auto max-w-full sm:max-w-[85%] bg-black/75 backdrop-blur-md px-3 py-1.5 rounded-full text-[11px] sm:text-xs font-bold text-white border border-white/20 flex items-center gap-2 truncate">
            <span className="text-[#84cc16] shrink-0">{active.title}</span>
            <span className="hidden sm:inline" aria-hidden="true">•</span>
            <span className="text-slate-300 font-normal truncate hidden sm:inline">{active.headline}</span>
          </div>

          {/* Center Play/Pause toggle animation */}
          <button
            type="button"
            onClick={() => setIsPlaying(!isPlaying)}
            aria-label={isPlaying ? 'Pause walkthrough preview' : 'Play walkthrough preview'}
            className="absolute inset-0 flex items-center justify-center"
          >
            <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-full bg-[#84cc16]/95 text-[#0f2b5c] flex items-center justify-center shadow-2xl hover:scale-110 transition-transform">
              {isPlaying ? <Pause className="w-5 h-5 sm:w-7 sm:h-7 fill-[#0f2b5c]" /> : <Play className="w-5 h-5 sm:w-7 sm:h-7 fill-[#0f2b5c] ml-0.5 sm:ml-1" />}
            </div>
          </button>

          {/* Bottom Video Progress Controls */}
          <div className="absolute bottom-2.5 inset-x-3 sm:bottom-4 sm:inset-x-4 bg-black/80 backdrop-blur-md rounded-2xl px-3 py-2 sm:p-3 border border-white/15 flex items-center justify-between gap-3 sm:gap-4 text-xs text-white">
            <div className="flex items-center gap-2 sm:gap-3 shrink-0">
              <button 
                type="button" 
                onClick={() => setIsPlaying(!isPlaying)}
                className="text-[#84cc16] hover:text-white"
              >
                {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
              </button>
              <span className="text-[11px] font-mono">Chapter {currentChapter + 1} of 6</span>
            </div>

            <div className="flex-1 h-1.5 bg-white/20 rounded-full overflow-hidden">
              <div 
                className="h-full bg-[#84cc16] rounded-full transition-all duration-300"
                style={{ width: `${((currentChapter + 1) / 6) * 100}%` }}
              />
            </div>

            <button
              type="button"
              onClick={() => setIsMuted(!isMuted)}
              className="text-slate-300 hover:text-white shrink-0"
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Narrative & Chapter Selection */}
        <div className="p-6 bg-[#0b1528] text-white flex-1 overflow-y-auto">
          <div className="mb-4">
            <h4 className="text-base font-bold text-white font-display mb-1">
              {active.headline}
            </h4>
            <p className="text-xs text-slate-300 leading-relaxed">
              {active.desc}
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-6 gap-2 pt-2 border-t border-white/10 mb-5">
            {CHAPTERS.map((ch, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setCurrentChapter(idx)}
                className={`p-2 rounded-xl text-left border text-xs transition-all ${
                  currentChapter === idx
                    ? 'bg-white/20 border-[#84cc16] text-[#84cc16] font-bold'
                    : 'bg-white/5 border-white/10 text-slate-400 hover:text-white hover:bg-white/10'
                }`}
              >
                <div className="font-mono text-[10px]">0{idx + 1}</div>
                <div className="truncate text-[11px] font-semibold">{ch.title.split('. ')[1]}</div>
              </button>
            ))}
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
            <div className="text-[11px] text-slate-400">
              Ready to automate your bookkeeping and year-end closing?
            </div>
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenGetStarted();
              }}
              className="w-full sm:w-auto px-6 py-2.5 rounded-xl bg-[#84cc16] hover:bg-[#74b810] text-[#0f2b5c] font-extrabold text-xs shadow-md transition-all flex items-center justify-center gap-2"
            >
              <span>Get Started with MsmeBooks Free</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
