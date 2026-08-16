'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useUser } from '@/context/UserContext';
import { CurvedCylinderCarousel } from '@/components/CurvedCylinderCarousel';
import { MovieCard, SkeletonMovieCard } from '@/components/MovieCard';
import { UpcomingMoviesSection } from '@/components/UpcomingMoviesSection';
import { Movie } from '@/types/movie';
import { 
  getTopViewsMovies, 
  getMoviesByCategory 
} from '@/data/movies';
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
  const { activeCategory, watchHistory, isLoggedIn } = useUser();
  const [sortMode, setSortMode] = useState<'default' | 'views-desc' | 'views-asc'>('default');
  const [currentPage, setCurrentPage] = useState(1);
  const [popularMovies, setPopularMovies] = useState<Movie[]>([]);
  const [carouselMovies, setCarouselMovies] = useState<Movie[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isCarouselLoading, setIsCarouselLoading] = useState(true);
  const popularSectionRef = useRef<HTMLDivElement>(null);
  const historyScrollRef = useRef<HTMLDivElement>(null);

  // 1. Reset về trang 1 khi chuyển đổi Thể loại (Tất cả / HH3D / Anime)
  useEffect(() => {
    setCurrentPage(1);
    setSortMode('default');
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

  const displayedPopularMovies = sortMode === 'default'
    ? popularMovies
    : [...popularMovies].sort((a, b) => {
        if (sortMode === 'views-desc') {
          return (b.views || 0) - (a.views || 0);
        }
        return (a.views || 0) - (b.views || 0);
      });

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

  // Dùng popularMovies ngay khi có — không cần chờ carousel fetch xong
  const displayCarouselMovies = carouselMovies.length > 0
    ? carouselMovies
    : popularMovies; // fallback ngay khi popularMovies load xong

  return (
    <div>
      {/* 1. 3D Curved Cylinder Carousel */}
      <CurvedCylinderCarousel
        movies={displayCarouselMovies}
        isLoading={displayCarouselMovies.length === 0}
      />

      <div className="container" style={{ marginTop: '32px' }}>
        
        {/* ================= KHỐI TIẾP TỤC XEM (CHỈ HIỆN KHI ĐÃ ĐĂNG NHẬP) ================= */}
        {isLoggedIn && watchHistory.length > 0 && (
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
                gap: '12px',
                overflowX: 'auto',
                paddingTop: '2px',
                paddingBottom: '10px',
                scrollbarWidth: 'none',
              }}
            >
              {watchHistory.map((item) => {
                const percent = Math.min(100, Math.round((item.currentTimeSeconds / (item.durationSeconds || 1)) * 100));
                const currentMinutes = Math.floor(item.currentTimeSeconds / 60);
                const totalMinutes = Math.floor((item.durationSeconds || 0) / 60);

                return (
                  <div
                    key={`${item.movieId}-${item.episodeNumber}`}
                    style={{
                      flexShrink: 0,
                      width: '250px',
                      background: '#121212',
                      border: 'none',
                      borderRadius: '10px',
                      padding: '8px 10px',
                      display: 'flex',
                      gap: '10px',
                      alignItems: 'center',
                      boxShadow: '0 4px 14px rgba(0,0,0,0.5)',
                      transition: 'all 0.2s',
                    }}
                  >
                    {/* Thumbnail Poster */}
                    <div style={{
                      width: '56px',
                      height: '76px',
                      borderRadius: '6px',
                      flexShrink: 0,
                      position: 'relative',
                      overflow: 'hidden',
                      border: 'none',
                      background: '#1e1e1e',
                    }}>
                      <img
                        src={item.posterUrl}
                        alt={item.movieTitle}
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          display: 'block',
                        }}
                      />
                      <Link
                        href={`/watch/${item.movieSlug}/tap-${item.episodeNumber}`}
                        style={{
                          position: 'absolute',
                          inset: 0,
                          background: 'rgba(0,0,0,0.35)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          transition: 'background 0.2s',
                        }}
                      >
                        <div style={{
                          width: '24px',
                          height: '24px',
                          borderRadius: '50%',
                          background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          boxShadow: '0 0 8px rgba(245, 158, 11, 0.6)',
                        }}>
                          <Play size={11} fill="#000" color="#000" style={{ marginLeft: '1px' }} />
                        </div>
                      </Link>
                    </div>

                    {/* Movie Info & Progress */}
                    <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                      <Link
                        href={`/watch/${item.movieSlug}/tap-${item.episodeNumber}`}
                        style={{
                          fontSize: '13px',
                          fontWeight: 800,
                          color: '#fff',
                          lineHeight: 1.3,
                          marginBottom: '4px',
                          display: 'block',
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          textDecoration: 'none',
                        }}
                        title={item.movieTitle}
                      >
                        {item.movieTitle}
                      </Link>

                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        fontSize: '11px',
                        marginBottom: '4px',
                      }}>
                        <span style={{ color: '#f59e0b', fontWeight: 800 }}>
                          Tập {item.episodeNumber}
                        </span>
                        <span style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '2px', fontSize: '10px' }}>
                          <Clock size={10} />
                          {currentMinutes}:{item.currentTimeSeconds % 60 < 10 ? '0' : ''}{item.currentTimeSeconds % 60}/{totalMinutes}p
                        </span>
                      </div>

                      {/* Golden Progress Bar */}
                      <div style={{
                        width: '100%',
                        height: '4px',
                        background: 'rgba(255,255,255,0.1)',
                        borderRadius: '2px',
                        overflow: 'hidden',
                        marginBottom: '4px',
                      }}>
                        <div style={{
                          width: `${percent}%`,
                          height: '100%',
                          background: 'linear-gradient(90deg, #f59e0b, #fbbf24)',
                          boxShadow: '0 0 6px rgba(245, 158, 11, 0.6)',
                        }} />
                      </div>

                      {/* Bottom Row: Đã xem % & Xem tiếp trên cùng 1 hàng */}
                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        width: '100%',
                        lineHeight: 1,
                      }}>
                        <span style={{ fontSize: '11px', color: '#94a3b8', whiteSpace: 'nowrap' }}>
                          Đã xem {percent}%
                        </span>
                        <Link
                          href={`/watch/${item.movieSlug}/tap-${item.episodeNumber}`}
                          style={{
                            fontSize: '11px',
                            fontWeight: 700,
                            color: '#f59e0b',
                            textDecoration: 'none',
                            whiteSpace: 'nowrap',
                          }}
                        >
                          Xem tiếp
                        </Link>
                      </div>
                    </div>
                  </div>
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

            {/* Bộ Chọn Sắp Xếp / Lọc Lượt Xem Bên Phải */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              {totalPages > 1 && (
                <div style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '5px', marginRight: '4px' }}>
                  <Layers size={13} color="#f59e0b" />
                  <span>Trang {currentPage}/{totalPages}</span>
                </div>
              )}

              {/* Segmented Filter Buttons */}
              <div style={{
                display: 'inline-flex',
                alignItems: 'center',
                background: '#121212',
                borderRadius: '999px',
                padding: '3px',
                gap: '4px',
                boxShadow: '0 2px 10px rgba(0,0,0,0.5)',
              }}>
                <button
                  onClick={() => setSortMode('default')}
                  style={{
                    padding: '6px 12px',
                    borderRadius: '999px',
                    fontSize: '12px',
                    fontWeight: 700,
                    background: sortMode === 'default' ? 'rgba(255,255,255,0.12)' : 'transparent',
                    border: 'none',
                    color: sortMode === 'default' ? '#ffffff' : '#94a3b8',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                  }}
                >
                  Mặc định
                </button>

                <button
                  onClick={() => {
                    if (sortMode === 'default' || sortMode === 'views-asc') {
                      setSortMode('views-desc');
                    } else {
                      setSortMode('views-asc');
                    }
                  }}
                  style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '5px',
                    padding: '6px 14px',
                    borderRadius: '999px',
                    fontSize: '12px',
                    fontWeight: 800,
                    background: sortMode !== 'default' ? 'linear-gradient(135deg, #f59e0b, #d97706)' : 'transparent',
                    border: 'none',
                    color: sortMode !== 'default' ? '#000000' : '#cbd5e1',
                    cursor: 'pointer',
                    boxShadow: sortMode !== 'default' ? '0 0 14px rgba(245, 158, 11, 0.4)' : 'none',
                    transition: 'all 0.2s',
                  }}
                  title="Nhấn để chọn và đổi chiều sắp xếp lượt xem"
                >
                  <Eye size={13} color={sortMode !== 'default' ? '#000000' : '#f59e0b'} />
                  <span>
                    {sortMode === 'views-desc'
                      ? 'Lượt xem: Nhiều Nhất ↓'
                      : sortMode === 'views-asc'
                        ? 'Lượt xem: Ít Nhất ↑'
                        : 'Lọc Lượt Xem'}
                  </span>
                  <ArrowUpDown size={12} color={sortMode !== 'default' ? '#000000' : '#f59e0b'} />
                </button>
              </div>
            </div>
          </div>

          {/* Movie Grid */}
          <div className="movie-grid-auto" style={{ display: 'grid' }}>
            {isLoading ? (
              Array.from({ length: 30 }).map((_, idx) => (
                <SkeletonMovieCard key={`skeleton-load-${idx}`} />
              ))
            ) : displayedPopularMovies.length > 0 ? (
              displayedPopularMovies.map((movie) => (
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
