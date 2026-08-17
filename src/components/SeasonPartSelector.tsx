'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { MovieSeasonPart } from '@/types/movie';

interface SeasonPartSelectorProps {
  currentSlug: string;
  seasons?: MovieSeasonPart[];
  mode?: 'movie' | 'watch'; // 'movie' links to /movie/slug, 'watch' links to /watch/slug/tap-1
}

export const SeasonPartSelector: React.FC<SeasonPartSelectorProps> = ({
  currentSlug,
  seasons,
  mode = 'movie',
}) => {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [canScroll, setCanScroll] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0); // 0% to 100%
  const [thumbWidthPercent, setThumbWidthPercent] = useState(30);

  if (!seasons || seasons.length <= 1) {
    return null;
  }

  // Check if container overflows to show the scroll bar
  const updateScrollState = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const isOverflowing = el.scrollWidth > el.clientWidth + 5;
    setCanScroll(isOverflowing);

    if (isOverflowing) {
      const maxScroll = el.scrollWidth - el.clientWidth;
      const progress = maxScroll > 0 ? el.scrollLeft / maxScroll : 0;
      setScrollProgress(progress);
      const ratio = el.clientWidth / el.scrollWidth;
      setThumbWidthPercent(Math.max(15, Math.min(60, ratio * 100)));
    }
  }, []);

  // Tự động cuộn phần đang chọn vào giữa màn hình
  useEffect(() => {
    if (scrollRef.current) {
      const activeEl = scrollRef.current.querySelector('.active-season-pill') as HTMLElement;
      if (activeEl) {
        activeEl.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'center' });
      }
    }
  }, [currentSlug]);

  // Hỗ trợ cuộn chuột giữa sang ngang tự nhiên
  const handleWheel = (e: React.WheelEvent) => {
    if (scrollRef.current && canScroll) {
      if (Math.abs(e.deltaY) > 0 && Math.abs(e.deltaX) === 0) {
        scrollRef.current.scrollLeft += e.deltaY;
      }
    }
  };

  return (
    <div style={{
      width: '100%',
      marginTop: '12px',
      marginBottom: '16px',
      position: 'relative',
    }}>
      {/* Scrollable Horizontal Pills List */}
      <div
        ref={scrollRef}
        onScroll={updateScrollState}
        onWheel={handleWheel}
        style={{
          display: 'flex',
          gap: '8px',
          overflowX: 'auto',
          paddingBottom: canScroll ? '8px' : '2px',
          scrollbarWidth: 'none',
          WebkitOverflowScrolling: 'touch',
          scrollBehavior: 'smooth',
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
                padding: '9px 18px',
                borderRadius: '8px',
                fontSize: '13.5px',
                fontWeight: isCurrent ? 800 : 600,
                textDecoration: 'none',
                background: '#1c1c1e',
                color: isCurrent ? '#f59e0b' : '#cbd5e1',
                border: 'none',
                boxShadow: 'none',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                transition: 'all 0.18s ease',
                whiteSpace: 'nowrap',
                cursor: 'pointer',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = '#27272a';
                if (!isCurrent) {
                  e.currentTarget.style.color = '#ffffff';
                }
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = '#1c1c1e';
                if (!isCurrent) {
                  e.currentTarget.style.color = '#cbd5e1';
                }
              }}
            >
              <span>{season.name}</span>
            </Link>
          );
        })}
      </div>

      {/* Thanh Scroll Vàng: CHỈ HIỆN KHI CÓ SCROLL THẬT */}
      {canScroll && (
        <div style={{
          width: '100%',
          height: '3px',
          background: 'rgba(255, 255, 255, 0.08)',
          borderRadius: '2px',
          overflow: 'hidden',
          marginTop: '2px',
          position: 'relative',
        }}>
          <div style={{
            position: 'absolute',
            top: 0,
            left: `${scrollProgress * (100 - thumbWidthPercent)}%`,
            width: `${thumbWidthPercent}%`,
            height: '100%',
            background: 'linear-gradient(90deg, #f59e0b, #fbbf24)',
            borderRadius: '2px',
            boxShadow: '0 0 8px rgba(245, 158, 11, 0.8)',
            transition: 'left 0.1s linear',
          }} />
        </div>
      )}
    </div>
  );
};
