import React, { useEffect, useState } from 'react';
import { Building2, MapPin, ShieldCheck, ArrowRight, Sparkles, CheckCircle2 } from 'lucide-react';
import { MsmeBooksLogo } from '../common/MsmeBooksLogo';
import { PrimaryButton } from '../common/Buttons';
import { Company, Branch, UserRole } from '../../types';

interface WelcomeTransitionViewProps {
  userName: string;
  company: Company;
  branch: Branch;
  role: UserRole;
  onEnterDashboard: () => void;
}

export const WelcomeTransitionView: React.FC<WelcomeTransitionViewProps> = ({
  userName,
  company,
  branch,
  role,
  onEnterDashboard,
}) => {
  const [progress, setProgress] = useState(15);
  const [statusMessage, setStatusMessage] = useState('Authenticating credentials...');

  useEffect(() => {
    const timer1 = setTimeout(() => {
      setProgress(45);
      setStatusMessage(`Synchronizing ledger for ${company.name}...`);
    }, 600);

    const timer2 = setTimeout(() => {
      setProgress(85);
      setStatusMessage(`Configuring permissions for ${role.replace('_', ' ')}...`);
    }, 1300);

    const timer3 = setTimeout(() => {
      setProgress(100);
      setStatusMessage('Workspace ready!');
    }, 2000);

    const timer4 = setTimeout(() => {
      onEnterDashboard();
    }, 2600);

    return () => {
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
      clearTimeout(timer4);
    };
  }, [company.name, role, onEnterDashboard]);

  return (
    <div className="w-full max-w-[500px] mx-auto bg-white dark:bg-[#0A1F36] rounded-2xl shadow-xl shadow-slate-900/5 dark:shadow-black/30 border border-slate-100 dark:border-slate-800 p-4 sm:p-8 text-center animate-fade-in transition-colors">
      <div className="flex justify-center mb-4 sm:mb-6">
        <MsmeBooksLogo size="lg" showTagline={false} />
      </div>

      {/* Welcome Heading */}
      <div className="space-y-2 mb-4 sm:mb-6">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#84CC16]/20 text-[#65A30D] dark:text-[#84CC16] text-xs font-bold uppercase tracking-wider">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Access Granted</span>
        </div>

        <h2 className="text-xl sm:text-3xl font-extrabold text-[#072644] dark:text-white tracking-tight">
          Welcome back, {userName}!
        </h2>

        <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
          You're signing into <strong className="text-[#072644] dark:text-white font-semibold">{company.name}</strong>.
        </p>

        {/* Selected Branch & Role Context */}
        <div className="inline-flex flex-wrap items-center justify-center gap-x-2 gap-y-1 px-3 py-1.5 rounded-xl bg-slate-100 dark:bg-[#071626] border border-slate-200/70 dark:border-slate-800 text-xs text-[#072644] dark:text-slate-200 font-semibold mt-1.5">
          <span className="flex items-center gap-1 text-[#0866FF] dark:text-sky-300">
            <MapPin className="w-3.5 h-3.5 shrink-0" />
            <span>{branch.name} · {branch.location}</span>
          </span>
          <span className="text-slate-300 dark:text-slate-600 hidden sm:inline">|</span>
          <span className="flex items-center gap-1 text-[#65A30D] dark:text-[#84CC16] capitalize">
            <ShieldCheck className="w-3.5 h-3.5 text-[#84CC16] shrink-0" />
            <span>{role.replace('_', ' ')}</span>
          </span>
        </div>
      </div>

      {/* Animated Brand Blue + Lemon Green Progress Bar */}
      <div className="space-y-2.5 sm:space-y-3 py-3 sm:py-4 my-1 sm:my-2">
        <div className="flex items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400 font-medium">
          <span className="flex items-center gap-1.5 text-[#0866FF] dark:text-[#B7F000] font-semibold text-left">
            {progress < 100 ? (
              <span className="w-2 h-2 rounded-full bg-[#84CC16] animate-ping shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-[#84CC16] shrink-0" />
            )}
            <span>{statusMessage}</span>
          </span>
          <span className="font-mono text-[#072644] dark:text-white font-bold tabular-nums shrink-0">{progress}%</span>
        </div>

        <div className="w-full h-2.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden p-0.5 border border-slate-200 dark:border-slate-700">
          <div
            className="h-full rounded-full bg-gradient-to-r from-[#0866FF] via-[#3B82F6] to-[#B7F000] transition-all duration-300 ease-out shadow-xs shadow-[#0866FF]/30"
            style={{ width: `${progress}%` }}
          />
        </div>

        <p className="text-xs text-slate-400">
          Preparing your workspace...
        </p>
      </div>

      {/* Button to bypass waiting */}
      <div className="pt-2.5 sm:pt-4">
        <PrimaryButton
          onClick={onEnterDashboard}
          rightIcon={<ArrowRight className="w-4 h-4" />}
          size="md"
        >
          Open Dashboard Now
        </PrimaryButton>
      </div>
    </div>
  );
};
