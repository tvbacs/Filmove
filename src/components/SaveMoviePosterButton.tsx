'use client';

import React from 'react';
import { useUser } from '@/context/UserContext';
import { Bookmark, BookmarkCheck } from 'lucide-react';

interface SaveMoviePosterButtonProps {
  movieId: number;
}

export const SaveMoviePosterButton: React.FC<SaveMoviePosterButtonProps> = ({ movieId }) => {
  const { watchlist, toggleWatchlist } = useUser();
  const isBookmarked = watchlist.includes(movieId);

  return (
    <button
      onClick={() => toggleWatchlist(movieId)}
      style={{
        position: 'absolute',
        bottom: 0,
        left: 0,
        width: '100%',
        padding: '12px 0',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: '8px',
        backgroundColor: isBookmarked ? 'rgba(245, 158, 11, 0.95)' : 'rgba(0, 0, 0, 0.8)',
        backdropFilter: 'blur(8px)',
        color: isBookmarked ? '#ffffff' : '#f59e0b',
        border: 'none',
        borderTop: '1px solid rgba(255, 255, 255, 0.1)',
        fontWeight: 800,
        fontSize: '14px',
        cursor: 'pointer',
        zIndex: 10,
        transition: 'all 0.2s',
      }}
      onMouseEnter={(e) => {
        if (!isBookmarked) {
          e.currentTarget.style.backgroundColor = 'rgba(245, 158, 11, 0.2)';
        }
      }}
      onMouseLeave={(e) => {
        if (!isBookmarked) {
          e.currentTarget.style.backgroundColor = 'rgba(0, 0, 0, 0.8)';
        }
      }}
    >
      {isBookmarked ? (
        <BookmarkCheck size={16} color="#ffffff" />
      ) : (
        <Bookmark size={16} color="#f59e0b" />
      )}
      <span>{isBookmarked ? 'Đã Lưu Vào Thư Viện' : 'Lưu Vào Thư Viện'}</span>
    </button>
  );
};