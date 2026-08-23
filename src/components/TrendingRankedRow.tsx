'use client';

import React, { useRef } from 'react';
import Link from 'next/link';
import { Movie } from '@/types/movie';
import { useUser } from '@/context/UserContext';
import { normalizeMovieTitle } from '@/services/movieApi';
import { Star, ChevronLeft, ChevronRight } from 'lucide-react';

interface TrendingRankedRowProps {
  movies: Movie[];
  isLoading?: boolean;
}

export const TrendingRankedRow: React.FC<TrendingRankedRowProps> = ({
  movies = [],
  isLoading = false,
}) => {
  const { activeCategory } = useUser();
  const scrollRef = useRef<HTMLDivElement>(null);

  const sectionTitle =
    activeCategory === 'hh3d'
      ? 'Top HH3D'
      : activeCategory === 'anime'
      ? 'Top Anime'
      : 'Top Phim';

  const scroll = (direction: 'left' | 'right') => {
    if (scrollRef.current) {
      const scrollAmount = direction === 'left' ? -380 : 380;
      scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
    }
  };

  const displayList = movies.slice(0, 12);

  return (
    <section className="trending-ranked-section" style={{ marginBottom: '38px', position: 'relative' }}>
      {/* Section Header */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '16px',
        gap: '12px',
        flexWrap: 'wrap',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <Star size={16} fill="#f59e0b" color="#f59e0b" />
          <h2 style={{
            fontSize: '16px',
            fontWeight: 800,
            color: '#fff',
            letterSpacing: '0.5px',
            textTransform: 'uppercase',
            margin: 0,
          }}>
            {sectionTitle}
          </h2>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <div style={{ display: 'flex', gap: '6px' }}>
            <button
              onClick={() => scroll('left')}
              className="carousel-arrow-btn"
              aria-label="Scroll left"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              onClick={() => scroll('right')}
              className="carousel-arrow-btn"
              aria-label="Scroll right"
            >
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>

      {/* Horizontal Carousel Track */}
      <div
        ref={scrollRef}
        className="horizontal-scroll-track"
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
          Array.from({ length: 7 }).map((_, idx) => (
            <div
              key={idx}
              style={{
                width: '158px',
                flexShrink: 0,
                display: 'flex',
                flexDirection: 'column',
                gap: '0',
                background: 'var(--bg-secondary, #18191d)',
                borderRadius: 'var(--radius-card)',
                padding: '0',
                overflow: 'hidden',
              }}
            >
              <div style={{
                position: 'relative',
                width: '100%',
                aspectRatio: '2 / 2.85',
                backgroundColor: '#18191d',
                overflow: 'hidden',
              }}>
                <div className="skeleton-shimmer" style={{ width: '100%', height: '100%' }} />
                {/* Rank badge skeleton */}
                <div style={{
                  position: 'absolute',
                  top: '0',
                  left: '0',
                  width: '32px',
                  height: '24px',
                  borderRadius: '0 0 var(--radius-sm) 0',
                  background: 'rgba(0, 0, 0, 0.45)',
                }} />
                {/* Rating badge skeleton */}
                <div style={{
                  position: 'absolute',
                  bottom: '8px',
                  right: '8px',
                  width: '36px',
                  height: '18px',
                  borderRadius: '4px',
                  background: 'rgba(0, 0, 0, 0.55)',
                }} />
              </div>
              <div style={{ padding: '8px 10px 10px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div className="skeleton-shimmer" style={{ height: '14px', width: '85%', borderRadius: '4px' }} />
                <div className="skeleton-shimmer" style={{ height: '11px', width: '55%', borderRadius: '3px' }} />
              </div>
            </div>
          ))
        ) : (
          displayList.map((movie, idx) => {
            const rank = idx + 1;
            const isTop1 = rank === 1;
            const isTop2 = rank === 2;
            const isTop3 = rank === 3;

            const rankBg = isTop1
              ? '#f59e0b'
              : isTop2
              ? '#ef4444'
              : isTop3
              ? '#d97706'
              : 'rgba(30, 41, 59, 0.95)';

            const rankColor = isTop1 || isTop2 || isTop3 ? '#000' : '#fff';

            const epText = movie.status === 'completed'
              ? (movie.totalEpisodes ? `Full (${movie.totalEpisodes} tập)` : 'Hoàn tất')
              : (movie.currentEpisode ? `Tập ${movie.currentEpisode}` : 'Đang chiếu');

            return (
              <Link
                key={movie.id || movie.slug}
                href={`/movie/${movie.slug}`}
                style={{
                  width: '158px',
                  flexShrink: 0,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '0',
                  textDecoration: 'none',
                  position: 'relative',
                  transition: 'transform 0.25s ease',
                  background: 'var(--bg-secondary, #18191d)',
                  borderRadius: 'var(--radius-card)',
                  padding: '0',
                  overflow: 'hidden',
                }}
                className="trending-card-item"
              >
                {/* Poster */}
                <div style={{
                  position: 'relative',
                  width: '100%',
                  aspectRatio: '2 / 2.85',
                  borderRadius: '0',
                  overflow: 'hidden',
                  background: '#0c0c0c',
                }}>
                  <img
                    src={movie.posterUrl}
                    alt={movie.title}
                    loading="lazy"
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover',
                      display: 'block',
                      transition: 'transform 0.3s ease',
                    }}
                    className="trending-poster-img"
                  />

                  {/* Rank badge top-left */}
                  <div style={{
                    position: 'absolute',
                    top: '0',
                    left: '0',
                    minWidth: '28px',
                    height: '24px',
                    padding: '0 6px',
                    borderRadius: '0 0 var(--radius-sm) 0',
                    background: rankBg,
                    color: rankColor,
                    fontSize: '12px',
                    fontWeight: 900,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    boxShadow: '0 2px 8px rgba(0,0,0,0.45)',
                    zIndex: 2,
                  }}>
                    #{rank}
                  </div>

                  {/* Rating badge bottom-right */}
                  <div style={{
                    position: 'absolute',
                    bottom: '8px',
                    right: '8px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '3px',
                    background: 'rgba(0,0,0,0.75)',
                    backdropFilter: 'blur(6px)',
                    padding: '3px 7px',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '11px',
                    fontWeight: 800,
                    color: '#f59e0b',
                    zIndex: 2,
                  }}>
                    <Star size={10} fill="#f59e0b" />
                    {movie.rating || 9.0}
                  </div>
                </div>

                {/* Title & episode */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '3px', padding: '8px 10px 10px' }}>
                  <div
                    style={{
                      fontSize: '13px',
                      fontWeight: 700,
                      color: '#fff',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                    title={movie.title}
                  >
                    {normalizeMovieTitle(movie.slug, movie.title)}
                  </div>
                  <div style={{
                    fontSize: '11px',
                    color: 'var(--text-muted)',
                  }}>
                    {epText}
                  </div>
                </div>
              </Link>
            );
          })
        )}
      </div>
    </section>
  );
};
