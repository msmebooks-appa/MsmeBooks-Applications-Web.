import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface CardSliderProps {
  children: React.ReactNode;
  /** Accessible name for the slider region, e.g. "Outsourcing services". */
  ariaLabel: string;
  /** Change this value to jump back to the first card (e.g. when a filter changes). */
  resetKey?: string | number;
  /**
   * Cards visible per slide on wide screens.
   * 3: phone 1 / tablet 2 / laptop+ 3.
   * 4: phone 1 / tablet 2 / laptop 3 / wide desktop (1280px+) 4.
   */
  cardsPerView?: 3 | 4;
  /**
   * 'side'   – arrows on the left/right edges, arrows move one card at a time.
   * 'bottom' – arrows below the cards with pagination dots; arrows move a full slide (page).
   */
  controls?: 'side' | 'bottom';
}

// Static class strings so Tailwind can see them.
const ITEM_BASIS: Record<3 | 4, string> = {
  3: 'basis-full md:basis-[calc((100%_-_1.5rem)/2)] lg:basis-[calc((100%_-_3rem)/3)]',
  4: 'basis-full md:basis-[calc((100%_-_1.5rem)/2)] lg:basis-[calc((100%_-_3rem)/3)] xl:basis-[calc((100%_-_4.5rem)/4)]',
};

/**
 * Horizontal card slider. Swipe / trackpad scroll works natively (scroll-snap).
 */
export const CardSlider: React.FC<CardSliderProps> = ({
  children,
  ariaLabel,
  resetKey,
  cardsPerView = 3,
  controls = 'side',
}) => {
  const trackRef = useRef<HTMLDivElement>(null);
  const [canPrev, setCanPrev] = useState(false);
  const [canNext, setCanNext] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [perView, setPerView] = useState(1);
  const [activePage, setActivePage] = useState(0);
  const items = React.Children.toArray(children);
  const count = items.length;
  const isPaged = controls === 'bottom';

  /** Width of one card plus the gap after it. */
  const getStep = useCallback(() => {
    const el = trackRef.current;
    const first = el?.firstElementChild as HTMLElement | null;
    if (!el || !first) return 0;
    return first.offsetWidth + parseFloat(getComputedStyle(el).columnGap || '0');
  }, []);

  const updateState = useCallback(() => {
    const el = trackRef.current;
    if (!el) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    setCanPrev(el.scrollLeft > 4);
    setCanNext(el.scrollLeft < maxScroll - 4);
    const step = getStep();
    if (step > 0) {
      const visible = Math.max(1, Math.round((el.clientWidth + parseFloat(getComputedStyle(el).columnGap || '0')) / step));
      const index = Math.round(el.scrollLeft / step);
      setPerView(visible);
      setActiveIndex(index);
      // At the very end the last (possibly partial) page is active.
      const pages = Math.max(1, Math.ceil(count / visible));
      setActivePage(el.scrollLeft >= maxScroll - 4 ? pages - 1 : Math.min(pages - 1, Math.round(index / visible)));
    }
  }, [count, getStep]);

  useEffect(() => {
    const el = trackRef.current;
    if (!el) return;
    updateState();
    el.addEventListener('scroll', updateState, { passive: true });
    window.addEventListener('resize', updateState);
    return () => {
      el.removeEventListener('scroll', updateState);
      window.removeEventListener('resize', updateState);
    };
  }, [updateState, count]);

  useEffect(() => {
    trackRef.current?.scrollTo({ left: 0 });
    updateState();
  }, [resetKey, updateState]);

  const scrollByCard = (direction: 1 | -1) => {
    const step = getStep();
    trackRef.current?.scrollBy({ left: direction * step, behavior: 'smooth' });
  };

  const goToPage = (page: number) => {
    const el = trackRef.current;
    const step = getStep();
    if (!el || !step) return;
    const maxScroll = el.scrollWidth - el.clientWidth;
    el.scrollTo({ left: Math.min(maxScroll, page * perView * step), behavior: 'smooth' });
  };

  const pageCount = Math.max(1, Math.ceil(count / perView));

  const arrowBase =
    'w-10 h-10 rounded-full flex items-center justify-center border shadow-md transition-all cursor-pointer ' +
    'bg-white text-slate-700 border-slate-200 hover:bg-blue-600 hover:text-white hover:border-blue-600 ' +
    'dark:bg-slate-800 dark:text-slate-200 dark:border-slate-700 dark:hover:bg-lime-400 dark:hover:text-slate-950 dark:hover:border-lime-400 ' +
    'disabled:pointer-events-none';

  return (
    <div className="relative" role="region" aria-roledescription="carousel" aria-label={ariaLabel}>
      <div
        ref={trackRef}
        className="flex items-stretch gap-6 overflow-x-auto snap-x snap-mandatory scroll-smooth py-3 -my-3 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {items.map((child, i) => (
          <div key={i} className={`flex shrink-0 snap-start ${ITEM_BASIS[cardsPerView]} [&>*]:w-full`}>
            {child}
          </div>
        ))}
      </div>

      {isPaged ? (
        /* Arrows below the cards with pagination (all screen sizes) */
        pageCount > 1 && (
          <div className="mt-8 flex items-center justify-center gap-4 sm:gap-5">
            <button
              type="button"
              aria-label="Previous"
              onClick={() => goToPage(Math.max(0, activePage - 1))}
              disabled={!canPrev}
              className={`${arrowBase} flex disabled:opacity-40`}
            >
              <ChevronLeft className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-2" role="tablist" aria-label={`${ariaLabel} pages`}>
              {Array.from({ length: pageCount }).map((_, page) => {
                const isActive = page === activePage;
                return (
                  <button
                    key={page}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    aria-label={`${page + 1} / ${pageCount}`}
                    onClick={() => goToPage(page)}
                    className={`h-2.5 rounded-full transition-all duration-300 cursor-pointer ${
                      isActive
                        ? 'w-8 bg-blue-600 dark:bg-lime-400'
                        : 'w-2.5 bg-slate-300 hover:bg-slate-400 dark:bg-slate-600 dark:hover:bg-slate-500'
                    }`}
                  />
                );
              })}
            </div>

            <button
              type="button"
              aria-label="Next"
              onClick={() => goToPage(Math.min(pageCount - 1, activePage + 1))}
              disabled={!canNext}
              className={`${arrowBase} flex disabled:opacity-40`}
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </div>
        )
      ) : (
        <>
          {/* Side arrows (tablet & desktop) – they sit in the section's side padding */}
          <button
            type="button"
            aria-label="Previous"
            onClick={() => scrollByCard(-1)}
            disabled={!canPrev}
            className={`${arrowBase} hidden md:flex absolute top-1/2 -translate-y-1/2 left-0 -translate-x-1/2 z-10 disabled:opacity-0`}
          >
            <ChevronLeft className="w-5 h-5" />
          </button>
          <button
            type="button"
            aria-label="Next"
            onClick={() => scrollByCard(1)}
            disabled={!canNext}
            className={`${arrowBase} hidden md:flex absolute top-1/2 -translate-y-1/2 right-0 translate-x-1/2 z-10 disabled:opacity-0`}
          >
            <ChevronRight className="w-5 h-5" />
          </button>

          {/* Bottom controls (phones) */}
          {count > 1 && (
            <div className="md:hidden mt-5 flex items-center justify-center gap-4">
              <button
                type="button"
                aria-label="Previous"
                onClick={() => scrollByCard(-1)}
                disabled={!canPrev}
                className={`${arrowBase} flex disabled:opacity-40`}
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <span className="text-xs font-semibold text-slate-500 dark:text-slate-400 tabular-nums" data-no-translate="true" data-no-currency-convert="true">
                {Math.min(activeIndex + 1, count)} / {count}
              </span>
              <button
                type="button"
                aria-label="Next"
                onClick={() => scrollByCard(1)}
                disabled={!canNext}
                className={`${arrowBase} flex disabled:opacity-40`}
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
};
