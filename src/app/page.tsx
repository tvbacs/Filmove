'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useUser } from '@/context/UserContext';
import { HomeHeroSection } from '@/components/HomeHeroSection';
import { QuickPromoCards } from '@/components/QuickPromoCards';
import { TrendingRankedRow } from '@/components/TrendingRankedRow';
import { ContinueWatchingRow } from '@/components/ContinueWatchingRow';
import { WeeklyScheduleSection } from '@/components/WeeklyScheduleSection';
import { HotDiscussionSidebar } from '@/components/HotDiscussionSidebar';
import { MovieCard, SkeletonMovieCard } from '@/components/MovieCard';
import { UpcomingMoviesSection } from '@/components/UpcomingMoviesSection';
import { Movie } from '@/types/movie';
import { getMoviesByCategory } from '@/data/movies';
import { ChevronLeft, ChevronRight, LayoutGrid } from 'lucide-react';

const HOME_TABS = [
  { id: 'popular', label: 'Phổ Biến' },
  { id: 'latest', label: 'Mới Nhất' },
  { id: 'completed', label: 'Trọn Bộ' },
  { id: 'movie', label: 'Anime Movie' },
  { id: 'views', label: 'Xem Nhiều' },
  { id: 'top_rated', label: 'Đánh Giá Cao' },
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

  const [renderedCount, setRenderedCount] = useState(15);
  const loadMoreSentinelRef = useRef<HTMLDivElement>(null);
  const popularSectionRef = useRef<HTMLDivElement>(null);
  // Tập hợp slug đã hiển thị — lọc trùng lặp across pages (không reset khi đổi trang)
  const seenSlugsRef = useRef<Set<string>>(new Set());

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

  // Reset về trang 1 và xóa slug cache khi chuyển đổi Category hoặc Tab
  useEffect(() => {
    setCurrentPage(1);
    seenSlugsRef.current = new Set();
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

  // 2. Đang Hot Hôm Nay — phim vừa cập nhật + đánh giá cao
  useEffect(() => {
    let isSubscribed = true;
    setIsHotTodayLoading(true);

    // Fetch 2 trang song song để có pool phim đủ lớn, tránh lặp
    Promise.all([
      fetch(`/api/movies?category=${activeCategory}&page=1&limit=20&sort=popular`).then((r) => r.json()),
      fetch(`/api/movies?category=${activeCategory}&page=2&limit=20&sort=popular`).then((r) => r.json()),
    ])
      .then(([json1, json2]) => {
        if (!isSubscribed) return;
        const all: Movie[] = [];
        const seenHot = new Set<string>();
        for (const m of [...(json1.movies || []), ...(json2.movies || [])]) {
          if (!m.slug || seenHot.has(m.slug)) continue;
          seenHot.add(m.slug);
          all.push(m);
        }
        if (all.length === 0) return;

        // Sắp xếp giảm dần theo điểm hot (rating cao và lượt xem/đánh giá)
        const ranked = all.sort((a: Movie, b: Movie) => {
          const scoreA = (a.rating || 8.0) * 1000 + (a.views || 0) * 0.01;
          const scoreB = (b.rating || 8.0) * 1000 + (b.views || 0) * 0.01;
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

  // 3. Fetch Tab Movies (Khám phá) — mỗi trang 15 phim, dedupe chỉ trong trang hiện tại
  useEffect(() => {
    let isSubscribed = true;
    setIsLoading(true);

    fetch(`/api/movies?category=${activeCategory}&page=${currentPage}&limit=15&sort=${activeTab}`)
      .then((res) => res.json())
      .then((json) => {
        if (isSubscribed && json.success && Array.isArray(json.movies)) {
          // Dedupe chỉ trong trang hiện tại (không tích lũy cross-page)
          const seen = new Set<string>();
          const fresh = json.movies.filter((m: Movie) => {
            if (!m.slug || seen.has(m.slug)) return false;
            seen.add(m.slug);
            return true;
          });

          setPopularMovies(fresh);
          setRenderedCount(fresh.length);
          if (json.totalPages) setTotalPages(json.totalPages);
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
    <div className="home-page-container" suppressHydrationWarning style={{ paddingTop: '84px', paddingBottom: '32px' }}>
      <div className="container" suppressHydrationWarning>
        {/* ================= 1. MASTER SPOTLIGHT HUB (TOP PHIM ĐANG HOT) ================= */}
        <HomeHeroSection
          movies={hotTodayMovies}
          topHotMovies={featuredTopMovies.length > 0 ? featuredTopMovies : hotTodayMovies}
          isLoading={(isHotTodayLoading || isFeaturedLoading) && hotTodayMovies.length === 0}
        />

        {/* ================= 2. 2 THẺ QUICK PROMO (ROW MÙA HÈ VỚI CỘNG ĐỒNG) ================= */}
        <QuickPromoCards />

        {/* ================= BỐ CỤC CHÍNH 2 CỘT ================= */}
        <div className="home-main-split-layout">
          {/* CỘT TRÁI: Top Anime/HH3D + Tiếp Tục Xem + Lịch Chiếu + Khám Phá Phim */}
          <div className="home-main-left-col">
            {/* 3. Top Anime / HH3D (10 Card) */}
            <TrendingRankedRow
              movies={featuredTopMovies}
              isLoading={isFeaturedLoading && featuredTopMovies.length === 0}
            />

            {/* 4. Tiếp Tục Xem */}
            <ContinueWatchingRow />

            {/* 5. Lịch Chiếu Phim 7 Ngày */}
            <WeeklyScheduleSection />

            {/* Khám Phá Theo Tab */}
            <section
              id="popular-movies-section"
              className="popular-movies-section"
              ref={popularSectionRef}
              style={{ marginBottom: '56px', scrollMarginTop: '90px' }}
            >
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  borderBottom: 'none',
                  paddingBottom: '14px',
                  marginBottom: '20px',
                  flexWrap: 'wrap',
                  gap: '12px',
                }}
              >
                {/* Tiêu đề bên trái */}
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

                {/* Các nút Tab bên phải (Làm vuông góc) */}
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
                          padding: '6px 14px',
                          borderRadius: '4px',
                          fontSize: '13px',
                          fontWeight: 700,
                          cursor: 'pointer',
                          transition: 'all 0.2s ease',
                          border: isActive ? 'none' : '1px solid rgba(255,255,255,0.08)',
                          background: isActive ? '#f59e0b' : 'transparent',
                          color: isActive ? '#000' : '#94a3b8',
                          boxShadow: isActive ? '0 2px 8px rgba(245, 158, 11, 0.35)' : 'none',
                        }}
                        onMouseEnter={(e) => {
                          if (!isActive) e.currentTarget.style.color = '#ffffff';
                        }}
                        onMouseLeave={(e) => {
                          if (!isActive) e.currentTarget.style.color = '#94a3b8';
                        }}
                      >
                        {tab.id === 'movie' 
                          ? (activeCategory === 'anime' ? 'Anime Movie' : activeCategory === 'hh3d' ? 'HH3D Movie' : 'Phim Movie') 
                          : tab.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Movie Grid */}
              <div className="movie-grid-auto" style={{ display: 'grid' }}>
                {isLoading ? (
                  Array.from({ length: 15 }).map((_, idx) => (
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
                    .slice(0, 15)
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
                      borderRadius: '4px',
                      fontSize: '13px',
                      fontWeight: 700,
                      background:
                        currentPage === 1 ? 'rgba(255, 255, 255, 0.02)' : 'rgba(255, 255, 255, 0.08)',
                      border: 'none',
                      color: currentPage === 1 ? 'rgba(255, 255, 255, 0.2)' : '#cbd5e1',
                      cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      transition: 'all 0.15s ease',
                    }}
                    onMouseEnter={(e) => {
                      if (currentPage !== 1) e.currentTarget.style.color = '#f59e0b';
                    }}
                    onMouseLeave={(e) => {
                      if (currentPage !== 1) e.currentTarget.style.color = '#cbd5e1';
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
                          width: '36px',
                          height: '36px',
                          borderRadius: '4px',
                          fontSize: '13px',
                          fontWeight: isActive ? 800 : 600,
                          background: isActive
                            ? '#f59e0b'
                            : 'rgba(255, 255, 255, 0.06)',
                          border: 'none',
                          color: isActive ? '#000000' : '#cbd5e1',
                          cursor: 'pointer',
                          transition: 'all 0.15s ease',
                        }}
                        onMouseEnter={(e) => {
                          if (!isActive) e.currentTarget.style.color = '#f59e0b';
                        }}
                        onMouseLeave={(e) => {
                          if (!isActive) e.currentTarget.style.color = '#cbd5e1';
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
                      borderRadius: '4px',
                      fontSize: '13px',
                      fontWeight: 700,
                      background:
                        currentPage === totalPages
                          ? 'rgba(255, 255, 255, 0.02)'
                          : 'rgba(255, 255, 255, 0.08)',
                      border: 'none',
                      color: currentPage === totalPages ? 'rgba(255, 255, 255, 0.2)' : '#cbd5e1',
                      cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      transition: 'all 0.15s ease',
                    }}
                    onMouseEnter={(e) => {
                      if (currentPage !== totalPages) e.currentTarget.style.color = '#f59e0b';
                    }}
                    onMouseLeave={(e) => {
                      if (currentPage !== totalPages) e.currentTarget.style.color = '#cbd5e1';
                    }}
                  >
                    Sau <ChevronRight size={16} />
                  </button>
                </div>
              )}
            </section>
          </div>

          {/* CỘT PHẢI (DESKTOP): Khối Bình Luận Sôi Nổi (Ở TRÊN) + Phim Sắp Chiếu Trailer (Ở DƯỚI) */}
          <div className="home-main-right-col">
            <HotDiscussionSidebar />
            <div className="desktop-upcoming-wrapper">
              <UpcomingMoviesSection />
            </div>
          </div>
        </div>

        {/* PHIM SẮP CHIẾU (MOBILE): Hiện ở dưới cùng của toàn bộ trang */}
        <div className="mobile-upcoming-bottom">
          <UpcomingMoviesSection />
        </div>
      </div>
    </div>
  );
}