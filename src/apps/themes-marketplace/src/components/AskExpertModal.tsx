import React, { useEffect, useState } from 'react';
import {
  X,
  MessageSquare,
  Clock,
  AlertTriangle,
  Paperclip,
  Send,
  CheckCircle2,
  FileText,
  Trash2,
  ShieldCheck,
} from 'lucide-react';
import { ExpertInquiry, TemplateItem } from '../types/marketplace';
import { getEstimatedWaitLabel, isVendorLiveOnline } from '../utils/vendorMetrics';

interface AskExpertModalProps {
  isOpen: boolean;
  template: TemplateItem | null;
  vendorLiveStatus?: 'online' | 'away';
  onClose: () => void;
  onSubmitInquiry: (inquiry: ExpertInquiry) => void;
}

const MAX_QUESTION_CHARS = 500;

const SAMPLE_ATTACHMENTS = [
  'Storefront_Brand_Brief.pdf',
  'POS_Hardware_Setup_Photo.png',
  'Tax_VAT_Checklist.xlsx',
];

export const AskExpertModal: React.FC<AskExpertModalProps> = ({
  isOpen,
  template,
  vendorLiveStatus = 'online',
  onClose,
  onSubmitInquiry,
}) => {
  const [senderName, setSenderName] = useState<string>('Babajide Adeleke');
  const [senderEmail, setSenderEmail] = useState<string>('msmesbooks@gmail.com');
  const [question, setQuestion] = useState<string>('');
  const [isUrgent, setIsUrgent] = useState<boolean>(false);
  const [attachments, setAttachments] = useState<string[]>([]);
  const [submittedSuccess, setSubmittedSuccess] = useState<boolean>(false);

  useEffect(() => {
    if (isOpen && template) {
      setQuestion('');
      setIsUrgent(false);
      setAttachments([]);
      setSubmittedSuccess(false);
    }
  }, [isOpen, template?.id]);

  if (!isOpen || !template) return null;

  const isOnlineNow = isVendorLiveOnline(
    template.vendor,
    vendorLiveStatus === 'online'
  );
  const baseWaitLabel = getEstimatedWaitLabel(template.vendor, isOnlineNow);
  const waitDisplay = isUrgent
    ? isOnlineNow
      ? 'Under 5 mins (Urgent SLA Escorted)'
      : '~15 mins (Priority Escalated)'
    : baseWaitLabel;

  const handleToggleSampleAttachment = (fileName: string) => {
    setAttachments((prev) =>
      prev.includes(fileName)
        ? prev.filter((item) => item !== fileName)
        : [...prev, fileName]
    );
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;
    const names = Array.from(fileList).map((f) => f.name);
    setAttachments((prev) => Array.from(new Set([...prev, ...names])).slice(0, 4));
    e.target.value = '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!question.trim()) return;

    const inquiry: ExpertInquiry = {
      id: `INQ-${Date.now().toString(36).toUpperCase()}`,
      templateId: template.id,
      templateTitle: template.title,
      vendorId: template.vendor.id,
      vendorName: template.vendor.name,
      senderName: senderName.trim() || 'Marketplace Buyer',
      senderEmail: senderEmail.trim() || 'msmesbooks@gmail.com',
      question: question.trim(),
      isUrgent,
      attachmentNames: attachments,
      estimatedWaitTime: waitDisplay,
      createdAt: new Date().toLocaleTimeString([], {
        hour: '2-digit',
        minute: '2-digit',
      }),
      status: 'unread',
    };

    onSubmitInquiry(inquiry);
    setSubmittedSuccess(true);
    window.setTimeout(() => {
      onClose();
    }, 1400);
  };

  return (
    <div
      className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 animate-fade-in"
      role="dialog"
      aria-modal="true"
      aria-label={`Ask the Expert regarding ${template.title}`}
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-[#0F172A] rounded-3xl shadow-2xl max-w-xl w-full overflow-hidden border border-slate-200 dark:border-slate-800"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-[#0A3D91] to-[#0F52BA] text-white flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="relative shrink-0">
              <img
                src={template.vendor.avatar}
                alt={template.vendor.name}
                className="w-11 h-11 rounded-xl object-cover border-2 border-white/30"
              />
              <span
                className={`absolute -bottom-1 -right-1 w-3.5 h-3.5 rounded-full ring-2 ring-[#0A3D91] ${
                  isOnlineNow ? 'bg-emerald-400' : 'bg-amber-400'
                }`}
                title={isOnlineNow ? 'Expert Online' : 'Standard SLA Queue'}
              />
            </div>

            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h3 className="text-sm sm:text-base font-extrabold text-white truncate">
                  Ask the Expert
                </h3>
                <span
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black ${
                    isOnlineNow
                      ? 'bg-emerald-400/20 text-emerald-200 border border-emerald-300/40'
                      : 'bg-amber-400/20 text-amber-200 border border-amber-300/40'
                  }`}
                >
                  <span
                    className={`w-1.5 h-1.5 rounded-full ${
                      isOnlineNow ? 'bg-emerald-300 animate-pulse' : 'bg-amber-300'
                    }`}
                  />
                  <span>{isOnlineNow ? 'Online' : 'Away'}</span>
                </span>
              </div>
              <p className="text-xs text-blue-100 truncate">
                {template.vendor.name} · {template.title}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close Ask the Expert modal"
            className="p-1.5 rounded-lg text-blue-100 hover:text-white hover:bg-white/10 transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          {submittedSuccess ? (
            <div className="py-10 text-center space-y-3 animate-fade-in">
              <div className="w-14 h-14 rounded-2xl bg-emerald-100 dark:bg-emerald-950/60 text-emerald-600 dark:text-emerald-400 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h4 className="text-base font-extrabold text-slate-900 dark:text-white">
                Question Dispatched to {template.vendor.name}
              </h4>
              <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto">
                Estimated wait: <strong>{waitDisplay}</strong>. Your inquiry is now live in the Vendor Portal notification center.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Real-time Estimated Wait Banner */}
              <div className="p-3 rounded-2xl bg-slate-50 dark:bg-[#1E293B] border border-slate-200 dark:border-slate-700 flex flex-wrap items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2 text-slate-700 dark:text-slate-200 font-semibold">
                  <Clock className="w-4 h-4 text-[#0F52BA] dark:text-[#84CC16] shrink-0" />
                  <span>Estimated Wait Time:</span>
                  <strong className="text-[#0F52BA] dark:text-[#84CC16]">{waitDisplay}</strong>
                </div>
                <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 dark:text-emerald-300">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  Direct Specialist Desk
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Your Name
                  </label>
                  <input
                    type="text"
                    required
                    value={senderName}
                    onChange={(e) => setSenderName(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#0F52BA]"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 dark:text-slate-300 block mb-1">
                    Reply Email
                  </label>
                  <input
                    type="email"
                    required
                    value={senderEmail}
                    onChange={(e) => setSenderEmail(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#0F52BA]"
                  />
                </div>
              </div>

              {/* Character-Limited Question Field */}
              <div>
                <div className="flex items-center justify-between mb-1 text-xs">
                  <label
                    htmlFor="ask-expert-question"
                    className="font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5"
                  >
                    <MessageSquare className="w-3.5 h-3.5 text-[#0F52BA] dark:text-[#84CC16]" />
                    <span>Technical or Customization Question</span>
                  </label>
                  <span
                    className={`font-mono text-[11px] font-bold tabular-nums ${
                      question.length >= MAX_QUESTION_CHARS - 40
                        ? 'text-amber-600 dark:text-amber-400'
                        : 'text-slate-400'
                    }`}
                  >
                    {question.length} / {MAX_QUESTION_CHARS}
                  </span>
                </div>
                <textarea
                  id="ask-expert-question"
                  required
                  rows={4}
                  maxLength={MAX_QUESTION_CHARS}
                  value={question}
                  onChange={(e) => setQuestion(e.target.value)}
                  placeholder={`Ask ${template.vendor.name} about hardware compatibility, custom multi-currency tax rules, or POS setup for "${template.title}"...`}
                  className="w-full px-3.5 py-2.5 text-xs rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-900 dark:text-white focus:outline-hidden focus:ring-2 focus:ring-[#0F52BA] resize-none leading-relaxed"
                />
              </div>

              {/* File Attachment Placeholder UI */}
              <div className="p-3.5 rounded-2xl bg-slate-50 dark:bg-[#1E293B]/60 border border-dashed border-slate-300 dark:border-slate-700 space-y-2.5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-700 dark:text-slate-200 flex items-center gap-1.5">
                    <Paperclip className="w-3.5 h-3.5 text-[#0F52BA] dark:text-[#84CC16]" />
                    <span>Attach Business Brief or Screenshot (Optional)</span>
                  </span>
                  <label className="px-2.5 py-1 rounded-lg bg-white dark:bg-slate-800 hover:bg-blue-50 dark:hover:bg-slate-700 border border-slate-200 dark:border-slate-700 text-[11px] font-bold text-[#0F52BA] dark:text-[#84CC16] cursor-pointer transition-colors">
                    <span>Choose File</span>
                    <input
                      type="file"
                      multiple
                      accept=".pdf,.png,.jpg,.jpeg,.xlsx,.csv"
                      onChange={handleFileInputChange}
                      className="sr-only"
                    />
                  </label>
                </div>

                {/* Quick Placeholder Sample Files */}
                <div className="flex flex-wrap items-center gap-1.5">
                  <span className="text-[10px] font-semibold text-slate-400">Quick sample:</span>
                  {SAMPLE_ATTACHMENTS.map((sample) => {
                    const active = attachments.includes(sample);
                    return (
                      <button
                        key={sample}
                        type="button"
                        onClick={() => handleToggleSampleAttachment(sample)}
                        className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border transition-colors cursor-pointer ${
                          active
                            ? 'bg-blue-50 dark:bg-blue-950/60 text-[#0F52BA] dark:text-sky-300 border-blue-300 dark:border-blue-700'
                            : 'bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        {active ? '✓ ' : '+ '}
                        {sample}
                      </button>
                    );
                  })}
                </div>

                {attachments.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {attachments.map((file) => (
                      <span
                        key={file}
                        className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-700 text-[11px] font-semibold text-slate-700 dark:text-slate-200"
                      >
                        <FileText className="w-3 h-3 text-[#0F52BA] dark:text-[#84CC16]" />
                        <span className="truncate max-w-[160px]">{file}</span>
                        <button
                          type="button"
                          onClick={() => handleToggleSampleAttachment(file)}
                          aria-label={`Remove ${file}`}
                          className="text-slate-400 hover:text-rose-500 cursor-pointer"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Urgent Priority Checkbox */}
              <label
                className={`p-3 rounded-xl border flex items-start gap-2.5 cursor-pointer transition-colors ${
                  isUrgent
                    ? 'bg-red-50/80 dark:bg-red-950/30 border-red-400 dark:border-red-700'
                    : 'bg-slate-50 dark:bg-slate-800/60 border-slate-200 dark:border-slate-700'
                }`}
              >
                <input
                  type="checkbox"
                  checked={isUrgent}
                  onChange={(e) => setIsUrgent(e.target.checked)}
                  className="mt-0.5 rounded border-red-400 text-red-600 cursor-pointer"
                />
                <div className="text-xs">
                  <span className="font-extrabold text-slate-900 dark:text-white inline-flex items-center gap-1.5">
                    <AlertTriangle
                      className={`w-3.5 h-3.5 ${
                        isUrgent ? 'text-red-600 dark:text-red-400' : 'text-amber-500'
                      }`}
                    />
                    <span>Urgent Go-Live / Pre-Purchase Escalation</span>
                  </span>
                  <span className="block text-[11px] text-slate-500 dark:text-slate-400 mt-0.5">
                    Flags your inquiry with a red priority badge in {template.vendor.name}&rsquo;s Vendor Portal queue.
                  </span>
                </div>
              </label>

              {/* Submit Footer */}
              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-700 text-xs font-bold text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!question.trim()}
                  className="px-5 py-2.5 rounded-xl bg-[#0F52BA] hover:bg-[#0A3D91] disabled:opacity-45 text-white text-xs font-black shadow-md inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                >
                  <Send className="w-3.5 h-3.5 text-[#84CC16]" />
                  <span>Send to {template.vendor.name}</span>
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
};
