'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useUser } from '@/context/UserContext';
import { CurvedCylinderCarousel } from '@/components/CurvedCylinderCarousel';
import { MovieCard } from '@/components/MovieCard';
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
  const [viewSortOrder, setViewSortOrder] = useState<'desc' | 'asc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const [popularMovies, setPopularMovies] = useState<Movie[]>([]);
  const [carouselMovies, setCarouselMovies] = useState<Movie[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const popularSectionRef = useRef<HTMLDivElement>(null);
  const historyScrollRef = useRef<HTMLDivElement>(null);

  // 1. Reset về trang 1 khi chuyển đổi Thể loại (Tất cả / HH3D / Anime)
  useEffect(() => {
    setCurrentPage(1);
  }, [activeCategory]);

  // 2. Fetch danh sách Top 10 Siêu Phẩm Hot Nhất cho 3D Carousel
  useEffect(() => {
    let isSubscribed = true;
    fetch(`/api/movies?featured=true&category=${activeCategory}&limit=10`)
      .then((res) => res.json())
      .then((json) => {
        if (isSubscribed && json.success && Array.isArray(json.movies)) {
          setCarouselMovies(json.movies);
        }
      })
      .catch((err) => console.error('Failed to load carousel API:', err));

    return () => {
      isSubscribed = false;
    };
  }, [activeCategory]);

  // 3. Fetch danh sách Phim Phổ Biến (10 phim thật / trang)
  useEffect(() => {
    let isSubscribed = true;
    setIsLoading(true);

    fetch(`/api/movies?category=${activeCategory}&page=${currentPage}&limit=10`)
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

  const displayedPopularMovies = [...popularMovies].sort((a, b) => {
    if (viewSortOrder === 'desc') {
      return (b.views || 0) - (a.views || 0);
    } else {
      return (a.views || 0) - (b.views || 0);
    }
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

  return (
    <div>
      {/* 1. 3D Curved Cylinder Carousel: Top 10 Phim Thật Từ API */}
      <CurvedCylinderCarousel movies={carouselMovies.length > 0 ? carouselMovies : popularMovies} />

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
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <div style={{
                  width: '28px',
                  height: '28px',
                  borderRadius: '6px',
                  background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  boxShadow: '0 0 10px rgba(245, 158, 11, 0.4)',
                }}>
                  <History size={16} color="#000" />
                </div>
                <h2 style={{ fontSize: '18px', fontWeight: 800, color: '#fff', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                  Tiếp Tục Xem ({watchHistory.length})
                </h2>
              </div>

              <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                {/* Scroll controls (Không Border) */}
                <div style={{ display: 'flex', gap: '6px' }}>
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

                {/* Nút Xem Tất Cả Lịch Sử (Không Border) */}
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
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.background = 'rgba(245, 158, 11, 0.25)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.background = 'rgba(245, 158, 11, 0.15)';
                  }}
                >
                  Xem Tất Cả Lịch Sử
                </Link>
              </div>
            </div>

            {/* Full-width scrollable container */}
            <div
              ref={historyScrollRef}
              style={{
                display: 'flex',
                gap: '14px',
                overflowX: 'auto',
                paddingBottom: '12px',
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
                      width: '280px',
                      background: '#121212',
                      border: 'none',
                      borderRadius: 'var(--radius-md)',
                      padding: '12px',
                      display: 'flex',
                      gap: '12px',
                      alignItems: 'center',
                      boxShadow: '0 4px 14px rgba(0,0,0,0.5)',
                      transition: 'all 0.2s',
                    }}
                  >
                    {/* Thumbnail Poster */}
                    <div style={{
                      width: '68px',
                      height: '92px',
                      borderRadius: '8px',
                      backgroundImage: `url(${item.posterUrl})`,
                      backgroundSize: 'cover',
                      backgroundPosition: 'center',
                      flexShrink: 0,
                      position: 'relative',
                      overflow: 'hidden',
                      border: 'none',
                    }}>
                      <Link
                        href={`/watch/${item.movieSlug}/tap-${item.episodeNumber}`}
                        style={{
                          position: 'absolute',
                          inset: 0,
                          background: 'rgba(0,0,0,0.45)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          transition: 'background 0.2s',
                        }}
                      >
                        <div style={{
                          width: '28px',
                          height: '28px',
                          borderRadius: '50%',
                          background: 'linear-gradient(135deg, #f59e0b, #d97706)',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          boxShadow: '0 0 10px rgba(245, 158, 11, 0.5)',
                        }}>
                          <Play size={13} fill="#000" color="#000" style={{ marginLeft: '1.5px' }} />
                        </div>
                      </Link>
                    </div>

                    {/* Movie Info & Progress */}
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <Link
                        href={`/watch/${item.movieSlug}/tap-${item.episodeNumber}`}
                        style={{
                          fontSize: '14px',
                          fontWeight: 800,
                          color: '#fff',
                          lineHeight: 1.3,
                          marginBottom: '4px',
                          display: '-webkit-box',
                          WebkitLineClamp: 1,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                          textDecoration: 'none',
                        }}
                      >
                        {item.movieTitle}
                      </Link>

                      <div style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        fontSize: '11px',
                        marginBottom: '6px',
                      }}>
                        <span style={{ color: '#f59e0b', fontWeight: 800 }}>
                          Tập {item.episodeNumber}
                        </span>
                        <span style={{ color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '3px' }}>
                          <Clock size={11} />
                          {currentMinutes}:{item.currentTimeSeconds % 60 < 10 ? '0' : ''}{item.currentTimeSeconds % 60} / {totalMinutes}p
                        </span>
                      </div>

                      {/* Golden Progress Bar */}
                      <div style={{
                        width: '100%',
                        height: '5px',
                        background: 'rgba(255,255,255,0.1)',
                        borderRadius: '3px',
                        overflow: 'hidden',
                        marginBottom: '6px',
                      }}>
                        <div style={{
                          width: `${percent}%`,
                          height: '100%',
                          background: 'linear-gradient(90deg, #f59e0b, #fbbf24)',
                          boxShadow: '0 0 8px rgba(245, 158, 11, 0.6)',
                        }} />
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '10px', color: 'var(--text-muted)' }}>
                          Đã xem {percent}%
                        </span>
                        <Link
                          href={`/watch/${item.movieSlug}/tap-${item.episodeNumber}`}
                          style={{
                            fontSize: '11px',
                            fontWeight: 700,
                            color: '#f59e0b',
                            textDecoration: 'none',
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

            {/* Nút Lọc Lượt Xem Bên Phải */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              {totalPages > 1 && (
                <div style={{ fontSize: '12px', color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: '5px' }}>
                  <Layers size={13} color="#f59e0b" />
                  <span>Trang {currentPage}/{totalPages}</span>
                </div>
              )}

              {/* Nút Lọc Lượt Xem (Không Border) */}
              <button
                onClick={() => {
                  setViewSortOrder(viewSortOrder === 'desc' ? 'asc' : 'desc');
                  setCurrentPage(1);
                }}
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  padding: '8px 16px',
                  borderRadius: '999px',
                  fontSize: '12px',
                  fontWeight: 700,
                  background: '#121212',
                  border: 'none',
                  color: '#cbd5e1',
                  cursor: 'pointer',
                  boxShadow: '0 2px 10px rgba(0,0,0,0.4)',
                  transition: 'all 0.2s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = '#ffffff';
                  e.currentTarget.style.background = '#1a1a1a';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = '#cbd5e1';
                  e.currentTarget.style.background = '#121212';
                }}
                title="Nhấn để đổi chiều sắp xếp lượt xem"
              >
                <Eye size={13} color="#f59e0b" />
                <span>Lượt xem: {viewSortOrder === 'desc' ? 'Nhiều Nhất ↓' : 'Ít Nhất ↑'}</span>
                <ArrowUpDown size={12} color="#f59e0b" />
              </button>
            </div>
          </div>

          {/* Movie Grid */}
          <div className="movie-grid-auto" style={{ display: 'grid' }}>
            {displayedPopularMovies.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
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
