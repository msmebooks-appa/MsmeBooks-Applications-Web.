import React, { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Check, ChevronDown, Globe } from 'lucide-react';
import { CURRENCY_OPTIONS, LANGUAGE_OPTIONS } from './GlobalHeader';

/**
 * Currency and language pickers for the page top bar.
 * Same menus as the header design (country code + label, region badges).
 * The menu opens in a layer attached to <body> so the top bar's
 * horizontally scrolling rail on phones can't clip it.
 */

type Which = 'currency' | 'language';

function usePopover() {
  const btnRef = useRef<HTMLButtonElement>(null);
  const layerRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [pos, setPos] = useState({ top: 0, left: 0 });

  const place = useCallback(() => {
    const r = btnRef.current?.getBoundingClientRect();
    if (!r) return;
    // The menu hangs leftwards from the button's right edge; keep it on screen.
    const menuW = Math.min(334, window.innerWidth - 24);
    const left = Math.min(Math.max(r.right, menuW + 12), window.innerWidth - 12);
    setPos({ top: r.bottom, left });
  }, []);

  useLayoutEffect(() => {
    if (open) place();
  }, [open, place]);

  useEffect(() => {
    if (!open) return;
    const close = (e: Event) => {
      const t = e.target as Node;
      if (btnRef.current?.contains(t) || layerRef.current?.contains(t)) return;
      setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        btnRef.current?.focus();
      }
    };
    // Keep the menu attached to its button when the page or the top bar rail scrolls.
    const onMove = () => place();
    document.addEventListener('mousedown', close);
    document.addEventListener('touchstart', close);
    document.addEventListener('keydown', onKey);
    window.addEventListener('resize', onMove);
    window.addEventListener('scroll', onMove, true);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('touchstart', close);
      document.removeEventListener('keydown', onKey);
      window.removeEventListener('resize', onMove);
      window.removeEventListener('scroll', onMove, true);
    };
  }, [open, place]);

  return { btnRef, layerRef, open, setOpen, pos };
}

const Layer: React.FC<{
  layerRef: React.RefObject<HTMLDivElement | null>;
  pos: { top: number; left: number };
  children: React.ReactNode;
}> = ({ layerRef, pos, children }) =>
  createPortal(
    <div
      id="msme-tb-picker"
      ref={layerRef}
      style={{ position: 'fixed', top: pos.top, left: pos.left, width: 0, height: 0, zIndex: 9700 }}
    >
      {children}
    </div>,
    document.body,
  );

export const TopbarCurrencyPicker: React.FC<{
  value: string;
  onChange: (code: string) => void;
  light?: boolean;
}> = ({ value, onChange, light }) => {
  const { btnRef, layerRef, open, setOpen, pos } = usePopover();
  const current = CURRENCY_OPTIONS.find((c) => c.code === value) || CURRENCY_OPTIONS[1];
  return (
    <>
      <button
        ref={btnRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Currency: ${current.code}`}
        onClick={() => setOpen((v) => !v)}
        className={`${light ? 'msme-tb-pill-light' : 'msme-tb-pill msme-tb-pill-blue'} msme-tb-btn msme-tb-picker-btn`}
        data-no-translate="true"
        data-no-currency-convert="true"
      >
        <span className={light ? 'msme-tb-code-slate' : 'msme-tb-code-muted'}>{current.country}</span>
        <span className="msme-tb-picker-val">{current.code}</span>
        <ChevronDown size={12} className={`msme-tb-picker-chev ${open ? 'is-open' : ''}`} />
      </button>
      {open && (
        <Layer layerRef={layerRef} pos={pos}>
          <div
            className="msme-gh-curr-menu"
            role="menu"
            aria-label="Currency options"
            data-no-translate="true"
            data-no-currency-convert="true"
          >
            {CURRENCY_OPTIONS.map((c) => {
              const selected = c.code === current.code;
              return (
                <button
                  key={c.code}
                  type="button"
                  role="menuitemradio"
                  aria-checked={selected}
                  className={`msme-gh-curr-item ${selected ? 'is-selected' : ''}`}
                  onClick={() => {
                    onChange(c.code);
                    setOpen(false);
                  }}
                >
                  <span className="msme-gh-curr-country">{c.country}</span>
                  <span className="msme-gh-curr-label">{c.label}</span>
                  {selected && <Check className="msme-gh-curr-check" strokeWidth={2.5} />}
                </button>
              );
            })}
          </div>
        </Layer>
      )}
    </>
  );
};

export const TopbarLanguagePicker: React.FC<{
  value: string;
  onChange: (code: string) => void;
  light?: boolean;
}> = ({ value, onChange, light }) => {
  const { btnRef, layerRef, open, setOpen, pos } = usePopover();
  const current = LANGUAGE_OPTIONS.find((l) => l.code === value.toUpperCase()) || LANGUAGE_OPTIONS[0];
  return (
    <>
      <button
        ref={btnRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={`Language: ${current.label}`}
        onClick={() => setOpen((v) => !v)}
        className={`${light ? 'msme-tb-pill-light' : 'msme-tb-pill msme-tb-pill-blue'} msme-tb-btn msme-tb-picker-btn`}
        data-no-translate="true"
      >
        <span className={light ? 'msme-tb-code-slate' : 'msme-tb-code-muted'}>{current.country}</span>
        <span className="msme-tb-picker-val">{current.code}</span>
        <ChevronDown size={12} className={`msme-tb-picker-chev ${open ? 'is-open' : ''}`} />
      </button>
      {open && (
        <Layer layerRef={layerRef} pos={pos}>
          <div className="msme-gh-lang-menu" role="menu" aria-label="Language and region options">
            <div className="msme-gh-lang-head">
              <span className="msme-gh-lang-head-title">MARKET / REGION</span>
              <span className="msme-gh-lang-head-count">{LANGUAGE_OPTIONS.length} AVAILABLE</span>
            </div>
            <div className="msme-gh-lang-list" data-no-translate="true" data-no-currency-convert="true">
              {LANGUAGE_OPTIONS.map((l) => {
                const selected = l.code === current.code;
                return (
                  <button
                    key={l.code}
                    type="button"
                    role="menuitemradio"
                    aria-checked={selected}
                    className={`msme-gh-lang-item ${selected ? 'is-selected' : ''}`}
                    onClick={() => {
                      onChange(l.code);
                      setOpen(false);
                    }}
                  >
                    <span className="msme-gh-lang-country">{l.country}</span>
                    <span className="msme-gh-lang-body">
                      <span className="msme-gh-lang-top">
                        <span className="msme-gh-lang-title">{l.label}</span>
                        {l.badge && l.badgeTone && (
                          <span className={`msme-gh-lang-badge is-${l.badgeTone}`}>{l.badge}</span>
                        )}
                      </span>
                      <span className="msme-gh-lang-sub">{l.subtitle}</span>
                    </span>
                    {selected && (
                      <span className="msme-gh-lang-check-circle" aria-hidden="true">
                        <Check className="msme-gh-lang-check-ico" strokeWidth={2.75} />
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
            <div className="msme-gh-lang-foot">
              <Globe className="msme-gh-lang-globe" />
              <span>Full Pan-African &amp; Global localization</span>
            </div>
          </div>
        </Layer>
      )}
    </>
  );
};

