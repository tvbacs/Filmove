'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Movie } from '@/types/movie';
import { useUser } from '@/context/UserContext';
import { Play, Star, Plus, Check, Flame, Info } from 'lucide-react';

interface HeroSpotlightProps {
  movies: Movie[];
}

export const HeroSpotlight: React.FC<HeroSpotlightProps> = ({ movies }) => {
  const [selectedIndex, setSelectedIndex] = useState(0);
  const { watchlist, toggleWatchlist } = useUser();

  if (!movies || movies.length === 0) return null;

  const currentMovie = movies[selectedIndex] || movies[0];
  const isBookmarked = watchlist.includes(currentMovie.id);

  return (
    <section style={{
      position: 'relative',
      minHeight: '680px',
      width: '100%',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'space-between',
      overflow: 'hidden',
      paddingTop: '30px',
      paddingBottom: '40px',
    }}>
      {/* Background Image with Gradient Overlay */}
      <div style={{
        position: 'absolute',
        inset: 0,
        backgroundImage: `url(${currentMovie.backdropUrl})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center 20%',
        transition: 'background-image 0.6s ease-in-out',
        zIndex: 1,
      }} />

      {/* Atmospheric Cinematic Gradients */}
      <div style={{
        position: 'absolute',
        inset: 0,
        background: `
          linear-gradient(to right, rgba(8, 11, 18, 0.95) 0%, rgba(8, 11, 18, 0.75) 45%, rgba(8, 11, 18, 0.3) 100%),
          linear-gradient(to top, rgba(8, 11, 18, 1) 0%, rgba(8, 11, 18, 0.4) 60%, transparent 100%),
          linear-gradient(to bottom, rgba(8, 11, 18, 0.8) 0%, transparent 40%)
        `,
        zIndex: 2,
      }} />

      {/* Hero Content (Title, Rating, Overview, Actions) */}
      <div className="container" style={{ position: 'relative', zIndex: 10, maxWidth: '800px', margin: 'auto 0 40px 0' }}>
        {/* Badges */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '14px' }}>
          <span className={currentMovie.category === 'hh3d' ? 'badge-hh3d' : 'badge-anime'}>
            {currentMovie.category === 'hh3d' ? 'Hoạt Hình 3D' : 'Anime Mùa Mới'}
          </span>
          <span className="badge-episode">
            {currentMovie.status === 'ongoing' ? `Tập ${currentMovie.currentEpisode}/${currentMovie.totalEpisodes}` : 'Trọn Bộ'}
          </span>
        </div>

        {/* Big Title */}
        <h1 style={{
          fontSize: 'clamp(28px, 5vw, 52px)',
          fontWeight: 900,
          color: '#fff',
          textTransform: 'uppercase',
          letterSpacing: '-1px',
          lineHeight: 1.1,
          marginBottom: '10px',
          textShadow: '0 4px 20px rgba(0,0,0,0.8)',
        }}>
          {currentMovie.title}
        </h1>

        {/* Subtitle / Original Title */}
        <div style={{ fontSize: '15px', color: '#94a3b8', fontWeight: 600, marginBottom: '14px' }}>
          {currentMovie.originalTitle} • {currentMovie.releaseYear} • {currentMovie.genres.join(' • ')}
        </div>

        {/* Star Rating */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '16px' }}>
          <div style={{ display: 'flex', gap: '3px' }}>
            {[1, 2, 3, 4, 5].map((s) => (
              <Star key={s} size={16} color="#f59e0b" fill="#f59e0b" />
            ))}
          </div>
          <span style={{ fontSize: '15px', fontWeight: 800, color: '#f59e0b' }}>
            {currentMovie.rating}
          </span>
          <span style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
            ({currentMovie.ratingCount.toLocaleString()} đánh giá)
          </span>
        </div>

        {/* Overview Description (Giới hạn tối đa 2 dòng kèm dấu ...) */}
        <p style={{
          fontSize: '15px',
          color: '#cbd5e1',
          lineHeight: 1.6,
          maxWidth: '650px',
          marginBottom: '26px',
          display: '-webkit-box',
          WebkitLineClamp: 2,
          WebkitBoxOrient: 'vertical',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          textShadow: '0 2px 10px rgba(0,0,0,0.8)',
        }}>
          {currentMovie.overview}
        </p>

        {/* Action Buttons */}
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: '14px' }}>
          <Link
            href={`/watch/${currentMovie.slug}/tap-${currentMovie.currentEpisode}`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '12px 28px',
              borderRadius: '999px',
              fontSize: '15px',
              fontWeight: 800,
              color: '#000',
              background: '#06b6d4',
              boxShadow: '0 4px 20px rgba(6, 182, 212, 0.5)',
              transition: 'all 0.2s',
            }}
          >
            <Play size={18} fill="#000" />
            Xem Ngay
          </Link>

          <Link
            href={`/movie/${currentMovie.slug}`}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '12px 24px',
              borderRadius: '999px',
              fontSize: '14px',
              fontWeight: 700,
              color: '#fff',
              background: 'rgba(255, 255, 255, 0.1)',
              border: '1px solid rgba(255, 255, 255, 0.25)',
              backdropFilter: 'blur(8px)',
              transition: 'all 0.2s',
            }}
          >
            <Info size={16} />
            Chi Tiết
          </Link>

          <button
            onClick={() => toggleWatchlist(currentMovie.id)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '12px 22px',
              borderRadius: '999px',
              fontSize: '14px',
              fontWeight: 700,
              color: isBookmarked ? '#f59e0b' : '#fff',
              background: isBookmarked ? 'rgba(245, 158, 11, 0.15)' : 'rgba(20, 27, 45, 0.8)',
              border: isBookmarked ? '1px solid #f59e0b' : '1px solid var(--border-subtle)',
              backdropFilter: 'blur(8px)',
              transition: 'all 0.2s',
            }}
          >
            {isBookmarked ? <Check size={16} /> : <Plus size={16} />}
            {isBookmarked ? 'Đã Lưu' : 'Thêm Thư Viện'}
          </button>
        </div>
      </div>

      {/* Floating Popular / Spotlight Thumbnail Carousel */}
      <div className="container" style={{ position: 'relative', zIndex: 10, width: '100%' }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px',
          marginBottom: '12px',
          fontSize: '13px',
          fontWeight: 800,
          color: '#fff',
          textTransform: 'uppercase',
          letterSpacing: '1px',
        }}>
          <Flame size={15} color="#f59e0b" />
          <span>Phim Tâm Điểm Đang Chiếu</span>
        </div>

        <div style={{
          display: 'flex',
          gap: '14px',
          overflowX: 'auto',
          paddingBottom: '10px',
          scrollbarWidth: 'none',
        }}>
          {movies.map((movie, idx) => {
            const isCurrent = idx === selectedIndex;
            return (
              <div
                key={movie.id}
                onClick={() => setSelectedIndex(idx)}
                style={{
                  flex: '0 0 140px',
                  height: '200px',
                  borderRadius: '12px',
                  position: 'relative',
                  overflow: 'hidden',
                  cursor: 'pointer',
                  border: isCurrent ? '2px solid #06b6d4' : '1px solid rgba(255, 255, 255, 0.12)',
                  boxShadow: isCurrent ? '0 0 20px rgba(6, 182, 212, 0.6), 0 8px 24px rgba(0,0,0,0.8)' : '0 4px 12px rgba(0,0,0,0.5)',
                  transform: isCurrent ? 'scale(1.04)' : 'scale(1)',
                  transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)',
                  backgroundImage: `url(${movie.posterUrl})`,
                  backgroundSize: 'cover',
                  backgroundPosition: 'center',
                }}
              >
                <div style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(to top, rgba(0,0,0,0.9) 0%, transparent 60%)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'flex-end',
                  padding: '10px',
                }}>
                  <span style={{
                    fontSize: '11px',
                    fontWeight: 700,
                    color: '#fff',
                    lineHeight: 1.2,
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                  }}>
                    {movie.title}
                  </span>
                  <span style={{ fontSize: '10px', color: '#38bdf8', fontWeight: 600, marginTop: '2px' }}>
                    Tập {movie.currentEpisode}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </section>
  );
};
