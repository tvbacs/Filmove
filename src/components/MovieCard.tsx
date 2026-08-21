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
  displayMode?: 'popular' | 'latest' | 'top_rated' | 'views' | 'default';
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
  const isBookmarked = watchlist.includes(movie.id);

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
    <div className="movie-card" style={{ display: 'flex', flexDirection: 'column' }}>
      {/* Poster Container - Tỉ lệ cân đối gọn gàng, giảm bớt chiều dài */}
      <div style={{
        position: 'relative',
        width: '100%',
        aspectRatio: '3 / 3.4',
        overflow: 'hidden',
        backgroundColor: '#0d121f',
      }}>
        {/* Real image element with object-fit: cover ensuring 0% distortion */}
        <img
          src={movie.posterUrl}
          alt={movie.title}
          loading="lazy"
          decoding="async"
          style={{
            width: '100%',
            height: '100%',
            objectFit: 'cover',
            objectPosition: 'center top',
            display: 'block',
            transition: 'transform 0.35s ease',
          }}
          className="movie-poster-img"
        />

        {/* Top Badges */}
        <div style={{
          position: 'absolute',
          top: '8px',
          left: '8px',
          display: 'flex',
          flexDirection: 'column',
          gap: '4px',
          zIndex: 5,
        }}>
          <span className={movie.category === 'hh3d' ? 'badge-hh3d' : 'badge-anime'}>
            {movie.category === 'hh3d' ? 'HH3D' : 'ANIME'}
          </span>
        </div>

        {/* Bookmark Button */}
        <button
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            toggleWatchlist(movie.id);
          }}
          style={{
            position: 'absolute',
            top: '8px',
            right: '8px',
            width: '32px',
            height: '32px',
            minWidth: '32px',
            minHeight: '32px',
            maxWidth: '32px',
            maxHeight: '32px',
            flexShrink: 0,
            borderRadius: '50%',
            padding: 0,
            border: 'none',
            boxSizing: 'border-box',
            background: 'rgba(0, 0, 0, 0.65)',
            backdropFilter: 'blur(8px)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: isBookmarked ? '#f59e0b' : '#fff',
            zIndex: 6,
            cursor: 'pointer',
            transition: 'transform 0.2s',
          }}
          title={isBookmarked ? 'Xóa khỏi thư viện' : 'Lưu vào thư viện'}
        >
          <Bookmark size={15} fill={isBookmarked ? '#f59e0b' : 'none'} />
        </button>

        {/* Detail Overlay Link (Nhấn vào mở trang Chi Tiết Phim) */}
        <Link
          href={`/movie/${movie.slug}`}
          style={{
            position: 'absolute',
            inset: 0,
            background: 'rgba(0, 0, 0, 0.45)',
            opacity: 0,
            transition: 'opacity 0.25s ease',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '8px',
            zIndex: 4,
          }}
          className="play-overlay"
          onMouseEnter={(e) => (e.currentTarget.style.opacity = '1')}
          onMouseLeave={(e) => (e.currentTarget.style.opacity = '0')}
        >
          <div style={{
            width: '46px',
            height: '46px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, #f59e0b, #d97706)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 0 20px rgba(245, 158, 11, 0.6)',
            transform: 'scale(0.95)',
            transition: 'transform 0.2s ease',
          }}>
            <Info size={22} color="#000" />
          </div>
          <span style={{
            fontSize: '12px',
            fontWeight: 800,
            color: '#fff',
            background: 'rgba(0,0,0,0.8)',
            padding: '4px 12px',
            borderRadius: '999px',
            border: 'none',
            backdropFilter: 'blur(6px)',
          }}>
            Xem Chi Tiết
          </span>
        </Link>

        {/* Gradient + Tên phim đè lên ảnh phía dưới */}
        <div style={{
          position: 'absolute',
          bottom: 0,
          left: 0,
          right: 0,
          padding: '32px 8px 38px 8px',
          background: 'linear-gradient(to top, rgba(0,0,0,0.82) 0%, rgba(0,0,0,0.3) 55%, transparent 100%)',
          zIndex: 3,
          pointerEvents: 'none',
        }}>
          <div style={{
            fontSize: '13px',
            fontWeight: 800,
            color: '#fff',
            lineHeight: 1.3,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            textShadow: '0 1px 6px rgba(0,0,0,0.9), 0 0 12px rgba(0,0,0,0.7)',
          }}>
            {normalizeMovieTitle(movie.slug, movie.title)}
          </div>
          <div style={{
            fontSize: '11px',
            color: 'rgba(255,255,255,0.65)',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
            marginTop: '2px',
            textShadow: '0 1px 4px rgba(0,0,0,0.9)',
          }}>
            {movie.originalTitle}
          </div>
        </div>

        {/* Bottom Badges inside poster: Tập phim bên trái + Thông tin chuyên biệt bên phải */}
        <div style={{
          position: 'absolute',
          bottom: '8px',
          left: '8px',
          right: '8px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          zIndex: 5,
          pointerEvents: 'none',
        }}>
          {/* Nhãn Tập bên trái - màu vàng */}
          <span style={{
            fontSize: '11px',
            fontWeight: 700,
            background: 'rgba(0,0,0,0.75)',
            color: '#f59e0b',
            padding: '2px 7px',
            borderRadius: '4px',
            backdropFilter: 'blur(6px)',
            border: 'none',
          }}>
            {episodeBadgeText}
          </span>

          {/* Nhãn bên phải - trắng */}
          {displayMode === 'latest' ? (
            <span style={{
              fontSize: '11px',
              fontWeight: 700,
              background: 'rgba(0,0,0,0.5)',
              color: '#fff',
              padding: '2px 7px',
              borderRadius: '4px',
              backdropFilter: 'blur(6px)',
              display: 'flex',
              alignItems: 'center',
              gap: '3px',
              border: 'none',
            }}>
              <Calendar size={11} color="#fff" />
              {updateDateText}
            </span>
          ) : displayMode === 'views' ? (
            <span style={{
              fontSize: '11px',
              fontWeight: 700,
              background: 'rgba(0,0,0,0.5)',
              color: '#fff',
              padding: '2px 7px',
              borderRadius: '4px',
              backdropFilter: 'blur(6px)',
              display: 'flex',
              alignItems: 'center',
              gap: '3px',
              border: 'none',
            }}>
              <Eye size={11} color="#fff" />
              {formatViewsShort(movie.views)}
            </span>
          ) : (
            <span style={{
              fontSize: '11px',
              fontWeight: 700,
              background: 'rgba(0,0,0,0.5)',
              color: '#fff',
              padding: '2px 7px',
              borderRadius: '4px',
              backdropFilter: 'blur(6px)',
              display: 'flex',
              alignItems: 'center',
              gap: '3px',
              border: 'none',
            }}>
              <Star size={11} color="#fff" />
              {movie.rating}
            </span>
          )}
        </div>

        {/* Watch Progress bar if watched */}
        {hasWatched && historyItem && (
          <div style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: '3px',
            background: 'rgba(0, 0, 0, 0.4)',
            zIndex: 6,
          }}>
            <div style={{
              width: `${Math.min(100, Math.round((historyItem.currentTimeSeconds / (historyItem.durationSeconds || 1)) * 100))}%`,
              height: '100%',
              background: '#f59e0b',
            }} />
          </div>
        )}
      </div>
    </div>
  );
};

/* Skeleton Card Loading Placeholder (Thẻ phim loading giả) */
export const SkeletonMovieCard: React.FC = () => {
  return (
    <div className="movie-card" style={{ display: 'flex', flexDirection: 'column', pointerEvents: 'none', background: 'transparent' }}>
      {/* Poster Skeleton */}
      <div style={{
        position: 'relative',
        width: '100%',
        aspectRatio: '3 / 3.4',
        borderRadius: '8px',
        overflow: 'hidden',
        backgroundColor: 'var(--bg-card, #1f2127)',
      }}>
        <div className="skeleton-shimmer" style={{ width: '100%', height: '100%' }} />
      </div>
    </div>
  );
};
