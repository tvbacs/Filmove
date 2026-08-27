'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import { Movie } from '@/types/movie';
import { useUser } from '@/context/UserContext';
import { normalizeMovieTitle, cleanHtml } from '@/services/movieApi';
import {
  Play,
  Bookmark,
  Check,
  Star,
  Flame,
  ChevronLeft,
  ChevronRight,
} from 'lucide-react';

interface HomeHeroSectionProps {
  movies: Movie[];
  topHotMovies: Movie[];
  isLoading?: boolean;
}

export const HomeHeroSection: React.FC<HomeHeroSectionProps> = ({
  movies = [],
  topHotMovies = [],
  isLoading = false,
}) => {
  const { activeCategory, watchlist, toggleWatchlist, requireAuth } = useUser();
  const scrollRef = useRef<HTMLDivElement>(null);

  // Sắp xếp và lấy danh sách phim hot nhất (12 phim)
  const rankedPool = (() => {
    const seen = new Set<string>();
    const pool: Movie[] = [];
    for (const m of [...topHotMovies, ...movies]) {
      const key = String(m.id || m.slug);
      if (seen.has(key)) continue;
      seen.add(key);
      pool.push(m);
    }
    return pool.sort((a, b) => {
      const scoreA = (a.rating || 8.0) * 1000 + (a.ratingCount || a.views || 0) * 0.01;
      const scoreB = (b.rating || 8.0) * 1000 + (b.ratingCount || b.views || 0) * 0.01;
      return scoreB - scoreA;
    });
  })();

  const displayList = rankedPool.slice(0, 12);

  const handleScroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = direction === 'left' ? -560 : 560;
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  const getStatusBadge = (movie: Movie, rank: number) => {
    if (rank === 1) {
      return { text: 'TOP 1 THỊNH HÀNH', bg: 'linear-gradient(135deg, #ef4444, #dc2626)', color: '#ffffff' };
    }
    if (rank === 2) {
      return { text: 'HD VIETSUB', bg: 'linear-gradient(135deg, #2563eb, #1d4ed8)', color: '#ffffff' };
    }
    if (movie.status === 'completed') {
      return { text: 'HOÀN TẤT', bg: 'rgba(0, 0, 0, 0.75)', color: '#e2e8f0', border: '1px solid rgba(255,255,255,0.15)' };
    }
    if (movie.badgeLabel) {
      return { text: movie.badgeLabel, bg: 'linear-gradient(135deg, #2563eb, #1d4ed8)', color: '#ffffff' };
    }
    return { text: 'HD VIETSUB', bg: 'linear-gradient(135deg, #2563eb, #1d4ed8)', color: '#ffffff' };
  };

  return (
    <section
      id="hero-section"
      className="home-master-hero-hub"
      style={{ marginBottom: '28px', width: '100%', position: 'relative' }}
    >
      {/* ================= HEADER: TOP PHIM ĐANG HOT ================= */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          marginBottom: '14px',
          padding: '0 4px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Flame size={18} color="#ef4444" fill="#ef4444" />
          <h2
            style={{
              fontSize: '16px',
              fontWeight: 900,
              color: '#ffffff',
              letterSpacing: '0.6px',
              textTransform: 'uppercase',
              margin: 0,
            }}
          >
            Top Phim Đang Hot
          </h2>
        </div>
      </div>

      {/* ================= CAROUSEL WRAPPER WITH FLOATING ARROWS ================= */}
      <div style={{ position: 'relative', width: '100%' }}>
        {/* Nút Cuộn Trái */}
        <button
          onClick={() => handleScroll('left')}
          aria-label="Cuộn trái"
          style={{
            position: 'absolute',
            left: '-14px',
            top: '45%',
            transform: 'translateY(-50%)',
            zIndex: 10,
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            background: 'rgba(18, 19, 24, 0.85)',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            backdropFilter: 'blur(8px)',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            boxShadow: '0 4px 16px rgba(0, 0, 0, 0.6)',
            transition: 'all 0.2s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = '#f59e0b';
            e.currentTarget.style.color = '#000000';
            e.currentTarget.style.borderColor = '#f59e0b';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(18, 19, 24, 0.85)';
            e.currentTarget.style.color = '#ffffff';
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.12)';
          }}
        >
          <ChevronLeft size={20} />
        </button>

        {/* Nút Cuộn Phải */}
        <button
          onClick={() => handleScroll('right')}
          aria-label="Cuộn phải"
          style={{
            position: 'absolute',
            right: '-14px',
            top: '45%',
            transform: 'translateY(-50%)',
            zIndex: 10,
            width: '36px',
            height: '36px',
            borderRadius: '50%',
            background: 'rgba(18, 19, 24, 0.85)',
            border: '1px solid rgba(255, 255, 255, 0.12)',
            backdropFilter: 'blur(8px)',
            color: '#ffffff',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            cursor: 'pointer',
            boxShadow: '0 4px 16px rgba(0, 0, 0, 0.6)',
            transition: 'all 0.2s ease',
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.background = '#f59e0b';
            e.currentTarget.style.color = '#000000';
            e.currentTarget.style.borderColor = '#f59e0b';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.background = 'rgba(18, 19, 24, 0.85)';
            e.currentTarget.style.color = '#ffffff';
            e.currentTarget.style.borderColor = 'rgba(255, 255, 255, 0.12)';
          }}
        >
          <ChevronRight size={20} />
        </button>

        {/* Horizontal Track */}
        <div
          ref={scrollRef}
          className="hero-top-carousel-track"
          style={{
            display: 'flex',
            gap: '14px',
            overflowX: 'auto',
            paddingBottom: '8px',
            scrollbarWidth: 'none',
            msOverflowStyle: 'none',
          }}
        >
          {isLoading && displayList.length === 0 ? (
            // ================= SKELETON LOADING STATE =================
            Array.from({ length: 7 }).map((_, idx) => (
              <div
                key={idx}
                style={{
                  width: '182px',
                  flexShrink: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  background: '#141418',
                  borderRadius: '10px',
                  overflow: 'hidden',
                  border: '1px solid rgba(255, 255, 255, 0.04)',
                }}
              >
                <div
                  className="hero-skeleton-box"
                  style={{
                    width: '100%',
                    aspectRatio: '2 / 2.85',
                    background: '#1e1e24',
                  }}
                />
                <div style={{ padding: '10px 12px 12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  <div className="hero-skeleton-box" style={{ width: '85%', height: '14px', borderRadius: '4px' }} />
                  <div className="hero-skeleton-box" style={{ width: '55%', height: '11px', borderRadius: '3px' }} />
                  <div className="hero-skeleton-box" style={{ width: '95%', height: '24px', borderRadius: '3px' }} />
                  <div style={{ display: 'flex', gap: '8px', marginTop: '4px' }}>
                    <div className="hero-skeleton-box" style={{ flex: 1, height: '30px', borderRadius: '4px' }} />
                    <div className="hero-skeleton-box" style={{ width: '30px', height: '30px', borderRadius: '4px' }} />
                  </div>
                </div>
              </div>
            ))
          ) : (
            // ================= MAIN RENDERED CARDS =================
            displayList.map((movie, idx) => {
              const rank = idx + 1;
              const normalizedTitle = normalizeMovieTitle(movie.slug, movie.title);
              const isBookmarked = watchlist.includes(movie.id);
              const statusBadge = getStatusBadge(movie, rank);

              const epText = movie.status === 'completed'
                ? 'Hoàn tất'
                : movie.currentEpisode
                ? `Tập ${movie.currentEpisode}`
                : 'Đang phát';

              const cleanDesc = cleanHtml(movie.overview || movie.description || '');

              return (
                <div
                  key={movie.id || movie.slug || idx}
                  style={{
                    width: '182px',
                    flexShrink: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    background: '#141418',
                    borderRadius: '10px',
                    overflow: 'hidden',
                    border: '1px solid rgba(255, 255, 255, 0.04)',
                    transition: 'transform 0.25s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.25s ease',
                  }}
                  className="hero-ranked-card-item"
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-4px)';
                    e.currentTarget.style.boxShadow = '0 8px 24px rgba(0, 0, 0, 0.55)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  {/* Poster Link */}
                  <Link
                    href={`/movie/${movie.slug}`}
                    style={{
                      position: 'relative',
                      width: '100%',
                      aspectRatio: '2 / 2.85',
                      display: 'block',
                      overflow: 'hidden',
                      textDecoration: 'none',
                      backgroundColor: '#1a1b20',
                    }}
                  >
                    <img
                      src={movie.posterUrl || movie.backdropUrl}
                      alt={movie.title}
                      loading="lazy"
                      style={{
                        width: '100%',
                        height: '100%',
                        objectFit: 'cover',
                        objectPosition: 'center 20%',
                        display: 'block',
                        transition: 'transform 0.3s ease',
                      }}
                      onError={(e) => {
                        const target = e.currentTarget;
                        if (target.src !== movie.backdropUrl && movie.backdropUrl) {
                          target.src = movie.backdropUrl;
                        }
                      }}
                    />

                    {/* Gradient Overlay at bottom */}
                    <div
                      style={{
                        position: 'absolute',
                        inset: 0,
                        background: 'linear-gradient(to top, rgba(20, 20, 24, 0.95) 0%, rgba(20, 20, 24, 0.2) 35%, transparent 60%)',
                      }}
                    />

                    {/* Badge # Thứ hạng sát mép trên, tăng height */}
                    <div
                      style={{
                        position: 'absolute',
                        top: 0,
                        left: '10px',
                        height: '26px',
                        padding: '0 8px',
                        borderRadius: '0 0 5px 5px',
                        background: '#f59e0b',
                        color: '#000000',
                        fontSize: '12px',
                        fontWeight: 900,
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        lineHeight: 1,
                        zIndex: 2,
                        boxShadow: '0 3px 8px rgba(0,0,0,0.6)',
                      }}
                    >
                      #{rank}
                    </div>

                    {/* Badge Tag trạng thái (TOP 1 THỊNH HÀNH / HD VIETSUB / HOÀN TẤT) đưa sang PHẢI */}
                    {statusBadge && (
                      <div
                        style={{
                          position: 'absolute',
                          top: '8px',
                          right: '8px',
                          padding: '3px 7px',
                          borderRadius: '4px',
                          background: statusBadge.bg,
                          color: statusBadge.color,
                          border: statusBadge.border || 'none',
                          fontSize: '9.5px',
                          fontWeight: 900,
                          letterSpacing: '0.4px',
                          lineHeight: 1.2,
                          zIndex: 2,
                          textTransform: 'uppercase',
                          boxShadow: '0 2px 8px rgba(0,0,0,0.5)',
                        }}
                      >
                        {statusBadge.text}
                      </div>
                    )}
                  </Link>

                  {/* Card Content */}
                  <div
                    style={{
                      padding: '10px 12px 12px',
                      display: 'flex',
                      flexDirection: 'column',
                      flex: 1,
                      gap: '5px',
                      boxSizing: 'border-box',
                    }}
                  >
                    {/* Tên phim */}
                    <Link
                      href={`/movie/${movie.slug}`}
                      style={{ textDecoration: 'none' }}
                    >
                      <h3
                        style={{
                          fontSize: '13.5px',
                          fontWeight: 800,
                          color: '#ffffff',
                          margin: 0,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          lineHeight: 1.3,
                          transition: 'color 0.2s ease',
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.color = '#f59e0b')}
                        onMouseLeave={(e) => (e.currentTarget.style.color = '#ffffff')}
                      >
                        {normalizedTitle}
                      </h3>
                    </Link>

                    {/* Thông số: ⭐ Rating • Tập ... • Vietsub */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '5px',
                        fontSize: '11px',
                        color: '#94a3b8',
                        fontWeight: 700,
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '2px', color: '#f59e0b' }}>
                        <Star size={11} fill="#f59e0b" color="#f59e0b" />
                        <span style={{ fontWeight: 900 }}>
                          {movie.rating ? Number(movie.rating).toFixed(1) : '8.5'}
                        </span>
                      </div>
                      <span>•</span>
                      <span>{epText}</span>
                      <span>•</span>
                      <span>Vietsub</span>
                    </div>

                    {/* Mô tả phim 2 dòng */}
                    <p
                      style={{
                        fontSize: '11px',
                        color: '#64748b',
                        lineHeight: 1.45,
                        margin: '2px 0 0 0',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        display: '-webkit-box',
                        WebkitLineClamp: 2,
                        WebkitBoxOrient: 'vertical',
                        minHeight: '32px',
                      }}
                    >
                      {cleanDesc || 'Xem ngay bộ phim hấp dẫn với chất lượng Full HD Vietsub siêu nét trên Filmove.'}
                    </p>

                    {/* Bộ 2 Nút: Xem ngay + Lưu Thư Viện */}
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        marginTop: 'auto',
                        paddingTop: '6px',
                      }}
                    >
                      {/* Nút Xem thêm (trỏ vào trang thông tin chi tiết phim) */}
                      <Link
                        href={`/movie/${movie.slug}`}
                        style={{
                          flex: 1,
                          height: '30px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '5px',
                          background: 'rgba(255, 255, 255, 0.08)',
                          borderRadius: '4px',
                          color: '#ffffff',
                          fontSize: '11.5px',
                          fontWeight: 800,
                          textDecoration: 'none',
                          lineHeight: 1,
                          boxSizing: 'border-box',
                          transition: 'all 0.2s ease',
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.16)';
                          e.currentTarget.style.color = '#f59e0b';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                          e.currentTarget.style.color = '#ffffff';
                        }}
                      >
                        <Play size={11} fill="currentColor" />
                        <span>Xem thêm</span>
                      </Link>

                      {/* Nút Bookmark (Lưu vào thư viện) */}
                      <button
                        onClick={() => requireAuth(() => toggleWatchlist(movie.id))}
                        aria-label="Lưu vào thư viện"
                        style={{
                          width: '30px',
                          height: '30px',
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          background: 'rgba(255, 255, 255, 0.08)',
                          borderRadius: '4px',
                          border: 'none',
                          color: isBookmarked ? '#10b981' : '#94a3b8',
                          cursor: 'pointer',
                          boxSizing: 'border-box',
                          transition: 'all 0.2s ease',
                          flexShrink: 0,
                        }}
                        onMouseEnter={(e) => {
                          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.16)';
                          if (!isBookmarked) e.currentTarget.style.color = '#f59e0b';
                        }}
                        onMouseLeave={(e) => {
                          e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
                          if (!isBookmarked) e.currentTarget.style.color = '#94a3b8';
                        }}
                      >
                        {isBookmarked ? <Check size={13} color="#10b981" /> : <Bookmark size={13} color="currentColor" />}
                      </button>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>
    </section>
  );
};
