'use client';

import React from 'react';
import Link from 'next/link';
import { useUser } from '@/context/UserContext';
import { Movie } from '@/types/movie';
import { Play, Bookmark } from 'lucide-react';

interface MovieDetailActionsProps {
  movie: Movie;
}

export const MovieDetailActions: React.FC<MovieDetailActionsProps> = ({ movie }) => {
  const { watchlist, toggleWatchlist } = useUser();
  const isBookmarked = watchlist.includes(movie.id);

  return (
    <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
      {/* Xem tập mới nhất */}
      <Link
        href={`/watch/${movie.slug}/tap-${movie.currentEpisode}`}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          padding: '12px 28px',
          borderRadius: '999px',
          fontSize: '14px',
          fontWeight: 900,
          color: '#000',
          background: 'linear-gradient(135deg, #f59e0b, #d97706)',
          boxShadow: '0 0 25px rgba(245, 158, 11, 0.45)',
          cursor: 'pointer',
          transition: 'transform 0.2s, box-shadow 0.2s',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-1px)';
          e.currentTarget.style.boxShadow = '0 0 30px rgba(245, 158, 11, 0.65)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = '0 0 25px rgba(245, 158, 11, 0.45)';
        }}
      >
        <Play size={16} fill="#000" />
        <span>Xem Tập {movie.currentEpisode} Mới Nhất</span>
      </Link>

      {/* Nút Bookmark Thư Viện (Không Border) */}
      <button
        onClick={() => toggleWatchlist(movie.id)}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '8px',
          padding: '12px 24px',
          borderRadius: '999px',
          fontSize: '14px',
          fontWeight: 700,
          color: isBookmarked ? '#f59e0b' : '#fff',
          background: isBookmarked ? 'rgba(245, 158, 11, 0.2)' : 'rgba(255, 255, 255, 0.08)',
          border: 'none',
          cursor: 'pointer',
          transition: 'all 0.2s',
          boxShadow: '0 2px 10px rgba(0,0,0,0.4)',
        }}
        onMouseEnter={(e) => {
          if (!isBookmarked) {
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.14)';
            e.currentTarget.style.color = '#f59e0b';
          }
        }}
        onMouseLeave={(e) => {
          if (!isBookmarked) {
            e.currentTarget.style.background = 'rgba(255, 255, 255, 0.08)';
            e.currentTarget.style.color = '#fff';
          }
        }}
      >
        <Bookmark size={16} fill={isBookmarked ? '#f59e0b' : 'none'} />
        <span>{isBookmarked ? 'Đã Lưu Vào Thư Viện' : 'Lưu Vào Thư Viện'}</span>
      </button>
    </div>
  );
};
