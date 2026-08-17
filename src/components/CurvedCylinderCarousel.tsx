'use client';

import React, { useState, useEffect, useRef, useCallback } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Movie } from '@/types/movie';
import { useUser } from '@/context/UserContext';
import { formatViews, formatMovieTitle } from '@/utils/format';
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

  const hasInteracted = useRef(false);

  const nextSlide = useCallback(() => {
    if (total === 0) return;
    hasInteracted.current = true;
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const prevSlide = useCallback(() => {
    if (total === 0) return;
    hasInteracted.current = true;
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  // Chỉ cuộn dải thẻ ngang khi có chuyển slide chủ động, TUYỆT ĐỐI không chạy khi vừa load/reload trang
  useEffect(() => {
    if (!hasInteracted.current) return;
    if (scrollContainerRef.current && scrollContainerRef.current.children[activeIndex]) {
      const container = scrollContainerRef.current;
      const activeEl = container.children[activeIndex] as HTMLElement;
      if (activeEl) {
        const targetScrollLeft = activeEl.offsetLeft - (container.clientWidth / 2) + (activeEl.clientWidth / 2);
        container.scrollTo({ left: Math.max(0, targetScrollLeft), behavior: 'smooth' });
      }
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
      <div 
        className="carousel-hero-root"
        style={{
          position: 'relative',
          width: '100%',
          minHeight: 'auto',
          marginTop: 0,
          paddingTop: '80px',
          paddingBottom: '20px',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-start',
          background: 'linear-gradient(to bottom, #0d0e14 0%, #07090e 100%)',
        }}
      >
        <div className="container carousel-hero-container" style={{
          width: '100%',
          position: 'relative',
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'flex-start',
          flex: 1,
          gap: '16px',
        }}>
          {/* Top Info Skeleton */}
          <div className="carousel-hero-info" style={{ maxWidth: '620px', width: '100%', display: 'flex', flexDirection: 'column', gap: '10px', paddingTop: '0px' }}>
            {/* Badge */}
            <div className="skeleton-shimmer" style={{ width: '130px', height: '26px', borderRadius: '6px' }} />
            {/* Headline Title */}
            <div className="skeleton-shimmer" style={{ width: '65%', height: '36px', borderRadius: '8px' }} />
            {/* Subtitle / Meta row */}
            <div style={{ display: 'flex', gap: '8px' }}>
              <div className="skeleton-shimmer" style={{ width: '70px', height: '18px', borderRadius: '4px' }} />
              <div className="skeleton-shimmer" style={{ width: '90px', height: '18px', borderRadius: '4px' }} />
            </div>
            {/* Buttons */}
            <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
              <div className="skeleton-shimmer" style={{ width: '105px', height: '34px', borderRadius: '999px' }} />
              <div className="skeleton-shimmer" style={{ width: '90px', height: '34px', borderRadius: '999px' }} />
              <div className="skeleton-shimmer" style={{ width: '34px', height: '34px', borderRadius: '50%' }} />
            </div>
          </div>

          {/* Bottom Cards Row Skeleton */}
          <div style={{ width: '100%', marginTop: '6px' }}>
            <div className="skeleton-shimmer" style={{ width: '180px', height: '16px', borderRadius: '4px', marginBottom: '10px' }} />
            <div className="carousel-scroll-track" style={{ display: 'flex', gap: '16px', overflow: 'hidden', padding: '14px 0' }}>
              {[1, 2, 3, 4, 5, 6, 7].map((n) => (
                <div
                  key={n}
                  className="skeleton-shimmer carousel-card-item"
                  style={{
                    flex: '0 0 220px',
                    height: '310px',
                    borderRadius: '14px',
                    flexShrink: 0,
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
    <div className="carousel-hero-root" style={{
      position: 'relative',
      width: '100%',
      minHeight: 'auto',
      marginTop: 0,
      paddingTop: '80px',
      paddingBottom: '20px',
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'flex-start',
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
      <div className="container carousel-hero-container" style={{
        width: '100%',
        position: 'relative',
        zIndex: 10,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'flex-start',
        flex: 1,
        gap: '16px',
      }}>
        
        {/* ================= TOP / MIDDLE: ACTIVE MOVIE INFO (BÊN TRÁI NHƯ HÌNH MẪU) ================= */}
        <div className="carousel-hero-info" style={{
          maxWidth: '580px',
          paddingTop: '0px',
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
          <h1 className="carousel-hero-title" style={{
            fontSize: 'clamp(26px, 3.8vw, 46px)',
            fontWeight: 900,
            color: '#ffffff',
            textTransform: 'uppercase',
            letterSpacing: '-0.5px',
            lineHeight: 1.18,
            marginBottom: '12px',
            textShadow: '0 4px 20px rgba(0,0,0,0.95)',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}>
            {formatMovieTitle(activeMovie.title)}
          </h1>

          {/* Meta Information: Stars, Rating, Genres (Đã xóa Tập & Lượt xem theo yêu cầu) */}
          <div className="carousel-hero-meta" style={{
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

            {activeMovie.genres && activeMovie.genres.length > 0 && (
              <>
                <span style={{ color: 'rgba(255,255,255,0.3)' }}>•</span>
                <span style={{ color: '#94a3b8' }}>
                  {activeMovie.genres.slice(0, 3).join(', ')}
                </span>
              </>
            )}
          </div>

          {/* Action Buttons (Không Border) */}
          <div className="carousel-hero-actions" style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
            <Link
              href={`/watch/${activeMovie.slug}/tap-${activeMovie.currentEpisode}`}
              className="carousel-btn-watch"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '7px',
                padding: '10px 22px',
                borderRadius: '999px',
                fontSize: '14px',
                fontWeight: 800,
                color: '#000',
                background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                border: 'none',
                boxShadow: '0 0 20px rgba(245, 158, 11, 0.4)',
                transition: 'all 0.2s',
                textDecoration: 'none',
              }}
            >
              <Play size={15} fill="#000" />
              <span>Xem Ngay</span>
            </Link>

            <Link
              href={`/movie/${activeMovie.slug}`}
              className="carousel-btn-detail"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '10px 20px',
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
              <Info size={15} />
              <span>Chi Tiết</span>
            </Link>

            <button
              onClick={() => toggleWatchlist(activeMovie.id)}
              className="carousel-btn-bookmark"
              style={{
                width: '40px',
                height: '40px',
                minWidth: '40px',
                minHeight: '40px',
                maxWidth: '40px',
                maxHeight: '40px',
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
              <Bookmark size={16} fill={isSaved ? '#f59e0b' : 'none'} />
            </button>
          </div>
        </div>

        {/* ================= BOTTOM: SCROLL CAROUSEL (KHÔNG BACKGROUND, KHÔNG BORDER, GIAO DIỆN HOÀN HẢO NHƯ MẪU) ================= */}
        <div style={{
          position: 'relative',
          width: '100%',
          maxWidth: '100%',
          marginTop: '6px',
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
              Top 10 Phim Thịnh Hành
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
              className="carousel-scroll-track"
              onMouseDown={handleTouchStart}
              onMouseMove={handleTouchMove}
              onMouseUp={handleTouchEnd}
              onMouseLeave={handleTouchEnd}
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '16px',
                overflowX: 'auto',
                scrollbarWidth: 'none',
                padding: '30px 20px 36px 20px',
                userSelect: 'none',
                cursor: isDragging ? 'grabbing' : 'grab',
                boxSizing: 'border-box',
              }}
            >
              {effectiveMovies.map((movie, idx) => {
                const isActive = activeIndex === idx;

                return (
                  <div
                    key={`${movie.id}-${idx}`}
                    className={`carousel-card-item ${isActive ? 'active-card' : ''}`}
                    onClick={(e) => {
                      if (Math.abs(dragOffset) > 8) return;
                      router.push(`/movie/${movie.slug}`);
                    }}
                    title={`Xem chi tiết: ${movie.title}`}
                    style={{
                      position: 'relative',
                      flex: '0 0 220px',
                      height: '310px',
                      borderRadius: '14px',
                      overflow: 'hidden',
                      cursor: 'pointer',
                      backgroundImage: `url(${movie.posterUrl})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      transition: 'all 0.3s cubic-bezier(0.2, 0.9, 0.3, 1)',
                      transform: isActive ? 'scale(1.04) translateY(-3px)' : 'scale(1)',
                      transformOrigin: 'center center',
                      border: isActive 
                        ? '2px solid #f59e0b' 
                        : '1px solid rgba(255, 255, 255, 0.08)',
                      boxShadow: isActive 
                        ? '0 10px 26px rgba(0, 0, 0, 0.8), 0 0 16px rgba(245, 158, 11, 0.35)' 
                        : '0 4px 14px rgba(0, 0, 0, 0.55)',
                      zIndex: isActive ? 10 : 2,
                      opacity: isActive ? 1 : 0.82,
                    }}
                  >
                    {/* Top Rank Giant 3D Number */}
                    <div style={{
                      position: 'absolute',
                      top: '0px',
                      left: '6px',
                      zIndex: 7,
                      pointerEvents: 'none',
                      userSelect: 'none',
                    }}>
                      <span
                        className="carousel-card-rank-number"
                        style={{
                          fontSize: '62px',
                          fontWeight: 900,
                          color: '#000000',
                          WebkitTextStroke: '2.5px #ffffff',
                          lineHeight: 1,
                          fontFamily: 'var(--font-display)',
                          fontStyle: 'italic',
                          display: 'inline-block',
                          letterSpacing: '-2px',
                          filter: 'drop-shadow(0 6px 14px rgba(0,0,0,0.98))',
                        }}
                      >
                        {idx + 1}
                      </span>
                    </div>

                    {/* Top Right Category Pill */}
                    <div style={{
                      position: 'absolute',
                      top: '8px',
                      right: '8px',
                      zIndex: 7,
                      pointerEvents: 'none',
                    }}>
                      <span style={{
                        background: 'rgba(0, 0, 0, 0.72)',
                        backdropFilter: 'blur(8px)',
                        color: '#f59e0b',
                        border: '1px solid rgba(245, 158, 11, 0.3)',
                        fontSize: '10px',
                        fontWeight: 800,
                        padding: '2px 7px',
                        borderRadius: '4px',
                        letterSpacing: '0.4px',
                      }}>
                        {movie.category === 'hh3d' ? 'HH3D' : 'ANIME'}
                      </span>
                    </div>

                    {/* Cinema Scrim Gradient (Độ chuyển mờ tự nhiên chuẩn rạp phim, không tạo vệt/hộp ngang) */}
                    <div style={{
                      position: 'absolute',
                      inset: 0,
                      background: 'linear-gradient(180deg, rgba(0, 0, 0, 0) 0%, rgba(0, 0, 0, 0.02) 40%, rgba(0, 0, 0, 0.18) 60%, rgba(0, 0, 0, 0.55) 80%, rgba(0, 0, 0, 0.9) 100%)',
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'flex-end',
                      padding: '14px 12px',
                      zIndex: 3,
                    }}>
                      <h4
                        className="carousel-card-title"
                        style={{
                          fontFamily: 'var(--font-display)',
                          fontSize: '14.5px',
                          fontWeight: 900,
                          color: '#ffffff',
                          letterSpacing: '-0.3px',
                          lineHeight: 1.3,
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          textShadow: '0 2px 8px rgba(0, 0, 0, 1), 0 1px 3px #000000, 0 0 14px rgba(0, 0, 0, 0.9)',
                          marginBottom: '6px',
                          minHeight: '38px',
                          transition: 'color 0.2s ease',
                        }}
                      >
                        {movie.title}
                      </h4>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{
                          fontSize: '11px',
                          color: '#34d399',
                          fontWeight: 800,
                          background: 'rgba(52, 211, 153, 0.16)',
                          padding: '1px 6px',
                          borderRadius: '4px',
                        }}>
                          Tập {movie.currentEpisode}
                        </span>
                        <span style={{ fontSize: '11.5px', color: '#f59e0b', fontWeight: 800, display: 'flex', alignItems: 'center', gap: '3px' }}>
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
          <div 
            className="carousel-dots-wrapper"
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '8px',
              width: '100%',
              marginTop: '8px',
              marginBottom: '0px',
            }}
          >
            {effectiveMovies.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={() => {
                  hasInteracted.current = true;
                  setActiveIndex(i);
                }}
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
