'use client';

import React from 'react';
import Link from 'next/link';
import { Movie } from '@/types/movie';
import { useUser } from '@/context/UserContext';
import { Star, Bookmark, Info, Eye } from 'lucide-react';
import { formatViewsShort } from '@/utils/format';

interface MovieCardProps {
  movie: Movie;
}

export const MovieCard: React.FC<MovieCardProps> = ({ movie }) => {
  const { watchlist, toggleWatchlist, watchHistory } = useUser();
  const isBookmarked = watchlist.includes(movie.id);

  // Check if watched progress exists
  const historyItem = watchHistory.find((h) => h.movieSlug === movie.slug);
  const hasWatched = !!historyItem;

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

        {/* Bottom Badges inside poster (Ngang hàng: Tập bên trái, Sao bên phải) */}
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
          {/* Nhãn Tập bên trái */}
          <span style={{
            fontSize: '11px',
            fontWeight: 800,
            background: 'rgba(0,0,0,0.75)',
            color: '#34d399',
            padding: '2px 7px',
            borderRadius: '4px',
            backdropFilter: 'blur(6px)',
            border: 'none',
          }}>
            Tập {movie.currentEpisode}
          </span>

          {/* Nhãn Sao bên phải */}
          <span style={{
            fontSize: '11px',
            fontWeight: 800,
            background: 'rgba(0,0,0,0.75)',
            color: '#f59e0b',
            padding: '2px 7px',
            borderRadius: '4px',
            backdropFilter: 'blur(6px)',
            display: 'flex',
            alignItems: 'center',
            gap: '3px',
            border: 'none',
          }}>
            <Star size={11} fill="#f59e0b" />
            {movie.rating}
          </span>
        </div>

        {/* Watch Progress bar if watched */}
        {hasWatched && historyItem && (
          <div style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: '4px',
            background: 'rgba(0, 0, 0, 0.5)',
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

      {/* Info Body */}
      <div style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: '4px', flex: 1, justifyContent: 'space-between' }}>
        <div>
          <Link href={`/movie/${movie.slug}`}>
            <h3 style={{
              fontSize: '14px',
              fontWeight: 800,
              color: '#fff',
              lineHeight: 1.35,
              display: '-webkit-box',
              WebkitLineClamp: 2,
              WebkitBoxOrient: 'vertical',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              minHeight: '38px',
              transition: 'color 0.2s',
            }}
            onMouseEnter={(e) => (e.currentTarget.style.color = '#f59e0b')}
            onMouseLeave={(e) => (e.currentTarget.style.color = '#fff')}
            >
              {movie.title}
            </h3>
          </Link>
          <div style={{
            fontSize: '11px',
            color: 'var(--text-muted)',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}>
            {movie.originalTitle}
          </div>
        </div>

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          fontSize: '11px',
          color: 'var(--text-secondary)',
          marginTop: '4px',
          borderTop: '1px solid rgba(255, 255, 255, 0.05)',
          paddingTop: '6px',
        }}>
          <span style={{ color: 'var(--text-muted)' }}>
            Năm {movie.releaseYear || 2024}
          </span>
          <span style={{ display: 'flex', alignItems: 'center', gap: '3px', color: 'var(--text-muted)' }}>
            <Eye size={12} color="#f59e0b" />
            {formatViewsShort(movie.views)}
          </span>
        </div>
      </div>
    </div>
  );
};

/* Skeleton Card Loading Placeholder (Thẻ phim loading giả) */
export const SkeletonMovieCard: React.FC = () => {
  return (
    <div className="movie-card" style={{ display: 'flex', flexDirection: 'column', pointerEvents: 'none', background: '#121212' }}>
      {/* Poster Skeleton */}
      <div style={{
        position: 'relative',
        width: '100%',
        aspectRatio: '3 / 3.4',
        overflow: 'hidden',
        backgroundColor: '#181818',
      }}>
        <div className="skeleton-shimmer" style={{ width: '100%', height: '100%' }} />
      </div>

      {/* Info Skeleton */}
      <div style={{ padding: '12px', display: 'flex', flexDirection: 'column', gap: '8px', flex: 1, justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
          <div className="skeleton-shimmer" style={{ height: '14px', width: '85%', borderRadius: '4px' }} />
          <div className="skeleton-shimmer" style={{ height: '14px', width: '60%', borderRadius: '4px' }} />
          <div className="skeleton-shimmer" style={{ height: '10px', width: '40%', borderRadius: '3px', marginTop: '2px' }} />
        </div>
        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginTop: '4px',
          borderTop: '1px solid rgba(255, 255, 255, 0.05)',
          paddingTop: '6px',
        }}>
          <div className="skeleton-shimmer" style={{ height: '10px', width: '30%', borderRadius: '3px' }} />
          <div className="skeleton-shimmer" style={{ height: '10px', width: '25%', borderRadius: '3px' }} />
        </div>
      </div>
    </div>
  );
};
