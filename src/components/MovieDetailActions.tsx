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
    <div style={{
      display: 'flex',
      gap: '10px',
      alignItems: 'center',
      width: '100%',
      maxWidth: '520px',
      marginTop: '16px',
    }}>
      {/* Xem tập mới nhất */}
      <Link
        href={`/watch/${movie.slug}/tap-${movie.currentEpisode}`}
        style={{
          flex: 1,
          minWidth: 0,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
          padding: '12px 18px',
          borderRadius: '999px',
          fontSize: '14px',
          fontWeight: 900,
          color: '#000',
          background: 'linear-gradient(135deg, #f59e0b, #d97706)',
          boxShadow: '0 0 22px rgba(245, 158, 11, 0.45)',
          cursor: 'pointer',
          whiteSpace: 'nowrap',
          transition: 'transform 0.2s, box-shadow 0.2s',
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.transform = 'translateY(-1px)';
          e.currentTarget.style.boxShadow = '0 0 28px rgba(245, 158, 11, 0.65)';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = '0 0 22px rgba(245, 158, 11, 0.45)';
        }}
      >
        <Play size={16} fill="#000" style={{ flexShrink: 0 }} />
        <span style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
          Xem Tập {movie.currentEpisode} Mới Nhất
        </span>
      </Link>

      {/* Nút Bookmark Thư Viện: Cùng 1 hàng, Hiện Icon + Chữ "Đã Lưu" / "Lưu" */}
      <button
        onClick={() => toggleWatchlist(movie.id)}
        style={{
          flexShrink: 0,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '6px',
          padding: '12px 20px',
          borderRadius: '999px',
          fontSize: '14px',
          fontWeight: 700,
          color: isBookmarked ? '#f59e0b' : '#fff',
          background: isBookmarked ? 'rgba(245, 158, 11, 0.2)' : 'rgba(255, 255, 255, 0.08)',
          border: 'none',
          cursor: 'pointer',
          whiteSpace: 'nowrap',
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
        title={isBookmarked ? 'Xóa khỏi thư viện' : 'Lưu vào thư viện'}
      >
        <Bookmark size={16} fill={isBookmarked ? '#f59e0b' : 'none'} style={{ flexShrink: 0 }} />
        <span>{isBookmarked ? 'Đã Lưu' : 'Lưu'}</span>
      </button>
    </div>
  );
};
