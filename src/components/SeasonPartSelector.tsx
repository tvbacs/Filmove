'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { MovieSeasonPart } from '@/types/movie';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface SeasonPartSelectorProps {
  currentSlug: string;
  seasons?: MovieSeasonPart[];
  mode?: 'movie' | 'watch';
}

export const SeasonPartSelector: React.FC<SeasonPartSelectorProps> = ({
  currentSlug,
  seasons,
  mode = 'movie',
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScroll, setCanScroll] = useState(false);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(false);

  if (!seasons || seasons.length <= 1) {
    return null;
  }

  const updateScrollState = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const isOverflowing = el.scrollWidth > el.clientWidth + 4;
    setCanScroll(isOverflowing);

    if (isOverflowing) {
      setCanScrollLeft(el.scrollLeft > 6);
      setCanScrollRight(el.scrollLeft < el.scrollWidth - el.clientWidth - 6);
    } else {
      setCanScrollLeft(false);
      setCanScrollRight(false);
    }
  }, []);

  useEffect(() => {
    updateScrollState();
    window.addEventListener('resize', updateScrollState);
    return () => window.removeEventListener('resize', updateScrollState);
  }, [updateScrollState]);

  useEffect(() => {
    const container = scrollRef.current;
    if (!container) return;
    const activeEl = container.querySelector('.active-season-pill') as HTMLElement;
    if (activeEl) {
      const containerRect = container.getBoundingClientRect();
      const elRect = activeEl.getBoundingClientRect();
      const offset = elRect.left - containerRect.left + container.scrollLeft - (container.clientWidth / 2) + (activeEl.clientWidth / 2);
      container.scrollTo({ left: Math.max(0, offset), behavior: 'smooth' });
    }
    setTimeout(updateScrollState, 350);
  }, [currentSlug, updateScrollState]);

  const handleScroll = (amount: number) => {
    if (scrollRef.current) {
      scrollRef.current.scrollBy({ left: amount, behavior: 'smooth' });
      setTimeout(updateScrollState, 350);
    }
  };

  const handleWheel = (e: React.WheelEvent) => {
    if (scrollRef.current && canScroll) {
      if (Math.abs(e.deltaY) > 0 && Math.abs(e.deltaX) === 0) {
        scrollRef.current.scrollLeft += e.deltaY;
        updateScrollState();
      }
    }
  };

  return (
    <div style={{
      width: '100%',
      maxWidth: '100%',
      marginTop: mode === 'watch' ? '12px' : '0px',
      marginBottom: mode === 'watch' ? '16px' : '0px',
      position: 'relative',
      display: 'flex',
      alignItems: 'center',
      gap: '4px',
      overflow: 'hidden',
    }}>
      {canScroll && (
        <button
          onClick={() => handleScroll(-180)}
          disabled={!canScrollLeft}
          aria-label="Cuộn sang trái"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '24px',
            height: '24px',
            borderRadius: '50%',
            background: canScrollLeft ? 'rgba(255, 255, 255, 0.12)' : 'rgba(255, 255, 255, 0.03)',
            color: canScrollLeft ? '#ffffff' : '#475569',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            cursor: canScrollLeft ? 'pointer' : 'default',
            flexShrink: 0,
            transition: 'all 0.18s ease',
            opacity: canScrollLeft ? 1 : 0.35,
          }}
          onMouseEnter={(e) => {
            if (canScrollLeft) {
              e.currentTarget.style.background = '#f59e0b';
              e.currentTarget.style.color = '#000000';
            }
          }}
          onMouseLeave={(e) => {
            if (canScrollLeft) {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.12)';
              e.currentTarget.style.color = '#ffffff';
            }
          }}
        >
          <ChevronLeft size={14} />
        </button>
      )}

      <div
        ref={scrollRef}
        onScroll={updateScrollState}
        onWheel={handleWheel}
        style={{
          display: 'flex',
          gap: '6px',
          overflowX: 'auto',
          maxWidth: '100%',
          width: '100%',
          padding: '2px 0',
          scrollbarWidth: 'none',
          WebkitOverflowScrolling: 'touch',
          touchAction: 'pan-x',
          alignItems: 'center',
        }}
      >
        {seasons.map((season) => {
          const isCurrent = season.slug === currentSlug || season.isCurrent;
          const href = mode === 'watch' 
            ? `/watch/${season.slug}/tap-1` 
            : `/movie/${season.slug}`;

          return (
            <Link
              key={season.id || season.slug}
              href={href}
              className={isCurrent ? 'active-season-pill' : ''}
              style={{
                flexShrink: 0,
                padding: mode === 'watch' ? '9px 18px' : '5px 12px',
                borderRadius: '6px',
                fontSize: mode === 'watch' ? '13.5px' : '12.5px',
                fontWeight: isCurrent ? 800 : 600,
                textDecoration: 'none',
                background: isCurrent ? 'linear-gradient(135deg, #f59e0b, #d97706)' : 'rgba(255, 255, 255, 0.06)',
                color: isCurrent ? '#000000' : '#cbd5e1',
                border: isCurrent ? 'none' : '1px solid rgba(255, 255, 255, 0.08)',
                boxShadow: isCurrent ? '0 0 12px rgba(245, 158, 11, 0.4)' : 'none',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'background 0.18s, color 0.18s, transform 0.18s',
                whiteSpace: 'nowrap',
                cursor: 'pointer',
              }}
              onMouseEnter={(e) => {
                if (!isCurrent) {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.12)';
                  e.currentTarget.style.color = '#ffffff';
                }
              }}
              onMouseLeave={(e) => {
                if (!isCurrent) {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.06)';
                  e.currentTarget.style.color = '#cbd5e1';
                }
              }}
            >
              <span>{season.name}</span>
            </Link>
          );
        })}
      </div>

      {canScroll && (
        <button
          onClick={() => handleScroll(180)}
          disabled={!canScrollRight}
          aria-label="Cuộn sang phải"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: '24px',
            height: '24px',
            borderRadius: '50%',
            background: canScrollRight ? 'rgba(255, 255, 255, 0.12)' : 'rgba(255, 255, 255, 0.03)',
            color: canScrollRight ? '#ffffff' : '#475569',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            cursor: canScrollRight ? 'pointer' : 'default',
            flexShrink: 0,
            transition: 'all 0.18s ease',
            opacity: canScrollRight ? 1 : 0.35,
          }}
          onMouseEnter={(e) => {
            if (canScrollRight) {
              e.currentTarget.style.background = '#f59e0b';
              e.currentTarget.style.color = '#000000';
            }
          }}
          onMouseLeave={(e) => {
            if (canScrollRight) {
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.12)';
              e.currentTarget.style.color = '#ffffff';
            }
          }}
        >
          <ChevronRight size={14} />
        </button>
      )}
    </div>
  );
};
