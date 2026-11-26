import React, { useState } from 'react';
import { Sparkles, Copy, Check, RefreshCw, ShieldCheck } from 'lucide-react';

interface SecurePasswordGeneratorProps {
  onGenerate: (password: string) => void;
  length?: number;
  className?: string;
}

const UPPER = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
const LOWER = 'abcdefghijkmnopqrstuvwxyz';
const DIGITS = '23456789';
const SYMBOLS = '!@#$%^&*()-_=+[]{}';

export function generateHighEntropyPassword(length = 16): string {
  const allChars = UPPER + LOWER + DIGITS + SYMBOLS;
  const pick = (charset: string) => {
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    return charset[buf[0] % charset.length];
  };

  // Guarantee at least 2 of each required character class for strong compliance
  const chars: string[] = [
    pick(UPPER),
    pick(UPPER),
    pick(LOWER),
    pick(LOWER),
    pick(DIGITS),
    pick(DIGITS),
    pick(SYMBOLS),
    pick(SYMBOLS),
  ];

  while (chars.length < length) {
    chars.push(pick(allChars));
  }

  // Fisher-Yates shuffle using CSPRNG
  for (let i = chars.length - 1; i > 0; i--) {
    const buf = new Uint32Array(1);
    crypto.getRandomValues(buf);
    const j = buf[0] % (i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }

  return chars.join('');
}

export const SecurePasswordGenerator: React.FC<SecurePasswordGeneratorProps> = ({
  onGenerate,
  length = 16,
  className = '',
}) => {
  const [generatedPassword, setGeneratedPassword] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const handleGenerate = () => {
    const pwd = generateHighEntropyPassword(length);
    setGeneratedPassword(pwd);
    setCopied(false);
    onGenerate(pwd);
  };

  const handleCopy = async () => {
    if (!generatedPassword) return;
    try {
      await navigator.clipboard.writeText(generatedPassword);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    }
  };

  return (
    <div
      id="secure-password-generator"
      className={`p-3 rounded-xl border border-[#0F4C81]/20 dark:border-[#84CC16]/30 bg-slate-50/90 dark:bg-[#071626]/80 space-y-2 text-left ${className}`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5 text-[#0F4C81] dark:text-[#84CC16]" />
          <span className="text-[11px] font-bold text-[#072644] dark:text-white">
            Secure Password Generator
          </span>
        </div>

        <button
          type="button"
          id="btn-generate-secure-password"
          onClick={handleGenerate}
          className="px-2.5 py-1 rounded-lg bg-[#0F4C81] hover:bg-[#072644] text-white text-[11px] font-bold flex items-center gap-1.5 shadow-2xs transition-all cursor-pointer active:scale-98"
        >
          {generatedPassword ? (
            <RefreshCw className="w-3 h-3 text-[#84CC16]" />
          ) : (
            <Sparkles className="w-3 h-3 text-[#84CC16]" />
          )}
          <span>{generatedPassword ? 'Regenerate' : 'Generate Strong Password'}</span>
        </button>
      </div>

      {generatedPassword && (
        <div className="flex items-center justify-between gap-2 p-2 rounded-lg bg-white dark:bg-[#0B1E33] border border-slate-200 dark:border-slate-700 animate-in fade-in duration-150">
          <code
            id="generated-password-display"
            className="text-xs font-mono font-bold text-[#072644] dark:text-[#9AE61C] tracking-wide break-all select-all"
          >
            {generatedPassword}
          </code>

          <button
            type="button"
            id="btn-copy-generated-password"
            onClick={handleCopy}
            className={`px-2.5 py-1 rounded-md text-[11px] font-bold flex items-center gap-1 shrink-0 transition-all cursor-pointer ${
              copied
                ? 'bg-[#84CC16] text-[#072644]'
                : 'bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200'
            }`}
          >
            {copied ? (
              <>
                <Check className="w-3 h-3 stroke-[3]" />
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
      )}
    </div>
  );
};
