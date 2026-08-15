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
  Flame,
  Clock
} from 'lucide-react';

interface CurvedCylinderCarouselProps {
  movies: Movie[];
}

export const CurvedCylinderCarousel: React.FC<CurvedCylinderCarouselProps> = ({ movies }) => {
  const router = useRouter();
  const { watchlist, toggleWatchlist } = useUser();
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [startX, setStartX] = useState(0);
  const [dragOffset, setDragOffset] = useState(0);
  const autoPlayTimerRef = useRef<NodeJS.Timeout | null>(null);

  // Đảm bảo luôn có đủ ít nhất 8-10 cards để vòng xoay 3D cong tròn mượt mà cả 2 phía
  const effectiveMovies = React.useMemo(() => {
    if (!movies || movies.length === 0) return [];
    let list = [...movies];
    if (list.length < 8) {
      while (list.length < 8) {
        list = [...list, ...movies];
      }
    }
    return list;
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

  // Background Auto Scroll (smoothly every 3.8s)
  useEffect(() => {
    if (isDragging || total === 0) return;
    autoPlayTimerRef.current = setInterval(() => {
      nextSlide();
    }, 3800);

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
    if (dragOffset < -50) {
      nextSlide();
    } else if (dragOffset > 50) {
      prevSlide();
    }
    setDragOffset(0);
  };

  if (total === 0) return null;

  const activeMovie = effectiveMovies[activeIndex] || effectiveMovies[0];
  const isSaved = watchlist.includes(activeMovie.id);

  return (
    <div style={{ position: 'relative', width: '100%', overflow: 'hidden', paddingTop: '16px' }}>
      
      {/* Blurred Atmosphere Backdrop */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '520px',
        backgroundImage: `url(${activeMovie.backdropUrl || activeMovie.posterUrl})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center 20%',
        filter: 'blur(16px) brightness(0.38)',
        transform: 'scale(1.05)',
        transition: 'background-image 0.8s ease-in-out',
        zIndex: 0,
        pointerEvents: 'none',
      }} />

      {/* Top Ambient Glow Gradient */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        height: '520px',
        background: 'linear-gradient(to bottom, rgba(8, 11, 18, 0.2) 0%, rgba(8, 11, 18, 0.75) 80%, var(--bg-primary) 100%)',
        zIndex: 1,
        pointerEvents: 'none',
      }} />

      <div className="container" style={{ position: 'relative', zIndex: 10 }}>
        
        {/* Header Ribbon: PHIM NỔI BẬT với icon lửa đỏ và background */}
        <div style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          marginBottom: '16px',
        }}>
          <div style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '6px',
            padding: '4px 12px',
            borderRadius: '5px',
            background: 'linear-gradient(135deg, #ef4444, #b91c1c)',
            border: 'none',
            boxShadow: '0 2px 12px rgba(239, 68, 68, 0.4)',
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
            <h2 style={{
              fontSize: '13px',
              fontWeight: 800,
              color: '#ffffff',
              textTransform: 'uppercase',
              letterSpacing: '0.4px',
              margin: 0,
            }}>
              Phim Nổi Bật
            </h2>
          </div>
        </div>

        {/* ================= 3D CURVED CYLINDER STAGE ================= */}
        <div
          onMouseDown={handleTouchStart}
          onMouseMove={handleTouchMove}
          onMouseUp={handleTouchEnd}
          onMouseLeave={handleTouchEnd}
          onTouchStart={handleTouchStart}
          onTouchMove={handleTouchMove}
          onTouchEnd={handleTouchEnd}
          style={{
            position: 'relative',
            width: '100%',
            height: '375px',
            perspective: '1300px',
            perspectiveOrigin: '50% 50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: isDragging ? 'grabbing' : 'grab',
            userSelect: 'none',
          }}
        >
          {/* Curved Cylinder Card Ring */}
          <div style={{
            position: 'relative',
            width: '100%',
            height: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transformStyle: 'preserve-3d',
          }}>
            {effectiveMovies.map((movie, idx) => {
              // Calculate circular offset relative to activeIndex (-total/2 to +total/2)
              let offset = idx - activeIndex;
              if (offset > total / 2) offset -= total;
              if (offset < -total / 2) offset += total;

              // Only render visible items within reach (-4 to +4)
              if (Math.abs(offset) > 4) return null;

              const isCenter = offset === 0;
              const absOffset = Math.abs(offset);

              // 3D Geometry: Cylindrical Rotation, Translate X & Z Depth
              const rotateYAngle = offset * -15;
              const translateXVal = offset * 205 + (isDragging ? dragOffset * 0.4 : 0);
              const translateZVal = -absOffset * 55;
              const scaleVal = Math.max(0.72, 1 - absOffset * 0.07);
              const zIndexVal = 40 - absOffset * 4;
              const opacityVal = Math.max(0.3, 1 - absOffset * 0.17);

              return (
                <div
                  key={`${movie.id}-${idx}`}
                  onClick={(e) => {
                    // Nếu đang kéo vuốt mạnh thì không kích hoạt click
                    if (Math.abs(dragOffset) > 8) return;
                    
                    if (offset !== 0) {
                      e.preventDefault();
                      e.stopPropagation();
                      setActiveIndex(idx);
                    } else {
                      // Nhấp trực tiếp vào thẻ đang ở chính giữa -> chuyển thẳng vào trang chi tiết phim
                      router.push(`/movie/${movie.slug}`);
                    }
                  }}
                  title={isCenter ? `Xem chi tiết phim: ${movie.title}` : `Xoay đến phim: ${movie.title}`}
                  style={{
                    position: 'absolute',
                    width: '230px',
                    height: '335px',
                    borderRadius: '18px',
                    overflow: 'hidden',
                    cursor: 'pointer',
                    transform: `translateX(${translateXVal}px) translateZ(${translateZVal}px) rotateY(${rotateYAngle}deg) scale(${scaleVal})`,
                    transformStyle: 'preserve-3d',
                    transition: isDragging ? 'none' : 'transform 0.6s cubic-bezier(0.2, 0.9, 0.3, 1), opacity 0.6s ease',
                    zIndex: zIndexVal,
                    opacity: opacityVal,
                    boxShadow: isCenter 
                      ? '0 20px 50px rgba(0, 0, 0, 0.95), 0 0 35px rgba(245, 158, 11, 0.5)' 
                      : '0 10px 28px rgba(0, 0, 0, 0.75)',
                    border: isCenter 
                      ? '3px solid #f59e0b'
                      : '1px solid rgba(255, 255, 255, 0.15)',
                    backgroundImage: `url(${movie.posterUrl})`,
                    backgroundSize: 'cover',
                    backgroundPosition: 'center',
                  }}
                >
                  {/* Top Rank Badge & Category */}
                  <div style={{
                    position: 'absolute',
                    top: '10px',
                    left: '10px',
                    right: '10px',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    zIndex: 2,
                  }}>
                    <span style={{
                      fontSize: '12px',
                      fontWeight: 900,
                      padding: '3px 8px',
                      borderRadius: '6px',
                      background: idx === 0 ? '#ffd700' : idx === 1 ? '#cbd5e1' : idx === 2 ? '#f97316' : 'rgba(0,0,0,0.75)',
                      color: idx === 0 || idx === 1 || idx === 2 ? '#000' : '#fff',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.6)',
                    }}>
                      #{idx + 1}
                    </span>

                    <span style={{
                      fontSize: '10px',
                      fontWeight: 800,
                      padding: '3px 7px',
                      borderRadius: '5px',
                      background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                      color: '#000',
                    }}>
                      {movie.category === 'hh3d' ? 'HH3D' : 'ANIME'}
                    </span>
                  </div>

                  {/* Gradient Shadow Overlay */}
                  <div style={{
                    position: 'absolute',
                    inset: 0,
                    background: isCenter 
                      ? 'linear-gradient(to top, rgba(0, 0, 0, 0.95) 0%, rgba(0, 0, 0, 0.25) 50%, transparent 100%)'
                      : 'rgba(0, 0, 0, 0.62)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'flex-end',
                    padding: '16px',
                    transition: 'background 0.3s ease',
                  }}>
                    <h4 style={{
                      fontSize: '15px',
                      fontWeight: 800,
                      color: '#fff',
                      lineHeight: 1.3,
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                      textShadow: '0 2px 10px rgba(0,0,0,0.95)',
                    }}>
                      {movie.title}
                    </h4>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px' }}>
                      <span style={{ fontSize: '12px', color: '#34d399', fontWeight: 700 }}>
                        Tập {movie.currentEpisode}
                      </span>
                      <span style={{ fontSize: '11px', color: '#f59e0b', fontWeight: 700 }}>
                        ⭐ {movie.rating}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Left Arrow Button (Không Border) */}
          <button
            onClick={prevSlide}
            style={{
              position: 'absolute',
              left: '10px',
              width: '46px',
              height: '46px',
              borderRadius: '50%',
              background: '#121212',
              border: 'none',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 50,
              boxShadow: '0 4px 20px rgba(0,0,0,0.8)',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = '#1a1a1a';
              e.currentTarget.style.transform = 'scale(1.08)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = '#121212';
              e.currentTarget.style.transform = 'scale(1)';
            }}
            aria-label="Previous Slide"
          >
            <ChevronLeft size={24} color="#f59e0b" />
          </button>

          {/* Right Arrow Button (Không Border) */}
          <button
            onClick={nextSlide}
            style={{
              position: 'absolute',
              right: '10px',
              width: '46px',
              height: '46px',
              borderRadius: '50%',
              background: '#121212',
              border: 'none',
              color: '#fff',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              zIndex: 50,
              boxShadow: '0 4px 20px rgba(0,0,0,0.8)',
              cursor: 'pointer',
              transition: 'all 0.2s',
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = '#1a1a1a';
              e.currentTarget.style.transform = 'scale(1.08)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = '#121212';
              e.currentTarget.style.transform = 'scale(1)';
            }}
            aria-label="Next Slide"
          >
            <ChevronRight size={24} color="#f59e0b" />
          </button>
        </div>

        {/* Active Movie Showcase Information Below Cylinder */}
        <div style={{
          textAlign: 'center',
          maxWidth: '700px',
          margin: '22px auto 0 auto',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
        }}>
          {/* Title */}
          <h2 style={{
            fontSize: 'clamp(22px, 3.5vw, 30px)',
            fontWeight: 900,
            color: '#fff',
            textTransform: 'uppercase',
            letterSpacing: '-0.5px',
            lineHeight: 1.2,
            marginBottom: '6px',
            textShadow: '0 2px 12px rgba(0,0,0,0.8)',
          }}>
            {activeMovie.title}
          </h2>

          {/* Meta & Genres */}
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '12px',
            fontSize: '13px',
            color: 'var(--text-muted)',
            marginBottom: '10px',
            flexWrap: 'wrap',
          }}>
            <span style={{ color: '#f59e0b', fontWeight: 700 }}>
              {activeMovie.originalTitle}
            </span>
            <span>•</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '3px', color: '#f59e0b', fontWeight: 800 }}>
              <Star size={14} fill="#f59e0b" />
              <span>{activeMovie.rating}</span>
            </div>
            <span>•</span>
            <span>{activeMovie.genres.slice(0, 3).join(', ')}</span>
            <span>•</span>
            <span style={{ color: '#34d399', fontWeight: 700 }}>
              Tập {activeMovie.currentEpisode}
            </span>
            {activeMovie.views > 0 && (
              <>
                <span>•</span>
                <span style={{ color: '#f59e0b', fontWeight: 700 }}>
                  {formatViews(activeMovie.views)}
                </span>
              </>
            )}
          </div>

          {/* 2-Line Overview */}
          <p style={{
            fontSize: '14px',
            color: '#cbd5e1',
            lineHeight: 1.5,
            marginBottom: '18px',
            display: '-webkit-box',
            WebkitLineClamp: 2,
            WebkitBoxOrient: 'vertical',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            maxWidth: '600px',
          }}>
            {activeMovie.overview}
          </p>

          {/* Quick Action Buttons (Không Border) */}
          <div style={{ display: 'flex', gap: '12px', alignItems: 'center', flexWrap: 'wrap', justifyContent: 'center' }}>
            <Link
              href={`/watch/${activeMovie.slug}/tap-${activeMovie.currentEpisode}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '8px',
                padding: '11px 28px',
                borderRadius: '999px',
                fontSize: '14px',
                fontWeight: 800,
                color: '#000',
                background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                border: 'none',
                boxShadow: '0 0 25px rgba(245, 158, 11, 0.45)',
                transition: 'all 0.2s',
              }}
            >
              <Play size={16} fill="#000" />
              <span>Xem Ngay Tập {activeMovie.currentEpisode}</span>
            </Link>

            {/* Nút Chi Tiết (Không Border) */}
            <Link
              href={`/movie/${activeMovie.slug}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '11px 24px',
                borderRadius: '999px',
                fontSize: '14px',
                fontWeight: 700,
                color: '#fff',
                background: 'rgba(255, 255, 255, 0.08)',
                border: 'none',
                boxShadow: '0 2px 10px rgba(0,0,0,0.4)',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)';
                e.currentTarget.style.color = '#f59e0b';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                e.currentTarget.style.color = '#fff';
              }}
            >
              <Info size={16} />
              <span>Chi Tiết</span>
            </Link>

            {/* Nút Bookmark (Không Border) */}
            <button
              onClick={() => toggleWatchlist(activeMovie.id)}
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '50%',
                background: isSaved ? 'rgba(245, 158, 11, 0.25)' : 'rgba(255, 255, 255, 0.08)',
                border: 'none',
                color: isSaved ? '#f59e0b' : '#fff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                boxShadow: '0 2px 10px rgba(0,0,0,0.4)',
                transition: 'all 0.2s',
              }}
              onMouseEnter={(e) => {
                if (!isSaved) {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)';
                  e.currentTarget.style.color = '#f59e0b';
                }
              }}
              onMouseLeave={(e) => {
                if (!isSaved) {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                  e.currentTarget.style.color = '#fff';
                }
              }}
              title={isSaved ? 'Xóa khỏi thư viện' : 'Lưu vào thư viện'}
            >
              <Bookmark size={17} fill={isSaved ? '#f59e0b' : 'none'} />
            </button>
          </div>

          {/* Indicator Dots */}
          <div style={{ display: 'flex', gap: '6px', marginTop: '20px' }}>
            {movies.map((_, i) => (
              <button
                key={i}
                onClick={() => setActiveIndex(i)}
                style={{
                  width: activeIndex === i ? '24px' : '7px',
                  height: '7px',
                  borderRadius: '999px',
                  background: activeIndex === i ? '#f59e0b' : 'rgba(255, 255, 255, 0.25)',
                  boxShadow: activeIndex === i ? '0 0 10px rgba(245, 158, 11, 0.6)' : 'none',
                  transition: 'all 0.3s ease',
                  border: 'none',
                  padding: 0,
                  cursor: 'pointer',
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
