import React from 'react';

interface HighlightedTextProps {
  text: string;
  directTerms?: string[];
  secondaryTerms?: string[];
  className?: string;
}

function escapeRegExp(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * Safely splits text into React nodes and highlights direct and related search matches.
 */
export const HighlightedText: React.FC<HighlightedTextProps> = ({
  text,
  directTerms = [],
  secondaryTerms = [],
  className,
}) => {
  if (!text) return null;

  const cleanDirect = directTerms
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);
  const cleanSecondary = secondaryTerms
    .map((t) => t.trim())
    .filter((t) => t.length >= 2);

  const directLowerSet = new Set(cleanDirect.map((t) => t.toLowerCase()));
  const allTerms = Array.from(
    new Set([...cleanDirect, ...cleanSecondary])
  ).sort((a, b) => b.length - a.length);

  if (allTerms.length === 0) {
    return className ? <span className={className}>{text}</span> : <>{text}</>;
  }

  const pattern = new RegExp(`(${allTerms.map(escapeRegExp).join('|')})`, 'gi');
  const parts = text.split(pattern);

  if (parts.length <= 1) {
    return className ? <span className={className}>{text}</span> : <>{text}</>;
  }

  return (
    <span className={className}>
      {parts.map((part, idx) => {
        if (!part) return null;
        const lower = part.toLowerCase();
        const isDirect =
          directLowerSet.has(lower) ||
          cleanDirect.some((t) => lower === t.toLowerCase());
        const isMatched =
          isDirect || cleanSecondary.some((t) => lower === t.toLowerCase());

        if (!isMatched) {
          return <React.Fragment key={idx}>{part}</React.Fragment>;
        }

        if (isDirect) {
          return (
            <mark
              key={idx}
              className="bg-lime-300/85 dark:bg-lime-400/30 text-slate-950 dark:text-lime-200 rounded-xs px-0.5 font-semibold"
            >
              {part}
            </mark>
          );
        }

        return (
          <mark
            key={idx}
            className="bg-blue-100/90 dark:bg-blue-900/70 text-blue-900 dark:text-blue-200 rounded-xs px-0.5 underline decoration-blue-400/80 decoration-dotted underline-offset-2"
          >
            {part}
          </mark>
        );
      })}
    </span>
  );
};
