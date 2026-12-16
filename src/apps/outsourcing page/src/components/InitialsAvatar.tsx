import React from 'react';

const HONORIFICS = /^(dr|engr|mr|mrs|ms|miss|prof|chief|hon|alhaji|alh|sir|dame)\.?$/i;

/** "Dr. Wanjiku Mwangi" -> "WM", "Adeola Adeleke, FCA" -> "AA". */
export function getInitials(name: string): string {
  const cleaned = name.split(',')[0].trim();
  const words = cleaned.split(/\s+/).filter((w) => w && !HONORIFICS.test(w));
  if (words.length === 0) return '?';
  const first = words[0][0] ?? '';
  const last = words.length > 1 ? words[words.length - 1][0] ?? '' : '';
  return (first + last).toUpperCase();
}

const PALETTES = [
  'from-blue-600 to-blue-800 text-white',
  'from-lime-400 to-lime-600 text-slate-950',
  'from-emerald-500 to-emerald-700 text-white',
  'from-indigo-500 to-blue-700 text-white',
  'from-sky-500 to-blue-600 text-white',
  'from-teal-500 to-emerald-600 text-white',
];

function paletteFor(name: string): string {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = (hash * 31 + name.charCodeAt(i)) | 0;
  return PALETTES[Math.abs(hash) % PALETTES.length];
}

interface InitialsAvatarProps {
  name: string;
  /** Size, shape, border and font-size classes, e.g. "w-14 h-14 rounded-full text-lg". */
  className?: string;
}

export const InitialsAvatar: React.FC<InitialsAvatarProps> = ({ name, className = 'w-10 h-10 rounded-full text-sm' }) => (
  <div
    role="img"
    aria-label={name}
    data-no-translate="true"
    className={`shrink-0 inline-flex items-center justify-center font-extrabold font-grotesk tracking-wide select-none bg-gradient-to-br ${paletteFor(name)} ${className}`}
  >
    {getInitials(name)}
  </div>
);
