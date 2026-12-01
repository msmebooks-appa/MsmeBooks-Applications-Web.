import React, { useState } from 'react';
import {
  CheckCircle2,
  Store,
  ShieldCheck,
  Globe,
  KeyRound,
  Copy,
  Check,
  ShieldAlert,
  ExternalLink,
  LogIn,
} from 'lucide-react';
import { PrimaryButton, SecondaryButton } from '../common/Buttons';
import { ProgressIndicator } from '../common/ProgressIndicator';
import { MsmeBooksLogo } from '../common/MsmeBooksLogo';
import { AuthCard } from '../layout/AuthLayout';

interface SignUpCompleteViewProps {
  businessName: string;
  userEmail: string;
  userPassword?: string;
  subdomain?: string;
  onProceed: () => void;
  onGoToLogin?: () => void;
}

const slugifySubdomain = (raw: string): string =>
  raw
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/-{2,}/g, '-')
    .replace(/^-+|-+$/g, '') || 'workspace';

export const SignUpCompleteView: React.FC<SignUpCompleteViewProps> = ({
  businessName,
  userEmail,
  userPassword,
  subdomain,
  onProceed,
  onGoToLogin,
}) => {
  const [copiedField, setCopiedField] = useState<'email' | 'password' | null>(null);

  const displaySubdomain = slugifySubdomain(subdomain || businessName || 'workspace');
  const workspaceUrl = `https://${displaySubdomain}.msmebooks.org`;
  const displayPassword = userPassword || 'LLTtLdY!n9ZRjgb';

  const handleCopy = (field: 'email' | 'password', text: string) => {
    navigator.clipboard?.writeText(text).catch(() => {});
    setCopiedField(field);
    window.setTimeout(() => setCopiedField(null), 1800);
  };

  return (
    <AuthCard>
      <ProgressIndicator currentStep={5} className="mb-3" />

      <div className="text-center space-y-3.5 py-1">
        <div className="flex justify-center">
          <MsmeBooksLogo size="sm" showTagline={false} />
        </div>

        {/* Success Icon */}
        <div className="w-14 h-14 rounded-full bg-[#84CC16]/20 border-2 border-[#84CC16] text-[#65A30D] flex items-center justify-center mx-auto shadow-lg shadow-[#84CC16]/20">
          <CheckCircle2 className="w-8 h-8 stroke-[2.5]" />
        </div>

        <div className="space-y-1">
          <span className="inline-block text-[11px] font-extrabold uppercase px-2.5 py-0.5 rounded-full bg-[#84CC16]/20 text-[#65A30D] dark:text-[#B7F000] tracking-wider">
            Ready for Operations
          </span>
          <h2 className="text-2xl font-extrabold text-[#072644] dark:text-white tracking-tight">
            Account Created Successfully!
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400 max-w-sm mx-auto leading-relaxed">
            Your MsmeBooks business workspace for{' '}
            <strong className="text-[#072644] dark:text-white">
              {businessName || 'ABC Supermarket Ltd'}
            </strong>{' '}
            has been provisioned and secured.
          </p>
        </div>

        {/* Workspace Card (Subdomain & URL) */}
        <div className="rounded-xl bg-white dark:bg-[#071626] border border-slate-200 dark:border-slate-700 text-left overflow-hidden text-xs">
          <div className="px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-700 flex items-center gap-2 font-bold text-[#072644] dark:text-white">
            <Globe className="w-3.5 h-3.5 text-[#0866FF] dark:text-[#60A5FA]" />
            <span>Workspace</span>
          </div>
          <div className="px-3.5 py-2.5 space-y-2">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400">Subdomain</span>
              <span className="font-bold text-[#072644] dark:text-white font-mono" data-no-translate="true">
                {displaySubdomain}
              </span>
            </div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500 dark:text-slate-400">URL</span>
              <a
                href={workspaceUrl}
                onClick={(e) => {
                  e.preventDefault();
                  onProceed();
                }}
                data-no-translate="true"
                className="font-semibold text-[#0866FF] dark:text-[#60A5FA] hover:underline truncate"
              >
                {workspaceUrl}
              </a>
            </div>
          </div>
        </div>

        {/* Admin Login Credentials & Workspace Role Card */}
        <div className="rounded-xl bg-white dark:bg-[#071626] border border-slate-200 dark:border-slate-700 text-left overflow-hidden text-xs">
          <div className="px-3.5 py-2.5 bg-slate-50 dark:bg-slate-900/60 border-b border-slate-200 dark:border-slate-700 flex items-center gap-2 font-bold text-[#072644] dark:text-white">
            <KeyRound className="w-3.5 h-3.5 text-[#0866FF] dark:text-[#60A5FA]" />
            <span>Admin Login Credentials</span>
          </div>
          <div className="px-3.5 py-2.5 space-y-2">
            <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400">Administrator Email</span>
              <button
                type="button"
                onClick={() => handleCopy('email', userEmail)}
                title="Copy email"
                className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 font-bold text-[#072644] dark:text-white hover:bg-[#0866FF]/10 transition-colors cursor-pointer"
              >
                <span className="font-mono text-[11px]">{userEmail}</span>
                {copiedField === 'email' ? (
                  <Check className="w-3 h-3 text-emerald-600" />
                ) : (
                  <Copy className="w-3 h-3 text-slate-400" />
                )}
              </button>
            </div>

            <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400">Password</span>
              <button
                type="button"
                onClick={() => handleCopy('password', displayPassword)}
                title="Copy password"
                data-no-translate="true"
                className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 font-bold text-[#072644] dark:text-white hover:bg-[#0866FF]/10 transition-colors cursor-pointer"
              >
                <span className="font-mono text-[11px]">{displayPassword}</span>
                {copiedField === 'password' ? (
                  <Check className="w-3 h-3 text-emerald-600" />
                ) : (
                  <Copy className="w-3 h-3 text-slate-400" />
                )}
              </button>
            </div>

            <div className="flex items-center justify-between gap-2 pb-2 border-b border-slate-100 dark:border-slate-800">
              <span className="text-slate-500 dark:text-slate-400">Assigned Role</span>
              <span className="font-bold text-[#0866FF] dark:text-[#60A5FA] flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5 text-[#84CC16]" /> Business Owner (Full Admin)
              </span>
            </div>

            <div className="flex items-center justify-between gap-2">
              <span className="text-slate-500 dark:text-slate-400">Initial Branch</span>
              <span className="font-bold text-[#072644] dark:text-white flex items-center gap-1">
                <Store className="w-3.5 h-3.5 text-slate-400" /> Head Office &amp; Flagship Store
              </span>
            </div>
          </div>
        </div>

        {/* Save Credentials Security Alert Box */}
        <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950/35 border border-amber-300/80 dark:border-amber-700/60 text-left flex items-start gap-2.5 text-[11.5px] leading-relaxed text-amber-900 dark:text-amber-200">
          <ShieldAlert className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
          <p>
            <strong className="font-bold">Save your credentials now.</strong> For security, the password will not be shown again once you leave this page. You can change it after logging in.
          </p>
        </div>

        {/* Action CTAs: Brand Blue "Open Workplace" + optional "Go to Login" */}
        <div className="pt-1 flex flex-col sm:flex-row items-center gap-2.5">
          <PrimaryButton
            onClick={onProceed}
            leftIcon={<ExternalLink className="w-4 h-4" />}
            className="flex-1"
          >
            Open Workplace
          </PrimaryButton>
          {onGoToLogin && (
            <SecondaryButton
              type="button"
              onClick={onGoToLogin}
              leftIcon={<LogIn className="w-4 h-4 text-[#0866FF] dark:text-[#60A5FA]" />}
              className="w-full sm:w-auto sm:flex-1 !border-[#0866FF]/40 !text-[#0866FF] dark:!text-[#60A5FA]"
            >
              Go to Login
            </SecondaryButton>
          )}
        </div>

        {/* Bottom Workspace Secured Notice */}
        <div className="pt-1 flex items-center justify-center gap-1.5 text-[11px] text-slate-500 dark:text-slate-400">
          <ShieldCheck className="w-3.5 h-3.5 text-[#0866FF] dark:text-[#60A5FA] shrink-0" />
          <span>Your Workspace is secured and ready for use © 2026 MsmeBooks Powered By NextSoft-Group.</span>
        </div>
      </div>
    </AuthCard>
  );
};
