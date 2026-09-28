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
  { id: 'spring', slugPrefix: 'spring', viSlug: 'xuan', name: 'Mùa Xuân', icon: Flower2, color: 'var(--primary, #0680FF)', gradient: 'rgba(255, 255, 255, 0.08)' },
  { id: 'summer', slugPrefix: 'summer', viSlug: 'he', name: 'Mùa Hè', icon: Sun, color: 'var(--primary, #0680FF)', gradient: 'rgba(255, 255, 255, 0.08)' },
  { id: 'fall', slugPrefix: 'fall', viSlug: 'thu', name: 'Mùa Thu', icon: TreeDeciduous, color: 'var(--primary, #0680FF)', gradient: 'rgba(255, 255, 255, 0.08)' },
  { id: 'winter', slugPrefix: 'winter', viSlug: 'dong', name: 'Mùa Đông', icon: Snowflake, color: 'var(--primary, #0680FF)', gradient: 'rgba(255, 255, 255, 0.08)' },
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
        {/* ================= HERO HEADER BANNER (Phẳng, không đóng khung hộp) ================= */}
        <div
          style={{
            position: 'relative',
            padding: '20px 0 28px 0',
            marginBottom: '20px',
          }}
        >
          {/* Ambient Glow */}
          <div
            style={{
              position: 'absolute',
              top: '-60px',
              left: '0',
              width: '450px',
              height: '250px',
              borderRadius: '50%',
              background: 'radial-gradient(circle, rgba(6, 128, 255, 0.08) 0%, transparent 70%)',
              filter: 'blur(50px)',
              pointerEvents: 'none',
            }}
          />

          <div style={{ position: 'relative', zIndex: 2 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
              <span
                style={{
                  display: 'inline-flex',
                  alignItems: 'center',
                  gap: '6px',
                  background: 'rgba(255, 255, 255, 0.08)',
                  border: '1px solid rgba(255, 255, 255, 0.16)',
                  color: '#ffffff',
                  fontSize: '11px',
                  fontWeight: 800,
                  padding: '4px 10px',
                  borderRadius: '6px',
                  letterSpacing: '0.5px',
                  textTransform: 'uppercase',
                }}
              >
                <SeasonIcon size={13} color="var(--primary, #0680FF)" />
                {currentSeason.name.toUpperCase()} {year}
              </span>
            </div>

            <h1
              style={{
                fontSize: '28px',
                fontWeight: 900,
                color: '#ffffff',
                letterSpacing: '-0.4px',
                margin: '0 0 8px 0',
                lineHeight: 1.25,
              }}
            >
              Anime {currentSeason.name} {year}
            </h1>

            <p
              style={{
                fontSize: '13.5px',
                color: 'rgba(255, 255, 255, 0.7)',
                lineHeight: 1.5,
                margin: '0 0 16px 0',
              }}
            >
              Khám phá trọn bộ các bộ Anime của {currentSeason.name} {year}. Cập nhật tập mới nhất mỗi tuần.
            </p>

            {/* Quick stats (Inline không viền hộp) */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '20px', flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', color: '#cbd5e1', fontWeight: 600 }}>
                <Layers size={14} color="#cbd5e1" />
                <span><strong style={{ color: '#fff' }}>{movies.length || 60}+</strong> Bộ Anime</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', color: '#cbd5e1', fontWeight: 600 }}>
                <Star size={14} color="var(--star-yellow, #f59e0b)" fill="var(--star-yellow, #f59e0b)" />
                <span>Đánh giá trung bình: <strong style={{ color: 'var(--star-yellow, #f59e0b)' }}>9.6/10</strong></span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12.5px', color: '#cbd5e1', fontWeight: 600 }}>
                <Calendar size={14} color="#cbd5e1" />
                <span>Cập nhật Vietsub mỗi ngày</span>
              </div>
            </div>
          </div>
        </div>

        {/* ================= FILTER CONTROLS & SEARCH BAR (Phẳng, không hộp bọc ngoài) ================= */}
        <div
          style={{
            marginBottom: '24px',
            display: 'flex',
            flexDirection: 'column',
            gap: '14px',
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
                flex: '1 1 260px',
                maxWidth: '380px',
              }}
            >
              <Search
                size={15}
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
                  height: '36px',
                  padding: '0 14px 0 34px',
                  borderRadius: '4px',
                  background: 'rgba(255, 255, 255, 0.07)',
                  border: 'none',
                  color: '#fff',
                  fontSize: '12.5px',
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
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {SORT_OPTIONS.map((opt) => {
                  const active = sortBy === opt.id;
                  return (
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
                        fontWeight: active ? 700 : 500,
                        background: active ? 'rgba(255, 255, 255, 0.08)' : 'rgba(255, 255, 255, 0.04)',
                        color: active ? 'var(--primary, #0680FF)' : '#cbd5e1',
                        border: active ? '1px solid var(--primary, #0680FF)' : '1px solid transparent',
                        cursor: 'pointer',
                        transition: 'all 0.15s ease',
                      }}
                      onMouseEnter={(e) => {
                        if (!active) {
                          e.currentTarget.style.color = '#ffffff';
                          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (!active) {
                          e.currentTarget.style.color = '#cbd5e1';
                          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.04)';
                        }
                      }}
                    >
                      {opt.label}
                    </button>
                  );
                })}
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
                    padding: '6px 13px',
                    borderRadius: '6px',
                    fontSize: '12px',
                    fontWeight: active ? 700 : 500,
                    background: active ? 'rgba(255, 255, 255, 0.08)' : 'rgba(255, 255, 255, 0.04)',
                    color: active ? 'var(--primary, #0680FF)' : '#cbd5e1',
                    border: active ? '1px solid var(--primary, #0680FF)' : '1px solid transparent',
                    cursor: 'pointer',
                    whiteSpace: 'nowrap',
                    transition: 'all 0.15s ease',
                    flexShrink: 0,
                  }}
                  onMouseEnter={(e) => {
                    if (!active) {
                      e.currentTarget.style.color = '#ffffff';
                      e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!active) {
                      e.currentTarget.style.color = '#cbd5e1';
                      e.currentTarget.style.background = 'rgba(255, 255, 255, 0.04)';
                    }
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
              border: 'none',
            }}
          >
            <SeasonIcon size={36} color="var(--primary, #0680FF)" style={{ margin: '0 auto 12px' }} />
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
                background: 'rgba(255, 255, 255, 0.08)',
                border: '1px solid var(--primary, #0680FF)',
                color: 'var(--primary, #0680FF)',
                fontSize: '13px',
                fontWeight: 700,
                cursor: 'pointer',
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.12)';
                e.currentTarget.style.color = '#ffffff';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                e.currentTarget.style.color = 'var(--primary, #0680FF)';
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
                background: 'rgba(255, 255, 255, 0.06)',
                color: currentPage === 1 ? 'rgba(255,255,255,0.25)' : '#cbd5e1',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                fontSize: '13px',
                fontWeight: 600,
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={(e) => {
                if (currentPage !== 1) e.currentTarget.style.color = '#ffffff';
              }}
              onMouseLeave={(e) => {
                if (currentPage !== 1) e.currentTarget.style.color = '#cbd5e1';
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
                const isCurrent = currentPage === pageNum;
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
                      background: isCurrent ? 'rgba(255, 255, 255, 0.08)' : 'rgba(255, 255, 255, 0.04)',
                      border: isCurrent ? '1px solid var(--primary, #0680FF)' : '1px solid transparent',
                      color: isCurrent ? 'var(--primary, #0680FF)' : '#cbd5e1',
                      cursor: 'pointer',
                      fontSize: '13px',
                      fontWeight: isCurrent ? 800 : 600,
                      transition: 'all 0.15s ease',
                    }}
                    onMouseEnter={(e) => {
                      if (!isCurrent) e.currentTarget.style.color = '#ffffff';
                    }}
                    onMouseLeave={(e) => {
                      if (!isCurrent) e.currentTarget.style.color = '#cbd5e1';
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
                background: 'rgba(255, 255, 255, 0.06)',
                color: currentPage === totalPages ? 'rgba(255,255,255,0.25)' : '#cbd5e1',
                border: '1px solid rgba(255, 255, 255, 0.08)',
                cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                fontSize: '13px',
                fontWeight: 600,
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={(e) => {
                if (currentPage !== totalPages) e.currentTarget.style.color = '#ffffff';
              }}
              onMouseLeave={(e) => {
                if (currentPage !== totalPages) e.currentTarget.style.color = '#cbd5e1';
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
