'use client';

import React from 'react';
import Link from 'next/link';
import { Movie } from '@/types/movie';
import { useUser } from '@/context/UserContext';
import { Star, Bookmark, Info, Eye, Calendar } from 'lucide-react';
import { formatViewsShort } from '@/utils/format';
import { normalizeMovieTitle } from '@/services/movieApi';

interface MovieCardProps {
  movie: Movie;
  displayMode?: 'popular' | 'latest' | 'top_rated' | 'views' | 'completed' | 'movie' | 'default';
}

function formatUpdateDate(dateStr?: string, fallbackYear?: number): string {
  if (!dateStr) return `${fallbackYear || 2026}`;
  try {
    const d = new Date(dateStr);
    if (!isNaN(d.getTime())) {
      const day = String(d.getDate()).padStart(2, '0');
      const month = String(d.getMonth() + 1).padStart(2, '0');
      const year = d.getFullYear();
      return `${day}/${month}/${year}`;
    }
  } catch {}
  return `${fallbackYear || 2026}`;
}

export const MovieCard: React.FC<MovieCardProps> = ({ movie, displayMode = 'default' }) => {
  const { watchlist, toggleWatchlist, watchHistory } = useUser();
  const isBookmarked = watchlist.includes(movie.id) || (movie.slug ? watchlist.includes(movie.slug) : false);

  // Check if watched progress exists
  const historyItem = watchHistory.find((h) => h.movieSlug === movie.slug);
  const hasWatched = !!historyItem;

  const episodeBadgeText = React.useMemo(() => {
    if (movie.status === 'completed') {
      return movie.totalEpisodes ? `Full (${movie.totalEpisodes} tập)` : 'Hoàn Tất';
    }
    if (movie.currentEpisode && movie.currentEpisode > 0) {
      return `Tập ${movie.currentEpisode}`;
    }
    return 'Đang chiếu';
  }, [movie.status, movie.currentEpisode, movie.totalEpisodes]);

  const updateDateText = React.useMemo(() => {
    return formatUpdateDate(movie.updatedAt, movie.releaseYear);
  }, [movie.updatedAt, movie.releaseYear]);

  return (
    <div className="movie-card">
      {/* Poster Container */}
      <div className="movie-card-poster">
        <img
          src={movie.posterUrl}
          alt={movie.title}
          loading="lazy"
          decoding="async"
          className="movie-poster-img"
        />

        {/* Top Badges */}
        <div className="movie-card-top-badges">
          <span className={movie.category === 'hh3d' ? 'badge-hh3d' : 'badge-anime'}>
            {movie.category === 'hh3d' ? 'HH3D' : 'ANIME'}
          </span>
        </div>

        {/* Bookmark Button */}
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWatchlist(movie.id || movie.slug);
          }}
          className={`movie-card-bookmark ${isBookmarked ? 'bookmarked' : ''}`}
          title={isBookmarked ? 'Xóa khỏi thư viện' : 'Lưu vào thư viện'}
        >
          <Bookmark size={15} fill={isBookmarked ? 'currentColor' : 'none'} />
        </button>

        {/* Detail Overlay Link */}
        <Link href={`/movie/${movie.slug}`} className="movie-card-overlay" title={`Xem chi tiết: ${movie.title}`}>
          <div className="movie-card-overlay-btn">
            <Info size={22} color="#ffffff" />
          </div>
        </Link>

        {/* Gradient + Tên phim đè lên ảnh phía dưới */}
        <div className="movie-card-title-gradient">
          <div className="movie-card-title">
            {normalizeMovieTitle(movie.slug, movie.title)}
          </div>
          <div className="movie-card-subtitle">
            {movie.originalTitle}
          </div>
        </div>

        {/* Bottom Badges inside poster */}
        <div className="movie-card-bottom-badges">
          {/* Nhãn Tập bên trái - màu vàng */}
          <span className="badge-episode-pill">
            {episodeBadgeText}
          </span>

          {/* Nhãn bên phải - trắng */}
          {displayMode === 'latest' ? (
            <span className="badge-info-pill">
              <Calendar size={11} color="currentColor" />
              {movie.releaseYear || 2024}
            </span>
          ) : displayMode === 'views' ? (
            <span className="badge-info-pill">
              <Eye size={11} color="currentColor" />
              {formatViewsShort(movie.views)}
            </span>
          ) : (
            <span className="badge-info-pill">
              <Star size={11} color="currentColor" />
              {movie.rating}
            </span>
          )}
        </div>

        {/* Watch Progress bar if watched */}
        {hasWatched && historyItem && (
          <div className="movie-card-progress">
            <div
              className="movie-card-progress-fill"
              style={{
                width: `${Math.min(100, Math.round((historyItem.currentTimeSeconds / (historyItem.durationSeconds || 1)) * 100))}%`,
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
};

/* Skeleton Card Loading Placeholder */
export const SkeletonMovieCard: React.FC = () => {
  return (
    <div className="movie-card" style={{ pointerEvents: 'none', background: 'transparent' }}>
      <div className="movie-card-poster" style={{ borderRadius: 'var(--radius-card)', position: 'relative', overflow: 'hidden' }}>
        <div className="skeleton-shimmer" style={{ width: '100%', height: '100%' }} />
        {/* Top badge skeleton */}
        <div style={{ position: 'absolute', top: '8px', left: '8px', width: '46px', height: '18px', borderRadius: '4px', background: 'rgba(0,0,0,0.45)' }} />
        {/* Bottom title gradient skeleton */}
        <div style={{ position: 'absolute', bottom: '10px', left: '10px', right: '10px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <div style={{ width: '80%', height: '14px', borderRadius: '4px', background: 'rgba(255,255,255,0.15)' }} />
          <div style={{ width: '50%', height: '10px', borderRadius: '3px', background: 'rgba(255,255,255,0.1)' }} />
        </div>
      </div>
    </div>
  );
};
