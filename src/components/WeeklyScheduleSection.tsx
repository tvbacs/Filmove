'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { Movie } from '@/types/movie';
import { useUser } from '@/context/UserContext';
import { normalizeMovieTitle } from '@/services/movieApi';
import { Calendar, ChevronRight, Clock } from 'lucide-react';

const WEEK_DAYS = [
  { dayIndex: 1, label: 'Thứ 2' },
  { dayIndex: 2, label: 'Thứ 3' },
  { dayIndex: 3, label: 'Thứ 4' },
  { dayIndex: 4, label: 'Thứ 5' },
  { dayIndex: 5, label: 'Thứ 6' },
  { dayIndex: 6, label: 'Thứ 7' },
  { dayIndex: 0, label: 'Chủ Nhật' },
];

export const WeeklyScheduleSection: React.FC = () => {
  const { activeCategory } = useUser();
  // Khởi tạo ngày mặc định ổn định tránh hydration mismatch giữa SSR và Client timezone
  const [selectedDay, setSelectedDay] = useState<number>(1);
  useEffect(() => {
    setSelectedDay(new Date().getDay());
  }, []);
  const [scheduleData, setScheduleData] = useState<Record<number, Movie[]>>({});
  const [isLoading, setIsLoading] = useState(true);
  const scrollRef = React.useRef<HTMLDivElement>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [scrollLeftPos, setScrollLeftPos] = useState(0);

  const [isDragMoved, setIsDragMoved] = useState(false);

  useEffect(() => {
    let isSubscribed = true;
    setIsLoading(true);

    fetch(`/api/schedule?category=${activeCategory}`)
      .then((res) => res.json())
      .then((json) => {
        if (isSubscribed && json.success && json.data) {
          setScheduleData(json.data);
        }
      })
      .catch((err) => console.error('Failed to load schedule:', err))
      .finally(() => {
        if (isSubscribed) setIsLoading(false);
      });

    return () => {
      isSubscribed = false;
    };
  }, [activeCategory]);

  // Cuộn về đầu khi chọn ngày khác
  const handleSelectDay = (dayIndex: number) => {
    setSelectedDay(dayIndex);
    if (scrollRef.current) {
      scrollRef.current.scrollTo({ left: 0, behavior: 'smooth' });
    }
  };

  const handleMouseDown = (e: React.MouseEvent) => {
    if (!scrollRef.current) return;
    setIsDragging(true);
    setIsDragMoved(false);
    setStartX(e.pageX - scrollRef.current.offsetLeft);
    setScrollLeftPos(scrollRef.current.scrollLeft);
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (!isDragging || !scrollRef.current) return;
    const x = e.pageX - scrollRef.current.offsetLeft;
    const walk = (x - startX) * 1.5;
    if (Math.abs(walk) > 6) {
      setIsDragMoved(true);
    }
    scrollRef.current.scrollLeft = scrollLeftPos - walk;
  };

  const handleMouseUpOrLeave = () => {
    setIsDragging(false);
    setTimeout(() => setIsDragMoved(false), 80);
  };

  const handleWheel = (e: React.WheelEvent<HTMLDivElement>) => {
    if (!scrollRef.current) return;
    if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
      scrollRef.current.scrollLeft += e.deltaY;
    }
  };

  const currentDayMovies = scheduleData[selectedDay] || [];

  const sectionTitle =
    activeCategory === 'anime'
      ? 'Lịch Chiếu Anime'
      : activeCategory === 'hh3d'
      ? 'Lịch Chiếu Hoạt Hình 3D'
      : 'Lịch Chiếu Phim';

  return (
    <section id="schedule-section" className="schedule-section" suppressHydrationWarning style={{ marginBottom: '48px', scrollMarginTop: '90px' }}>
      {/* Section Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        flexWrap: 'wrap',
        gap: '12px',
        marginBottom: '16px',
      }}>
        {/* Title */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Calendar size={18} color="#0680FF" />
          <h2 style={{
            fontSize: '16px',
            fontWeight: 800,
            color: '#fff',
            letterSpacing: '0.5px',
            textTransform: 'uppercase',
            margin: 0,
          }}>
            {sectionTitle}
          </h2>
        </div>

        {/* Day Tabs */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          overflowX: 'auto',
          maxWidth: '100%',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
          WebkitOverflowScrolling: 'touch',
          paddingBottom: '2px',
        }}>
          {WEEK_DAYS.map((tab) => {
            const isSelected = selectedDay === tab.dayIndex;
            return (
              <button
                key={tab.dayIndex}
                suppressHydrationWarning
                onClick={() => handleSelectDay(tab.dayIndex)}
                style={{
                  padding: '7px 15px',
                  borderRadius: '4px',
                  fontSize: '13px',
                  fontWeight: isSelected ? 800 : 600,
                  cursor: 'pointer',
                  border: 'none',
                  whiteSpace: 'nowrap',
                  flexShrink: 0,
                  background: 'rgba(255, 255, 255, 0.06)',
                  color: isSelected ? 'var(--primary, #0680FF)' : 'var(--text-primary)',
                  boxShadow: 'none',
                  transition: 'all 0.2s ease',
                }}
              >
                {tab.label}
              </button>
            );
          })}

          <Link
            href="/schedule"
            style={{
              padding: '7px 12px',
              fontSize: '13px',
              fontWeight: 600,
              color: 'var(--text-muted)',
              display: 'flex',
              alignItems: 'center',
              gap: '3px',
              textDecoration: 'none',
              transition: 'color 0.2s',
              marginLeft: '4px',
              whiteSpace: 'nowrap',
              flexShrink: 0,
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = 'var(--primary, #0680FF)')}
            onMouseLeave={(e) => (e.currentTarget.style.color = 'var(--text-muted)')}
          >
            Chi tiết <ChevronRight size={14} />
          </Link>
        </div>
      </div>

      {/* Grid danh sách phim của ngày được chọn - Hỗ trợ scroll ngang mượt mà bằng chuột và vuốt chạm mobile */}
      <div
        ref={scrollRef}
        className="horizontal-scroll-track"
        onMouseDown={handleMouseDown}
        onMouseMove={handleMouseMove}
        onMouseUp={handleMouseUpOrLeave}
        onMouseLeave={handleMouseUpOrLeave}
        onWheel={handleWheel}
        style={{
          display: 'flex',
          gap: '14px',
          overflowX: 'auto',
          paddingBottom: '8px',
          scrollbarWidth: 'none',
          msOverflowStyle: 'none',
          WebkitOverflowScrolling: 'touch',
          cursor: isDragging ? 'grabbing' : 'grab',
          userSelect: isDragging ? 'none' : 'auto',
        }}
      >
        {isLoading && currentDayMovies.length === 0 ? (
          Array.from({ length: 6 }).map((_, idx) => (
            <div
              key={idx}
              style={{
                width: '160px',
                flexShrink: 0,
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
              }}
            >
              <div style={{
                width: '100%',
                aspectRatio: '2 / 2.6',
                borderRadius: 'var(--radius-card)',
                backgroundColor: '#18191d',
                overflow: 'hidden',
              }}>
                <div className="skeleton-shimmer" style={{ width: '100%', height: '100%' }} />
              </div>
              <div className="skeleton-shimmer" style={{ height: '14px', width: '80%', borderRadius: '4px' }} />
              <div className="skeleton-shimmer" style={{ height: '10px', width: '50%', borderRadius: '3px' }} />
            </div>
          ))
        ) : currentDayMovies.length === 0 ? (
          <div style={{
            width: '100%',
            padding: '36px 20px',
            textAlign: 'center',
            background: 'var(--bg-secondary, #18191d)',
            borderRadius: 'var(--radius-card)',
            color: 'var(--text-muted)',
            fontSize: '13px',
          }}>
            Không có phim phát sóng trong ngày này.
          </div>
        ) : (
          currentDayMovies.map((movie) => {
            const timeStr = movie.releaseSchedule?.time || '10:00';
            const epText = movie.currentEpisode ? `Tập mới: Tập ${movie.currentEpisode}` : 'Tập mới cập nhật';

            return (
              <Link
                key={movie.id || movie.slug}
                href={`/movie/${movie.slug}`}
                onClick={(e) => {
                  if (isDragMoved) {
                    e.preventDefault();
                  }
                }}
                style={{
                  width: '160px',
                  flexShrink: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '8px',
                  textDecoration: 'none',
                  position: 'relative',
                  transition: 'transform 0.25s ease',
                }}
                className="trending-card-item"
              >
                {/* Poster Container */}
                <div style={{
                  position: 'relative',
                  width: '100%',
                  aspectRatio: '2 / 2.6',
                  borderRadius: 'var(--radius-card)',
                  overflow: 'hidden',
                  background: '#0c0c0c',
                  boxShadow: '0 4px 14px rgba(0,0,0,0.5)',
                }}>
                  <img
                    src={movie.posterUrl}
                    alt={movie.title}
                    loading="lazy"
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      display: 'block',
                      transition: 'transform 0.3s ease',
                    }}
                    className="trending-poster-img"
                  />

                  {/* Top Badges inside poster */}
                  <div style={{
                    position: 'absolute',
                    top: '6px',
                    left: '6px',
                    right: '6px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    zIndex: 2,
                    pointerEvents: 'none',
                  }}>
                    {/* Time Badge */}
                    <span style={{
                      fontSize: '10px',
                      fontWeight: 700,
                      background: 'rgba(0, 0, 0, 0.75)',
                      color: '#f8fafc',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      backdropFilter: 'blur(4px)',
                      border: '1px solid rgba(255, 255, 255, 0.12)',
                    }}>
                      {timeStr}
                    </span>

                    {/* Category Badge */}
                    <span style={{
                      fontSize: '9.5px',
                      fontWeight: 800,
                      background: 'rgba(0, 0, 0, 0.75)',
                      color: '#ffffff',
                      padding: '2px 6px',
                      borderRadius: '4px',
                      backdropFilter: 'blur(6px)',
                      border: '1px solid rgba(255, 255, 255, 0.2)',
                      letterSpacing: '0.4px',
                      textTransform: 'uppercase',
                    }}>
                      {movie.category === 'hh3d' ? 'HH3D' : 'ANIME'}
                    </span>
                  </div>
                </div>

                {/* Title & Episode info */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '3px' }}>
                  <div style={{
                    fontSize: '13px',
                    fontWeight: 700,
                    color: '#fff',
                    whiteSpace: 'nowrap',
                    overflow: 'hidden',
                    textOverflow: 'ellipsis',
                  }}
                  title={movie.title}
                  >
                    {normalizeMovieTitle(movie.slug, movie.title)}
                  </div>
                  <div style={{
                    fontSize: '11px',
                    color: 'var(--text-muted)',
                  }}>
                    {epText}
                  </div>
                </div>
              </Link>
            );
          })
        )}
      </div>
    </section>
  );
};
