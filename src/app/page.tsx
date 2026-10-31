'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import { useUser } from '@/context/UserContext';
import { HomeHeroSection } from '@/components/HomeHeroSection';
import { QuickPromoCards } from '@/components/QuickPromoCards';
import { LatestUpdatesSection } from '@/components/LatestUpdatesSection';
import { TrendingRankedRow } from '@/components/TrendingRankedRow';
import { ContinueWatchingRow } from '@/components/ContinueWatchingRow';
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
  const { activeCategory, isLoggedIn, showToast } = useUser();
  const [activeTab, setActiveTab] = useState<HomeTabId>('popular');
  const [currentPage, setCurrentPage] = useState(1);
  const [popularMovies, setPopularMovies] = useState<Movie[]>([]);
  /** Top HH3D/Anime: danh sách curated cứng (featured) cho Bảng Xếp Hạng phía dưới */
  const [featuredTopMovies, setFeaturedTopMovies] = useState<Movie[]>([]);
  /** Đang Hot Hôm Nay: 4 anime mới nhất ghim trên top + phim hot mới nhất cho Hero */
  const [hotTodayMovies, setHotTodayMovies] = useState<Movie[]>([]);
  const [totalPages, setTotalPages] = useState(1);
  const [, setTotalItems] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [isFeaturedLoading, setIsFeaturedLoading] = useState(true);
  const [isHotTodayLoading, setIsHotTodayLoading] = useState(true);

  const [renderedCount, setRenderedCount] = useState(20);
  const loadMoreSentinelRef = useRef<HTMLDivElement>(null);
  const popularSectionRef = useRef<HTMLDivElement>(null);
  // Tập hợp slug đã hiển thị — lọc trùng lặp across pages (không reset khi đổi trang)
  const seenSlugsRef = useRef<Set<string>>(new Set());

  // Hiển thị toast nhắc đăng nhập điểm danh khi mới vào web (1 lần mỗi phiên)
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (isLoggedIn) return; // Nếu đã đăng nhập thì không bao giờ hiển thị

    // Kiểm tra nhanh session trong localStorage
    try {
      const hasSession = Object.keys(localStorage).some(k => k.startsWith('sb-') && k.endsWith('-auth-token')) ||
                         Boolean(localStorage.getItem('filmove_current_account'));
      if (hasSession) return;
    } catch {}

    const hasSeenLoginToast = sessionStorage.getItem('filmove_login_checkin_toast_shown');
    if (!hasSeenLoginToast) {
      const timer = setTimeout(() => {
        // Kiểm tra lại trước khi hiện: nếu user đã login thì hủy bỏ ngay
        try {
          const hasSession = Object.keys(localStorage).some(k => k.startsWith('sb-') && k.endsWith('-auth-token')) ||
                             Boolean(localStorage.getItem('filmove_current_account'));
          if (hasSession) return;
        } catch {}

        sessionStorage.setItem('filmove_login_checkin_toast_shown', '1');
        showToast('Đăng nhập để điểm danh nhận EXP!');
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [isLoggedIn, showToast]);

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

  // 1. Top HH3D / Anime phía dưới — danh sách curated cố định như cũ
  useEffect(() => {
    let isSubscribed = true;
    setIsFeaturedLoading(true);

    const timeoutId = setTimeout(() => {
      if (isSubscribed) setIsFeaturedLoading(false);
    }, 12000);

    fetch(`/api/movies?featured=true&category=${activeCategory}&limit=20`)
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

  // 2. Top Phim Đang Hot (Hero Spotlight) — Nhiều lượt xem + Năm 2026 (Bắt buộc 15 phim)
  useEffect(() => {
    let isSubscribed = true;
    setIsHotTodayLoading(true);
    setHotTodayMovies([]); // Reset ngay để Skeleton hiện lập tức khi đổi tab

    fetch(`/api/movies?hero=true&category=${activeCategory}&limit=12`)
      .then((res) => res.json())
      .then((json) => {
        if (!isSubscribed) return;
        if (json.success && Array.isArray(json.movies) && json.movies.length > 0) {
          setHotTodayMovies(json.movies);
        }
      })
      .catch((err) => console.error('Failed to load hero API:', err))
      .finally(() => {
        if (isSubscribed) setIsHotTodayLoading(false);
      });

    return () => {
      isSubscribed = false;
    };
  }, [activeCategory]);

  // 3. Fetch Tab Movies (Khám phá) — mỗi trang 20 phim, dedupe chỉ trong trang hiện tại
  useEffect(() => {
    let isSubscribed = true;
    setIsLoading(true);

    fetch(`/api/movies?category=${activeCategory}&page=${currentPage}&limit=20&sort=${activeTab}`)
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
    setRenderedCount(20);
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
    <div className="home-page-container" suppressHydrationWarning style={{ paddingTop: '0px', paddingBottom: '32px' }}>
      {/* ================= 1. MASTER SPOTLIGHT HUB (FULL SCREEN CINEMATIC HERO BANNER) ================= */}
      <HomeHeroSection
        movies={hotTodayMovies}
        topHotMovies={hotTodayMovies}
        isLoading={isHotTodayLoading}
      />

      <div className="container home-main-container" suppressHydrationWarning style={{ marginTop: '0px' }}>
        {/* ================= 2. TIẾP TỤC XEM ================= */}
        <ContinueWatchingRow />

        {/* ================= 3. KHỐI MỚI CẬP NHẬT & LỊCH CHIẾU (THANH CHẮN NGANG) ================= */}
        <LatestUpdatesSection />

        {/* ================= 4. 2 THẺ QUICK PROMO (ROW MÙA HÈ VỚI CỘNG ĐỒNG) ================= */}
        <QuickPromoCards />

        {/* ================= BỐ CỤC CHÍNH 2 CỘT ================= */}
        <div className="home-main-split-layout">
          {/* CỘT TRÁI: Top Anime/HH3D + Khám Phá Phim */}
          <div className="home-main-left-col">
            {/* Top Anime / HH3D (10 Card) */}
            {activeCategory !== 'hh3d' && (
              <TrendingRankedRow
                movies={featuredTopMovies}
                isLoading={isFeaturedLoading && featuredTopMovies.length === 0}
              />
            )}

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
                  <LayoutGrid size={18} color="var(--primary, #0680FF)" />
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

                {/* Các nút Tab bên phải (Không viền, chữ xanh, bg giữ nguyên) */}
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  {HOME_TABS.map((tab) => {
                    const isActive = activeTab === tab.id;
                    return (
                      <button
                        key={tab.id}
                        suppressHydrationWarning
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
                          fontWeight: isActive ? 800 : 600,
                          cursor: 'pointer',
                          transition: 'all 0.2s ease',
                          border: 'none',
                          background: 'rgba(255, 255, 255, 0.06)',
                          color: isActive ? 'var(--primary, #0680FF)' : '#94a3b8',
                          boxShadow: 'none',
                        }}
                        onMouseEnter={(e) => {
                          if (!isActive) {
                            e.currentTarget.style.color = '#ffffff';
                            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
                          }
                        }}
                        onMouseLeave={(e) => {
                          if (!isActive) {
                            e.currentTarget.style.color = '#94a3b8';
                            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.06)';
                          }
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
                  Array.from({ length: 20 }).map((_, idx) => (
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
                    .slice(0, 20)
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
                      if (currentPage !== 1) e.currentTarget.style.color = 'var(--primary, #0680FF)';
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
                            ? 'var(--primary, #0680FF)'
                            : 'rgba(255, 255, 255, 0.06)',
                          border: 'none',
                          color: isActive ? '#ffffff' : '#cbd5e1',
                          cursor: 'pointer',
                          transition: 'all 0.15s ease',
                        }}
                        onMouseEnter={(e) => {
                          if (!isActive) e.currentTarget.style.color = 'var(--primary, #0680FF)';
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
                      if (currentPage !== totalPages) e.currentTarget.style.color = 'var(--primary, #0680FF)';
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