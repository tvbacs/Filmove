'use client';

import React, { useState, useEffect, useMemo, use, Suspense } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Movie } from '@/types/movie';
import { MovieCard } from '@/components/MovieCard';
import {
  Flame,
  Star,
  Search,
  ArrowUpDown,
  Calendar,
  Layers,
  ChevronLeft,
  ChevronRight,
  Sun,
  Snowflake,
  Flower2,
  TreeDeciduous,
} from 'lucide-react';

const SEASONS_CONFIG = [
  { id: 'spring', slugPrefix: 'spring', viSlug: 'xuan', name: 'Mùa Xuân', icon: Flower2, color: '#10b981', gradient: 'linear-gradient(135deg, #10b981, #059669)' },
  { id: 'summer', slugPrefix: 'summer', viSlug: 'he', name: 'Mùa Hè', icon: Sun, color: '#f59e0b', gradient: 'linear-gradient(135deg, #f59e0b, #ef4444)' },
  { id: 'fall', slugPrefix: 'fall', viSlug: 'thu', name: 'Mùa Thu', icon: TreeDeciduous, color: '#f97316', gradient: 'linear-gradient(135deg, #f97316, #dc2626)' },
  { id: 'winter', slugPrefix: 'winter', viSlug: 'dong', name: 'Mùa Đông', icon: Snowflake, color: '#38bdf8', gradient: 'linear-gradient(135deg, #38bdf8, #2563eb)' },
];

const AVAILABLE_YEARS = [2026, 2025, 2024, 2023, 2022];

const SEASON_TABS = [
  { id: 'all', label: 'Tất Cả Phim' },
  { id: 'ongoing', label: 'Đang Chiếu' },
  { id: 'completed', label: 'Hoàn Tất' },
  { id: 'action', label: 'Hành Động' },
  { id: 'isekai', label: 'Chuyển Sinh / Isekai' },
  { id: 'magic', label: 'Phép Thuật' },
  { id: 'school', label: 'Học Đường' },
  { id: 'comedy', label: 'Hài Hước' },
  { id: 'adventure', label: 'Phiêu Lưu' },
];

const SORT_OPTIONS = [
  { id: 'popular', label: 'Nổi Bật Nhất' },
  { id: 'rating', label: 'Đánh Giá Cao' },
  { id: 'latest', label: 'Mới Cập Nhật' },
  { id: 'views', label: 'Lượt Xem Nhiều' },
];

function parseSeasonSlug(slug: string): { seasonId: string; year: number } {
  const normalized = (slug || '').toLowerCase();
  
  // Extract year
  const yearMatch = normalized.match(/\d{4}/);
  const year = yearMatch ? parseInt(yearMatch[0], 10) : 2026;

  // Extract season
  if (normalized.includes('spring') || normalized.includes('xuan')) return { seasonId: 'spring', year };
  if (normalized.includes('fall') || normalized.includes('autumn') || normalized.includes('thu')) return { seasonId: 'fall', year };
  if (normalized.includes('winter') || normalized.includes('dong')) return { seasonId: 'winter', year };
  // Default to summer
  return { seasonId: 'summer', year };
}

function SeasonPageContent({ slug }: { slug: string }) {
  const router = useRouter();
  const { seasonId, year } = useMemo(() => parseSeasonSlug(slug), [slug]);
  const currentSeason = SEASONS_CONFIG.find((s) => s.id === seasonId) || SEASONS_CONFIG[1];

  const [movies, setMovies] = useState<Movie[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedTab, setSelectedTab] = useState('all');
  const [sortBy, setSortBy] = useState<'popular' | 'rating' | 'latest' | 'views'>('popular');
  const [searchQuery, setSearchQuery] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 20;

  useEffect(() => {
    let isSubscribed = true;
    setIsLoading(true);

    // Fetch Anime list with year & category
    fetch(`/api/movies?category=anime&limit=60&year=${year}`)
      .then((res) => res.json())
      .then((data) => {
        if (!isSubscribed) return;
        const fetchedMovies: Movie[] = data.movies || data.data || [];
        setMovies(fetchedMovies);
      })
      .catch((err) => {
        console.error('Failed to load Season Anime data:', err);
      })
      .finally(() => {
        if (isSubscribed) setIsLoading(false);
      });

    return () => {
      isSubscribed = false;
    };
  }, [seasonId, year]);

  // Filter & Sort Logic
  const filteredAndSortedMovies = useMemo(() => {
    let list = [...movies];

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (m) =>
          m.title.toLowerCase().includes(q) ||
          (m.originalTitle && m.originalTitle.toLowerCase().includes(q)) ||
          (m.genres && m.genres.some((g) => g.toLowerCase().includes(q)))
      );
    }

    // Tab filter
    if (selectedTab === 'ongoing') {
  list = list.filter((m) => m.status === 'ongoing');
} else if (selectedTab === 'completed') {
  list = list.filter((m) => m.status === 'completed');
} else if (selectedTab === 'action') {
      list = list.filter((m) =>
        m.genres?.some((g) => g.toLowerCase().includes('hành động') || g.toLowerCase().includes('action'))
      );
    } else if (selectedTab === 'isekai') {
      list = list.filter((m) =>
        m.genres?.some(
          (g) =>
            g.toLowerCase().includes('isekai') ||
            g.toLowerCase().includes('chuyển sinh') ||
            g.toLowerCase().includes('trọng sinh')
        )
      );
    } else if (selectedTab === 'magic') {
      list = list.filter((m) =>
        m.genres?.some((g) => g.toLowerCase().includes('phép thuật') || g.toLowerCase().includes('magic'))
      );
    } else if (selectedTab === 'school') {
      list = list.filter((m) =>
        m.genres?.some((g) => g.toLowerCase().includes('học đường') || g.toLowerCase().includes('school'))
      );
    } else if (selectedTab === 'comedy') {
      list = list.filter((m) =>
        m.genres?.some((g) => g.toLowerCase().includes('hài hước') || g.toLowerCase().includes('comedy'))
      );
    } else if (selectedTab === 'adventure') {
      list = list.filter((m) =>
        m.genres?.some((g) => g.toLowerCase().includes('phiêu lưu') || g.toLowerCase().includes('adventure'))
      );
    }

    // Sorting
    list.sort((a, b) => {
      if (sortBy === 'rating') return (b.rating || 0) - (a.rating || 0);
      if (sortBy === 'views') return (b.views || 0) - (a.views || 0);
      if (sortBy === 'latest') return (b.currentEpisode || 0) - (a.currentEpisode || 0);
      const scoreA = (a.isHot ? 100 : 0) + (a.rating || 8) * 10;
      const scoreB = (b.isHot ? 100 : 0) + (b.rating || 8) * 10;
      return scoreB - scoreA;
    });

    return list;
  }, [movies, selectedTab, sortBy, searchQuery]);

  // Pagination
  const totalPages = Math.max(1, Math.ceil(filteredAndSortedMovies.length / itemsPerPage));
  const paginatedMovies = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredAndSortedMovies.slice(start, start + itemsPerPage);
  }, [filteredAndSortedMovies, currentPage, itemsPerPage]);

  const handleTabChange = (tabId: string) => {
    setSelectedTab(tabId);
    setCurrentPage(1);
  };

  const SeasonIcon = currentSeason.icon;

  return (
    <div style={{ paddingTop: '24px', paddingBottom: '70px' }}>
      <div className="container">
        {/* ================= HERO HEADER BANNER ================= */}
        <div
          style={{
            position: 'relative',
            borderRadius: '16px',
            overflow: 'hidden',
            padding: '36px 32px',
            marginBottom: '32px',
            background: 'linear-gradient(135deg, #18191d 0%, #1f2937 50%, #0f172a 100%)',
            border: '1px solid rgba(255, 255, 255, 0.08)',
            boxShadow: '0 12px 36px rgba(0, 0, 0, 0.4)',
          }}
        >
          {/* Decorative background glow */}
          <div
            style={{
              position: 'absolute',
              top: '-40px',
              right: '-40px',
              width: '320px',
              height: '320px',
              borderRadius: '50%',
              background: `radial-gradient(circle, ${currentSeason.color}35 0%, transparent 70%)`,
              filter: 'blur(40px)',
              pointerEvents: 'none',
            }}
          />

          <div style={{ position: 'relative', zIndex: 2, maxWidth: '780px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: currentSeason.gradient,
                  color: '#000',
                  fontSize: '11px',
                  fontWeight: 900,
                  padding: '4px 12px',
                  borderRadius: '999px',
                  letterSpacing: '0.6px',
                  textTransform: 'uppercase',
                }}
              >
                <SeasonIcon size={13} fill="#000" />
                {currentSeason.name.toUpperCase()} {year}
              </span>
            </div>

            <h1
              style={{
                fontSize: '32px',
                fontWeight: 900,
                color: '#ffffff',
                letterSpacing: '-0.5px',
                margin: '0 0 12px 0',
                lineHeight: 1.25,
              }}
            >
              Anime {currentSeason.name} {year}
            </h1>

            <p
              style={{
                fontSize: '14px',
                color: 'rgba(255, 255, 255, 0.75)',
                lineHeight: 1.6,
                margin: '0 0 20px 0',
              }}
            >
              Khám phá trọn bộ các bộ Anime của {currentSeason.name} {year}. Cập nhật tập mới nhất mỗi tuần.
            </p>

            {/* Quick stats badges */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px', flexWrap: 'wrap' }}>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: 'rgba(255, 255, 255, 0.08)',
                  padding: '6px 14px',
                  borderRadius: '8px',
                  fontSize: '12px',
                  color: '#fff',
                  fontWeight: 700,
                }}
              >
                <Layers size={14} color={currentSeason.color} />
                <span>{movies.length || 50}+ Bộ Anime</span>
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: 'rgba(255, 255, 255, 0.08)',
                  padding: '6px 14px',
                  borderRadius: '8px',
                  fontSize: '12px',
                  color: '#fff',
                  fontWeight: 700,
                }}
              >
                <Star size={14} color="#f59e0b" fill="#f59e0b" />
                <span>Đánh giá trung bình: 9.6/10</span>
              </div>
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: 'rgba(255, 255, 255, 0.08)',
                  padding: '6px 14px',
                  borderRadius: '8px',
                  fontSize: '12px',
                  color: '#fff',
                  fontWeight: 700,
                }}
              >
                <Calendar size={14} color="#38bdf8" />
                <span>Cập nhật Vietsub mỗi ngày</span>
              </div>
            </div>
          </div>
        </div>

        {/* ================= FILTER CONTROLS & SEARCH BAR ================= */}
        <div
          style={{
            background: 'var(--bg-secondary, #18191d)',
            borderRadius: '12px',
            padding: '16px 20px',
            marginBottom: '28px',
            border: '1px solid rgba(255, 255, 255, 0.06)',
            display: 'flex',
            flexDirection: 'column',
            gap: '16px',
          }}
        >
          {/* Top Row: Search & Sort */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: '14px',
              flexWrap: 'wrap',
            }}
          >
            {/* Search within Season */}
            <div
              style={{
                position: 'relative',
                flex: '1 1 280px',
                maxWidth: '420px',
              }}
            >
              <Search
                size={16}
                style={{
                  position: 'absolute',
                  left: '12px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  color: 'var(--text-muted)',
                  pointerEvents: 'none',
                }}
              />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                placeholder={`Tìm anime trong ${currentSeason.name} ${year}...`}
                style={{
                  width: '100%',
                  padding: '9px 14px 9px 36px',
                  borderRadius: '8px',
                  background: 'rgba(255, 255, 255, 0.06)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  color: '#fff',
                  fontSize: '13px',
                  outline: 'none',
                  boxSizing: 'border-box',
                }}
              />
            </div>

            {/* Sort selector */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span
                style={{
                  fontSize: '12px',
                  color: 'var(--text-muted)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '4px',
                  fontWeight: 600,
                }}
              >
                <ArrowUpDown size={13} /> Sắp xếp:
              </span>
              <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                {SORT_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => {
                      setSortBy(opt.id as any);
                      setCurrentPage(1);
                    }}
                    style={{
                      padding: '6px 12px',
                      borderRadius: '6px',
                      fontSize: '12px',
                      fontWeight: sortBy === opt.id ? 800 : 600,
                      background: sortBy === opt.id ? currentSeason.color : 'rgba(255, 255, 255, 0.06)',
                      color: sortBy === opt.id ? '#000000' : 'var(--text-secondary)',
                      border: 'none',
                      cursor: 'pointer',
                      transition: 'all 0.2s',
                    }}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Bottom Row: Tab Category Pills */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              overflowX: 'auto',
              scrollbarWidth: 'none',
              paddingBottom: '2px',
            }}
          >
            {SEASON_TABS.map((tab) => {
              const active = selectedTab === tab.id;
              return (
                <button
                  key={tab.id}
                  onClick={() => handleTabChange(tab.id)}
                  style={{
                    padding: '6px 14px',
                    borderRadius: '8px',
                    fontSize: '12px',
                    fontWeight: active ? 800 : 600,
                    background: active ? currentSeason.gradient : 'rgba(255, 255, 255, 0.05)',
                    color: active ? '#000000' : 'var(--text-secondary)',
                    border: 'none',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.2s',
                    flexShrink: 0,
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* ================= RESULTS STATS ================= */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginBottom: '20px',
          }}
        >
          <div style={{ fontSize: '14px', color: 'var(--text-muted)' }}>
            Hiển thị{' '}
            <span style={{ color: '#fff', fontWeight: 800 }}>
              {filteredAndSortedMovies.length}
            </span>{' '}
            bộ anime {currentSeason.name.toLowerCase()} {year}
            {searchQuery && ` khớp với từ khóa "${searchQuery}"`}
          </div>
        </div>

        {/* ================= ANIME MOVIES GRID ================= */}
        {isLoading ? (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))',
              gap: '18px',
            }}
          >
            {Array.from({ length: 12 }).map((_, idx) => (
              <div
                key={idx}
                style={{
                  width: '100%',
                  aspectRatio: '2 / 2.6',
                  borderRadius: 'var(--radius-card)',
                  backgroundColor: '#18191d',
                  overflow: 'hidden',
                }}
              >
                <div className="skeleton-shimmer" style={{ width: '100%', height: '100%' }} />
              </div>
            ))}
          </div>
        ) : filteredAndSortedMovies.length === 0 ? (
          <div
            style={{
              textAlign: 'center',
              padding: '60px 20px',
              background: 'var(--bg-secondary, #18191d)',
              borderRadius: '12px',
              border: '1px dashed rgba(255, 255, 255, 0.1)',
            }}
          >
            <SeasonIcon size={36} color={currentSeason.color} style={{ margin: '0 auto 12px' }} />
            <h3 style={{ fontSize: '16px', color: '#fff', margin: '0 0 6px 0' }}>
              Không tìm thấy anime nào phù hợp
            </h3>
            <p style={{ fontSize: '13px', color: 'var(--text-muted)', margin: '0 0 16px 0' }}>
              Hãy thử chọn danh mục khác hoặc xóa bộ lọc tìm kiếm.
            </p>
            <button
              onClick={() => {
                setSelectedTab('all');
                setSearchQuery('');
              }}
              style={{
                padding: '8px 18px',
                borderRadius: '6px',
                background: currentSeason.color,
                color: '#000',
                fontSize: '13px',
                fontWeight: 800,
                border: 'none',
                cursor: 'pointer',
              }}
            >
              Xem tất cả Anime {currentSeason.name}
            </button>
          </div>
        ) : (
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(170px, 1fr))',
              gap: '18px',
            }}
          >
            {paginatedMovies.map((movie) => (
              <MovieCard key={movie.id || movie.slug} movie={movie} />
            ))}
          </div>
        )}

        {/* ================= PAGINATION ================= */}
        {totalPages > 1 && (
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
              marginTop: '40px',
            }}
          >
            <button
              onClick={() => {
                setCurrentPage((p) => Math.max(1, p - 1));
                window.scrollTo({ top: 300, behavior: 'smooth' });
              }}
              disabled={currentPage === 1}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                padding: '8px 14px',
                borderRadius: '8px',
                background: 'rgba(255, 255, 255, 0.08)',
                color: currentPage === 1 ? 'rgba(255,255,255,0.25)' : '#fff',
                border: 'none',
                cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                fontSize: '13px',
                fontWeight: 700,
              }}
            >
              <ChevronLeft size={16} /> Trang trước
            </button>

            {Array.from({ length: totalPages }).map((_, idx) => {
              const pageNum = idx + 1;
              if (
                pageNum === 1 ||
                pageNum === totalPages ||
                (pageNum >= currentPage - 2 && pageNum <= currentPage + 2)
              ) {
                return (
                  <button
                    key={pageNum}
                    onClick={() => {
                      setCurrentPage(pageNum);
                      window.scrollTo({ top: 300, behavior: 'smooth' });
                    }}
                    style={{
                      width: '36px',
                      height: '36px',
                      borderRadius: '8px',
                      background: currentPage === pageNum ? currentSeason.color : 'rgba(255, 255, 255, 0.06)',
                      color: currentPage === pageNum ? '#000000' : '#ffffff',
                      border: 'none',
                      cursor: 'pointer',
                      fontSize: '13px',
                      fontWeight: 800,
                    }}
                  >
                    {pageNum}
                  </button>
                );
              }
              if (pageNum === currentPage - 3 || pageNum === currentPage + 3) {
                return (
                  <span key={pageNum} style={{ color: 'var(--text-muted)', padding: '0 4px' }}>
                    ...
                  </span>
                );
              }
              return null;
            })}

            <button
              onClick={() => {
                setCurrentPage((p) => Math.min(totalPages, p + 1));
                window.scrollTo({ top: 300, behavior: 'smooth' });
              }}
              disabled={currentPage === totalPages}
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                padding: '8px 14px',
                borderRadius: '8px',
                background: 'rgba(255, 255, 255, 0.08)',
                color: currentPage === totalPages ? 'rgba(255,255,255,0.25)' : '#fff',
                border: 'none',
                cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                fontSize: '13px',
                fontWeight: 700,
              }}
            >
              Trang sau <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

export default function SeasonPage({ params }: { params: Promise<{ slug: string }> }) {
  const resolvedParams = use(params);
  return (
    <Suspense
      fallback={
        <div className="container" style={{ paddingTop: '40px', paddingBottom: '60px' }}>
          <div className="skeleton-shimmer" style={{ width: '100%', height: '260px', borderRadius: '16px' }} />
        </div>
      }
    >
      <SeasonPageContent slug={resolvedParams.slug} />
    </Suspense>
  );
}
