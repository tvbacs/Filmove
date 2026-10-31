'use client';

import React from 'react';
import Link from 'next/link';
import { Movie } from '@/types/movie';
import { useUser } from '@/context/UserContext';
import { Bookmark } from 'lucide-react';
import { normalizeMovieTitle } from '@/services/movieApi';

interface MovieCardProps {
  movie: Movie;
  displayMode?: 'popular' | 'latest' | 'top_rated' | 'views' | 'completed' | 'movie' | 'default';
}

export const MovieCard: React.FC<MovieCardProps> = ({ movie }) => {
  const { watchlist, toggleWatchlist, watchHistory } = useUser();
  const [imgLoaded, setImgLoaded] = React.useState(false);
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

  return (
    <div className="movie-card">
      {/* Poster Container */}
      <div className="movie-card-poster">
        {!imgLoaded && (
          <div
            className="hero-skeleton-box"
            style={{
              position: 'absolute',
              inset: 0,
              zIndex: 1,
            }}
          />
        )}
        <img
          src={movie.posterUrl}
          alt={movie.title}
          loading="lazy"
          decoding="async"
          onLoad={() => setImgLoaded(true)}
          className="movie-poster-img"
          style={{
            opacity: imgLoaded ? 1 : 0,
            transition: 'opacity 0.3s ease',
          }}
        />

        {/* Top Left: Số tập (đưa lên trên, bỏ tag HH3D/ANIME) */}
        <div style={{ position: 'absolute', top: '8px', left: '8px', zIndex: 5 }}>
          <span className="badge-episode-pill" style={{
            background: 'rgba(0, 0, 0, 0.75)',
            backdropFilter: 'blur(4px)',
            WebkitBackdropFilter: 'blur(4px)',
            color: '#f8fafc',
            fontSize: '11px',
            fontWeight: 700,
            padding: '2px 7px',
            borderRadius: '4px',
            display: 'inline-block',
            lineHeight: 1.3,
            boxShadow: '0 2px 6px rgba(0,0,0,0.4)',
          }}>
            {episodeBadgeText}
          </span>
        </div>

        {/* Top Right: Nút Lưu Bookmark (giữ lại theo yêu cầu) */}
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWatchlist(movie.id || movie.slug);
          }}
          className={`movie-card-bookmark ${isBookmarked ? 'bookmarked' : ''}`}
          title={isBookmarked ? 'Xóa khỏi thư viện' : 'Lưu vào thư viện'}
          style={{
            position: 'absolute',
            top: '8px',
            right: '8px',
            zIndex: 6,
          }}
        >
          <Bookmark size={15} fill={isBookmarked ? 'currentColor' : 'none'} />
        </button>

        {/* Detail Overlay Link */}
        <Link href={`/movie/${movie.slug}`} className="movie-card-overlay" title={`Xem chi tiết: ${movie.title}`} />

        {/* Gradient + Tên phim đè lên ảnh phía dưới (sạch sẽ, xóa sao và tag thừa) */}
        <div className="movie-card-title-gradient">
          <div className="movie-card-title">
            {normalizeMovieTitle(movie.slug, movie.title)}
          </div>
          <div className="movie-card-subtitle">
            {movie.originalTitle}
          </div>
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
        {/* Top Left episode skeleton */}
        <div style={{ position: 'absolute', top: '8px', left: '8px', width: '46px', height: '18px', borderRadius: '4px', background: 'rgba(0,0,0,0.45)' }} />
        {/* Top Right bookmark skeleton */}
        <div style={{ position: 'absolute', top: '8px', right: '8px', width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(0,0,0,0.45)' }} />
        {/* Bottom title gradient skeleton */}
        <div style={{ position: 'absolute', bottom: '10px', left: '10px', right: '10px', display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <div style={{ width: '80%', height: '14px', borderRadius: '4px', background: 'rgba(255,255,255,0.15)' }} />
          <div style={{ width: '50%', height: '10px', borderRadius: '3px', background: 'rgba(255,255,255,0.1)' }} />
        </div>
      </div>
    </div>
  );
};
