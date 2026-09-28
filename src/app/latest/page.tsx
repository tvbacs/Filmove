'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { Movie } from '@/types/movie';
import { useUser } from '@/context/UserContext';
import { normalizeMovieTitle } from '@/services/movieApi';
import { Sparkles, ChevronLeft, ChevronRight, Filter } from 'lucide-react';

const CATEGORY_TABS = [
  { id: 'all', label: 'Tất Cả' },
  { id: 'hh3d', label: 'Hoạt Hình 3D (HH3D)' },
  { id: 'anime', label: 'Anime Nhật Bản' },
] as const;

function formatUpdateDate(dateStr?: string, fallbackYear?: number): string {
  if (!dateStr) return `${fallbackYear || 2026}`;
  try {
    const d = new Date(dateStr);
    if (!isNaN(d.getTime())) {
      const year = d.getFullYear();
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const day = String(d.getDate()).padStart(2, '0');
      return `${day}/${month}/${year}`;
    }
  } catch {}
  return `${fallbackYear || 2026}`;
}

export default function LatestUpdatesPage() {
  const { activeCategory: globalCat } = useUser();
  const [category, setCategory] = useState<'all' | 'hh3d' | 'anime'>(
    globalCat === 'hh3d' ? 'hh3d' : globalCat === 'anime' ? 'anime' : 'all'
  );
  const [currentPage, setCurrentPage] = useState<number>(1);
  const [movies, setMovies] = useState<Movie[]>([]);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalItems, setTotalItems] = useState<number>(0);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const topRef = useRef<HTMLDivElement>(null);

  const limit = 20;

  useEffect(() => {
    let isSubscribed = true;
    setIsLoading(true);

    fetch(`/api/movies?category=${category}&sort=latest&page=${currentPage}&limit=${limit}`)
      .then((res) => res.json())
      .then((json) => {
        if (!isSubscribed) return;
        if (json.success && Array.isArray(json.movies)) {
          setMovies(json.movies);
          if (json.totalPages) setTotalPages(json.totalPages);
          if (json.totalItems) setTotalItems(json.totalItems);
        }
      })
      .catch((err) => console.error('Failed to load latest updates page:', err))
      .finally(() => {
        if (isSubscribed) setIsLoading(false);
      });

    return () => {
      isSubscribed = false;
    };
  }, [category, currentPage]);

  const handleCategoryChange = (cat: 'all' | 'hh3d' | 'anime') => {
    if (category !== cat) {
      setCategory(cat);
      setCurrentPage(1);
    }
  };

  const handlePageChange = (p: number) => {
    setCurrentPage(p);
    if (topRef.current) {
      topRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  // Pagination generator
  const getPaginationPages = () => {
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
  };

  return (
    <div
      ref={topRef}
      className="latest-page-container"
      style={{
        paddingBottom: '60px',
        minHeight: '100vh',
        background: 'var(--bg-primary, #121316)',
      }}
    >
      <div className="container">
        {/* Page Header */}
        <div style={{ marginBottom: '18px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
            <div
              style={{
                width: '4px',
                height: '22px',
                borderRadius: '2px',
                background: 'var(--primary, #0680FF)',
              }}
            />
            <h1
              style={{
                fontSize: '22px',
                fontWeight: 900,
                color: '#ffffff',
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                margin: 0,
              }}
            >
              Mới Cập Nhật
            </h1>
          </div>
          <p style={{ fontSize: '13px', color: '#94a3b8', margin: 0, paddingLeft: '12px' }}>
            Danh sách các tập phim hoạt hình 3D và anime vừa cập nhật tập mới nhất và phim mới ra mắt
            {totalItems > 0 ? ` (${totalItems} phim)` : ''}
          </p>
        </div>

        {/* Filter / Category Selector Bar */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '10px',
            marginBottom: '20px',
            flexWrap: 'wrap',
          }}
        >
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              overflowX: 'auto',
              scrollbarWidth: 'none',
              maxWidth: '100%',
              paddingBottom: '2px',
            }}
          >
            {CATEGORY_TABS.map((tab) => {
              const isActive = category === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => handleCategoryChange(tab.id)}
                  style={{
                    padding: '7px 16px',
                    borderRadius: '6px',
                    fontSize: '13px',
                    fontWeight: isActive ? 800 : 600,
                    cursor: 'pointer',
                    transition: 'all 0.2s ease',
                    border: 'none',
                    background: isActive ? 'var(--primary, #0680FF)' : 'rgba(255, 255, 255, 0.05)',
                    color: isActive ? '#ffffff' : '#94a3b8',
                    boxShadow: isActive ? '0 2px 8px rgba(6, 128, 255, 0.35)' : 'none',
                    whiteSpace: 'nowrap',
                    flexShrink: 0,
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
                      e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
                    }
                  }}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <Link
            href="/filter?sort=latest"
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              fontSize: '12.5px',
              fontWeight: 700,
              color: '#cbd5e1',
              textDecoration: 'none',
              padding: '6px 12px',
              borderRadius: '6px',
              background: 'rgba(255, 255, 255, 0.05)',
              transition: 'all 0.15s ease',
              whiteSpace: 'nowrap',
              flexShrink: 0,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.color = '#ffffff';
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.color = '#cbd5e1';
              e.currentTarget.style.background = 'rgba(255, 255, 255, 0.05)';
            }}
          >
            <Filter size={13} />
            <span>Bộ lọc nâng cao</span>
          </Link>
        </div>

        {/* Movies Grid */}
        <div className="updates-schedule-grid" style={{ marginBottom: '36px' }}>
          {isLoading
            ? Array.from({ length: limit }).map((_, idx) => (
                <div
                  key={idx}
                  style={{
                    background: '#14151a',
                    borderRadius: '8px',
                    overflow: 'hidden',
                    border: '1px solid rgba(255, 255, 255, 0.06)',
                  }}
                >
                  <div
                    className="skeleton-shimmer"
                    style={{ width: '100%', aspectRatio: '1 / 1' }}
                  />
                  <div style={{ padding: '8px 10px', background: '#16171d' }}>
                    <div
                      className="skeleton-shimmer"
                      style={{ width: '55%', height: '10px', borderRadius: '3px', marginBottom: '6px' }}
                    />
                    <div
                      className="skeleton-shimmer"
                      style={{ width: '85%', height: '13px', borderRadius: '3px' }}
                    />
                  </div>
                </div>
              ))
            : movies.map((movie) => {
                const epText =
                  movie.status === 'completed'
                    ? movie.totalEpisodes
                      ? `Full (${movie.totalEpisodes})`
                      : 'Hoàn Tất'
                    : movie.currentEpisode && movie.currentEpisode > 0
                    ? `Tập ${movie.currentEpisode}`
                    : 'Mới';

                const dateText = formatUpdateDate(movie.updatedAt, movie.releaseYear);

                return (
                  <Link
                    key={movie.id || movie.slug}
                    href={`/movie/${movie.slug}`}
                    className="latest-update-card"
                    title={`${movie.title} - ${epText}`}
                  >
                    {/* Poster Area */}
                    <div className="latest-update-poster">
                      <img
                        src={movie.posterUrl}
                        alt={movie.title}
                        loading="lazy"
                        className="latest-update-img"
                      />

                      {/* Top Left: Category Badge */}
                      <span
                        className={movie.category === 'hh3d' ? 'badge-hh3d' : 'badge-anime'}
                        style={{
                          position: 'absolute',
                          top: '6px',
                          left: '6px',
                          zIndex: 2,
                          fontSize: '10px',
                          padding: '2px 6px',
                        }}
                      >
                        {movie.category === 'hh3d' ? 'HH3D' : 'ANIME'}
                      </span>

                      {/* Top Right: Red Episode Pill Badge */}
                      <span
                        style={{
                          position: 'absolute',
                          top: '6px',
                          right: '6px',
                          zIndex: 2,
                          background: '#ef4444',
                          color: '#ffffff',
                          fontSize: '10px',
                          fontWeight: 800,
                          padding: '2px 7px',
                          borderRadius: '4px',
                          letterSpacing: '0.2px',
                          boxShadow: '0 2px 6px rgba(0, 0, 0, 0.45)',
                        }}
                      >
                        {epText}
                      </span>
                    </div>

                    {/* Bottom Info Strip */}
                    <div className="latest-update-info">
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div className="latest-update-date">
                          {dateText} Cập nhật
                        </div>
                        <div className="latest-update-title">
                          {normalizeMovieTitle(movie.slug, movie.title)}
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
        </div>

        {/* Pagination Controls */}
        {totalPages > 1 && (
          <div
            style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: '8px',
              flexWrap: 'wrap',
            }}
          >
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              style={{
                padding: '8px 16px',
                borderRadius: '6px',
                fontSize: '13px',
                fontWeight: 700,
                background:
                  currentPage === 1 ? 'rgba(255, 255, 255, 0.02)' : 'rgba(255, 255, 255, 0.06)',
                border: 'none',
                color: currentPage === 1 ? 'rgba(255, 255, 255, 0.2)' : '#cbd5e1',
                cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={(e) => {
                if (currentPage !== 1) e.currentTarget.style.color = '#ffffff';
              }}
              onMouseLeave={(e) => {
                if (currentPage !== 1) e.currentTarget.style.color = '#cbd5e1';
              }}
            >
              <ChevronLeft size={16} /> Trước
            </button>

            {getPaginationPages().map((page, idx) => {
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
                    borderRadius: '6px',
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
                    if (!isActive) e.currentTarget.style.color = '#ffffff';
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
                borderRadius: '6px',
                fontSize: '13px',
                fontWeight: 700,
                background:
                  currentPage === totalPages
                    ? 'rgba(255, 255, 255, 0.02)'
                    : 'rgba(255, 255, 255, 0.06)',
                border: 'none',
                color: currentPage === totalPages ? 'rgba(255, 255, 255, 0.2)' : '#cbd5e1',
                cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                transition: 'all 0.15s ease',
              }}
              onMouseEnter={(e) => {
                if (currentPage !== totalPages) e.currentTarget.style.color = '#ffffff';
              }}
              onMouseLeave={(e) => {
                if (currentPage !== totalPages) e.currentTarget.style.color = '#cbd5e1';
              }}
            >
              Sau <ChevronRight size={16} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
