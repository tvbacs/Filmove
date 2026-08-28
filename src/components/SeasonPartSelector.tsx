'use client';

import React, { useRef, useState, useEffect, useCallback } from 'react';
import Link from 'next/link';
import { MovieSeasonPart } from '@/types/movie';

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
  const trackRef = useRef<HTMLDivElement>(null);
  const [canScroll, setCanScroll] = useState(false);
  const [scrollProgress, setScrollProgress] = useState(0);
  const [thumbWidthPercent, setThumbWidthPercent] = useState(30);

  // Mouse Drag to scroll states
  const [isDraggingList, setIsDraggingList] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeftStart, setScrollLeftStart] = useState(0);
  const [hasDragged, setHasDragged] = useState(false);

  // Track dragging state
  const [isDraggingTrack, setIsDraggingTrack] = useState(false);

  if (!seasons || seasons.length <= 1) {
    return null;
  }

  const updateScrollState = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    const isOverflowing = el.scrollWidth > el.clientWidth + 4;
    setCanScroll(isOverflowing);

    if (isOverflowing) {
      const maxScroll = el.scrollWidth - el.clientWidth;
      const progress = maxScroll > 0 ? el.scrollLeft / maxScroll : 0;
      setScrollProgress(Math.max(0, Math.min(1, progress)));
      const ratio = el.clientWidth / el.scrollWidth;
      setThumbWidthPercent(Math.max(18, Math.min(60, ratio * 100)));
    }
  }, []);

  useEffect(() => {
    updateScrollState();
    window.addEventListener('resize', updateScrollState);
    return () => window.removeEventListener('resize', updateScrollState);
  }, [updateScrollState]);

  // Cuộn phần hiện tại vào tầm nhìn trong nội bộ container mà KHÔNG làm trượt trang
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
  }, [currentSlug]);

  // Cuộn bằng chuột giữa
  const handleWheel = (e: React.WheelEvent) => {
    if (scrollRef.current && canScroll) {
      if (Math.abs(e.deltaY) > 0 && Math.abs(e.deltaX) === 0) {
        scrollRef.current.scrollLeft += e.deltaY;
      }
    }
  };

  // Kéo chuột trên danh sách phần (Mouse Drag-to-scroll)
  const handleMouseDownList = (e: React.MouseEvent) => {
    if (!scrollRef.current || !canScroll) return;
    setIsDraggingList(true);
    setHasDragged(false);
    setStartX(e.pageX - scrollRef.current.offsetLeft);
    setScrollLeftStart(scrollRef.current.scrollLeft);
  };

  const handleMouseMoveList = (e: React.MouseEvent) => {
    if (!isDraggingList || !scrollRef.current) return;
    e.preventDefault();
    const x = e.pageX - scrollRef.current.offsetLeft;
    const walk = (x - startX) * 1.5;
    if (Math.abs(walk) > 4) {
      setHasDragged(true);
    }
    scrollRef.current.scrollLeft = scrollLeftStart - walk;
    updateScrollState();
  };

  const handleMouseUpList = () => {
    setIsDraggingList(false);
  };

  // Kéo và click trực tiếp trên thanh cuộn vàng (Track Drag-to-scroll)
  const updateScrollFromTrackEvent = (clientX: number) => {
    const track = trackRef.current;
    const el = scrollRef.current;
    if (!track || !el) return;
    const rect = track.getBoundingClientRect();
    const clickX = clientX - rect.left;
    const percentage = Math.max(0, Math.min(1, clickX / rect.width));
    const maxScroll = el.scrollWidth - el.clientWidth;
    el.scrollLeft = percentage * maxScroll;
    updateScrollState();
  };

  const handleTrackMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDraggingTrack(true);
    updateScrollFromTrackEvent(e.clientX);
  };

  useEffect(() => {
    const handleGlobalMouseMove = (e: MouseEvent) => {
      if (isDraggingTrack) {
        e.preventDefault();
        updateScrollFromTrackEvent(e.clientX);
      }
    };

    const handleGlobalMouseUp = () => {
      if (isDraggingTrack) {
        setIsDraggingTrack(false);
      }
      if (isDraggingList) {
        setIsDraggingList(false);
      }
    };

    if (isDraggingTrack || isDraggingList) {
      window.addEventListener('mousemove', handleGlobalMouseMove);
      window.addEventListener('mouseup', handleGlobalMouseUp);
    }
    return () => {
      window.removeEventListener('mousemove', handleGlobalMouseMove);
      window.removeEventListener('mouseup', handleGlobalMouseUp);
    };
  }, [isDraggingTrack, isDraggingList]);

  return (
    <div style={{
      width: '100%',
      marginTop: '12px',
      marginBottom: '16px',
      position: 'relative',
      userSelect: isDraggingList || isDraggingTrack ? 'none' : 'auto',
    }}>
      {/* Scrollable Horizontal Pills List */}
      <div
        ref={scrollRef}
        onScroll={updateScrollState}
        onWheel={handleWheel}
        onMouseDown={handleMouseDownList}
        onMouseMove={handleMouseMoveList}
        onMouseUp={handleMouseUpList}
        onMouseLeave={handleMouseUpList}
        style={{
          display: 'flex',
          gap: '8px',
          overflowX: 'auto',
          paddingBottom: canScroll ? '8px' : '2px',
          scrollbarWidth: 'none',
          WebkitOverflowScrolling: 'touch',
          cursor: canScroll ? (isDraggingList ? 'grabbing' : 'grab') : 'default',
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
              onClick={(e) => {
                if (hasDragged) {
                  e.preventDefault();
                }
              }}
              style={{
                flexShrink: 0,
                padding: '9px 18px',
                borderRadius: '8px',
                fontSize: '13.5px',
                fontWeight: isCurrent ? 800 : 600,
                textDecoration: 'none',
                background: isCurrent ? 'linear-gradient(135deg, #f59e0b, #d97706)' : 'rgba(255, 255, 255, 0.05)',
                color: isCurrent ? '#000000' : '#cbd5e1',
                border: 'none',
                boxShadow: isCurrent ? '0 0 14px rgba(245, 158, 11, 0.45)' : 'none',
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
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                  e.currentTarget.style.color = '#cbd5e1';
                }
              }}
            >
              <span>{season.name}</span>
            </Link>
          );
        })}
      </div>

      {/* Thanh Scroll Vàng: Hỗ trợ Rê chuột và Kéo cuộn trực tiếp */}
      {canScroll && (
        <div
          ref={trackRef}
          onMouseDown={handleTrackMouseDown}
          style={{
            width: '100%',
            height: '8px',
            background: 'rgba(255, 255, 255, 0.08)',
            borderRadius: '4px',
            overflow: 'hidden',
            marginTop: '2px',
            position: 'relative',
            cursor: 'pointer',
            padding: '1px 0',
          }}
          title='Kéo chuột để cuộn danh sách phần'
        >
          <div style={{
            position: 'absolute',
            top: '1px',
            bottom: '1px',
            left: `${scrollProgress * (100 - thumbWidthPercent)}%`,
            width: `${thumbWidthPercent}%`,
            background: 'linear-gradient(90deg, #f59e0b, #fbbf24)',
            borderRadius: '3px',
            boxShadow: '0 0 10px rgba(245, 158, 11, 0.9)',
            cursor: isDraggingTrack ? 'grabbing' : 'grab',
            transition: isDraggingTrack ? 'none' : 'left 0.08s ease-out',
          }} />
        </div>
      )}
    </div>
  );
};
