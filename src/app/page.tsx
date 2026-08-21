'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useUser } from '@/context/UserContext';
import { HomeHeroSection } from '@/components/HomeHeroSection';
import { WelcomeGreetingBanner } from '@/components/WelcomeGreetingBanner';
import { QuickPromoCards } from '@/components/QuickPromoCards';
import { TrendingRankedRow } from '@/components/TrendingRankedRow';
import { ContinueWatchingRow } from '@/components/ContinueWatchingRow';
import { WeeklyScheduleSection } from '@/components/WeeklyScheduleSection';
import { MovieCard, SkeletonMovieCard } from '@/components/MovieCard';
import { UpcomingMoviesSection } from '@/components/UpcomingMoviesSection';
import { Movie } from '@/types/movie';
import { getMoviesByCategory } from '@/data/movies';
import { ChevronLeft, ChevronRight, LayoutGrid } from 'lucide-react';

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
  /** Top HH3D/Anime: danh sách curated cứng (featured) */
  const [featuredTopMovies, setFeaturedTopMovies] = useState<Movie[]>([]);
  /** Đang Hot Hôm Nay: lượt xem + đánh giá cao */
  const [hotTodayMovies, setHotTodayMovies] = useState<Movie[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [, setTotalItems] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isFeaturedLoading, setIsFeaturedLoading] = useState(true);
  const [isHotTodayLoading, setIsHotTodayLoading] = useState(true);

  const [renderedCount, setRenderedCount] = useState(12);
  const loadMoreSentinelRef = useRef<HTMLDivElement>(null);
  const popularSectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      if ('scrollRestoration' in window.history) {
        window.history.scrollRestoration = 'manual';
      }
      const isOAuthCallback =
        window.location.hash.includes('access_token') ||
        window.location.search.includes('code=') ||
        window.location.search.includes('error=');
      if (!isOAuthCallback && window.scrollY < 80) {
        window.scrollTo(0, 0);
      }
    }
  }, []);

  // Reset về trang 1 khi chuyển đổi Category hoặc Tab
  useEffect(() => {
    setCurrentPage(1);
  }, [activeCategory, activeTab]);

  // 1. Top HH3D / Anime — danh sách curated cứng (featured top 10)
  useEffect(() => {
    let isSubscribed = true;
    setIsFeaturedLoading(true);

    const timeoutId = setTimeout(() => {
      if (isSubscribed) setIsFeaturedLoading(false);
    }, 12000);

    fetch(`/api/movies?featured=true&category=${activeCategory}&limit=10`)
      .then((res) => res.json())
      .then((json) => {
        if (isSubscribed && json.success && Array.isArray(json.movies) && json.movies.length > 0) {
          setFeaturedTopMovies(json.movies);
        }
      })
      .catch((err) => console.error('Failed to load featured top API:', err))
      .finally(() => {
        clearTimeout(timeoutId);
        if (isSubscribed) setIsFeaturedLoading(false);
      });

    return () => {
      isSubscribed = false;
      clearTimeout(timeoutId);
    };
  }, [activeCategory]);

  // 2. Đang Hot Hôm Nay — ưu tiên lượt xem + đánh giá cao
  useEffect(() => {
    let isSubscribed = true;
    setIsHotTodayLoading(true);

    fetch(`/api/movies?category=${activeCategory}&page=1&limit=20&sort=views`)
      .then((res) => res.json())
      .then((json) => {
        if (!isSubscribed || !json.success || !Array.isArray(json.movies)) return;

        const ranked = [...json.movies].sort((a: Movie, b: Movie) => {
          const scoreA = (a.views || 0) + (a.rating || 0) * 200000;
          const scoreB = (b.views || 0) + (b.rating || 0) * 200000;
          return scoreB - scoreA;
        });

        setHotTodayMovies(ranked);
      })
      .catch((err) => console.error('Failed to load hot-today API:', err))
      .finally(() => {
        if (isSubscribed) setIsHotTodayLoading(false);
      });

    return () => {
      isSubscribed = false;
    };
  }, [activeCategory]);

  // 3. Fetch Tab Movies (Khám phá)
  useEffect(() => {
    let isSubscribed = true;
    setIsLoading(true);

    fetch(`/api/movies?category=${activeCategory}&page=${currentPage}&limit=18&sort=${activeTab}`)
      .then((res) => res.json())
      .then((json) => {
        if (isSubscribed && json.success && Array.isArray(json.movies)) {
          setPopularMovies(json.movies);
          setRenderedCount(12);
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

  // Progressive Chunk Loading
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

  // Tính danh sách các trang hiển thị
  const paginationPages = useMemo(() => {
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
    return pages;
  }, [totalPages, currentPage]);

  return (
    <div className="home-page-container" style={{ paddingTop: '106px', paddingBottom: '32px' }}>
      <div className="container">
        {/* ================= 1. ĐANG HOT HÔM NAY ================= */}
        <HomeHeroSection
          movies={hotTodayMovies}
          topHotMovies={hotTodayMovies}
          isLoading={isHotTodayLoading && hotTodayMovies.length === 0}
        />

        {/* ================= WELCOME GREETING ================= */}
        <WelcomeGreetingBanner />

        {/* ================= 2. 2 THẺ QUICK PROMO ================= */}
        <QuickPromoCards />

        {/* ================= 3. TOP ANIME / HH3D ================= */}
        <TrendingRankedRow
          movies={featuredTopMovies}
          isLoading={isFeaturedLoading && featuredTopMovies.length === 0}
        />

        {/* ================= 4. TIẾP TỤC XEM ================= */}
        <ContinueWatchingRow />

        {/* ================= 5. LỊCH CHIẾU PHIM 7 NGÀY ================= */}
        <WeeklyScheduleSection />

        {/* ================= 6. KHÁM PHÁ THEO TAB ================= */}
        <section
          id="popular-movies-section"
          ref={popularSectionRef}
          style={{ marginBottom: '56px', scrollMarginTop: '90px' }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              borderBottom: '1px solid rgba(255,255,255,0.08)',
              paddingBottom: '14px',
              marginBottom: '20px',
              flexWrap: 'wrap',
              gap: '12px',
            }}
          >
            {/* Tiêu đề & Tabs */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <LayoutGrid size={18} color="#f59e0b" />
                <h2
                  style={{
                    fontSize: '16px',
                    fontWeight: 800,
                    color: '#fff',
                    letterSpacing: '0.5px',
                    textTransform: 'uppercase',
                    margin: 0,
                  }}
                >
                  Khám Phá Phim
                </h2>
              </div>

              {/* Tab Pills */}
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
                        padding: '6px 16px',
                        borderRadius: 'var(--radius-full)',
                        fontSize: '13px',
                        fontWeight: 700,
                        cursor: 'pointer',
                        transition: 'all 0.2s ease',
                        border: 'none',
                        background: isActive ? '#f59e0b' : 'rgba(255,255,255,0.06)',
                        color: isActive ? '#000' : 'var(--text-primary)',
                        boxShadow: isActive ? '0 0 14px rgba(245, 158, 11, 0.4)' : 'none',
                      }}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Movie Grid */}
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
              getMoviesByCategory(activeCategory)
                .slice(0, 12)
                .map((movie) => (
                  <MovieCard key={movie.id} movie={movie} displayMode={activeTab} />
                ))
            )}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div
              style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: '8px',
                marginTop: '36px',
              }}
            >
              <button
                onClick={() => handlePageChange(currentPage - 1)}
                disabled={currentPage === 1}
                style={{
                  padding: '8px 16px',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '13px',
                  fontWeight: 700,
                  background:
                    currentPage === 1 ? 'rgba(255, 255, 255, 0.03)' : 'rgba(255, 255, 255, 0.08)',
                  border: 'none',
                  color: currentPage === 1 ? 'var(--text-muted)' : '#ffffff',
                  cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
                  transition: 'all 0.2s ease',
                }}
              >
                <ChevronLeft size={16} /> Trước
              </button>

              {paginationPages.map((page, idx) => {
                if (typeof page === 'string') {
                  return (
                    <span
                      key={`dots-${idx}`}
                      style={{ color: 'var(--text-muted)', padding: '0 4px', fontWeight: 800 }}
                    >
                      ...
                    </span>
                  );
                }

                const isActive = currentPage === page;
                return (
                  <button
                    key={`page-${page}`}
                    onClick={() => handlePageChange(page)}
                    style={{
                      width: '38px',
                      height: '38px',
                      borderRadius: 'var(--radius-sm)',
                      fontSize: '13px',
                      fontWeight: 800,
                      background: isActive
                        ? 'linear-gradient(135deg, #f59e0b, #d97706)'
                        : 'rgba(255, 255, 255, 0.08)',
                      border: 'none',
                      color: isActive ? '#000' : '#ffffff',
                      boxShadow: isActive
                        ? '0 0 16px rgba(245, 158, 11, 0.5)'
                        : '0 2px 8px rgba(0,0,0,0.3)',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    {page}
                  </button>
                );
              })}

              <button
                onClick={() => handlePageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                style={{
                  padding: '8px 16px',
                  borderRadius: 'var(--radius-sm)',
                  fontSize: '13px',
                  fontWeight: 700,
                  background:
                    currentPage === totalPages
                      ? 'rgba(255, 255, 255, 0.03)'
                      : 'rgba(255, 255, 255, 0.08)',
                  border: 'none',
                  color: currentPage === totalPages ? 'var(--text-muted)' : '#ffffff',
                  cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  boxShadow: '0 2px 8px rgba(0,0,0,0.3)',
                  transition: 'all 0.2s ease',
                }}
              >
                Sau <ChevronRight size={16} />
              </button>
            </div>
          )}
        </section>

        {/* ================= 7. PHIM SẮP CHIẾU ================= */}
        <UpcomingMoviesSection />
      </div>
    </div>
  );
}