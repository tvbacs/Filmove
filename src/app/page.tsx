'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useUser } from '@/context/UserContext';
import { CurvedCylinderCarousel } from '@/components/CurvedCylinderCarousel';
import { MovieCard, SkeletonMovieCard } from '@/components/MovieCard';
import { UpcomingMoviesSection } from '@/components/UpcomingMoviesSection';
import { Movie } from '@/types/movie';
import { getMoviesByCategory } from '@/data/movies';

import { 
  Flame, 
  History, 
  Play, 
  ChevronLeft, 
  ChevronRight, 
  Layers, 
  ArrowUpDown, 
  Eye, 
  Clock,
  Sparkles
} from 'lucide-react';

export const dynamic = 'force-dynamic';

export default function HomePage() {
  const { activeCategory, watchHistory, isLoggedIn, userProfile } = useUser();
  const [currentPage, setCurrentPage] = useState(1);
  const [popularMovies, setPopularMovies] = useState<Movie[]>([]);
  const [carouselMovies, setCarouselMovies] = useState<Movie[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isCarouselLoading, setIsCarouselLoading] = useState(true);
  const [isMounted, setIsMounted] = useState(false);
  const popularSectionRef = useRef<HTMLDivElement>(null);
  const historyScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setIsMounted(true);
    if (typeof window !== 'undefined') {
      if ('scrollRestoration' in window.history) {
        window.history.scrollRestoration = 'manual';
      }
      // Chỉ scroll lên đỉnh nếu không phải đang redirect từ OAuth (Google login)
      const isOAuthCallback = window.location.hash.includes('access_token') ||
        window.location.search.includes('code=') ||
        window.location.search.includes('error=');
      if (!isOAuthCallback && window.scrollY < 80) {
        window.scrollTo(0, 0);
      }
    }
  }, []);

  // 1. Reset về trang 1 khi chuyển đổi Thể loại (Tất cả / HH3D / Anime)
  useEffect(() => {
    setCurrentPage(1);
  }, [activeCategory]);

  // 2. Fetch danh sách Top 10 Siêu Phẩm Hot Nhất cho 3D Carousel
  useEffect(() => {
    let isSubscribed = true;
    setIsCarouselLoading(true);

    // Timeout 12s để tránh loading vô hạn trên mobile chậm
    const timeoutId = setTimeout(() => {
      if (isSubscribed) setIsCarouselLoading(false);
    }, 12000);

    fetch(`/api/movies?featured=true&category=${activeCategory}&limit=10`)
      .then((res) => res.json())
      .then((json) => {
        if (isSubscribed && json.success && Array.isArray(json.movies) && json.movies.length > 0) {
          setCarouselMovies(json.movies);
        }
      })
      .catch((err) => console.error('Failed to load carousel API:', err))
      .finally(() => {
        clearTimeout(timeoutId);
        if (isSubscribed) setIsCarouselLoading(false);
      });

    return () => {
      isSubscribed = false;
      clearTimeout(timeoutId);
    };
  }, [activeCategory]);

  // 3. Fetch danh sách Phim Phổ Biến (10 phim thật / trang)
  useEffect(() => {
    let isSubscribed = true;
    setIsLoading(true);

    fetch(`/api/movies?category=${activeCategory}&page=${currentPage}&limit=30`)
      .then((res) => res.json())
      .then((json) => {
        if (isSubscribed && json.success && Array.isArray(json.movies)) {
          setPopularMovies(json.movies);
          if (json.totalPages) setTotalPages(Math.min(20, json.totalPages));
          if (json.totalItems) setTotalItems(json.totalItems);
        }
      })
      .catch((err) => console.error('Failed to load popular movies API:', err))
      .finally(() => {
        if (isSubscribed) setIsLoading(false);
      });

    return () => {
      isSubscribed = false;
    };
  }, [activeCategory, currentPage]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    if (popularSectionRef.current) {
      popularSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const scrollHistory = (direction: 'left' | 'right') => {
    if (historyScrollRef.current) {
      const scrollAmount = direction === 'left' ? -350 : 350;
      historyScrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  return (
    <div>
      {/* 1. 3D Curved Cylinder Carousel */}
      <CurvedCylinderCarousel
        movies={carouselMovies}
        isLoading={isCarouselLoading && carouselMovies.length === 0}
      />

      <div className="container home-main-container" style={{ marginTop: '24px' }}>
        
        {/* ================= KHỐI HOAN NGHÊNH ================= */}
        <section
          className="welcome-banner-section"
          style={{ marginBottom: '28px', width: '100%', visibility: isMounted ? 'visible' : 'hidden' }}
        >
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '16px',
              padding: '16px 22px',
              borderRadius: '14px',
              background: 'linear-gradient(135deg, rgba(245, 158, 11, 0.08) 0%, rgba(8, 11, 18, 0.6) 100%)',
              backdropFilter: 'blur(8px)',
              position: 'relative',
              overflow: 'hidden',
            }}>
              {/* Glow accent */}
              <div style={{
                position: 'absolute',
                left: 0,
                top: 0,
                bottom: 0,
                width: '3px',
                background: 'linear-gradient(to bottom, #f59e0b, #d97706)',
                borderRadius: '3px 0 0 3px',
              }} />

              {/* Logo Filmove */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/logof.png"
                alt="Filmove"
                style={{
                  width: '48px',
                  height: '48px',
                  objectFit: 'contain',
                  flexShrink: 0,
                }}
              />

              {/* Nội dung chào */}
              <div style={{ flex: 1, minWidth: 0 }}>
                {isLoggedIn ? (
                  <>
                    <p style={{
                      fontSize: 'clamp(13px, 3vw, 15px)',
                      fontWeight: 800,
                      color: '#f59e0b',
                      marginBottom: '4px',
                      fontFamily: 'var(--font-display)',
                      letterSpacing: '0.2px',
                    }}>
                      Chào Mừng Trở Lại, {userProfile.nickname || userProfile.username || 'Đạo Hữu'}!
                    </p>
                    <p style={{
                      fontSize: 'clamp(11px, 2.5vw, 13px)',
                      color: '#94a3b8',
                      lineHeight: 1.5,
                    }}>
                      Chúc bạn có những giây phút xem phim thư giãn và vui vẻ! Đừng quên điểm danh nhận Tu Vi EXP mỗi ngày nhé.
                    </p>
                  </>
                ) : (
                  <>
                    <p style={{
                      fontSize: 'clamp(13px, 3vw, 15px)',
                      fontWeight: 800,
                      color: '#f59e0b',
                      marginBottom: '4px',
                      fontFamily: 'var(--font-display)',
                      letterSpacing: '0.2px',
                    }}>
                      Chào Mừng Bạn Đến Với Filmove!
                    </p>
                    <p style={{
                      fontSize: 'clamp(11px, 2.5vw, 13px)',
                      color: '#94a3b8',
                      lineHeight: 1.5,
                    }}>
                      <Link href="/auth/login" style={{ color: '#34d399', fontWeight: 700, textDecoration: 'none' }}>
                        Đăng Nhập
                      </Link>
                      {' '}để lưu phim yêu thích, theo dõi lịch sử xem và trải nghiệm đầy đủ tính năng. Chưa có tài khoản?{' '}
                      <Link href="/auth/register" style={{ color: '#f59e0b', fontWeight: 700, textDecoration: 'none' }}>
                        Đăng Ký Miễn Phí
                      </Link>
                    </p>
                  </>
                )}
              </div>
            </div>
          </section>

        {/* ================= KHỐI TIẾP TỤC XEM (HIỂN THỊ KHI CÓ LỊCH SỬ XEM DÙ ĐÃ HOẶC CHƯA ĐĂNG NHẬP) ================= */}
        {isMounted && watchHistory.length > 0 && (
          <section style={{ marginBottom: '44px', width: '100%' }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              marginBottom: '16px',
              borderBottom: '1px solid rgba(255,255,255,0.08)',
              paddingBottom: '12px',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', minWidth: 0 }}>
                <div style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '6px',
                  background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 0 10px rgba(245, 158, 11, 0.4)',
                  flexShrink: 0,
                }}>
                  <History size={16} color="#000" />
                </div>
                <h2 style={{ fontSize: 'clamp(14px, 3.5vw, 18px)', fontWeight: 800, color: '#fff', textTransform: 'uppercase', letterSpacing: '0.5px', whiteSpace: 'nowrap' }}>
                  Tiếp Tục Xem ({watchHistory.length})
                </h2>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                {/* Scroll controls */}
                <div className="desktop-only-icon" style={{ gap: '6px' }}>
                  <button
                    onClick={() => scrollHistory('left')}
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      background: '#121212',
                      border: 'none',
                      color: '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
                      transition: 'all 0.2s',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = '#1a1a1a';
                      e.currentTarget.style.color = '#f59e0b';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = '#121212';
                      e.currentTarget.style.color = '#fff';
                    }}
                    title="Cuộn sang trái"
                  >
                    <ChevronLeft size={16} />
                  </button>
                  <button
                    onClick={() => scrollHistory('right')}
                    style={{
                      width: '32px',
                      height: '32px',
                      borderRadius: '50%',
                      background: '#121212',
                      border: 'none',
                      color: '#fff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer',
                      boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
                      transition: 'all 0.2s',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = '#1a1a1a';
                      e.currentTarget.style.color = '#f59e0b';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = '#121212';
                      e.currentTarget.style.color = '#fff';
                    }}
                    title="Cuộn sang phải"
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>

                {/* Nút Xem Tất Cả Lịch Sử */}
                <Link
                  href="/history"
                  style={{
                    fontSize: '12px',
                    color: '#f59e0b',
                    fontWeight: 700,
                    padding: '6px 14px',
                    borderRadius: '999px',
                    background: 'rgba(245, 158, 11, 0.15)',
                    border: 'none',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
                    transition: 'all 0.2s',
                    display: 'inline-flex',
                    alignItems: 'center',
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
                    textDecoration: 'none',
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(245, 158, 11, 0.25)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(245, 158, 11, 0.15)';
                  }}
                >
                  Xem Tất Cả
                </Link>
              </div>
            </div>

            {/* Full-width scrollable container */}
            <div
              ref={historyScrollRef}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '16px',
                overflowX: 'auto',
                paddingTop: '6px',
                paddingBottom: '14px',
                scrollbarWidth: 'none',
              }}
            >
              {watchHistory.map((item) => {
                const percent = Math.min(100, Math.round((item.currentTimeSeconds / (item.durationSeconds || 1)) * 100));
                const currentMinutes = Math.floor(item.currentTimeSeconds / 60);
                const totalMinutes = Math.floor((item.durationSeconds || 0) / 60);
                const secs = item.currentTimeSeconds % 60;

                return (
                  <Link
                    key={`${item.movieId}-${item.episodeNumber}`}
                    href={`/watch/${item.movieSlug}/tap-${item.episodeNumber}`}
                    className="history-scroll-card"
                    style={{
                      flexShrink: 0,
                      width: '300px',
                      background: 'linear-gradient(135deg, rgba(22, 22, 28, 0.95), rgba(12, 12, 16, 0.98))',
                      border: 'none',
                      borderRadius: '12px',
                      padding: '10px 12px',
                      display: 'flex',
                      gap: '12px',
                      alignItems: 'center',
                      boxShadow: '0 8px 24px rgba(0, 0, 0, 0.7)',
                      transition: 'transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.25s ease',
                      boxSizing: 'border-box',
                      textDecoration: 'none',
                      cursor: 'pointer',
                    }}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-4px)';
                      e.currentTarget.style.boxShadow = '0 16px 36px rgba(0, 0, 0, 0.95), 0 0 20px rgba(245, 158, 11, 0.18)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)';
                      e.currentTarget.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.7)';
                    }}
                  >
                    {/* Thumbnail Poster Nhỏ Gọn & Sắc Nét */}
                    <div
                      className="history-scroll-thumb"
                      style={{
                        width: '64px',
                        height: '88px',
                        borderRadius: '8px',
                        flexShrink: 0,
                        position: 'relative',
                        overflow: 'hidden',
                        border: 'none',
                        backgroundColor: '#181818',
                        boxShadow: '0 4px 14px rgba(0, 0, 0, 0.6)',
                      }}
                    >
                      <img
                        src={item.posterUrl}
                        alt={item.movieTitle}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          display: 'block',
                          transition: 'transform 0.3s ease',
                        }}
                      />
                      <div
                        style={{
                          position: 'absolute',
                          inset: 0,
                          background: 'linear-gradient(to top, rgba(0,0,0,0.65) 0%, rgba(0,0,0,0.2) 60%, transparent 100%)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                      >
                        <div
                          className="history-scroll-play-btn"
                          style={{
                            width: '28px',
                            height: '28px',
                            borderRadius: '50%',
                            background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            boxShadow: '0 0 14px rgba(245, 158, 11, 0.8), 0 2px 8px rgba(0,0,0,0.8)',
                          }}
                        >
                          <Play size={12} fill="#000" color="#000" style={{ marginLeft: '1px' }} />
                        </div>
                      </div>
                    </div>

                    {/* Movie Info & Progress (Gọn gàng, thông tin gắn kết sát nhau) */}
                    <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                      <h4
                        className="history-scroll-title"
                        style={{
                          fontSize: '13.5px',
                          fontWeight: 800,
                          color: '#ffffff',
                          lineHeight: 1.25,
                          marginBottom: '4px',
                          display: 'block',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          margin: 0,
                        }}
                        title={item.movieTitle}
                      >
                        {item.movieTitle}
                      </h4>

                      <div
                        className="history-scroll-meta"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          fontSize: '11px',
                          marginTop: '4px',
                          marginBottom: '5px',
                          gap: '6px',
                        }}
                      >
                        <span style={{
                          background: 'rgba(245, 158, 11, 0.16)',
                          color: '#f59e0b',
                          padding: '1px 6px',
                          borderRadius: '4px',
                          fontWeight: 800,
                          fontSize: '10.5px',
                          lineHeight: 1.2,
                        }}>
                          Tập {item.episodeNumber}
                        </span>
                        <span style={{ color: '#94a3b8', display: 'flex', alignItems: 'center', gap: '3px', fontSize: '10.5px', fontWeight: 600 }}>
                          <Clock size={10} color="#64748b" />
                          {currentMinutes}:{secs < 10 ? '0' : ''}{secs} / {totalMinutes}p
                        </span>
                      </div>

                      {/* Glowing Golden Progress Bar */}
                      <div
                        className="history-scroll-bar"
                        style={{
                          width: '100%',
                          height: '4px',
                          background: 'rgba(255, 255, 255, 0.08)',
                          borderRadius: '999px',
                          overflow: 'hidden',
                          marginBottom: '6px',
                        }}
                      >
                        <div style={{
                          width: `${percent}%`,
                          height: '100%',
                          background: 'linear-gradient(90deg, #f59e0b, #fbbf24)',
                          boxShadow: '0 0 8px rgba(245, 158, 11, 0.7)',
                          borderRadius: '999px',
                        }} />
                      </div>

                      {/* Bottom Row: Đã xem % (Bỏ nút Xem tiếp thừa thãi, nhấn thẳng vào card) */}
                      <div
                        className="history-scroll-action"
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          width: '100%',
                          lineHeight: 1,
                        }}
                      >
                        <span style={{ fontSize: '11px', color: '#94a3b8', fontWeight: 600 }}>
                          Đã xem {percent}%
                        </span>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}

        {/* ================= KHỐI 1: PHIM PHỔ BIẾN (Ở TRÊN) ================= */}
        <section ref={popularSectionRef} style={{ marginBottom: '56px', scrollMarginTop: '90px' }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            borderBottom: '1px solid rgba(255,255,255,0.08)',
            paddingBottom: '14px',
            marginBottom: '20px',
            flexWrap: 'wrap',
            gap: '12px',
          }}>
            {/* Tiêu đề bên trái */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{
                width: '32px',
                height: '32px',
                borderRadius: '8px',
                background: 'linear-gradient(135deg, #ef4444, #dc2626)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 0 14px rgba(239, 68, 68, 0.55)',
              }}>
                <Flame size={18} color="#fff" fill="#fff" />
              </div>
              <h2 style={{ fontSize: '20px', fontWeight: 900, color: '#fff', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                Phim Phổ Biến
              </h2>
            </div>
          </div>

          {/* Movie Grid */}
          <div className="movie-grid-auto" style={{ display: 'grid' }}>
            {isLoading ? (
              Array.from({ length: 30 }).map((_, idx) => (
                <SkeletonMovieCard key={`skeleton-load-${idx}`} />
              ))
            ) : popularMovies.length > 0 ? (
              popularMovies.map((movie) => (
                <MovieCard key={movie.id} movie={movie} />
              ))
            ) : (
              /* Fallback dữ liệu để không bao giờ bị mất tăm phần UI */
              getMoviesByCategory(activeCategory).slice(0, 10).map((movie) => (
                <MovieCard key={movie.id} movie={movie} />
              ))
            )}
          </div>

          {/* THANH PHÂN TRANG (Cố định 2 hàng = 10 phim / trang, quá 2 hàng tự động phân trang) */}
          {totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', marginTop: '36px' }}>
              {/* Prev Page Button */}
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                style={{
                  padding: '8px 16px',
                  borderRadius: '8px',
                  fontSize: '13px',
                  fontWeight: 700,
                  background: currentPage === 1 ? 'rgba(255, 255, 255, 0.03)' : '#121212',
                  border: 'none',
                  color: currentPage === 1 ? 'var(--text-muted)' : '#fff',
                  cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
                  transition: 'all 0.2s',
                }}
              >
                <ChevronLeft size={16} /> Trước
              </button>

              {/* Numbered Page Buttons with Smart Ellipsis */}
              {(() => {
                const pages: (number | string)[] = [];
                if (totalPages <= 7) {
                  for (let i = 1; i <= totalPages; i++) pages.push(i);
                } else {
                  pages.push(1);
                  if (currentPage > 3) pages.push('...');
                  const start = Math.max(2, currentPage - 1);
                  const end = Math.min(totalPages - 1, currentPage + 1);
                  for (let i = start; i <= end; i++) pages.push(i);
                  if (currentPage < totalPages - 2) pages.push('...');
                  pages.push(totalPages);
                }

                return pages.map((page, idx) => {
                  if (typeof page === 'string') {
                    return (
                      <span key={`dots-${idx}`} style={{ color: 'var(--text-muted)', padding: '0 4px', fontWeight: 800 }}>
                        ...
                      </span>
                    );
                  }

                  const isActive = currentPage === page;
                  return (
                    <button
                      key={page}
                      onClick={() => handlePageChange(page)}
                      style={{
                        width: '38px',
                        height: '38px',
                        borderRadius: '8px',
                        fontSize: '13px',
                        fontWeight: 800,
                        background: isActive ? 'linear-gradient(135deg, #f59e0b, #d97706)' : '#121212',
                        border: 'none',
                        color: isActive ? '#000' : 'var(--text-secondary)',
                        boxShadow: isActive ? '0 0 16px rgba(245, 158, 11, 0.5)' : '0 2px 8px rgba(0,0,0,0.4)',
                        cursor: 'pointer',
                        transition: 'all 0.2s',
                      }}
                    >
                      {page}
                    </button>
                  );
                });
              })()}

              {/* Next Page Button */}
              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                style={{
                  padding: '8px 16px',
                  borderRadius: '8px',
                  fontSize: '13px',
                  fontWeight: 700,
                  background: currentPage === totalPages ? 'rgba(255, 255, 255, 0.03)' : '#121212',
                  border: 'none',
                  color: currentPage === totalPages ? 'var(--text-muted)' : '#fff',
                  cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.4)',
                  transition: 'all 0.2s',
                }}
              >
                Sau <ChevronRight size={16} />
              </button>
            </div>
          )}
        </section>

        {/* ================= KHỐI 2: PHIM SẮP CHIẾU (TRAILER & TEASER) ================= */}
        <UpcomingMoviesSection />

      </div>
    </div>
  );
}
