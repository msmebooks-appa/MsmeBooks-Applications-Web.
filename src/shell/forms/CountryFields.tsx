import React, { useEffect, useId, useMemo, useRef, useState } from 'react';
import { Check, ChevronDown, Search } from 'lucide-react';
import {
  ALL_WORLD_COUNTRIES,
  findCountry,
  type WorldCountry,
} from '../../apps/partner-builder/src/data/worldCountriesAndStates';

/**
 * Shared searchable country, state and phone-code fields for site forms
 * (support, demo request and partner onboarding).
 * African countries are listed first, then the rest of the world.
 */

const AFRICA_FIRST: WorldCountry[] = [
  ...ALL_WORLD_COUNTRIES.filter((c) => c.region === 'Pan-Africa'),
  ...ALL_WORLD_COUNTRIES.filter((c) => c.region !== 'Pan-Africa'),
];

export const COUNTRY_OPTIONS = AFRICA_FIRST;
export const AFRICAN_COUNTRY_COUNT = AFRICA_FIRST.filter((c) => c.region === 'Pan-Africa').length;

/** States/regions we know for a country (may be empty). */
export function statesFor(countryName: string): string[] {
  const c = findCountry(countryName);
  // Countries without real data get generated placeholders in the dataset; don't offer those.
  if (!c || c.states.some((s) => s.includes(' / ') && s.includes(c.name))) return [];
  return c.states;
}

export function dialCodeFor(countryName: string): string {
  return findCountry(countryName)?.phoneCode || '+';
}

const baseInput =
  'w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-white placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#0866FF] dark:focus:ring-[#84CC16]';

function useClickOutside(ref: React.RefObject<HTMLElement | null>, onOutside: () => void, active: boolean) {
  useEffect(() => {
    if (!active) return;
    const handler = (e: MouseEvent | TouchEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) onOutside();
    };
    document.addEventListener('mousedown', handler);
    document.addEventListener('touchstart', handler);
    return () => {
      document.removeEventListener('mousedown', handler);
      document.removeEventListener('touchstart', handler);
    };
  }, [ref, onOutside, active]);
}

interface ListboxProps<T> {
  id: string;
  items: T[];
  activeIndex: number;
  selected: (item: T) => boolean;
  render: (item: T) => React.ReactNode;
  keyOf: (item: T) => string;
  onPick: (item: T) => void;
  onHover: (index: number) => void;
  empty: React.ReactNode;
  /** Render in the normal flow (inside a popover) instead of as a floating dropdown */
  inline?: boolean;
}

function Listbox<T>({ id, items, activeIndex, selected, render, keyOf, onPick, onHover, empty, inline }: ListboxProps<T>) {
  const listRef = useRef<HTMLUListElement>(null);
  useEffect(() => {
    const el = listRef.current?.children[activeIndex] as HTMLElement | undefined;
    el?.scrollIntoView({ block: 'nearest' });
  }, [activeIndex]);
  return (
    <ul
      id={id}
      ref={listRef}
      role="listbox"
      className={
        inline
          ? 'max-h-56 overflow-y-auto py-1 text-sm'
          : 'absolute z-50 mt-1 left-0 right-0 max-h-60 overflow-y-auto rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl py-1 text-sm'
      }
      data-no-translate="true"
    >
      {items.length === 0 ? (
        <li className="px-3 py-2 text-slate-500 dark:text-slate-400">{empty}</li>
      ) : (
        items.map((item, i) => (
          <li
            key={keyOf(item)}
            role="option"
            aria-selected={selected(item)}
            onMouseDown={(e) => {
              e.preventDefault();
              onPick(item);
            }}
            onMouseEnter={() => onHover(i)}
            className={`flex items-center gap-2 px-3 py-2 cursor-pointer ${
              i === activeIndex
                ? 'bg-[#0866FF]/10 text-[#0866FF] dark:bg-[#84CC16]/15 dark:text-[#B7F000]'
                : 'text-slate-800 dark:text-slate-100'
            }`}
          >
            <span className="flex-1 min-w-0 truncate">{render(item)}</span>
            {selected(item) && <Check className="w-4 h-4 shrink-0" />}
          </li>
        ))
      )}
    </ul>
  );
}

/* -------------------------------------------------------------------------- */
/* Country (searchable, names only)                                            */
/* -------------------------------------------------------------------------- */
export const CountrySearchSelect: React.FC<{
  value: string;
  onChange: (countryName: string) => void;
  id?: string;
  required?: boolean;
  placeholder?: string;
  className?: string;
  icon?: React.ReactNode;
}> = ({ value, onChange, id, required, placeholder = 'Search country...', className = '', icon }) => {
  const autoId = useId();
  const inputId = id || `country-${autoId}`;
  const listId = `${inputId}-list`;
  const wrapRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  useClickOutside(wrapRef, () => setOpen(false), open);

  const selected = findCountry(value);
  const items = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return COUNTRY_OPTIONS;
    return COUNTRY_OPTIONS.filter((c) => c.name.toLowerCase().includes(q) || c.code.toLowerCase() === q);
  }, [query]);

  const pick = (c: WorldCountry) => {
    onChange(c.name);
    setQuery('');
    setOpen(false);
  };

  return (
    <div ref={wrapRef} className={`relative ${className}`}>
      {icon && <span className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">{icon}</span>}
      <input
        id={inputId}
        type="text"
        role="combobox"
        aria-expanded={open}
        aria-controls={listId}
        aria-autocomplete="list"
        autoComplete="off"
        required={required && !value}
        value={open ? query : selected ? `${selected.flag} ${selected.name}` : value}
        placeholder={placeholder}
        onFocus={() => {
          setOpen(true);
          setQuery('');
          setActive(0);
        }}
        onChange={(e) => {
          setQuery(e.target.value);
          setOpen(true);
          setActive(0);
        }}
        onKeyDown={(e) => {
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            setOpen(true);
            setActive((a) => Math.min(a + 1, items.length - 1));
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActive((a) => Math.max(a - 1, 0));
          } else if (e.key === 'Enter' && open) {
            e.preventDefault();
            if (items[active]) pick(items[active]);
          } else if (e.key === 'Escape') {
            setOpen(false);
          }
        }}
        className={`${baseInput} ${icon ? 'pl-9' : 'pl-3'} pr-9 py-2.5`}
      />
      <ChevronDown className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
      {open && (
        <Listbox
          id={listId}
          items={items}
          activeIndex={active}
          selected={(c) => c.name === selected?.name}
          keyOf={(c) => c.code + c.name}
          render={(c) => (
            <>
              <span className="mr-1.5">{c.flag}</span>
              {c.name}
            </>
          )}
          onPick={pick}
          onHover={setActive}
          empty="No country found"
        />
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* State / Province / Region (suggestions for the chosen country, free text OK) */
/* -------------------------------------------------------------------------- */
export const StateSearchSelect: React.FC<{
  country: string;
  value: string;
  onChange: (state: string) => void;
  id?: string;
  required?: boolean;
  placeholder?: string;
  className?: string;
  icon?: React.ReactNode;
}> = ({ country, value, onChange, id, required, placeholder, className = '', icon }) => {
  const autoId = useId();
  const inputId = id || `state-${autoId}`;
  const listId = `${inputId}-list`;
  const wrapRef = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  useClickOutside(wrapRef, () => setOpen(false), open);

  const all = useMemo(() => statesFor(country), [country]);
  const items = useMemo(() => {
    const q = value.trim().toLowerCase();
    if (!q || all.includes(value)) return all;
    return all.filter((s) => s.toLowerCase().includes(q));
  }, [all, value]);

  const pick = (s: string) => {
    onChange(s);
    setOpen(false);
  };

  return (
    <div ref={wrapRef} className={`relative ${className}`}>
      {icon && <span className="absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none text-slate-400">{icon}</span>}
      <input
        id={inputId}
        type="text"
        role="combobox"
        aria-expanded={open && all.length > 0}
        aria-controls={listId}
        aria-autocomplete="list"
        autoComplete="off"
        required={required}
        value={value}
        placeholder={placeholder || (all.length ? 'Search or type state / region...' : 'Type state / province / region')}
        onFocus={(e) => {
          // Select the current value so typing replaces it and the full list shows.
          e.currentTarget.select();
          setOpen(true);
          setActive(0);
        }}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
          setActive(0);
        }}
        onKeyDown={(e) => {
          if (!all.length) return;
          if (e.key === 'ArrowDown') {
            e.preventDefault();
            setOpen(true);
            setActive((a) => Math.min(a + 1, items.length - 1));
          } else if (e.key === 'ArrowUp') {
            e.preventDefault();
            setActive((a) => Math.max(a - 1, 0));
          } else if (e.key === 'Enter' && open && items[active]) {
            e.preventDefault();
            pick(items[active]);
          } else if (e.key === 'Escape') {
            setOpen(false);
          }
        }}
        className={`${baseInput} ${icon ? 'pl-9' : 'pl-3'} ${all.length ? 'pr-9' : 'pr-3'} py-2.5`}
      />
      {all.length > 0 && (
        <Search className="w-4 h-4 text-slate-400 absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none" />
      )}
      {open && all.length > 0 && (
        <Listbox
          id={listId}
          items={items}
          activeIndex={active}
          selected={(s) => s === value}
          keyOf={(s) => s}
          render={(s) => s}
          onPick={pick}
          onHover={setActive}
          empty="Not listed - keep typing to use your own"
        />
      )}
    </div>
  );
};

/* -------------------------------------------------------------------------- */
/* Phone number with a selectable country calling code                         */
/* -------------------------------------------------------------------------- */
export const PhoneWithCountryCode: React.FC<{
  countryName: string;
  onCountryChange: (countryName: string) => void;
  value: string;
  onChange: (phone: string) => void;
  id?: string;
  required?: boolean;
  placeholder?: string;
}> = ({ countryName, onCountryChange, value, onChange, id, required, placeholder = '803 000 0000' }) => {
  const autoId = useId();
  const inputId = id || `phone-${autoId}`;
  const listId = `${inputId}-codes`;
  const wrapRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);
  useClickOutside(wrapRef, () => setOpen(false), open);

  const current = findCountry(countryName);
  const items = useMemo(() => {
    const q = query.trim().toLowerCase().replace(/^\+/, '');
    if (!q) return COUNTRY_OPTIONS;
    return COUNTRY_OPTIONS.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.code.toLowerCase() === q ||
        c.phoneCode.replace('+', '').startsWith(q),
    );
  }, [query]);

  useEffect(() => {
    if (open) {
      setQuery('');
      setActive(0);
      window.setTimeout(() => searchRef.current?.focus(), 0);
    }
  }, [open]);

  const pick = (c: WorldCountry) => {
    onCountryChange(c.name);
    setOpen(false);
  };

  return (
    <div ref={wrapRef} className="relative flex gap-1.5">
      <button
        type="button"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-label={`Country calling code: ${current?.name || 'choose'} ${current?.phoneCode || ''}`}
        onClick={() => setOpen((v) => !v)}
        className="inline-flex items-center gap-1 px-2.5 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 font-mono text-xs font-bold shrink-0 hover:border-[#0866FF] dark:hover:border-[#84CC16]"
        data-no-translate="true"
      >
        <span className="font-sans">{current?.flag}</span>
        <span>{current?.phoneCode || '+'}</span>
        <ChevronDown className="w-3.5 h-3.5 opacity-70" />
      </button>
      <input
        id={inputId}
        type="tel"
        inputMode="tel"
        autoComplete="tel-national"
        required={required}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`${baseInput} flex-1 min-w-0 px-3 py-2.5`}
      />
      {open && (
        <div className="absolute z-50 top-full mt-1 left-0 w-full sm:w-80 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 shadow-xl p-2">
          <div className="relative mb-1">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              ref={searchRef}
              type="text"
              value={query}
              aria-label="Search country or code"
              placeholder="Search country or code"
              onChange={(e) => {
                setQuery(e.target.value);
                setActive(0);
              }}
              onKeyDown={(e) => {
                if (e.key === 'ArrowDown') {
                  e.preventDefault();
                  setActive((a) => Math.min(a + 1, items.length - 1));
                } else if (e.key === 'ArrowUp') {
                  e.preventDefault();
                  setActive((a) => Math.max(a - 1, 0));
                } else if (e.key === 'Enter') {
                  e.preventDefault();
                  if (items[active]) pick(items[active]);
                } else if (e.key === 'Escape') {
                  setOpen(false);
                }
              }}
              className={`msme-cf-search ${baseInput} pl-8 pr-2 py-2 text-sm`}
            />
          </div>
          <div>
            <Listbox
              inline
              id={listId}
              items={items}
              activeIndex={active}
              selected={(c) => c.name === current?.name}
              keyOf={(c) => c.code + c.name}
              render={(c) => (
                <span className="flex items-center gap-2">
                  <span>{c.flag}</span>
                  <span className="flex-1 truncate">{c.name}</span>
                  <span className="font-mono text-xs text-slate-500 dark:text-slate-400">{c.phoneCode}</span>
                </span>
              )}
              onPick={pick}
              onHover={setActive}
              empty="No country found"
            />
          </div>
        </div>
      )}
    </div>
  );
};
