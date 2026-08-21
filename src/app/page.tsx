'use client';

import React, { useState, useRef, useEffect } from 'react';
import Link from 'next/link';
import { useUser } from '@/context/UserContext';
import { EditorialHeroSection } from '@/components/EditorialHeroSection';
import { MovieCard, SkeletonMovieCard } from '@/components/MovieCard';
import { UpcomingMoviesSection } from '@/components/UpcomingMoviesSection';
import { Movie } from '@/types/movie';
import { getMoviesByCategory } from '@/data/movies';

import { 
  Flame, 
  Sparkles,
  Star,
  Eye,
  ChevronLeft, 
  ChevronRight 
} from 'lucide-react';

const HOME_TABS = [
  { id: 'popular', label: 'Phổ Biến' },
  { id: 'latest', label: 'Mới Nhất' },
  { id: 'top_rated', label: 'Đánh Giá Cao' },
  { id: 'views', label: 'Xem Nhiều' },
] as const;

type HomeTabId = typeof HOME_TABS[number]['id'];

export default function HomePage() {
  const { activeCategory } = useUser();
  const [activeTab, setActiveTab] = useState<HomeTabId>('popular');
  const [currentPage, setCurrentPage] = useState(1);
  const [popularMovies, setPopularMovies] = useState<Movie[]>([]);
  const [carouselMovies, setCarouselMovies] = useState<Movie[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isCarouselLoading, setIsCarouselLoading] = useState(true);
  
  // Tối ưu hóa Progressive Chunk Loading: Render trước 12 phim, tải tiếp từng đợt mượt mà khi cuộn
  const [renderedCount, setRenderedCount] = useState(12);
  const loadMoreSentinelRef = useRef<HTMLDivElement>(null);
  const popularSectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      if ('scrollRestoration' in window.history) {
        window.history.scrollRestoration = 'manual';
      }
      const isOAuthCallback = window.location.hash.includes('access_token') ||
        window.location.search.includes('code=') ||
        window.location.search.includes('error=');
      if (!isOAuthCallback && window.scrollY < 80) {
        window.scrollTo(0, 0);
      }
    }
  }, []);

  // 1. Reset về trang 1 khi chuyển đổi Thể loại (Tất cả / HH3D / Anime) hoặc Tab
  useEffect(() => {
    setCurrentPage(1);
  }, [activeCategory, activeTab]);

  // 2. Fetch danh sách Top Siêu Phẩm Hot Nhất cho Editorial Showcase (10 phim)
  useEffect(() => {
    let isSubscribed = true;
    setIsCarouselLoading(true);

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

  // 3. Fetch danh sách Phim theo Tab (Phổ Biến / Mới Nhất / Đánh Giá Cao / Xem Nhiều) (18 phim / trang)
  useEffect(() => {
    let isSubscribed = true;
    setIsLoading(true);

    fetch(`/api/movies?category=${activeCategory}&page=${currentPage}&limit=18&sort=${activeTab}`)
      .then((res) => res.json())
      .then((json) => {
        if (isSubscribed && json.success && Array.isArray(json.movies)) {
          setPopularMovies(json.movies);
          setRenderedCount(12); // Khởi đầu 12 phim = 2 hàng đầy (6 cột)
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
  }, [activeCategory, currentPage, activeTab]);

  // IntersectionObserver: Tự động tải tiếp đợt phim tiếp theo khi người dùng cuộn đến gần
  useEffect(() => {
    if (renderedCount >= popularMovies.length) return;

    const sentinel = loadMoreSentinelRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting) {
          setRenderedCount((prev) => Math.min(prev + 6, popularMovies.length));
        }
      },
      { rootMargin: '350px' }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [renderedCount, popularMovies.length]);

  const handlePageChange = (page: number) => {
    setCurrentPage(page);
    setRenderedCount(12);
    if (popularSectionRef.current) {
      popularSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div>
      {/* 1. Editorial Cinema Hero Section (5 Vertical Showcase Cards & Asymmetric Headline) */}
      <EditorialHeroSection
        movies={carouselMovies}
        isLoading={isCarouselLoading && carouselMovies.length === 0}
      />

      <div className="container home-main-container" style={{ marginTop: '24px' }}>

        {/* ================= KHỐI 1: TABS PHIM (PHỔ BIẾN / MỚI NHẤT / ĐÁNH GIÁ CAO / XEM NHIỀU) ================= */}
        <section id="popular-movies-section" ref={popularSectionRef} style={{ marginBottom: '56px', scrollMarginTop: '90px' }}>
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
            {/* Tabs bên trái */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              {HOME_TABS.map((tab) => {
                const isActive = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    onClick={() => {
                      if (activeTab !== tab.id) {
                        setActiveTab(tab.id);
                        setCurrentPage(1);
                      }
                    }}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      padding: '8px 18px',
                      borderRadius: '24px',
                      fontSize: '14px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
                      border: isActive ? '1px solid #f59e0b' : '1px solid rgba(255,255,255,0.1)',
                      background: isActive 
                        ? 'linear-gradient(135deg, rgba(245, 158, 11, 0.22), rgba(255,255,255,0.04))'
                        : 'rgba(255,255,255,0.03)',
                      color: isActive ? '#f59e0b' : 'var(--text-muted)',
                      boxShadow: isActive ? '0 0 16px rgba(245, 158, 11, 0.25)' : 'none',
                    }}
                  >
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Movie Grid: Render theo từng đợt lũy tiến (Progressive Ingestion) */}
          <div className="movie-grid-auto" style={{ display: 'grid' }}>
            {isLoading ? (
              Array.from({ length: 12 }).map((_, idx) => (
                <SkeletonMovieCard key={`skeleton-load-${idx}`} />
              ))
            ) : popularMovies.length > 0 ? (
              <>
                {popularMovies.slice(0, renderedCount).map((movie) => (
                  <MovieCard key={movie.id} movie={movie} displayMode={activeTab} />
                ))}
                {renderedCount < popularMovies.length && (
                  <div
                    ref={loadMoreSentinelRef}
                    style={{ gridColumn: '1 / -1', height: '20px', pointerEvents: 'none' }}
                  />
                )}
              </>
            ) : (
              /* Fallback dữ liệu để không bao giờ bị mất tăm phần UI */
              getMoviesByCategory(activeCategory).slice(0, 10).map((movie) => (
                <MovieCard key={movie.id} movie={movie} displayMode={activeTab} />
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
                  background: currentPage === 1 ? 'rgba(255, 255, 255, 0.03)' : 'rgba(255, 255, 255, 0.08)',
                  border: 'none',
                  color: currentPage === 1 ? 'var(--text-muted)' : '#ffffff',
                  cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  if (currentPage !== 1) {
                    e.currentTarget.style.background = '#ffffff';
                    e.currentTarget.style.color = '#000000';
                  }
                }}
                onMouseLeave={(e) => {
                  if (currentPage !== 1) {
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                    e.currentTarget.style.color = '#ffffff';
                  }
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
                        background: isActive ? 'linear-gradient(135deg, #f59e0b, #d97706)' : 'rgba(255, 255, 255, 0.08)',
                        border: 'none',
                        color: isActive ? '#000' : '#ffffff',
                        boxShadow: isActive ? '0 0 16px rgba(245, 158, 11, 0.5)' : '0 2px 8px rgba(0,0,0,0.3)',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                      }}
                      onMouseEnter={(e) => {
                        if (!isActive) {
                          e.currentTarget.style.background = '#ffffff';
                          e.currentTarget.style.color = '#000000';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!isActive) {
                          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                          e.currentTarget.style.color = '#ffffff';
                        }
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
                  background: currentPage === totalPages ? 'rgba(255, 255, 255, 0.03)' : 'rgba(255, 255, 255, 0.08)',
                  border: 'none',
                  color: currentPage === totalPages ? 'var(--text-muted)' : '#ffffff',
                  cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  if (currentPage !== totalPages) {
                    e.currentTarget.style.background = '#ffffff';
                    e.currentTarget.style.color = '#000000';
                  }
                }}
                onMouseLeave={(e) => {
                  if (currentPage !== totalPages) {
                    e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                    e.currentTarget.style.color = '#ffffff';
                  }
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
