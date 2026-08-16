'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Movie } from '@/types/movie';
import { useUser } from '@/context/UserContext';
import { formatViews } from '@/utils/format';
import { 
  Play, 
  Star, 
  ChevronLeft, 
  ChevronRight, 
  Bookmark, 
  Info,
  Flame
} from 'lucide-react';

interface CurvedCylinderCarouselProps {
  movies: Movie[];
  isLoading?: boolean;
}

export const CurvedCylinderCarousel: React.FC<CurvedCylinderCarouselProps> = ({ movies, isLoading = false }) => {
  const router = useRouter();
  const { watchlist, toggleWatchlist } = useUser();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const autoPlayTimerRef = useRef<NodeJS.Timeout | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  const effectiveMovies = React.useMemo(() => {
    if (!movies || movies.length === 0) return [];
    return movies;
  }, [movies]);

  const total = effectiveMovies.length;

  const nextSlide = useCallback(() => {
    if (total === 0) return;
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const prevSlide = useCallback(() => {
    if (total === 0) return;
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  // Cuộn thẻ đang active vào giữa thanh cuộn NGANG (KHÔNG LÀM CUỘN CẢ TRANG WEB)
  useEffect(() => {
    if (scrollContainerRef.current && scrollContainerRef.current.children[activeIndex]) {
      const container = scrollContainerRef.current;
      const activeEl = container.children[activeIndex] as HTMLElement;
      const targetScrollLeft = activeEl.offsetLeft - (container.clientWidth / 2) + (activeEl.clientWidth / 2);
      container.scrollTo({ left: Math.max(0, targetScrollLeft), behavior: 'smooth' });
    }
  }, [activeIndex]);

  // Background Auto Slide (mỗi 5s)
  useEffect(() => {
    if (isDragging || total === 0) return;
    autoPlayTimerRef.current = setInterval(() => {
      nextSlide();
    }, 5000);

    return () => {
      if (autoPlayTimerRef.current) clearInterval(autoPlayTimerRef.current);
    };
  }, [nextSlide, isDragging, total]);

  // Touch & Mouse Drag Handlers
  const handleTouchStart = (e: React.TouchEvent | React.MouseEvent) => {
    setIsDragging(true);
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    setStartX(clientX);
    setDragOffset(0);
  };

  const handleTouchMove = (e: React.TouchEvent | React.MouseEvent) => {
    if (!isDragging) return;
    const clientX = 'touches' in e ? e.touches[0].clientX : (e as React.MouseEvent).clientX;
    const delta = clientX - startX;
    setDragOffset(delta);
  };

  const handleTouchEnd = () => {
    if (!isDragging) return;
    setIsDragging(false);
    if (dragOffset < -40) {
      nextSlide();
    } else if (dragOffset > 40) {
      prevSlide();
    }
    setDragOffset(0);
  };

  if (isLoading || total === 0) {
    return (
      <div style={{
        position: 'relative',
        width: '100%',
        minHeight: '680px',
        marginTop: 0,
        paddingTop: '86px',
        paddingBottom: '24px',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        backgroundColor: '#07090e',
      }}>
        {/* Background Shimmer */}
        <div className="skeleton-shimmer" style={{
          position: 'absolute',
          inset: 0,
          opacity: 0.4,
          pointerEvents: 'none',
        }} />

        <div className="container" style={{
          width: '100%',
          position: 'relative',
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          flex: 1,
          gap: '28px',
        }}>
          {/* Info Skeleton */}
          <div style={{ maxWidth: '650px', paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '14px' }}>
            {/* Badge */}
            <div className="skeleton-shimmer" style={{ width: '130px', height: '26px', borderRadius: '5px' }} />
            {/* Title */}
            <div className="skeleton-shimmer" style={{ width: '75%', height: '44px', borderRadius: '8px' }} />
            {/* Meta line */}
            <div className="skeleton-shimmer" style={{ width: '55%', height: '18px', borderRadius: '4px' }} />
            {/* Description */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              <div className="skeleton-shimmer" style={{ width: '90%', height: '14px', borderRadius: '4px' }} />
              <div className="skeleton-shimmer" style={{ width: '70%', height: '14px', borderRadius: '4px' }} />
            </div>
            {/* Buttons */}
            <div style={{ display: 'flex', gap: '12px', marginTop: '10px' }}>
              <div className="skeleton-shimmer" style={{ width: '130px', height: '42px', borderRadius: '999px' }} />
              <div className="skeleton-shimmer" style={{ width: '110px', height: '42px', borderRadius: '999px' }} />
            </div>
          </div>

          {/* Cards Row Skeleton */}
          <div>
            <div className="skeleton-shimmer" style={{ width: '240px', height: '18px', borderRadius: '4px', marginBottom: '14px' }} />
            <div style={{ display: 'flex', gap: '12px', overflow: 'hidden' }}>
              {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                <div
                  key={n}
                  className="skeleton-shimmer"
                  style={{
                    width: '160px',
                    height: '240px',
                    borderRadius: '10px',
                    flexShrink: 0,
                    backgroundColor: '#121212',
                  }}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  }

  const activeMovie = effectiveMovies[activeIndex] || effectiveMovies[0];
  const isSaved = watchlist.includes(activeMovie.id);

  return (
    <div style={{
      position: 'relative',
      width: '100%',
      minHeight: '680px',
      marginTop: 0,
      paddingTop: '86px',
      paddingBottom: '24px',
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
    }}>
      
      {/* ================= 1. CRISP BACKGROUND BANNER (NO BLUR + MÀU ĐEN NHẸ) ================= */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        backgroundImage: `url(${activeMovie.backdropUrl || activeMovie.posterUrl})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center 25%',
        filter: 'none', // BỎ BLUR THEO YÊU CẦU
        transition: 'background-image 0.6s ease-in-out',
        zIndex: 0,
        pointerEvents: 'none',
      }} />

      {/* Lớp phủ đen nhẹ (Màu đen nhẹ banner để đọc chữ rõ ràng như mẫu) */}
      <div style={{
        position: 'absolute',
        inset: 0,
        background: 'linear-gradient(to right, rgba(8, 11, 18, 0.95) 0%, rgba(8, 11, 18, 0.78) 40%, rgba(8, 11, 18, 0.25) 75%, transparent 100%), linear-gradient(to top, var(--bg-primary) 0%, rgba(8, 11, 18, 0.85) 18%, transparent 65%), linear-gradient(to bottom, rgba(8, 11, 18, 0.75) 0%, transparent 22%)',
        zIndex: 1,
        pointerEvents: 'none',
      }} />

      {/* ================= 2. MAIN CONTAINER ================= */}
      <div className="container" style={{
        width: '100%',
        position: 'relative',
        zIndex: 10,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
        flex: 1,
        gap: '28px',
      }}>
        
        {/* ================= TOP / MIDDLE: ACTIVE MOVIE INFO (BÊN TRÁI NHƯ HÌNH MẪU) ================= */}
        <div style={{
          maxWidth: '650px',
          paddingTop: '16px',
        }}>
          {/* Header Badge: PHIM NỔI BẬT (Background Đỏ, Xóa Border) */}
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '4px 12px',
            borderRadius: '5px',
            background: 'linear-gradient(135deg, #ef4444, #b91c1c)',
            border: 'none',
            boxShadow: '0 2px 12px rgba(239, 68, 68, 0.4)',
            marginBottom: '14px',
          }}>
            <Flame 
              size={15} 
              color="#ffffff" 
              fill="#ffffff" 
              style={{ 
                filter: 'drop-shadow(0 0 4px rgba(255, 255, 255, 0.6))',
                flexShrink: 0,
              }} 
            />
            <span style={{
              fontSize: '13px',
              fontWeight: 800,
              color: '#ffffff',
              textTransform: 'uppercase',
              letterSpacing: '0.4px',
            }}>
              Phim Nổi Bật
            </span>
          </div>

          {/* Large Movie Title (1 dòng) */}
          <h1 style={{
            fontSize: 'clamp(26px, 4vw, 44px)',
            fontWeight: 900,
            color: '#ffffff',
            textTransform: 'uppercase',
            letterSpacing: '-0.5px',
            lineHeight: 1.18,
            marginBottom: '10px',
            textShadow: '0 4px 20px rgba(0,0,0,0.95)',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}>
            {activeMovie.title}
          </h1>

          {/* Meta Information: Original Title, Stars, Rating, Genres, Episode, Views */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '10px',
            fontSize: '13px',
            color: '#cbd5e1',
            marginBottom: '12px',
            flexWrap: 'wrap',
          }}>
            {/* 5-Star Rating Preview */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '2px', color: '#f59e0b' }}>
              {[...Array(5)].map((_, i) => (
                <Star 
                  key={i} 
                  size={14} 
                  fill={i < Math.floor((activeMovie.rating || 9) / 2) ? '#f59e0b' : 'none'} 
                  color="#f59e0b" 
                />
              ))}
              <span style={{ fontWeight: 800, marginLeft: '4px', color: '#f59e0b' }}>
                {activeMovie.rating || '9.8'}
              </span>
            </div>

            <span style={{ color: 'rgba(255,255,255,0.3)' }}>•</span>
            <span style={{ color: '#34d399', fontWeight: 700 }}>
              Tập {activeMovie.currentEpisode}
            </span>

            <span style={{ color: 'rgba(255,255,255,0.3)' }}>•</span>
            <span style={{ color: '#94a3b8' }}>
              {activeMovie.genres.slice(0, 3).join(', ')}
            </span>

            {activeMovie.views > 0 && (
              <>
                <span style={{ color: 'rgba(255,255,255,0.3)' }}>•</span>
                <span style={{ color: '#f59e0b', fontWeight: 700 }}>
                  {formatViews(activeMovie.views)}
                </span>
              </>
            )}
          </div>

          {/* 2 Lines Overview (Tối đa đúng 2 dòng, ẩn trên mobile) */}
          <p 
            className="hero-movie-overview"
            style={{
              fontSize: '14px',
              color: '#cbd5e1',
              lineHeight: 1.55,
              marginBottom: '20px',
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              textShadow: '0 2px 8px rgba(0,0,0,0.8)',
            }}
          >
            {activeMovie.overview}
          </p>

          {/* Action Buttons (Không Border) */}
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap' }}>
            <Link
              href={`/watch/${activeMovie.slug}/tap-${activeMovie.currentEpisode}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '11px 26px',
                borderRadius: '999px',
                fontSize: '14px',
                fontWeight: 800,
                color: '#000',
                background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                border: 'none',
                boxShadow: '0 0 25px rgba(245, 158, 11, 0.45)',
                transition: 'all 0.2s',
                textDecoration: 'none',
              }}
            >
              <Play size={16} fill="#000" />
              <span>Xem Ngay</span>
            </Link>

            <Link
              href={`/movie/${activeMovie.slug}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '11px 22px',
                borderRadius: '999px',
                fontSize: '14px',
                fontWeight: 700,
                color: '#fff',
                background: 'rgba(255, 255, 255, 0.12)',
                border: 'none',
                backdropFilter: 'blur(8px)',
                boxShadow: '0 2px 10px rgba(0,0,0,0.4)',
                transition: 'all 0.2s',
                textDecoration: 'none',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.22)';
                e.currentTarget.style.color = '#f59e0b';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.12)';
                e.currentTarget.style.color = '#fff';
              }}
            >
              <Info size={16} />
              <span>Chi Tiết</span>
            </Link>

            <button
              onClick={() => toggleWatchlist(activeMovie.id)}
              style={{
                width: '42px',
                height: '42px',
                minWidth: '42px',
                minHeight: '42px',
                maxWidth: '42px',
                maxHeight: '42px',
                flexShrink: 0,
                borderRadius: '50%',
                padding: 0,
                boxSizing: 'border-box',
                background: isSaved ? 'rgba(245, 158, 11, 0.3)' : 'rgba(255, 255, 255, 0.12)',
                border: 'none',
                color: isSaved ? '#f59e0b' : '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                backdropFilter: 'blur(8px)',
                boxShadow: '0 2px 10px rgba(0,0,0,0.4)',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => {
                if (!isSaved) {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.22)';
                  e.currentTarget.style.color = '#f59e0b';
                }
              }}
              onMouseLeave={(e) => {
                if (!isSaved) {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.12)';
                  e.currentTarget.style.color = '#fff';
                }
              }}
              title={isSaved ? 'Xóa khỏi thư viện' : 'Lưu vào thư viện'}
            >
              <Bookmark size={17} fill={isSaved ? '#f59e0b' : 'none'} />
            </button>
          </div>
        </div>

        {/* ================= BOTTOM: SCROLL CAROUSEL (KHÔNG BACKGROUND, KHÔNG BORDER, GIAO DIỆN HOÀN HẢO NHƯ MẪU) ================= */}
        <div style={{
          position: 'relative',
          width: '100%',
          maxWidth: '100%',
          marginTop: 'auto',
          background: 'transparent',
          border: 'none',
          padding: 0,
        }}>
          
          {/* Card Scroll Title */}
          <div style={{ marginBottom: '10px' }}>
            <span style={{
              fontSize: '13px',
              fontWeight: 800,
              color: '#94a3b8',
              textTransform: 'uppercase',
              letterSpacing: '0.6px',
            }}>
              Danh Sách Top 10 Phim Thịnh Hành
            </span>
          </div>

          {/* Carousel Track Wrapper with Floating Side Arrows */}
          <div style={{ position: 'relative', width: '100%', maxWidth: '100%' }}>
            
            {/* Floating Left Arrow Button (Nổi ở mép trái của track) */}
            <button
              onClick={prevSlide}
              style={{
                position: 'absolute',
                left: '-14px',
                top: '50%',
                transform: 'translateY(-50%)',
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                background: 'rgba(8, 11, 18, 0.92)',
                border: '1px solid rgba(255, 255, 255, 0.18)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                zIndex: 30,
                boxShadow: '0 4px 18px rgba(0,0,0,0.85)',
                backdropFilter: 'blur(10px)',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'linear-gradient(135deg, #f59e0b, #d97706)';
                e.currentTarget.style.color = '#000';
                e.currentTarget.style.transform = 'translateY(-50%) scale(1.1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(8, 11, 18, 0.92)';
                e.currentTarget.style.color = '#fff';
                e.currentTarget.style.transform = 'translateY(-50%) scale(1)';
              }}
              aria-label="Previous Slide"
              title="Phim trước"
            >
              <ChevronLeft size={20} />
            </button>

            {/* Floating Right Arrow Button (Nổi ở mép phải của track giống hình mẫu Star Wars) */}
            <button
              onClick={nextSlide}
              style={{
                position: 'absolute',
                right: '-14px',
                top: '50%',
                transform: 'translateY(-50%)',
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                background: 'rgba(8, 11, 18, 0.92)',
                border: '1px solid rgba(255, 255, 255, 0.18)',
                color: '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                zIndex: 30,
                boxShadow: '0 4px 18px rgba(0,0,0,0.85)',
                backdropFilter: 'blur(10px)',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'linear-gradient(135deg, #f59e0b, #d97706)';
                e.currentTarget.style.color = '#000';
                e.currentTarget.style.transform = 'translateY(-50%) scale(1.1)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(8, 11, 18, 0.92)';
                e.currentTarget.style.color = '#fff';
                e.currentTarget.style.transform = 'translateY(-50%) scale(1)';
              }}
              aria-label="Next Slide"
              title="Phim tiếp theo"
            >
              <ChevronRight size={20} />
            </button>

            {/* Cards Scroll Track */}
            <div
              ref={scrollContainerRef}
              onMouseDown={handleTouchStart}
              onMouseMove={handleTouchMove}
              onMouseUp={handleTouchEnd}
              onMouseLeave={handleTouchEnd}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
              style={{
                display: 'flex',
                gap: '14px',
                overflowX: 'auto',
                scrollbarWidth: 'none',
                padding: '8px 20px 14px 20px',
                userSelect: 'none',
                cursor: isDragging ? 'grabbing' : 'grab',
                scrollBehavior: 'smooth',
              }}
            >
              {effectiveMovies.map((movie, idx) => {
                const isActive = activeIndex === idx;

                return (
                  <div
                    key={`${movie.id}-${idx}`}
                    className="carousel-card-item"
                    onClick={(e) => {
                      if (Math.abs(dragOffset) > 8) return;
                      router.push(`/movie/${movie.slug}`);
                    }}
                    title={`Xem chi tiết: ${movie.title}`}
                    style={{
                      position: 'relative',
                      flex: '0 0 165px',
                      height: '235px',
                      borderRadius: '12px',
                      overflow: 'hidden',
                      cursor: 'pointer',
                      backgroundImage: `url(${movie.posterUrl})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      transition: 'all 0.3s cubic-bezier(0.2, 0.9, 0.3, 1)',
                      transform: isActive ? 'scale(1.03) translateY(-4px)' : 'scale(0.96)',
                      border: isActive 
                        ? '3px solid #f59e0b' 
                        : '1px solid rgba(255, 255, 255, 0.12)',
                      boxShadow: isActive 
                        ? '0 12px 30px rgba(0, 0, 0, 0.9), 0 0 20px rgba(245, 158, 11, 0.5)' 
                        : '0 6px 16px rgba(0, 0, 0, 0.6)',
                      zIndex: isActive ? 10 : 2,
                      opacity: isActive ? 1 : 0.82,
                    }}
                  >
                    {/* Top Rank Giant Number */}
                    <div style={{
                      position: 'absolute',
                      top: '-2px',
                      left: '4px',
                      zIndex: 7,
                      pointerEvents: 'none',
                      userSelect: 'none',
                    }}>
                      <span style={{
                        fontSize: '54px',
                        fontWeight: 900,
                        color: '#000000',
                        WebkitTextStroke: '2px #ffffff',
                        lineHeight: 1,
                        fontFamily: 'var(--font-display)',
                        fontStyle: 'italic',
                        display: 'inline-block',
                        letterSpacing: '-2px',
                        filter: 'drop-shadow(0 4px 12px rgba(0,0,0,0.98))',
                      }}>
                        {idx + 1}
                      </span>
                    </div>

                    {/* Full Card Soft Translucent Hover Overlay with "Xem Chi Tiết" Button */}
                    <div
                      className="carousel-card-hover-overlay"
                      style={{
                        position: 'absolute',
                        inset: 0,
                        background: 'rgba(0, 0, 0, 0.45)',
                        backdropFilter: 'blur(3px)',
                        display: 'flex',
                        flexDirection: 'column',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '8px',
                        padding: '12px',
                        zIndex: 6,
                        opacity: 0,
                        transition: 'opacity 0.2s ease',
                        textAlign: 'center',
                      }}
                    >
                      <div style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: '50%',
                        background: 'rgba(255, 255, 255, 0.18)',
                        border: '1px solid rgba(255, 255, 255, 0.3)',
                        backdropFilter: 'blur(8px)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        boxShadow: '0 4px 14px rgba(0,0,0,0.4)',
                      }}>
                        <Info size={18} color="#fff" />
                      </div>

                      <span style={{
                        fontSize: '11.5px',
                        fontWeight: 700,
                        color: '#fff',
                        background: 'rgba(0, 0, 0, 0.65)',
                        border: '1px solid rgba(255, 255, 255, 0.2)',
                        padding: '5px 12px',
                        borderRadius: '999px',
                        backdropFilter: 'blur(8px)',
                        boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
                        whiteSpace: 'nowrap',
                      }}>
                        Xem Chi Tiết
                      </span>
                    </div>

                    {/* Gradient Shadow Overlay for Normal State */}
                    <div style={{
                      position: 'absolute',
                      inset: 0,
                      background: isActive 
                        ? 'linear-gradient(to top, rgba(0, 0, 0, 0.95) 0%, rgba(0, 0, 0, 0.25) 50%, transparent 100%)'
                        : 'linear-gradient(to top, rgba(0, 0, 0, 0.85) 0%, rgba(0, 0, 0, 0.2) 60%, transparent 100%)',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'flex-end',
                      padding: '12px',
                      zIndex: 3,
                    }}>
                      <h4 style={{
                        fontSize: '13px',
                        fontWeight: 800,
                        color: '#fff',
                        lineHeight: 1.3,
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        textShadow: '0 2px 8px rgba(0,0,0,0.95)',
                        marginBottom: '4px',
                        minHeight: '34px',
                      }}>
                        {movie.title}
                      </h4>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '11px', color: '#34d399', fontWeight: 700 }}>
                          Tập {movie.currentEpisode}
                        </span>
                        <span style={{ fontSize: '11px', color: '#f59e0b', fontWeight: 700 }}>
                          ⭐ {movie.rating || '9.8'}
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Indicator Dots Căn Giữa Hoàn Hảo */}
          <div style={{
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            gap: '8px',
            width: '100%',
            marginTop: '14px',
            marginBottom: '4px',
          }}>
            {effectiveMovies.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => setActiveIndex(i)}
                style={{
                  width: activeIndex === i ? '24px' : '8px',
                  height: '8px',
                  minHeight: '8px',
                  maxHeight: '8px',
                  minWidth: activeIndex === i ? '24px' : '8px',
                  maxWidth: activeIndex === i ? '24px' : '8px',
                  borderRadius: '999px',
                  background: activeIndex === i ? '#f59e0b' : 'rgba(255, 255, 255, 0.25)',
                  boxShadow: activeIndex === i ? '0 0 10px rgba(245, 158, 11, 0.8)' : 'none',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  border: 'none',
                  outline: 'none',
                  padding: 0,
                  margin: 0,
                  cursor: 'pointer',
                  flexShrink: 0,
                  display: 'inline-block',
                  appearance: 'none',
                  WebkitAppearance: 'none',
                  boxSizing: 'border-box',
                }}
                aria-label={`Slide ${i + 1}`}
              />
            ))}
          </div>

        </div>

      </div>
    </div>
  );
};
