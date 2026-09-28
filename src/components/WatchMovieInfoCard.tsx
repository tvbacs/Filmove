'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Movie, isSingleMovie, formatMovieDuration } from '@/types/movie';
import { useUser } from '@/context/UserContext';
import { normalizeMovieTitle, cleanHtml } from '@/services/movieApi';
import { 
  Info, 
  Star, 
  Bookmark, 
  Calendar, 
  Clock, 
  Layers, 
  ExternalLink, 
  ChevronDown, 
  ChevronUp,
  Radio,
  Sparkles
} from 'lucide-react';

interface WatchMovieInfoCardProps {
  movie: Movie;
}

export const WatchMovieInfoCard: React.FC<WatchMovieInfoCardProps> = ({ movie }) => {
  const { watchlist, toggleWatchlist, requireAuth } = useUser();
  const [isOverviewExpanded, setIsOverviewExpanded] = useState(false);

  const isSaved = watchlist.includes(movie.id);

  const handleBookmarkToggle = () => {
    requireAuth(() => {
      toggleWatchlist(movie.id);
    }, 'Vui lòng đăng nhập để lưu phim vào thư viện yêu thích!');
  };

  const formattedRating = movie.rating ? Number(movie.rating).toFixed(1) : '9.0';
  const cleanOverview = movie.overview ? cleanHtml(movie.overview) : '';

  return (
    <div
      className="desktop-only-watch-info"
      style={{
        background: 'var(--bg-card)',
        borderRadius: 'var(--radius-card, 12px)',
        padding: '16px',
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.5)',
        border: 'none',
        flexDirection: 'column',
        gap: '12px',
      }}
    >
      {/* Header Row: Tiêu Đề Khối & Nút Chi Tiết */}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        borderBottom: '1px solid rgba(255, 255, 255, 0.06)',
        paddingBottom: '12px',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
          <Info size={17} color="#ffffff" />
          <h3 style={{ fontSize: '14.5px', fontWeight: 800, color: '#fff', margin: 0, textTransform: 'uppercase', letterSpacing: '0.4px' }}>
            Thông Tin Phim
          </h3>
        </div>

        <Link
          href={`/movie/${movie.slug}`}
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            fontSize: '12px',
            fontWeight: 700,
            color: '#38bdf8',
            textDecoration: 'none',
            transition: 'color 0.2s',
          }}
          onMouseEnter={(e) => { e.currentTarget.style.color = '#7dd3fc'; }}
          onMouseLeave={(e) => { e.currentTarget.style.color = '#38bdf8'; }}
        >
          <span>Trang Phim</span>
          <ExternalLink size={12} />
        </Link>
      </div>

      {/* Snapshot Header: Poster + Title + Rating */}
      <div style={{ display: 'flex', gap: '14px' }}>
        {/* Poster Thumbnail */}
        <Link href={`/movie/${movie.slug}`} style={{ flexShrink: 0 }}>
          <div style={{
            width: '68px',
            height: '96px',
            borderRadius: '8px',
            backgroundImage: `url(${movie.posterUrl})`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
            backgroundColor: '#27272a',
            boxShadow: '0 4px 14px rgba(0,0,0,0.6)',
            position: 'relative',
            overflow: 'hidden',
          }}>
            <div style={{
              position: 'absolute',
              inset: 0,
              boxShadow: 'inset 0 0 10px rgba(0,0,0,0.4)',
            }} />
          </div>
        </Link>

        {/* Title & Badges */}
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: '4px' }}>
          {/* Category & Status */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
            <span className={movie.category === 'hh3d' ? 'badge-hh3d' : 'badge-anime'} style={{ fontSize: '10px', padding: '2px 6px', fontWeight: 800 }}>
              {movie.category === 'hh3d' ? 'HH3D TRUNG' : 'ANIME NHẬT'}
            </span>
            <span style={{
              fontSize: '10px',
              fontWeight: 800,
              background: movie.status === 'completed' ? 'rgba(52, 211, 153, 0.15)' : 'var(--primary-subtle, rgba(6, 128, 255, 0.15))',
              color: movie.status === 'completed' ? '#34d399' : 'var(--primary, #0680FF)',
              padding: '2px 7px',
              borderRadius: '4px',
            }}>
              {movie.status === 'completed' ? 'Hoàn Tất' : 'Đang Chiếu'}
            </span>
          </div>

          {/* Main Title */}
          <h4 style={{
            fontSize: '15px',
            fontWeight: 800,
            color: '#fff',
            margin: '2px 0 0 0',
            lineHeight: 1.3,
          }}>
            {normalizeMovieTitle(movie.slug, movie.title)}
          </h4>

          {/* Original Title */}
          {movie.originalTitle && (
            <div style={{ fontSize: '11.5px', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
              {movie.originalTitle}
            </div>
          )}

          {/* Rating */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginTop: '2px' }}>
            <Star size={13} fill="var(--star-yellow, #f59e0b)" color="var(--star-yellow, #f59e0b)" />
            <span style={{ fontSize: '13px', fontWeight: 800, color: 'var(--star-yellow, #f59e0b)' }}>
              {formattedRating}
            </span>
            <span style={{ fontSize: '11px', color: 'var(--text-muted)' }}>
              ({movie.ratingCount ? `${movie.ratingCount} đánh giá` : 'Được yêu thích'})
            </span>
          </div>
        </div>
      </div>

      {/* Meta Specs Grid */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(2, 1fr)',
        gap: '8px',
        background: '#121212',
        padding: '12px',
        borderRadius: '10px',
      }}>
        {/* Năm phát hành */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px' }}>
          <Calendar size={13} color="#94a3b8" />
          <span style={{ color: 'var(--text-muted)' }}>Năm:</span>
          <span style={{ color: '#fff', fontWeight: 700 }}>{movie.releaseYear || '2024'}</span>
        </div>

        {/* Tổng số tập */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px' }}>
          <Layers size={13} color="#94a3b8" />
          <span style={{ color: 'var(--text-muted)' }}>Tập:</span>
          <span style={{ color: '#fff', fontWeight: 700 }}>
            {isSingleMovie(movie) ? 'Bản Full (Movie)' : (movie.episodes?.length ? `${movie.episodes.length} tập` : 'Đang cập nhật')}
          </span>
        </div>

        {/* Thời lượng */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px' }}>
          <Clock size={13} color="#94a3b8" />
          <span style={{ color: 'var(--text-muted)' }}>Thời lượng:</span>
          <span style={{ color: '#fff', fontWeight: 700 }}>
            {formatMovieDuration(movie.durationPerEp, isSingleMovie(movie))}
          </span>
        </div>

        {/* Bản dịch */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px' }}>
          <Radio size={13} color="#94a3b8" />
          <span style={{ color: 'var(--text-muted)' }}>Bản dịch:</span>
          <span style={{ color: '#ffffff', fontWeight: 700 }}>
            {movie.hasThuyetMinh ? 'Thuyết Minh + Vietsub' : 'Vietsub'}
          </span>
        </div>
      </div>

      {/* Lịch chiếu định kỳ (Nếu có) */}
      {movie.releaseSchedule && (
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          padding: '8px 12px',
          background: 'var(--primary-subtle, rgba(6, 128, 255, 0.1))',
          borderRadius: '8px',
          border: 'none',
          fontSize: '12px',
        }}>
          <Calendar size={14} color="var(--primary, #0680FF)" />
          <span style={{ color: '#cbd5e1' }}>
            Phát sóng: <strong style={{ color: 'var(--primary, #0680FF)' }}>{movie.releaseSchedule.dayName}</strong> lúc <strong style={{ color: '#fff' }}>{movie.releaseSchedule.time}</strong>
          </span>
        </div>
      )}

      {/* Thể loại Pills */}
      {movie.genres && movie.genres.length > 0 && (
        <div>
          <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '6px', letterSpacing: '0.3px' }}>
            Thể Loại
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
            {movie.genres.map((genre) => (
              <Link
                key={genre}
                href={`/filter?genre=${encodeURIComponent(genre.toLowerCase().replace(/\s+/g, '-'))}`}
                style={{
                  fontSize: '11.5px',
                  fontWeight: 600,
                  color: '#cbd5e1',
                  background: 'rgba(255, 255, 255, 0.06)',
                  padding: '3px 10px',
                  borderRadius: '999px',
                  textDecoration: 'none',
                  transition: 'all 0.15s',
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.color = 'var(--primary, #0680FF)';
                  e.currentTarget.style.background = 'var(--primary-subtle, rgba(6, 128, 255, 0.15))';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.color = '#cbd5e1';
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.06)';
                }}
              >
                {genre}
              </Link>
            ))}
          </div>
        </div>
      )}

      {/* Tóm tắt nội dung */}
      {cleanOverview && (
        <div>
          <div style={{ fontSize: '11px', fontWeight: 700, color: 'var(--text-muted)', textTransform: 'uppercase', marginBottom: '5px', letterSpacing: '0.3px' }}>
            Tóm Tắt Cốt Truyện
          </div>
          <p style={{
            fontSize: '12.5px',
            color: '#cbd5e1',
            lineHeight: 1.55,
            margin: 0,
            display: isOverviewExpanded ? 'block' : '-webkit-box',
            WebkitLineClamp: isOverviewExpanded ? undefined : 3,
            WebkitBoxOrient: 'vertical',
            overflow: isOverviewExpanded ? 'visible' : 'hidden',
          }}>
            {cleanOverview}
          </p>

          {cleanOverview.length > 120 && (
            <button
              onClick={() => setIsOverviewExpanded(!isOverviewExpanded)}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '3px',
                fontSize: '11.5px',
                fontWeight: 700,
                color: 'var(--primary, #0680FF)',
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                padding: '4px 0 0 0',
              }}
            >
              <span>{isOverviewExpanded ? 'Thu gọn' : 'Xem thêm'}</span>
              {isOverviewExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
            </button>
          )}
        </div>
      )}

      {/* Action Buttons: Lưu Vào Thư Viện */}
      <div style={{ paddingTop: '4px' }}>
        <button
          onClick={handleBookmarkToggle}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            gap: '7px',
            padding: '9px 16px',
            borderRadius: '999px',
            background: isSaved ? 'var(--primary-subtle, rgba(6, 128, 255, 0.18))' : 'rgba(255, 255, 255, 0.08)',
            border: isSaved ? '1px solid var(--primary, #0680FF)' : 'none',
            color: isSaved ? 'var(--primary, #0680FF)' : '#fff',
            fontSize: '12.5px',
            fontWeight: 800,
            cursor: 'pointer',
            transition: 'all 0.2s',
          }}
          onMouseEnter={(e) => {
            if (!isSaved) e.currentTarget.style.background = 'rgba(255, 255, 255, 0.14)';
          }}
          onMouseLeave={(e) => {
            if (!isSaved) e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
          }}
        >
          <Bookmark size={14} fill={isSaved ? 'var(--primary, #0680FF)' : 'none'} color={isSaved ? 'var(--primary, #0680FF)' : '#cbd5e1'} />
          <span>{isSaved ? 'Đã Lưu Vào Thư Viện' : 'Lưu Vào Thư Viện'}</span>
        </button>
      </div>
    </div>
  );
};
